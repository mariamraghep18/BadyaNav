# BADYNAV — Backend Verification, Security Audit & Real Integration Report

**Branch:** `feat/phase2-springboot-pwa` (NOT merged into `main`; NOT deployed to production)  
**Environment:** Windows local verification with portable Temurin OpenJDK `21.0.13.1+2`, Apache Maven `3.9.9`, PostgreSQL `16.8`, Vite `8.4.0`, and headless Google Chrome CDP + GitHub Actions CI (`.github/workflows/ci.yml` configured with `postgres:16-alpine`).

---

## 1. Spring Boot Compilation & Maven Testing (PostgreSQL 16)

- **Java Version:** `openjdk version "21.0.13.1" 2026-11-17 LTS`
- **Maven Command:** `mvn -B test -Dspring.profiles.active=postgres` against real PostgreSQL `16.8` (`jdbc:postgresql://127.0.0.1:55432/badynav_test`)
- **Result:** **`Tests run: 10, Failures: 0, Errors: 0, Skipped: 0 — BUILD SUCCESS`**
  - `NavigationControllerTest`: `6/6` passed (`health`, `campusDirectoryContainsNineEntriesAndPendingNonCdsStatus`, `search`, `routeCalculatesAndPreservesUnverifiedAccessibility`, `invalidOrigin` fixed to `POST`, `graphAndFloorPlanWebp`)
  - `SecurityAuthAndQrIntegrationTest`: `4/4` passed (`guestCannotAccessPrivateOrAdminEndpoints`, `userOtpRegistrationSeparatesAffiliationAndBlocksAdminApi`, `superAdminOtpLoginQrManagementAndPersistentShare`, `enforcesOtpAttemptLockoutRollbackResistanceAdminAntiEnumerationAndImmediateJwtSuspension`)
- **Packaging:** `mvn -B package -DskipTests` built `backend/target/badynav-api-2.0.0.jar` cleanly (`BUILD SUCCESS`).

---

## 2. Real PostgreSQL 16 Integration, Migrations & Rollback Audit

- **Flyway History Verified in PostgreSQL 16 (`flyway_schema_history`):**
  1. `V1__initial_schema.sql` (`success = t`) — 12 relational tables with constraints (`CHECK (distance_meters >= 0)`, FK cascades, `UNIQUE` constraints).
  2. `V2__seed_campus_and_cds.sql` (`success = t`) — verified row counts via `psql`:
     - `campus_buildings = 9` (6 academic buildings + `Master Cafeteria`, `Bayt`, `Gym`)
     - `campus_floors = 21`
     - `map_points = 82` (original CDS IDs preserved)
     - `path_segments = 89` (original CDS weights preserved, `is_distance_verified = false`)
     - `pois = 48`, `poi_entrances = 49` (preserving multi-door `CS127` with 2 entrances)
     - `qr_checkpoints = 6` (`PROVISIONAL_CDS`, `is_physically_verified = false`)
     - `graph_releases`: `id = 'cds-v1-draft'`, `published = false`, `graph_status = 'prototype-simulation'`
  3. `V3__share_revoke_security.sql` (`success = t`) — adds `revoke_token_hash` to `shared_routes`.
- **Constraint & Failure Handling Verified:**
  - Inserting a negative `distance_meters = -5` into `path_segments` was rejected by PostgreSQL constraint `path_segments_distance_meters_check`.
  - Duplicate email registration rejected with HTTP `409 CONFLICT`.
  - Failed OTP verification rolled back no partial user accounts.
