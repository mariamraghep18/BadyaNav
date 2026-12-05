package com.badynav.repository;

import com.badynav.domain.CampusBuildingEntity;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CampusBuildingRepository extends JpaRepository<CampusBuildingEntity, String> {
    List<CampusBuildingEntity> findAllByOrderByIdAsc();
}
