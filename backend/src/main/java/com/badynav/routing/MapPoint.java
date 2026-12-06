package com.badynav.routing;
public class MapPoint {
    private final String id, label, pointKind;
    private final int floor;
    private final Double latitude, longitude, schematicX, schematicY;

    public MapPoint(String id, double latitude, double longitude) {
        this(id, id, -1, latitude, longitude, null, null, "junction");
    }

    public MapPoint(String id, String label, int floor, Double latitude,
                    Double longitude, Double schematicX, Double schematicY,
                    String pointKind) {
        this.id = id;
        this.label = label;
        this.floor = floor;
        this.latitude = latitude;
        this.longitude = longitude;
        this.schematicX = schematicX;
        this.schematicY = schematicY;
        this.pointKind = pointKind;
    }
    public String getId() { return id; }
    public String getLabel() { return label; }
    public int getFloor() { return floor; }
    public Double getLatitude() { return latitude; }
    public Double getLongitude() { return longitude; }
    public Double getSchematicX() { return schematicX; }
    public Double getSchematicY() { return schematicY; }
    public String getPointKind() { return pointKind; }
}
