import { OFFICIAL_CAMPUS_BUILDINGS } from '@/config/buildings';
import type { AdminWorkspaceState, SystemMetricSnapshot } from '@/types';
import { MOCK_CAMPUS_POIS, PROTOTYPE_SIMULATION_GRAPH } from './campusData';
import { MOCK_QR_CHECKPOINTS } from './mockQrSamples';

export const INITIAL_MOCK_ADMIN_WORKSPACE: AdminWorkspaceState = {
  buildings: OFFICIAL_CAMPUS_BUILDINGS.map((b) => ({
    ...b,
    floors: b.floors.map((f) => ({ ...f })),
    entrances: b.entrances.map((e) => ({ ...e })),
    coordinates: { ...b.coordinates },
  })),
  floors: OFFICIAL_CAMPUS_BUILDINGS.flatMap((b) => b.floors.map((f) => ({ ...f }))),
  pois: [...MOCK_CAMPUS_POIS],
  segments: [...PROTOTYPE_SIMULATION_GRAPH.segments],
  checkpoints: [...MOCK_QR_CHECKPOINTS],
  graphPublished: false,
  mapDataVersion: 'prototype-0.2.0-pending-survey',
  users: [
    {
      id: 'usr-1',
      fullName: 'IT Systems Admin (Mock Record)',
      email: 'admin.ops@badya.mock.local',
      username: 'admin.ops',
      role: 'admin',
      status: 'active',
      emailOtpStatus: 'pending-backend-otp',
      provisionedBy: 'System Bootstrap (Prototype)',
      lastActiveAt: null,
    },
    {
      id: 'usr-2',
      fullName: 'Sample Student Profile',
      email: 'student.demo@badya.mock.local',
      username: 's2026001',
      role: 'student',
      status: 'active',
      emailOtpStatus: 'unverified',
      provisionedBy: 'Mock Directory',
      lastActiveAt: null,
    },
    {
      id: 'usr-3',
      fullName: 'Sample Faculty Member',
      email: 'faculty.demo@badya.mock.local',
      username: 'f.engineering',
      role: 'faculty',
      status: 'pending-otp',
      emailOtpStatus: 'pending-backend-otp',
      provisionedBy: 'Mock Directory',
      lastActiveAt: null,
    },
  ],
  auditLogs: [
    {
      id: 'audit-seed-1',
      timestamp: '2026-12-01T22:00:00.000Z',
      actorEmail: 'system@badya.mock.local',
      actorRole: 'admin',
      module: 'buildings',
      action: 'SEED_OFFICIAL_CAMPUS_STRUCTURES',
      targetId: 'all-6-buildings',
      summaryEn:
        'Loaded 6 official Badya University buildings and 18 floor records (coordinates & floor plans pending supply).',
      summaryAr:
        'تم تحميل ٦ مبانٍ رسمية لجامعة باديا و١٨ سجلاً للطوابق (الإحداثيات والمخططات بانتظار التوريد).',
      source: 'system-seed',
    },
    {
      id: 'audit-seed-2',
      timestamp: '2026-12-01T22:00:00.000Z',
      actorEmail: 'system@badya.mock.local',
      actorRole: 'admin',
      module: 'routes',
      action: 'LOAD_PROTOTYPE_GRAPH_BOUNDARY',
      targetId: PROTOTYPE_SIMULATION_GRAPH.version,
      summaryEn:
        'Initialized synthetic prototype routing graph aligned to CampusGraph OOP contracts.',
      summaryAr:
        'تم تهيئة شبكة التوجيه التجريبية المتوافقة مع عقود CampusGraph.',
      source: 'system-seed',
    },
  ],
};

export const MOCK_SYSTEM_METRICS: SystemMetricSnapshot[] = [
  {
    id: 'metric-spring-api',
    labelEn: 'Spring Boot Backend Connection',
    labelAr: 'اتصال خادم Spring Boot',
    value: 'Not Connected (Mock Mode)',
    status: 'pending-backend',
    noteEn: 'Set VITE_API_BASE_URL to connect Spring Boot REST endpoints in Phase 2.',
    noteAr: 'اضبط VITE_API_BASE_URL للاتصال بخدمات Spring Boot عند جاهزيتها.',
  },
  {
    id: 'metric-graph-data',
    labelEn: 'Official Campus Spatial Dataset',
    labelAr: 'بيانات الخريطة والإحداثيات الرسمية',
    value: 'Pending University Supply',
    status: 'warning',
    noteEn: 'Building lat/lng, indoor SVG floor plans, and corridor distances await campus survey.',
    noteAr: 'إحداثيات المباني والمخططات الداخلية وأوزان الممرات بانتظار المسح الجامعي.',
  },
  {
    id: 'metric-auth-boundary',
    labelEn: 'RBAC & Email OTP Boundary',
    labelAr: 'حدود الصلاحيات والتحقق OTP',
    value: 'Prototype Guard Active',
    status: 'healthy',
    noteEn: 'Regular user login cannot escalate to admin; Admin gate separated at /admin/login.',
    noteAr: 'تسجيل المستخدم العادي لا يمنح صلاحية الإدارة؛ بوابة الإدارة مفصولة تماماً.',
  },
  {
    id: 'metric-qr-health',
    labelEn: 'QR Verification & Export Engine',
    labelAr: 'محرك فحص وتوليد رموز QR',
    value: 'Operational (Client-Side)',
    status: 'healthy',
    noteEn: 'Supports invalid, expired, and inactive states plus Admin QR image generation.',
    noteAr: 'يدعم حالات الرمز غير الصالح والمنتهي والمعطل مع توليد صور QR قابلة للتحميل.',
  },
];
