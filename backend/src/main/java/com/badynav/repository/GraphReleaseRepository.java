package com.badynav.repository;

import com.badynav.domain.GraphReleaseEntity;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface GraphReleaseRepository extends JpaRepository<GraphReleaseEntity, String> {
    Optional<GraphReleaseEntity> findFirstByBuildingIdOrderByCreatedAtDesc(String buildingId);
}
