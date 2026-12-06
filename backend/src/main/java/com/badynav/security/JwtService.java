package com.badynav.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import jakarta.annotation.PostConstruct;
import java.nio.charset.StandardCharsets;
import java.security.SecureRandom;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Date;
import javax.crypto.SecretKey;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

@Service
public class JwtService {
    private static final Logger log = LoggerFactory.getLogger(JwtService.class);

    private final String configuredSecret;
    private final long expirationMinutes;
    private final boolean requireConfiguredSecret;
    private SecretKey signingKey;

    public JwtService(
        @Value("${badynav.security.jwt-secret:}") String configuredSecret,
        @Value("${badynav.security.jwt-expiration-minutes:720}") long expirationMinutes,
        @Value("${badynav.security.require-configured-secret:false}") boolean requireConfiguredSecret
    ) {
        this.configuredSecret = configuredSecret == null ? "" : configuredSecret.trim();
        this.expirationMinutes = expirationMinutes;
        this.requireConfiguredSecret = requireConfiguredSecret;
    }

    @PostConstruct
    void init() {
        byte[] keyBytes;
        if (configuredSecret.length() >= 32) {
            keyBytes = configuredSecret.getBytes(StandardCharsets.UTF_8);
        } else if (requireConfiguredSecret) {
            throw new IllegalStateException(
                "BADYNAV_JWT_SECRET (min 32 chars) must be set when require-configured-secret=true"
            );
        } else {
            keyBytes = new byte[32];
            new SecureRandom().nextBytes(keyBytes);
            log.warn("BADYNAV_JWT_SECRET not configured; generated ephemeral per-process dev JWT key.");
        }
        this.signingKey = Keys.hmacShaKeyFor(keyBytes);
    }

    public String issueToken(
        String subjectId,
        String email,
        String fullName,
        String role,
        String memberId,
        boolean emailVerified,
        boolean affiliationVerified
    ) {
        Instant now = Instant.now();
        Instant expires = now.plus(expirationMinutes, ChronoUnit.MINUTES);
        return Jwts.builder()
            .subject(subjectId)
            .issuedAt(Date.from(now))
            .expiration(Date.from(expires))
            .claim("email", email)
            .claim("fullName", fullName)
            .claim("role", role)
            .claim("memberId", memberId == null ? "" : memberId)
            .claim("emailVerified", emailVerified)
            .claim("affiliationVerified", affiliationVerified)
            .signWith(signingKey)
            .compact();
    }

    public Claims parseAndVerify(String token) {
        return Jwts.parser()
            .verifyWith(signingKey)
            .build()
            .parseSignedClaims(token)
            .getPayload();
    }
}
