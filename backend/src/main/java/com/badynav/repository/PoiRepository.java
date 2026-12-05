package com.badynav.repository;

import com.badynav.domain.PoiEntity;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PoiRepository extends JpaRepository<PoiEntity, String> {
    List<PoiEntity> findByBuildingIdOrderByFloorLevelAscIdAsc(String buildingId);
    List<PoiEntity> findAllByOrderByBuildingIdAscFloorLevelAscIdAsc();
}
