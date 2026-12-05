import { PROTOTYPE_SIMULATION_GRAPH } from '@/mocks/campusData';
import type {
  CampusGraphSnapshotDto,
  CampusMapNodeDto,
  CampusPathEdgeDto,
  ProposedRouteCalculateRequest,
  RouteComparisonResult,
  RouteDto,
  RoutePlannerRequestDto,
  RouteStepDto,
  RouteStrategyName,
  VerticalAccessPreference,
} from '@/types';
import { adminService } from './adminService';
import { springBootService } from './springBootService';

let backendGraph: CampusGraphSnapshotDto | null = null;

interface GraphEdge {
  toId: string;
  segment: CampusPathEdgeDto;
  weight: number;
}

function getEffectiveWeight(
  segment: CampusPathEdgeDto,
  preference: VerticalAccessPreference,
): number | null {
  if (!segment.isAvailable || segment.distanceMeters === null) {
    return null;
  }
  if (preference === 'elevator' && segment.segmentType === 'stairs') {
    return null;
  }
  if (preference === 'stairs' && segment.segmentType === 'elevator') {
    return null;
  }
  return segment.distanceMeters;
}

function resolveStrategyName(preference: VerticalAccessPreference): RouteStrategyName {
  if (preference === 'elevator') return 'ELEVATOR_PREFERRED';
  if (preference === 'stairs') return 'STAIRS_PREFERRED';
  return 'DIJKSTRA_SHORTEST';
}

