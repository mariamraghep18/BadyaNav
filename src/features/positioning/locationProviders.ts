/**
 * Extensible indoor/outdoor positioning provider abstraction.
 * Allows future Bluetooth Low Energy (BLE) beacon providers to plug into
 * the location resolution pipeline without rewriting UI or routing engines.
 *
 * IMPORTANT: No simulated BLE positioning is implemented; hardware is marked unavailable
 * until physical Badya University campus beacons are deployed and surveyed.
 */
export type PositioningProviderKind = 'gps' | 'qr' | 'ble' | 'manual';

export interface PositioningReading {
  provider: PositioningProviderKind;
  latitude?: number | null;
  longitude?: number | null;
  accuracyMeters?: number | null;
  checkpointId?: string;
  mapPointId?: string | null;
  floorLevel?: number;
  updatedAt: string;
}

export interface LocationProviderDescriptor {
  id: PositioningProviderKind;
  labelEn: string;
  labelAr: string;
  scopeEn: string;
  scopeAr: string;
  isSupported: () => boolean;
  isAvailableInCurrentPhase: boolean;
  statusNoteEn: string;
  statusNoteAr: string;
}

export const GpsLocationProvider: LocationProviderDescriptor = {
  id: 'gps',
  labelEn: 'Outdoor Browser GPS',
  labelAr: 'تحديد الموقع الخارجي عبر GPS',
  scopeEn: 'Outdoor campus walkways only',
  scopeAr: 'المسارات الخارجية بالحرم فقط',
  isSupported: () => typeof navigator !== 'undefined' && 'geolocation' in navigator,
  isAvailableInCurrentPhase: true,
  statusNoteEn: 'Operational for outdoor estimation; cannot reliably identify indoor floors or rooms.',
  statusNoteAr: 'متاح للمسارات الخارجية فقط؛ لا يحدد الأدوار أو القاعات بدقة داخل المباني.',
};

export const QrCheckpointLocationProvider: LocationProviderDescriptor = {
  id: 'qr',
  labelEn: 'Verified QR Checkpoint',
  labelAr: 'نقطة تحقق عبر رمز QR',
  scopeEn: 'Indoor entrances, corridors, and transitions',
  scopeAr: 'مداخل المباني والممرات ونقاط الانتقال الداخلية',
  isSupported: () => true,
  isAvailableInCurrentPhase: true,
  statusNoteEn: 'Primary indoor anchor. Resolves exact entrance/floor node when scanned and validated.',
  statusNoteAr: 'نقطة الارتكاز الداخلية الأساسية لتحديد الموقع الفعلي عند مسح الرمز.',
};

export const BleBeaconFutureProvider: LocationProviderDescriptor = {
  id: 'ble',
  labelEn: 'Bluetooth Low Energy (BLE) Beacons',
  labelAr: 'منارات البلوتوث منخفض الطاقة (BLE)',
  scopeEn: 'Future continuous indoor micro-positioning',
  scopeAr: 'ملاحة داخلية مستمرة مستقبلية',
  isSupported: () => false,
  isAvailableInCurrentPhase: false,
  statusNoteEn: 'Architecture extension slot ready — beacon hardware not yet deployed or calibrated.',
  statusNoteAr: 'جاهز معمارياً للربط المستقبلي — أجهزة البث (Beacons) غير متوفرة حالياً.',
};

export const REGISTERED_LOCATION_PROVIDERS: ReadonlyArray<LocationProviderDescriptor> = [
  QrCheckpointLocationProvider,
  GpsLocationProvider,
  BleBeaconFutureProvider,
];
