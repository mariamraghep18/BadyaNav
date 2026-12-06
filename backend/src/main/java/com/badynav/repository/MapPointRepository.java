package com.badynav.repository;

import com.badynav.domain.MapPointEntity;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface MapPointRepository extends JpaRepository<MapPointEntity, String> {
    List<MapPointEntity> findByBuildingIdOrderByFloorLevelAscIdAsc(String buildingId);
    List<MapPointEntity> findByAvailableTrueOrderByFloorLevelAscIdAsc();
}
