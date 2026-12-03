# Pending Requirements & Missing Campus Data

## 1. Missing Campus Spatial & Visual Assets
- **Official Building Coordinates:** Exact WGS84 latitude/longitude bounding boxes and main-door pins for all 6 buildings (`coordinatesStatus: 'pending-survey'`).
- **Official Campus Map & Indoor Floor Plans:** Architectural CAD / scaled SVG floor plans for Ground, First, and Second floors of every building (`floorPlanStatus: 'pending-supply'`).
- **Room & Facility Directories:** Confirmed room numbers, lecture halls, teaching labs, Dean's/Vice Dean's offices, bathrooms, cafeterias, prayer areas, libraries, and receptions (`isVerifiedRoomData: false`).
- **Vertical & Corridor Graph:** Exact coordinates and measured walking distances for elevators, staircases, ramps, and corridors.
- **Real Campus Photography:** Verified exterior building photos and indoor landmark photos (`photoStatus: 'pending-supply'`).
- **Original Badya SVG Logo:** High-resolution vector SVG replacement if available (current PNG `1024x292` is rendered verbatim without distortion).

## 2. Pending Backend & University IT Integrations
- **Java Spring Boot API:** Implement endpoints documented in `docs/API_INTEGRATION_CONTRACT.md` over `backend-reference/java/`.
- **University IT / SSO Auth:** Finalize university identity contract, RBAC role claims, and SMTP Email OTP delivery.
- **Cross-Device Live Share:** WebSocket/SSE or server-backed polling for `/api/v1/share/sessions/{shareId}`.
