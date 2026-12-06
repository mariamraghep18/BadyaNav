# BADYNAV — Environment Variable Audit (Names & Bindings Only)

All secret values are omitted and untouched. `backend/src/main/resources/application.properties` binds:

| Env Var | Spring Property | Status |
| --- | --- | --- |
| `PORT` | `server.port` (`${PORT:3000}` + `server.address=0.0.0.0`) | **VALID** |
| `SPRING_DATASOURCE_URL` | `spring.datasource.url` | **VALID** (separate from credentials) |
| `SPRING_DATASOURCE_USERNAME` | `spring.datasource.username` | **VALID** |
| `SPRING_DATASOURCE_PASSWORD` | `spring.datasource.password` | **VALID** |
| `SPRING_PROFILES_ACTIVE` | Active profile (`postgres` in `Dockerfile`, no `application-postgres.properties` file; base `application.properties` already configures PostgreSQL) | **VALID** |
| `BADYNAV_JWT_SECRET` | `badynav.security.jwt-secret` | **VALID** |
| `BADYNAV_REQUIRE_SECRET` | `badynav.security.require-configured-secret` | **VALID** |
| `BADYNAV_ALLOWED_ORIGINS` | `badynav.allowed-origins` | **VALID** |
| `BADYNAV_ALLOWED_EMAIL_DOMAINS` | `badynav.auth.allowed-email-domains` | **VALID** |
| `BADYNAV_INITIAL_SUPER_ADMIN_EMAIL` | `badynav.auth.super-admin-email` | **VALID** |
| `BADYNAV_INITIAL_SUPER_ADMIN_PASSWORD` | `badynav.auth.super-admin-password` | **VALID** |
| `BREVO_API_KEY`, `MAIL_FROM`, `MAIL_SENDER_NAME` | `badynav.mail.*` | **VALID** |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USERNAME`, `SMTP_PASSWORD` | `spring.mail.*` (optional fallback) | **VALID** |
| `VITE_API_BASE_URL`, `VITE_ALLOWED_EMAIL_DOMAINS`, `VITE_ENABLE_PROTOTYPE_GRAPH` | Frontend `src/config/env.ts` (public bundle only, zero backend secrets) | **VALID** |
