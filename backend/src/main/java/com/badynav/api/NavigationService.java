package com.badynav.api;

import com.badynav.domain.*;
import com.badynav.repository.*;
import com.badynav.routing.*;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.util.*;
import javax.sql.DataSource;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Database-backed adapter bridging PostgreSQL JPA datasets and the pure Java OOP routing engine.
 * Reads graph nodes, weighted segments, and POIs dynamically so administrative updates propagate immediately.
 */
@Service
public class NavigationService {
    public static final String CDS_BUILDING = "computing-data-science";

    private final CampusBuildingRepository buildingRepo;
    private final CampusFloorRepository floorRepo;
    private final GraphReleaseRepository releaseRepo;
    private final MapPointRepository pointRepo;
    private final PathSegmentRepository segmentRepo;
    private final PoiRepository poiRepo;
    private final PoiEntranceRepository entranceRepo;
    private final DataSource dataSource;

    public NavigationService(
        CampusBuildingRepository buildingRepo,
        CampusFloorRepository floorRepo,
        GraphReleaseRepository releaseRepo,
        MapPointRepository pointRepo,
        PathSegmentRepository segmentRepo,
        PoiRepository poiRepo,
        PoiEntranceRepository entranceRepo,
        DataSource dataSource
    ) {
        this.buildingRepo = buildingRepo;
        this.floorRepo = floorRepo;
        this.releaseRepo = releaseRepo;
        this.pointRepo = pointRepo;
        this.segmentRepo = segmentRepo;
        this.poiRepo = poiRepo;
        this.entranceRepo = entranceRepo;
        this.dataSource = dataSource;
    }

    public Map<String, Object> livenessSummary() {
        return map("status", "UP", "check", "liveness");
    }

    public boolean isDatabaseReady() {
        try (Connection conn = dataSource.getConnection();
             PreparedStatement stmt = conn.prepareStatement("SELECT 1")) {
            stmt.setQueryTimeout(5);
            return stmt.execute();
        } catch (Exception ex) {
            return false;
        }
    }

    public Map<String, Object> healthSummary() {
        GraphReleaseEntity release = releaseRepo.findFirstByBuildingIdOrderByCreatedAtDesc(CDS_BUILDING).orElse(null);
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("status", "UP");
        m.put("database", "UP");
        m.put("graphStatus", release != null ? release.getGraphStatus() : "prototype-simulation");
        m.put("published", release != null && release.isPublished());
        m.put("buildings", buildingRepo.count());
        m.put("nodes", pointRepo.count());
        m.put("segments", segmentRepo.count());
        m.put("destinations", poiRepo.count());
        return m;
    }

