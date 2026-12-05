package com.badynav.routing;
public class PathSegment {
    private final MapPoint from, to;
    private final double distance;
    private final ConnectionType type;
    private final boolean bidirectional;

    public PathSegment(MapPoint from, MapPoint to, double distance) {
        this(from, to, distance, ConnectionType.CORRIDOR, true);
    }
    public PathSegment(MapPoint from, MapPoint to, double distance,
                       ConnectionType type, boolean bidirectional) {
        if (from == null || to == null || type == null ||
            !Double.isFinite(distance) || distance < 0) {
            throw new IllegalArgumentException("Invalid segment");
        }
        this.from = from;
        this.to = to;
        this.distance = distance;
        this.type = type;
        this.bidirectional = bidirectional;
    }
    public MapPoint getFrom() { return from; }
    public MapPoint getTo() { return to; }
    public double getDistance() { return distance; }
    public ConnectionType getType() { return type; }
    public boolean isBidirectional() { return bidirectional; }
}
