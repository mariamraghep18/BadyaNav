package com.badynav.domain;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "path_segments")
public class PathSegmentEntity {
    @Id
    @Column(length = 100)
    private String id;

    @Column(name = "building_id", nullable = false, length = 80)
    private String buildingId;

    @Column(name = "from_point_id", nullable = false, length = 100)
    private String fromPointId;

    @Column(name = "to_point_id", nullable = false, length = 100)
    private String toPointId;

    @Column(name = "distance_meters", nullable = false)
    private double distanceMeters;

    @Column(name = "estimated_seconds")
    private Integer estimatedSeconds;

    @Column(name = "segment_type", nullable = false, length = 32)
    private String segmentType;

    @Column(nullable = false)
    private boolean bidirectional = true;

    @Column(nullable = false)
    private boolean accessible;

    @Column(name = "is_available", nullable = false)
    private boolean available = true;

    @Column(name = "is_distance_verified", nullable = false)
    private boolean distanceVerified;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt = Instant.now();

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getBuildingId() { return buildingId; }
    public void setBuildingId(String buildingId) { this.buildingId = buildingId; }
    public String getFromPointId() { return fromPointId; }
    public void setFromPointId(String fromPointId) { this.fromPointId = fromPointId; }
    public String getToPointId() { return toPointId; }
    public void setToPointId(String toPointId) { this.toPointId = toPointId; }
    public double getDistanceMeters() { return distanceMeters; }
    public void setDistanceMeters(double distanceMeters) { this.distanceMeters = distanceMeters; }
    public Integer getEstimatedSeconds() { return estimatedSeconds; }
    public void setEstimatedSeconds(Integer estimatedSeconds) { this.estimatedSeconds = estimatedSeconds; }
    public String getSegmentType() { return segmentType; }
    public void setSegmentType(String segmentType) { this.segmentType = segmentType; }
    public boolean isBidirectional() { return bidirectional; }
    public void setBidirectional(boolean bidirectional) { this.bidirectional = bidirectional; }
    public boolean isAccessible() { return accessible; }
    public void setAccessible(boolean accessible) { this.accessible = accessible; }
    public boolean isAvailable() { return available; }
    public void setAvailable(boolean available) { this.available = available; }
    public boolean isDistanceVerified() { return distanceVerified; }
    public void setDistanceVerified(boolean distanceVerified) { this.distanceVerified = distanceVerified; }
    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
}
