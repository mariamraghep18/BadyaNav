package com.badynav.repository;

import com.badynav.domain.PoiEntranceEntity;
import com.badynav.domain.PoiEntranceId;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PoiEntranceRepository extends JpaRepository<PoiEntranceEntity, PoiEntranceId> {
    List<PoiEntranceEntity> findByIdPoiIdOrderByEntranceOrderAsc(String poiId);
    List<PoiEntranceEntity> findAllByOrderByIdPoiIdAscEntranceOrderAsc();
}
