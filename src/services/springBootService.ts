import { OFFICIAL_CAMPUS_BUILDINGS } from '@/config/buildings';
import { STORAGE_KEYS } from '@/config/constants';
import { appEnv } from '@/config/env';
import type {
  AuthSession,
  Building,
  CampusGraphSnapshotDto,
  CampusMapNodeDto,
  CampusPathEdgeDto,
  FloorLevelCode,
  LiveLocationShareSession,
  PoiCategory,
  PointOfInterest,
  RouteComparisonResult,
  RouteDto,
  UserRole,
  VerticalAccessPreference,
} from '@/types';
import { readStorageJson } from '@/utils/storage';

export class BackendApiError extends Error {
  public readonly status: number;
  public readonly code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.name = 'BackendApiError';
    this.status = status;
    this.code = code;
  }
}

let cachedCampus: {
  buildings: Building[];
  pois: PointOfInterest[];
  graph: CampusGraphSnapshotDto;
} | null = null;

function requireApiBase(): string {
  if (!appEnv.isBackendConfigured) {
    throw new BackendApiError(
      503,
      'NOT_IMPLEMENTED',
      'Backend API URL (VITE_API_BASE_URL) is not configured.',
    );
  }
  return appEnv.apiBaseUrl;
}

function getStoredBearerToken(): string | null {
  const localToken = readStorageJson<string>(STORAGE_KEYS.authToken, window.localStorage);
  if (localToken) return localToken;
  return readStorageJson<string>(STORAGE_KEYS.authToken, window.sessionStorage);
}

async function requestJson<T>(path: string, init?: RequestInit): Promise<T> {
  const api = requireApiBase();
  const bearer = getStoredBearerToken();
  let response: Response;
  try {
    response = await fetch(`${api}${path}`, {
      ...init,
      headers: {
        Accept: 'application/json',
        ...(init?.body ? { 'Content-Type': 'application/json' } : {}),
        ...(bearer ? { Authorization: `Bearer ${bearer}` } : {}),
        ...init?.headers,
      },
    });
  } catch {
    throw new BackendApiError(0, 'NETWORK_ERROR', 'Unable to reach the BADYNAV Spring Boot server.');
  }

  if (!response.ok) {
    let message = `Backend request failed (${response.status})`;
    let code = `HTTP_${response.status}`;
    try {
      const parsed = (await response.json()) as { message?: string; code?: string };
      if (parsed?.message) message = parsed.message;
      if (parsed?.code) code = parsed.code;
    } catch {
      // Ignore non-JSON error payload
    }
    throw new BackendApiError(response.status, code, message);
  }
  return response.json() as Promise<T>;
}

interface ApiFloor {
  id: string;
  level: number;
  name: string;
  nameAr?: string;
  floorPlanStatus?: 'pending-supply' | 'schematic-only' | 'published';
  floorPlanImage?: string | null;
  isAccessible?: boolean;
}

interface ApiBuilding {
  id: string;
  code?: string;
  name: string;
  nameAr?: string;
  isActive?: boolean;
  isStartingPoint?: boolean;
  operationalStatus?: string;
  coordinatesStatus?: string;
  latitude?: number | null;
  longitude?: number | null;
  floors: ApiFloor[];
}

interface ApiPoi {
  id: string;
  name: string;
  buildingId: string;
  floorId: string;
  floor: number;
  category: string;
  entrancePointIds: string[];
  linkedMapPointId?: string;
  isVerifiedRoomData?: boolean;
  availability?: string;
}

interface ApiPoint {
  id: string;
  label: string;
  buildingId: string;
  floorId: string;
  floor: number;
  latitude: number | null;
  longitude: number | null;
  schematicX: number | null;
  schematicY: number | null;
  pointKind: string;
  accessible: boolean;
  isAvailable: boolean;
}

interface ApiSegment {
  id: string;
  fromPointId: string;
  toPointId: string;
  distanceMeters: number | null;
  estimatedSeconds: number | null;
  segmentType: string;
  bidirectional: boolean;
  accessible: boolean;
  isAvailable: boolean;
}