    @Transactional(readOnly = true)
    public List<Map<String, Object>> listBuildings() {
        List<CampusBuildingEntity> all = buildingRepo.findAllByOrderByIdAsc();
        List<Map<String, Object>> out = new ArrayList<>();
        for (CampusBuildingEntity b : all) {
            List<Map<String, Object>> floors = floorRepo.findByBuildingIdOrderByLevelIndexAsc(b.getId())
                .stream()
                .map(f -> map(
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

            Map<String, Object> bm = new LinkedHashMap<>();
            bm.put("id", b.getId());
            bm.put("code", b.getCode());
            bm.put("name", b.getNameEn());
            bm.put("nameAr", b.getNameAr());
            bm.put("shortName", b.getShortNameEn());
            bm.put("shortNameAr", b.getShortNameAr());
            bm.put("descriptionEn", b.getDescriptionEn());
            bm.put("descriptionAr", b.getDescriptionAr());
            bm.put("entityKind", b.getEntityKind());
            bm.put("isStartingPoint", b.isStartingPoint());
            bm.put("isActive", b.isActive());
            bm.put("operationalStatus", b.getOperationalStatus());
            bm.put("navigationStatus", b.getNavigationStatus());
            bm.put("accentTone", b.getAccentTone());
            bm.put("coordinatesStatus", b.getCoordinatesStatus());
            bm.put("latitude", b.getLatitude());
            bm.put("longitude", b.getLongitude());
            bm.put("schematicX", b.getSchematicX());
            bm.put("schematicY", b.getSchematicY());
            bm.put("photoUrl", b.getPhotoUrl());
            bm.put("floors", floors);
            out.add(bm);
        }
        return out;
    }

    @Transactional(readOnly = true)
    public List<Map<String, Object>> listPois() {
        Map<String, List<String>> doorMap = buildDoorMap();
        return poiRepo.findAllByOrderByBuildingIdAscFloorLevelAscIdAsc().stream()
            .map(p -> poiDto(p, doorMap.getOrDefault(p.getId(), List.of())))
            .toList();
    }

    @Transactional(readOnly = true)
    public List<Map<String, Object>> searchPois(String query) {
        String q = normalize(query == null ? "" : query);
        Map<String, List<String>> doorMap = buildDoorMap();
        return poiRepo.findAllByOrderByBuildingIdAscFloorLevelAscIdAsc().stream()
            .filter(p -> q.isEmpty()
                || normalize(p.getNameEn()).contains(q)
                || normalize(p.getNameAr()).contains(q)
                || normalize(p.getId()).contains(q)
                || normalize(p.getCategory()).contains(q))
            .map(p -> poiDto(p, doorMap.getOrDefault(p.getId(), List.of())))
            .toList();
    }

    @Transactional(readOnly = true)
    public Map<String, Object> routingGraphSnapshot() {
        GraphReleaseEntity release = releaseRepo.findFirstByBuildingIdOrderByCreatedAtDesc(CDS_BUILDING).orElse(null);
        List<MapPointEntity> pts = pointRepo.findAll();
        List<PathSegmentEntity> segs = segmentRepo.findAll();

        Map<String, Object> out = new LinkedHashMap<>();
        out.put("graphStatus", release != null ? release.getGraphStatus() : "prototype-simulation");
        out.put("version", release != null ? release.getVersionLabel() : "CDS-v1-draft");
        out.put("published", release != null && release.isPublished());
        out.put("notes", release != null ? release.getNotes() : "Provisional campus graph.");
        out.put("points", pts.stream().map(this::pointDto).toList());
        out.put("segments", segs.stream().map(this::segmentDto).toList());
        return out;
    }

    @Transactional(readOnly = true)
    public Map<String, Object> calculate(String start, String destination, String preference, String transport) {
        if (start == null || start.isBlank() || destination == null || destination.isBlank()) {
            throw new IllegalArgumentException("startPointId and destinationPointId are required");
        }
        if (transport != null && !transport.trim().equalsIgnoreCase("WALKING")) {
            throw new IllegalArgumentException("Only WALKING transport is supported");
        }
        VerticalPreference mode = preference == null || preference.isBlank()
            ? VerticalPreference.BEST_AVAILABLE
            : VerticalPreference.valueOf(preference.trim().toUpperCase(Locale.ROOT));

        LoadedGraph loaded = loadCampusGraphFromDb();
        CampusGraph graph = loaded.graph();

        if (graph.getPoint(start) == null) {
            throw new IllegalArgumentException("Unknown startPointId: " + start);
        }

        Destination poi = graph.getPoint(destination) == null
            ? resolveDestination(loaded.destinations(), destination)
            : null;

        Route elevator = plan(graph, start, destination, poi, VerticalPreference.ELEVATOR);
        Route stairs = plan(graph, start, destination, poi, VerticalPreference.STAIRS);
        Route primary = switch (mode) {
            case ELEVATOR -> elevator;
            case STAIRS -> stairs;
            case BEST_AVAILABLE -> plan(graph, start, destination, poi, mode);
        };

        String closer = elevator == null || stairs == null
            ? "insufficient-data"
            : Math.abs(elevator.getTotalDistance() - stairs.getTotalDistance()) < 1e-8
                ? "equal"
                : elevator.getTotalDistance() < stairs.getTotalDistance() ? "elevator" : "stairs";

        GraphReleaseEntity release = releaseRepo.findFirstByBuildingIdOrderByCreatedAtDesc(CDS_BUILDING).orElse(null);
        String graphStatus = release != null ? release.getGraphStatus() : "prototype-simulation";
        boolean published = release != null && release.isPublished();

        return map(
            "primaryRoute", primary == null ? null : routeDto(primary, mode, loaded, graphStatus),
            "elevatorOption", optionDto(elevator),
            "stairsOption", optionDto(stairs),
            "closerOption", closer,
            "published", published,
            "recommendationReasonEn", published
                ? "Shortest verified path calculated via campus graph."
                : "Prototype estimates only; distances and physical accessibility are unverified (published=false).",
            "recommendationReasonAr", published
                ? "تم حساب أقصر مسار معتمد عبر خريطة الحرم."
                : "مسارات تجريبية فقط؛ المسافات وإمكانية الوصول غير مؤكدة بعد.",
            "graphStatus", graphStatus
        );
    }

    private LoadedGraph loadCampusGraphFromDb() {
        CampusGraph graph = new CampusGraph();
        Map<String, MapPointEntity> entityById = new HashMap<>();
        for (MapPointEntity p : pointRepo.findByAvailableTrueOrderByFloorLevelAscIdAsc()) {
            entityById.put(p.getId(), p);
            graph.addPoint(new MapPoint(
                p.getId(),
                p.getLabelEn(),
                p.getFloorLevel(),
                p.getLatitude(),
                p.getLongitude(),
                p.getSchematicX(),
                p.getSchematicY(),
                p.getPointKind()
            ));
        }

        Map<EdgeKey, PathSegmentEntity> segmentByKey = new HashMap<>();
        for (PathSegmentEntity s : segmentRepo.findAll()) {
            if (!s.isAvailable()) continue;
            MapPoint from = graph.getPoint(s.getFromPointId());
            MapPoint to = graph.getPoint(s.getToPointId());
            if (from == null || to == null) continue;
            ConnectionType type = ConnectionType.valueOf(s.getSegmentType().toUpperCase(Locale.ROOT));
            graph.addSegment(new PathSegment(from, to, s.getDistanceMeters(), type, s.isBidirectional()));
            segmentByKey.put(new EdgeKey(s.getFromPointId(), s.getToPointId(), s.getDistanceMeters(), type), s);
            if (s.isBidirectional()) {
                segmentByKey.put(new EdgeKey(s.getToPointId(), s.getFromPointId(), s.getDistanceMeters(), type), s);
            }
        }

        Map<String, List<String>> doorMap = buildDoorMap();
        List<Destination> destinations = new ArrayList<>();
        for (PoiEntity p : poiRepo.findAllByOrderByBuildingIdAscFloorLevelAscIdAsc()) {
            List<String> doors = doorMap.getOrDefault(p.getId(), List.of());
            if (doors.isEmpty()) continue;
            int floorLevel = p.getFloorLevel() == null ? 0 : p.getFloorLevel();
            destinations.add(new Destination(p.getId(), p.getNameEn(), floorLevel, p.getCategory(), doors));
        }
        return new LoadedGraph(graph, entityById, segmentByKey, destinations);
    }

    private Destination resolveDestination(List<Destination> destinations, String query) {
        String norm = normalize(query);
        for (Destination d : destinations) {
            if (normalize(d.getId()).equals(norm)) return d;
        }
        List<Destination> byName = destinations.stream()
            .filter(d -> normalize(d.getName()).equals(norm))
            .toList();
        if (byName.size() == 1) return byName.get(0);
        throw new IllegalArgumentException("Unknown or unroutable destination: " + query);
    }

    private Route plan(CampusGraph graph, String start, String end, Destination poi, VerticalPreference mode) {
        RoutePlanner planner = new RoutePlanner(new DijkstraStrategy(mode));
        return poi == null
            ? planner.calculateRoute(graph, start, end)
            : planner.calculateRoute(graph, start, poi);
    }

    private Map<String, Object> optionDto(Route route) {
        Map<String, Object> result = map(
            "available", route != null,
            "distanceMeters", route == null ? null : route.getTotalDistance(),
            "estimatedSeconds", null
        );
        if (route == null) {
            result.put("reasonIfUnavailable", "No connected route for this vertical preference.");
        }
        return result;
    }

    private Map<String, Object> routeDto(
        Route route,
        VerticalPreference mode,
        LoadedGraph loaded,
        String graphStatus
    ) {
        List<Map<String, Object>> steps = new ArrayList<>();
        List<String> ids = route.getPoints().stream()
            .map(pt -> Objects.requireNonNull(pt).getId())
            .toList();
        List<String> directions = new InstructionGenerator().generate(route);
        boolean allVerifiedAccessible = !route.getSegments().isEmpty();

        int i = 0;
        for (PathSegment edge : route.getSegments()) {
            MapPoint from = edge.getFrom();
            MapPoint to = edge.getTo();
            String type = edge.getType().name().toLowerCase(Locale.ROOT);
            String maneuver = switch (edge.getType()) {
                case ELEVATOR -> "elevator";
                case STAIRS -> "stairs";
                default -> "straight";
            };
            String ar = switch (edge.getType()) {
                case ELEVATOR -> "استخدم المصعد إلى الدور " + to.getFloor();
                case STAIRS -> "استخدم السلم إلى الدور " + to.getFloor();
                default -> "تابع إلى " + to.getLabel();
            };

            PathSegmentEntity segEntity = loaded.segmentByKey()
                .get(new EdgeKey(from.getId(), to.getId(), edge.getDistance(), edge.getType()));
            String segId = segEntity != null ? segEntity.getId() : "seg-" + i;
            if (segEntity == null || !segEntity.isAccessible()) {
                allVerifiedAccessible = false;
            }

            MapPointEntity fromEnt = loaded.pointById().get(from.getId());
            MapPointEntity toEnt = loaded.pointById().get(to.getId());
            if (fromEnt == null || !fromEnt.isAccessible() || toEnt == null || !toEnt.isAccessible()) {
                allVerifiedAccessible = false;
            }

            Map<String, Object> step = map(
                "stepNumber", i + 1,
                "segmentId", segId,
                "fromPoint", fromEnt != null ? pointDto(fromEnt) : fallbackPointDto(from),
                "toPoint", toEnt != null ? pointDto(toEnt) : fallbackPointDto(to),
                "instructionEn", directions.get(i),
                "instructionAr", ar,
                "distanceMeters", edge.getDistance(),
                "maneuver", maneuver
            );
            if (from.getFloor() != to.getFloor() && (type.equals("stairs") || type.equals("elevator"))) {
                step.put("floorTransition", map(
                    "fromFloorId", floorIdFor(fromEnt != null ? fromEnt.getBuildingId() : CDS_BUILDING, from.getFloor()),
                    "toFloorId", floorIdFor(toEnt != null ? toEnt.getBuildingId() : CDS_BUILDING, to.getFloor()),
                    "via", type
                ));
            }
            steps.add(step);
            i++;
        }

        return map(
            "id", UUID.randomUUID().toString(),
            "originPointId", ids.getFirst(),
            "destinationPointId", ids.getLast(),
            "strategyUsed", switch (mode) {
                case ELEVATOR -> "ELEVATOR_PREFERRED";
                case STAIRS -> "STAIRS_PREFERRED";
                default -> "DIJKSTRA_SHORTEST";
            },
            "verticalPreference", switch (mode) {
                case ELEVATOR -> "elevator";
                case STAIRS -> "stairs";
                default -> "any";
            },
            "graphStatus", graphStatus,
            "verifiedAccessible", allVerifiedAccessible,
            "totalDistanceMeters", route.getTotalDistance(),
            "estimatedDurationSeconds", null,
            "steps", steps,
            "pointIds", ids,
            "instructions", directions
        );
    }

    private Map<String, Object> poiDto(PoiEntity p, List<String> entranceIds) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id", p.getId());
        m.put("name", p.getNameEn());
        m.put("nameAr", p.getNameAr());
        m.put("buildingId", p.getBuildingId());
        m.put("floorId", p.getFloorId());
        m.put("floor", p.getFloorLevel() == null ? 0 : p.getFloorLevel());
        m.put("category", p.getCategory());
        m.put("entrancePointIds", entranceIds);
        m.put("linkedMapPointId", p.getPrimaryMapPointId());
        m.put("isVerifiedRoomData", p.isVerifiedRoomData());
        m.put("availability", p.getAvailability());
        return m;
    }

    private Map<String, Object> pointDto(MapPointEntity p) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id", p.getId());
        m.put("label", p.getLabelEn());
        m.put("labelAr", p.getLabelAr());
        m.put("buildingId", p.getBuildingId());
        m.put("floorId", p.getFloorId());
        m.put("floor", p.getFloorLevel());
        m.put("latitude", p.getLatitude());
        m.put("longitude", p.getLongitude());
        m.put("schematicX", p.getSchematicX());
        m.put("schematicY", p.getSchematicY());
        m.put("pointKind", p.getPointKind());
        m.put("accessible", p.isAccessible());
        m.put("isAvailable", p.isAvailable());
        return m;
    }

