package com.badynav.api;

import com.badynav.routing.Destination;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ObjectNode;
import java.io.IOException;
import java.nio.file.Path;
import java.util.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.core.io.FileSystemResource;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/v1")
@CrossOrigin(origins = {"http://localhost:5173", "http://127.0.0.1:5173"}, allowCredentials = "true")
public class NavigationController {
    private final NavigationService service;
    private final JsonNode dataset;
    private final Path floorPlans;

    public NavigationController(NavigationService service, ObjectMapper mapper,
                                @Value("${badynav.data-dir}") String folder) throws IOException {
        this.service = service;
        Path data = Path.of(folder).toAbsolutePath();
        dataset = mapper.readTree(data.resolve("cds-graph.json").toFile());
        floorPlans = data.resolveSibling("floor-plans");
    }

    @GetMapping("/health")
    public Map<String,Object> health() {
        return NavigationService.map("status", "UP", "graphStatus", NavigationService.STATUS, "published", false,
            "nodes", dataset.path("points").size(), "segments", dataset.path("segments").size(), "destinations", dataset.path("pois").size());
    }
    @GetMapping("/campus/buildings")
    public List<JsonNode> buildings() { return List.of(dataset.path("building")); }

    @GetMapping("/campus/buildings/{id}/floors")
    public JsonNode floors(@PathVariable String id) {
        if (!NavigationService.BUILDING.equals(id)) throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Unknown building");
        return dataset.path("building").path("floors");
    }
    @GetMapping("/campus/pois")
    public JsonNode pois() { return dataset.path("pois"); }

    @GetMapping("/routing/graph")
    public JsonNode graph() {
        ObjectNode graph = ((ObjectNode) dataset).deepCopy();
        graph.retain("graphStatus", "version", "published", "points", "segments", "notes");
        return graph;
    }
    @GetMapping("/search")
    public List<Destination> search(@RequestParam(defaultValue = "") String q) { return service.search(q); }

    @GetMapping("/floor-plans/{floor}")
    public ResponseEntity<FileSystemResource> floorPlan(@PathVariable String floor) {
        if (!Set.of("ground", "first", "second").contains(floor)) throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Unknown floor");
        FileSystemResource resource = new FileSystemResource(floorPlans.resolve(floor + ".webp"));
        if (!resource.exists()) throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Floor plan missing");
        return ResponseEntity.ok().contentType(MediaType.parseMediaType("image/webp")).body(resource);
    }

    public record Preferences(String transport, String verticalTransition) {}
    public record RouteRequest(String startPointId, String destinationPointId, Preferences preferences) {}

    @PostMapping("/routes/calculate")
    public Map<String,Object> calculate(@RequestBody RouteRequest request) {
        Preferences p = request.preferences();
        return service.calculate(request.startPointId(), request.destinationPointId(), p == null ? null : p.verticalTransition(), p == null ? null : p.transport());
    }

    // Convenient browser-only test endpoint; the website uses the POST contract above.
    @GetMapping("/routes/calculate")
    public Map<String,Object> calculateGet(@RequestParam String start, @RequestParam String end,
                                          @RequestParam(defaultValue = "BEST_AVAILABLE") String preference) {
        return service.calculate(start, end, preference, "WALKING");
    }

    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<Map<String,Object>> invalid(IllegalArgumentException error) {
        return ResponseEntity.badRequest().body(NavigationService.map("code", "VALIDATION_ERROR", "message", error.getMessage(), "status", 400));
    }
    @ExceptionHandler(ResponseStatusException.class)
    public ResponseEntity<Map<String,Object>> notFound(ResponseStatusException error) {
        return ResponseEntity.status(error.getStatusCode()).body(NavigationService.map("code", "NOT_FOUND", "message", error.getReason(), "status", error.getStatusCode().value()));
    }
}
