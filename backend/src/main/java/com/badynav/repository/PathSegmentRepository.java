package com.badynav.repository;

import com.badynav.domain.PathSegmentEntity;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PathSegmentRepository extends JpaRepository<PathSegmentEntity, String> {
    List<PathSegmentEntity> findByBuildingIdOrderByIdAsc(String buildingId);
}
