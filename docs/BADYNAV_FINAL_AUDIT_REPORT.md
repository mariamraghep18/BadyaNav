# BADYNAV — Final Project Audit, Testing, Verification & Production Report

**Project:** BADYNAV — Badya University Smart Navigation System (`Your Campus. Your Direction.`)  
**Institution & Team:** Badya University, Egypt · Team PathFinders  
**Workspace Audited:** `C:\Users\Admin\OneDrive\Desktop\BadyaNav`  
**Live Production URL:** <https://badynav.vercel.app>  
**Latest Verified Production Deployment:** `dpl_ET3kSwt327zXKY1rCkukBPLSJhNc` (`READY`, Vercel CLI `61.0.0`, `badynav-lqyth5fgp-mariamraghep18s-projects.vercel.app` aliased to `https://badynav.vercel.app`)  
**Audit Date:** 2026-12-02  

---

## A. Executive Summary & Production Readiness Verdict

**Overall Audit Verdict:** **Production-Ready Phase 1–2 Frontend Prototype** (honestly scoped, strictly separated mock services, verified Java OOP parity, zero runtime/console/HTTP errors on live Vercel HTTPS deployment, ready to host public university trials of UI/QR/routing flows while awaiting Badya University's physical survey coordinates, floor plan artwork, and Java Spring Boot + SSO backend).

**What Was Audited & Verified:**
- Full codebase static audit (`tsc -b --noEmit`, `eslint .`, dependency inspection in `package.json`, build configuration in `vite.config.ts` and `vercel.json`).
- Automated Vitest + Testing Library suite expanded from 19 to **26 tests across 5 test suites** (`26/26 passed`, `0` skipped, `0` relaxed assertions).
- Authoritative Java OOP source preservation (`8/8` untouched `.java` files in `backend-reference/java/`) and algorithmic/validation parity checks (`javaParity.test.ts`).
- Live headless `Google Chrome 158.0.8127.37` Chrome DevTools Protocol (CDP) end-to-end execution against **`https://badynav.vercel.app`** covering:
  - Onboarding, bilingual English (LTR) & Arabic (RTL), official Badya University logo integrity (`1024x292`), and Sign-Out session clearing.
  - QR rejection of untrusted (`FAKE_UNTRUSTED_999`), expired, and inactive tokens, plus valid capture retention across login.
  - Role-based access control (`/login` contains zero admin shortcuts; student blocked from `/admin`; OTP-gated `/admin/login` unlocks all 9 Admin modules).
  - Route configuration (`Prototype Graph Simulation`), Outdoor Leaflet OpenStreetMap viewer, 2D schematic floor switcher, Direction Arrow, Step-by-Step instructions, and Route Snapshot sharing/revocation.
  - Responsive layout reflow with `scrollWidth <= innerWidth` (`overflow: false`) across all **6 required viewports** (`360x800`, `390x844`, `430x932`, `768x1024`, `1366x768`, `1920x1080`) on `/navigate`, `/home`, and `/admin` (`18/18` viewport assertions passed).

---

## B. Critical Fixes Made During This Audit

Every issue below was discovered during code inspection or live Chrome CDP verification on `https://badynav.vercel.app`, resolved cleanly, re-tested, and redeployed:

1. **Rolldown Code-Splitting Regression Putting React Inside Lazy `campus-3d` Chunk (Performance — High Impact)**
   - **Root Cause:** `vite.config.ts` used deprecated `rollupOptions.output.manualChunks(id)`. Under Vite 8 / Rolldown, `react` (`Symbol.for('react.transitional.element')`) was emitted inside `campus-3d` rather than an isolated `react-vendor` chunk, causing `/` (`WelcomePage`) and `/admin` to download `campus-3d` (`316.90 KB` gzip) on initial boot (`loadedCampus3dOnBoot: true`, initial transfer `507 KB`, FCP `2184 ms`).
   - **Fix:** Replaced `manualChunks` with Vite 8 native `build.rolldownOptions.output.codeSplitting.groups` separating `react-vendor` (`react`, `react-dom`, `scheduler` at `priority: 20`) from `campus-3d` (`three`, `three-stdlib`, `@react-three`), `leaflet-map`, `motion`, and `router` in [vite.config.ts](file:///c:/Users/Admin/OneDrive/Desktop/BadyaNav/vite.config.ts).
   - **Verified Live Outcome on `https://badynav.vercel.app`:** `loadedCampus3dOnBoot: false`, initial boot transfer reduced from `507 KB` to **`259 KB` (-48.9%)**, `fcpMs` improved from `2184 ms` to **`1284 ms`**, `lcpMs` improved from `2252 ms` to **`1364 ms`**, `cls: 0`. `campus-3d` now only downloads if a user opens the optional `3D Prototype` tab.

2. **Settings Sign-Out Redirect Race Under React 19 + React Router v7 (Functional Bug)**
   - **Root Cause:** Calling `logout()` and `navigate('/', { replace: true })` from `SettingsPage` (mounted inside `<RequireAuth>`) triggered `setSession(null)` while `<RequireAuth>` was still mounted during React Router's `startTransition`, bouncing signed-out users to `/login` (`state={{ from: '/settings' }}`) instead of `/` (`WelcomePage`).
   - **Fix:** Updated [SettingsPage.tsx](file:///c:/Users/Admin/OneDrive/Desktop/BadyaNav/src/pages/SettingsPage.tsx) to navigate to `/` with `{ replace: true, state: { signedOut: true } }` and updated [WelcomePage.tsx](file:///c:/Users/Admin/OneDrive/Desktop/BadyaNav/src/pages/WelcomePage.tsx) to invoke `logout()` via `useEffect` once `/` mounts cleanly outside `<RequireAuth>`. Covered by automated assertion in [componentsAndHooks.test.tsx](file:///c:/Users/Admin/OneDrive/Desktop/BadyaNav/src/test/componentsAndHooks.test.tsx) and live Chrome CDP sign-out verification.

3. **Mobile Header Logo Squish & Tailwind v4 Badge Cascade Clipping (UI/UX)**
   - **Root Cause:** Passing `hidden sm:inline-flex` into `<Badge>` in Tailwind v4 lost to `<Badge>`'s internal `inline-flex` class in cascade order, keeping the long `"Prototype Phase — Isolated Mock Services"` badge visible at `360px`/`390px` and squishing the Badya University header logo while crowding the language switcher.
   - **Fix:** Wrapped responsive header badges in explicit `<div className="hidden sm:block">` (`OnboardingLayout.tsx`) and `<div className="hidden md:block">` (`AdminLayout.tsx`), and added `shrink-0`, `min-w-[84px]`, and `width={1024} height={292}` on header logo variants in [BrandLogo.tsx](file:///c:/Users/Admin/OneDrive/Desktop/BadyaNav/src/components/ui/BrandLogo.tsx).

4. **Mobile Schematic Map Overlapping Building Pins & Truncated Navigation Tabs (UI/UX)**
   - **Root Cause:** Top-row building schematic pins (`y: 20/26`) overlapped horizontally on `360px`/`390px` phones, and long mode tab titles clipped (`Full Interac...`, `Direction A...`, `Step-by-S...`).
   - **Fix:** Distributed the 6 official buildings evenly across rows (`MPT 50,14`, `CDS 20,37`, `ENG 80,37`, `BFA 20,63`, `DEN 80,63`, `ADM 50,86`) in [buildings.ts](file:///c:/Users/Admin/OneDrive/Desktop/BadyaNav/src/config/buildings.ts) and [campusData.ts](file:///c:/Users/Admin/OneDrive/Desktop/BadyaNav/src/mocks/campusData.ts), tightened mobile card widths (`w-[100px] sm:w-34`) and container height (`min-h-[340px] sm:min-h-[380px]`) in [IndoorFloorMap2D.tsx](file:///c:/Users/Admin/OneDrive/Desktop/BadyaNav/src/features/navigation/IndoorFloorMap2D.tsx), and added compact mobile labels (`Map`/`Arrow`/`Steps` and `الخريطة`/`السهم`/`الخطوات`) with full descriptive `aria-label` attributes in [NavigationPage.tsx](file:///c:/Users/Admin/OneDrive/Desktop/BadyaNav/src/pages/NavigationPage.tsx).

5. **Leaflet Map Re-Allocation Inside Render Effect (Performance & Lifecycle)**
   - **Root Cause:** `LeafletOutdoorMap.tsx` allocated a new `verifiedBuildings` array inside render and tore down/recreated the entire Leaflet `L.map` instance on GPS or building dependency updates.
   - **Fix:** Moved verified building filtering into `useMemo`, separated Leaflet map instance creation (`[]`) and unmount `map.remove()` cleanup from marker/GPS `LayerGroup` updates in [LeafletOutdoorMap.tsx](file:///c:/Users/Admin/OneDrive/Desktop/BadyaNav/src/features/navigation/LeafletOutdoorMap.tsx).

6. **Incomplete Arabic Localization, RTL Directional Arrows & Settings Confirmation Modal (i18n & UX)**
   - **Fixes:** Translated hardcoded English copy in [AuthGuards.tsx](file:///c:/Users/Admin/OneDrive/Desktop/BadyaNav/src/components/routing/AuthGuards.tsx), [SettingsPage.tsx](file:///c:/Users/Admin/OneDrive/Desktop/BadyaNav/src/pages/SettingsPage.tsx), [SharedLocationPage.tsx](file:///c:/Users/Admin/OneDrive/Desktop/BadyaNav/src/pages/SharedLocationPage.tsx), [QrScanPage.tsx](file:///c:/Users/Admin/OneDrive/Desktop/BadyaNav/src/pages/QrScanPage.tsx), and all **9 modules** in `src/features/admin/`; added `rtl:rotate-180` on forward/back directional icons; added a confirmation `Modal` before deleting device QR/GPS/recents in `SettingsPage.tsx`; filtered active buildings and rendered optional `building.photoUrl` thumbnails in [HomePage.tsx](file:///c:/Users/Admin/OneDrive/Desktop/BadyaNav/src/pages/HomePage.tsx); and refactored `Date.now()` out of render inside `QrScanPage.tsx` for React Hooks purity.

7. **Fail-Fast Unconfigured API Boundary (Integration Architecture)**
   - **Fix:** Updated [httpClient.ts](file:///c:/Users/Admin/OneDrive/Desktop/BadyaNav/src/api/httpClient.ts) to throw a structured `HttpClientError` (`code: 'NOT_IMPLEMENTED'`) immediately when `!appEnv.isBackendConfigured`, preventing accidental network calls against relative routes before Spring Boot integration.

---

## C. Architecture, Java OOP Parity & Security Review

### Java OOP Preservation & Parity (`backend-reference/java/` -> TypeScript Mirror)
All 8 authoritative `.java` files remain untouched inside `backend-reference/java/` (`CampusGraph.java`, `DijkstraStrategy.java`, `Main.java`, `MapPoint.java`, `PathSegment.java`, `Route.java`, `RoutePlanner.java`, `RouteStrategy.java`):
- `JavaMapPoint` matches `MapPoint(String id, double latitude, double longitude)` (`1:1`).
- `JavaPathSegment` matches `PathSegment(MapPoint from, MapPoint to, double distance)` (`1:1`).
- `JavaCampusGraphMirror.addSegment` validates `distance >= 0`, validates point existence, and automatically inserts the undirected reverse edge, mirroring `CampusGraph.java`.
- `dijkstraFindRouteJavaMirror` matches `DijkstraStrategy.java` path selection and distance accumulation, verified against `Main.java`'s `Gate -> Library -> CS_Hall (170.0)` and multi-hop scenarios in [javaParity.test.ts](file:///c:/Users/Admin/OneDrive/Desktop/BadyaNav/src/test/javaParity.test.ts).
- Proposed Spring Boot extensions (`buildingId`, `floorId`, `segmentType`, `accessible`, `verticalPreference`, `steps`, `POST /api/v1/routes/calculate`) are cleanly isolated from 1:1 Java parity types in [javaGraph.ts](file:///c:/Users/Admin/OneDrive/Desktop/BadyaNav/src/types/javaGraph.ts).

### Security & Privacy Review
- **Session Storage & Passwords:** `authService.ts` (`loginMock`) validates credentials client-side and **never stores plaintext passwords** inside session objects or web storage; non-admin login (`mockAuth.ts`) types `SelfSelectableRole = Exclude<UserRole, 'admin'>` so privilege escalation via `/login` is structurally impossible.
- **Role Isolation (`RequireAdmin`):** Verified in both automated Vitest (`appFlow.test.tsx`) and live Chrome CDP (`studentBlockedFromAdmin: true`). Admin access uses a separate `/admin/login` route with prototype Email OTP gate (`AdminLoginPage.tsx`).
- **Prototype Security Limitation (Disclosed Honestly):** As documented across the UI and [AdminLoginPage.tsx](file:///c:/Users/Admin/OneDrive/Desktop/BadyaNav/src/pages/AdminLoginPage.tsx), the prototype Email OTP displays the 6-digit test code locally (`Math.floor(100000 + Math.random() * 900000)`) and Admin/Auth sessions are browser-local mocks (`localStorage` / `sessionStorage`). Production security MUST move credential authentication, JWT/session issuance, Email OTP delivery/validation, RBAC enforcement, and Admin writes onto the Spring Boot server over HTTPS.
- **HTTP Headers Limitation (`vercel.json`):** [vercel.json](file:///c:/Users/Admin/OneDrive/Desktop/BadyaNav/vercel.json) currently defines Vite build settings and the SPA rewrite (`/(.*) -> /index.html`), without custom response headers (`Content-Security-Policy`, `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`). Adding defense-in-depth headers in `vercel.json` is recommended prior to public institutional launch.
- **QR & Share Snapshot Privacy:** `ShareRoute` (`SharedLocationPage.tsx`) shares static route/checkpoint snapshots only (never live GPS coordinates) and supports instant link revocation (`Stop Sharing`).
- **XSS / DOM Injection:** Zero `dangerouslySetInnerHTML`, `eval`, or raw HTML script injection paths exist in `src/`.

---

## D. Comprehensive Feature & Test Matrix

Allowed status values only: `PASS`, `FAIL`, `PARTIAL`, `NOT TESTED`, `BLOCKED`.

| Area / Requirement | Verification Method | Evidence / Scope | Status |
| :--- | :--- | :--- | :--- |
| TypeScript strict compilation (`tsc -b --noEmit`) | CLI (`npm.cmd run typecheck`) | `0` errors after final edit | **PASS** |
| ESLint static analysis (`eslint .`) | CLI (`npm.cmd run lint`) | `0` errors, `0` warnings after final edit | **PASS** |
| Production bundle build (`tsc -b && vite build`) | CLI (`npm.cmd run build`) | Built `dist/` cleanly in `1.24s`; `react-vendor` split cleanly (`68.15 KB` gzip); `campus-3d` isolated (`249.25 KB` gzip) | **PASS** |
| Automated unit & integration tests (`vitest run`) | CLI (`npm.cmd test`) | **5 test files, 26/26 tests passed** (`validation`, `javaParity`, `services`, `appFlow`, `componentsAndHooks`) | **PASS** |
| Java OOP (`CampusGraph.zip`) parity & untouched `.java` files | Code inspection + `javaParity.test.ts` | 8/8 `.java` files intact in `backend-reference/java/`; Dijkstra `Gate -> CS_Hall` (`170.0`) & undirected edge parity verified | **PASS** |
| Live Vercel HTTPS production deployment | Vercel CLI (`vercel.cmd --prod --yes --archive=tgz`) + Chrome CDP | `dpl_ET3kSwt327zXKY1rCkukBPLSJhNc` (`READY`) live on `https://badynav.vercel.app` | **PASS** |
| Welcome page, EN/AR RTL switch & official Badya logo | Vitest + Chrome CDP live run | Official logo loaded (`1024x292`), `<html dir="rtl">` & `ltr` verified, zero clipping | **PASS** |
| QR token verification (valid, untrusted, expired, inactive) | Vitest + Chrome CDP live run | Rejected `FAKE_UNTRUSTED_999`, expired & inactive demo markers; captured Admission checkpoint | **PASS** |
| Live physical camera `BarcodeDetector` / `jsQR` stream | Code review + Vitest denial/cleanup test | Permission denied UI & `MediaStream` track cleanup verified in Vitest (`componentsAndHooks.test.tsx`); physical webcam hardware unavailable in headless server | **PARTIAL** |
| Checkpoint persistence across login & non-admin RBAC | Vitest + Chrome CDP live run | Admission checkpoint retained across `/login`; `/login` has zero admin buttons; Student blocked on `/admin` | **PASS** |
| Home 6-building registry, Search EN/AR & Route Config | Vitest + Chrome CDP live run | All 6 official Badya buildings, Search empty-state recovery, and `Prototype Graph Simulation` verified | **PASS** |
| Navigation (Indoor 2D schematic, Leaflet OSM, Arrow, Steps, Share) | Vitest + Chrome CDP live run | All 6 separated building pins on 2D schematic; OSM tiles rendered; destination preserved across Arrow/Steps; Share snapshot create & Stop Sharing verified | **PASS** |
| Web Speech API voice output (`speechSynthesis`) | Code inspection + toggle test | Voice enable/disable state, language matching, and unsupported notice wired cleanly; audible speaker output not captured in headless browser | **PARTIAL** |
| 3D Conceptual Campus Massing (`Three.js` / `React Three Fiber`) | Build output + WebGL error boundary inspection | Isolated into lazy `campus-3d` chunk (`loadedCampus3dOnBoot: false`); WebGL interaction not driven in headless SwiftShader script | **PARTIAL** |
| Settings confirmation modal, Arabic toggle & Sign Out to `/` | Vitest + Chrome CDP live run | Destructive clear confirmation dialog verified; Sign Out transitions cleanly to `/` (`Your Campus. Your Direction.`) and clears storage | **PASS** |
| Protected Admin OTP Portal & all 9 Admin Modules + CRUD | Vitest + Chrome CDP live run | `/admin/login` OTP verified; all 9 modules (`Overview`, `Buildings`, `Floors`, `POIs`, `Routes`, `QR Codes`, `Monitoring`, `Users`, `Audit Logs`) verified in Chrome + Vitest CRUD | **PASS** |
| Responsive layout across all 6 target viewports | Chrome CDP live verification | `0` horizontal overflow (`scrollWidth <= innerWidth`) across `360x800`, `390x844`, `430x932`, `768x1024`, `1366x768`, `1920x1080` on `/navigate`, `/home`, and `/admin` (`18/18` checks) | **PASS** |
| Live Console, Uncaught Exceptions & HTTP `>=400` errors | Chrome CDP network/runtime listeners | `consoleErrors: []`, `runtimeExceptions: []`, `httpErrors: []` across full automated E2E click-through | **PASS** |
| Fail-fast unconfigured REST API client (`httpClient.ts`) | Vitest (`componentsAndHooks.test.tsx`) | Throws `HttpClientError` (`NOT_IMPLEMENTED`) when `!appEnv.isBackendConfigured` | **PASS** |
| Google Lighthouse automated CLI (`0-100` score run) | `npm install lighthouse` attempt in scratch | Package install blocked in environment by corporate TLS CA error (`UNABLE_TO_VERIFY_LEAF_SIGNATURE`) | **BLOCKED** |
| Live Spring Boot backend / Badya University SSO / Real GPS Survey | External dependency pending | Backend repository, university SSO, exact campus coordinates, and CAD/SVG floor plans have not been supplied yet | **NOT TESTED** |

---

## E. Real Performance & Viewport Verification Metrics (Live `https://badynav.vercel.app`)

Measured directly in headless **`Google Chrome 158.0.8127.37`** via Chrome DevTools Protocol (`PerformanceObserver` + `performance.getEntriesByType`) on `/` (`WelcomePage`) after deployment `dpl_ET3kSwt327zXKY1rCkukBPLSJhNc`:

| Metric | Before Final Split Fix (`dpl_FKhjSv1MLGTf...`) | After `codeSplitting.groups` Fix (`dpl_ET3kSwt327z...`) | Observation |
| :--- | :--- | :--- | :--- |
| **FCP (First Contentful Paint)** | `2184 ms` | **`1284 ms`** | `-900 ms` (`-41.2%`) |
| **LCP (Largest Contentful Paint)** | `2252 ms` | **`1364 ms`** | `-888 ms` (`-39.4%`) |
| **CLS (Cumulative Layout Shift)** | `0` | **`0`** | Zero layout shift |
| **DOMContentLoaded / Load** | `2028 ms` / `2028 ms` | **`1129 ms` / `1129 ms`** | `-899 ms` |
| **Initial Transfer Size (`/`)** | `507 KB` | **`259 KB`** | `-248 KB` (`-48.9%`) |
| **`loadedCampus3dOnBoot`** | `true` | **`false`** | Three.js deferred strictly to `3D Prototype` demand |
| **Badya Logo Render** | `1024 x 292` | **`1024 x 292`** | `logoLoaded: true`, zero distortion |

*Note on Lighthouse:* Standard Lighthouse `0–100` numeric category scores were **not** generated because installing `lighthouse` into the temporary scratch folder failed with `UNABLE_TO_VERIFY_LEAF_SIGNATURE`; the metrics above are direct Chromium PerformanceObserver and Resource Timing measurements on the live Vercel production origin.

### Viewport Matrix (`18/18` Passed — Zero Horizontal Overflow)
Verified across `/navigate`, `/home`, and `/admin` in Chrome 158:
- `360x800` (small Android): `scrollWidth 360 / innerWidth 360` -> **No overflow** (`/navigate`, `/home`, `/admin`)
- `390x844` (standard mobile): `scrollWidth 390 / innerWidth 390` -> **No overflow** (`/navigate`, `/home`, `/admin`)
- `430x932` (large phone): `scrollWidth 430 / innerWidth 430` -> **No overflow** (`/navigate`, `/home`, `/admin`)
- `768x1024` (tablet): `scrollWidth 753 / innerWidth 768` -> **No overflow** (`/navigate`, `/home`, `/admin`)
- `1366x768` (laptop): `scrollWidth 1351 / innerWidth 1366` -> **No overflow** (`/navigate`, `/home`, `/admin`)
- `1920x1080` (desktop): `scrollWidth <= innerWidth` (`1905–1920`) -> **No overflow** (`/navigate`, `/home`, `/admin`)

---

## F. Documentation Inventory (`docs/`)

All 18 markdown documents in `docs/` are preserved and current (no contradictory legacy files, zero VR/BVR cross-contamination):
1. [PROJECT_OVERVIEW.md](file:///c:/Users/Admin/OneDrive/Desktop/BadyaNav/docs/PROJECT_OVERVIEW.md)
2. [PRODUCT_REQUIREMENTS.md](file:///c:/Users/Admin/OneDrive/Desktop/BadyaNav/docs/PRODUCT_REQUIREMENTS.md)
3. [DESIGN_SYSTEM.md](file:///c:/Users/Admin/OneDrive/Desktop/BadyaNav/docs/DESIGN_SYSTEM.md)
4. [FRONTEND_ARCHITECTURE.md](file:///c:/Users/Admin/OneDrive/Desktop/BadyaNav/docs/FRONTEND_ARCHITECTURE.md)
5. [JAVA_INTEGRATION_NOTES.md](file:///c:/Users/Admin/OneDrive/Desktop/BadyaNav/docs/JAVA_INTEGRATION_NOTES.md)
6. [DATA_MODEL.md](file:///c:/Users/Admin/OneDrive/Desktop/BadyaNav/docs/DATA_MODEL.md)
7. [API_INTEGRATION_CONTRACT.md](file:///c:/Users/Admin/OneDrive/Desktop/BadyaNav/docs/API_INTEGRATION_CONTRACT.md)
8. [USER_FLOWS.md](file:///c:/Users/Admin/OneDrive/Desktop/BadyaNav/docs/USER_FLOWS.md)
9. [ADMIN_DASHBOARD.md](file:///c:/Users/Admin/OneDrive/Desktop/BadyaNav/docs/ADMIN_DASHBOARD.md)
10. [SECURITY_AND_PRIVACY.md](file:///c:/Users/Admin/OneDrive/Desktop/BadyaNav/docs/SECURITY_AND_PRIVACY.md)
11. [PERFORMANCE_GUIDELINES.md](file:///c:/Users/Admin/OneDrive/Desktop/BadyaNav/docs/PERFORMANCE_GUIDELINES.md)
12. [TESTING_STRATEGY.md](file:///c:/Users/Admin/OneDrive/Desktop/BadyaNav/docs/TESTING_STRATEGY.md)
13. [PENDING_REQUIREMENTS.md](file:///c:/Users/Admin/OneDrive/Desktop/BadyaNav/docs/PENDING_REQUIREMENTS.md)
14. [IMPLEMENTATION_LOG.md](file:///c:/Users/Admin/OneDrive/Desktop/BadyaNav/docs/IMPLEMENTATION_LOG.md)
15. [CAMPUS_DATA_COLLECTION_GUIDE.md](file:///c:/Users/Admin/OneDrive/Desktop/BadyaNav/docs/CAMPUS_DATA_COLLECTION_GUIDE.md)
16. [VERCEL_DEPLOYMENT.md](file:///c:/Users/Admin/OneDrive/Desktop/BadyaNav/docs/VERCEL_DEPLOYMENT.md)
17. [TECHNOLOGY_STACK_AND_EXPLANATION.md](file:///c:/Users/Admin/OneDrive/Desktop/BadyaNav/docs/TECHNOLOGY_STACK_AND_EXPLANATION.md)
18. [BADYNAV_FINAL_AUDIT_REPORT.md](file:///c:/Users/Admin/OneDrive/Desktop/BadyaNav/docs/BADYNAV_FINAL_AUDIT_REPORT.md)

---

## G. Remaining Gaps & Manual Next Steps Before Campus-Wide Rollout

1. **Official University Data Collection (see [CAMPUS_DATA_COLLECTION_GUIDE.md](file:///c:/Users/Admin/OneDrive/Desktop/BadyaNav/docs/CAMPUS_DATA_COLLECTION_GUIDE.md)):** Supply surveyed latitude/longitude bounding footprints for the 6 buildings, Ground/First/Second CAD/SVG floor plans, verified room/lab/restroom POI coordinates, and real measured corridor/elevator/stair edge distances (`>= 0`).
2. **Java Spring Boot Backend & IT SSO Integration:** Implement the REST endpoints documented in [API_INTEGRATION_CONTRACT.md](file:///c:/Users/Admin/OneDrive/Desktop/BadyaNav/docs/API_INTEGRATION_CONTRACT.md), back routing with `CampusGraph` / `DijkstraStrategy`, wire server-verified Email OTP / University SSO and database persistence, and set `VITE_API_BASE_URL` in Vercel environment variables.
3. **Vercel HTTP Security Headers & Vercel Deployment Protection:** Add `headers` (`Content-Security-Policy`, `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`) to `vercel.json`; verify public/guest Vercel access settings (Vercel reported `deploymentProtection: ["vercel_authentication"]` on team preview metadata, while `https://badynav.vercel.app` loaded directly in unauthenticated Chrome 158 — confirm team settings before distributing QR posters).
4. **On-Campus Mobile Hardware Testing:** Test live rear camera QR scanning (`QrCameraScanner`), outdoor campus GPS accuracy (`useDeviceGps`), Web Speech Arabic/English pronunciation (`speechService`), and mobile WebGL 3D interaction on physical iOS Safari and Android Chrome phones walking the Badya University campus.
5. **Repository Versioning:** Initialize Git and push `C:\Users\Admin\OneDrive\Desktop\BadyaNav` to the PathFinders team repository (`.gitignore` is already configured).
