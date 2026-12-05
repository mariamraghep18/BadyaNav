# Frontend Architecture

## 1. Installed Stack (`package.json`)
- **UI & Type Safety:** React `^19.3.1`, TypeScript (`>=5.8.0 <6.1.0` strict), Vite `^8.4.0`, Tailwind CSS `^4.3.5` (`@tailwindcss/vite`)
- **Routing:** `react-router-dom` `^7.18.7` (`BrowserRouter`, lazy route chunks, `RequireAuth`, `RequireAdmin`)
- **Maps:** `leaflet` `^1.9.4` + OpenStreetMap tiles (outdoor), custom scalable SVG renderer (indoor), `three` `^0.187.0` + `@react-three/fiber` `^9.8.2` + `@react-three/drei` `^10.7.9` (lazy conceptual 3D)
- **QR Scanning & Export:** `BarcodeDetector` + `jsqr` `^1.4.0` (scanning), `qrcode` `^1.5.4` (Admin PNG export)
- **Motion & Icons:** `framer-motion` `^14.14.0`, `lucide-react` `^1.85.0`
- **Testing & Lint:** `vitest` `^5.1.2`, `@testing-library/react` `^16.3.3`, `eslint` `^9.39.0`, `typescript-eslint` `^8.74.0`

## 2. Map Provider Architecture (`src/features/navigation/`)
Map technology is isolated behind [mapAdapter.ts](file:///c:/Users/Admin/OneDrive/Desktop/BadyaNav/src/features/navigation/mapAdapter.ts):
1. **Outdoor Map (`LeafletOutdoorMap.tsx`):** Leaflet + OpenStreetMap tiles with `© OpenStreetMap contributors` attribution. Plots verified building coordinates (when provided) and optional browser GPS estimate (`useDeviceGps`). Refuses to render fabricated pins while campus coordinates are `pending-survey`.
2. **Indoor 2D Map (`IndoorFloorMap2D.tsx`):** Floor-aware SVG diagram supporting building selection, `Ground`/`First`/`Second` floor tabs, uploaded floor-plan asset preview, and prototype graph overlay.
3. **Conceptual 3D (`CampusMap3D.tsx`):** Isolated in `campus-3d` chunk and loaded via `React.lazy` inside `WebGLErrorBoundary`.

## 3. Code Separation & Mock Boundary
- `backend-reference/java/` holds the untouched authoritative Java OOP files from `CampusGraph.zip`.
- `src/mocks/` is imported solely by `src/services/`.
- `src/api/httpClient.ts` provides a single typed `fetch` boundary configurable via `VITE_API_BASE_URL` (empty in static Vercel deployment so zero `localhost` calls occur).
