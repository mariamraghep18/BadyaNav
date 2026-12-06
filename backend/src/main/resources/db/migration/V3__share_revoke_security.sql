-- Add SHA-256 revoke token hash to shared_routes so anonymous callers cannot revoke arbitrary links.
ALTER TABLE shared_routes
    ADD COLUMN revoke_token_hash VARCHAR(128);
