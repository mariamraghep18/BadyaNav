import type { QrCheckpoint } from '@/types';

/**
 * Prototype-only mock QR checkpoints.
 * Covers all 6 checkpoint categories + explicit inactive & expired verification records.
 * Contains zero auth credentials or PII.
 */
export const MOCK_QR_CHECKPOINTS: QrCheckpoint[] = [
  {
    id: 'qr-demo-adm-main',
    qrToken: 'BADYNAV_DEMO_ADM_MAIN_ENTRANCE',
    buildingId: 'admission',
    floorLevel: 'ground',
    category: 'main-entrance',
    label: {
      en: 'Admission Building — Main Entrance (Demo)',
      ar: 'مبنى القبول — المدخل الرئيسي (تجريبي)',
    },
    isActive: true,
    expiresAt: null,
    isMockSample: true,
    linkedMapPointId: 'proto-pt-adm-main',
  },
  {
    id: 'qr-demo-eng-side',
    qrToken: 'BADYNAV_DEMO_ENG_SIDE_ENTRANCE',
    buildingId: 'engineering',
    floorLevel: 'ground',
    category: 'side-entrance',
    label: {
      en: 'Engineering Building — Side Entrance (Demo)',
      ar: 'مبنى الهندسة — المدخل الجانبي (تجريبي)',
    },
    isActive: true,
    expiresAt: null,
    isMockSample: true,
    linkedMapPointId: 'proto-pt-eng-ground',
  },
  {
    id: 'qr-demo-cds-back',
    qrToken: 'BADYNAV_DEMO_CDS_BACK_ENTRANCE',
    buildingId: 'computing-data-science',
    floorLevel: 'ground',
    category: 'back-entrance',
    label: {
      en: 'School of Computing — Back Entrance (Demo)',
      ar: 'الحوسبة وعلوم البيانات — المدخل الخلفي (تجريبي)',
    },
    isActive: true,
    expiresAt: null,
    isMockSample: true,
    linkedMapPointId: 'proto-pt-cds-ground',
  },
  {
    id: 'qr-demo-mpt-corridor',
    qrToken: 'BADYNAV_DEMO_MPT_MAIN_CORRIDOR',
    buildingId: 'medicine-physical-therapy',
    floorLevel: 'ground',
    category: 'main-corridor',
    label: {
      en: 'Medicine & PT — Main Corridor Checkpoint (Demo)',
      ar: 'الطب والعلاج الطبيعي — نقطة الممر الرئيسي (تجريبي)',
    },
    isActive: true,
    expiresAt: null,
    isMockSample: true,
    linkedMapPointId: 'proto-pt-mpt-ground',
  },
  {
    id: 'qr-demo-bfa-elevator',
    qrToken: 'BADYNAV_DEMO_BFA_ELEVATOR_LOBBY',
    buildingId: 'business-fine-arts',
    floorLevel: 'ground',
    category: 'elevator',
    label: {
      en: 'Business & Fine Arts — Elevator Lobby (Demo)',
      ar: 'الأعمال والفنون — بهو المصعد (تجريبي)',
    },
    isActive: true,
    expiresAt: null,
    isMockSample: true,
    linkedMapPointId: 'proto-pt-bfa-ground',
  },
  {
    id: 'qr-demo-den-stairs',
    qrToken: 'BADYNAV_DEMO_DEN_STAIRCASE',
    buildingId: 'dentistry',
    floorLevel: 'first',
    category: 'stairs',
    label: {
      en: 'Dentistry Building — First Floor Staircase (Demo)',
      ar: 'مبنى طب الأسنان — سلم الدور الأول (تجريبي)',
    },
    isActive: true,
    expiresAt: null,
    isMockSample: true,
    linkedMapPointId: 'proto-pt-den-first',
  },
  {
    id: 'qr-demo-expired',
    qrToken: 'BADYNAV_DEMO_EXPIRED_MARKER',
    buildingId: 'admission',
    floorLevel: 'ground',
    category: 'side-entrance',
    label: {
      en: 'Temporary Event Marker (Expired Test Sample)',
      ar: 'نقطة مؤقتة منتهية الصلاحية (عينة اختبار)',
    },
    isActive: true,
    expiresAt: '2025-01-01T00:00:00.000Z',
    isMockSample: true,
    linkedMapPointId: null,
  },
  {
    id: 'qr-demo-inactive',
    qrToken: 'BADYNAV_DEMO_INACTIVE_MARKER',
    buildingId: 'engineering',
    floorLevel: 'ground',
    category: 'back-entrance',
    label: {
      en: 'Maintenance Door Marker (Inactive Test Sample)',
      ar: 'نقطة صيانة معطلة (عينة اختبار)',
    },
    isActive: false,
    expiresAt: null,
    isMockSample: true,
    linkedMapPointId: null,
  },
];
