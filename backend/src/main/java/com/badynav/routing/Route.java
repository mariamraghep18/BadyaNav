package com.badynav.routing;
import java.util.*;

public class Route {
    private final List<MapPoint> points;
    private final List<PathSegment> segments;
    private final double totalDistance;

    public Route(List<MapPoint> points, double totalDistance) {
        this(points, Collections.emptyList(), totalDistance);
    }
    public Route(List<MapPoint> points, List<PathSegment> segments, double totalDistance) {
        this.points = Collections.unmodifiableList(new ArrayList<>(points));
        this.segments = Collections.unmodifiableList(new ArrayList<>(segments));
        this.totalDistance = totalDistance;
    }
    public List<MapPoint> getPoints() { return points; }
    public List<PathSegment> getSegments() { return segments; }
    public double getTotalDistance() { return totalDistance; }
}
