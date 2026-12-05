package com.badynav.routing;
import java.nio.file.Paths;

public class RoutingTests {
    private static int checks;
    private static void check(boolean condition, String message) {
        if (!condition) throw new AssertionError(message);
        checks++;
    }
    public static void main(String[] args) throws Exception {
        CampusData data = new CampusData(Paths.get("data"));
        CampusGraph graph = data.getGraph();
        String start = "CDS-F0-LOBBY";
        RoutePlanner any = new RoutePlanner(new DijkstraStrategy());
        Destination room = data.findDestination("CS 127");
        check(room.getEntrancePointIds().size() == 2, "Two doors");
        Route best = any.calculateRoute(graph, start, room);
        Route a = any.calculateRoute(graph, start, room.getEntrancePointIds().get(0));
        Route b = any.calculateRoute(graph, start, room.getEntrancePointIds().get(1));
        check(Math.abs(best.getTotalDistance() - Math.min(a.getTotalDistance(), b.getTotalDistance())) < 1e-8, "Best door");
        for (VerticalPreference pref : VerticalPreference.values()) {
            RoutePlanner planner = new RoutePlanner(new DijkstraStrategy(pref));
            for (Destination d : data.getDestinations()) {
                Route r = planner.calculateRoute(graph, start, d);
                check(r != null, "Connected prototype: " + d.getName());
                check(d.getEntrancePointIds().contains(r.getPoints().get(r.getPoints().size()-1).getId()), "Correct destination");
                double sum = 0;
                for (int i=0;i<r.getSegments().size();i++) {
                    PathSegment s = r.getSegments().get(i);
                    check(s.getFrom() == r.getPoints().get(i) && s.getTo() == r.getPoints().get(i+1), "Ordered segments");
                    check(pref != VerticalPreference.ELEVATOR || s.getType() != ConnectionType.STAIRS, "No stairs");
                    check(pref != VerticalPreference.STAIRS || s.getType() != ConnectionType.ELEVATOR, "No elevator");
                    sum += s.getDistance();
                }
                check(Math.abs(sum-r.getTotalDistance())<1e-8,"Correct total");
            }
        }
        check(any.calculateRoute(graph,start,start).getTotalDistance()==0,"Same start and end");
        graph.addPoint(new MapPoint("ISOLATED",0,0));
        check(any.calculateRoute(graph,start,"ISOLATED")==null,"Disconnected");
        try { any.calculateRoute(graph,start,"INVALID"); throw new AssertionError("Invalid ID accepted"); }
        catch (IllegalArgumentException expected) { checks++; }
        try { new PathSegment(graph.getPoint(start),graph.getPoint("ISOLATED"),Double.NaN); throw new AssertionError("NaN accepted"); }
        catch (IllegalArgumentException expected) { checks++; }
        CampusGraph tiny = new CampusGraph();
        MapPoint x = new MapPoint("X",0,0), y = new MapPoint("Y",0,0);
        tiny.addPoint(x); tiny.addPoint(y);
        tiny.addSegment(new PathSegment(x,y,5,ConnectionType.CORRIDOR,false));
        check(any.calculateRoute(tiny,"X","Y").getTotalDistance()==5,"One way forward");
        check(any.calculateRoute(tiny,"Y","X")==null,"One way reverse blocked");
        System.out.println("PASS: " + checks + " assertions (software tests only, not field validation)");
    }
}
