import type {
  Building,
  BuildingEntranceMeta,
  FloorLevelCode,
  FloorSummary,
} from '@/types';

const FLOOR_TEMPLATES: ReadonlyArray<{
  levelCode: FloorLevelCode;
  orderIndex: number;
  nameEn: string;
  nameAr: string;
}> = [
  { levelCode: 'ground', orderIndex: 0, nameEn: 'Ground Floor', nameAr: 'الدور الأرضي' },
  { levelCode: 'first', orderIndex: 1, nameEn: 'First Floor', nameAr: 'الدور الأول' },
  { levelCode: 'second', orderIndex: 2, nameEn: 'Second Floor', nameAr: 'الدور الثاني' },
];

function createStandardFloors(buildingId: string): FloorSummary[] {
  return FLOOR_TEMPLATES.map((tpl) => ({
    id: `${buildingId}-${tpl.levelCode}`,
    buildingId,
    levelCode: tpl.levelCode,
    orderIndex: tpl.orderIndex,
    name: { en: tpl.nameEn, ar: tpl.nameAr },
    floorPlanStatus: 'pending-supply',
    floorPlanImageUrl: null,
    isAccessible: true,
  }));
}

function createStandardEntrances(
  buildingId: string,
  mainQrId?: string,
): BuildingEntranceMeta[] {
  return [
    {
      id: `${buildingId}-main-entrance`,
      type: 'main-entrance',
      label: { en: 'Main Entrance', ar: 'المدخل الرئيسي' },
      qrCheckpointId: mainQrId,
      coordinatesStatus: 'pending-survey',
    },
    {
      id: `${buildingId}-side-entrance`,
      type: 'side-entrance',
      label: { en: 'Side Entrance', ar: 'المدخل الجانبي' },
      coordinatesStatus: 'pending-survey',
    },
    {
      id: `${buildingId}-back-entrance`,
      type: 'back-entrance',
      label: { en: 'Back Entrance', ar: 'المدخل الخلفي' },
      coordinatesStatus: 'pending-survey',
    },
  ];
}

/**
 * Normalized centralized configuration for the six official Badya University buildings.
 * Coordinates, photos, and indoor floor plans remain null/pending until supplied.
 */
