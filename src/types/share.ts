export interface LiveLocationShareSession {
  shareId: string;
  shareUrl: string;
  consentGranted: boolean;
  consentTimestamp: string;
  createdAt: string;
  expiresAt: string;
  lastUpdatedAt: string;
  buildingId: string | null;
  checkpointLabelEn: string | null;
  checkpointLabelAr: string | null;
  destinationNameEn: string | null;
  destinationNameAr: string | null;
  totalDistanceMeters: number | null;
  revokeToken?: string;
  status: 'active' | 'stopped' | 'expired';
  /** Explicitly indicates real-time cross-device updates await Spring Boot backend */
  liveProviderStatus: 'static-route-snapshot-awaiting-backend';
}
