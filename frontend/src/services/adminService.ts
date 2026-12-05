import { STORAGE_KEYS } from '@/config/constants';
import { PROTOTYPE_SIMULATION_GRAPH } from '@/mocks/campusData';
import { INITIAL_MOCK_ADMIN_WORKSPACE } from '@/mocks/mockAdminData';
import type {
  AdminModuleKey,
  AdminUserRecord,
  AdminWorkspaceState,
  AuditLogEntry,
  Building,
  CampusPathEdgeDto,
  FloorSummary,
  GraphValidationReport,
  PointOfInterest,
  QrCheckpoint,
  UserRole,
} from '@/types';
import { readStorageJson, writeStorageJson } from '@/utils/storage';

function cloneInitialWorkspace(): AdminWorkspaceState {
  return {
    buildings: INITIAL_MOCK_ADMIN_WORKSPACE.buildings.map((b) => ({
      ...b,
      floors: b.floors.map((f) => ({ ...f })),
      entrances: b.entrances.map((e) => ({ ...e })),
      coordinates: { ...b.coordinates },
    })),
    floors: INITIAL_MOCK_ADMIN_WORKSPACE.floors.map((f) => ({ ...f })),
    pois: INITIAL_MOCK_ADMIN_WORKSPACE.pois.map((p) => ({ ...p })),
    segments: INITIAL_MOCK_ADMIN_WORKSPACE.segments.map((s) => ({ ...s })),
    checkpoints: INITIAL_MOCK_ADMIN_WORKSPACE.checkpoints.map((c) => ({ ...c })),
    users: INITIAL_MOCK_ADMIN_WORKSPACE.users.map((u) => ({ ...u })),
    graphPublished: INITIAL_MOCK_ADMIN_WORKSPACE.graphPublished,
    mapDataVersion: INITIAL_MOCK_ADMIN_WORKSPACE.mapDataVersion,
    auditLogs: INITIAL_MOCK_ADMIN_WORKSPACE.auditLogs.map((a) => ({ ...a })),
  };
}

function loadWorkspace(): AdminWorkspaceState {
  const persisted = readStorageJson<AdminWorkspaceState>(STORAGE_KEYS.adminWorkspace);
  if (
    !persisted ||
    !Array.isArray(persisted.buildings) ||
    persisted.buildings.length === 0 ||
    !persisted.buildings[0]?.coordinates
  ) {
    return cloneInitialWorkspace();
  }
  return persisted;
}

function saveWorkspace(state: AdminWorkspaceState): AdminWorkspaceState {
  writeStorageJson(STORAGE_KEYS.adminWorkspace, state);
  return state;
}

