import { SHARE_LINK_TTL_MINUTES, STORAGE_KEYS } from '@/config/constants';
import type {
  ActiveNavigationState,
  LiveLocationShareSession,
  ScannedLocationRecord,
} from '@/types';
import { readStorageJson, removeStorageKey, writeStorageJson } from '@/utils/storage';

export const shareService = {
  getActiveShare(): LiveLocationShareSession | null {
    const saved = readStorageJson<LiveLocationShareSession>(STORAGE_KEYS.shareSession);
    if (!saved) return null;
    if (saved.status === 'active' && new Date(saved.expiresAt).getTime() <= Date.now()) {
      const expired: LiveLocationShareSession = { ...saved, status: 'expired' };
      writeStorageJson(STORAGE_KEYS.shareSession, expired);
      return expired;
    }
    return saved;
  },

  createShareSession(
    consentGranted: boolean,
    location: ScannedLocationRecord | null,
    activeNavigation: ActiveNavigationState | null = null,
  ): LiveLocationShareSession {
    if (!consentGranted) {
      throw new Error('Explicit user consent is required before creating a share link.');
    }
    const now = Date.now();
    const shareId = `share-${now.toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
    const origin = typeof window !== 'undefined' ? window.location.origin : 'https://badynav.local';

    const params = new URLSearchParams();
    if (activeNavigation?.destinationNameEn) {
      params.set('dest', activeNavigation.destinationNameEn);
    }
    if (location?.buildingId) {
      params.set('b', location.buildingId);
    }
    if (location?.label.en) {
      params.set('cp', location.label.en);
    }
    const querySuffix = params.toString() ? `?${params.toString()}` : '';

    const session: LiveLocationShareSession = {
      shareId,
      shareUrl: `${origin}/share/${shareId}${querySuffix}`,
      consentGranted: true,
      consentTimestamp: new Date(now).toISOString(),
      createdAt: new Date(now).toISOString(),
      expiresAt: new Date(now + SHARE_LINK_TTL_MINUTES * 60 * 1000).toISOString(),
      lastUpdatedAt: new Date(now).toISOString(),
      buildingId: location?.buildingId ?? null,
      checkpointLabelEn: location?.label.en ?? null,
      checkpointLabelAr: location?.label.ar ?? null,
      destinationNameEn: activeNavigation?.destinationNameEn ?? null,
      destinationNameAr: activeNavigation?.destinationNameAr ?? null,
      totalDistanceMeters: activeNavigation?.activeRoute?.totalDistanceMeters ?? null,
      status: 'active',
      liveProviderStatus: 'static-route-snapshot-awaiting-backend',
    };
    writeStorageJson(STORAGE_KEYS.shareSession, session);
    return session;
  },

  stopShareSession(): LiveLocationShareSession | null {
    const current = shareService.getActiveShare();
    if (!current) return null;
    const stopped: LiveLocationShareSession = {
      ...current,
      status: 'stopped',
      lastUpdatedAt: new Date().toISOString(),
    };
    writeStorageJson(STORAGE_KEYS.shareSession, stopped);
    return stopped;
  },

  clearShareSession(): void {
    removeStorageKey(STORAGE_KEYS.shareSession);
  },
};
