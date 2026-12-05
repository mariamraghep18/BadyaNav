public interface RouteStrategy {
    Route findRoute(CampusGraph graph, String start, String end);
}