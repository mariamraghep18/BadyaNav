package com.badynav.service;

import com.badynav.domain.*;
import com.badynav.repository.*;
import java.time.Instant;
import java.util.*;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class AdminManagementService {
    private final CampusBuildingRepository buildingRepo;
    private final CampusFloorRepository floorRepo;
    private final MapPointRepository pointRepo;
    private final PathSegmentRepository segmentRepo;
    private final PoiRepository poiRepo;
    private final PoiEntranceRepository poiEntranceRepo;
    private final GraphReleaseRepository releaseRepo;
    private final AppUserRepository userRepo;
    private final AuditLogRepository auditRepo;

    public AdminManagementService(
            CampusBuildingRepository buildingRepo,
            CampusFloorRepository floorRepo,
            MapPointRepository pointRepo,
            PathSegmentRepository segmentRepo,
            PoiRepository poiRepo,
            PoiEntranceRepository poiEntranceRepo,
            GraphReleaseRepository releaseRepo,
            AppUserRepository userRepo,
            AuditLogRepository auditRepo) {
        this.buildingRepo = buildingRepo;
        this.floorRepo = floorRepo;
        this.pointRepo = pointRepo;
        this.segmentRepo = segmentRepo;
        this.poiRepo = poiRepo;
        this.poiEntranceRepo = poiEntranceRepo;
        this.releaseRepo = releaseRepo;
        this.userRepo = userRepo;
        this.auditRepo = auditRepo;
    }

    @Transactional
    public CampusBuildingEntity updateBuilding(
            String id,
            String operationalStatus,
            Boolean active,
            Double latitude,
            Double longitude,
            String photoUrl,
            String actorEmail,
            String actorRole) {
        String safeId = Objects.requireNonNull(id, "Building id is required");
        CampusBuildingEntity b = buildingRepo.findById(safeId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Building not found"));
        if (operationalStatus != null)
            b.setOperationalStatus(operationalStatus);
        if (active != null)
            b.setActive(active);
        if (latitude != null && longitude != null) {
            if (!Double.isFinite(latitude) || !Double.isFinite(longitude)
                    || latitude < -90.0 || latitude > 90.0 || longitude < -180.0 || longitude > 180.0) {
                throw new IllegalArgumentException("Invalid latitude/longitude coordinates");
            }
            b.setLatitude(latitude);
            b.setLongitude(longitude);
            b.setCoordinatesStatus("verified");
        }
        if (photoUrl != null)
            b.setPhotoUrl(photoUrl);
        b.setUpdatedAt(Instant.now());
        buildingRepo.save(b);
        audit("BUILDING_UPDATED", "buildings", actorEmail, actorRole,
                "Updated building " + b.getCode() + " (" + b.getOperationalStatus() + ").",
                "تم تحديث بيانات مبنى " + b.getCode() + ".");
        return b;
    }

    @Transactional
    public CampusFloorEntity updateFloor(
            String floorId,
            String floorPlanStatus,
            String floorPlanImageUrl,
            Boolean accessible,
            String actorEmail,
            String actorRole) {
        String safeFloorId = Objects.requireNonNull(floorId, "Floor id is required");
        CampusFloorEntity f = floorRepo.findById(safeFloorId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Floor not found"));
        if (floorPlanStatus != null)
            f.setFloorPlanStatus(floorPlanStatus);
        if (floorPlanImageUrl != null)
            f.setFloorPlanImageUrl(floorPlanImageUrl);
        if (accessible != null)
            f.setAccessible(accessible);
        f.setUpdatedAt(Instant.now());
        floorRepo.save(f);
        audit("FLOOR_UPDATED", "floors", actorEmail, actorRole,
                "Updated floor " + floorId + " (status=" + f.getFloorPlanStatus() + ").",
                "تم تحديث بيانات الدور " + floorId + ".");
        return f;
    }

    @Transactional
    public PoiEntity createPoi(
            String id,
            String buildingId,
            String floorId,
            String category,
            String nameEn,
            String nameAr,
            List<String> entrancePointIds,
            boolean verifiedRoomData,
            String actorEmail,
            String actorRole) {
        String safeBuildingId = Objects.requireNonNull(buildingId, "Building id is required");
        String safeFloorId = Objects.requireNonNull(floorId, "Floor id is required");
        buildingRepo.findById(safeBuildingId)
                .orElseThrow(() -> new IllegalArgumentException("Unknown buildingId: " + safeBuildingId));
        CampusFloorEntity floor = floorRepo.findById(safeFloorId)
                .filter(fl -> fl.getBuildingId().equals(safeBuildingId))
                .orElseThrow(() -> new IllegalArgumentException("Invalid floorId for building: " + safeFloorId));

        List<String> validDoors = entrancePointIds == null ? List.of()
                : entrancePointIds.stream().filter(Objects::nonNull).toList();
        for (String doorId : validDoors) {
            String safeDoorId = Objects.requireNonNull(doorId);
            pointRepo.findById(safeDoorId)
                    .filter(pt -> pt.getFloorId().equals(safeFloorId))
                    .orElseThrow(
                            () -> new IllegalArgumentException("Invalid or cross-floor entrance node: " + safeDoorId));
        }

        if (nameEn == null || nameEn.isBlank()) {
            throw new IllegalArgumentException("POI nameEn is required");
        }
        if (category == null || category.isBlank()) {
            throw new IllegalArgumentException("POI category is required");
        }
        String poiId = Objects.requireNonNull(
                (id == null || id.isBlank()) ? "poi-" + UUID.randomUUID().toString().substring(0, 10) : id.trim());
        if (id != null && !id.isBlank() && poiRepo.existsById(poiId)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "POI id already exists: " + poiId);
        }
        PoiEntity poi = new PoiEntity();
        poi.setId(poiId);
        poi.setBuildingId(buildingId);
        poi.setFloorId(floorId);
        poi.setFloorLevel(floor.getLevelIndex());
        poi.setCategory(category);
        poi.setNameEn(nameEn.trim());
        poi.setNameAr(nameAr == null || nameAr.isBlank() ? nameEn.trim() : nameAr.trim());
        poi.setVerifiedRoomData(verifiedRoomData);
        poi.setAvailability(validDoors.isEmpty() ? "pending-data" : "available");
        poi.setPrimaryMapPointId(validDoors.isEmpty() ? null : validDoors.get(0));
        poiRepo.save(poi);

        for (int i = 0; i < validDoors.size(); i++) {
            poiEntranceRepo.save(new PoiEntranceEntity(new PoiEntranceId(poiId, validDoors.get(i)), i));
        }
        audit("POI_CREATED", "pois", actorEmail, actorRole,
                "Added POI " + poiId + " (" + nameEn + ") in " + buildingId + ".",
                "تمت إضافة وجهة " + poiId + ".");
        return poi;
    }

    @Transactional
    public void deletePoi(String poiId, String actorEmail, String actorRole) {
        String safePoiId = Objects.requireNonNull(poiId, "POI id is required");
        PoiEntity existing = Objects.requireNonNull(
                poiRepo.findById(safePoiId)
                        .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "POI not found")));
        poiRepo.delete(existing);
        audit("POI_DELETED", "pois", actorEmail, actorRole,
                "Deleted POI " + poiId,
                "تم حذف الوجهة " + poiId);
    }

    public Map<String, Object> validateDatasetImport(
            String buildingId,
            List<Map<String, Object>> nodes,
            List<Map<String, Object>> segments,
            List<Map<String, Object>> pois) {
        List<String> errors = new ArrayList<>();
        if (buildingId == null || !buildingRepo.existsById(Objects.requireNonNull(buildingId))) {
            errors.add("Unknown target buildingId: " + buildingId);
        }
        Set<String> nodeIds = new HashSet<>();
        if (nodes != null) {
            for (Map<String, Object> n : nodes) {
                String nid = String.valueOf(n.getOrDefault("id", "")).trim();
                if (nid.isBlank())
                    errors.add("Node missing id");
                else if (!nodeIds.add(nid))
                    errors.add("Duplicate node id: " + nid);
            }
        }
        if (segments != null) {
            for (Map<String, Object> s : segments) {
                String from = Objects.requireNonNull(String.valueOf(s.getOrDefault("fromPointId", "")));
                String to = Objects.requireNonNull(String.valueOf(s.getOrDefault("toPointId", "")));
                Object distObj = s.get("distanceMeters");
                double dist = distObj instanceof Number num ? num.doubleValue() : -1;
                if (!nodeIds.contains(from) && !pointRepo.existsById(from))
                    errors.add("Unknown fromPointId: " + from);
                if (!nodeIds.contains(to) && !pointRepo.existsById(to))
                    errors.add("Unknown toPointId: " + to);
                if (!Double.isFinite(dist) || dist < 0)
                    errors.add("Invalid negative/missing distance on segment from " + from);
            }
        }
        if (pois != null) {
            for (Map<String, Object> p : pois) {
                String pid = String.valueOf(p.getOrDefault("id", "")).trim();
                if (pid.isBlank())
                    errors.add("POI missing id");
            }
        }
        Map<String, Object> res = new LinkedHashMap<>();
        res.put("valid", errors.isEmpty());
        res.put("errors", errors);
        res.put("nodeCount", nodes == null ? 0 : nodes.size());
        res.put("segmentCount", segments == null ? 0 : segments.size());
        res.put("poiCount", pois == null ? 0 : pois.size());
        return res;
    }

    @Transactional
    public GraphReleaseEntity publishBuildingGraph(String buildingId, boolean publish, String actorEmail,
            String actorRole) {
        String safeBuildingId = Objects.requireNonNull(buildingId, "Building id is required");
        CampusBuildingEntity building = buildingRepo.findById(safeBuildingId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Building not found"));
        List<MapPointEntity> pts = pointRepo.findByBuildingIdOrderByFloorLevelAscIdAsc(safeBuildingId);
        List<PathSegmentEntity> segs = segmentRepo.findByBuildingIdOrderByIdAsc(safeBuildingId);
        if (publish && (pts.isEmpty() || segs.isEmpty())) {
            throw new IllegalArgumentException("Cannot publish empty graph for building: " + buildingId);
        }
        if (publish && segs.stream().anyMatch(seg -> !seg.isDistanceVerified())) {
            throw new IllegalArgumentException(
                    "Cannot publish graph release while unverified provisional distances remain (is_distance_verified=false).");
        }
        GraphReleaseEntity release = releaseRepo.findFirstByBuildingIdOrderByCreatedAtDesc(buildingId)
                .orElseGet(() -> {
                    GraphReleaseEntity r = new GraphReleaseEntity();
                    r.setId("rel-" + buildingId + "-" + System.currentTimeMillis());
                    r.setBuildingId(buildingId);
                    r.setVersionLabel("v1.0");
                    return r;
                });
        release.setPublished(publish);
        release.setGraphStatus(publish ? "published" : "prototype-simulation");
        release.setApprovedByEmail(actorEmail);
        release.setApprovedAt(Instant.now());
        releaseRepo.save(release);

        building.setNavigationStatus(publish ? "verified_graph" : "provisional_graph");
        building.setUpdatedAt(Instant.now());
        buildingRepo.save(building);

        audit("GRAPH_PUBLISH_TOGGLED", "routes", actorEmail, actorRole,
                "Set building " + buildingId + " graph published=" + publish,
                "تم تحديث حالة نشر شبكة مبنى " + buildingId + ".");
        return release;
    }

    public List<AppUserEntity> listUsers() {
        return userRepo.findAllByOrderByCreatedAtDesc();
    }

    @Transactional
    public AppUserEntity updateUserRole(String userId, String role, String actorEmail, String actorRole) {
        String normalizedRole = role == null ? "" : role.trim().toUpperCase(Locale.ROOT);
        if (!Set.of("USER", "ADMIN").contains(normalizedRole)) {
            throw new IllegalArgumentException("Role must be USER or ADMIN");
        }
        String safeUserId = Objects.requireNonNull(userId, "User id is required");
        AppUserEntity target = userRepo.findById(safeUserId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
        if ("SUPER_ADMIN".equals(target.getRole())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Cannot downgrade bootstrap SUPER_ADMIN via API");
        }
        target.setRole(normalizedRole);
        target.setUpdatedAt(Instant.now());
        userRepo.save(target);
        audit("USER_ROLE_CHANGED", "users", actorEmail, actorRole,
                "Updated user " + target.getUniversityEmail() + " role to " + normalizedRole,
                "تم تعديل صلاحية المستخدم " + target.getUniversityEmail() + " إلى " + normalizedRole);
        return target;
    }

    @Transactional
    public AppUserEntity updateUserStatus(String userId, Boolean active, Boolean affiliationVerified, String actorEmail,
            String actorRole) {
        String safeUserId = Objects.requireNonNull(userId, "User id is required");
        AppUserEntity target = userRepo.findById(safeUserId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
        if ("SUPER_ADMIN".equals(target.getRole())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Cannot modify bootstrap SUPER_ADMIN via API");
        }
        if ("ADMIN".equals(target.getRole()) && !"SUPER_ADMIN".equals(actorRole)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Only SUPER_ADMIN can modify ADMIN accounts");
        }
        if (active != null) {
            target.setActive(active);
        }
        if (affiliationVerified != null) {
            target.setAffiliationVerified(affiliationVerified);
        }
        target.setUpdatedAt(Instant.now());
        userRepo.save(target);
        audit("USER_STATUS_UPDATED", "users", actorEmail, actorRole,
                "Updated status/affiliation for " + target.getUniversityEmail(),
                "تم تحديث حالة المستخدم " + target.getUniversityEmail());
        return target;
    }

    public List<AuditLogEntity> getRecentAuditLogs() {
        return auditRepo.findTop100ByOrderByCreatedAtDesc();
    }

    private void audit(String action, String module, String email, String role, String en, String ar) {
        AuditLogEntity log = new AuditLogEntity();
        log.setId("audit-" + UUID.randomUUID());
        log.setAction(action);
        log.setModule(module);
        log.setActorEmail(email);
        log.setActorRole(role);
        log.setSummaryEn(en);
        log.setSummaryAr(ar);
        log.setSource("BACKEND_API");
        auditRepo.save(log);
    }
}