function runDijkstraOnPrototypeGraph(
  graph: CampusGraphSnapshotDto,
  originId: string,
  destinationId: string,
  preference: VerticalAccessPreference,
): RouteDto | null {
  const pointMap = new Map<string, CampusMapNodeDto>();
  for (const pt of graph.points) {
    if (pt.isAvailable) {
      pointMap.set(pt.id, pt);
    }
  }

  if (!pointMap.has(originId) || !pointMap.has(destinationId)) {
    return null;
  }

  if (originId === destinationId) {
    const point = pointMap.get(originId)!;
    return {
      id: `route-${originId}-${destinationId}-${preference}`,
      originPointId: originId,
      destinationPointId: destinationId,
      strategyUsed: resolveStrategyName(preference),
      verticalPreference: preference,
      graphStatus: graph.graphStatus,
      totalDistanceMeters: 0,
      estimatedDurationSeconds: 0,
      pointIds: [originId],
      steps: [
        {
          stepNumber: 1,
          segmentId: 'same-point',
          fromPoint: point,
          toPoint: point,
          instructionEn: `You are already at ${point.label}.`,
          instructionAr: `أنت بالفعل عند ${point.labelAr ?? point.label}.`,
          distanceMeters: 0,
          maneuver: 'arrive',
          nextQrCheckpointId: point.qrCheckpointId,
          nextQrCheckpointLabel: point.label,
        },
      ],
    };
  }

  const adjacency = new Map<string, GraphEdge[]>();
  for (const seg of graph.segments) {
    const weight = getEffectiveWeight(seg, preference);
    if (weight === null) continue;
    if (!pointMap.has(seg.fromPointId) || !pointMap.has(seg.toPointId)) continue;

    const forward = adjacency.get(seg.fromPointId) ?? [];
    forward.push({ toId: seg.toPointId, segment: seg, weight });
    adjacency.set(seg.fromPointId, forward);

    if (seg.bidirectional) {
      const backward = adjacency.get(seg.toPointId) ?? [];
      backward.push({ toId: seg.fromPointId, segment: seg, weight });
      adjacency.set(seg.toPointId, backward);
    }
  }

  const dist = new Map<string, number>();
  const prev = new Map<string, { pointId: string; segment: CampusPathEdgeDto }>();
  const unvisited = new Set<string>(pointMap.keys());

  for (const id of unvisited) {
    dist.set(id, Number.POSITIVE_INFINITY);
  }
  dist.set(originId, 0);

  while (unvisited.size > 0) {
    let currentId: string | null = null;
    let smallest = Number.POSITIVE_INFINITY;
    for (const candidate of unvisited) {
      const d = dist.get(candidate) ?? Number.POSITIVE_INFINITY;
      if (d < smallest) {
        smallest = d;
        currentId = candidate;
      }
    }

    if (currentId === null || smallest === Number.POSITIVE_INFINITY) {
      break;
    }
    if (currentId === destinationId) {
      break;
    }

    unvisited.delete(currentId);
    const edges = adjacency.get(currentId) ?? [];
    for (const edge of edges) {
      if (!unvisited.has(edge.toId)) continue;
      const alt = smallest + edge.weight;
      if (alt < (dist.get(edge.toId) ?? Number.POSITIVE_INFINITY)) {
        dist.set(edge.toId, alt);
        prev.set(edge.toId, { pointId: currentId, segment: edge.segment });
      }
    }
  }

  const finalDistance = dist.get(destinationId);
  if (finalDistance === undefined || finalDistance === Number.POSITIVE_INFINITY) {
    return null;
  }

  const orderedSegments: Array<{ from: CampusMapNodeDto; to: CampusMapNodeDto; segment: CampusPathEdgeDto }> = [];
  let cursor = destinationId;
  while (cursor !== originId) {
    const hop = prev.get(cursor);
    if (!hop) break;
    const fromPt = pointMap.get(hop.pointId);
    const toPt = pointMap.get(cursor);
    if (!fromPt || !toPt) break;
    orderedSegments.unshift({ from: fromPt, to: toPt, segment: hop.segment });
    cursor = hop.pointId;
  }

  const pointIds = [originId, ...orderedSegments.map((s) => s.to.id)];
  let totalSeconds = 0;

  const steps: RouteStepDto[] = orderedSegments.map((item, idx) => {
    totalSeconds += item.segment.estimatedSeconds ?? 30;
    const isLast = idx === orderedSegments.length - 1;
    const maneuver: RouteStepDto['maneuver'] =
      item.segment.segmentType === 'elevator'
        ? 'elevator'
        : item.segment.segmentType === 'stairs'
          ? 'stairs'
          : isLast
            ? 'arrive'
            : idx === 0
              ? 'start'
              : 'straight';

    const floorTransition =
      item.from.floorId !== item.to.floorId &&
      (item.segment.segmentType === 'elevator' ||
        item.segment.segmentType === 'stairs' ||
        item.segment.segmentType === 'ramp')
        ? {
            fromFloorId: item.from.floorId,
            toFloorId: item.to.floorId,
            via: item.segment.segmentType,
          }
        : undefined;

    const fallbackEn = `Move from ${item.from.label} toward ${item.to.label}.`;
    const fallbackAr = `تحرك من ${item.from.labelAr ?? item.from.label} باتجاه ${item.to.labelAr ?? item.to.label}.`;

    return {
      stepNumber: idx + 1,
      segmentId: item.segment.id,
      fromPoint: item.from,
      toPoint: item.to,
      instructionEn: item.segment.instructionEn ?? fallbackEn,
      instructionAr: item.segment.instructionAr ?? fallbackAr,
      distanceMeters: item.segment.distanceMeters,
      maneuver,
      floorTransition,
      nextQrCheckpointId: item.to.qrCheckpointId,
      nextQrCheckpointLabel: item.to.label,
    };
  });

  return {
    id: `route-${originId}-${destinationId}-${preference}`,
    originPointId: originId,
    destinationPointId: destinationId,
    strategyUsed: resolveStrategyName(preference),
    verticalPreference: preference,
    graphStatus: graph.graphStatus,
    totalDistanceMeters: finalDistance,
    estimatedDurationSeconds: totalSeconds,
    steps,
    pointIds,
  };
}

export function toProposedSpringBootRequest(
  request: RoutePlannerRequestDto,
): ProposedRouteCalculateRequest {
  return {
    startPointId: request.originPointId,
    destinationPointId: request.destinationId,
    preferences: {
      transport: 'WALKING',
      verticalTransition:
        request.verticalPreference === 'elevator'
          ? 'ELEVATOR'
          : request.verticalPreference === 'stairs'
            ? 'STAIRS'
            : 'BEST_AVAILABLE',
    },
  };
}

