import type { AppLanguage } from '@/types';

export type MapProviderId = 'indoor-svg' | 'leaflet-osm' | 'r3f-3d';

export interface MapAdapterMetadata {
  providerId: MapProviderId;
  supportsOutdoorGps: boolean;
  supportsFloorSwitching: boolean;
  requiresVerifiedGeoCoordinates: boolean;
  label: Record<AppLanguage, string>;
}

export const MAP_ADAPTER_REGISTRY: Record<MapProviderId, MapAdapterMetadata> = {
  'indoor-svg': {
    providerId: 'indoor-svg',
    supportsOutdoorGps: false,
    supportsFloorSwitching: true,
    requiresVerifiedGeoCoordinates: false,
    label: {
      en: 'Indoor 2D Floor Map',
      ar: 'خريطة الطوابق 2D',
    },
  },
  'leaflet-osm': {
    providerId: 'leaflet-osm',
    supportsOutdoorGps: true,
    supportsFloorSwitching: false,
    requiresVerifiedGeoCoordinates: true,
    label: {
      en: 'Outdoor Leaflet Map',
      ar: 'الخريطة الخارجية Leaflet',
    },
  },
  'r3f-3d': {
    providerId: 'r3f-3d',
    supportsOutdoorGps: false,
    supportsFloorSwitching: true,
    requiresVerifiedGeoCoordinates: false,
    label: {
      en: '3D Prototype',
      ar: 'نموذج 3D مبدئي',
    },
  },
};
