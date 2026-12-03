# Product Requirements (PRD) — Final Phase Status

## 1. Campus Structure (6 Buildings × 3 Floors)
All six buildings (`Admission Building`, `School of Computing and Data Science`, `Medicine and Physical Therapy Building`, `Dentistry Building`, `Business Administration and Fine Arts Building`, `Engineering Building`) are modeled with normalized entries (`Ground`, `First`, `Second` floors, entrances, coordinates, photo status) in `src/config/buildings.ts`.

## 2. User Journey Verification
- **Welcome (`/`):** Official logo, Team PathFinders identity, *"Your Campus. Your Direction."*, EN/AR selector.
- **QR Scan (`/scan`):** Camera permission + decoder (`BarcodeDetector` / `jsQR`), 6 checkpoint types (`main-entrance`, `side-entrance`, `back-entrance`, `elevator`, `stairs`, `main-corridor`), invalid/expired/inactive handling, post-login retention.
- **Auth (`/login`, `/admin/login`):** Email/username + password, remember-session, zero plaintext passwords, non-admin self-selection only, separated `/admin/login` OTP gate.
- **Home (`/home`):** Greeting, current building/floor, location source indicator (`qr` / `gps` / `manual`), browser GPS button with indoor limitation disclaimer, 6 buildings, recents, quick access.
- **Search (`/search`):** All 12 facility categories in EN/AR; unverified rooms never presented as verified.
- **Route Config (`/route-config`):** Elevator / Stairs / Best Available, explanation when prototype graph data exists, 3 presentation modes.
- **Navigation (`/navigate`):** Switchable `Full Interactive Map` (`Indoor 2D Floor Map`, `Outdoor Leaflet Map`, lazy `3D Prototype`), `Direction Arrow`, `Step-by-Step`, floor transitions, recalculation, EN/AR voice guidance, consent-gated static share snapshots.
- **Settings (`/settings`):** Language, voice toggle & sync, default mode, role info, device storage wipe, sign out.
- **Admin Dashboard (`/admin`):** 9 modules (`Overview`, `Buildings`, `Floors`, `POIs`, `Routes`, `QR Codes`, `Monitoring`, `Users`, `Audit Logs`) with CRUD, graph validation, QR PNG download, and RBAC guard.
