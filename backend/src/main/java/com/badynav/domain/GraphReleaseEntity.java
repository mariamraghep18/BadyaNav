package com.badynav.domain;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "graph_releases")
public class GraphReleaseEntity {
    @Id
    @Column(length = 64)
    private String id;

    @Column(name = "building_id", length = 80)
    private String buildingId;

    @Column(name = "version_label", nullable = false, length = 80)
    private String versionLabel;

    @Column(name = "graph_status", nullable = false, length = 32)
    private String graphStatus = "prototype-simulation";

    @Column(nullable = false)
    private boolean published;

    @Column(columnDefinition = "TEXT")
    private String notes;

    @Column(name = "approved_by_email", length = 180)
    private String approvedByEmail;

    @Column(name = "approved_at")
    private Instant approvedAt;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt = Instant.now();

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getBuildingId() { return buildingId; }
    public void setBuildingId(String buildingId) { this.buildingId = buildingId; }
    public String getVersionLabel() { return versionLabel; }
    public void setVersionLabel(String versionLabel) { this.versionLabel = versionLabel; }
    public String getGraphStatus() { return graphStatus; }
    public void setGraphStatus(String graphStatus) { this.graphStatus = graphStatus; }
    public boolean isPublished() { return published; }
    public void setPublished(boolean published) { this.published = published; }
    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }
    public String getApprovedByEmail() { return approvedByEmail; }
    public void setApprovedByEmail(String approvedByEmail) { this.approvedByEmail = approvedByEmail; }
    public Instant getApprovedAt() { return approvedAt; }
    public void setApprovedAt(Instant approvedAt) { this.approvedAt = approvedAt; }
    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
}
