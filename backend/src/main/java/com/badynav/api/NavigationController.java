package com.badynav.api;

import com.badynav.repository.CampusBuildingRepository;
import com.badynav.repository.CampusFloorRepository;
import com.badynav.service.OtpMailService;
import java.nio.file.Path;
import java.util.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.ClassPathResource;
import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/v1")
public class NavigationController {
    private final NavigationService service;
    private final CampusBuildingRepository buildingRepo;
    private final CampusFloorRepository floorRepo;
    private final OtpMailService mailService;
    private final Path floorPlansDir;

    public NavigationController(
        NavigationService service,
        CampusBuildingRepository buildingRepo,
        CampusFloorRepository floorRepo,
        OtpMailService mailService,
        @Value("${badynav.floor-plans-dir:floor-plans}") String floorPlansFolder
    ) {
        this.service = service;
        this.buildingRepo = buildingRepo;
        this.floorRepo = floorRepo;
        this.mailService = mailService;
        this.floorPlansDir = Path.of(floorPlansFolder).toAbsolutePath();
    }

    @GetMapping("/health")
    public Map<String, Object> health() {
        Map<String, Object> summary = service.healthSummary();
        summary.put("smtpConfigured", mailService.isSmtpConfigured());
        return summary;
    }

    @GetMapping("/campus/buildings")
    public List<Map<String, Object>> buildings() {
        return service.listBuildings();
    }

    @GetMapping("/campus/buildings/{id}/floors")
    public List<Map<String, Object>> floors(@PathVariable String id) {
        if (!buildingRepo.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Unknown building: " + id);
        }
        return floorRepo.findByBuildingIdOrderByLevelIndexAsc(id).stream()
            .map(f -> NavigationService.map(
                "id", f.getId(),
                "level", f.getLevelIndex(),
                "levelCode", f.getLevelCode(),
                "name", f.getNameEn(),
                "nameAr", f.getNameAr(),
                "floorPlanStatus", f.getFloorPlanStatus(),
                "floorPlanImage", f.getFloorPlanImageUrl(),
                "isAccessible", f.isAccessible()
            ))
            .toList();
    }

    @GetMapping("/campus/pois")
    public List<Map<String, Object>> pois() {
        return service.listPois();
    }

    @GetMapping("/routing/graph")
    public Map<String, Object> graph() {
        return service.routingGraphSnapshot();
    }

    @GetMapping("/search")
    public List<Map<String, Object>> search(@RequestParam(defaultValue = "") String q) {
        return service.searchPois(q);
    }

    @GetMapping("/floor-plans/{floor}")
    public ResponseEntity<Resource> floorPlan(@PathVariable String floor) {
        if (!Set.of("ground", "first", "second").contains(floor)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Unknown floor");
        }
        Resource cp = new ClassPathResource("floor-plans/" + floor + ".webp");
        if (cp.exists()) {
            return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType("image/webp"))
                .body(cp);
        }
        Resource fs = new FileSystemResource(floorPlansDir.resolve(floor + ".webp"));
        if (!fs.exists()) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Floor plan missing");
        }
        return ResponseEntity.ok()
            .contentType(MediaType.parseMediaType("image/webp"))
            .body(fs);
    }

    public record Preferences(String transport, String verticalTransition) {}

    public record RouteRequest(String startPointId, String destinationPointId, Preferences preferences) {}

    @PostMapping("/routes/calculate")
    public Map<String, Object> calculate(@RequestBody RouteRequest request) {
        if (request == null) {
            throw new IllegalArgumentException("Route request payload is required");
        }
        Preferences p = request.preferences();
        return service.calculate(
            request.startPointId(),
            request.destinationPointId(),
            p == null ? null : p.verticalTransition(),
            p == null ? null : p.transport()
        );
    }

    @GetMapping("/routes/calculate")
    public Map<String, Object> calculateGet(
        @RequestParam String start,
        @RequestParam String end,
        @RequestParam(defaultValue = "BEST_AVAILABLE") String preference
    ) {
        return service.calculate(start, end, preference, "WALKING");
    }
}
