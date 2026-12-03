# Security & Privacy Guidelines

## 1. Authentication & Role Separation
- **Zero Plaintext Passwords:** Passwords are validated in memory (`validateLoginInput`) and discarded immediately; `AuthSession` never contains password strings.
- **No Self-Escalation:** Ordinary users at `/login` can only select `student`, `faculty`, `staff`, or `visitor`.
- **Separated Admin Boundary:** Standard login contains no one-click admin bypass button and no hardcoded admin credentials. `/admin` redirects unauthenticated requests to `/admin/login` (separate 2-step prototype OTP flow) and blocks authenticated non-admin accounts with **Administrative Access Restricted**.
- **Production Authority:** Real RBAC enforcement, IT admin provisioning, and SMTP Email OTP belong exclusively to the future Java Spring Boot backend (`@PreAuthorize`).

## 2. Positioning & QR Privacy
- Camera scanning runs locally without storing or uploading video streams.
- Generated QR codes (`QrModule.tsx`) contain only non-sensitive checkpoint tokens (`qrToken`), never raw credentials or user data.
- Browser GPS (`useDeviceGps.ts`) cleans up `watchPosition` on unmount and explicitly warns that GPS does not pinpoint indoor rooms/floors.

## 3. Sharing & Local Data Hygiene
- Route sharing (`LiveShareModal.tsx`) requires explicit consent, expires after 30 minutes, supports instant cancellation, and states clearly that cross-device live tracking awaits Spring Boot.
- `SettingsPage` lets users clear saved QR locations, GPS coordinates, recents, and share sessions in one click.
