package com.badynav.domain;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "app_users")
public class AppUserEntity {
    @Id
    @Column(length = 64)
    private String id;

    @Column(name = "university_email", nullable = false, unique = true, length = 180)
    private String universityEmail;

    @Column(name = "university_member_id", length = 64)
    private String universityMemberId;

    @Column(name = "full_name", nullable = false, length = 160)
    private String fullName;

    @Column(name = "password_hash", length = 200)
    private String passwordHash;

    @Column(nullable = false, length = 24)
    private String role = "USER";

    @Column(name = "email_verified", nullable = false)
    private boolean emailVerified;

    @Column(name = "affiliation_verified", nullable = false)
    private boolean affiliationVerified;

    @Column(name = "is_active", nullable = false)
    private boolean active = true;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt = Instant.now();

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt = Instant.now();

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getUniversityEmail() { return universityEmail; }
    public void setUniversityEmail(String universityEmail) { this.universityEmail = universityEmail; }
    public String getUniversityMemberId() { return universityMemberId; }
    public void setUniversityMemberId(String universityMemberId) { this.universityMemberId = universityMemberId; }
    public String getFullName() { return fullName; }
    public void setFullName(String fullName) { this.fullName = fullName; }
    public String getPasswordHash() { return passwordHash; }
    public void setPasswordHash(String passwordHash) { this.passwordHash = passwordHash; }
    public String getRole() { return role; }
    public void setRole(String role) { this.role = role; }
    public boolean isEmailVerified() { return emailVerified; }
    public void setEmailVerified(boolean emailVerified) { this.emailVerified = emailVerified; }
    public boolean isAffiliationVerified() { return affiliationVerified; }
    public void setAffiliationVerified(boolean affiliationVerified) { this.affiliationVerified = affiliationVerified; }
    public boolean isActive() { return active; }
    public void setActive(boolean active) { this.active = active; }
    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
    public Instant getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }
}
