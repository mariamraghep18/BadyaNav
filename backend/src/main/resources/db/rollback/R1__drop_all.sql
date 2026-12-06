-- Rollback script for V1__initial_schema.sql (destructive full schema tear-down)
BEGIN;
DROP TABLE IF EXISTS audit_logs CASCADE;
DROP TABLE IF EXISTS shared_routes CASCADE;
DROP TABLE IF EXISTS otp_tokens CASCADE;
DROP TABLE IF EXISTS app_users CASCADE;
DROP TABLE IF EXISTS qr_checkpoints CASCADE;
DROP TABLE IF EXISTS poi_entrances CASCADE;
DROP TABLE IF EXISTS pois CASCADE;
DROP TABLE IF EXISTS path_segments CASCADE;
DROP TABLE IF EXISTS map_points CASCADE;
DROP TABLE IF EXISTS graph_releases CASCADE;
DROP TABLE IF EXISTS campus_floors CASCADE;
DROP TABLE IF EXISTS campus_buildings CASCADE;
COMMIT;
