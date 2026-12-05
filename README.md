# BADYNAV — Campus Navigation

This workspace contains the React frontend and the Java Spring Boot backend in one project. The campus search, building/floor data, graph snapshot, floor-plan images and route calculations are connected to the supplied Spring Boot REST API. The UI design has been preserved.

## Requirements

- Java JDK 21
- Apache Maven 3.9+
- Node.js 22.22.2 or newer (the locked frontend dependencies require a recent Node 22 release)
- npm 10+

## Run on Windows

1. Extract the ZIP.
2. Open the extracted `badyanav.final` folder in VS Code.
3. Run `START_BADYNAV.bat`, or start the two services separately as shown below.
4. Keep both terminal windows open.
5. Open `http://localhost:5173`.

### Backend

```powershell
cd backend
mvn spring-boot:run
```

API base: `http://localhost:8080/api/v1`

Check health: `http://localhost:8080/api/v1/health`

### Frontend

```powershell
cd frontend
npm ci
npm run dev
```

The frontend `.env` is already configured with:

```env
VITE_API_BASE_URL=http://localhost:8080/api/v1
```

If you change the backend port, update `frontend/.env` and restart Vite.

## Connected user flows

- Home page loads active campus buildings from the API.
- Search queries use `GET /search` and the API POI directory.
- Route setup loads POIs, the navigation graph and available start points from the API.
- Route calculation sends `POST /routes/calculate`; Java/Spring Boot runs the existing Java routing implementation and returns the selected route, distance, steps, elevator/stairs alternatives and graph status.
- Navigation uses the returned Java route steps and the backend graph; it does not calculate a route with the frontend TypeScript Dijkstra implementation.
- Floor plans are loaded from `GET /floor-plans/{floor}`.

## Important limitations (do not present these as completed features)

- The current API dataset is for the Computing and Data Science building only. Other building names in the old frontend prototype are not treated as supported navigation destinations.
- The graph is marked `prototype-simulation` and `published=false`. Some door positions and distances are approximate and not physically surveyed. Route estimates must be checked inside the university before real-world use.
- The API does not implement real GPS/indoor positioning, authentication, QR checkpoint management, user accounts, admin CRUD, live location sharing, or a database. Existing UI for those areas remains prototype/demo functionality. A QR scan currently does not provide a verified Java graph start point; choose a known graph point manually in Route Setup.
- Browser GPS cannot reliably identify a room or floor indoors.
- The API returns null estimated travel durations because no walking-time measurements are available.
- Arabic POI names currently fall back to the English source label when no Arabic translation exists.

## Main API endpoints

- `GET /health`
- `GET /campus/buildings`
- `GET /campus/buildings/{id}/floors`
- `GET /campus/pois`
- `GET /routing/graph`
- `GET /search?q=...`
- `GET /floor-plans/{ground|first|second}`
- `POST /routes/calculate`

Example route request:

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

See `backend/README.md` for endpoint details and API examples. See `PROJECT_PROGRESS.md` for verification status.
