package com.badynav.routing;
import java.nio.file.Paths;

public class Main {
    public static void main(String[] args) throws Exception {
        CampusData data = new CampusData(Paths.get("data"));
        if (args.length > 0 && args[0].equalsIgnoreCase("search")) {
            String query = args.length > 1 ? args[1] : "";
            for (Destination d : data.search(query)) {
                System.out.println(d.getName() + " | floor " + d.getFloor() + " | " + d.getId());
            }
            return;
        }
        String start = args.length > 0 ? args[0] : "CDS-F0-LOBBY";
        String end = args.length > 1 ? args[1] : "CS127";
        VerticalPreference preference = args.length > 2 ? VerticalPreference.valueOf(args[2]) : VerticalPreference.BEST_AVAILABLE;
        RoutePlanner planner = new RoutePlanner(new DijkstraStrategy(preference));
        Destination destination = data.findDestination(end);
        Route route = planner.calculateRoute(data.getGraph(), start, destination);
        System.out.println("PROTOTYPE ONLY - unverified paths and estimated distances.");
        if (route == null) { System.out.println("No route found"); return; }
        for (MapPoint point : route.getPoints()) System.out.println(point.getId() + " | " + point.getLabel());
        System.out.printf(java.util.Locale.ROOT, "Estimated prototype distance: %.1f m%n", route.getTotalDistance());
        for (String step : new InstructionGenerator().generate(route)) System.out.println(step);
    }
}
