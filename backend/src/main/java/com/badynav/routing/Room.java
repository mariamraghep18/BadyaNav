package com.badynav.routing;
import java.util.List;

public class Room extends Destination {
    public Room(String id, String name, int floor, String category,
                List<String> entrancePointIds) {
        super(id, name, floor, category, entrancePointIds);
    }
}
