package com.badynav.service;

import com.badynav.domain.AppUserEntity;
import com.badynav.domain.AuditLogEntity;
import com.badynav.domain.OtpTokenEntity;
import com.badynav.repository.AppUserRepository;
import com.badynav.repository.AuditLogRepository;
import com.badynav.repository.OtpTokenRepository;
import com.badynav.security.JwtService;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class AuthService {
    private static final SecureRandom RNG = new SecureRandom();
    private static final Set<String> VALID_PURPOSES = Set.of("USER_SIGNUP", "USER_LOGIN", "ADMIN_LOGIN");

    private final AppUserRepository userRepository;
    private final OtpTokenRepository otpRepository;
    private final AuditLogRepository auditRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final OtpMailService otpMailService;
    private final List<String> allowedEmailDomains;
    private final int otpTtlMinutes;
    private final int otpRateLimitPerHour;

    public AuthService(
        AppUserRepository userRepository,
        OtpTokenRepository otpRepository,
        AuditLogRepository auditRepository,
        PasswordEncoder passwordEncoder,
        JwtService jwtService,
        OtpMailService otpMailService,
        @Value("${badynav.auth.allowed-email-domains:}") String allowedDomainsCsv,
        @Value("${badynav.auth.otp-ttl-minutes:10}") int otpTtlMinutes,
        @Value("${badynav.auth.otp-rate-limit-per-hour:5}") int otpRateLimitPerHour
    ) {
        this.userRepository = userRepository;
        this.otpRepository = otpRepository;
        this.auditRepository = auditRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.otpMailService = otpMailService;
        this.allowedEmailDomains = Arrays.stream((allowedDomainsCsv == null ? "" : allowedDomainsCsv).split(","))
            .map(s -> s.trim().toLowerCase(Locale.ROOT))
            .filter(s -> !s.isBlank())
            .toList();
        this.otpTtlMinutes = otpTtlMinutes;
        this.otpRateLimitPerHour = otpRateLimitPerHour;
    }

    public Map<String, Object> issueGuestSession() {
        Map<String, Object> guest = new LinkedHashMap<>();
        guest.put("role", "GUEST");
        guest.put("accessMode", "guest");
        guest.put("emailVerified", false);
        guest.put("affiliationVerified", false);
        guest.put("permissions", List.of("PUBLIC_CAMPUS_READ", "PUBLIC_ROUTING", "QR_RESOLVE"));
        guest.put("token", null);
        return guest;
    }

    @Transactional
    public Map<String, Object> requestOtp(String rawEmail, String rawPurpose, String remoteIp) {
        String email = normalizeEmail(rawEmail);
        String purpose = (rawPurpose == null ? "USER_LOGIN" : rawPurpose.trim().toUpperCase(Locale.ROOT));
        if (!VALID_PURPOSES.contains(purpose)) {
            throw new IllegalArgumentException("Unsupported OTP purpose");
        }
        enforceDomainPolicy(email);

        if ("ADMIN_LOGIN".equals(purpose)) {
            Optional<AppUserEntity> maybeAdmin = userRepository.findByUniversityEmailIgnoreCase(email);
            if (maybeAdmin.isEmpty() || !maybeAdmin.get().isActive() || !isAdminRole(maybeAdmin.get().getRole())) {
                // Return neutral acceptance without creating an OTP or calling SMTP to avoid account enumeration.
                Map<String, Object> neutral = new LinkedHashMap<>();
                neutral.put("sent", true);
                neutral.put("email", email);
                neutral.put("purpose", purpose);
                neutral.put("expiresInMinutes", otpTtlMinutes);
                neutral.put("domainRestricted", !allowedEmailDomains.isEmpty());
                return neutral;
            }
        }

        Instant oneHourAgo = Instant.now().minus(1, ChronoUnit.HOURS);
        long recentRequests = otpRepository.countByEmailIgnoreCaseAndPurposeAndCreatedAtAfter(email, purpose, oneHourAgo);
        if (recentRequests >= otpRateLimitPerHour) {
            throw new ResponseStatusException(HttpStatus.TOO_MANY_REQUESTS, "OTP rate limit exceeded; retry later.");
        }

        String tokenId = "otp-" + UUID.randomUUID();
        String code = String.format("%06d", RNG.nextInt(1_000_000));

        OtpTokenEntity token = new OtpTokenEntity();
        token.setId(tokenId);
        token.setEmail(email);
        token.setPurpose(purpose);
        token.setCodeHash(sha256(tokenId + ":" + code));
        token.setExpiresAt(Instant.now().plus(otpTtlMinutes, ChronoUnit.MINUTES));
        token.setAttempts(0);
        token.setMaxAttempts(5);
        token.setRequestedIp(remoteIp);
        userRepository.findByUniversityEmailIgnoreCase(email).ifPresent(u -> token.setUserId(u.getId()));
        otpRepository.save(token);

        otpMailService.sendOtpEmail(email, purpose, code, otpTtlMinutes);

        Map<String, Object> res = new LinkedHashMap<>();
        res.put("sent", true);
        res.put("email", email);
        res.put("purpose", purpose);
        res.put("expiresInMinutes", otpTtlMinutes);
        res.put("domainRestricted", !allowedEmailDomains.isEmpty());
        return res;
    }

    @Transactional(noRollbackFor = ResponseStatusException.class)
    public Map<String, Object> registerUniversityUser(
        String rawEmail,
        String memberId,
        String fullName,
        String password,
        String otpCode
    ) {
        String email = normalizeEmail(rawEmail);
        enforceDomainPolicy(email);
        if (memberId == null || memberId.trim().length() < 3) {
            throw new IllegalArgumentException("University Student/Staff ID is required (min 3 characters)");
        }
        if (fullName == null || fullName.trim().length() < 2) {
            throw new IllegalArgumentException("Full name is required");
        }
        if (password == null || password.length() < 6) {
            throw new IllegalArgumentException("Password must be at least 6 characters");
        }
        if (userRepository.findByUniversityEmailIgnoreCase(email).isPresent()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "An account with this email already exists");
        }

        verifyAndConsumeOtp(email, "USER_SIGNUP", otpCode);

        AppUserEntity user = new AppUserEntity();
        user.setId("usr-" + UUID.randomUUID());
        user.setUniversityEmail(email);
        user.setUniversityMemberId(memberId.trim());
        user.setFullName(fullName.trim());
        user.setPasswordHash(passwordEncoder.encode(password));
        user.setRole("USER");
        user.setEmailVerified(true);
        // Strictly false: Email OTP proves inbox control only, NOT official university enrollment/employment.
        user.setAffiliationVerified(false);
        user.setActive(true);
        userRepository.save(user);

        AuditLogEntity logEntry = new AuditLogEntity();
        logEntry.setId("audit-" + UUID.randomUUID());
        logEntry.setAction("USER_REGISTERED_OTP");
        logEntry.setModule("users");
        logEntry.setActorUserId(user.getId());
        logEntry.setActorEmail(email);
        logEntry.setActorRole("USER");
        logEntry.setSummaryEn("Registered user after single-use email OTP check (affiliationVerified=false).");
        logEntry.setSummaryAr("تم تسجيل مستخدم عبر رمز تحقق البريد لمرة واحدة (توثيق الانتماء الجامعي منفصل).");
        logEntry.setSource("BACKEND_API");
        auditRepository.save(logEntry);

        return buildAuthSessionResponse(user);
    }

    @Transactional(noRollbackFor = ResponseStatusException.class)
    public Map<String, Object> loginUser(
        String rawEmail,
        String password,
        String otpCode,
        boolean adminPortal
    ) {
        String email = normalizeEmail(rawEmail);
        AppUserEntity user = userRepository.findByUniversityEmailIgnoreCase(email)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid credentials"));

        if (!user.isActive()) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "User account is disabled");
        }

        if (adminPortal) {
            if (!isAdminRole(user.getRole())) {
                throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Administrative privileges required");
            }
            if (password == null || user.getPasswordHash() == null || !passwordEncoder.matches(password, user.getPasswordHash())) {
                throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid admin credentials");
            }
            verifyAndConsumeOtp(email, "ADMIN_LOGIN", otpCode);
        } else {
            if (isAdminRole(user.getRole())) {
                throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Administrators must sign in through the Admin Portal with OTP");
            }
            if (otpCode != null && !otpCode.isBlank()) {
                verifyAndConsumeOtp(email, "USER_LOGIN", otpCode);
            } else if (password != null && user.getPasswordHash() != null && passwordEncoder.matches(password, user.getPasswordHash())) {
                if (!user.isEmailVerified()) {
                    throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Email OTP verification required before sign-in");
                }
            } else {
                throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid email, password, or OTP");
            }
        }

        return buildAuthSessionResponse(user);
    }

    private void verifyAndConsumeOtp(String email, String purpose, String plainOtp) {
        if (plainOtp == null || plainOtp.trim().length() != 6) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "A valid 6-digit OTP code is required");
        }
        OtpTokenEntity token = otpRepository
            .findFirstByEmailIgnoreCaseAndPurposeAndUsedAtIsNullOrderByCreatedAtDesc(email, purpose)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "No active OTP challenge found"));

        if (token.getExpiresAt().isBefore(Instant.now())) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "OTP code has expired");
        }
        if (token.getAttempts() >= token.getMaxAttempts()) {
            throw new ResponseStatusException(HttpStatus.TOO_MANY_REQUESTS, "Maximum OTP attempts reached");
        }

        token.setAttempts(token.getAttempts() + 1);
        String expectedHash = sha256(token.getId() + ":" + plainOtp.trim());
        if (!MessageDigest.isEqual(
            expectedHash.getBytes(StandardCharsets.UTF_8),
            token.getCodeHash().getBytes(StandardCharsets.UTF_8)
        )) {
            otpRepository.save(token);
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid OTP verification code");
        }

        token.setUsedAt(Instant.now());
        otpRepository.save(token);
    }

    private void enforceDomainPolicy(String email) {
        int atIdx = email.indexOf('@');
        if (atIdx <= 0 || atIdx == email.length() - 1) {
            throw new IllegalArgumentException("Valid email address is required");
        }
        if (allowedEmailDomains.isEmpty()) return;
        String domain = email.substring(email.indexOf('@') + 1).toLowerCase(Locale.ROOT);
        boolean matched = allowedEmailDomains.stream().anyMatch(allowed -> domain.equals(allowed) || domain.endsWith("." + allowed));
        if (!matched) {
            throw new ResponseStatusException(
                HttpStatus.FORBIDDEN,
                "Email domain is outside the configured allowed university domains."
            );
        }
    }

    private Map<String, Object> buildAuthSessionResponse(AppUserEntity user) {
        String token = jwtService.issueToken(
            user.getId(),
            user.getUniversityEmail(),
            user.getFullName(),
            user.getRole(),
            user.getUniversityMemberId(),
            user.isEmailVerified(),
            user.isAffiliationVerified()
        );
        Map<String, Object> userMap = new LinkedHashMap<>();
        userMap.put("id", user.getId());
        userMap.put("email", user.getUniversityEmail());
        userMap.put("identifier", user.getUniversityEmail());
        userMap.put("universityMemberId", user.getUniversityMemberId());
        userMap.put("fullName", user.getFullName());
        userMap.put("role", user.getRole());
        userMap.put("emailVerified", user.isEmailVerified());
        userMap.put("affiliationVerified", user.isAffiliationVerified());

        Map<String, Object> res = new LinkedHashMap<>();
        res.put("token", token);
        res.put("tokenType", "Bearer");
        res.put("user", userMap);
        return res;
    }

    private static String normalizeEmail(String raw) {
        if (raw == null || raw.isBlank()) throw new IllegalArgumentException("Email is required");
        return raw.trim().toLowerCase(Locale.ROOT);
    }

    private static boolean isAdminRole(String role) {
        return "ADMIN".equals(role) || "SUPER_ADMIN".equals(role);
    }

    private static String sha256(String input) {
        try {
            MessageDigest md = MessageDigest.getInstance("SHA-256");
            byte[] digest = md.digest(input.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(digest);
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException(e);
        }
    }
}
