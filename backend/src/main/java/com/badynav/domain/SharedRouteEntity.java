package com.badynav.domain;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "shared_routes")
public class SharedRouteEntity {
    @Id
    @Column(name = "share_id", length = 64)
    private String shareId;

    @Column(name = "origin_point_id", nullable = false, length = 100)
    private String originPointId;

    @Column(name = "destination_id", nullable = false, length = 100)
    private String destinationId;

    @Column(name = "destination_name_en", nullable = false, length = 200)
    private String destinationNameEn;

    @Column(name = "destination_name_ar", nullable = false, length = 200)
    private String destinationNameAr;

    @Column(name = "building_id", nullable = false, length = 80)
    private String buildingId;

    @Column(name = "checkpoint_label", length = 200)
    private String checkpointLabel;

    @Column(name = "vertical_preference", nullable = false, length = 24)
    private String verticalPreference;

    @Column(name = "total_distance_meters")
    private Double totalDistanceMeters;

    @Column(name = "route_snapshot_json", columnDefinition = "TEXT")
    private String routeSnapshotJson;

    @Column(name = "created_by_user_id", length = 64)
    private String createdByUserId;

    @Column(name = "revoke_token_hash", length = 128)
    private String revokeTokenHash;

    @Column(name = "revoked_at")
    private Instant revokedAt;

    @Column(name = "expires_at", nullable = false)
    private Instant expiresAt;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt = Instant.now();

    public String getShareId() { return shareId; }
    public void setShareId(String shareId) { this.shareId = shareId; }
    public String getOriginPointId() { return originPointId; }
    public void setOriginPointId(String originPointId) { this.originPointId = originPointId; }
    public String getDestinationId() { return destinationId; }
    public void setDestinationId(String destinationId) { this.destinationId = destinationId; }
    public String getDestinationNameEn() { return destinationNameEn; }
    public void setDestinationNameEn(String destinationNameEn) { this.destinationNameEn = destinationNameEn; }
    public String getDestinationNameAr() { return destinationNameAr; }
    public void setDestinationNameAr(String destinationNameAr) { this.destinationNameAr = destinationNameAr; }
    public String getBuildingId() { return buildingId; }
    public void setBuildingId(String buildingId) { this.buildingId = buildingId; }
    public String getCheckpointLabel() { return checkpointLabel; }
    public void setCheckpointLabel(String checkpointLabel) { this.checkpointLabel = checkpointLabel; }
    public String getVerticalPreference() { return verticalPreference; }
    public void setVerticalPreference(String verticalPreference) { this.verticalPreference = verticalPreference; }
    public Double getTotalDistanceMeters() { return totalDistanceMeters; }
    public void setTotalDistanceMeters(Double totalDistanceMeters) { this.totalDistanceMeters = totalDistanceMeters; }
    public String getRouteSnapshotJson() { return routeSnapshotJson; }
    public void setRouteSnapshotJson(String routeSnapshotJson) { this.routeSnapshotJson = routeSnapshotJson; }
    public String getCreatedByUserId() { return createdByUserId; }
    public void setCreatedByUserId(String createdByUserId) { this.createdByUserId = createdByUserId; }
    public String getRevokeTokenHash() { return revokeTokenHash; }
    public void setRevokeTokenHash(String revokeTokenHash) { this.revokeTokenHash = revokeTokenHash; }
    public Instant getRevokedAt() { return revokedAt; }
    public void setRevokedAt(Instant revokedAt) { this.revokedAt = revokedAt; }
    public Instant getExpiresAt() { return expiresAt; }
    public void setExpiresAt(Instant expiresAt) { this.expiresAt = expiresAt; }
    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
}