    private Map<String, Object> segmentDto(PathSegmentEntity s) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id", s.getId());
        m.put("fromPointId", s.getFromPointId());
        m.put("toPointId", s.getToPointId());
        m.put("distanceMeters", s.getDistanceMeters());
        m.put("estimatedSeconds", s.getEstimatedSeconds());
        m.put("segmentType", s.getSegmentType());
        m.put("bidirectional", s.isBidirectional());
        m.put("accessible", s.isAccessible());
        m.put("isAvailable", s.isAvailable());
        return m;
    }

    private Map<String, Object> fallbackPointDto(MapPoint p) {
        return map(
            "id", p.getId(),
            "label", p.getLabel(),
            "buildingId", CDS_BUILDING,
            "floorId", floorIdFor(CDS_BUILDING, p.getFloor()),
            "floor", p.getFloor(),
            "latitude", p.getLatitude(),
            "longitude", p.getLongitude(),
            "schematicX", p.getSchematicX(),
            "schematicY", p.getSchematicY(),
            "pointKind", p.getPointKind(),
            "accessible", false,
            "isAvailable", true
        );
    }

    private Map<String, List<String>> buildDoorMap() {
        Map<String, List<String>> doorMap = new HashMap<>();
        for (PoiEntranceEntity e : entranceRepo.findAllByOrderByIdPoiIdAscEntranceOrderAsc()) {
            doorMap.computeIfAbsent(e.getId().getPoiId(), k -> new ArrayList<>()).add(e.getId().getMapPointId());
        }
        return doorMap;
    }

    private static String floorIdFor(String buildingId, int floor) {
        return buildingId + "-" + switch (floor) {
            case 0 -> "ground";
            case 1 -> "first";
            case 2 -> "second";
            default -> "ground";
        };
    }

    private static String normalize(String text) {
        return text.toLowerCase(Locale.ROOT).replaceAll("\\s+", "");
    }

    public static Map<String, Object> map(Object... pairs) {
        Map<String, Object> map = new LinkedHashMap<>();
        for (int i = 0; i < pairs.length; i += 2) {
            map.put((String) pairs[i], pairs[i + 1]);
        }
        return map;
    }

    private record EdgeKey(String from, String to, double distance, ConnectionType type) {}

    private record LoadedGraph(
        CampusGraph graph,
        Map<String, MapPointEntity> pointById,
        Map<EdgeKey, PathSegmentEntity> segmentByKey,
        List<Destination> destinations
    ) {}
}