interface ApiGraph {
  graphStatus: CampusGraphSnapshotDto['graphStatus'];
  version: string;
  published: boolean;
  notes: string;
  points: ApiPoint[];
  segments: ApiSegment[];
}

const VALID_POINT_KINDS: ReadonlyArray<CampusMapNodeDto['pointKind']> = [
  'entrance',
  'checkpoint',
  'corridor',
  'elevator',
  'stairs',
  'poi',
  'junction',
];

const VALID_SEGMENT_TYPES: ReadonlyArray<CampusPathEdgeDto['segmentType']> = [
  'corridor',
  'outdoor_walkway',
  'elevator',
  'stairs',
  'ramp',
];

const CATEGORY_MAP: Record<string, PoiCategory> = {
  building: 'building',
  'lecture-room': 'lecture-room',
  'teaching-lab': 'teaching-lab',
  'deans-office': 'deans-office',
  'vice-deans-office': 'vice-deans-office',
  'staff-office': 'staff-office',
  elevator: 'elevator',
  stairs: 'stairs',
  restroom: 'restroom',
  cafeteria: 'cafeteria',
  library: 'library',
  'prayer-area': 'prayer-area',
  reception: 'reception',
  bayt: 'bayt',
  gym: 'gym',
};

function mapGraph(raw: ApiGraph): CampusGraphSnapshotDto {
  const points: CampusMapNodeDto[] = raw.points.map((p) => ({
    id: p.id,
    label: p.label,
    labelAr: p.label,
    buildingId: p.buildingId,
    floorId: p.floorId,
    latitude: p.latitude,
    longitude: p.longitude,
    schematicX: p.schematicX,
    schematicY: p.schematicY,
    pointKind: VALID_POINT_KINDS.includes(p.pointKind as CampusMapNodeDto['pointKind'])
      ? (p.pointKind as CampusMapNodeDto['pointKind'])
      : 'junction',
    accessible: p.accessible,
    isAvailable: p.isAvailable,
  }));

  const segments: CampusPathEdgeDto[] = raw.segments.map((s) => ({
    id: s.id,
    fromPointId: s.fromPointId,
    toPointId: s.toPointId,
    distanceMeters: s.distanceMeters,
    estimatedSeconds: s.estimatedSeconds,
    segmentType: VALID_SEGMENT_TYPES.includes(s.segmentType as CampusPathEdgeDto['segmentType'])
      ? (s.segmentType as CampusPathEdgeDto['segmentType'])
      : 'corridor',
    bidirectional: s.bidirectional,
    accessible: s.accessible,
    isAvailable: s.isAvailable,
  }));

  return {
    graphStatus: raw.graphStatus,
    version: raw.version,
    published: raw.published,
    notes: raw.notes,
    points,
    segments,
  };
}

function mapPoi(p: ApiPoi): PointOfInterest {
  return {
    id: p.id,
    buildingId: p.buildingId,
    floorId: p.floorId,
    category: CATEGORY_MAP[p.category] ?? 'lecture-room',
    name: { en: p.name, ar: p.name },
    availability:
      p.availability === 'unavailable'
        ? 'unavailable'
        : p.availability === 'available'
          ? 'available'
          : 'pending-data',
    isVerifiedRoomData: Boolean(p.isVerifiedRoomData),
    linkedMapPointId: p.linkedMapPointId ?? p.entrancePointIds?.[0] ?? null,
    keywords: [p.id, p.name, p.category],
  };
}

function asString(value: unknown, fallback = ''): string {
  if (typeof value === 'string') return value;
  if (typeof value === 'number' || typeof value === 'boolean') return String(value);
  return fallback;
}

