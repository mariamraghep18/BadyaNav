import java.util.List;

public class Route {
    private List<MapPoint> points;
    private double totalDistance;

    public Route(List<MapPoint> points, double totalDistance) {
        this.points = points;
        this.totalDistance = totalDistance;
    }

    public List<MapPoint> getPoints() {
        return points;
    }

    public double getTotalDistance() {
        return totalDistance;
    }
}