# BADYNAV — Project Overview

## 1. Identity
- **Project:** BADYNAV
- **Full Name:** Badya University Smart Navigation System
- **University:** Badya University, Egypt
- **Team:** PathFinders
- **Tagline:** Your Campus. Your Direction.

## 2. Purpose & Scope
BADYNAV is a mobile-first smart indoor and outdoor navigation web application supporting students, faculty members, university staff, and visitors across Badya University's six buildings and three floor levels (`Ground Floor`, `First Floor`, `Second Floor`):
1. **Admission Building (`ADM`)** — primary campus arrival starting point.
2. **School of Computing and Data Science (`CDS`)**
3. **Medicine and Physical Therapy Building (`MPT`)**
4. **Dentistry Building (`DEN`)**
5. **Business Administration and Fine Arts Building (`BFA`)**
6. **Engineering Building (`ENG`)**

## 3. Implementation Status Matrix

| Capability | Status | Notes |
| --- | --- | --- |
| Bilingual UI (`en` LTR / `ar` RTL) | **Implemented** | Complete dictionaries, RTL layout direction, Arabic font styling |
| Verbatim Badya Logo & White Minimalist Theme | **Implemented** | Copper `#CC783E`, Gold `#D6BD99`, Brown `#3B2516`, Red `#B84A42`, White `#FFFFFF` |
| QR Scanning (Camera + Fallback + States) | **Implemented (Engine) / Mocked (Tokens)** | Supports 6 checkpoint types + invalid, expired, and inactive states |
| Browser GPS & Location Source Honesty | **Implemented** | Distinguishes `qr`, `gps`, and `manual` with indoor GPS limitation warning |
| Authentication & Separate Admin Portal | **Mocked** | Zero plaintext passwords; `/admin/login` OTP flow separated from `/login` |
| Outdoor Map (`Leaflet` + OpenStreetMap) | **Implemented (Adapter) / Pending Coords** | OSM tiles + live user GPS; displays honest notice until building lat/lng arrive |
| Indoor Floor-Aware 2D Map (`SVG`) | **Implemented (Schematic)** | Building & floor switching + floor-plan image preview support |
| Conceptual 3D Massing (`Three.js` / R3F) | **Implemented (Lazy-Loaded Prototype)** | Optional chunk with `WebGLErrorBoundary` and prototype disclaimer |
| Java OOP Reference & TS Mirror Parity | **Implemented (Reference + Mirror)** | Original 8 `.java` files preserved in `backend-reference/java/` + verified TS mirror |
| Admin Dashboard (9 Modules) | **Implemented (Prototype Store)** | Overview, Buildings, Floors, POIs, Routes (validation gate), QR (PNG export), Monitoring, Users, Audit |
| Vercel Production SPA Config | **Implemented** | `vercel.json` SPA rewrite + env separation (`VITE_API_BASE_URL`) |
| Spring Boot Backend & Real Campus Datasets | **Planned / Pending** | Separate backend integration and campus survey datasets required |