function mapRoutePoint(raw: Record<string, unknown>): CampusMapNodeDto {
  const kind = asString(raw.pointKind, 'junction');
  return {
    id: asString(raw.id),
    label: asString(raw.label),
    labelAr: asString(raw.label),
    buildingId: asString(raw.buildingId),
    floorId: asString(raw.floorId),
    latitude: typeof raw.latitude === 'number' ? raw.latitude : null,
    longitude: typeof raw.longitude === 'number' ? raw.longitude : null,
    schematicX: typeof raw.schematicX === 'number' ? raw.schematicX : null,
    schematicY: typeof raw.schematicY === 'number' ? raw.schematicY : null,
    pointKind: VALID_POINT_KINDS.includes(kind as CampusMapNodeDto['pointKind'])
      ? (kind as CampusMapNodeDto['pointKind'])
      : 'junction',
    accessible: Boolean(raw.accessible),
    isAvailable: Boolean(raw.isAvailable),
  };
}

function mapRoute(raw: Record<string, unknown>): RouteDto {
  const rawSteps = Array.isArray(raw.steps)
    ? (raw.steps as Array<Record<string, unknown>>)
    : [];
  const steps = rawSteps.map((step) => {
    const from = mapRoutePoint((step.fromPoint as Record<string, unknown>) ?? {});
    const to = mapRoutePoint((step.toPoint as Record<string, unknown>) ?? {});
    return {
      stepNumber: Number(step.stepNumber),
      segmentId: asString(step.segmentId),
      fromPoint: from,
      toPoint: to,
      instructionEn: asString(step.instructionEn),
      instructionAr: asString(step.instructionAr),
      distanceMeters: typeof step.distanceMeters === 'number' ? step.distanceMeters : null,
      maneuver: (step.maneuver ?? 'straight') as RouteDto['steps'][number]['maneuver'],
      floorTransition: step.floorTransition as RouteDto['steps'][number]['floorTransition'],
    };
  });

  return {
    id: asString(raw.id),
    originPointId: asString(raw.originPointId),
    destinationPointId: asString(raw.destinationPointId),
    strategyUsed: raw.strategyUsed as RouteDto['strategyUsed'],
    verticalPreference: raw.verticalPreference as VerticalAccessPreference,
    graphStatus: (raw.graphStatus ?? 'prototype-simulation') as RouteDto['graphStatus'],
    verifiedAccessible: Boolean(raw.verifiedAccessible),
    totalDistanceMeters:
      typeof raw.totalDistanceMeters === 'number' ? raw.totalDistanceMeters : null,
    estimatedDurationSeconds:
      typeof raw.estimatedDurationSeconds === 'number' ? raw.estimatedDurationSeconds : null,
    steps,
    pointIds: Array.isArray(raw.pointIds) ? raw.pointIds.map((p) => asString(p)) : [],
  };
}

