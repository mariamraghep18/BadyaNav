import type { PoiCategory } from '@/types';

export const STORAGE_KEYS = {
  language: 'badynav.language',
  session: 'badynav.auth.session',
  scannedLocation: 'badynav.qr.scanned_location',
  recentDestinations: 'badynav.navigation.recents',
  activeNavigation: 'badynav.navigation.active',
  preferences: 'badynav.user.preferences',
  shareSession: 'badynav.share.session',
  adminWorkspace: 'badynav.mock.admin_workspace',
} as const;

export const POI_CATEGORIES: ReadonlyArray<{
  id: PoiCategory;
  labelEn: string;
  labelAr: string;
}> = [
  { id: 'building', labelEn: 'Buildings', labelAr: 'المباني' },
  { id: 'lecture-room', labelEn: 'Lecture Rooms', labelAr: 'قاعات المحاضرات' },
  { id: 'teaching-lab', labelEn: 'Teaching Laboratories', labelAr: 'معامل التدريس' },
  { id: 'deans-office', labelEn: "Dean's Office", labelAr: 'مكتب العميد' },
  { id: 'vice-deans-office', labelEn: "Vice Dean's Office", labelAr: 'مكتب وكيل الكلية' },
  { id: 'elevator', labelEn: 'Elevators', labelAr: 'المصاعد' },
  { id: 'stairs', labelEn: 'Stairs', labelAr: 'السلالم' },
  { id: 'restroom', labelEn: 'Bathrooms', labelAr: 'دورات المياه' },
  { id: 'cafeteria', labelEn: 'Cafeteria', labelAr: 'الكافيتيريا' },
  { id: 'library', labelEn: 'Library', labelAr: 'المكتبة' },
  { id: 'prayer-area', labelEn: 'Prayer Areas', labelAr: 'أماكن الصلاة' },
  { id: 'reception', labelEn: 'Reception', labelAr: 'الاستقبال' },
];

export const SHARE_LINK_TTL_MINUTES = 30;
export const MAX_RECENT_DESTINATIONS = 6;
