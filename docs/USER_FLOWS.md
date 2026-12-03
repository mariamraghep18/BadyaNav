# User Flows

## 1. Primary Campus Navigation Journey
1. **Welcome (`/`):** Displays official Badya logo, Team PathFinders branding, *"Your Campus. Your Direction."*, and English/Arabic language selector.
2. **QR Checkpoint Scan (`/scan`):** Requests camera permission (`BarcodeDetector` / `jsQR`), supports all 6 checkpoint categories (`main-entrance`, `side-entrance`, `back-entrance`, `elevator`, `stairs`, `main-corridor`), handles `invalid`, `expired`, and `inactive` QR states, and retains the scanned checkpoint across authentication.
3. **University Login (`/login`):** Shows retained scanned checkpoint banner, validates university email or username + password (`>= 6` chars), allows non-admin profile choice (`student`, `faculty`, `staff`, `visitor`), stores zero plaintext passwords, and keeps session policy (`localStorage` vs `sessionStorage`).
4. **Home (`/home`):** Personalized greeting, current building/floor, explicit location source badge (`QR-Confirmed`, `Browser GPS`, `Manual / Provisional`), optional browser GPS check with indoor limitation disclosure, search entry, all 6 buildings, recent destinations, quick links, and language controls.
5. **Search (`/search`):** Bilingual filter across all 12 facility categories; clearly marks pending directories as unverified.
6. **Route Configuration (`/route-config`):** Starting point + destination, `Elevator` / `Stairs` / `Best Available` preference, route comparison + recommendation reasoning when graph data supports it, and presentation mode selection.
7. **Navigation (`/navigate`):** Switchable `Full Interactive Map` (`Indoor 2D Floor Map`, `Outdoor Leaflet Map`, `3D Prototype`), `Direction Arrow`, and `Step-by-Step` modes preserving the destination, plus floor transition badges, `Recalculate Route`, Voice Guidance (`EN`/`AR`), and consent-gated static `Share Route` snapshot links (`/share/:shareId`).
8. **Settings (`/settings`):** Language, voice toggle & language sync, default navigation mode, account role summary, device storage wipe, sign out.

## 2. Protected Admin Flow
- Regular users navigating to `/admin` hit `Administrative Access Restricted` (`RequireAdmin`).
- Unauthenticated access to `/admin` routes to the separate `/admin/login` portal requiring Admin email verification + prototype 2-step OTP check before opening the 9-module Admin Console.
