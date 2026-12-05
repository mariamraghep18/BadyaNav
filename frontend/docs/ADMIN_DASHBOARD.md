# Admin Dashboard Architecture (9 Modules)

## 1. Security Boundary
- Route `/admin` is protected by `RequireAdmin` (`src/components/routing/AuthGuards.tsx`).
- Ordinary users signing in at `/login` (`student`, `faculty`, `staff`, `visitor`) cannot select `admin` and see **Administrative Access Restricted** if navigating to `/admin`.
- Unauthenticated access to `/admin` redirects to the separated `/admin/login` portal (`AdminLoginPage.tsx`), which requires email + passphrase + prototype 2-step OTP check. No hardcoded admin credentials or bypass URLs exist in public code.

## 2. Implemented Management Modules (`src/features/admin/`)
1. **Overview Dashboard (`OverviewModule.tsx`):** KPI counts, geo/floor verification progress, API mode indicator, recent audit logs.
2. **Building Management (`BuildingsModule.tsx`):** View, create, edit bilingual names, latitude/longitude, photo URL, active state, and status (`operational`/`restricted`/`maintenance`).
3. **Floor Management (`FloorsModule.tsx`):** Ground/First/Second per building, accessibility toggle, and SVG/PNG floor-plan upload preview (`FileReader` in prototype mode).
4. **POI Management (`PoisModule.tsx`):** Add, edit, remove, and toggle availability for POIs across buildings, floors, categories, and graph node IDs.
5. **Routes Management (`RoutesModule.tsx`):** Graph node/edge viewer, temporary segment closures, and connectivity validation (`validateGraphSegments`) that **blocks publication of disconnected or invalid graphs**.
6. **QR Code Management (`QrModule.tsx`):** Create checkpoints linked to nodes & all 6 categories, toggle active/inactive, and **generate downloadable PNG QR images** containing only non-sensitive checkpoint tokens.
7. **System Monitoring (`MonitoringModule.tsx`):** Honest `VITE_API_BASE_URL` status, map data version, record counts, and prototype workspace reset.
8. **User Management (`UsersModule.tsx`):** View mock accounts, assign roles, update account status (`active`/`pending-otp`/`suspended`), provision mock accounts.
9. **Audit Logs (`AuditLogsModule.tsx`):** Records timestamp, actor, role, module, action, affected entity, and localized summary for every admin change.
