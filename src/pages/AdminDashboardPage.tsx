import { useState } from 'react';
import { MockPhaseBanner } from '@/components/ui';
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
import { adminService } from '@/services';
import type { AdminModuleKey, AdminWorkspaceState } from '@/types';

export function AdminDashboardPage() {
  const { t } = useI18n();
  const { session } = useAppSession();
  const [activeModule, setActiveModule] = useState<AdminModuleKey>('overview');
  const [workspace, setWorkspace] = useState<AdminWorkspaceState>(() =>
    adminService.getWorkspace(),
  );

  const actorEmail = session?.user.email ?? 'admin@badya.mock.local';

  return (
    <AdminLayout activeModule={activeModule} onSelectModule={setActiveModule}>
      <MockPhaseBanner
        tone="gold"
        title={t.admin.modules[activeModule]}
        body={t.admin.phaseWarning}
      />

      {activeModule === 'overview' && (
        <OverviewModule workspace={workspace} onNavigateModule={setActiveModule} />
      )}

      {activeModule === 'buildings' && (
        <BuildingsModule
          buildings={workspace.buildings}
          onUpdateStatus={(id, status) =>
            setWorkspace(adminService.updateBuildingStatus(id, status, actorEmail))
          }
          onEditBuilding={(id, patch) =>
            setWorkspace(adminService.editBuilding(id, patch, actorEmail))
          }
          onAddBuilding={(b) => setWorkspace(adminService.addBuilding(b, actorEmail))}
        />
      )}

      {activeModule === 'floors' && (
        <FloorsModule
          buildings={workspace.buildings}
          floors={workspace.floors}
          onToggleAccessibility={(floorId) =>
            setWorkspace(adminService.toggleFloorAccessibility(floorId, actorEmail))
          }
          onUpdateFloorPlan={(floorId, dataUrl) =>
            setWorkspace(adminService.updateFloorPlanAsset(floorId, dataUrl, actorEmail))
          }
        />
      )}

      {activeModule === 'pois' && (
        <PoisModule
          buildings={workspace.buildings}
          pois={workspace.pois}
          onAddPoi={(poi) => setWorkspace(adminService.addPoi(poi, actorEmail))}
          onEditPoi={(poiId, patch) =>
            setWorkspace(adminService.editPoi(poiId, patch, actorEmail))
          }
          onRemovePoi={(poiId) =>
            setWorkspace(adminService.removePoi(poiId, actorEmail))
          }
          onToggleAvailability={(poiId) =>
            setWorkspace(adminService.togglePoiAvailability(poiId, actorEmail))
          }
        />
      )}

      {activeModule === 'routes' && (
        <RoutesModule
          segments={workspace.segments}
          graphPublished={workspace.graphPublished}
          onToggleSegment={(segId) =>
            setWorkspace(adminService.toggleSegmentAvailability(segId, actorEmail))
          }
          onPublishAction={(publish) => {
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
          onAddCheckpoint={(cp) =>
            setWorkspace(adminService.addQrCheckpoint(cp, actorEmail))
          }
          onToggleStatus={(cpId) =>
            setWorkspace(adminService.toggleQrCheckpointStatus(cpId, actorEmail))
          }
        />
      )}

      {activeModule === 'monitoring' && (
        <MonitoringModule
          workspace={workspace}
          onResetWorkspace={() => setWorkspace(adminService.resetWorkspace())}
        />
      )}

      {activeModule === 'users' && (
        <UsersModule
          users={workspace.users}
          actorEmail={actorEmail}
          onAddUser={(u) => setWorkspace(adminService.addProvisionedUser(u, actorEmail))}
          onUpdateUser={(id, role, status) =>
            setWorkspace(adminService.updateUserRoleAndStatus(id, role, status, actorEmail))
          }
        />
      )}

      {activeModule === 'audit' && <AuditLogsModule logs={workspace.auditLogs} />}
    </AdminLayout>
  );
}
