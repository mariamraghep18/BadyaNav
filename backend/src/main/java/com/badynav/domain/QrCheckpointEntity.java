package com.badynav.domain;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "qr_checkpoints")
public class QrCheckpointEntity {
    @Id
    @Column(length = 100)
    private String id;

    @Column(name = "qr_token", nullable = false, unique = true, length = 128)
    private String qrToken;

    @Column(name = "building_id", nullable = false, length = 80)
    private String buildingId;

    @Column(name = "floor_id", nullable = false, length = 100)
    private String floorId;

    @Column(name = "floor_level", nullable = false)
    private int floorLevel;

    @Column(name = "entrance_label_en", nullable = false, length = 200)
    private String entranceLabelEn;

    @Column(name = "entrance_label_ar", nullable = false, length = 200)
    private String entranceLabelAr;

    @Column(name = "checkpoint_category", nullable = false, length = 40)
    private String checkpointCategory;

    @Column(name = "map_point_id", length = 100)
    private String mapPointId;

    @Column(name = "is_active", nullable = false)
    private boolean active = true;

    @Column(name = "is_physically_verified", nullable = false)
    private boolean physicallyVerified;

    @Column(name = "verification_status", nullable = false, length = 32)
    private String verificationStatus = "TEMPLATE_ONLY";

    @Column(name = "expires_at")
    private Instant expiresAt;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt = Instant.now();

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt = Instant.now();

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getQrToken() { return qrToken; }
    public void setQrToken(String qrToken) { this.qrToken = qrToken; }
    public String getBuildingId() { return buildingId; }
    public void setBuildingId(String buildingId) { this.buildingId = buildingId; }
    public String getFloorId() { return floorId; }
    public void setFloorId(String floorId) { this.floorId = floorId; }
    public int getFloorLevel() { return floorLevel; }
    public void setFloorLevel(int floorLevel) { this.floorLevel = floorLevel; }
    public String getEntranceLabelEn() { return entranceLabelEn; }
    public void setEntranceLabelEn(String entranceLabelEn) { this.entranceLabelEn = entranceLabelEn; }
    public String getEntranceLabelAr() { return entranceLabelAr; }
    public void setEntranceLabelAr(String entranceLabelAr) { this.entranceLabelAr = entranceLabelAr; }
    public String getCheckpointCategory() { return checkpointCategory; }
    public void setCheckpointCategory(String checkpointCategory) { this.checkpointCategory = checkpointCategory; }
    public String getMapPointId() { return mapPointId; }
    public void setMapPointId(String mapPointId) { this.mapPointId = mapPointId; }
    public boolean isActive() { return active; }
    public void setActive(boolean active) { this.active = active; }
    public boolean isPhysicallyVerified() { return physicallyVerified; }
    public void setPhysicallyVerified(boolean physicallyVerified) { this.physicallyVerified = physicallyVerified; }
    public String getVerificationStatus() { return verificationStatus; }
    public void setVerificationStatus(String verificationStatus) { this.verificationStatus = verificationStatus; }
    public Instant getExpiresAt() { return expiresAt; }
    public void setExpiresAt(Instant expiresAt) { this.expiresAt = expiresAt; }
    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
    public Instant getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }
}
