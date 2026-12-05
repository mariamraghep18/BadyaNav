package com.badynav.routing;
import java.util.*;

public class DijkstraStrategy implements RouteStrategy {

    private final VerticalPreference preference;

    public DijkstraStrategy() {
        this(VerticalPreference.BEST_AVAILABLE);
    }

    public DijkstraStrategy(VerticalPreference preference) {
        this.preference = Objects.requireNonNull(preference);
    }

    private static class NodeDistance {
        String id;
        double distance;

        NodeDistance(String id, double distance) {
            this.id = id;
            this.distance = distance;
        }
    }

    @Override
    public Route findRoute(CampusGraph graph,
                           String start, String end) {

        if (graph.getPoint(start) == null ||
            graph.getPoint(end) == null) {
            throw new IllegalArgumentException("Invalid point");
        }

        Map<String, Double> distances = new HashMap<>();
        Map<String, PathSegment> previous = new HashMap<>();

        PriorityQueue<NodeDistance> queue =
            new PriorityQueue<>(
                Comparator.comparingDouble(n -> n.distance)
            );

        for (String id : graph.getPoints().keySet()) {
            distances.put(id, Double.POSITIVE_INFINITY);
        }

        distances.put(start, 0.0);
        queue.add(new NodeDistance(start, 0.0));

        while (!queue.isEmpty()) {

            NodeDistance current = queue.poll();

            if (current.distance > distances.get(current.id)) {
                continue;
            }

            if (current.id.equals(end)) {
                break;
            }

            for (PathSegment road : graph.getNeighbors(current.id)) {

                if (preference == VerticalPreference.ELEVATOR &&
                    road.getType() == ConnectionType.STAIRS) continue;
                if (preference == VerticalPreference.STAIRS &&
                    road.getType() == ConnectionType.ELEVATOR) continue;

                String neighbor = road.getTo().getId();

                double newDistance =
                    current.distance + road.getDistance();

                if (newDistance < distances.get(neighbor)) {

                    distances.put(neighbor, newDistance);
                    previous.put(neighbor, road);

                    queue.add(new NodeDistance(neighbor, newDistance));
                }
            }
        }

        if (distances.get(end) == Double.POSITIVE_INFINITY) {
            return null;
        }

        List<MapPoint> path = new ArrayList<>();

        List<PathSegment> segments = new ArrayList<>();
        String current = end;

        while (current != null) {
            path.add(graph.getPoint(current));
            PathSegment incoming = previous.get(current);
            if (incoming == null) break;
            segments.add(incoming);
            current = incoming.getFrom().getId();
        }

        Collections.reverse(path);

        Collections.reverse(segments);
        return new Route(path, segments, distances.get(end));
    }
}