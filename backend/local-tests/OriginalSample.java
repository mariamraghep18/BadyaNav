package com.badynav.routing;
public class OriginalSample {
    public static void main(String[] args) {

        MapPoint A = new MapPoint("A", 30.1, 31.2);
        MapPoint B = new MapPoint("B", 30.2, 31.3);
        MapPoint C = new MapPoint("C", 30.3, 31.4);
        MapPoint D = new MapPoint("D", 30.4, 31.5);

        CampusGraph graph = new CampusGraph();

        graph.addPoint(A);
        graph.addPoint(B);
        graph.addPoint(C);
        graph.addPoint(D);

        graph.addSegment(new PathSegment(A, B, 100));
        graph.addSegment(new PathSegment(A, C, 40));
        graph.addSegment(new PathSegment(B, D, 80));
        graph.addSegment(new PathSegment(C, D, 60));

        DijkstraStrategy dijkstra = new DijkstraStrategy();

        Route route = dijkstra.findRoute(graph, "A", "D");

        if (route == null) {
            System.out.println("No route found");
        } else {
            for (MapPoint point : route.getPoints()) {
                System.out.println(point.getId());
            }

            System.out.println("Total distance: "
                + route.getTotalDistance() + " meters");
        }
    }
}