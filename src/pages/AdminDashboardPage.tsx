import { useCallback, useEffect, useState } from 'react';
import { MockPhaseBanner } from '@/components/ui';
import { appEnv } from '@/config/env';
import { AuditLogsModule } from '@/features/admin/AuditLogsModule';
import { BuildingsModule } from '@/features/admin/BuildingsModule';
import { FloorsModule } from '@/features/admin/FloorsModule';
import { MonitoringModule } from '@/features/admin/MonitoringModule';
import { OverviewModule } from '@/features/admin/OverviewModule';
import { PoisModule } from '@/features/admin/PoisModule';
import { QrModule } from '@/features/admin/QrModule';
import { RoutesModule } from '@/features/admin/RoutesModule';
import { UsersModule } from '@/features/admin/UsersModule';
import { useAppSession, useI18n } from '@/hooks';
import { AdminLayout } from '@/layouts/AdminLayout';
import { adminService, routingService, springBootService } from '@/services';
import type {
  AdminModuleKey,
  AdminUserRecord,
  AdminWorkspaceState,
  AuditLogEntry,
  FloorLevelCode,
  QrCheckpoint,
  QrCheckpointCategory,
  UserRole,
} from '@/types';

function mapFloorLevel(level: number): FloorLevelCode {
  if (level === 1) return 'first';
  if (level === 2) return 'second';
  return 'ground';
}

const EMPTY_BACKEND_WORKSPACE: AdminWorkspaceState = {
  buildings: [],
  floors: [],
  pois: [],
  segments: [],
  checkpoints: [],
  users: [],
  graphPublished: false,
  mapDataVersion: 'backend-loading',
  auditLogs: [],
};

