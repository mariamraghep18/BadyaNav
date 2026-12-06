# BADYNAV — Root Cause Analysis

1. **Container Health Check Timeout (`PORT` & `0.0.0.0` + DB Coupling):**
   - Earlier `Dockerfile` / `application.properties` lacked `server.address=0.0.0.0` and had `PORT=3000` vs `8080` discrepancies (`render.yaml` still declares `PORT: '8080'`; `Dockerfile` & `application.properties` now align on `0.0.0.0` and `${PORT:-3000}`).
   - `GET /api/v1/health` executed 5 PostgreSQL queries on every probe, coupling container liveness to Neon cold-start/DB latency. Resolved by adding `GET /api/v1/health/live` (DB-free) and `GET /api/v1/health/ready` (bounded `SELECT 1`).
2. **IDE Problems & Cascading Diagnostics:**
   - A corrupted edit in `SuperAdminBootstrapRunner.java` (lines 68–73) caused cascading Java syntax errors in the IDE language server, and unannotated `Objects.requireNonNull` / `MediaType` calls triggered Eclipse JDT `@NonNull` diagnostics across 8 Java files. Both were fixed cleanly without suppressing real nullability checks.
3. **Security, Routing & Admin UI Defects (Fixed in `dd9bf1d`):**
   - `AuthService.loginUser` allowed `ADMIN`/`SUPER_ADMIN` login with `adminPortal=false` (fixed -> `403 FORBIDDEN`), `OtpTokenRepository` lacked `PESSIMISTIC_WRITE`, `RoutePlanner` failed multi-door POIs when one door was unavailable, and `AdminDashboardPage` overwrote live backend state with local mock state.
