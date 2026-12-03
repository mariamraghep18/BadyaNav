import type { JavaMapPoint, JavaPathSegment, JavaRoute } from '@/types';

/**
 * Pure TypeScript mirror of the authoritative Java OOP classes in `backend-reference/java/`:
 * - CampusGraph.java
 * - DijkstraStrategy.java
 * - PathSegment.java
 * - RoutePlanner.java
 * - Route.java
 * - MapPoint.java
 *
 * Kept strictly separated from the original `.java` source files and used solely for:
 * (1) Browser prototype parity validation
 * (2) Automated Java/TS routing equivalence tests against `Main.java` and campus fixtures.
 */
export class JavaCampusGraphMirror {
  private readonly points = new Map<string, JavaMapPoint>();
  private readonly edges = new Map<string, JavaPathSegment[]>();

  public addPoint(point: JavaMapPoint): void {
    this.points.set(point.id, point);
    if (!this.edges.has(point.id)) {
      this.edges.set(point.id, []);
    }
  }

  public addSegment(segment: JavaPathSegment): void {
    if (segment.distance < 0) {
      throw new Error('Invalid distance');
    }
    const fromId = segment.from.id;
    const toId = segment.to.id;

    if (!this.points.has(fromId) || !this.points.has(toId)) {
      throw new Error('Point not found');
    }

    this.edges.get(fromId)?.push(segment);

    // Mirrors CampusGraph.java: addSegment automatically adds an undirected reverse edge
    const reverse: JavaPathSegment = {
      from: segment.to,
      to: segment.from,
      distance: segment.distance,
    };
    this.edges.get(toId)?.push(reverse);
  }

  public getPoint(id: string): JavaMapPoint | undefined {
    return this.points.get(id);
  }

  public getNeighbors(id: string): JavaPathSegment[] {
    return this.edges.get(id) ?? [];
  }

  public getPoints(): Map<string, JavaMapPoint> {
    return this.points;
  }
}

export function dijkstraFindRouteJavaMirror(
  graph: JavaCampusGraphMirror,
  start: string,
  end: string,
): JavaRoute | null {
  if (!graph.getPoint(start) || !graph.getPoint(end)) {
    throw new Error('Invalid point');
  }

  const distances = new Map<string, number>();
  const previous = new Map<string, string>();
  const visited = new Set<string>();

  for (const id of graph.getPoints().keys()) {
    distances.set(id, Number.POSITIVE_INFINITY);
  }
  distances.set(start, 0);

  const queue: Array<{ id: string; distance: number }> = [{ id: start, distance: 0 }];

  while (queue.length > 0) {
    queue.sort((a, b) => a.distance - b.distance);
    const current = queue.shift()!;

    if (visited.has(current.id)) continue;
    visited.add(current.id);

    if (current.distance > (distances.get(current.id) ?? Number.POSITIVE_INFINITY)) {
      continue;
    }

    if (current.id === end) {
      break;
    }

    for (const road of graph.getNeighbors(current.id)) {
      const neighborId = road.to.id;
      const newDistance = current.distance + road.distance;
      if (newDistance < (distances.get(neighborId) ?? Number.POSITIVE_INFINITY)) {
        distances.set(neighborId, newDistance);
        previous.set(neighborId, current.id);
        queue.push({ id: neighborId, distance: newDistance });
      }
    }
  }

  const finalDistance = distances.get(end);
  if (finalDistance === undefined || finalDistance === Number.POSITIVE_INFINITY) {
    return null;
  }

  const path: JavaMapPoint[] = [];
  let cursor: string | undefined = end;
  while (cursor !== undefined) {
    const pt = graph.getPoint(cursor);
    if (pt) path.push(pt);
    cursor = previous.get(cursor);
  }
  path.reverse();

  return {
    points: path,
    totalDistance: finalDistance,
  };
}

/**
 * Exact reference fixture from `backend-reference/java/Main.java`.
 * Shortest path from A -> D is A -> C -> D (40 + 60 = 100 meters).
 */
export function buildMainJavaReferenceGraph(): JavaCampusGraphMirror {
  const A: JavaMapPoint = { id: 'A', latitude: 30.1, longitude: 31.2 };
  const B: JavaMapPoint = { id: 'B', latitude: 30.2, longitude: 31.3 };
  const C: JavaMapPoint = { id: 'C', latitude: 30.3, longitude: 31.4 };
  const D: JavaMapPoint = { id: 'D', latitude: 30.4, longitude: 31.5 };

  const graph = new JavaCampusGraphMirror();
  graph.addPoint(A);
  graph.addPoint(B);
  graph.addPoint(C);
  graph.addPoint(D);

  graph.addSegment({ from: A, to: B, distance: 100 });
  graph.addSegment({ from: A, to: C, distance: 40 });
  graph.addSegment({ from: B, to: D, distance: 80 });
  graph.addSegment({ from: C, to: D, distance: 60 });

  return graph;
}
