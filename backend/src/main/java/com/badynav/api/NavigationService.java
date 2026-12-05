package com.badynav.api;

import com.badynav.routing.*;
import java.io.IOException;
import java.nio.file.*;
import java.util.*;

// Pure Java adapter: calls the original routing engine, not a second algorithm.
public class NavigationService {
    public static final String STATUS = "prototype-simulation";
    public static final String BUILDING = "computing-data-science";
    private final CampusData data;
    private final Map<EdgeKey, String> edgeIds = new HashMap<>();
    private record EdgeKey(String from, String to, double distance, ConnectionType type) {}

    public NavigationService(Path folder) throws IOException {
        data = new CampusData(folder);
        List<String> rows = Files.readAllLines(folder.resolve("edges.tsv"));
        for (String row : rows.subList(1, rows.size())) {
            if (row.isBlank()) continue;
            String[] r = row.split("\t", -1);
            double distance = Double.parseDouble(r[3]);
            ConnectionType type = ConnectionType.valueOf(r[4].toUpperCase(Locale.ROOT));
            edgeIds.put(new EdgeKey(r[1], r[2], distance, type), r[0]);
            if (Boolean.parseBoolean(r[5])) edgeIds.put(new EdgeKey(r[2], r[1], distance, type), r[0]);
        }
    }

    public List<Destination> search(String query) { return data.search(query); }

    public Map<String, Object> calculate(String start, String destination, String preference, String transport) {
        if (start == null || start.isBlank() || destination == null || destination.isBlank()) {
            throw new IllegalArgumentException("startPointId and destinationPointId are required");
        }
        if (transport != null && !transport.equals("WALKING")) {
            throw new IllegalArgumentException("Only WALKING transport is supported");
        }
        VerticalPreference mode = preference == null ? VerticalPreference.BEST_AVAILABLE : VerticalPreference.valueOf(preference);
        CampusGraph graph = data.getGraph();
        if (graph.getPoint(start) == null) throw new IllegalArgumentException("Unknown startPointId: " + start);
        // The contract accepts a node ID; POI IDs and unique room names are also supported.
        Destination poi = graph.getPoint(destination) == null ? data.findDestination(destination) : null;
        Route elevator = plan(start, destination, poi, VerticalPreference.ELEVATOR);
        Route stairs = plan(start, destination, poi, VerticalPreference.STAIRS);
        Route primary = switch (mode) {
            case ELEVATOR -> elevator;
            case STAIRS -> stairs;
            case BEST_AVAILABLE -> plan(start, destination, poi, mode);
        };
        String closer = elevator == null || stairs == null ? "insufficient-data" :
            Math.abs(elevator.getTotalDistance() - stairs.getTotalDistance()) < 1e-8 ? "equal" :
            elevator.getTotalDistance() < stairs.getTotalDistance() ? "elevator" : "stairs";
        return map("primaryRoute", primary == null ? null : routeDto(primary, mode),
            "elevatorOption", option(elevator), "stairsOption", option(stairs), "closerOption", closer,
            "recommendationReasonEn", "Prototype estimates only; distances and accessibility are not verified.",
            "recommendationReasonAr", "مسارات تجريبية فقط؛ المسافات وإمكانية الوصول غير مؤكدة.", "graphStatus", STATUS);
    }

    private Route plan(String start, String end, Destination poi, VerticalPreference mode) {
        RoutePlanner planner = new RoutePlanner(new DijkstraStrategy(mode));
        return poi == null ? planner.calculateRoute(data.getGraph(), start, end) : planner.calculateRoute(data.getGraph(), start, poi);
    }

    private Map<String, Object> option(Route route) {
        Map<String, Object> result = map("available", route != null, "distanceMeters", route == null ? null : route.getTotalDistance(), "estimatedSeconds", null);
        if (route == null) result.put("reasonIfUnavailable", "No connected prototype route for this preference");
        return result;
    }

    private Map<String, Object> routeDto(Route route, VerticalPreference mode) {
        List<Map<String, Object>> steps = new ArrayList<>();
        List<String> ids = route.getPoints().stream().map(MapPoint::getId).toList();
        List<String> directions = new InstructionGenerator().generate(route);
        int i = 0;
        for (PathSegment edge : route.getSegments()) {
            MapPoint from = edge.getFrom(), to = edge.getTo();
            String type = edge.getType().name().toLowerCase(Locale.ROOT);
            String maneuver = switch (edge.getType()) { case ELEVATOR -> "elevator"; case STAIRS -> "stairs"; default -> "straight"; };
            String ar = switch (edge.getType()) { case ELEVATOR -> "استخدم المصعد إلى الدور " + to.getFloor(); case STAIRS -> "استخدم السلم إلى الدور " + to.getFloor(); default -> "تابع إلى " + to.getLabel(); };
            String id = edgeIds.get(new EdgeKey(from.getId(), to.getId(), edge.getDistance(), edge.getType()));
            if (id == null) throw new IllegalStateException("Segment ID missing");
            Map<String, Object> step = map("stepNumber", i + 1, "segmentId", id, "fromPoint", point(from), "toPoint", point(to),
                "instructionEn", directions.get(i), "instructionAr", ar, "distanceMeters", edge.getDistance(), "maneuver", maneuver);
            if (from.getFloor() != to.getFloor() && (type.equals("stairs") || type.equals("elevator"))) {
                step.put("floorTransition", map("fromFloorId", floorId(from.getFloor()), "toFloorId", floorId(to.getFloor()), "via", type));
            }
            steps.add(step);
            i++;
        }
        return map("id", UUID.randomUUID().toString(), "originPointId", ids.getFirst(), "destinationPointId", ids.getLast(),
            "strategyUsed", switch (mode) { case ELEVATOR -> "ELEVATOR_PREFERRED"; case STAIRS -> "STAIRS_PREFERRED"; default -> "DIJKSTRA_SHORTEST"; },
            "verticalPreference", switch (mode) { case ELEVATOR -> "elevator"; case STAIRS -> "stairs"; default -> "any"; },
            "graphStatus", STATUS, "totalDistanceMeters", route.getTotalDistance(), "estimatedDurationSeconds", null,
            "steps", steps, "pointIds", ids, "instructions", directions);
    }

    private Map<String, Object> point(MapPoint p) {
        return map("id", p.getId(), "label", p.getLabel(), "buildingId", BUILDING, "floorId", floorId(p.getFloor()), "floor", p.getFloor(),
            "latitude", p.getLatitude(), "longitude", p.getLongitude(), "schematicX", p.getSchematicX(), "schematicY", p.getSchematicY(),
            "pointKind", p.getPointKind(), "accessible", false, "isAvailable", true);
    }
    private String floorId(int floor) { return BUILDING + "-" + switch (floor) { case 0 -> "ground"; case 1 -> "first"; case 2 -> "second"; default -> throw new IllegalArgumentException("Unknown floor"); }; }
    static Map<String, Object> map(Object... pairs) {
        Map<String, Object> map = new LinkedHashMap<>();
        for (int i = 0; i < pairs.length; i += 2) map.put((String) pairs[i], pairs[i+1]);
        return map;
    }
}
