package com.badynav.repository;

import com.badynav.domain.OtpTokenEntity;
import jakarta.persistence.LockModeType;
import java.time.Instant;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;

public interface OtpTokenRepository extends JpaRepository<OtpTokenEntity, String> {
    long countByEmailIgnoreCaseAndPurposeAndCreatedAtAfter(String email, String purpose, Instant after);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    Optional<OtpTokenEntity> findFirstByEmailIgnoreCaseAndPurposeAndUsedAtIsNullOrderByCreatedAtDesc(String email, String purpose);
}
