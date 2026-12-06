# Security & Privacy Guidelines

## 1. Authentication & Role Separation
- **Zero Plaintext Passwords:** Phase 1 client mocks discard passwords immediately; Spring Boot production authentication hashes passwords with BCrypt (`PasswordEncoder`) and stores zero plaintext secrets.
- **No Self-Escalation:** Guest mode (`GUEST`) is read-only. Registration (`USER`) assigns `role = USER` on the server with `affiliationVerified = false` until reviewed. No client flag or signup payload can grant `ADMIN` or `SUPER_ADMIN`.
- **Separated Admin Boundary & SMTP OTP:** Standard `/login` never grants admin roles. `/admin/login` enforces password/passphrase + single-use 6-digit OTP stored as SHA-256 hash (`email_otps`) with expiration and rate limiting (`5` requests/15 min). `/api/v1/admin/**` is protected by `@PreAuthorize("hasAnyRole('ADMIN','SUPER_ADMIN')")`; role grants/revocations require `SUPER_ADMIN`.
- **JWT & Secret Controls:** Spring Security stateless JWT filter validates Bearer tokens. In production profiles (`BADYNAV_REQUIRE_SECRET=true`), startup fails unless a random `BADYNAV_JWT_SECRET` (>=32 chars) and `BADYNAV_INITIAL_SUPER_ADMIN_*` env vars are supplied externally.

## 2. Positioning, QR & Physical Signage Privacy
- Camera scanning runs locally without storing or uploading video streams.
- Physical QR tokens (`BADYNAV_CP_*` / `PROVISIONAL_CDS_*`) carry only non-sensitive token identifiers (`qrToken`), resolved server-side (`POST /api/v1/qr/resolve`), never storing credentials or user PII.
- Admin QR creation links to real campus graph nodes and keeps provisional signage marked as `physicallyVerified = false` until verified on campus.
- Browser GPS (`useDeviceGps.ts`) cleans up `watchPosition` on unmount and explicitly warns that GPS does not pinpoint indoor rooms/floors. Future BLE (`BleBeaconFutureProvider`) is stubbed as hardware-not-installed with zero simulated readings.

## 3. Sharing, PWA Caching & Data Hygiene
- Route sharing (`LiveShareModal.tsx`, `POST /api/v1/share`, `GET /api/v1/share/{shareId}`, `DELETE /api/v1/share/{shareId}`) requires explicit user consent, expires after 30 minutes, supports server-side revocation, and returns public snapshot fields without exposing private user data.
- **PWA Static-Shell Isolation (`public/sw.js`):** Service Worker precaches only static shell assets (`/`, `/index.html`, icons, manifest). Requests to `/api/`, `/admin`, `/auth`, `/share`, non-`GET` methods, or requests with `Authorization` headers always bypass the SW cache.
- `SettingsPage` lets users clear saved QR locations, GPS coordinates, recents, and local share state in one click.
