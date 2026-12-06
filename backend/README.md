# BADYNAV API V1 — local prototype

This is a separate Spring Boot 3.5 project using Java 21, adapted from the tested CDS Graph V1 project. The original routing classes have only been moved into a named package. Do not overwrite your existing BADYNAV website or CDS_Graph_V1 project.

## Windows setup

1. Extract BADYNAV_API_V1.zip and open the BADYNAV_API_V1 folder containing pom.xml in VS Code.
2. Install Apache Maven 3.9+ if not available. Try `winget install --id Apache.Maven -e --source winget`; if not found, use https://maven.apache.org/install.html. Restart VS Code, then check `mvn -version` and `javac -version`.
3. From the folder containing pom.xml, run `mvn test` (downloads dependencies on the first run).
4. Run `mvn spring-boot:run`. Keep this terminal open. The server listens on 127.0.0.1:8080 only.
5. In a browser on the same PC, open http://localhost:8080/api/v1/health and http://localhost:8080/api/v1/search?q=CS127 .
6. Test routing in the browser: http://localhost:8080/api/v1/routes/calculate?start=CDS-F0-LOBBY&end=CS127&preference=BEST_AVAILABLE . Expected estimated distance: 27.7 m (floating-point output may show extra decimal digits), selected door CDS-F1-CS127-DOOR-2.
7. Stop the API with Ctrl+C. Keep the data and floor-plans folders beside pom.xml. Restart the server after changes to the dataset. If port 8080 is busy, change server.port in src/main/resources/application.properties and use the matching URL.

## API endpoints (local, read-only)

- GET /api/v1/health
- GET /api/v1/campus/buildings
- GET /api/v1/campus/buildings/computing-data-science/floors
- GET /api/v1/campus/pois
- GET /api/v1/routing/graph
- GET /api/v1/search?q=CS127
- GET /api/v1/floor-plans/first (also ground and second)
- GET /api/v1/routes/calculate?start=CDS-F0-LOBBY&end=CS127&preference=ELEVATOR
- POST /api/v1/routes/calculate (the existing website's proposed route contract)

PowerShell POST test (in a second terminal while server is running):

```powershell
$body = @{ startPointId = 'CDS-F0-LOBBY'; destinationPointId = 'CS127'; preferences = @{ transport = 'WALKING'; verticalTransition = 'BEST_AVAILABLE' } } | ConvertTo-Json
Invoke-RestMethod -Method Post -Uri 'http://localhost:8080/api/v1/routes/calculate' -ContentType 'application/json' -Body $body | ConvertTo-Json -Depth 12
```

`destinationPointId` accepts a graph node ID, a POI ID, or an unambiguous destination name. Use a POI ID or room name to let the algorithm compare all entrances. `startPointId` must be a graph node ID. The `preferences.verticalTransition` supports BEST_AVAILABLE, ELEVATOR and STAIRS. Invalid IDs/preferences yield HTTP 400; a disconnected valid route returns `primaryRoute: null` with options and reasons. The response contains the website's proposed comparison fields, ordered point IDs, per-segment directions, and estimated prototype distances. Durations are deliberately null; no travel time was measured. Arabic directions are basic and retain existing English location labels.

## Website integration

The paired React frontend in `../frontend` is configured with `VITE_API_BASE_URL=http://localhost:8080/api/v1`. Its adapter normalizes the API's building/POI/graph data, calls `GET /search`, loads floor-plan images, and sends route calculations to `POST /routes/calculate`. Route calculation in the active navigation flow is performed by the Java backend; the old TypeScript prototype algorithm is not used by that flow. CORS allows local Vite origins at localhost:5173 and 127.0.0.1:5173. Do not deploy a public website pointed at localhost.

## Data and limitations

The supplied JSON graph and its matching TSV files were copied unchanged. Java routing loads TSV, while the graph/buildings/POIs endpoints expose the JSON snapshot. Keep both synchronized with the original CDS_Graph_V1/sync_java_data.py script after edits. The graph is a provisional simulation, published=false, with estimated distances and unverified accessibility. No real authentication, database, QR management, GPS matching, or public hosting is implemented. Do not use this prototype as verified physical guidance.

## Test status

Executed with Java 21 in the preparation environment: all original 4,427 assertions passed; the new API service smoke tests passed (CS127 two doors, correct result, elevator/stairs preferences, segment IDs and invalid inputs). The environment had no Maven installation or access to Maven Central, so the Spring Boot application and included HTTP controller tests could not be executed here. Run `mvn test` on your PC to validate the actual HTTP layer.
