package com.badynav.api;

import com.badynav.service.QrManagementService;
import java.util.List;
import java.util.Map;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/qr")
public class QrController {
    private final QrManagementService qrService;

    public QrController(QrManagementService qrService) {
        this.qrService = qrService;
    }

    public record ResolveQrRequest(String qrToken) {}

    @PostMapping("/resolve")
    public Map<String, Object> resolve(@RequestBody ResolveQrRequest req) {
        if (req == null) throw new IllegalArgumentException("qrToken is required");
        return qrService.resolveQrToken(req.qrToken());
    }

    @GetMapping("/cds-checkpoints")
    public List<Map<String, Object>> cdsCheckpoints() {
        return qrService.listAll().stream()
            .filter(cp -> "computing-data-science".equals(cp.getBuildingId()) && cp.isActive())
            .map(cp -> NavigationService.map(
                "id", cp.getId(),
                "qrToken", cp.getQrToken(),
                "buildingId", cp.getBuildingId(),
                "floorId", cp.getFloorId(),
                "floorLevel", cp.getFloorLevel(),
                "entranceLabelEn", cp.getEntranceLabelEn(),
                "entranceLabelAr", cp.getEntranceLabelAr(),
                "checkpointCategory", cp.getCheckpointCategory(),
                "mapPointId", cp.getMapPointId(),
                "verificationStatus", cp.getVerificationStatus(),
                "physicallyVerified", cp.isPhysicallyVerified()
            ))
            .toList();
    }
}
