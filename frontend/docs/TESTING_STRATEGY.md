# Testing Strategy

## 1. Automated Verification Commands
- `npm run typecheck` (`tsc -b --noEmit`)
- `npm run lint` (`eslint .` with `recommendedTypeChecked` and `no-explicit-any: error`)
- `npm test` (`vitest run` in `jsdom`)
- `npm run build` (`tsc -b && vite build`)

## 2. Test Suites (`src/test/`)
1. **[validation.test.ts](file:///c:/Users/Admin/OneDrive/Desktop/BadyaNav/src/test/validation.test.ts):** Email/username & password form validation.
2. **[javaParity.test.ts](file:///c:/Users/Admin/OneDrive/Desktop/BadyaNav/src/test/javaParity.test.ts):** Verifies `JavaCampusGraphMirror` & `dijkstraFindRouteJavaMirror` parity against `Main.java` (`A -> C -> D = 100 meters`), undirected `addSegment()`, negative distance rejection, unreachable `null` return, and `POST /api/v1/routes/calculate` request mapping.
3. **[services.test.ts](file:///c:/Users/Admin/OneDrive/Desktop/BadyaNav/src/test/services.test.ts):** Verifies QR invalid/expired/inactive/valid states across 6 checkpoint categories, honest non-fabricated routing defaults, Prototype Dijkstra comparison explanation, consent-gated sharing, zero plaintext passwords, and Admin CRUD + disconnected graph publication blocker.
4. **[appFlow.test.tsx](file:///c:/Users/Admin/OneDrive/Desktop/BadyaNav/src/test/appFlow.test.tsx):** Verifies EN/AR RTL switching, QR retention across login, all 6 official building names, non-admin `/admin` restriction, protected `/admin/login` 2-step OTP flow & 9 Admin modules, Leaflet pending-coordinates fallback, and mode switching preserving destination.
