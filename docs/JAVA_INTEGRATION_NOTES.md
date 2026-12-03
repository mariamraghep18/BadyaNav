# Java OOP & Spring Boot Integration Notes

## 1. Authoritative Java Reference (`backend-reference/java/`)
Extracted verbatim and untouched from `CampusGraph.zip`:
- `MapPoint.java`: `id: String`, `latitude: double`, `longitude: double`
- `PathSegment.java`: `from: MapPoint`, `to: MapPoint`, `distance: double` (throws `IllegalArgumentException` if `distance < 0`)
- `CampusGraph.java`: `points: Map<String, MapPoint>`, `edges: Map<String, List<PathSegment>>`; `addSegment(PathSegment)` automatically inserts an undirected reverse `PathSegment(to, from, distance)`
- `Route.java`: `points: List<MapPoint>`, `totalDistance: double`
- `RouteStrategy.java`: `Route findRoute(CampusGraph graph, String start, String end)`
- `DijkstraStrategy.java`: Implements `RouteStrategy` via `PriorityQueue`
- `RoutePlanner.java`: Delegates `calculateRoute(CampusGraph, String, String)` to `RouteStrategy`
- `Main.java`: Reference sample (`A -> B: 100`, `A -> C: 40`, `B -> D: 80`, `C -> D: 60` => `A -> C -> D`, `100.0 meters`)

## 2. Architectural Separation & Parity
- React **does not** import or execute `.java` files in the browser.
- Production architecture: **React Frontend → Spring Boot REST API → Java OOP Routing Engine**.
- [javaGraphMirror.ts](file:///c:/Users/Admin/OneDrive/Desktop/BadyaNav/src/services/javaGraphMirror.ts) implements a pure TypeScript parity mirror (`JavaCampusGraphMirror`, `dijkstraFindRouteJavaMirror`) verified against `Main.java` in [javaParity.test.ts](file:///c:/Users/Admin/OneDrive/Desktop/BadyaNav/src/test/javaParity.test.ts).

## 3. Documented Extensions Needed in Future Spring Boot Backend
Because baseline `MapPoint.java` only stores `(id, latitude, longitude)` and `PathSegment.java` only stores `(from, to, distance)`, the Spring Boot backend should compose/extend them (e.g., via `CampusNodeMetadata` / `SegmentTransitionMetadata` entities) to add:
1. `buildingId` and `floorId` (`ground`, `first`, `second`)
2. `segmentType` (`corridor`, `outdoor_walkway`, `elevator`, `stairs`, `ramp`) and `accessible` flag
3. `isAvailable` temporary path closure flag
4. Bilingual turn instructions & linked `qrCheckpointId`