/** The application uses the Spring Boot methods below for real route requests. The local Dijkstra helper is retained only for legacy unit tests. */
export const routingService = {
  async loadBackendGraph(): Promise<CampusGraphSnapshotDto> {
    const campus = await springBootService.getCampus();
    backendGraph = campus.graph;
    return campus.graph;
  },

  setBackendGraph(graph: CampusGraphSnapshotDto): void {
    backendGraph = graph;
  },

  async calculateRouteFromBackend(request: RoutePlannerRequestDto): Promise<RouteComparisonResult> {
    return springBootService.calculateRoute(request.originPointId, request.destinationId, request.verticalPreference);
  },

  getPrototypeGraph(): CampusGraphSnapshotDto {
    if (backendGraph) return backendGraph;
    const workspace = adminService.getWorkspace();
    return {
      ...PROTOTYPE_SIMULATION_GRAPH,
      published: workspace.graphPublished,
      segments: workspace.segments,
    };
  },

  calculateRouteComparison(
    request: RoutePlannerRequestDto,
    usePrototypeGraph: boolean,
  ): RouteComparisonResult {
    if (!usePrototypeGraph) {
      return {
        primaryRoute: null,
        elevatorOption: {
          available: false,
          distanceMeters: null,
          estimatedSeconds: null,
          reasonIfUnavailable: 'Awaiting verified CampusGraph coordinates and floor-plan edges.',
        },
        stairsOption: {
          available: false,
          distanceMeters: null,
          estimatedSeconds: null,
          reasonIfUnavailable: 'Awaiting verified CampusGraph coordinates and floor-plan edges.',
        },
        closerOption: 'insufficient-data',
        graphStatus: 'pending-supply',
      };
    }

    const graph = routingService.getPrototypeGraph();
    const elevatorRoute = runDijkstraOnPrototypeGraph(
      graph,
      request.originPointId,
      request.destinationId,
      'elevator',
    );
    const stairsRoute = runDijkstraOnPrototypeGraph(
      graph,
      request.originPointId,
      request.destinationId,
      'stairs',
    );
    const primaryRoute = runDijkstraOnPrototypeGraph(
      graph,
      request.originPointId,
      request.destinationId,
      request.verticalPreference,
    );

    const elevDist = elevatorRoute?.totalDistanceMeters ?? null;
    const stairDist = stairsRoute?.totalDistanceMeters ?? null;

    let closerOption: RouteComparisonResult['closerOption'] = 'insufficient-data';
    let recommendationReasonEn =
      'Both routes require further graph verification or share identical distance.';
    let recommendationReasonAr =
      'يتطلب المساران تحققاً إضافياً من بيانات الشبكة أو يتساويان في المسافة.';

    if (elevDist !== null && stairDist !== null) {
      if (elevDist < stairDist) {
        closerOption = 'elevator';
        recommendationReasonEn = `Elevator route (${elevDist} m) is shorter and step-free compared to stairs (${stairDist} m) in the prototype graph.`;
        recommendationReasonAr = `مسار المصعد (${elevDist} م) أقصر ومناسب للوصول السلس مقارنة بالسلالم (${stairDist} م) في الشبكة التجريبية.`;
      } else if (stairDist < elevDist) {
        closerOption = 'stairs';
        recommendationReasonEn = `Stairs route (${stairDist} m) is shorter by ${elevDist - stairDist} m, while Elevator (${elevDist} m) remains accessible.`;
        recommendationReasonAr = `مسار السلالم (${stairDist} م) أقصر بفارق ${elevDist - stairDist} م، بينما يبقى المصعد (${elevDist} م) خياراً ميسراً.`;
      } else {
        closerOption = 'equal';
        recommendationReasonEn = `Elevator and stairs both measure ${elevDist} m; choose Elevator for step-free access.`;
        recommendationReasonAr = `يتساوى مسار المصعد والسلالم (${elevDist} م)؛ يُفضل المصعد للوصول الميسر.`;
      }
    }

    return {
      primaryRoute,
      elevatorOption: {
        available: Boolean(elevatorRoute),
        distanceMeters: elevDist,
        estimatedSeconds: elevatorRoute?.estimatedDurationSeconds ?? null,
        reasonIfUnavailable: elevatorRoute
          ? undefined
          : 'No elevator edge available in the current prototype graph.',
      },
      stairsOption: {
        available: Boolean(stairsRoute),
        distanceMeters: stairDist,
        estimatedSeconds: stairsRoute?.estimatedDurationSeconds ?? null,
        reasonIfUnavailable: stairsRoute
          ? undefined
          : 'No stairs edge available in the current prototype graph.',
      },
      closerOption,
      recommendationReasonEn,
      recommendationReasonAr,
      graphStatus: 'prototype-simulation',
    };
  },
};