export const OFFICIAL_CAMPUS_BUILDINGS: Building[] = [
  {
    id: 'admission',
    code: 'ADM',
    name: { en: 'Admission Building', ar: 'مبنى القبول والتسجيل' },
    shortName: { en: 'Admission', ar: 'القبول' },
    description: {
      en: 'Primary campus arrival, visitor guidance, and student onboarding starting point.',
      ar: 'نقطة الانطلاق الرئيسية واستقبال الطلاب والزوار بالحرم الجامعي.',
    },
    isStartingPoint: true,
    isActive: true,
    status: 'operational',
    accentTone: 'brown',
    floors: createStandardFloors('admission'),
    entrances: createStandardEntrances('admission', 'qr-demo-adm-main'),
    coordinates: { latitude: null, longitude: null, status: 'pending-survey' },
    photoUrl: null,
    photoStatus: 'pending-supply',
    schematicPosition: { xPercent: 50, yPercent: 86 },
  },
  {
    id: 'computing-data-science',
    code: 'CDS',
    name: {
      en: 'School of Computing and Data Science',
      ar: 'كلية الحوسبة وعلوم البيانات',
    },
    shortName: { en: 'Computing & Data Science', ar: 'الحوسبة' },
    description: {
      en: 'School of Computing and Data Science (Ground, First, Second floors).',
      ar: 'مبنى كلية الحوسبة وعلوم البيانات (الدور الأرضي والأول والثاني).',
    },
    isStartingPoint: false,
    isActive: true,
    status: 'operational',
    accentTone: 'gold',
    floors: createStandardFloors('computing-data-science'),
    entrances: createStandardEntrances('computing-data-science', 'qr-demo-cds-back'),
    coordinates: { latitude: null, longitude: null, status: 'pending-survey' },
    photoUrl: null,
    photoStatus: 'pending-supply',
    schematicPosition: { xPercent: 20, yPercent: 37 },
  },
  {
    id: 'medicine-physical-therapy',
    code: 'MPT',
    name: {
      en: 'Medicine and Physical Therapy Building',
      ar: 'مبنى الطب البشري والعلاج الطبيعي',
    },
    shortName: { en: 'Medicine & PT', ar: 'الطب والعلاج' },
    description: {
      en: 'Medicine and Physical Therapy Building (Ground, First, Second floors).',
      ar: 'مبنى الطب البشري والعلاج الطبيعي (الدور الأرضي والأول والثاني).',
    },
    isStartingPoint: false,
    isActive: true,
    status: 'operational',
    accentTone: 'banner-red',
    floors: createStandardFloors('medicine-physical-therapy'),
    entrances: createStandardEntrances('medicine-physical-therapy', 'qr-demo-mpt-corridor'),
    coordinates: { latitude: null, longitude: null, status: 'pending-survey' },
    photoUrl: null,
    photoStatus: 'pending-supply',
    schematicPosition: { xPercent: 50, yPercent: 14 },
  },
  {
    id: 'dentistry',
    code: 'DEN',
    name: { en: 'Dentistry Building', ar: 'مبنى كلية طب الأسنان' },
    shortName: { en: 'Dentistry', ar: 'طب الأسنان' },
    description: {
      en: 'Dentistry Building (Ground, First, Second floors).',
      ar: 'مبنى كلية طب الأسنان (الدور الأرضي والأول والثاني).',
    },
    isStartingPoint: false,
    isActive: true,
    status: 'operational',
    accentTone: 'brown',
    floors: createStandardFloors('dentistry'),
    entrances: createStandardEntrances('dentistry', 'qr-demo-den-stairs'),
    coordinates: { latitude: null, longitude: null, status: 'pending-survey' },
    photoUrl: null,
    photoStatus: 'pending-supply',
    schematicPosition: { xPercent: 80, yPercent: 63 },
  },
  {
    id: 'business-fine-arts',
    code: 'BFA',
    name: {
      en: 'Business Administration and Fine Arts Building',
      ar: 'مبنى إدارة الأعمال والفنون الجميلة',
    },
    shortName: { en: 'Business & Fine Arts', ar: 'الأعمال والفنون' },
    description: {
      en: 'Business Administration and Fine Arts Building (Ground, First, Second floors).',
      ar: 'مبنى إدارة الأعمال والفنون الجميلة (الدور الأرضي والأول والثاني).',
    },
    isStartingPoint: false,
    isActive: true,
    status: 'operational',
    accentTone: 'gold',
    floors: createStandardFloors('business-fine-arts'),
    entrances: createStandardEntrances('business-fine-arts', 'qr-demo-bfa-elevator'),
    coordinates: { latitude: null, longitude: null, status: 'pending-survey' },
    photoUrl: null,
    photoStatus: 'pending-supply',
    schematicPosition: { xPercent: 20, yPercent: 63 },
  },
  {
    id: 'engineering',
    code: 'ENG',
    name: { en: 'Engineering Building', ar: 'مبنى كلية الهندسة' },
    shortName: { en: 'Engineering', ar: 'الهندسة' },
    description: {
      en: 'Engineering Building (Ground, First, Second floors).',
      ar: 'مبنى كلية الهندسة (الدور الأرضي والأول والثاني).',
    },
    isStartingPoint: false,
    isActive: true,
    status: 'operational',
    accentTone: 'banner-red',
    floors: createStandardFloors('engineering'),
    entrances: createStandardEntrances('engineering', 'qr-demo-eng-side'),
    coordinates: { latitude: null, longitude: null, status: 'pending-survey' },
    photoUrl: null,
    photoStatus: 'pending-supply',
    schematicPosition: { xPercent: 80, yPercent: 37 },
  },
  {
    id: 'master-cafeteria',
    code: 'CAF',
    name: { en: 'Master Cafeteria', ar: 'الكافتيريا الرئيسية' },
    shortName: { en: 'Master Cafeteria', ar: 'الكافتيريا' },
    description: {
      en: 'Central campus dining facility — navigation graph & floor plans pending survey.',
      ar: 'الكافتيريا المركزية للجامعة — بيانات المسارات والمخططات قيد المسح الميداني.',
    },
    isStartingPoint: false,
    isActive: true,
    status: 'operational',
    accentTone: 'gold',
    floors: [createStandardFloors('master-cafeteria')[0]!],
    entrances: createStandardEntrances('master-cafeteria'),
    coordinates: { latitude: null, longitude: null, status: 'pending-survey' },
    photoUrl: null,
    photoStatus: 'pending-supply',
    schematicPosition: { xPercent: 35, yPercent: 50 },
  },
  {
    id: 'bayt',
    code: 'BYT',
    name: { en: 'Bayt', ar: 'بيت (Bayt)' },
    shortName: { en: 'Bayt', ar: 'بيت' },
    description: {
      en: 'Campus Bayt facility — informational entry; navigation data pending survey.',
      ar: 'مرفق بيت داخل الحرم الجامعي — بيانات المسارات قيد المسح.',
    },
    isStartingPoint: false,
    isActive: true,
    status: 'operational',
    accentTone: 'brown',
    floors: [createStandardFloors('bayt')[0]!],
    entrances: createStandardEntrances('bayt'),
    coordinates: { latitude: null, longitude: null, status: 'pending-survey' },
    photoUrl: null,
    photoStatus: 'pending-supply',
    schematicPosition: { xPercent: 65, yPercent: 50 },
  },
  {
    id: 'gym',
    code: 'GYM',
    name: { en: 'Gym', ar: 'الصالة الرياضية' },
    shortName: { en: 'Gym', ar: 'الصالة الرياضية' },
    description: {
      en: 'University Gym facility — informational entry; navigation data pending survey.',
      ar: 'الصالة الرياضية الجامعية — بيانات المسارات قيد المسح.',
    },
    isStartingPoint: false,
    isActive: true,
    status: 'operational',
    accentTone: 'banner-red',
    floors: [createStandardFloors('gym')[0]!],
    entrances: createStandardEntrances('gym'),
    coordinates: { latitude: null, longitude: null, status: 'pending-survey' },
    photoUrl: null,
    photoStatus: 'pending-supply',
    schematicPosition: { xPercent: 50, yPercent: 66 },
  },
];
