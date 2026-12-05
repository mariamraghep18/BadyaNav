package com.badynav.repository;

import com.badynav.domain.CampusFloorEntity;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CampusFloorRepository extends JpaRepository<CampusFloorEntity, String> {
    List<CampusFloorEntity> findByBuildingIdOrderByLevelIndexAsc(String buildingId);
}
