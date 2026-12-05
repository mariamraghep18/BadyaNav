# BADYNAV — Integration & Verification Report

## What this package contains

- The original React + TypeScript + Vite frontend, with its existing visual design and page structure preserved.
- The Java 21 / Spring Boot backend and the original Java OOP + Dijkstra routing implementation.
- A single project folder with Windows startup scripts and API configuration.

## Implemented frontend-to-backend flow

1. The Home page requests campus/building data from `GET /api/v1/campus/buildings`.
2. The Search page requests matching destinations from `GET /api/v1/search?q=...` (the API search returns destination records, not a route).
3. Route Setup loads the API's buildings, POIs and navigation graph, then offers available graph nodes as manual starting points.
4. When a destination, start point or vertical preference changes, the frontend calls `POST /api/v1/routes/calculate`.
5. Spring Boot calls the existing Java route planner/Dijkstra implementation and returns the selected route plus elevator/stairs alternatives.
6. The frontend adapts the API response into its navigation types and stores the returned Java route steps as the active route.
7. Navigation displays the returned route/instructions and loads floor-plan images from `GET /api/v1/floor-plans/{floor}`.

The route calculation used by the active navigation flow is the backend service (`springBootService.calculateRoute` through `routingService.calculateRouteFromBackend`), not the frontend TypeScript Dijkstra demo.

## API endpoints

- `GET /api/v1/health`
- `GET /api/v1/campus/buildings`
- `GET /api/v1/campus/buildings/{id}/floors`
- `GET /api/v1/campus/pois`
- `GET /api/v1/routing/graph`
- `GET /api/v1/search?q=CS127`
- `GET /api/v1/floor-plans/{ground|first|second}`
- `POST /api/v1/routes/calculate`

Example request:

```json
{
  "startPointId": "CDS-F0-LOBBY",
  "destinationPointId": "CS127",
  "preferences": {
    "transport": "WALKING",
    "verticalTransition": "BEST_AVAILABLE"
  }
}
```

## Deliberate scope boundaries

- The supplied graph covers the Computing and Data Science building only. Other buildings visible in the older prototype UI are not backed by this API dataset.
- The starting point is selected manually from actual graph node IDs. The old sample QR checkpoints have prototype IDs and are not automatically mapped to verified API nodes.
- There is no automatic indoor positioning system. A real deployment would need surveyed checkpoint mapping and/or indoor positioning technology.
- Login/sign-up and admin screens remain demo/mock authentication because the supplied backend has no account/authentication endpoints or database.
- The graph reports `prototype-simulation` and `published=false`. Door locations, path geometry, distances and accessibility have not been physically verified. Treat the result as a working software prototype, not a certified live campus navigation service.
- Travel duration is unavailable because measured walking-time data is not supplied.
- Arabic destination translations are not supplied by the API, so English labels may appear where no translation exists.

## Local verification status

Previously completed checks recorded with the supplied project:

- Standalone Java routing tests: PASS (4,427 assertions).
- Java API service smoke test: PASS; sample CS127 route approximately 27.7 m, ending at `CDS-F1-CS127-DOOR-2`.

Not verified in this packaging environment:

- Full `npm run build` / frontend typecheck. `npm ci` timed out here; the available Node runtime was 22.16.0 while the lockfile's newer dependencies request Node 22.22.2+.
- Full Maven Spring Boot build/live HTTP integration test. Maven is not installed in this packaging environment.
- Browser end-to-end route rendering against the user's local servers. The user previously confirmed their local backend health endpoint and Vite server were running, but that is not a substitute for verifying the complete browser flow after this package is installed.

## Run on Windows

1. Install JDK 21, Maven 3.9+, Node.js 22.22.2+ and npm 10+.
2. Extract the ZIP.
3. Run `START_BADYNAV.bat`, or start backend and frontend separately as described in `README.md`.
4. Open `http://localhost:5173` and test search `CS127`, choose a valid starting point, select a vertical preference, and start navigation.
5. Confirm `http://localhost:8080/api/v1/health` reports `status: UP`.
