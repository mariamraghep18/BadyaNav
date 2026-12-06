package com.badynav.routing;
import java.util.*;

public class CampusGraph {
    private final Map<String, MapPoint> points = new HashMap<>();
    private final Map<String, List<PathSegment>> edges = new HashMap<>();

    public void addPoint(MapPoint point) {
        if (points.putIfAbsent(point.getId(), point) != null) {
            throw new IllegalArgumentException("Duplicate point: " + point.getId());
        }
        edges.put(point.getId(), new ArrayList<>());
    }
    public void addSegment(PathSegment segment) {
        String from = segment.getFrom().getId();
        String to = segment.getTo().getId();
        if (!points.containsKey(from) || !points.containsKey(to)) {
            throw new IllegalArgumentException("Point not found");
        }
        edges.get(from).add(segment);
        if (segment.isBidirectional()) {
            edges.get(to).add(new PathSegment(segment.getTo(), segment.getFrom(),
                segment.getDistance(), segment.getType(), true));
        }
    }
    public MapPoint getPoint(String id) { return points.get(id); }
    public List<PathSegment> getNeighbors(String id) {
        return Collections.unmodifiableList(edges.getOrDefault(id, Collections.emptyList()));
    }
    public Map<String, MapPoint> getPoints() { return Collections.unmodifiableMap(points); }
}
