package com.badynav.repository;

import com.badynav.domain.AppUserEntity;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AppUserRepository extends JpaRepository<AppUserEntity, String> {
    Optional<AppUserEntity> findByUniversityEmailIgnoreCase(String universityEmail);
    boolean existsByRole(String role);
    List<AppUserEntity> findAllByOrderByCreatedAtDesc();
}
