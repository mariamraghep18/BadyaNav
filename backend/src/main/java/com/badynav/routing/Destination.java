package com.badynav.routing;
import java.util.*;

public class Destination {
    private final String id, name, category;
    private final int floor;
    private final List<String> entrancePointIds;

    public Destination(String id, String name, int floor, String category,
                       List<String> entrancePointIds) {
        this.id = id;
        this.name = name;
        this.floor = floor;
        this.category = category;
        this.entrancePointIds = Collections.unmodifiableList(new ArrayList<>(entrancePointIds));
    }
    public String getId() { return id; }
    public String getName() { return name; }
    public int getFloor() { return floor; }
    public String getCategory() { return category; }
    public List<String> getEntrancePointIds() { return entrancePointIds; }
}
