package com.badynav.routing;
import java.util.*;

public class Floor {
    private final int level;
    private final List<Destination> destinations = new ArrayList<>();
    public Floor(int level) { this.level = level; }
    public int getLevel() { return level; }
    public void addDestination(Destination destination) { destinations.add(destination); }
    public List<Destination> getDestinations() { return Collections.unmodifiableList(destinations); }
}