function createAuditEntry(
  actorEmail: string,
  actorRole: UserRole,
  module: AdminModuleKey,
  action: string,
  targetId: string,
  summaryEn: string,
  summaryAr: string,
): AuditLogEntry {
  return {
    id: `audit-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    timestamp: new Date().toISOString(),
    actorEmail,
    actorRole,
    module,
    action,
    targetId,
    summaryEn,
    summaryAr,
    source: 'mock-session',
  };
}

export function validateGraphSegments(segments: CampusPathEdgeDto[]): GraphValidationReport {
  const nodes = PROTOTYPE_SIMULATION_GRAPH.points.filter((p) => p.isAvailable);
  const nodeIds = new Set(nodes.map((n) => n.id));
  const activeEdges = segments.filter((s) => s.isAvailable);
  const invalidWeightEdgeIds: string[] = [];
  const adj = new Map<string, Set<string>>();

  for (const id of nodeIds) {
    adj.set(id, new Set());
  }

  for (const seg of activeEdges) {
    if (seg.distanceMeters === null || seg.distanceMeters < 0) {
      invalidWeightEdgeIds.push(seg.id);
    }
    if (nodeIds.has(seg.fromPointId) && nodeIds.has(seg.toPointId)) {
      adj.get(seg.fromPointId)?.add(seg.toPointId);
      if (seg.bidirectional) {
        adj.get(seg.toPointId)?.add(seg.fromPointId);
      }
    }
  }

  const visited = new Set<string>();
  const firstNode = nodes[0]?.id;
  if (firstNode) {
    const queue = [firstNode];
    visited.add(firstNode);
    while (queue.length > 0) {
      const curr = queue.shift()!;
      for (const next of adj.get(curr) ?? []) {
        if (!visited.has(next)) {
          visited.add(next);
          queue.push(next);
        }
      }
    }
  }

  const disconnectedNodeIds = [...nodeIds].filter((id) => !visited.has(id));
  const errors: string[] = [];
  if (activeEdges.length === 0) {
    errors.push('No active path segments are enabled.');
  }
  if (invalidWeightEdgeIds.length > 0) {
    errors.push(`Invalid segment distance weights on: ${invalidWeightEdgeIds.join(', ')}`);
  }
  if (disconnectedNodeIds.length > 0) {
    errors.push(`Disconnected graph nodes detected: ${disconnectedNodeIds.join(', ')}`);
  }

  return {
    isValid: errors.length === 0,
    nodeCount: nodeIds.size,
    activeEdgeCount: activeEdges.length,
    disconnectedNodeIds,
    invalidWeightEdgeIds,
    errors,
  };
}

export const adminService = {
  getWorkspace(): AdminWorkspaceState {
    return loadWorkspace();
  },

  resetWorkspace(): AdminWorkspaceState {
    return saveWorkspace(cloneInitialWorkspace());
  },

  updateBuildingStatus(
    buildingId: string,
    status: Building['status'],
    actorEmail: string,
  ): AdminWorkspaceState {
    const state = loadWorkspace();
    const buildings = state.buildings.map((b) =>
      b.id === buildingId ? { ...b, status, isActive: status === 'operational' } : b,
    );
    const entry = createAuditEntry(
      actorEmail,
      'admin',
      'buildings',
      'UPDATE_BUILDING_STATUS',
      buildingId,
      `Set building ${buildingId} status to ${status}.`,
      `تحديث حالة المبنى ${buildingId} إلى ${status}.`,
    );
    return saveWorkspace({ ...state, buildings, auditLogs: [entry, ...state.auditLogs] });
  },

  editBuilding(
    buildingId: string,
    patch: {
      nameEn: string;
      nameAr: string;
      latitude: number | null;
      longitude: number | null;
      photoUrl: string | null;
      isActive: boolean;
    },
    actorEmail: string,
  ): AdminWorkspaceState {
    const state = loadWorkspace();
    const hasCoords = patch.latitude !== null && patch.longitude !== null;
    const buildings = state.buildings.map((b) =>
      b.id === buildingId
        ? {
            ...b,
            name: { en: patch.nameEn, ar: patch.nameAr },
            isActive: patch.isActive,
            status: patch.isActive ? ('operational' as const) : ('restricted' as const),
            coordinates: {
              latitude: patch.latitude,
              longitude: patch.longitude,
              status: hasCoords ? ('verified' as const) : ('pending-survey' as const),
            },
            photoUrl: patch.photoUrl,
            photoStatus: patch.photoUrl ? ('provided' as const) : ('pending-supply' as const),
          }
        : b,
    );
    const entry = createAuditEntry(
      actorEmail,
      'admin',
      'buildings',
      'EDIT_BUILDING_RECORD',
      buildingId,
      `Updated metadata/coordinates for building ${buildingId}.`,
      `تحديث بيانات وإحداثيات المبنى ${buildingId}.`,
    );
    return saveWorkspace({ ...state, buildings, auditLogs: [entry, ...state.auditLogs] });
  },

  addBuilding(building: Building, actorEmail: string): AdminWorkspaceState {
    const state = loadWorkspace();
    const entry = createAuditEntry(
      actorEmail,
      'admin',
      'buildings',
      'CREATE_BUILDING',
      building.id,
      `Added building record "${building.name.en}" (${building.code}).`,
      `تمت إضافة سجل مبنى "${building.name.ar}" (${building.code}).`,
    );
    return saveWorkspace({
      ...state,
      buildings: [...state.buildings, building],
      floors: [...state.floors, ...building.floors],
      auditLogs: [entry, ...state.auditLogs],
    });
  },

  toggleFloorAccessibility(floorId: string, actorEmail: string): AdminWorkspaceState {
    const state = loadWorkspace();
    const floors: FloorSummary[] = state.floors.map((f) =>
      f.id === floorId ? { ...f, isAccessible: !f.isAccessible } : f,
    );
    const buildings = state.buildings.map((b) => ({
      ...b,
      floors: b.floors.map((f) => (f.id === floorId ? { ...f, isAccessible: !f.isAccessible } : f)),
    }));
    const entry = createAuditEntry(
      actorEmail,
      'admin',
      'floors',
      'TOGGLE_FLOOR_ACCESSIBILITY',
      floorId,
      `Toggled accessibility availability for floor ${floorId}.`,
      `تغيير حالة إتاحة الوصول للطابق ${floorId}.`,
    );
    return saveWorkspace({ ...state, floors, buildings, auditLogs: [entry, ...state.auditLogs] });
  },

  updateFloorPlanAsset(
    floorId: string,
    floorPlanImageUrl: string | null,
    actorEmail: string,
  ): AdminWorkspaceState {
    const state = loadWorkspace();
    const nextStatus: FloorSummary['floorPlanStatus'] = floorPlanImageUrl
      ? 'schematic-only'
      : 'pending-supply';
    const floors = state.floors.map((f) =>
      f.id === floorId ? { ...f, floorPlanImageUrl, floorPlanStatus: nextStatus } : f,
    );
    const buildings = state.buildings.map((b) => ({
      ...b,
      floors: b.floors.map((f) =>
        f.id === floorId ? { ...f, floorPlanImageUrl, floorPlanStatus: nextStatus } : f,
      ),
    }));
    const entry = createAuditEntry(
      actorEmail,
      'admin',
      'floors',
      'UPDATE_FLOOR_PLAN_ASSET',
      floorId,
      floorPlanImageUrl
        ? `Attached prototype floor-plan preview asset to ${floorId}.`
        : `Cleared floor-plan asset on ${floorId}.`,
      floorPlanImageUrl
        ? `إرفاق معاينة مخطط الطابق ${floorId}.`
        : `إزالة مخطط الطابق ${floorId}.`,
    );
    return saveWorkspace({ ...state, floors, buildings, auditLogs: [entry, ...state.auditLogs] });
  },

  addPoi(poi: PointOfInterest, actorEmail: string): AdminWorkspaceState {
    const state = loadWorkspace();
    const entry = createAuditEntry(
      actorEmail,
      'admin',
      'pois',
      'CREATE_POI',
      poi.id,
      `Added POI "${poi.name.en}" under ${poi.buildingId}.`,
      `تمت إضافة مرفق "${poi.name.ar}" داخل ${poi.buildingId}.`,
    );
    return saveWorkspace({
      ...state,
      pois: [poi, ...state.pois],
      auditLogs: [entry, ...state.auditLogs],
    });
  },

  editPoi(
    poiId: string,
    patch: {
      nameEn: string;
      nameAr: string;
      buildingId: string;
      floorId: string | null;
      linkedMapPointId: string | null;
      photoUrl: string | null;
    },
    actorEmail: string,
  ): AdminWorkspaceState {
    const state = loadWorkspace();
    const pois = state.pois.map((p) =>
      p.id === poiId
        ? {
            ...p,
            name: { en: patch.nameEn, ar: patch.nameAr },
            buildingId: patch.buildingId,
            floorId: patch.floorId,
            linkedMapPointId: patch.linkedMapPointId,
            photoUrl: patch.photoUrl,
          }
        : p,
    );
    const entry = createAuditEntry(
      actorEmail,
      'admin',
      'pois',
      'EDIT_POI',
      poiId,
      `Updated POI ${poiId} (${patch.nameEn}).`,
      `تحديث بيانات المرفق ${poiId} (${patch.nameAr}).`,
    );
    return saveWorkspace({ ...state, pois, auditLogs: [entry, ...state.auditLogs] });
  },

  removePoi(poiId: string, actorEmail: string): AdminWorkspaceState {
    const state = loadWorkspace();
    const pois = state.pois.filter((p) => p.id !== poiId);
    const entry = createAuditEntry(
      actorEmail,
      'admin',
      'pois',
      'DELETE_POI',
      poiId,
      `Removed POI ${poiId} from prototype directory.`,
      `حذف المرفق ${poiId} من الدليل التجريبي.`,
    );
    return saveWorkspace({ ...state, pois, auditLogs: [entry, ...state.auditLogs] });
  },

  togglePoiAvailability(poiId: string, actorEmail: string): AdminWorkspaceState {
    const state = loadWorkspace();
    const pois = state.pois.map((p) => {
      if (p.id !== poiId) return p;
      const nextAvailability: PointOfInterest['availability'] =
        p.availability === 'unavailable' ? 'available' : 'unavailable';
      return { ...p, availability: nextAvailability };
    });
    const entry = createAuditEntry(
      actorEmail,
      'admin',
      'pois',
      'TOGGLE_POI_AVAILABILITY',
      poiId,
      `Updated availability state for POI ${poiId}.`,
      `تم تحديث حالة توفر المرفق ${poiId}.`,
    );
    return saveWorkspace({ ...state, pois, auditLogs: [entry, ...state.auditLogs] });
  },

  toggleSegmentAvailability(segmentId: string, actorEmail: string): AdminWorkspaceState {
    const state = loadWorkspace();
    const segments: CampusPathEdgeDto[] = state.segments.map((s) =>
      s.id === segmentId ? { ...s, isAvailable: !s.isAvailable } : s,
    );
    const validation = validateGraphSegments(segments);
    const graphPublished = validation.isValid ? state.graphPublished : false;
    const entry = createAuditEntry(
      actorEmail,
      'admin',
      'routes',
      'TOGGLE_SEGMENT_AVAILABILITY',
      segmentId,
      `Updated route segment ${segmentId} availability.`,
      `تم تحديث حالة توفر مقطع المسار ${segmentId}.`,
    );
    return saveWorkspace({
      ...state,
      segments,
      graphPublished,
      auditLogs: [entry, ...state.auditLogs],
    });
  },

  setGraphPublished(publish: boolean, actorEmail: string): {
    state: AdminWorkspaceState;
    validation: GraphValidationReport;
  } {
    const state = loadWorkspace();
    const validation = validateGraphSegments(state.segments);
    if (publish && !validation.isValid) {
      const rejected = createAuditEntry(
        actorEmail,
        'admin',
        'routes',
        'REJECT_INVALID_GRAPH_PUBLISH',
        'prototype-graph',
        `Blocked graph publish due to validation errors: ${validation.errors.join(' ')}`,
        `تم منع نشر الشبكة لوجود أخطاء أو نقاط غير متصلة.`,
      );
      return {
        state: saveWorkspace({ ...state, graphPublished: false, auditLogs: [rejected, ...state.auditLogs] }),
        validation,
      };
    }

    const entry = createAuditEntry(
      actorEmail,
      'admin',
      'routes',
      publish ? 'PUBLISH_PROTOTYPE_GRAPH' : 'UNPUBLISH_PROTOTYPE_GRAPH',
      'prototype-graph',
      publish
        ? 'Validated and marked prototype graph ready for preview.'
        : 'Unpublished prototype graph.',
      publish ? 'تم التحقق ونشر الشبكة التجريبية للمعاينة.' : 'تم إيقاف نشر الشبكة التجريبية.',
    );
    return {
      state: saveWorkspace({
        ...state,
        graphPublished: publish,
        auditLogs: [entry, ...state.auditLogs],
      }),
      validation,
    };
  },

  addQrCheckpoint(checkpoint: QrCheckpoint, actorEmail: string): AdminWorkspaceState {
    const state = loadWorkspace();
    const entry = createAuditEntry(
      actorEmail,
      'admin',
      'qr',
      'CREATE_QR_CHECKPOINT',
      checkpoint.id,
      `Created prototype QR checkpoint ${checkpoint.qrToken}.`,
      `تم إنشاء نقطة QR تجريبية ${checkpoint.qrToken}.`,
    );
    return saveWorkspace({
      ...state,
      checkpoints: [checkpoint, ...state.checkpoints],
      auditLogs: [entry, ...state.auditLogs],
    });
  },

  toggleQrCheckpointStatus(checkpointId: string, actorEmail: string): AdminWorkspaceState {
    const state = loadWorkspace();
    const checkpoints = state.checkpoints.map((c) =>
      c.id === checkpointId ? { ...c, isActive: !c.isActive } : c,
    );
    const entry = createAuditEntry(
      actorEmail,
      'admin',
      'qr',
      'TOGGLE_QR_CHECKPOINT',
      checkpointId,
      `Toggled active status for QR checkpoint ${checkpointId}.`,
      `تغيير حالة تفعيل رمز QR ${checkpointId}.`,
    );
    return saveWorkspace({ ...state, checkpoints, auditLogs: [entry, ...state.auditLogs] });
  },

  addProvisionedUser(user: AdminUserRecord, actorEmail: string): AdminWorkspaceState {
    const state = loadWorkspace();
    const entry = createAuditEntry(
      actorEmail,
      'admin',
      'users',
      'PROVISION_USER_RECORD',
      user.id,
      `Provisioned mock user record ${user.email} (role: ${user.role}).`,
      `تم إنشاء سجل مستخدم تجريبي ${user.email} (الدور: ${user.role}).`,
    );
    return saveWorkspace({
      ...state,
      users: [user, ...state.users],
      auditLogs: [entry, ...state.auditLogs],
    });
  },

  updateUserRoleAndStatus(
    userId: string,
    role: UserRole,
    status: AdminUserRecord['status'],
    actorEmail: string,
  ): AdminWorkspaceState {
    const state = loadWorkspace();
    const users = state.users.map((u) => (u.id === userId ? { ...u, role, status } : u));
    const entry = createAuditEntry(
      actorEmail,
      'admin',
      'users',
      'UPDATE_USER_ROLE_STATUS',
      userId,
      `Updated user ${userId} to role=${role}, status=${status}.`,
      `تحديث المستخدم ${userId} إلى الدور ${role} والحالة ${status}.`,
    );
    return saveWorkspace({ ...state, users, auditLogs: [entry, ...state.auditLogs] });
  },
};
