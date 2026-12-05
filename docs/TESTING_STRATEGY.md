# Testing Strategy

## 1. Automated Verification Commands
- `npm run typecheck` (`tsc -b --noEmit`)
- `npm run lint` (`eslint .` with `recommendedTypeChecked` and `no-explicit-any: error`)
- `npm test` (`vitest run` in `jsdom`)
- `npm run build` (`tsc -b && vite build`)

## 2. Test Suites (`src/test/`)
1. **[validation.test.ts](file:///c:/Users/Admin/OneDrive/Desktop/BadyaNav/src/test/validation.test.ts):** Email/username & password form validation.
2. **[javaParity.test.ts](file:///c:/Users/Admin/OneDrive/Desktop/BadyaNav/src/test/javaParity.test.ts):** Verifies `JavaCampusGraphMirror` & `dijkstraFindRouteJavaMirror` parity against `Main.java` (`A -> C -> D = 100 meters`), undirected `addSegment()`, negative distance rejection, unreachable `null` return, and `POST /api/v1/routes/calculate` request mapping.
3. **[services.test.ts](file:///c:/Users/Admin/OneDrive/Desktop/BadyaNav/src/test/services.test.ts):** Verifies QR invalid/expired/inactive/valid states across 6 checkpoint categories, honest non-fabricated routing defaults, Prototype Dijkstra comparison, consent-gated sharing, 9-entry directory (6 buildings + `Master Cafeteria`, `Bayt`, `Gym`), non-simulated BLE provider stub (`isAvailableInCurrentPhase: false`), and mocked `springBootService` HTTP integration.
4. **[componentsAndHooks.test.tsx](file:///c:/Users/Admin/OneDrive/Desktop/BadyaNav/src/test/componentsAndHooks.test.tsx):** Verifies fail-fast HTTP client behavior, camera permission denial cleanup, GPS watch cleanup, Search filtering, Settings data clearing, Admin CRUD, Light/Dark mode + Accessibility root CSS classes, and `QrSignageTemplate` rendering (`"Scan to Locate Yourself"`).
5. **[appFlow.test.tsx](file:///c:/Users/Admin/OneDrive/Desktop/BadyaNav/src/test/appFlow.test.tsx):** Verifies EN/AR RTL switching, QR retention across login, all 6 official buildings, Guest role boundary, `/admin/login` OTP flow & 9 Admin modules, and mode switching across `Self-Guided Map`, `Live Navigation`, and `Step-by-Step Navigation`.

## 3. Spring Boot Backend Integration Tests (`backend/src/test/`)
- `NavigationControllerTest.java`: Tests CDS graph endpoints, search, and shortest/elevator route calculations against Flyway seed data.
- `SecurityAuthAndQrIntegrationTest.java`: Tests Guest endpoint, User OTP registration, rate limiting, Admin/Super Admin RBAC boundaries (`403` vs `200`), QR resolution (`/api/v1/qr/resolve`), and share lifecycle (`/api/v1/share`).
- Executed automatically in GitHub Actions (`.github/workflows/ci.yml`) via Maven (`mvn -B test` with Java 21), because JDK/Maven is not preinstalled on the local Windows workstation.

## 4. Headless Chromium Verification
- `scratch/verify-phase2-cdp.mjs` verifies PWA assets (`/manifest.webmanifest`, `/icons/badya-icon-192.png`, `/icons/badya-icon-512.png`, `/sw.js`), Light/Dark theme switching, Accessibility toggles, Arabic RTL layout, QR Signage Preview modal, zero console/page/HTTP errors, and zero horizontal overflow across `360x800`, `390x844`, `430x932`, `768x1024`, `1366x768`, and `1920x1080`.
