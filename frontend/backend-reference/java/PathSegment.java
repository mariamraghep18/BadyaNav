public class PathSegment{
    private MapPoint from;
    private MapPoint to;
    private double distance;

    public PathSegment(MapPoint from, MapPoint to, double distance){
        if (distance < 0) {
            throw new IllegalArgumentException("Invalid distance");
        }
        this.from=from;
        this.to=to;
        this.distance=distance;
    }
    public MapPoint getFrom(){
        return from;
    }
    public MapPoint getTo(){
        return to;
    }
    public double getDistance(){
        return distance;
    }
}