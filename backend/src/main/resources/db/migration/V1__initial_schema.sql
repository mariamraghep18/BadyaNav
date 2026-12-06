-- BADYNAV PostgreSQL Schema (V1)
-- Preserves CDS identifiers, unpublished provisional flags, multi-entrance POIs,
-- QR checkpoint mappings, RBAC users, hashed single-use OTPs, shared snapshots, and audit trail.

CREATE TABLE campus_buildings (
    id                  VARCHAR(80) PRIMARY KEY,
    code                VARCHAR(16) NOT NULL,
    name_en             VARCHAR(200) NOT NULL,
    name_ar             VARCHAR(200) NOT NULL,
    short_name_en       VARCHAR(120) NOT NULL,
    short_name_ar       VARCHAR(120) NOT NULL,
    description_en      TEXT NOT NULL,
    description_ar      TEXT NOT NULL,
    entity_kind         VARCHAR(32) NOT NULL DEFAULT 'academic_building',
    is_starting_point   BOOLEAN NOT NULL DEFAULT FALSE,
    is_active           BOOLEAN NOT NULL DEFAULT TRUE,
    operational_status  VARCHAR(32) NOT NULL DEFAULT 'operational',
    navigation_status   VARCHAR(32) NOT NULL DEFAULT 'pending_data',
    accent_tone         VARCHAR(24) NOT NULL DEFAULT 'brown',
    latitude            DOUBLE PRECISION,
    longitude           DOUBLE PRECISION,
    coordinates_status  VARCHAR(32) NOT NULL DEFAULT 'pending-survey',
    schematic_x         DOUBLE PRECISION,
    schematic_y         DOUBLE PRECISION,
    photo_url           TEXT,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE campus_floors (
    id                    VARCHAR(100) PRIMARY KEY,
    building_id           VARCHAR(80) NOT NULL REFERENCES campus_buildings(id) ON DELETE CASCADE,
    level_index           INTEGER NOT NULL CHECK (level_index >= 0),
    level_code            VARCHAR(24) NOT NULL,
    name_en               VARCHAR(120) NOT NULL,
    name_ar               VARCHAR(120) NOT NULL,
    floor_plan_status     VARCHAR(32) NOT NULL DEFAULT 'pending-supply',
    floor_plan_image_url  TEXT,
    is_accessible         BOOLEAN NOT NULL DEFAULT FALSE,
    created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_floor_building_level UNIQUE (building_id, level_index)
);

CREATE TABLE graph_releases (
    id                    VARCHAR(64) PRIMARY KEY,
    building_id           VARCHAR(80) REFERENCES campus_buildings(id) ON DELETE SET NULL,
    version_label         VARCHAR(80) NOT NULL,
    graph_status          VARCHAR(32) NOT NULL DEFAULT 'prototype-simulation',
    published             BOOLEAN NOT NULL DEFAULT FALSE,
    notes                 TEXT,
    approved_by_email     VARCHAR(180),
    approved_at           TIMESTAMPTZ,
    created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE map_points (
    id                VARCHAR(100) PRIMARY KEY,
    building_id       VARCHAR(80) NOT NULL REFERENCES campus_buildings(id) ON DELETE CASCADE,
    floor_id          VARCHAR(100) NOT NULL REFERENCES campus_floors(id) ON DELETE CASCADE,
    floor_level       INTEGER NOT NULL CHECK (floor_level >= 0),
    label_en          VARCHAR(200) NOT NULL,
    label_ar          VARCHAR(200) NOT NULL,
    point_kind        VARCHAR(32) NOT NULL,
    latitude          DOUBLE PRECISION,
    longitude         DOUBLE PRECISION,
    schematic_x       DOUBLE PRECISION,
    schematic_y       DOUBLE PRECISION,
    accessible        BOOLEAN NOT NULL DEFAULT FALSE,
    is_available      BOOLEAN NOT NULL DEFAULT TRUE,
    confidence        VARCHAR(64),
    survey_record_id  VARCHAR(100),
    created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_map_points_building_floor ON map_points(building_id, floor_level);

CREATE TABLE path_segments (
    id                    VARCHAR(100) PRIMARY KEY,
    building_id           VARCHAR(80) NOT NULL REFERENCES campus_buildings(id) ON DELETE CASCADE,
    from_point_id         VARCHAR(100) NOT NULL REFERENCES map_points(id) ON DELETE CASCADE,
    to_point_id           VARCHAR(100) NOT NULL REFERENCES map_points(id) ON DELETE CASCADE,
    distance_meters       DOUBLE PRECISION NOT NULL CHECK (distance_meters >= 0),
    estimated_seconds     INTEGER,
    segment_type          VARCHAR(32) NOT NULL,
    bidirectional         BOOLEAN NOT NULL DEFAULT TRUE,
    accessible            BOOLEAN NOT NULL DEFAULT FALSE,
    is_available          BOOLEAN NOT NULL DEFAULT TRUE,
    is_distance_verified  BOOLEAN NOT NULL DEFAULT FALSE,
    created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_path_segments_from ON path_segments(from_point_id);
CREATE INDEX idx_path_segments_to ON path_segments(to_point_id);

CREATE TABLE pois (
    id                   VARCHAR(100) PRIMARY KEY,
    building_id          VARCHAR(80) NOT NULL REFERENCES campus_buildings(id) ON DELETE CASCADE,
    floor_id             VARCHAR(100) REFERENCES campus_floors(id) ON DELETE SET NULL,
    floor_level          INTEGER,
    category             VARCHAR(40) NOT NULL,
    name_en              VARCHAR(200) NOT NULL,
    name_ar              VARCHAR(200) NOT NULL,
    description_en       TEXT,
    description_ar       TEXT,
    availability         VARCHAR(32) NOT NULL DEFAULT 'pending-data',
    is_verified_room_data BOOLEAN NOT NULL DEFAULT FALSE,
    primary_map_point_id VARCHAR(100) REFERENCES map_points(id) ON DELETE SET NULL,
    created_at           TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_pois_building_cat ON pois(building_id, category);

CREATE TABLE poi_entrances (
    poi_id          VARCHAR(100) NOT NULL REFERENCES pois(id) ON DELETE CASCADE,
    map_point_id    VARCHAR(100) NOT NULL REFERENCES map_points(id) ON DELETE CASCADE,
    entrance_order  INTEGER NOT NULL DEFAULT 0,
    PRIMARY KEY (poi_id, map_point_id)
);

CREATE TABLE qr_checkpoints (
    id                     VARCHAR(100) PRIMARY KEY,
    qr_token               VARCHAR(128) NOT NULL UNIQUE,
    building_id            VARCHAR(80) NOT NULL REFERENCES campus_buildings(id) ON DELETE CASCADE,
    floor_id               VARCHAR(100) NOT NULL REFERENCES campus_floors(id) ON DELETE CASCADE,
    floor_level            INTEGER NOT NULL,
    entrance_label_en      VARCHAR(200) NOT NULL,
    entrance_label_ar      VARCHAR(200) NOT NULL,
    checkpoint_category    VARCHAR(40) NOT NULL,
    map_point_id           VARCHAR(100) REFERENCES map_points(id) ON DELETE SET NULL,
    is_active              BOOLEAN NOT NULL DEFAULT TRUE,
    is_physically_verified BOOLEAN NOT NULL DEFAULT FALSE,
    verification_status    VARCHAR(32) NOT NULL DEFAULT 'TEMPLATE_ONLY',
    expires_at             TIMESTAMPTZ,
    created_at             TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at             TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_qr_checkpoints_building ON qr_checkpoints(building_id);

CREATE TABLE app_users (
    id                    VARCHAR(64) PRIMARY KEY,
    university_email      VARCHAR(180) NOT NULL UNIQUE,
    university_member_id  VARCHAR(64),
    full_name             VARCHAR(160) NOT NULL,
    password_hash         VARCHAR(200),
    role                  VARCHAR(24) NOT NULL DEFAULT 'USER',
    email_verified        BOOLEAN NOT NULL DEFAULT FALSE,
    affiliation_verified  BOOLEAN NOT NULL DEFAULT FALSE,
    is_active             BOOLEAN NOT NULL DEFAULT TRUE,
    created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at            TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE otp_tokens (
    id           VARCHAR(64) PRIMARY KEY,
    email        VARCHAR(180) NOT NULL,
    user_id      VARCHAR(64) REFERENCES app_users(id) ON DELETE CASCADE,
    purpose      VARCHAR(32) NOT NULL,
    code_hash    VARCHAR(128) NOT NULL,
    expires_at   TIMESTAMPTZ NOT NULL,
    used_at      TIMESTAMPTZ,
    attempts     INTEGER NOT NULL DEFAULT 0,
    max_attempts INTEGER NOT NULL DEFAULT 5,
    requested_ip VARCHAR(64),
    created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_otp_lookup ON otp_tokens(email, purpose, created_at DESC);

CREATE TABLE shared_routes (
    share_id               VARCHAR(64) PRIMARY KEY,
    origin_point_id        VARCHAR(100) NOT NULL,
    destination_id         VARCHAR(100) NOT NULL,
    destination_name_en    VARCHAR(200) NOT NULL,
    destination_name_ar    VARCHAR(200) NOT NULL,
    building_id            VARCHAR(80) NOT NULL,
    checkpoint_label       VARCHAR(200),
    vertical_preference    VARCHAR(24) NOT NULL,
    total_distance_meters  DOUBLE PRECISION,
    route_snapshot_json    TEXT,
    created_by_user_id     VARCHAR(64) REFERENCES app_users(id) ON DELETE SET NULL,
    revoked_at             TIMESTAMPTZ,
    expires_at             TIMESTAMPTZ NOT NULL,
    created_at             TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE audit_logs (
    id           VARCHAR(64) PRIMARY KEY,
    action       VARCHAR(100) NOT NULL,
    module       VARCHAR(40) NOT NULL,
    actor_user_id VARCHAR(64) REFERENCES app_users(id) ON DELETE SET NULL,
    actor_email  VARCHAR(180) NOT NULL,
    actor_role   VARCHAR(32) NOT NULL,
    summary_en   TEXT NOT NULL,
    summary_ar   TEXT NOT NULL,
    source       VARCHAR(40) NOT NULL DEFAULT 'BACKEND_API',
    created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_audit_logs_created ON audit_logs(created_at DESC);
