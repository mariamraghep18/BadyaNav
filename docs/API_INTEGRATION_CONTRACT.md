# BADYNAV — Spring Boot REST API Integration Contract (v2)

**Base Prefix:** `/api/v1`  
**Transport:** JSON over HTTPS (configurable CORS via `BADYNAV_ALLOWED_ORIGINS`)  
**Authentication Header (when required):** `Authorization: Bearer <JWT>`

---

## 1. Public & Campus Navigation Endpoints (Guest + Authenticated Users)

| Method | Endpoint | Purpose | Notes |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/health` | Service, DB, SMTP, and graph count health check | Public |
| `GET` | `/api/v1/campus/buildings` | Lists all 9 official campus entries (6 buildings + Master Cafeteria, Bayt, Gym) & floors | Non-CDS entries report `navigationStatus: "pending_data"` |
| `GET` | `/api/v1/campus/buildings/{id}/floors` | Lists floor levels and plan status for a building | Returns `404` for unknown building |
| `GET` | `/api/v1/campus/pois` | Lists all persisted POIs with multi-entrance `entrancePointIds` | Read from PostgreSQL |
| `GET` | `/api/v1/routing/graph` | Exports current `graphStatus`, `version`, `published`, `points`, `segments`, `notes` | Preserves CDS `published=false` |
| `GET` | `/api/v1/search?q=...` | Filters persisted POIs by English/Arabic name, ID, or category | Public |
| `GET` | `/api/v1/floor-plans/{ground\|first\|second}` | Serves CDS floor-plan WebP imagery (`image/webp`) | Classpath/filesystem resource |
| `POST` | `/api/v1/routes/calculate` | Calculates Dijkstra primary + Elevator vs. Stairs options (`startPointId`, `destinationPointId`, `preferences`) | Preserves `verifiedAccessible` attribute check |
| `GET` | `/api/v1/routes/calculate?start=&end=&preference=` | Convenience GET wrapper for navigation route testing | Rejects invalid start/destination with `400 VALIDATION_ERROR` |

---

## 2. Authentication, OTP & Role Access Endpoints

| Method | Endpoint | Auth | Purpose & Contract |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/auth/guest` | Public | Returns guest capability session (`role: "GUEST"`, `token: null`, public read/navigation only) |
| `POST` | `/api/v1/auth/otp/request` | Public | Sends single-use 6-digit hashed OTP via SMTP (`10` min TTL, `5`/hr rate limit); rejects unrecognized domains if `BADYNAV_ALLOWED_EMAIL_DOMAINS` is set; returns `503` if SMTP isn't configured |
| `POST` | `/api/v1/auth/register` | Public | Validates `{ email, universityMemberId, fullName, password, otpCode }`; sets `emailVerified=true`, keeps **`affiliationVerified=false`** until official verification; returns JWT (`role: USER`) |
| `POST` | `/api/v1/auth/login` | Public | `{ email, password?, otpCode?, adminPortal? }`: supports password/OTP login for verified `USER` accounts; requires password + `ADMIN_LOGIN` OTP when `adminPortal=true` |
| `GET` | `/api/v1/auth/me` | `USER`, `ADMIN`, `SUPER_ADMIN` | Returns verified JWT profile (rejects Guests with `401`) |

---

## 3. QR Checkpoints & Persistent Share Snapshots

| Method | Endpoint | Auth | Purpose & Contract |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/qr/resolve` | Public | Validates `{ qrToken }`; returns `404 UNKNOWN_CHECKPOINT`, `403 INACTIVE_CHECKPOINT`, `410 EXPIRED_CHECKPOINT`, or resolved location + `mapPointId` + `routingSupported` |
| `GET` | `/api/v1/qr/cds-checkpoints` | Public | Lists active CDS checkpoint entries for preview / QA scanning |
| `POST` | `/api/v1/share` | Public / Optional JWT | Creates persisted non-GPS route/destination snapshot (`30`-min TTL) returning `shareId` |
| `GET` | `/api/v1/share/{shareId}` | Public | Retrieves active snapshot (`410 EXPIRED_OR_REVOKED` after TTL or revoke) |
| `DELETE` | `/api/v1/share/{shareId}` | Public | Revokes `shareId` immediately (`revokedAt = NOW()`) |

---

## 4. Protected Administrative Endpoints (`@PreAuthorize("hasAnyRole('ADMIN','SUPER_ADMIN')")`)

| Method | Endpoint | Auth | Purpose |
| :--- | :--- | :--- | :--- |
| `PATCH` | `/api/v1/admin/buildings/{id}` | `ADMIN`, `SUPER_ADMIN` | Update building status, active flag, coordinates (`verified`), or photo URL |
| `PATCH` | `/api/v1/admin/floors/{floorId}` | `ADMIN`, `SUPER_ADMIN` | Update floor plan status, URL, or accessibility flag |
| `POST` | `/api/v1/admin/pois` | `ADMIN`, `SUPER_ADMIN` | Create POI linked strictly to verified building, floor & matching `map_points` |
| `DELETE` | `/api/v1/admin/pois/{poiId}` | `ADMIN`, `SUPER_ADMIN` | Delete POI cleanly and record audit log |
| `POST` | `/api/v1/admin/import/validate` | `ADMIN`, `SUPER_ADMIN` | Dry-run validation for future building node/edge/POI datasets (rejects duplicates, negative distances, missing endpoints) |
| `POST` | `/api/v1/admin/graph/{buildingId}/publish` | `ADMIN`, `SUPER_ADMIN` | Explicit governance gate setting graph `published=true/false` + recording approver |
| `GET` | `/api/v1/admin/qr` | `ADMIN`, `SUPER_ADMIN` | List all QR checkpoints |
| `POST` | `/api/v1/admin/qr` | `ADMIN`, `SUPER_ADMIN` | Create QR checkpoint with unpredictable `CSPRNG` token mapped strictly to existing building/floor/node |
| `PATCH` | `/api/v1/admin/qr/{id}/status` | `ADMIN`, `SUPER_ADMIN` | Enable or disable a QR checkpoint |
| `GET` | `/api/v1/admin/users` | `ADMIN`, `SUPER_ADMIN` | List user accounts with separate `emailVerified` and `affiliationVerified` status |
| `PATCH` | `/api/v1/admin/users/{id}/status` | `ADMIN`, `SUPER_ADMIN` | Enable/disable non-super-admin user or toggle `affiliationVerified` |
| `PATCH` | `/api/v1/admin/users/{id}/role` | **`SUPER_ADMIN` ONLY** | Grant or revoke `ADMIN` role on trusted accounts |
| `GET` | `/api/v1/admin/audit-logs` | `ADMIN`, `SUPER_ADMIN` | View immutable backend & migration audit trail |
