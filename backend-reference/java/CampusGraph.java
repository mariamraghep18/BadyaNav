import java.util.HashMap;
import java.util.Map;
import java.util.List;
import java.util.ArrayList;


public class CampusGraph {

    private Map<String, MapPoint> points;
    private Map<String, List<PathSegment>> edges;

    public CampusGraph() {
        points = new HashMap<>();
        edges = new HashMap<>();
    }
    public void addPoint(MapPoint point) {
    points.put(point.getId(), point);
    edges.putIfAbsent(point.getId(), new ArrayList<>());
    }
    public void addSegment(PathSegment segment) {
    String from = segment.getFrom().getId();
    String to = segment.getTo().getId();

    if (!points.containsKey(from) || !points.containsKey(to)) {
        throw new IllegalArgumentException("Point not found");
    }

    edges.get(from).add(segment);

    PathSegment reverse = new PathSegment(
        segment.getTo(),
        segment.getFrom(),
        segment.getDistance()
    );

    edges.get(to).add(reverse);
}
public MapPoint getPoint(String id) {
    return points.get(id);
}

public List<PathSegment> getNeighbors(String id) {
    return edges.getOrDefault(id, new ArrayList<>());
}

public Map<String, MapPoint> getPoints() {
    return points;
}
}
