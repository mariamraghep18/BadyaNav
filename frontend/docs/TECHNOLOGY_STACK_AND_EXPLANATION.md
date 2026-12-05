# Technology Stack & Engineering Explanation — BADYNAV

## 1. Understanding the Difference: Languages vs. Frameworks vs. Libraries vs. Tools

Before reviewing BADYNAV's exact technology inventory, here is the practical distinction between each layer:

- **Programming & Markup Languages:** The foundational syntax and grammar used to write instructions or structure content (`HTML`, `CSS`, `JavaScript`, `TypeScript`, `Java`, `JSON`).
- **Frameworks:** Opinionated structures that define how an application is organized, rendered, or served (`React` for UI component lifecycles, `Tailwind CSS` for utility styling architecture, `Spring Boot` [planned] for backend REST controllers and dependency injection).
- **Libraries:** Focused, reusable packages called by your code for specific capabilities without controlling the whole app (`Leaflet` for maps, `jsQR` for decoding QR frames, `qrcode` for generating QR PNGs, `Framer Motion` for transitions, `Lucide React` for icons, `Three.js` / `@react-three/fiber` / `@react-three/drei` for 3D scenes, `React Router` for URL routing).
- **Build, Testing & Deployment Tools:** Tools that compile, lint, test, audit, or host code during development and CI/CD rather than running inside the end user's UI (`Vite`, `TypeScript Compiler (tsc)`, `ESLint`, `Vitest`, `Testing Library`, `Vercel`, `Git/GitHub`).

---

## 2. Verified Frontend Technologies

