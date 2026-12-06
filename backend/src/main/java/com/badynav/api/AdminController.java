package com.badynav.api;

import com.badynav.domain.*;
import com.badynav.security.JwtAuthenticationFilter.AuthenticatedPrincipal;
import com.badynav.service.AdminManagementService;
import com.badynav.service.QrManagementService;
import java.util.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/admin")
@PreAuthorize("hasAnyRole('ADMIN', 'SUPER_ADMIN')")
public class AdminController {
    private final AdminManagementService adminService;
    private final QrManagementService qrService;

    public AdminController(AdminManagementService adminService, QrManagementService qrService) {
        this.adminService = adminService;
        this.qrService = qrService;
    }

    public record UpdateBuildingRequest(
            String operationalStatus,
            Boolean active,
            Double latitude,
            Double longitude,
            String photoUrl) {
    }

    @PatchMapping("/buildings/{id}")
    public CampusBuildingEntity updateBuilding(
            @PathVariable String id,
            @RequestBody UpdateBuildingRequest req,
            @AuthenticationPrincipal AuthenticatedPrincipal actor) {
        return adminService.updateBuilding(
                id,
                req.operationalStatus(),
                req.active(),
                req.latitude(),
                req.longitude(),
                req.photoUrl(),
                actor.email(),
                actor.role());
    }

    public record UpdateFloorRequest(String floorPlanStatus, String floorPlanImageUrl, Boolean accessible) {
    }

    @PatchMapping("/floors/{floorId}")
    public CampusFloorEntity updateFloor(
            @PathVariable String floorId,
            @RequestBody UpdateFloorRequest req,
            @AuthenticationPrincipal AuthenticatedPrincipal actor) {
        return adminService.updateFloor(
                floorId,
                req.floorPlanStatus(),
                req.floorPlanImageUrl(),
                req.accessible(),
                actor.email(),
                actor.role());
    }

    public record CreatePoiRequest(
            String id,
            String buildingId,
            String floorId,
            String category,
            String nameEn,
            String nameAr,
            List<String> entrancePointIds,
            Boolean verifiedRoomData) {
    }

    @PostMapping("/pois")
    public PoiEntity createPoi(
            @RequestBody CreatePoiRequest req,
            @AuthenticationPrincipal AuthenticatedPrincipal actor) {
        return adminService.createPoi(
                req.id(),
                req.buildingId(),
                req.floorId(),
                req.category(),
                req.nameEn(),
                req.nameAr(),
                req.entrancePointIds(),
                Boolean.TRUE.equals(req.verifiedRoomData()),
                actor.email(),
                actor.role());
    }

    @DeleteMapping("/pois/{poiId}")
    public Map<String, Object> deletePoi(
            @PathVariable String poiId,
            @AuthenticationPrincipal AuthenticatedPrincipal actor) {
        adminService.deletePoi(poiId, actor.email(), actor.role());
        return NavigationService.map("deleted", true, "poiId", poiId);
    }

    public record ImportDatasetRequest(
            String buildingId,
            List<Map<String, Object>> nodes,
            List<Map<String, Object>> segments,
            List<Map<String, Object>> pois) {
    }

    @PostMapping("/import/validate")
    public Map<String, Object> validateImport(@RequestBody ImportDatasetRequest req) {
        return adminService.validateDatasetImport(req.buildingId(), req.nodes(), req.segments(), req.pois());
    }

    public record PublishGraphRequest(boolean published) {
    }

    @PostMapping("/graph/{buildingId}/publish")
    public GraphReleaseEntity publishGraph(
            @PathVariable String buildingId,
            @RequestBody PublishGraphRequest req,
            @AuthenticationPrincipal AuthenticatedPrincipal actor) {
        return adminService.publishBuildingGraph(buildingId, req.published(), actor.email(), actor.role());
    }

    @GetMapping("/qr")
    public List<QrCheckpointEntity> listQr() {
        return qrService.listAll();
    }

    public record CreateQrRequest(
            String buildingId,
            String floorId,
            String entranceLabelEn,
            String entranceLabelAr,
            String checkpointCategory,
            String mapPointId) {
    }

    @PostMapping("/qr")
    public QrCheckpointEntity createQr(
            @RequestBody CreateQrRequest req,
            @AuthenticationPrincipal AuthenticatedPrincipal actor) {
        return qrService.createCheckpoint(
                req.buildingId(),
                req.floorId(),
                req.entranceLabelEn(),
                req.entranceLabelAr(),
                req.checkpointCategory(),
                req.mapPointId(),
                actor.email(),
                actor.role());
    }

    public record ToggleQrRequest(boolean active) {
    }

    @PatchMapping("/qr/{id}/status")
    public QrCheckpointEntity toggleQr(
            @PathVariable String id,
            @RequestBody ToggleQrRequest req,
            @AuthenticationPrincipal AuthenticatedPrincipal actor) {
        return qrService.toggleActive(id, req.active(), actor.email(), actor.role());
    }

    @GetMapping("/users")
    public List<Map<String, Object>> listUsers() {
        return adminService.listUsers().stream().map(u -> {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("id", u.getId());
            m.put("email", u.getUniversityEmail());
            m.put("universityMemberId", u.getUniversityMemberId());
            m.put("fullName", u.getFullName());
            m.put("role", u.getRole());
            m.put("emailVerified", u.isEmailVerified());
            m.put("affiliationVerified", u.isAffiliationVerified());
            m.put("active", u.isActive());
            m.put("createdAt", u.getCreatedAt().toString());
            return m;
        }).toList();
    }

    public record UpdateUserRoleRequest(String role) {
    }

    @PatchMapping("/users/{id}/role")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public Map<String, Object> updateUserRole(
            @PathVariable String id,
            @RequestBody UpdateUserRoleRequest req,
            @AuthenticationPrincipal AuthenticatedPrincipal actor) {
        AppUserEntity updated = adminService.updateUserRole(id, req.role(), actor.email(), actor.role());
        return NavigationService.map("id", updated.getId(), "email", updated.getUniversityEmail(), "role",
                updated.getRole());
    }

    public record UpdateUserStatusRequest(Boolean active, Boolean affiliationVerified) {
    }

    @PatchMapping("/users/{id}/status")
    public Map<String, Object> updateUserStatus(
            @PathVariable String id,
            @RequestBody UpdateUserStatusRequest req,
            @AuthenticationPrincipal AuthenticatedPrincipal actor) {
        AppUserEntity updated = adminService.updateUserStatus(id, req.active(), req.affiliationVerified(),
                actor.email(), actor.role());
        return NavigationService.map(
                "id", updated.getId(),
                "active", updated.isActive(),
                "affiliationVerified", updated.isAffiliationVerified());
    }

    @GetMapping("/audit-logs")
    public List<AuditLogEntity> auditLogs() {
        return adminService.getRecentAuditLogs();
    }
}
