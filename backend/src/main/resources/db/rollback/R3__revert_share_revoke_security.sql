-- Manual rollback for V3__share_revoke_security.sql
BEGIN;
ALTER TABLE shared_routes DROP COLUMN IF EXISTS revoke_token_hash;
COMMIT;
