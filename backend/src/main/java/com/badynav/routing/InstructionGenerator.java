package com.badynav.routing;
import java.util.*;

public class InstructionGenerator {
    public List<String> generate(Route route) {
        List<String> instructions = new ArrayList<>();
        for (PathSegment segment : route.getSegments()) {
            MapPoint next = segment.getTo();
            switch (segment.getType()) {
                case STAIRS: instructions.add("Take stairs to floor " + next.getFloor()); break;
                case ELEVATOR: instructions.add("Take elevator to floor " + next.getFloor()); break;
                default: instructions.add("Continue to " + next.getLabel());
            }
        }
        if (!route.getPoints().isEmpty()) {
            instructions.add("Arrive at " + route.getPoints().get(route.getPoints().size()-1).getLabel());
        }
        return instructions;
    }
}
