import { appEnv } from '@/config/env';
import { adminService } from './adminService';
import type { Building, FloorLevelCode, PointOfInterest, PoiCategory, CampusGraphSnapshotDto, CampusMapNodeDto, CampusPathEdgeDto, RouteComparisonResult, RouteDto, VerticalAccessPreference } from '@/types';

const api = appEnv.apiBaseUrl || 'http://localhost:8080/api/v1';
let cachedCampus: { buildings: Building[]; pois: PointOfInterest[]; graph: CampusGraphSnapshotDto } | null = null;

async function getJson<T>(path: string): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${api}${path}`, { headers: { Accept: 'application/json' } });
  } catch {
    throw new Error('تعذر الاتصال بالـ Backend. تأكد أن Spring Boot يعمل على localhost:8080.');
  }
  if (!response.ok) {
    let message = `Backend request failed (${response.status})`;
    try { message = (await response.json()).message ?? message; } catch { /* no json body */ }
    throw new Error(message);
  }
  return response.json() as Promise<T>;
}

interface ApiFloor { id: string; level: number; name: string; floorPlanImage?: string }
interface ApiBuilding { id: string; name: string; floors: ApiFloor[] }
interface ApiPoi { id: string; name: string; buildingId: string; floorId: string; floor: number; category: string; entrancePointIds: string[]; linkedMapPointId?: string; isVerifiedRoomData?: boolean; availability?: string }
interface ApiPoint { id: string; label: string; buildingId: string; floorId: string; floor: number; latitude: number | null; longitude: number | null; schematicX: number | null; schematicY: number | null; pointKind: string; accessible: boolean; isAvailable: boolean }
interface ApiSegment { id: string; fromPointId: string; toPointId: string; distanceMeters: number | null; estimatedSeconds: number | null; segmentType: string; bidirectional: boolean; accessible: boolean; isAvailable: boolean }
interface ApiGraph { graphStatus: CampusGraphSnapshotDto['graphStatus']; version: string; published: boolean; notes: string; points: ApiPoint[]; segments: ApiSegment[] }

const categoryMap: Record<string, PoiCategory> = {
  building: 'building', 'lecture-room': 'lecture-room', 'teaching-lab': 'teaching-lab',
  'deans-office': 'deans-office', 'vice-deans-office': 'vice-deans-office', elevator: 'elevator',
  stairs: 'stairs', restroom: 'restroom', cafeteria: 'cafeteria', library: 'library',
  'prayer-area': 'prayer-area', reception: 'reception',
};

function mapGraph(raw: ApiGraph): CampusGraphSnapshotDto {
  const points: CampusMapNodeDto[] = raw.points.map((p) => ({
    id: p.id, label: p.label, labelAr: p.label, buildingId: p.buildingId, floorId: p.floorId,
    latitude: p.latitude, longitude: p.longitude, schematicX: p.schematicX, schematicY: p.schematicY,
    pointKind: (['entrance', 'checkpoint', 'corridor', 'elevator', 'stairs', 'poi', 'junction'].includes(p.pointKind) ? p.pointKind : 'junction') as CampusMapNodeDto['pointKind'],
    accessible: p.accessible, isAvailable: p.isAvailable,
  }));
  const segments: CampusPathEdgeDto[] = raw.segments.map((s) => ({
    id: s.id, fromPointId: s.fromPointId, toPointId: s.toPointId, distanceMeters: s.distanceMeters,
    estimatedSeconds: s.estimatedSeconds,
    segmentType: (['corridor', 'outdoor_walkway', 'elevator', 'stairs', 'ramp'].includes(s.segmentType) ? s.segmentType : 'corridor') as CampusPathEdgeDto['segmentType'],
    bidirectional: s.bidirectional, accessible: s.accessible, isAvailable: s.isAvailable,
  }));
  return { graphStatus: raw.graphStatus, version: raw.version, published: raw.published, notes: raw.notes, points, segments };
}

function mapPoi(p: ApiPoi): PointOfInterest {
  const old = adminService.getWorkspace().pois.find((item) => item.id === p.id);
  return {
    id: p.id, buildingId: p.buildingId, floorId: p.floorId, category: categoryMap[p.category] ?? 'lecture-room',
    name: { en: p.name, ar: old?.name.ar ?? p.name },
    description: old?.description,
    availability: p.availability === 'unavailable' ? 'unavailable' : p.availability === 'available' ? 'available' : 'pending-data',
    isVerifiedRoomData: Boolean(p.isVerifiedRoomData), linkedMapPointId: p.linkedMapPointId ?? p.entrancePointIds?.[0] ?? null,
    keywords: [p.id, p.name, p.category],
  };
}

export const springBootService = {
  getCachedCampus() { return cachedCampus; },
  async getCampus(force = false): Promise<{ buildings: Building[]; pois: PointOfInterest[]; graph: CampusGraphSnapshotDto }> {
    if (cachedCampus && !force) return cachedCampus;
    const [rawBuildings, rawPois, rawGraph] = await Promise.all([
      getJson<ApiBuilding[]>('/campus/buildings'),
      getJson<ApiPoi[]>('/campus/pois'),
      getJson<ApiGraph>('/routing/graph'),
    ]);
    const mockBuildings = adminService.getWorkspace().buildings;
    const buildings = rawBuildings.map((b) => {
      const template = mockBuildings.find((x) => x.id === b.id);
      const floors = b.floors.map((f) => ({
        id: f.id, buildingId: b.id, levelCode: (['ground', 'first', 'second'][f.level] ?? 'ground') as FloorLevelCode,
        orderIndex: f.level, name: { en: f.name, ar: template?.floors.find((x) => x.id === f.id)?.name.ar ?? f.name },
        floorPlanStatus: 'published' as const,
        floorPlanImageUrl: `${api}/floor-plans/${['ground', 'first', 'second'][f.level] ?? 'ground'}`,
        isAccessible: false,
      }));
      return template ? { ...template, id: b.id, name: { ...template.name, en: b.name }, floors, isActive: true } : {
        id: b.id, code: 'CDS', name: { en: b.name, ar: b.name }, shortName: { en: 'CDS', ar: 'علوم الحاسب والبيانات' },
        description: { en: b.name, ar: b.name }, isStartingPoint: true, isActive: true, status: 'operational' as const,
        accentTone: 'brown' as const, floors, entrances: [], coordinates: { latitude: null, longitude: null, status: 'pending-survey' as const },
        photoUrl: null, photoStatus: 'pending-supply' as const, schematicPosition: { xPercent: 50, yPercent: 50 },
      };
    });
    cachedCampus = { buildings, pois: rawPois.map(mapPoi), graph: mapGraph(rawGraph) };
    return cachedCampus;
  },

  async search(query: string): Promise<PointOfInterest[]> {
    if (!query.trim()) {
      const campus = cachedCampus ?? await this.getCampus();
      return campus.pois;
    }
    const matches = await getJson<Array<{ id: string; name: string; category: string; floor: number; entrancePointIds: string[] }>>(`/search?q=${encodeURIComponent(query)}`);
    const { pois } = cachedCampus ?? await this.getCampus();
    const byId = new Map(pois.map((poi) => [poi.id, poi]));
    return matches.map((match) => byId.get(match.id) ?? mapPoi({
      ...match, buildingId: 'computing-data-science', floorId: `computing-data-science-${['ground','first','second'][match.floor] ?? 'ground'}`,
      availability: 'pending-data', isVerifiedRoomData: false,
    }));
  },

  async calculateRoute(startPointId: string, destinationPointId: string, preference: VerticalAccessPreference): Promise<RouteComparisonResult> {
    const verticalTransition = preference === 'elevator' ? 'ELEVATOR' : preference === 'stairs' ? 'STAIRS' : 'BEST_AVAILABLE';
    let response: Response;
    try {
      response = await fetch(`${api}/routes/calculate`, {
        method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ startPointId, destinationPointId, preferences: { transport: 'WALKING', verticalTransition } }),
      });
    } catch {
      throw new Error('تعذر الاتصال بالـ Backend أثناء حساب المسار.');
    }
    if (!response.ok) {
      let message = `تعذر حساب المسار (${response.status})`;
      try { message = (await response.json()).message ?? message; } catch { /* ignore */ }
      throw new Error(message);
    }
    const raw = await response.json() as Record<string, unknown>;
    const route = raw.primaryRoute ? mapRoute(raw.primaryRoute as Record<string, unknown>) : null;
    return {
      primaryRoute: route,
      elevatorOption: raw.elevatorOption as RouteComparisonResult['elevatorOption'],
      stairsOption: raw.stairsOption as RouteComparisonResult['stairsOption'],
      closerOption: (raw.closerOption ?? 'insufficient-data') as RouteComparisonResult['closerOption'],
      recommendationReasonEn: String(raw.recommendationReasonEn ?? ''),
      recommendationReasonAr: String(raw.recommendationReasonAr ?? ''),
      graphStatus: (raw.graphStatus ?? 'prototype-simulation') as RouteComparisonResult['graphStatus'],
    };
  },
};

function mapRoute(raw: Record<string, unknown>): RouteDto {
  const rawSteps = Array.isArray(raw.steps) ? raw.steps as Array<Record<string, unknown>> : [];
  const steps = rawSteps.map((step) => {
    const from = mapRoutePoint(step.fromPoint as Record<string, unknown>);
    const to = mapRoutePoint(step.toPoint as Record<string, unknown>);
    return {
      stepNumber: Number(step.stepNumber), segmentId: String(step.segmentId), fromPoint: from, toPoint: to,
      instructionEn: String(step.instructionEn ?? ''), instructionAr: String(step.instructionAr ?? ''),
      distanceMeters: typeof step.distanceMeters === 'number' ? step.distanceMeters : null,
      maneuver: (step.maneuver ?? 'straight') as RouteDto['steps'][number]['maneuver'],
      floorTransition: step.floorTransition as RouteDto['steps'][number]['floorTransition'],
    };
  });
  return {
    id: String(raw.id), originPointId: String(raw.originPointId), destinationPointId: String(raw.destinationPointId),
    strategyUsed: raw.strategyUsed as RouteDto['strategyUsed'], verticalPreference: raw.verticalPreference as VerticalAccessPreference,
    graphStatus: (raw.graphStatus ?? 'prototype-simulation') as RouteDto['graphStatus'],
    totalDistanceMeters: typeof raw.totalDistanceMeters === 'number' ? raw.totalDistanceMeters : null,
    estimatedDurationSeconds: typeof raw.estimatedDurationSeconds === 'number' ? raw.estimatedDurationSeconds : null,
    steps, pointIds: Array.isArray(raw.pointIds) ? raw.pointIds.map(String) : [],
  };
}

function mapRoutePoint(raw: Record<string, unknown>): CampusMapNodeDto {
  return {
    id: String(raw.id), label: String(raw.label), labelAr: String(raw.label), buildingId: String(raw.buildingId), floorId: String(raw.floorId),
    latitude: typeof raw.latitude === 'number' ? raw.latitude : null,
    longitude: typeof raw.longitude === 'number' ? raw.longitude : null,
    schematicX: typeof raw.schematicX === 'number' ? raw.schematicX : null,
    schematicY: typeof raw.schematicY === 'number' ? raw.schematicY : null,
    pointKind: (raw.pointKind ?? 'junction') as CampusMapNodeDto['pointKind'], accessible: Boolean(raw.accessible), isAvailable: Boolean(raw.isAvailable),
  };
}
