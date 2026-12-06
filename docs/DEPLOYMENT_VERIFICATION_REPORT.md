# BADYNAV — Deployment Verification Report

| Check | Status | Evidence / Notes |
| --- | --- | --- |
| Local JAR Build (`mvn -B package -DskipTests`) | **PASS** | `badynav-api-2.0.0.jar` built on Java 21 (`57` main, `3` test files) |
| Local Startup on `0.0.0.0:3000` + PostgreSQL `16.8` | **PASS** | All 11 HTTP endpoints verified (`200` on `/health/live`, `/health/ready`, `/health`, `/campus/*`, `/routing/graph`, `/search`, `/routes/calculate`, `/auth/guest`, `/qr/resolve`; `401` on unauth `/admin/users`) |
| Docker Image Build (`docker build`) | **BLOCKED** | `docker` CLI is not installed on this workstation |
| Easy Deploy / Cloud Container Health | **NOT VERIFIED** | Hosting dashboard & container logs are external to this workstation |
| Cloud Neon PostgreSQL Connectivity | **NOT VERIFIED** | Production `SPRING_DATASOURCE_*` credentials are external to this workstation (local PostgreSQL `16.8` + Flyway `V1`–`V3` **PASS**) |
| Vercel Frontend Production (`https://badynav.vercel.app`) | **PASS (Phase 1)** | Returns `HTTP 200`; `VITE_API_BASE_URL` intentionally unset until backend URL is live |

**Recommended Platform Health Path:** Configure `GET /api/v1/health/live` for container liveness and `GET /api/v1/health/ready` for readiness. Note that `render.yaml` specifies `PORT=8080` while `Dockerfile` & `application.properties` default to `3000`; both honor any injected `PORT` env var.
