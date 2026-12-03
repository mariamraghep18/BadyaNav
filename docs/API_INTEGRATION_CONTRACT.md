# API Integration Contract (Proposed for Java Spring Boot)

> **Status:** Provisional specification. None of these endpoints exist live yet; the frontend executes isolated mock services when `VITE_API_BASE_URL` is unset.

## 1. Client Boundary (`src/api/httpClient.ts` & `src/api/endpoints.ts`)
- Base URL: `import.meta.env.VITE_API_BASE_URL` (empty in static Vercel deployment; zero `localhost` fallback).
- Credentials: `credentials: 'include'` ready for Spring Security session cookies or bearer auth.
- Standardized error model: `ApiError { code, message, status, fieldErrors, correlationId }`.

## 2. Routing Calculation Contract (`POST /api/v1/routes/calculate`)
**Request:**
```json
{
  "startPointId": "START_NODE",
  "destinationPointId": "DESTINATION_NODE",
  "preferences": {
    "transport": "WALKING",
    "verticalTransition": "ELEVATOR"
  }
}
```
Mapped cleanly via `toProposedSpringBootRequest()` in `src/services/routingService.ts`.

**Expected Response (`RouteComparisonResult`):**
- `primaryRoute`: `RouteDto | null`
- `elevatorOption` / `stairsOption`: `{ available, distanceMeters, estimatedSeconds, reasonIfUnavailable? }`
- `closerOption`: `'elevator' | 'stairs' | 'equal' | 'insufficient-data'`
- `recommendationReasonEn` / `recommendationReasonAr`

## 3. Additional Spring Boot Endpoint Boundaries
- **Auth:** `POST /auth/login`, `POST /auth/logout`, `GET /auth/me`, `POST /auth/admin/verify-otp`
- **Campus & QR:** `GET /campus/buildings`, `GET /campus/buildings/{id}/floors`, `GET /campus/pois`, `GET /qr/checkpoints/resolve?token=...`, `GET /routing/graph`
- **Sharing:** `POST /share/sessions`, `GET /share/sessions/{shareId}`, `DELETE /share/sessions/{shareId}`
- **Admin (`@PreAuthorize("hasRole('ADMIN')")`):** `/admin/overview`, `/admin/buildings`, `/admin/floors`, `/admin/pois`, `/admin/routing/segments`, `/admin/routing/publish`, `/admin/qr/checkpoints`, `/admin/monitoring/health`, `/admin/users`, `/admin/audit-logs`
