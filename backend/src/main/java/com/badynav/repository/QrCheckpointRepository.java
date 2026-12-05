package com.badynav.repository;

import com.badynav.domain.QrCheckpointEntity;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface QrCheckpointRepository extends JpaRepository<QrCheckpointEntity, String> {
    Optional<QrCheckpointEntity> findByQrTokenIgnoreCase(String qrToken);
    List<QrCheckpointEntity> findAllByOrderByBuildingIdAscFloorLevelAscIdAsc();
}
