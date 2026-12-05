package com.badynav.routing;
import java.nio.file.*;
import java.io.IOException;
import java.util.*;

public class CampusData {
    private final CampusGraph graph = new CampusGraph();
    private final Building building = new Building("computing-data-science", "Computing and Data Science");
    private final List<Destination> destinations = new ArrayList<>();

    public CampusData(Path folder) throws IOException {
        for (int i = 0; i < 3; i++) building.addFloor(new Floor(i));
        for (String[] row : rows(folder.resolve("nodes.tsv"))) {
            graph.addPoint(new MapPoint(row[0], row[1], Integer.parseInt(row[2]),
                number(row[3]), number(row[4]), number(row[5]), number(row[6]), row[7]));
        }
        for (String[] row : rows(folder.resolve("edges.tsv"))) {
            graph.addSegment(new PathSegment(graph.getPoint(row[1]), graph.getPoint(row[2]),
                Double.parseDouble(row[3]), ConnectionType.valueOf(row[4].toUpperCase(Locale.ROOT)),
                Boolean.parseBoolean(row[5])));
        }
        for (String[] row : rows(folder.resolve("pois.tsv"))) {
            int floor = Integer.parseInt(row[2]);
            List<String> doors = Arrays.asList(row[4].split("\\|"));
            for (String door : doors) {
                MapPoint point = graph.getPoint(door);
                if (point == null || point.getFloor() != floor) throw new IllegalArgumentException("Bad door: " + door);
            }
            Destination destination = row[3].equals("lecture-room") || row[3].equals("teaching-lab")
                || row[3].equals("deans-office")
                ? new Room(row[0], row[1], floor, row[3], doors)
                : new Destination(row[0], row[1], floor, row[3], doors);
            destinations.add(destination);
            building.getFloor(floor).addDestination(destination);
        }
    }
    private static List<String[]> rows(Path path) throws IOException {
        List<String> lines = Files.readAllLines(path);
        List<String[]> rows = new ArrayList<>();
        for (int i = 1; i < lines.size(); i++) {
            if (!lines.get(i).trim().isEmpty()) rows.add(lines.get(i).split("\t", -1));
        }
        return rows;
    }
    private static Double number(String s) { return s.isEmpty() ? null : Double.valueOf(s); }
    public CampusGraph getGraph() { return graph; }
    public Building getBuilding() { return building; }
    public List<Destination> getDestinations() { return Collections.unmodifiableList(destinations); }
    public List<Destination> search(String text) {
        String query = normalize(text);
        List<Destination> matches = new ArrayList<>();
        for (Destination d : destinations) {
            if (normalize(d.getName()).contains(query) || normalize(d.getId()).contains(query)) matches.add(d);
        }
        return matches;
    }
    public Destination findDestination(String text) {
        for (Destination d : destinations) {
            if (normalize(d.getId()).equals(normalize(text)) || normalize(d.getName()).equals(normalize(text))) {
                // Prefer an exact ID; repeated names (stairs etc.) require an explicit ID.
                if (normalize(d.getId()).equals(normalize(text))) return d;
            }
        }
        List<Destination> exact = new ArrayList<>();
        for (Destination d : destinations) if (normalize(d.getName()).equals(normalize(text))) exact.add(d);
        if (exact.size() != 1) throw new IllegalArgumentException("Unknown or ambiguous destination: " + text + "; use search or POI ID");
        return exact.get(0);
    }
    private static String normalize(String text) { return text.toLowerCase(Locale.ROOT).replaceAll("\\s+", ""); }
}
