package com.badynav.domain;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "map_points")
public class MapPointEntity {
    @Id
    @Column(length = 100)
    private String id;

    @Column(name = "building_id", nullable = false, length = 80)
    private String buildingId;

    @Column(name = "floor_id", nullable = false, length = 100)
    private String floorId;

    @Column(name = "floor_level", nullable = false)
    private int floorLevel;

    @Column(name = "label_en", nullable = false, length = 200)
    private String labelEn;

    @Column(name = "label_ar", nullable = false, length = 200)
    private String labelAr;

    @Column(name = "point_kind", nullable = false, length = 32)
    private String pointKind;

    private Double latitude;
    private Double longitude;

    @Column(name = "schematic_x")
    private Double schematicX;

    @Column(name = "schematic_y")
    private Double schematicY;

    @Column(nullable = false)
    private boolean accessible;

    @Column(name = "is_available", nullable = false)
    private boolean available = true;

    @Column(length = 64)
    private String confidence;

    @Column(name = "survey_record_id", length = 100)
    private String surveyRecordId;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt = Instant.now();

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getBuildingId() { return buildingId; }
    public void setBuildingId(String buildingId) { this.buildingId = buildingId; }
    public String getFloorId() { return floorId; }
    public void setFloorId(String floorId) { this.floorId = floorId; }
    public int getFloorLevel() { return floorLevel; }
    public void setFloorLevel(int floorLevel) { this.floorLevel = floorLevel; }
    public String getLabelEn() { return labelEn; }
    public void setLabelEn(String labelEn) { this.labelEn = labelEn; }
    public String getLabelAr() { return labelAr; }
    public void setLabelAr(String labelAr) { this.labelAr = labelAr; }
    public String getPointKind() { return pointKind; }
    public void setPointKind(String pointKind) { this.pointKind = pointKind; }
    public Double getLatitude() { return latitude; }
    public void setLatitude(Double latitude) { this.latitude = latitude; }
    public Double getLongitude() { return longitude; }
    public void setLongitude(Double longitude) { this.longitude = longitude; }
    public Double getSchematicX() { return schematicX; }
    public void setSchematicX(Double schematicX) { this.schematicX = schematicX; }
    public Double getSchematicY() { return schematicY; }
    public void setSchematicY(Double schematicY) { this.schematicY = schematicY; }
    public boolean isAccessible() { return accessible; }
    public void setAccessible(boolean accessible) { this.accessible = accessible; }
    public boolean isAvailable() { return available; }
    public void setAvailable(boolean available) { this.available = available; }
    public String getConfidence() { return confidence; }
    public void setConfidence(String confidence) { this.confidence = confidence; }
    public String getSurveyRecordId() { return surveyRecordId; }
    public void setSurveyRecordId(String surveyRecordId) { this.surveyRecordId = surveyRecordId; }
    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
}
