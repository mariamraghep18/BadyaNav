-- Rollback script for V2__seed_campus_and_cds.sql (cleanly clears seed data only)
BEGIN;
DELETE FROM audit_logs WHERE source = 'MIGRATION';
DELETE FROM qr_checkpoints WHERE id LIKE 'qr-cds-%';
DELETE FROM poi_entrances WHERE poi_id LIKE 'CDS-%';
DELETE FROM pois WHERE building_id = 'computing-data-science';
DELETE FROM path_segments WHERE building_id = 'computing-data-science';
DELETE FROM map_points WHERE building_id = 'computing-data-science';
DELETE FROM graph_releases WHERE id = 'cds-v1-draft';
DELETE FROM campus_floors WHERE building_id IN (
  'admission', 'computing-data-science', 'medicine-physical-therapy',
  'dentistry', 'business-fine-arts', 'engineering',
  'master-cafeteria', 'bayt', 'gym'
);
DELETE FROM campus_buildings WHERE id IN (
  'admission', 'computing-data-science', 'medicine-physical-therapy',
  'dentistry', 'business-fine-arts', 'engineering',
  'master-cafeteria', 'bayt', 'gym'
);
COMMIT;
