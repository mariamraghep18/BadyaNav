package com.badynav.domain;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "campus_buildings")
public class CampusBuildingEntity {
    @Id
    @Column(length = 80)
    private String id;

    @Column(nullable = false, length = 16)
    private String code;

    @Column(name = "name_en", nullable = false, length = 200)
    private String nameEn;

    @Column(name = "name_ar", nullable = false, length = 200)
    private String nameAr;

    @Column(name = "short_name_en", nullable = false, length = 120)
    private String shortNameEn;

    @Column(name = "short_name_ar", nullable = false, length = 120)
    private String shortNameAr;

    @Column(name = "description_en", nullable = false, columnDefinition = "TEXT")
    private String descriptionEn;

    @Column(name = "description_ar", nullable = false, columnDefinition = "TEXT")
    private String descriptionAr;

    @Column(name = "entity_kind", nullable = false, length = 32)
    private String entityKind = "academic_building";

    @Column(name = "is_starting_point", nullable = false)
    private boolean startingPoint;

    @Column(name = "is_active", nullable = false)
    private boolean active = true;

    @Column(name = "operational_status", nullable = false, length = 32)
    private String operationalStatus = "operational";

    @Column(name = "navigation_status", nullable = false, length = 32)
    private String navigationStatus = "pending_data";

    @Column(name = "accent_tone", nullable = false, length = 24)
    private String accentTone = "brown";

    private Double latitude;
    private Double longitude;

    @Column(name = "coordinates_status", nullable = false, length = 32)
    private String coordinatesStatus = "pending-survey";

    @Column(name = "schematic_x")
    private Double schematicX;

    @Column(name = "schematic_y")
    private Double schematicY;

    @Column(name = "photo_url", columnDefinition = "TEXT")
    private String photoUrl;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt = Instant.now();

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt = Instant.now();

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getCode() { return code; }
    public void setCode(String code) { this.code = code; }
    public String getNameEn() { return nameEn; }
    public void setNameEn(String nameEn) { this.nameEn = nameEn; }
    public String getNameAr() { return nameAr; }
    public void setNameAr(String nameAr) { this.nameAr = nameAr; }
    public String getShortNameEn() { return shortNameEn; }
    public void setShortNameEn(String shortNameEn) { this.shortNameEn = shortNameEn; }
    public String getShortNameAr() { return shortNameAr; }
    public void setShortNameAr(String shortNameAr) { this.shortNameAr = shortNameAr; }
    public String getDescriptionEn() { return descriptionEn; }
    public void setDescriptionEn(String descriptionEn) { this.descriptionEn = descriptionEn; }
    public String getDescriptionAr() { return descriptionAr; }
    public void setDescriptionAr(String descriptionAr) { this.descriptionAr = descriptionAr; }
    public String getEntityKind() { return entityKind; }
    public void setEntityKind(String entityKind) { this.entityKind = entityKind; }
    public boolean isStartingPoint() { return startingPoint; }
    public void setStartingPoint(boolean startingPoint) { this.startingPoint = startingPoint; }
    public boolean isActive() { return active; }
    public void setActive(boolean active) { this.active = active; }
    public String getOperationalStatus() { return operationalStatus; }
    public void setOperationalStatus(String operationalStatus) { this.operationalStatus = operationalStatus; }
    public String getNavigationStatus() { return navigationStatus; }
    public void setNavigationStatus(String navigationStatus) { this.navigationStatus = navigationStatus; }
    public String getAccentTone() { return accentTone; }
    public void setAccentTone(String accentTone) { this.accentTone = accentTone; }
    public Double getLatitude() { return latitude; }
    public void setLatitude(Double latitude) { this.latitude = latitude; }
    public Double getLongitude() { return longitude; }
    public void setLongitude(Double longitude) { this.longitude = longitude; }
    public String getCoordinatesStatus() { return coordinatesStatus; }
    public void setCoordinatesStatus(String coordinatesStatus) { this.coordinatesStatus = coordinatesStatus; }
    public Double getSchematicX() { return schematicX; }
    public void setSchematicX(Double schematicX) { this.schematicX = schematicX; }
    public Double getSchematicY() { return schematicY; }
    public void setSchematicY(Double schematicY) { this.schematicY = schematicY; }
    public String getPhotoUrl() { return photoUrl; }
    public void setPhotoUrl(String photoUrl) { this.photoUrl = photoUrl; }
    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
    public Instant getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }
}
