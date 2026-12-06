package com.badynav.routing;
public class RoutePlanner {
    private final RouteStrategy strategy;
    public RoutePlanner(RouteStrategy strategy) { this.strategy = strategy; }
    public Route calculateRoute(CampusGraph graph, String start, String end) {
        return strategy.findRoute(graph, start, end);
    }
    public Route calculateRoute(CampusGraph graph, String start, Destination destination) {
        Route best = null;
        for (String doorId : destination.getEntrancePointIds()) {
            if (doorId == null || graph.getPoint(doorId) == null) {
                continue;
            }
            Route candidate = calculateRoute(graph, start, doorId);
            if (candidate != null && (best == null ||
                candidate.getTotalDistance() < best.getTotalDistance())) {
                best = candidate;
            }
        }
        return best;
    }
}