export const springBootService = {
  getCachedCampus() {
    return cachedCampus;
  },

  clearCache() {
    cachedCampus = null;
  },

  async getCampus(force = false): Promise<{
    buildings: Building[];
    pois: PointOfInterest[];
    graph: CampusGraphSnapshotDto;
  }> {
    if (cachedCampus && !force) return cachedCampus;
    const api = requireApiBase();
    const [rawBuildings, rawPois, rawGraph] = await Promise.all([
      requestJson<ApiBuilding[]>('/campus/buildings'),
      requestJson<ApiPoi[]>('/campus/pois'),
      requestJson<ApiGraph>('/routing/graph'),
    ]);

    const apiOrigin = new URL(api).origin;
    const buildings: Building[] = rawBuildings.map((b) => {
      const template = OFFICIAL_CAMPUS_BUILDINGS.find((x) => x.id === b.id);
      const floors = b.floors.map((f) => {
        const levelCode = (['ground', 'first', 'second'][f.level] ?? 'ground') as FloorLevelCode;
        const templateFloor = template?.floors.find((x) => x.id === f.id);
        const rawImg = f.floorPlanImage ?? null;
        const resolvedImg = rawImg
          ? rawImg.startsWith('http')
            ? rawImg
            : rawImg.startsWith('/')
              ? `${apiOrigin}${rawImg}`
              : `${api}/${rawImg}`
          : null;
        return {
          id: f.id,
          buildingId: b.id,
          levelCode,
          orderIndex: f.level,
          name: {
            en: f.name,
            ar: f.nameAr ?? templateFloor?.name.ar ?? f.name,
          },
          floorPlanStatus: f.floorPlanStatus ?? (resolvedImg ? 'schematic-only' : 'pending-supply'),
          floorPlanImageUrl: resolvedImg,
          isAccessible: Boolean(f.isAccessible),
        };
      });

      const mappedStatus: Building['status'] =
        b.operationalStatus === 'maintenance'
          ? 'maintenance'
          : b.operationalStatus === 'restricted'
            ? 'restricted'
            : 'operational';

      if (template) {
        return {
          ...template,
          id: b.id,
          name: { en: b.name, ar: b.nameAr ?? template.name.ar },
          floors,
          isActive: b.isActive ?? true,
          status: mappedStatus,
          coordinates: {
            latitude: b.latitude ?? template.coordinates.latitude,
            longitude: b.longitude ?? template.coordinates.longitude,
            status: b.coordinatesStatus === 'verified' ? 'verified' : 'pending-survey',
          },
        };
      }

      return {
        id: b.id,
        code: b.code ?? b.id.slice(0, 3).toUpperCase(),
        name: { en: b.name, ar: b.nameAr ?? b.name },
        shortName: { en: b.name, ar: b.nameAr ?? b.name },
        description: { en: b.name, ar: b.nameAr ?? b.name },
        isStartingPoint: Boolean(b.isStartingPoint),
        isActive: b.isActive ?? true,
        status: mappedStatus,
        accentTone: 'brown' as const,
        floors,
        entrances: [],
        coordinates: {
          latitude: b.latitude ?? null,
          longitude: b.longitude ?? null,
          status: b.coordinatesStatus === 'verified' ? 'verified' : 'pending-survey',
        },
        photoUrl: null,
        photoStatus: 'pending-supply' as const,
        schematicPosition: { xPercent: 50, yPercent: 50 },
      };
    });

    cachedCampus = {
      buildings,
      pois: rawPois.map(mapPoi),
      graph: mapGraph(rawGraph),
    };
    return cachedCampus;
  },

  async search(query: string): Promise<PointOfInterest[]> {
    if (!query.trim()) {
      const campus = cachedCampus ?? (await this.getCampus());
      return campus.pois;
    }
    const matches = await requestJson<
      Array<{
        id: string;
        name: string;
        category: string;
        floor: number;
        entrancePointIds: string[];
      }>
    >(`/search?q=${encodeURIComponent(query)}`);
    const { pois } = cachedCampus ?? (await this.getCampus());
    const byId = new Map(pois.map((poi) => [poi.id, poi]));
    return matches.map(
      (match) =>
        byId.get(match.id) ??
        mapPoi({
          ...match,
          buildingId: 'computing-data-science',
          floorId: `computing-data-science-${['ground', 'first', 'second'][match.floor] ?? 'ground'}`,
          availability: 'pending-data',
          isVerifiedRoomData: false,
        }),
    );
  },

  async calculateRoute(
    startPointId: string,
    destinationPointId: string,
    preference: VerticalAccessPreference,
  ): Promise<RouteComparisonResult> {
    const verticalTransition =
      preference === 'elevator' ? 'ELEVATOR' : preference === 'stairs' ? 'STAIRS' : 'BEST_AVAILABLE';
    const raw = await requestJson<Record<string, unknown>>('/routes/calculate', {
      method: 'POST',
      body: JSON.stringify({
        startPointId,
        destinationPointId,
        preferences: { transport: 'WALKING', verticalTransition },
      }),
    });

    const route = raw.primaryRoute
      ? mapRoute(raw.primaryRoute as Record<string, unknown>)
      : null;

    const fallbackOption = {
      available: false,
      distanceMeters: null,
      estimatedSeconds: null,
      reasonIfUnavailable: undefined,
    };

    return {
      primaryRoute: route,
      elevatorOption:
        (raw.elevatorOption as RouteComparisonResult['elevatorOption'] | null | undefined) ??
        fallbackOption,
      stairsOption:
        (raw.stairsOption as RouteComparisonResult['stairsOption'] | null | undefined) ??
        fallbackOption,
      closerOption: (raw.closerOption ?? 'insufficient-data') as RouteComparisonResult['closerOption'],
      recommendationReasonEn: asString(raw.recommendationReasonEn),
      recommendationReasonAr: asString(raw.recommendationReasonAr),
      graphStatus: (raw.graphStatus ?? 'prototype-simulation') as RouteComparisonResult['graphStatus'],
    };
  },

  async continueAsGuest(): Promise<AuthSession> {
    await requestJson<{ role: string }>('/auth/guest', { method: 'POST' });
    return {
      user: {
        id: 'guest-campus-visitor',
        identifier: 'guest',
        email: 'guest@badya.visitor.local',
        fullName: 'Campus Guest',
        role: 'guest',
        emailOtpVerified: false,
        affiliationVerified: false,
        isMockAccount: false,
      },
      token: null,
      issuedAt: new Date().toISOString(),
      rememberSession: false,
      authMode: 'spring-boot-guest',
    };
  },

  async requestOtp(email: string, purpose: 'USER_SIGNUP' | 'USER_LOGIN' | 'ADMIN_LOGIN') {
    return requestJson<{
      sent: boolean;
      email: string;
      purpose: string;
      expiresInMinutes: number;
      domainRestricted: boolean;
    }>('/auth/otp/request', {
      method: 'POST',
      body: JSON.stringify({ email, purpose }),
    });
  },

  async registerUser(params: {
    email: string;
    universityMemberId: string;
    fullName: string;
    password: string;
    otpCode: string;
    rememberSession: boolean;
  }): Promise<AuthSession> {
    const raw = await requestJson<{
      token: string;
      user: {
        id: string;
        email: string;
        identifier: string;
        universityMemberId?: string;
        fullName: string;
        role: string;
        emailVerified: boolean;
        affiliationVerified: boolean;
      };
    }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        email: params.email,
        universityMemberId: params.universityMemberId,
        fullName: params.fullName,
        password: params.password,
        otpCode: params.otpCode,
      }),
    });
    return mapBackendAuthSession(raw, params.rememberSession);
  },

  async loginBackend(params: {
    email: string;
    password?: string;
    otpCode?: string;
    adminPortal?: boolean;
    rememberSession?: boolean;
  }): Promise<AuthSession> {
    const raw = await requestJson<{
      token: string;
      user: {
        id: string;
        email: string;
        identifier: string;
        universityMemberId?: string;
        fullName: string;
        role: string;
        emailVerified: boolean;
        affiliationVerified: boolean;
      };
    }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({
        email: params.email,
        password: params.password,
        otpCode: params.otpCode,
        adminPortal: Boolean(params.adminPortal),
      }),
    });
    return mapBackendAuthSession(raw, Boolean(params.rememberSession));
  },

  async resolveQrToken(qrToken: string) {
    return requestJson<{
      checkpointId: string;
      qrToken: string;
      buildingId: string;
      floorId: string;
      floorLevel: number;
      entranceLabelEn: string;
      entranceLabelAr: string;
      checkpointCategory: string;
      mapPointId: string | null;
      routingSupported: boolean;
      physicallyVerified: boolean;
      verificationStatus: string;
    }>('/qr/resolve', {
      method: 'POST',
      body: JSON.stringify({ qrToken }),
    });
  },

  async listCdsQrCheckpoints() {
    return requestJson<
      Array<{
        id: string;
        qrToken: string;
        buildingId: string;
        floorId: string;
        floorLevel: number;
        entranceLabelEn: string;
        entranceLabelAr: string;
        checkpointCategory: string;
        mapPointId: string | null;
        verificationStatus: string;
        physicallyVerified: boolean;
      }>
    >('/qr/cds-checkpoints');
  },

  async createShare(payload: {
    originPointId: string;
    destinationId: string;
    destinationNameEn: string;
    destinationNameAr: string;
    buildingId: string;
    checkpointLabel: string;
    verticalPreference: string;
    totalDistanceMeters: number | null;
  }): Promise<LiveLocationShareSession> {
    const raw = await requestJson<{
      shareId: string;
      revokeToken?: string;
      buildingId: string;
      destinationNameEn: string;
      destinationNameAr: string;
      checkpointLabel: string;
      createdAt: string;
      expiresAt: string;
      totalDistanceMeters?: number | null;
    }>('/share', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    const origin = typeof window !== 'undefined' ? window.location.origin : 'https://badynav.vercel.app';
    return {
      shareId: raw.shareId,
      revokeToken: raw.revokeToken,
      shareUrl: `${origin}/share/${raw.shareId}`,
      consentGranted: true,
      consentTimestamp: raw.createdAt,
      createdAt: raw.createdAt,
      expiresAt: raw.expiresAt,
      lastUpdatedAt: raw.createdAt,
      buildingId: raw.buildingId,
      checkpointLabelEn: raw.checkpointLabel || 'Entrance Checkpoint',
      checkpointLabelAr: raw.checkpointLabel || 'نقطة تحقق المدخل',
      destinationNameEn: raw.destinationNameEn,
      destinationNameAr: raw.destinationNameAr,
      totalDistanceMeters: raw.totalDistanceMeters ?? payload.totalDistanceMeters ?? null,
      status: 'active',
      liveProviderStatus: 'static-route-snapshot-awaiting-backend',
    };
  },

  async getShare(shareId: string): Promise<LiveLocationShareSession> {
    const raw = await requestJson<{
      shareId: string;
      buildingId: string;
      destinationNameEn: string;
      destinationNameAr: string;
      checkpointLabel: string;
      createdAt: string;
      expiresAt: string;
      totalDistanceMeters?: number | null;
    }>(`/share/${encodeURIComponent(shareId)}`);
    const origin = typeof window !== 'undefined' ? window.location.origin : 'https://badynav.vercel.app';
    return {
      shareId: raw.shareId,
      shareUrl: `${origin}/share/${raw.shareId}`,
      consentGranted: true,
      consentTimestamp: raw.createdAt,
      createdAt: raw.createdAt,
      expiresAt: raw.expiresAt,
      lastUpdatedAt: raw.createdAt,
      buildingId: raw.buildingId,
      checkpointLabelEn: raw.checkpointLabel || 'Entrance Checkpoint',
      checkpointLabelAr: raw.checkpointLabel || 'نقطة تحقق المدخل',
      destinationNameEn: raw.destinationNameEn,
      destinationNameAr: raw.destinationNameAr,
      totalDistanceMeters: raw.totalDistanceMeters ?? null,
      status: 'active',
      liveProviderStatus: 'static-route-snapshot-awaiting-backend',
    };
  },

  async revokeShare(shareId: string, revokeToken?: string) {
    return requestJson<{ revoked: boolean; shareId: string }>(
      `/share/${encodeURIComponent(shareId)}`,
      {
        method: 'DELETE',
        headers: revokeToken ? { 'X-Share-Revoke-Token': revokeToken } : undefined,
      },
    );
  },

  async adminListQr() {
    return requestJson<
      Array<{
        id: string;
        qrToken: string;
        buildingId: string;
        floorId: string;
        floorLevel: number;
        entranceLabelEn: string;
        entranceLabelAr: string;
        checkpointCategory: string;
        mapPointId: string | null;
        active: boolean;
        physicallyVerified: boolean;
        verificationStatus: string;
      }>
    >('/admin/qr');
  },

  async adminCreateQr(payload: {
    buildingId: string;
    floorId: string;
    entranceLabelEn: string;
    entranceLabelAr: string;
    checkpointCategory: string;
    mapPointId?: string | null;
  }) {
    return requestJson<{
      id: string;
      qrToken: string;
      buildingId: string;
      floorId: string;
      floorLevel: number;
      entranceLabelEn: string;
      entranceLabelAr: string;
      checkpointCategory: string;
      mapPointId: string | null;
      active: boolean;
      physicallyVerified: boolean;
      verificationStatus: string;
    }>('/admin/qr', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async adminToggleQr(id: string, active: boolean) {
    return requestJson<{ id: string; active: boolean }>(`/admin/qr/${encodeURIComponent(id)}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ active }),
    });
  },

  async adminListUsers() {
    return requestJson<
      Array<{
        id: string;
        email: string;
        universityMemberId: string | null;
        fullName: string;
        role: string;
        emailVerified: boolean;
        affiliationVerified: boolean;
        active: boolean;
        createdAt: string;
      }>
    >('/admin/users');
  },

  async adminUpdateUserRole(id: string, role: 'USER' | 'ADMIN') {
    return requestJson<{ id: string; email: string; role: string }>(
      `/admin/users/${encodeURIComponent(id)}/role`,
      {
        method: 'PATCH',
        body: JSON.stringify({ role }),
      },
    );
  },

  async adminUpdateUserStatus(id: string, patch: { active?: boolean; affiliationVerified?: boolean }) {
    return requestJson<{ id: string; active: boolean; affiliationVerified: boolean }>(
      `/admin/users/${encodeURIComponent(id)}/status`,
      {
        method: 'PATCH',
        body: JSON.stringify(patch),
      },
    );
  },

  async adminListAuditLogs() {
    return requestJson<
      Array<{
        id: string;
        action: string;
        module: string;
        actorEmail: string;
        actorRole: string;
        summaryEn: string;
        summaryAr: string;
        source: string;
        createdAt: string;
      }>
    >('/admin/audit-logs');
  },

  async adminUpdateBuilding(
    id: string,
    patch: {
      operationalStatus?: string;
      active?: boolean;
      latitude?: number;
      longitude?: number;
      photoUrl?: string | null;
    },
  ) {
    cachedCampus = null;
    return requestJson<{ id: string }>(`/admin/buildings/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(patch),
    });
  },

  async adminUpdateFloor(
    floorId: string,
    patch: { floorPlanStatus?: string; floorPlanImageUrl?: string | null; accessible?: boolean },
  ) {
    cachedCampus = null;
    return requestJson<{ id: string }>(`/admin/floors/${encodeURIComponent(floorId)}`, {
      method: 'PATCH',
      body: JSON.stringify(patch),
    });
  },

  async adminCreatePoi(payload: {
    id?: string;
    buildingId: string;
    floorId: string;
    category: string;
    nameEn: string;
    nameAr: string;
    entrancePointIds?: string[];
    verifiedRoomData?: boolean;
  }) {
    cachedCampus = null;
    return requestJson<{ id: string }>('/admin/pois', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async adminDeletePoi(poiId: string) {
    cachedCampus = null;
    return requestJson<{ deleted: boolean; poiId: string }>(
      `/admin/pois/${encodeURIComponent(poiId)}`,
      { method: 'DELETE' },
    );
  },

  async adminPublishGraph(buildingId: string, published: boolean) {
    cachedCampus = null;
    return requestJson<{ id: string; published: boolean; graphStatus: string }>(
      `/admin/graph/${encodeURIComponent(buildingId)}/publish`,
      {
        method: 'POST',
        body: JSON.stringify({ published }),
      },
    );
  },
};

function mapBackendAuthSession(
  raw: {
    token: string;
    user: {
      id: string;
      email: string;
      identifier: string;
      universityMemberId?: string;
      fullName: string;
      role: string;
      emailVerified: boolean;
      affiliationVerified: boolean;
    };
  },
  rememberSession: boolean,
): AuthSession {
  const normalizedRole = raw.user.role.toLowerCase();
  const mappedRole: UserRole =
    normalizedRole === 'super_admin'
      ? 'super_admin'
      : normalizedRole === 'admin'
        ? 'admin'
        : normalizedRole === 'guest'
          ? 'guest'
          : 'user';

  return {
    user: {
      id: raw.user.id,
      identifier: raw.user.identifier || raw.user.email,
      email: raw.user.email,
      fullName: raw.user.fullName,
      role: mappedRole,
      universityMemberId: raw.user.universityMemberId,
      emailOtpVerified: raw.user.emailVerified,
      affiliationVerified: raw.user.affiliationVerified,
      isMockAccount: false,
    },
    token: raw.token,
    issuedAt: new Date().toISOString(),
    rememberSession,
    authMode: 'spring-boot-jwt',
  };
}
