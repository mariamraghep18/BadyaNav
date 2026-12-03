import { describe, expect, it } from 'vitest';
import {
  buildMainJavaReferenceGraph,
  dijkstraFindRouteJavaMirror,
  JavaCampusGraphMirror,
} from '@/services/javaGraphMirror';
import { toProposedSpringBootRequest } from '@/services/routingService';

describe('Java OOP reference contract parity (CampusGraph.zip)', () => {
  it('matches Main.java reference shortest path (A -> C -> D = 100 meters)', () => {
    const graph = buildMainJavaReferenceGraph();
    const route = dijkstraFindRouteJavaMirror(graph, 'A', 'D');

    expect(route).not.toBeNull();
    expect(route?.points.map((p) => p.id)).toEqual(['A', 'C', 'D']);
    expect(route?.totalDistance).toBe(100);
  });

  it('registers undirected reverse segments in addSegment() matching CampusGraph.java', () => {
    const graph = buildMainJavaReferenceGraph();
    const reverseRoute = dijkstraFindRouteJavaMirror(graph, 'D', 'A');

    expect(reverseRoute).not.toBeNull();
    expect(reverseRoute?.points.map((p) => p.id)).toEqual(['D', 'C', 'A']);
    expect(reverseRoute?.totalDistance).toBe(100);
  });

  it('throws on negative distance matching PathSegment.java and returns null if unreachable', () => {
    const graph = new JavaCampusGraphMirror();
    const p1 = { id: 'N1', latitude: 30.1, longitude: 31.1 };
    const p2 = { id: 'N2', latitude: 30.2, longitude: 31.2 };
    graph.addPoint(p1);
    graph.addPoint(p2);

    expect(() => graph.addSegment({ from: p1, to: p2, distance: -5 })).toThrow('Invalid distance');
    expect(dijkstraFindRouteJavaMirror(graph, 'N1', 'N2')).toBeNull();
  });

  it('maps frontend route requests to the provisional Spring Boot /api/v1/routes/calculate contract', () => {
    const dto = toProposedSpringBootRequest({
      originPointId: 'START_NODE',
      destinationId: 'DESTINATION_NODE',
      verticalPreference: 'elevator',
    });

    expect(dto).toEqual({
      startPointId: 'START_NODE',
      destinationPointId: 'DESTINATION_NODE',
      preferences: {
        transport: 'WALKING',
        verticalTransition: 'ELEVATOR',
      },
    });
  });
});
