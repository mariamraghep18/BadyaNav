# BADYNAV — Deployment Verification Report

- **Frontend Host:** Vercel (`https://badynav.vercel.app`)
- **Backend Host:** EthioDeploy (Docker container runtime)
- **Database Host:** Neon PostgreSQL (`sslmode=require`)
- **Active Git Branch:** `feat/phase2-springboot-pwa`

| Check | Status | Evidence / Notes |
| --- | --- | --- |
| Local JAR Build (`mvn -B package -DskipTests`) | **PASS** | `badynav-api-2.0.0.jar` built on Java 21 (`57` main, `3` test files) |
| Local Startup on `0.0.0.0:3000` + PostgreSQL `16.8` | **PASS** | Tomcat initialized on port `3000`; all 11 HTTP endpoints verified (`/health/live`, `/health/ready`, `/health`, `/campus/*`, `/routing/graph`, `/search?q=CS127`, `/routes/calculate`, `/auth/guest`, `/qr/resolve`, unauth `/admin/users` -> `401`) |
| Docker Image Build (`docker build`) | **BLOCKED** | `docker` CLI is not installed on this workstation |
| EthioDeploy Cloud Container Health | **NOT VERIFIED** | EthioDeploy dashboard, injected `PORT`, and container logs are external to this workstation |
| Neon PostgreSQL Cloud Connectivity | **NOT VERIFIED** | Production Neon `SPRING_DATASOURCE_*` credentials are external to this workstation (local PostgreSQL `16.8` + Flyway `V1`–`V3` **PASS**) |
| Vercel Frontend Production (`https://badynav.vercel.app`) | **PASS (Phase 1)** | Serves `HTTP 200`; `VITE_API_BASE_URL` intentionally unchanged pending owner approval and live EthioDeploy URL |

## Configuration Alignment Notes
- `backend/Dockerfile` exposes `3000` and launches `exec java -XX:MaxRAMPercentage=75.0 -Djava.security.egd=file:/dev/./urandom -Dspring.profiles.active=${SPRING_PROFILES_ACTIVE:-postgres} -Dserver.address=0.0.0.0 -Dserver.port=${PORT:-3000} -jar /app/app.jar`.
- `backend/src/main/resources/application.properties` sets `server.address=0.0.0.0` and `server.port=${PORT:3000}` with bounded HikariCP timeouts (`15000ms` connect/init, `5000ms` validation).
- **Recommended Health Probes:** Use `GET /api/v1/health/live` for container liveness (DB-free) and `GET /api/v1/health/ready` for readiness (`SELECT 1`, returns `503` when DB is unavailable).
- **Legacy Note:** `render.yaml` still exists in the repository with `PORT=8080` from an earlier draft; EthioDeploy does not depend on `render.yaml`.
