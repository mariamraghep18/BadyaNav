package com.badynav.api;

import com.badynav.domain.SharedRouteEntity;
import com.badynav.security.JwtAuthenticationFilter.AuthenticatedPrincipal;
import com.badynav.service.ShareService;
import java.util.LinkedHashMap;
import java.util.Map;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/share")
public class ShareController {
    private final ShareService shareService;

    public ShareController(ShareService shareService) {
        this.shareService = shareService;
    }

    public record CreateShareRequest(
        String originPointId,
        String destinationId,
        String destinationNameEn,
        String destinationNameAr,
        String buildingId,
        String checkpointLabel,
        String verticalPreference,
        Double totalDistanceMeters,
        String routeSnapshotJson
    ) {}

    @PostMapping
    public Map<String, Object> create(
        @RequestBody CreateShareRequest req,
        @AuthenticationPrincipal AuthenticatedPrincipal principal
    ) {
        if (req == null || req.destinationId() == null || req.buildingId() == null) {
            throw new IllegalArgumentException("destinationId and buildingId are required");
        }
        ShareService.CreatedShareResult created = shareService.createShare(
            req.originPointId() == null ? "CDS-F0-LOBBY" : req.originPointId(),
            req.destinationId(),
            req.destinationNameEn() == null ? req.destinationId() : req.destinationNameEn(),
            req.destinationNameAr(),
            req.buildingId(),
            req.checkpointLabel(),
            req.verticalPreference(),
            req.totalDistanceMeters(),
            req.routeSnapshotJson(),
            principal != null ? principal.userId() : null
        );
        Map<String, Object> dto = toDto(created.entity());
        dto.put("revokeToken", created.revokeToken());
        return dto;
    }

    @GetMapping("/{shareId}")
    public Map<String, Object> get(@PathVariable String shareId) {
        return toDto(shareService.getActiveShare(shareId));
    }

    @DeleteMapping("/{shareId}")
    public Map<String, Object> revoke(
        @PathVariable String shareId,
        @RequestHeader(value = "X-Share-Revoke-Token", required = false) String revokeToken,
        @AuthenticationPrincipal AuthenticatedPrincipal principal
    ) {
        shareService.revokeShare(
            shareId,
            principal != null ? principal.userId() : null,
            principal != null ? principal.role() : null,
            revokeToken
        );
        return NavigationService.map("revoked", true, "shareId", shareId);
    }

    private static Map<String, Object> toDto(SharedRouteEntity e) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("shareId", e.getShareId());
        m.put("originPointId", e.getOriginPointId());
        m.put("destinationId", e.getDestinationId());
        m.put("destinationNameEn", e.getDestinationNameEn());
        m.put("destinationNameAr", e.getDestinationNameAr());
        m.put("buildingId", e.getBuildingId());
        m.put("checkpointLabel", e.getCheckpointLabel());
        m.put("verticalPreference", e.getVerticalPreference());
        m.put("totalDistanceMeters", e.getTotalDistanceMeters());
        m.put("routeSnapshotJson", e.getRouteSnapshotJson());
        m.put("createdAt", e.getCreatedAt().toString());
        m.put("expiresAt", e.getExpiresAt().toString());
        return m;
    }
}
