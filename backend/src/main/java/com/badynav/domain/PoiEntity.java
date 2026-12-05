package com.badynav.domain;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "pois")
public class PoiEntity {
    @Id
    @Column(length = 100)
    private String id;

    @Column(name = "building_id", nullable = false, length = 80)
    private String buildingId;

    @Column(name = "floor_id", length = 100)
    private String floorId;

    @Column(name = "floor_level")
    private Integer floorLevel;

    @Column(nullable = false, length = 40)
    private String category;

    @Column(name = "name_en", nullable = false, length = 200)
    private String nameEn;

    @Column(name = "name_ar", nullable = false, length = 200)
    private String nameAr;

    @Column(name = "description_en", columnDefinition = "TEXT")
    private String descriptionEn;

    @Column(name = "description_ar", columnDefinition = "TEXT")
    private String descriptionAr;

    @Column(nullable = false, length = 32)
    private String availability = "pending-data";

    @Column(name = "is_verified_room_data", nullable = false)
    private boolean verifiedRoomData;

    @Column(name = "primary_map_point_id", length = 100)
    private String primaryMapPointId;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt = Instant.now();

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getBuildingId() { return buildingId; }
    public void setBuildingId(String buildingId) { this.buildingId = buildingId; }
    public String getFloorId() { return floorId; }
    public void setFloorId(String floorId) { this.floorId = floorId; }
    public Integer getFloorLevel() { return floorLevel; }
    public void setFloorLevel(Integer floorLevel) { this.floorLevel = floorLevel; }
    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }
    public String getNameEn() { return nameEn; }
    public void setNameEn(String nameEn) { this.nameEn = nameEn; }
    public String getNameAr() { return nameAr; }
    public void setNameAr(String nameAr) { this.nameAr = nameAr; }
    public String getDescriptionEn() { return descriptionEn; }
    public void setDescriptionEn(String descriptionEn) { this.descriptionEn = descriptionEn; }
    public String getDescriptionAr() { return descriptionAr; }
    public void setDescriptionAr(String descriptionAr) { this.descriptionAr = descriptionAr; }
    public String getAvailability() { return availability; }
    public void setAvailability(String availability) { this.availability = availability; }
    public boolean isVerifiedRoomData() { return verifiedRoomData; }
    public void setVerifiedRoomData(boolean verifiedRoomData) { this.verifiedRoomData = verifiedRoomData; }
    public String getPrimaryMapPointId() { return primaryMapPointId; }
    public void setPrimaryMapPointId(String primaryMapPointId) { this.primaryMapPointId = primaryMapPointId; }
    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
}