- **Persistence Across Restart Verified:**
  - Started `badynav-api-2.0.0.jar` (Run #1) -> registered `marwan.live@badya.edu.eg`, created QR checkpoint `BNV-CDS-F0-B612954DE90D` (`CDS-F0-CS010-DOOR`), created share `shr-87e17142b76c` -> terminated Spring Boot completely -> restarted `badynav-api-2.0.0.jar` (Run #2) on the same PostgreSQL cluster -> QR resolution & shared route retrieval both succeeded after restart.
- **Rollback Script Audit (`R1__drop_all.sql`, `R2__clear_seed.sql`, `R3__revert_share_revoke_security.sql`):**
  - `R3` drops `revoke_token_hash` from `shared_routes`.
  - `R2` removes seeded rows (`campus_buildings`, `campus_floors`, `graph_releases`, CDS `map_points`/`path_segments`/`pois`/`qr_checkpoints`, migration `audit_logs`) without dropping tables (`BUILDINGS_AFTER_R2 = 0`).
  - `R1` drops all 12 tables with `CASCADE` (`TABLES_AFTER_R1 = 0`).
  - **Safety Confirmation:** `spring.flyway.locations=classpath:db/migration` in `application.properties` NEVER scans `db/rollback/`, so `R1`/`R2`/`R3` cannot execute automatically in any profile or production startup.

---

## 3. Security Audit Findings & Applied Fixes

| Severity | Finding | Resolution Applied & Verified |
| --- | --- | --- |
| **High** | **OTP Brute-Force Counter Rolled Back by `@Transactional`:** Throwing `ResponseStatusException(401)` inside `AuthService.registerUniversityUser` / `loginUser` caused Spring to roll back `token.setAttempts(attempts + 1)`, resetting failed attempts to `0`. | Added `@Transactional(noRollbackFor = ResponseStatusException.class)` in [AuthService.java](file:///c:/Users/Admin/OneDrive/Desktop/BadyaNav/backend/src/main/java/com/badynav/service/AuthService.java). Verified by test: 5 bad OTP guesses lock attempt #6 with `429 TOO_MANY_REQUESTS`. |
| **High** | **Anonymous `DELETE /api/v1/share/{shareId}`:** Any caller could delete/revoke another user's shared route link without authentication or ownership. | Added `V3__share_revoke_security.sql`, cryptographic `revokeToken` + SHA-256 `revoke_token_hash` in [ShareService.java](file:///c:/Users/Admin/OneDrive/Desktop/BadyaNav/backend/src/main/java/com/badynav/service/ShareService.java), `X-Share-Revoke-Token` / owner / admin enforcement in [ShareController.java](file:///c:/Users/Admin/OneDrive/Desktop/BadyaNav/backend/src/main/java/com/badynav/api/ShareController.java), and header support in [springBootService.ts](file:///c:/Users/Admin/OneDrive/Desktop/BadyaNav/src/services/springBootService.ts). Verified `403` without token and `200` with token. |
| **Medium** | **Stale JWT Permissions After Suspension/Demotion:** `JwtAuthenticationFilter` trusted JWT claims without checking current `app_users` DB `is_active` and `role`. | Updated [JwtAuthenticationFilter.java](file:///c:/Users/Admin/OneDrive/Desktop/BadyaNav/backend/src/main/java/com/badynav/security/JwtAuthenticationFilter.java) to verify live DB active status & role on every Bearer request. Verified suspended user JWT immediately returns `401`. |
| **Medium** | **Admin Email Enumeration via `ADMIN_LOGIN` OTP Request:** Returned `403` on non-admin emails vs `200` on real admin emails. | Updated `AuthService.requestOtp` to return a neutral response without issuing tokens or sending mail for ineligible accounts. Verified no email dispatched for non-admin account. |
| **Medium** | **Silent Mock Fallback During Backend Outage:** `HomePage`, `QrScanPage`, and `AdminDashboardPage` initialized state from local mock arrays when `VITE_API_BASE_URL` was set. | Updated [HomePage.tsx](file:///c:/Users/Admin/OneDrive/Desktop/BadyaNav/src/pages/HomePage.tsx), [QrScanPage.tsx](file:///c:/Users/Admin/OneDrive/Desktop/BadyaNav/src/pages/QrScanPage.tsx), and [AdminDashboardPage.tsx](file:///c:/Users/Admin/OneDrive/Desktop/BadyaNav/src/pages/AdminDashboardPage.tsx) to keep backend state empty until loaded and render explicit error states when backend is unreachable. Verified in Chrome with Spring Boot stopped (`Backend Connection Error` shown). |
| **Medium** | **Unverified Graph / Unmapped QR Guards:** `publishBuildingGraph` could mark CDS published while `is_distance_verified = false`; `createCheckpoint` allowed null `mapPointId`; `springBootService.getCampus` hardcoded CDS floor plan URLs across pending buildings. | Added `isDistanceVerified` publication blocker in [AdminManagementService.java](file:///c:/Users/Admin/OneDrive/Desktop/BadyaNav/backend/src/main/java/com/badynav/service/AdminManagementService.java), strict `mapPointId` + same-floor validation in [QrManagementService.java](file:///c:/Users/Admin/OneDrive/Desktop/BadyaNav/backend/src/main/java/com/badynav/service/QrManagementService.java), and real floor plan status mapping in [springBootService.ts](file:///c:/Users/Admin/OneDrive/Desktop/BadyaNav/src/services/springBootService.ts). |
| **Low** | **CORS, Secret & Log Hygiene Checked:** `SecurityConfig` restricts origins explicitly (no wildcard `*`); `JwtService` enforces `>=32`-char secret when `BADYNAV_REQUIRE_SECRET=true`; OTP plaintext never returned or logged; `logout()` clears `localStorage`/`sessionStorage` auth keys + `springBootService.clearCache()`. | Verified live: `Origin: https://evil.attacker.invalid` received no `Access-Control-Allow-Origin` header; `Origin: http://127.0.0.1:4174` allowed cleanly. |

---

## 4. Real Frontend–Backend & QR Validation Results

- **Live End-to-End Integration (`badynav-api-2.0.0.jar` + PostgreSQL 16 + TCP SMTP + Vite + Chrome CDP):**
  - Guest mode (`POST /api/v1/auth/guest`), live 9-entry directory, `CS127` POI search, Dijkstra route + elevator/stairs alternatives (`published: false`, `Accessibility Not Yet Verified`), user OTP signup via real SMTP (`marwan.live@badya.edu.eg`, `affiliationVerified: false`), Admin `403` RBAC boundary for USER JWT, Super Admin OTP login, and Share lifecycle all executed end-to-end with zero uncaught page errors.
- **QR Encode / Decode Round-Trip:**
  - Admin created checkpoint on `CDS-F0-CS010-DOOR` -> `QrSignageTemplate` rendered a `280x280` high-contrast black-on-white PNG matrix (`data:image/png;base64,...`) -> decoded back cleanly using `jsQR` to `BNV-CDS-F0-B612954DE90D` -> resolved cleanly via `POST /api/v1/qr/resolve` (`physicallyVerified: false`, `verificationStatus: TEMPLATE_ONLY`).
- **Frontend Test Suite (`npm run typecheck && npm run lint && npm test`):**
  - `tsc -b --noEmit`: `0` errors
  - `eslint .`: `0` errors, `0` warnings
  - `vitest run`: `5` files, `31/31` tests passed

---

## 5. Navigation Accuracy & BLE Boundaries

- **Self-Guided Map:** Renders CDS schematic & alternative Elevator/Stairs comparison without fabricated distances for pending buildings.
- **Live Navigation:** Clearly distinguishes scanned QR indoor checkpoints from outdoor Browser GPS; `BleBeaconFutureProvider` remains strictly non-simulated (`Hardware Not Installed`).
- **Step-by-Step Navigation:** Renders instructions generated from actual graph segments; routes are never marked verified-accessible unless `graphStatus === 'verified' && verifiedAccessible === true` (CDS stays `prototype-simulation`, `published = false`).

---

## 6. PWA & Android Verification Status

- **Verified in Desktop Chrome DevTools (localhost secure context):**
  - `/manifest.webmanifest`, `192x192` & `512x512` PNG icons, and `/sw.js` (`badynav-shell-v2`) all serve cleanly (`200 OK`) and activate.
  - Audited `CacheStorage` keys after authenticated navigation: **`leakedApiUrls: []`** (zero `/api/`, `/auth`, `/admin`, or `/share` responses cached).
- **Not Verified on Physical Android Device / Emulator (Blocked by Environment):**
  - Neither `adb`, Android Emulator, nor a physical Android phone is available locally. Physical Android `Add to Home Screen` standalone launch, Android Chrome live hardware camera permission prompt, and HTTPS production SW updates **remain unverified on physical Android hardware** until tested on a real Android device over `https://`.

### Physical Android Device Verification Checklist (For On-Device Sign-Off)
1. Deploy backend (Render + Neon PostgreSQL + SMTP) and frontend over HTTPS (`https://badynav.vercel.app` with `VITE_API_BASE_URL` configured).
2. Open the HTTPS URL in Chrome on Android -> verify **Install App / Add to Home Screen** prompt triggers and opens standalone without browser bar.
3. Open **Scan QR** -> grant Android camera permission -> scan a printed `QrSignageTemplate` plate (`100%` scale, high-contrast black-on-white) -> confirm camera focuses and resolves checkpoint.
4. Toggle Airplane Mode briefly -> verify static shell opens offline while API/OTP/share calls show honest connectivity errors without stale cached auth responses.

---

## 7. Remaining Blockers Before Production Merge / Deploy

1. **Physical Campus Survey & Data Supply:** Real building coordinates, verified corridor/stair/elevator distances, and floor plans for all 6 academic buildings + `Master Cafeteria`, `Bayt`, and `Gym` (keeping CDS `published = false` until physically measured).
2. **Physical Android Device Sign-Off:** Run the 4-step physical Android Chrome PWA & QR camera check over HTTPS.
3. **Production Environment Secrets:** Neon PostgreSQL credentials, SMTP mail relay credentials, `BADYNAV_ALLOWED_EMAIL_DOMAINS`, random `BADYNAV_JWT_SECRET`, and initial `BADYNAV_INITIAL_SUPER_ADMIN_*` variables.
4. **GitHub Actions CI Run:** Push `feat/phase2-springboot-pwa` when ready to run `.github/workflows/ci.yml` (`postgres:16-alpine` service container) on GitHub.
