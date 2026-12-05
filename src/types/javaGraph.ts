/**
 * Authoritative Java OOP Reference Contracts & Proposed Spring Boot Extensions.
 *
 * Part A (1:1 Java OOP Parity) directly mirrors the reference classes in
 * `backend-reference/java/` (extracted from `CampusGraph.zip`):
 * - MapPoint.java (id, latitude, longitude)
 * - PathSegment.java (from, to, distance)
 * - CampusGraph.java (points, edges, bidirectional addSegment)
 * - Route.java (points, totalDistance)
 * - RouteStrategy.java / DijkstraStrategy.java / RoutePlanner.java
 *
 * Part B (Proposed Spring Boot Extension Layer) represents metadata required by
 * multi-floor indoor/outdoor UI workflows that is NOT yet present in the core Java classes.
 */

// === Part A: Exact 1:1 Mirror of Reference Java OOP Classes ===

export interface JavaMapPoint {
  id: string;
  latitude: number;
  longitude: number;
}

export interface JavaPathSegment {
  from: JavaMapPoint;
  to: JavaMapPoint;
  distance: number;
}

export interface JavaRoute {
  points: JavaMapPoint[];
  totalDistance: number;
}

export interface JavaCampusGraphData {
  points: Record<string, JavaMapPoint>;
  edges: Record<string, JavaPathSegment[]>;
}

/**
 * Exact provisional Spring Boot POST /api/v1/routes/calculate request body.
 */
export interface ProposedRouteCalculateRequest {
  startPointId: string;
  destinationPointId: string;
  preferences: {
    transport: 'WALKING';
    verticalTransition: 'ELEVATOR' | 'STAIRS' | 'BEST_AVAILABLE';
  };
}

// === Part B: Frontend / Proposed Spring Boot Extension DTOs ===

export type VerticalAccessPreference = 'elevator' | 'stairs' | 'any';

export type RouteStrategyName = 'DIJKSTRA_SHORTEST' | 'ELEVATOR_PREFERRED' | 'STAIRS_PREFERRED';

export type GraphDataStatus = 'verified' | 'prototype-simulation' | 'pending-supply';

/**
 * Extended node representation for multi-floor UI visualization.
 * Composes JavaMapPoint (`id`, `latitude`, `longitude`) without falsely claiming
 * the baseline Java `MapPoint.java` contains buildingId, floorId, or x/y.
 */
export interface CampusMapNodeDto {
  id: string;
  latitude: number | null;
  longitude: number | null;
  label: string;
  labelAr?: string;
  buildingId: string;
  floorId: string;
  /** Schematic SVG diagram percentage (0-100); null until floor plans are supplied. */
  schematicX: number | null;
  schematicY: number | null;
  pointKind:
    | 'entrance'
    | 'checkpoint'
    | 'corridor'
    | 'elevator'
    | 'stairs'
    | 'poi'
    | 'junction';
  accessible: boolean;
  isAvailable: boolean;
  qrCheckpointId?: string;
}

/**
 * Extended path segment representation adding transition & availability metadata
 * above the baseline Java `PathSegment(from, to, distance)`.
 */
export interface CampusPathEdgeDto {
  id: string;
  fromPointId: string;
  toPointId: string;
  distanceMeters: number | null;
  estimatedSeconds: number | null;
  segmentType: 'corridor' | 'outdoor_walkway' | 'elevator' | 'stairs' | 'ramp';
  bidirectional: boolean;
  accessible: boolean;
  isAvailable: boolean;
  instructionEn?: string;
  instructionAr?: string;
}

export interface RouteStepDto {
  stepNumber: number;
  segmentId: string;
  fromPoint: CampusMapNodeDto;
  toPoint: CampusMapNodeDto;
  instructionEn: string;
  instructionAr: string;
  distanceMeters: number | null;
  maneuver: 'start' | 'straight' | 'left' | 'right' | 'elevator' | 'stairs' | 'arrive';
  floorTransition?: {
    fromFloorId: string;
    toFloorId: string;
    via: 'elevator' | 'stairs' | 'ramp';
  };
  nextQrCheckpointLabel?: string;
  nextQrCheckpointId?: string;
}

export interface RouteDto {
  id: string;
  originPointId: string;
  destinationPointId: string;
  strategyUsed: RouteStrategyName;
  verticalPreference: VerticalAccessPreference;
  graphStatus: GraphDataStatus;
  verifiedAccessible?: boolean;
  totalDistanceMeters: number | null;
  estimatedDurationSeconds: number | null;
  steps: RouteStepDto[];
  pointIds: string[];
  /** Preserved 1:1 Java Route compatibility projection when geo coordinates exist */
  javaCompatibleRoute?: JavaRoute;
  unavailableReason?: string;
}

export interface CampusGraphSnapshotDto {
  graphStatus: GraphDataStatus;
  version: string;
  published: boolean;
  points: CampusMapNodeDto[];
  segments: CampusPathEdgeDto[];
  notes: string;
}

export interface RoutePlannerRequestDto {
  originPointId: string;
  destinationId: string;
  verticalPreference: VerticalAccessPreference;
  strategy?: RouteStrategyName;
  accessibleOnly?: boolean;
}

export interface RouteComparisonResult {
  primaryRoute: RouteDto | null;
  elevatorOption: {
    available: boolean;
    distanceMeters: number | null;
    estimatedSeconds: number | null;
    reasonIfUnavailable?: string;
  };
  stairsOption: {
    available: boolean;
    distanceMeters: number | null;
    estimatedSeconds: number | null;
    reasonIfUnavailable?: string;
  };
  closerOption: 'elevator' | 'stairs' | 'equal' | 'insufficient-data';
  recommendationReasonEn?: string;
  recommendationReasonAr?: string;
  graphStatus: GraphDataStatus;
}

export interface GraphValidationReport {
  isValid: boolean;
  nodeCount: number;
  activeEdgeCount: number;
  disconnectedNodeIds: string[];
  invalidWeightEdgeIds: string[];
  errors: string[];
}
