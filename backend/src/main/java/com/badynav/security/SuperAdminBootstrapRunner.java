package com.badynav.security;

import com.badynav.domain.AppUserEntity;
import com.badynav.domain.AuditLogEntity;
import com.badynav.repository.AppUserRepository;
import com.badynav.repository.AuditLogRepository;
import java.util.Locale;
import java.util.Objects;
import java.util.UUID;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

/**
 * Provisions the initial Super Admin exactly once from explicit environment
 * variables
 * when no SUPER_ADMIN account exists yet. Never allows public admin
 * registration.
 */
@Component
public class SuperAdminBootstrapRunner implements ApplicationRunner {
    private static final Logger log = LoggerFactory.getLogger(SuperAdminBootstrapRunner.class);

    private final AppUserRepository userRepository;
    private final AuditLogRepository auditLogRepository;
    private final PasswordEncoder passwordEncoder;
    private final String superAdminEmail;
    private final String superAdminPassword;

    public SuperAdminBootstrapRunner(
            AppUserRepository userRepository,
            AuditLogRepository auditLogRepository,
            PasswordEncoder passwordEncoder,
            @Value("${badynav.auth.super-admin-email:}") String superAdminEmail,
            @Value("${badynav.auth.super-admin-password:}") String superAdminPassword) {
        this.userRepository = userRepository;
        this.auditLogRepository = auditLogRepository;
        this.passwordEncoder = passwordEncoder;
        this.superAdminEmail = superAdminEmail == null ? "" : superAdminEmail.trim().toLowerCase(Locale.ROOT);
        this.superAdminPassword = superAdminPassword == null ? "" : superAdminPassword;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        if (userRepository.existsByRole("SUPER_ADMIN")) {
            return;
        }
        if (superAdminEmail.isBlank() || !superAdminEmail.contains("@") || superAdminPassword.length() < 8) {
            log.warn(
                "No SUPER_ADMIN provisioned yet. Supply BADYNAV_INITIAL_SUPER_ADMIN_EMAIL and a strong BADYNAV_INITIAL_SUPER_ADMIN_PASSWORD (min 8 chars) to bootstrap initial Super Admin."
            );
            return;
        }

        AppUserEntity admin = Objects.requireNonNull(
            userRepository.findByUniversityEmailIgnoreCase(superAdminEmail)
                .orElseGet(AppUserEntity::new)
        );
        if (admin.getId() == null) {
            admin.setId("usr-" + UUID.randomUUID());
        }
        admin.setUniversityEmail(superAdminEmail);
        admin.setUniversityMemberId("SUPER-ADMIN-01");
        admin.setFullName("BADYNAV Super Administrator");
        admin.setPasswordHash(passwordEncoder.encode(superAdminPassword));
        admin.setRole("SUPER_ADMIN");
        admin.setEmailVerified(true);
        admin.setAffiliationVerified(true);
        admin.setActive(true);
        userRepository.save(admin);

        AuditLogEntity audit = new AuditLogEntity();
        audit.setId("audit-" + UUID.randomUUID());
        audit.setAction("SUPER_ADMIN_PROVISIONED");
        audit.setModule("users");
        audit.setActorUserId(admin.getId());
        audit.setActorEmail(superAdminEmail);
        audit.setActorRole("SUPER_ADMIN");
        audit.setSummaryEn("Initial Super Admin provisioned cleanly via secure environment configuration.");
        audit.setSummaryAr("تم إعداد حساب المشرف العام الأول بأمان عبر متغيرات البيئة.");
        audit.setSource("SUPER_ADMIN_BOOTSTRAP");
        auditLogRepository.save(audit);

        log.info("Provisioned initial SUPER_ADMIN account for {}", superAdminEmail);
    }
}
