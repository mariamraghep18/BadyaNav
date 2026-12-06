# BADYNAV — PostgreSQL Database Schema, Migration & Rollback Plan

**Database Engine:** PostgreSQL (managed Neon PostgreSQL in production; PostgreSQL-compatibility H2 test profile for Spring Boot CI tests without external DB dependency)  
**ORM / Migration Stack:** Spring Data JPA (Hibernate) + Flyway (`backend/src/main/resources/db/migration/`)

---

## 1. Entity Relationship Overview

| Table | Purpose | Key Constraints & Indexes |
| :--- | :--- | :--- |
| `campus_buildings` | Official directory covering the 6 university buildings plus `Master Cafeteria`, `Bayt`, and `Gym` | PK `id`; tracks `navigation_status` (`provisional_graph`, `verified_graph`, `pending_data`) and `coordinates_status` |
| `campus_floors` | Ground (`0`), First (`1`), and Second (`2`) floor metadata & uploaded/served plan paths | PK `id`; FK `building_id`; `UNIQUE (building_id, level_index)` |
| `graph_releases` | Tracks dataset version, `graph_status`, `published` boolean (`false` until physical sign-off), and approver | PK `id`; FK `building_id` |
| `map_points` | Routing graph nodes (`latitude`, `longitude`, `schematic_x`, `schematic_y`, `point_kind`, `accessible`) | PK `id`; FKs `building_id`, `floor_id`; index `(building_id, floor_level)` |
| `path_segments` | Weighted directed/bidirectional graph edges (`distance_meters >= 0`, `segment_type`, `is_distance_verified`) | PK `id`; FKs `building_id`, `from_point_id`, `to_point_id`; `CHECK (distance_meters >= 0)` |
| `pois` | Bilingual directory destinations (`lecture-room`, `teaching-lab`, `deans-office`, `staff-office`, `elevator`, `stairs`, `restroom`, `cafeteria`, `library`, `prayer-area`, `reception`, `bayt`, `gym`) | PK `id`; FKs `building_id`, `floor_id`, `primary_map_point_id`; index `(building_id, category)` |
| `poi_entrances` | Multi-entrance junction preserving exact CDS multi-door rooms (`CS127 -> DOOR-1 \| DOOR-2`) | Composite PK `(poi_id, map_point_id)` |
| `qr_checkpoints` | Centralized QR token registry mapped to distinct building/floor/node entries with verification state | PK `id`; `UNIQUE qr_token`; FKs `building_id`, `floor_id`, `map_point_id` |
| `app_users` | University users (`USER`), administrators (`ADMIN`), and bootstrap super admin (`SUPER_ADMIN`) | PK `id`; `UNIQUE university_email`; separates `email_verified` from `affiliation_verified` |
| `otp_tokens` | Single-use hashed OTP challenges with expiry, attempt cap, and rate-limit index | PK `id`; FK `user_id`; index `(email, purpose, created_at DESC)` |
| `shared_routes` | Persistent non-GPS shareable route & checkpoint snapshots with expiration & revocation | PK `share_id`; FK `created_by_user_id` |
| `audit_logs` | Immutable governance trail of migrations, admin updates, and publishing changes | PK `id`; index `(created_at DESC)` |

---

## 2. Migration Strategy & Data Preservation

1. **`V1__initial_schema.sql`** — Creates all 12 normalized relational tables, integrity constraints, and lookup indexes.
2. **`V2__seed_campus_and_cds.sql`** — Deterministic SQL generated directly from `backend/data/nodes.tsv` (82 nodes), `edges.tsv` (89 segments), `pois.tsv` (48 POIs + multi-door `poi_entrances`), and `cds-graph.json`:
   - Preserves **100% of existing CDS identifiers** (`CDS-F0-LOBBY`, `CDS-F1-CS127-DOOR-1`, `CDS-E001`, etc.).
   - Keeps `graph_releases.published = false` and `graph_status = 'prototype-simulation'`, with `accessible = false` and `is_distance_verified = false` until physical survey approval.
   - Seeds the 6 academic buildings + `master-cafeteria`, `bayt`, and `gym` with `navigation_status = 'pending_data'` where routing graphs are absent.
   - Seeds 6 CDS checkpoint QR records (`PROVISIONAL_CDS`, `is_physically_verified = false`) mapped to distinct CDS entrance/elevator/stair nodes.

---

## 3. Rollback & Recovery Strategy

- **Application-Level Safe Rollback (`R2__clear_seed.sql`):** Removes seeded directory/CDS rows cleanly inside a single transaction while leaving schema structures intact.
- **Full Tear-Down (`R1__drop_all.sql`):** Drops all 12 tables cleanly (`CASCADE`) inside a transaction for fresh database initialization or rollback before initial launch.
- **Pre-Migration Production Guard:** Before running Flyway against an existing production database, capture a logical snapshot (`pg_dump --format=custom --no-owner`) and validate against a staging clone first (`spring.flyway.validate-on-migrate=true`, `spring.jpa.hibernate.ddl-auto=validate`).
