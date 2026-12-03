public class RoutePlanner {
    private RouteStrategy strategy;

    public RoutePlanner(RouteStrategy strategy) {
        this.strategy = strategy;
    }

    public Route calculateRoute(CampusGraph graph,
                                String start, String end) {
        return strategy.findRoute(graph, start, end);
    }
}