### HTML5
1. **Category:** Markup Language
2. **Where Used:** Document shell and semantic accessibility structure
3. **Why Selected:** Standard browser entry point providing responsive viewport settings, RTL/LTR root attributes (`lang`, `dir`), and font preconnections
4. **What It Does in BADYNAV:** Hosts `#root`, declares viewport-fit mobile meta tags, theme color (`#3B2516`), and bilingual Google Fonts (`Plus Jakarta Sans`, `Cairo`)
5. **Files / Folders:** [index.html](file:///c:/Users/Admin/OneDrive/Desktop/BadyaNav/index.html)
6. **Status:** **Operational**

### CSS3
1. **Category:** Stylesheet Language
2. **Where Used:** Design system tokens, RTL font switching, reduced-motion media queries, Leaflet CSS
3. **Why Selected:** Zero-runtime-cost styling variables and accessible browser media rules
4. **What It Does in BADYNAV:** Defines official Badya brand palette (`#FFFFFF`, `#CC783E`, `#D6BD99`, `#3B2516`, `#B84A42`), subtle elevations, and `prefers-reduced-motion` safety
5. **Files / Folders:** `src/styles/tokens.css`, `src/styles/index.css`
6. **Status:** **Operational**

### JavaScript (ES2022) & TypeScript (`>=5.8.0 <6.1.0`)
1. **Category:** Programming Languages
2. **Where Used:** Entire frontend application, service contracts, routing mirror, and configuration
3. **Why Selected:** TypeScript adds strict compile-time type safety (`strict: true`, `noUncheckedIndexedAccess: true`) preventing runtime contract mismatches when integrating Spring Boot later
4. **What It Does in BADYNAV:** Powers all UI logic, validation, state management, QR decoding, Dijkstra prototype mirror, and API DTO definitions
5. **Files / Folders:** `src/**/*.ts`, `src/**/*.tsx`, `tsconfig*.json`, `vite.config.ts`, `vitest.config.ts`
6. **Status:** **Operational**

### React (`^19.3.1`) & React DOM (`^19.3.1`)
1. **Category:** UI Framework / Library
2. **Where Used:** All pages, layouts, context state, and reusable primitives
3. **Why Selected:** Component modularity, lazy code splitting (`React.lazy` + `Suspense`), and ecosystem stability
4. **What It Does in BADYNAV:** Renders the Welcome, QR Scan, Login, Admin Portal, Home, Search, Route Config, Navigation, Settings, Share, and 9 Admin Dashboard modules
5. **Files / Folders:** `src/main.tsx`, `src/App.tsx`, `src/pages/`, `src/components/`, `src/features/`, `src/layouts/`, `src/context/`
6. **Status:** **Operational**

### Vite (`^8.4.0`) + `@vitejs/plugin-react` (`^6.3.0`)
1. **Category:** Build Tool & Dev Server
2. **Where Used:** Local development, bundling, and explicit Rolldown chunk splitting (`react-vendor`, `leaflet-map`, `campus-3d`, `motion`, `router`) via `rolldownOptions.output.codeSplitting.groups`
3. **Why Selected:** Instant HMR and strict Rollup/Rolldown chunk isolation ensuring `react`/`react-dom` split into `react-vendor` while Three.js (`campus-3d`) never preloads or blocks initial mobile rendering
4. **What It Does in BADYNAV:** Compiles TSX/Tailwind into optimized static assets under `dist/`, verified via Chrome CDP (`loadedCampus3dOnBoot: false`, initial boot transfer `259 KB`)
5. **Files / Folders:** [vite.config.ts](file:///c:/Users/Admin/OneDrive/Desktop/BadyaNav/vite.config.ts), [package.json](file:///c:/Users/Admin/OneDrive/Desktop/BadyaNav/package.json)
6. **Status:** **Operational**

### Tailwind CSS (`^4.3.5`) + `@tailwindcss/vite`
1. **Category:** CSS Utility Framework
2. **Where Used:** All components, pages, and responsive layouts
3. **Why Selected:** Mobile-first breakpoints (`sm:`, `md:`, `lg:`) and RTL logical properties (`ps-*`, `pe-*`, `ms-*`, `me-*`, `rtl:rotate-180`)
4. **What It Does in BADYNAV:** Styles responsive grids, bottom mobile navigation, admin sidebars, cards, and modals without dead CSS
5. **Files / Folders:** `src/styles/index.css`, `src/**/*.tsx`
6. **Status:** **Operational**

### React Router (`react-router-dom ^7.18.7`)
1. **Category:** Routing Library
2. **Where Used:** Application navigation & route guards
3. **Why Selected:** Standard SPA routing with lazy page splitting and protected route wrappers
4. **What It Does in BADYNAV:** Manages `/`, `/scan`, `/login`, `/admin/login`, `/share/:shareId`, `/home`, `/search`, `/route-config`, `/navigate`, `/settings`, `/admin`, and guards (`RequireAuth`, `RequireAdmin`)
5. **Files / Folders:** [src/App.tsx](file:///c:/Users/Admin/OneDrive/Desktop/BadyaNav/src/App.tsx), [AuthGuards.tsx](file:///c:/Users/Admin/OneDrive/Desktop/BadyaNav/src/components/routing/AuthGuards.tsx), `src/layouts/`
6. **Status:** **Operational**

### Leaflet (`^1.9.4`) & OpenStreetMap
1. **Category:** Mapping Library & Open Tile Provider
2. **Where Used:** Outdoor map tab inside Navigation
3. **Why Selected:** Lightweight, open-source, avoids Google Maps vendor lock-in, renders OSM tiles with proper attribution and live browser GPS markers
4. **What It Does in BADYNAV:** Displays browser GPS location when granted and verified building pins once campus coordinates are supplied (currently displays honest pending notice instead of fake campus pins)
5. **Files / Folders:** [LeafletOutdoorMap.tsx](file:///c:/Users/Admin/OneDrive/Desktop/BadyaNav/src/features/navigation/LeafletOutdoorMap.tsx), [mapAdapter.ts](file:///c:/Users/Admin/OneDrive/Desktop/BadyaNav/src/features/navigation/mapAdapter.ts)
6. **Status:** **Operational (Outdoor Tile Viewer & GPS) / Pending Official Building Coordinates**

### Three.js (`^0.187.0`), React Three Fiber (`^9.8.2`), Drei (`^10.7.9`)
1. **Category:** 3D Graphics Libraries
2. **Where Used:** Optional conceptual 3D Campus Massing tab inside Navigation
3. **Why Selected:** Declarative React 3D rendering isolated in a separate lazy-loaded chunk (`campus-3d`)
4. **What It Does in BADYNAV:** Renders a conceptual 3-story architectural massing overview behind `WebGLErrorBoundary` without delaying 2D navigation
5. **Files / Folders:** [CampusMap3D.tsx](file:///c:/Users/Admin/OneDrive/Desktop/BadyaNav/src/features/navigation/CampusMap3D.tsx), [WebGLErrorBoundary.tsx](file:///c:/Users/Admin/OneDrive/Desktop/BadyaNav/src/features/navigation/WebGLErrorBoundary.tsx)
6. **Status:** **Operational (Conceptual Prototype Only)**

### Framer Motion (`^14.14.0`)
1. **Category:** Animation Library
2. **Where Used:** Welcome screen entrance transition
3. **Why Selected:** Smooth lightweight transitions respecting OS `prefers-reduced-motion`
4. **What It Does in BADYNAV:** Animates initial Welcome card entry while honoring `useReducedMotionPref()`
5. **Files / Folders:** [WelcomePage.tsx](file:///c:/Users/Admin/OneDrive/Desktop/BadyaNav/src/pages/WelcomePage.tsx), [useReducedMotionPref.ts](file:///c:/Users/Admin/OneDrive/Desktop/BadyaNav/src/hooks/useReducedMotionPref.ts)
6. **Status:** **Operational**

### Lucide React (`^1.85.0`)
1. **Category:** Icon Library
2. **Where Used:** Navigation tabs, Admin sidebar, buttons, badges, directional arrows, QR & GPS indicators
3. **Why Selected:** Clean, tree-shakable stroke icons matching BADYNAV's minimalist aesthetic
4. **What It Does in BADYNAV:** Provides crisp vector iconography across all screens
5. **Files / Folders:** `src/components/`, `src/features/`, `src/layouts/`, `src/pages/`
6. **Status:** **Operational**

### jsQR (`^1.4.0`) & Browser `BarcodeDetector` + `qrcode` (`^1.5.4`)
1. **Category:** QR Scanning & QR Generation Libraries
2. **Where Used:** Campus QR checkpoint scanner & Admin QR Code Management
3. **Why Selected:** `BarcodeDetector` offers native Android Chrome hardware acceleration with `jsQR` universal canvas fallback; `qrcode` creates offline PNG downloads in Admin
4. **What It Does in BADYNAV:** Decodes campus QR checkpoints via `getUserMedia` and exports printable non-sensitive QR checkpoint PNGs
5. **Files / Folders:** [QrCameraScanner.tsx](file:///c:/Users/Admin/OneDrive/Desktop/BadyaNav/src/features/qr/QrCameraScanner.tsx), [QrModule.tsx](file:///c:/Users/Admin/OneDrive/Desktop/BadyaNav/src/features/admin/QrModule.tsx)
6. **Status:** **Operational (Scanner & Generator) / Demo Checkpoint Tokens**

### Browser Web APIs (`Geolocation`, `Web Speech API`, `Web Storage`)
1. **Category:** Browser Platform APIs
2. **Where Used:** Outdoor GPS estimation, Arabic/English voice guidance, session/mock workspace persistence
3. **Why Selected:** Zero external SDK cost and works natively on mobile Chrome/Safari over HTTPS
4. **What It Does in BADYNAV:** Powers `useDeviceGps`, `speechService` (`window.speechSynthesis`), and `storage.ts`
5. **Files / Folders:** [useDeviceGps.ts](file:///c:/Users/Admin/OneDrive/Desktop/BadyaNav/src/hooks/useDeviceGps.ts), [speechService.ts](file:///c:/Users/Admin/OneDrive/Desktop/BadyaNav/src/services/speechService.ts), [storage.ts](file:///c:/Users/Admin/OneDrive/Desktop/BadyaNav/src/utils/storage.ts)
6. **Status:** **Operational (with graceful fallbacks when unsupported or denied)**

---

## 3. Backend, Algorithms & Integration Technologies

### Java & Object-Oriented Programming (Reference Source)
1. **Category:** Programming Language & Software Paradigm
2. **Where Used:** Authoritative campus routing engine design
3. **Why Selected:** Provided as the team's OOP graph & shortest-path foundation (`CampusGraph`, `MapPoint`, `PathSegment`, `Route`, `RouteStrategy`, `DijkstraStrategy`, `RoutePlanner`, `Main`)
4. **What It Does in BADYNAV:** Serves as the exact backend routing reference; mirrored in TypeScript ([javaGraphMirror.ts](file:///c:/Users/Admin/OneDrive/Desktop/BadyaNav/src/services/javaGraphMirror.ts)) for browser prototype parity only
5. **Files / Folders:** `backend-reference/java/*.java`
6. **Status:** **Reference Source Preserved (Not Executed Directly in Browser; Awaits Spring Boot Host)**

### Dijkstra's Shortest-Path Algorithm
1. **Category:** Graph Routing Algorithm
2. **Where Used:** `DijkstraStrategy.java` (authoritative reference) & TypeScript prototype mirror
3. **Why Selected:** Guarantees optimal shortest weighted paths across campus nodes (`distance >= 0`)
4. **What It Does in BADYNAV:** Computes shortest campus path and compares Elevator vs. Stairs distances when prototype graph mode is enabled
5. **Files / Folders:** `backend-reference/java/DijkstraStrategy.java`, `src/services/javaGraphMirror.ts`, `src/services/routingService.ts`
6. **Status:** **Operational as Labeled Frontend Prototype Simulation / Reference in Java**

### Java Spring Boot, REST API, JSON, HTTP/HTTPS & Database
1. **Category:** Backend Framework, API Protocol, Data Interchange & Persistence
2. **Where Used:** Frontend API client boundary (`httpClient.ts`, `endpoints.ts`) and integration contracts
3. **Why Selected:** Planned backend server to host Java OOP routing, Badya University IT SSO, Email OTP, and PostgreSQL/relational persistence
4. **What It Does in BADYNAV:** Defines future `POST /api/v1/routes/calculate` and `/auth`, `/campus`, `/admin`, `/share` JSON contracts over HTTPS (`VITE_API_BASE_URL`)
5. **Files / Folders:** `src/api/httpClient.ts`, `src/api/endpoints.ts`, `src/types/javaGraph.ts`, `docs/API_INTEGRATION_CONTRACT.md`
6. **Status:** **Planned / Not Yet Implemented (Backend Developed Separately)**

---

## 4. Quality Assurance, Tooling & Deployment

- **TypeScript Compiler (`tsc -b --noEmit`):** Strict static type verification (`tsconfig.app.json`, `tsconfig.node.json`). **Operational.**
- **ESLint (`^9.39.0`) + `typescript-eslint` (`^8.74.0`):** Enforces zero `any`, type-checked rules, React Hooks purity, and React Refresh boundaries (`eslint.config.js`). **Operational.**
- **Vitest (`^5.1.2`) + Testing Library (`@testing-library/react ^16.3.3`, `jsdom`):** Executes unit, Java/TS parity, component, RBAC, and flow integration tests (`src/test/`). **Operational.**
- **Vercel (`vercel.json` + Vercel CLI `61.0.0`):** Hosts the static SPA production build over HTTPS with SPA fallback rewrites (`/(.*) -> /index.html`). **Operational (`https://badynav.vercel.app`, deployment `dpl_ET3kSwt327zXKY1rCkukBPLSJhNc`).**
- **Git / GitHub:** Not initialized as a `.git` repository inside `C:\Users\Admin\OneDrive\Desktop\BadyaNav` yet (`.gitignore` is prepared). **Planned for Team Repository Push.**
- **Chrome DevTools Protocol Verification Runner (Scratch QA Only):** Custom zero-dependency Node.js 24 (`WebSocket` + `fetch`) browser test runner driving local `Google Chrome 158.0.8127.37` against live production (`https://badynav.vercel.app`) for flow, console/HTTP error, PerformanceObserver timing, and 6-viewport responsive verification without polluting `package.json`. (Automated `lighthouse` / `playwright-core` installation into scratch was blocked by TLS certificate trust `UNABLE_TO_VERIFY_LEAF_SIGNATURE` in this environment.)
