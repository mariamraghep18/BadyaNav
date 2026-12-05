package com.badynav.repository;

import com.badynav.domain.SharedRouteEntity;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface SharedRouteRepository extends JpaRepository<SharedRouteEntity, String> {
    Optional<SharedRouteEntity> findByShareId(String shareId);
}
