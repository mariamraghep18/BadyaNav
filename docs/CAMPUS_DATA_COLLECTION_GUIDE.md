# Campus Data Collection Guide (For Badya Team & University Facilities)

To transition BADYNAV from prototype mock data to live production navigation, supply the following structured datasets:

## 1. Building Geographic Coordinates (CSV / JSON)
For each of the 6 buildings (`admission`, `computing-data-science`, `medicine-physical-therapy`, `dentistry`, `business-fine-arts`, `engineering`):
- Primary entrance `latitude` and `longitude` (WGS84 decimal degrees)
- Side and back entrance GPS coordinates (if applicable)
- Verified building photograph (`.webp` / `.jpg`, landscape orientation)

## 2. Indoor Floor Plans (SVG Recommended)
For each building's **Ground**, **First**, and **Second** floors (18 total floor plans):
- Clean floor-plan SVG (or high-DPI PNG) exported with consistent scale and orientation
- Marked locations of elevators, staircases, restrooms, prayer areas, reception desks, lecture rooms, and labs

## 3. Routing Graph Nodes & Edges (Aligned to `CampusGraph.java`)
- Node ID (`String id`), `latitude`, `longitude`, plus Spring Boot extension metadata (`buildingId`, `floorId`, `nodeKind`, `accessible`)
- Measured walking distances in meters between connected corridor nodes, stair landings, and elevator shafts (`distance >= 0`)

## 4. Physical QR Checkpoint Placement Sheet
- Physical wall/door placement ID for each QR poster (`main-entrance`, `side-entrance`, `back-entrance`, `elevator`, `stairs`, `main-corridor`)
- Non-sensitive `qrToken` string generated via Admin Console → **QR Codes** → **Download Printable PNG**
- Linked `MapPoint` node ID in the campus graph
