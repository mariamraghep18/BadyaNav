package com.badynav.service;

import com.badynav.domain.*;
import com.badynav.repository.*;
import java.security.SecureRandom;
import java.time.Instant;
import java.util.*;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class QrManagementService {
    private static final SecureRandom RNG = new SecureRandom();

    private final QrCheckpointRepository qrRepository;
    private final CampusBuildingRepository buildingRepository;
    private final CampusFloorRepository floorRepository;
    private final MapPointRepository pointRepository;
    private final AuditLogRepository auditRepository;

    public QrManagementService(
        QrCheckpointRepository qrRepository,
        CampusBuildingRepository buildingRepository,
        CampusFloorRepository floorRepository,
        MapPointRepository pointRepository,
        AuditLogRepository auditRepository
    ) {
        this.qrRepository = qrRepository;
        this.buildingRepository = buildingRepository;
        this.floorRepository = floorRepository;
        this.pointRepository = pointRepository;
        this.auditRepository = auditRepository;
    }

    public List<QrCheckpointEntity> listAll() {
        return qrRepository.findAllByOrderByBuildingIdAscFloorLevelAscIdAsc();
    }

    public Map<String, Object> resolveQrToken(String rawToken) {
        if (rawToken == null || rawToken.trim().length() < 6) {
            throw new IllegalArgumentException("QR token is empty or malformed");
        }
        String normalized = Objects.requireNonNull(rawToken.trim());
        QrCheckpointEntity cp = qrRepository.findByQrTokenIgnoreCase(normalized)
            .or(() -> qrRepository.findById(normalized))
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "UNKNOWN_CHECKPOINT"));

        if (cp.getExpiresAt() != null && !cp.getExpiresAt().isAfter(Instant.now())) {
            throw new ResponseStatusException(HttpStatus.GONE, "EXPIRED_CHECKPOINT");
        }
        if (!cp.isActive()) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "INACTIVE_CHECKPOINT");
        }

        String mapPointId = cp.getMapPointId();
        boolean nodeExists = mapPointId != null
            && pointRepository.findById(Objects.requireNonNull(mapPointId))
                .map(pt -> Objects.requireNonNull(pt).isAvailable())
                .orElse(false);

        String buildingId = cp.getBuildingId();
        CampusBuildingEntity building = buildingId == null
            ? null
            : buildingRepository.findById(Objects.requireNonNull(buildingId)).orElse(null);
        boolean routingSupported = nodeExists
            && building != null
            && !"pending_data".equals(building.getNavigationStatus());

        boolean verified = cp.isPhysicallyVerified();
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("checkpointId", cp.getId());
        result.put("qrToken", cp.getQrToken());
        result.put("buildingId", cp.getBuildingId());
        result.put("floorId", cp.getFloorId());
        result.put("floorLevel", cp.getFloorLevel());
        result.put("entranceLabelEn", cp.getEntranceLabelEn());
        result.put("entranceLabelAr", cp.getEntranceLabelAr());
        result.put("checkpointCategory", cp.getCheckpointCategory());
        result.put("mapPointId", cp.getMapPointId());
        result.put("routingSupported", routingSupported);
        result.put("physicallyVerified", verified);
        result.put("locationVerificationReady", verified);
        result.put("verificationStatus", cp.getVerificationStatus());
        result.put("statusMessageEn", verified
            ? "Indoor location verified."
            : "Indoor location checkpoint not yet available");
        result.put("statusMessageAr", verified
            ? "تم تأكيد نقطة الموقع الداخلي."
            : "نقطة تحديد الموقع الداخلي غير متاحة حاليًا");
        return result;
    }

    @Transactional
    public QrCheckpointEntity createCheckpoint(
        String buildingId,
        String floorId,
        String entranceLabelEn,
        String entranceLabelAr,
        String checkpointCategory,
        String mapPointId,
        String actorEmail,
        String actorRole
    ) {
        String safeBuildingId = Objects.requireNonNull(buildingId, "Building id is required");
        String safeFloorId = Objects.requireNonNull(floorId, "Floor id is required");
        CampusBuildingEntity building = buildingRepository.findById(safeBuildingId)
            .orElseThrow(() -> new IllegalArgumentException("Unknown buildingId: " + safeBuildingId));
        CampusFloorEntity floor = floorRepository.findById(safeFloorId)
            .filter(f -> f.getBuildingId().equals(building.getId()))
            .orElseThrow(() -> new IllegalArgumentException("Floor does not belong to building: " + safeFloorId));

        if (mapPointId == null || mapPointId.isBlank()) {
            throw new IllegalArgumentException(
                "A verified/existing campus mapPointId is required; unmapped physical QR checkpoints cannot be created."
            );
        }
        String safeMapPointId = Objects.requireNonNull(mapPointId.trim());
        MapPointEntity point = pointRepository.findById(safeMapPointId)
            .orElseThrow(() -> new IllegalArgumentException("MapPoint does not exist: " + safeMapPointId));
        if (!point.getBuildingId().equals(buildingId)) {
            throw new IllegalArgumentException("MapPoint belongs to a different building");
        }
        if (!point.getFloorId().equals(floorId)) {
            throw new IllegalArgumentException("MapPoint belongs to a different floor");
        }

        if (entranceLabelEn == null || entranceLabelEn.isBlank()) {
            throw new IllegalArgumentException("entranceLabelEn is required");
        }
        byte[] rand = new byte[6];
        RNG.nextBytes(rand);
        String token = "BNV-" + building.getCode() + "-F" + floor.getLevelIndex() + "-"
            + HexFormat.of().withUpperCase().formatHex(rand);

        QrCheckpointEntity cp = new QrCheckpointEntity();
        cp.setId("qr-" + UUID.randomUUID().toString().substring(0, 12));
        cp.setQrToken(token);
        cp.setBuildingId(buildingId);
        cp.setFloorId(floorId);
        cp.setFloorLevel(floor.getLevelIndex());
        cp.setEntranceLabelEn(entranceLabelEn.trim());
        cp.setEntranceLabelAr(entranceLabelAr == null || entranceLabelAr.isBlank() ? entranceLabelEn.trim() : entranceLabelAr.trim());
        cp.setCheckpointCategory(checkpointCategory == null ? "main-entrance" : checkpointCategory);
        cp.setMapPointId(mapPointId == null || mapPointId.isBlank() ? null : mapPointId.trim());
        // Physical survey sign-off required before flipping verification flags.
        cp.setActive(true);
        cp.setPhysicallyVerified(false);
        cp.setVerificationStatus("TEMPLATE_ONLY");
        qrRepository.save(cp);

        audit("QR_CHECKPOINT_CREATED", actorEmail, actorRole,
            "Created QR checkpoint " + token + " mapped to " + buildingId + " (" + cp.getMapPointId() + ").",
            "تم إنشاء نقطة QR " + token + " وربطها بموقع " + buildingId + ".");
        return cp;
    }

    @Transactional
    public QrCheckpointEntity toggleActive(String id, boolean active, String actorEmail, String actorRole) {
        String safeId = Objects.requireNonNull(id, "QR checkpoint id is required");
        QrCheckpointEntity cp = qrRepository.findById(safeId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "QR checkpoint not found"));
        cp.setActive(active);
        cp.setUpdatedAt(Instant.now());
        qrRepository.save(cp);
        audit("QR_CHECKPOINT_STATUS", actorEmail, actorRole,
            "Updated QR " + cp.getQrToken() + " active=" + active,
            "تم تحديث حالة رمز QR " + cp.getQrToken());
        return cp;
    }

    private void audit(String action, String email, String role, String en, String ar) {
        AuditLogEntity log = new AuditLogEntity();
        log.setId("audit-" + UUID.randomUUID());
        log.setAction(action);
        log.setModule("qr");
        log.setActorEmail(email);
        log.setActorRole(role);
        log.setSummaryEn(en);
        log.setSummaryAr(ar);
        log.setSource("BACKEND_API");
        auditRepository.save(log);
    }
}
