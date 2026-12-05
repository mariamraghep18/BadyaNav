package com.badynav.routing;
import java.util.*;

public class Building {
    private final String id, name;
    private final Map<Integer, Floor> floors = new LinkedHashMap<>();
    public Building(String id, String name) {
        this.id = id;
        this.name = name;
    }
    public String getId() { return id; }
    public String getName() { return name; }
    public void addFloor(Floor floor) { floors.put(floor.getLevel(), floor); }
    public Floor getFloor(int level) { return floors.get(level); }
    public Collection<Floor> getFloors() { return Collections.unmodifiableCollection(floors.values()); }
}
