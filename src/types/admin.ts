import type { UserRole } from './auth';
import type { Building, FloorSummary, PointOfInterest } from './campus';
import type { CampusPathEdgeDto } from './javaGraph';
import type { QrCheckpoint } from './qr';

export type AdminModuleKey =
  | 'overview'
  | 'buildings'
  | 'floors'
  | 'pois'
  | 'routes'
  | 'qr'
  | 'monitoring'
  | 'users'
  | 'audit';

export interface AdminUserRecord {
  id: string;
  fullName: string;
  email: string;
  username: string;
  role: UserRole;
  status: 'active' | 'suspended' | 'pending-otp';
  emailOtpStatus: 'verified' | 'pending-backend-otp' | 'unverified';
  provisionedBy: string;
  lastActiveAt: string | null;
}

export interface SystemMetricSnapshot {
  id: string;
  labelEn: string;
  labelAr: string;
  value: string;
  status: 'healthy' | 'warning' | 'pending-backend';
  noteEn: string;
  noteAr: string;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  actorEmail: string;
  actorRole: UserRole;
  module: AdminModuleKey;
  action: string;
  targetId: string;
  summaryEn: string;
  summaryAr: string;
  source: 'mock-session' | 'system-seed';
}

export interface AdminWorkspaceState {
  buildings: Building[];
  floors: FloorSummary[];
  pois: PointOfInterest[];
  segments: CampusPathEdgeDto[];
  checkpoints: QrCheckpoint[];
  users: AdminUserRecord[];
  graphPublished: boolean;
  mapDataVersion: string;
  auditLogs: AuditLogEntry[];
}
