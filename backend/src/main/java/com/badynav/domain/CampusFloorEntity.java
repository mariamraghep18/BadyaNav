package com.badynav.domain;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "campus_floors")
public class CampusFloorEntity {
    @Id
    @Column(length = 100)
    private String id;

    @Column(name = "building_id", nullable = false, length = 80)
    private String buildingId;

    @Column(name = "level_index", nullable = false)
    private int levelIndex;

    @Column(name = "level_code", nullable = false, length = 24)
    private String levelCode;

    @Column(name = "name_en", nullable = false, length = 120)
    private String nameEn;

    @Column(name = "name_ar", nullable = false, length = 120)
    private String nameAr;

    @Column(name = "floor_plan_status", nullable = false, length = 32)
    private String floorPlanStatus = "pending-supply";

    @Column(name = "floor_plan_image_url", columnDefinition = "TEXT")
    private String floorPlanImageUrl;

    @Column(name = "is_accessible", nullable = false)
    private boolean accessible;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt = Instant.now();

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt = Instant.now();

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getBuildingId() { return buildingId; }
    public void setBuildingId(String buildingId) { this.buildingId = buildingId; }
    public int getLevelIndex() { return levelIndex; }
    public void setLevelIndex(int levelIndex) { this.levelIndex = levelIndex; }
    public String getLevelCode() { return levelCode; }
    public void setLevelCode(String levelCode) { this.levelCode = levelCode; }
    public String getNameEn() { return nameEn; }
    public void setNameEn(String nameEn) { this.nameEn = nameEn; }
    public String getNameAr() { return nameAr; }
    public void setNameAr(String nameAr) { this.nameAr = nameAr; }
    public String getFloorPlanStatus() { return floorPlanStatus; }
    public void setFloorPlanStatus(String floorPlanStatus) { this.floorPlanStatus = floorPlanStatus; }
    public String getFloorPlanImageUrl() { return floorPlanImageUrl; }
    public void setFloorPlanImageUrl(String floorPlanImageUrl) { this.floorPlanImageUrl = floorPlanImageUrl; }
    public boolean isAccessible() { return accessible; }
    public void setAccessible(boolean accessible) { this.accessible = accessible; }
    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
    public Instant getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }
}
