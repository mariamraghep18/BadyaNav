# Data Model

## 1. Normalized Campus Entities (`src/types/campus.ts`)
- **`Building`:** `id`, `code`, `name: LocalizedText`, `shortName`, `description`, `isStartingPoint`, `isActive`, `status`, `accentTone`, `floors: FloorSummary[]`, `entrances: BuildingEntranceMeta[]`, `coordinates: { latitude: number | null; longitude: number | null; status: 'pending-survey' | 'verified' }`, `photoUrl: string | null`, `photoStatus: 'pending-supply' | 'provided'`, and UI-only `schematicPosition`.
- **`FloorSummary`:** `id`, `buildingId`, `levelCode ('ground' | 'first' | 'second')`, `orderIndex`, `name`, `floorPlanStatus`, `floorPlanImageUrl?: string | null`, `isAccessible`.
- **`PointOfInterest`:** `id`, `buildingId`, `floorId`, `category: PoiCategory` (12 types), `name`, `description?`, `photoUrl?`, `availability`, `isVerifiedRoomData`, `linkedMapPointId`, `keywords`.

## 2. Java OOP 1:1 & Extended Graph Models (`src/types/javaGraph.ts`)
- **Authoritative Java 1:1 Parity:**
  - `JavaMapPoint` (`id`, `latitude`, `longitude`)
  - `JavaPathSegment` (`from`, `to`, `distance`)
  - `JavaRoute` (`points`, `totalDistance`)
  - `JavaCampusGraphData` (`points`, `edges`)
- **Proposed Spring Boot Extension Layer:** `CampusMapNodeDto`, `CampusPathEdgeDto`, `RouteStepDto` (with `floorTransition`), `RouteDto` (with `javaCompatibleRoute?`), `RouteComparisonResult`, and `GraphValidationReport`.

## 3. QR, GPS, Share & Admin Models
- **`QrCheckpoint`:** Supports 6 checkpoint categories plus `isActive` and `expiresAt` (never stores auth secrets).
- **`DeviceGpsPosition` & `LocationSourceKind`:** Tracks `'qr' | 'gps' | 'manual'` explicitly.
- **`LiveLocationShareSession`:** Static snapshot containing destination, checkpoint, consent timestamp, and 30-minute expiry (`static-route-snapshot-awaiting-backend`).
- **`AdminWorkspaceState`:** Manages buildings, floors, POIs, edges, checkpoints, `graphPublished`, `mapDataVersion`, users, and `AuditLogEntry[]`.
