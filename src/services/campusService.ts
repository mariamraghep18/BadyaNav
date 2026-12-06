import { MAX_RECENT_DESTINATIONS, STORAGE_KEYS } from '@/config/constants';
import { appEnv } from '@/config/env';
import type { Building, PoiCategory, PointOfInterest, RecentDestination } from '@/types';
import { readStorageJson, removeStorageKey, writeStorageJson } from '@/utils/storage';
import { adminService } from './adminService';
import { springBootService } from './springBootService';

export const campusService = {
  getBuildings(): Building[] {
    const backend = springBootService.getCachedCampus();
    if (backend) return backend.buildings;
    return appEnv.isBackendConfigured ? [] : adminService.getWorkspace().buildings;
  },

  getBuildingById(buildingId: string): Building | undefined {
    return campusService.getBuildings().find((b) => b.id === buildingId);
  },

  getPois(): PointOfInterest[] {
    const backend = springBootService.getCachedCampus();
    if (backend) return backend.pois;
    return appEnv.isBackendConfigured ? [] : adminService.getWorkspace().pois;
  },

  searchPois(query: string, category: PoiCategory | 'all' = 'all'): PointOfInterest[] {
    const normalized = query.trim().toLowerCase();
    return campusService.getPois().filter((poi) => {
      if (category !== 'all' && poi.category !== category) {
        return false;
      }
      if (!normalized) return true;
      return (
        poi.name.en.toLowerCase().includes(normalized) ||
        poi.name.ar.toLowerCase().includes(normalized) ||
        (poi.description?.en.toLowerCase().includes(normalized) ?? false) ||
        (poi.description?.ar.toLowerCase().includes(normalized) ?? false) ||
        poi.keywords.some((kw) => kw.toLowerCase().includes(normalized))
      );
    });
  },

  getRecentDestinations(): RecentDestination[] {
    const recents = readStorageJson<RecentDestination[]>(STORAGE_KEYS.recentDestinations);
    return Array.isArray(recents) ? recents : [];
  },

  recordRecentDestination(poi: PointOfInterest): RecentDestination[] {
    const existing = campusService.getRecentDestinations().filter((item) => item.id !== poi.id);
    const updated: RecentDestination[] = [
      {
        id: poi.id,
        labelEn: poi.name.en,
        labelAr: poi.name.ar,
        buildingId: poi.buildingId,
        category: poi.category,
        selectedAt: new Date().toISOString(),
      },
      ...existing,
    ].slice(0, MAX_RECENT_DESTINATIONS);
    writeStorageJson(STORAGE_KEYS.recentDestinations, updated);
    return updated;
  },

  clearRecentDestinations(): void {
    removeStorageKey(STORAGE_KEYS.recentDestinations);
  },
};
