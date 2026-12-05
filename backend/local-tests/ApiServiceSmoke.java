package com.badynav.api;

import java.nio.file.Path;
import java.util.*;

public class ApiServiceSmoke {
    static void check(boolean condition, String message) { if (!condition) throw new AssertionError(message); }
    public static void main(String[] args) throws Exception {
        NavigationService service = new NavigationService(Path.of("data"));
        check(service.search("CS127").size() == 1, "One CS127");
        check(service.search("CS127").getFirst().getEntrancePointIds().size() == 2, "Two entrances");
        var result = service.calculate("CDS-F0-LOBBY", "CS127", "BEST_AVAILABLE", "WALKING");
        var route = (Map<?,?>) result.get("primaryRoute");
        check(route != null, "Route exists");
        check(route.get("originPointId").equals("CDS-F0-LOBBY"), "Origin");
        check(service.search("CS127").getFirst().getEntrancePointIds().contains(route.get("destinationPointId")), "Door selected");
        check(route.get("totalDistanceMeters").equals(27.7) || Math.abs(((Number)route.get("totalDistanceMeters")).doubleValue()-27.7)<1e-8, "Distance");
        check(result.get("graphStatus").equals("prototype-simulation"), "Prototype label");
        for (String mode : List.of("ELEVATOR", "STAIRS")) {
            var r = (Map<?,?>) service.calculate("CDS-F0-LOBBY", "CS245", mode, "WALKING").get("primaryRoute");
            check(r != null, "Vertical route exists");
            for (Object o : (List<?>) r.get("steps")) {
                var step = (Map<?,?>) o;
                check(!step.get("maneuver").equals(mode.equals("ELEVATOR") ? "stairs" : "elevator"), "Mode obeyed");
                check(step.get("segmentId") != null, "Segment id");
            }
        }
        try { service.calculate("bad", "CS127", "BEST_AVAILABLE", "WALKING"); throw new AssertionError("Invalid start accepted"); }
        catch (IllegalArgumentException expected) {}
        try { service.calculate("CDS-F0-LOBBY", "bad", "BEST_AVAILABLE", "WALKING"); throw new AssertionError("Invalid end accepted"); }
        catch (IllegalArgumentException expected) {}
        System.out.println("PASS: API service smoke tests; CS127 distance = " + route.get("totalDistanceMeters") + "; selected door = " + route.get("destinationPointId"));
    }
}