export function AdminDashboardPage() {
  const { t, pickText } = useI18n();
  const { session } = useAppSession();
  const [activeModule, setActiveModule] = useState<AdminModuleKey>('overview');
  const [workspace, setWorkspace] = useState<AdminWorkspaceState>(() =>
    appEnv.isBackendConfigured ? EMPTY_BACKEND_WORKSPACE : adminService.getWorkspace(),
  );
  const [loadingWorkspace, setLoadingWorkspace] = useState(appEnv.isBackendConfigured);
  const [backendError, setBackendError] = useState<string | null>(null);
  const [validNodeIds, setValidNodeIds] = useState<string[] | undefined>(undefined);

  const actorEmail = session?.user.email ?? 'admin@badya.mock.local';

  const loadBackendAdminData = useCallback(async () => {
    if (!appEnv.isBackendConfigured) return;
    setLoadingWorkspace(true);
    try {
      const [qrList, userList, auditList, campusData] = await Promise.all([
        springBootService.adminListQr(),
        springBootService.adminListUsers(),
        springBootService.adminListAuditLogs(),
        springBootService.getCampus(),
      ]);
      routingService.setBackendGraph(campusData.graph);
      setValidNodeIds(campusData.graph.points.map((p) => p.id));

      const mappedQrs: QrCheckpoint[] = qrList.map((q) => ({
        id: q.id,
        qrToken: q.qrToken,
        buildingId: q.buildingId,
        floorLevel: mapFloorLevel(q.floorLevel),
        category: q.checkpointCategory as QrCheckpointCategory,
        label: { en: q.entranceLabelEn, ar: q.entranceLabelAr },
        isActive: q.active,
        isMockSample: !q.physicallyVerified,
        linkedMapPointId: q.mapPointId,
      }));

      const mappedUsers: AdminUserRecord[] = userList.map((u) => {
        const lowerRole = u.role.toLowerCase();
        const role: UserRole =
          lowerRole === 'super_admin' ? 'super_admin' : lowerRole === 'admin' ? 'admin' : 'user';
        return {
          id: u.id,
          fullName: u.fullName,
          email: u.email,
          username: u.universityMemberId || u.email.split('@')[0] || 'user',
          role,
          status: !u.active ? 'suspended' : u.emailVerified ? 'active' : 'pending-otp',
          emailOtpStatus: u.emailVerified ? 'verified' : 'unverified',
          provisionedBy: u.affiliationVerified ? 'affiliation-verified' : 'affiliation-pending',
          lastActiveAt: u.createdAt,
        };
      });

      const mappedLogs: AuditLogEntry[] = auditList.map((log) => {
        const lowerRole = log.actorRole?.toLowerCase() ?? 'admin';
        const actorRole: UserRole =
          lowerRole === 'super_admin'
            ? 'super_admin'
            : lowerRole === 'admin'
              ? 'admin'
              : lowerRole === 'user'
                ? 'user'
                : 'admin';
        return {
          id: log.id,
          timestamp: log.createdAt,
          actorEmail: log.actorEmail,
          actorRole,
          module: (log.module as AdminModuleKey) || 'overview',
          action: log.action,
          targetId: log.id,
          summaryEn: log.summaryEn,
          summaryAr: log.summaryAr,
          source:
            log.source === 'system-seed' ||
            log.source === 'MIGRATION' ||
            log.source === 'SUPER_ADMIN_BOOTSTRAP'
              ? 'system-seed'
              : 'mock-session',
        };
      });

      setWorkspace((prev) => ({
        ...prev,
        buildings: campusData.buildings,
        floors: campusData.buildings.flatMap((b) => b.floors),
        pois: campusData.pois,
        segments: campusData.graph.segments,
        checkpoints: mappedQrs,
        users: mappedUsers,
        graphPublished: campusData.graph.published,
        mapDataVersion: campusData.graph.version,
        auditLogs: mappedLogs,
      }));
      setBackendError(null);
    } catch (err: unknown) {
      setBackendError(
        err instanceof Error ? err.message : 'Unable to sync backend administration workspace.',
      );
    } finally {
      setLoadingWorkspace(false);
    }
  }, []);

  useEffect(() => {
    if (!appEnv.isBackendConfigured) return;
    let active = true;
    void Promise.resolve().then(() => {
      if (active) {
        return loadBackendAdminData();
      }
      return undefined;
    });
    return () => {
      active = false;
    };
  }, [loadBackendAdminData]);

  return (
    <AdminLayout activeModule={activeModule} onSelectModule={setActiveModule}>
      <MockPhaseBanner
        tone={appEnv.isBackendConfigured ? 'banner' : 'gold'}
        title={t.admin.modules[activeModule]}
        body={
          appEnv.isBackendConfigured
            ? pickText({
                en: 'Connected to Spring Boot PostgreSQL API with RBAC enforcement and persistent audit logging.',
                ar: 'متصل بخادم Spring Boot وقاعدة بيانات PostgreSQL مع تطبيق الصلاحيات وسجل التدقيق.',
              })
            : t.admin.phaseWarning
        }
      />

      {loadingWorkspace && (
        <div className="rounded-xl border border-[#D3C7B4] bg-[#FAF7F2] px-4 py-3 text-xs font-medium text-[#5D5247]">
          {pickText({
            en: 'Loading Spring Boot administration workspace...',
            ar: 'جاري تحميل لوحة الإدارة من الخادم...',
          })}
        </div>
      )}

      {backendError && (
        <div className="rounded-xl border border-[#F0C8C5] bg-[#F9EBE9] px-4 py-3 text-xs font-medium text-[#9D2E27]">
          {backendError}
        </div>
      )}

      {activeModule === 'overview' && (
        <OverviewModule workspace={workspace} onNavigateModule={setActiveModule} />
      )}

      {activeModule === 'buildings' && (
        <BuildingsModule
          buildings={workspace.buildings}
          onUpdateStatus={(id, status) => {
            if (appEnv.isBackendConfigured) {
              void springBootService
                .adminUpdateBuilding(id, { operationalStatus: status })
                .then(() => loadBackendAdminData())
                .catch((err: unknown) =>
                  setBackendError(err instanceof Error ? err.message : 'Building update failed.'),
                );
              return;
            }
            setWorkspace(adminService.updateBuildingStatus(id, status, actorEmail));
          }}
          onEditBuilding={(id, patch) => {
            if (appEnv.isBackendConfigured) {
              void springBootService
                .adminUpdateBuilding(id, {
                  active: patch.isActive,
                  latitude: patch.latitude ?? undefined,
                  longitude: patch.longitude ?? undefined,
                  photoUrl: patch.photoUrl,
                })
                .then(() => loadBackendAdminData())
                .catch((err: unknown) =>
                  setBackendError(err instanceof Error ? err.message : 'Building edit failed.'),
                );
              return;
            }
            setWorkspace(adminService.editBuilding(id, patch, actorEmail));
          }}
          onAddBuilding={(b) => {
            if (appEnv.isBackendConfigured) {
              setBackendError(
                pickText({
                  en: 'Official campus buildings are managed via database migrations.',
                  ar: 'تُدار مباني الحرم الرسمية عبر ترحيلات قاعدة البيانات.',
                }),
              );
              return;
            }
            setWorkspace(adminService.addBuilding(b, actorEmail));
          }}
        />
      )}

      {activeModule === 'floors' && (
        <FloorsModule
          buildings={workspace.buildings}
          floors={workspace.floors}
          onToggleAccessibility={(floorId) => {
            if (appEnv.isBackendConfigured) {
              const target = workspace.floors.find((f) => f.id === floorId);
              if (!target) return;
              void springBootService
                .adminUpdateFloor(floorId, { accessible: !target.isAccessible })
                .then(() => loadBackendAdminData())
                .catch((err: unknown) =>
                  setBackendError(err instanceof Error ? err.message : 'Floor update failed.'),
                );
              return;
            }
            setWorkspace(adminService.toggleFloorAccessibility(floorId, actorEmail));
          }}
          onUpdateFloorPlan={(floorId, dataUrl) => {
            if (appEnv.isBackendConfigured) {
              void springBootService
                .adminUpdateFloor(floorId, {
                  floorPlanStatus: 'schematic-only',
                  floorPlanImageUrl: dataUrl,
                })
                .then(() => loadBackendAdminData())
                .catch((err: unknown) =>
                  setBackendError(err instanceof Error ? err.message : 'Floor plan update failed.'),
                );
              return;
            }
            setWorkspace(adminService.updateFloorPlanAsset(floorId, dataUrl, actorEmail));
          }}
        />
      )}

      {activeModule === 'pois' && (
        <PoisModule
          buildings={workspace.buildings}
          pois={workspace.pois}
          onAddPoi={(poi) => {
            if (appEnv.isBackendConfigured) {
              void springBootService
                .adminCreatePoi({
                  id: poi.id,
                  buildingId: poi.buildingId,
                  floorId: poi.floorId ?? `${poi.buildingId}-ground`,
                  category: poi.category,
                  nameEn: poi.name.en,
                  nameAr: poi.name.ar,
                  entrancePointIds: poi.linkedMapPointId ? [poi.linkedMapPointId] : [],
                  verifiedRoomData: poi.isVerifiedRoomData,
                })
                .then(() => loadBackendAdminData())
                .catch((err: unknown) =>
                  setBackendError(err instanceof Error ? err.message : 'Failed to create POI.'),
                );
              return;
            }
            setWorkspace(adminService.addPoi(poi, actorEmail));
          }}
          onEditPoi={(poiId, patch) => {
            if (appEnv.isBackendConfigured) {
              setBackendError(
                pickText({
                  en: 'To modify a backend POI, remove and recreate it with verified entrance points.',
                  ar: 'لتعديل نقطة اهتمام في الخادم، احذفها وأعد إنشاءها بنقاط الدخول المعتمدة.',
                }),
              );
              return;
            }
            setWorkspace(adminService.editPoi(poiId, patch, actorEmail));
          }}
          onRemovePoi={(poiId) => {
            if (appEnv.isBackendConfigured) {
              void springBootService
                .adminDeletePoi(poiId)
                .then(() => loadBackendAdminData())
                .catch((err: unknown) =>
                  setBackendError(err instanceof Error ? err.message : 'Failed to delete POI.'),
                );
              return;
            }
            setWorkspace(adminService.removePoi(poiId, actorEmail));
          }}
          onToggleAvailability={(poiId) => {
            if (appEnv.isBackendConfigured) {
              return;
            }
            setWorkspace(adminService.togglePoiAvailability(poiId, actorEmail));
          }}
        />
      )}

      {activeModule === 'routes' && (
        <RoutesModule
          segments={workspace.segments}
          graphPublished={workspace.graphPublished}
          onToggleSegment={(segId) => {
            if (appEnv.isBackendConfigured) {
              return;
            }
            setWorkspace(adminService.toggleSegmentAvailability(segId, actorEmail));
          }}
          onPublishAction={(publish) => {
            if (appEnv.isBackendConfigured) {
              void springBootService
                .adminPublishGraph('computing-data-science', publish)
                .then(() => loadBackendAdminData())
                .catch((err: unknown) =>
                  setBackendError(
                    err instanceof Error ? err.message : 'Graph publication check blocked.',
                  ),
                );
              return {
                isValid: false,
                nodeCount: validNodeIds?.length ?? workspace.segments.length,
                activeEdgeCount: workspace.segments.filter((s) => s.isAvailable).length,
                disconnectedNodeIds: [],
                invalidWeightEdgeIds: [],
                errors: [
                  'Provisional CDS graph publication is validated and enforced by Spring Boot.',
                ],
              };
            }
            const res = adminService.setGraphPublished(publish, actorEmail);
            setWorkspace(res.state);
            return res.validation;
          }}
        />
      )}

      {activeModule === 'qr' && (
        <QrModule
          buildings={workspace.buildings}
          checkpoints={workspace.checkpoints}
          validNodeIds={validNodeIds}
          onAddCheckpoint={async (cp) => {
            if (appEnv.isBackendConfigured) {
              try {
                await springBootService.adminCreateQr({
                  buildingId: cp.buildingId,
                  floorId: `${cp.buildingId}-${cp.floorLevel}`,
                  entranceLabelEn: cp.label.en,
                  entranceLabelAr: cp.label.ar,
                  checkpointCategory: cp.category,
                  mapPointId: cp.linkedMapPointId,
                });
                await loadBackendAdminData();
              } catch (err: unknown) {
                setBackendError(err instanceof Error ? err.message : 'Failed to create QR checkpoint.');
              }
              return;
            }
            setWorkspace(adminService.addQrCheckpoint(cp, actorEmail));
          }}
          onToggleStatus={async (cpId) => {
            if (appEnv.isBackendConfigured) {
              const target = workspace.checkpoints.find((c) => c.id === cpId);
              if (!target) return;
              try {
                await springBootService.adminToggleQr(cpId, !target.isActive);
                await loadBackendAdminData();
              } catch (err: unknown) {
                setBackendError(err instanceof Error ? err.message : 'Failed to toggle QR status.');
              }
              return;
            }
            setWorkspace(adminService.toggleQrCheckpointStatus(cpId, actorEmail));
          }}
        />
      )}

      {activeModule === 'monitoring' && (
        <MonitoringModule
          workspace={workspace}
          onResetWorkspace={() => {
            if (appEnv.isBackendConfigured) {
              void loadBackendAdminData();
              return;
            }
            setWorkspace(adminService.resetWorkspace());
          }}
        />
      )}

      {activeModule === 'users' && (
        <UsersModule
          users={workspace.users}
          actorEmail={actorEmail}
          actorRole={session?.user.role}
          backendMode={appEnv.isBackendConfigured}
          onAddUser={(u) => setWorkspace(adminService.addProvisionedUser(u, actorEmail))}
          onUpdateUser={(id, role, status) => {
            if (appEnv.isBackendConfigured) {
              const current = workspace.users.find((u) => u.id === id);
              void (async () => {
                try {
                  if (current && current.role !== role && (role === 'admin' || role === 'user')) {
                    await springBootService.adminUpdateUserRole(
                      id,
                      role === 'admin' ? 'ADMIN' : 'USER',
                    );
                  }
                  if (current && current.status !== status) {
                    await springBootService.adminUpdateUserStatus(id, {
                      active: status !== 'suspended',
                    });
                  }
                  await loadBackendAdminData();
                } catch (err: unknown) {
                  setBackendError(err instanceof Error ? err.message : 'User update failed.');
                }
              })();
              return;
            }
            setWorkspace(adminService.updateUserRoleAndStatus(id, role, status, actorEmail));
          }}
          onVerifyAffiliation={async (id, verified) => {
            if (!appEnv.isBackendConfigured) return;
            try {
              await springBootService.adminUpdateUserStatus(id, { affiliationVerified: verified });
              await loadBackendAdminData();
            } catch (err: unknown) {
              setBackendError(err instanceof Error ? err.message : 'Affiliation verification update failed.');
            }
          }}
        />
      )}

      {activeModule === 'audit' && <AuditLogsModule logs={workspace.auditLogs} />}
    </AdminLayout>
  );
}
