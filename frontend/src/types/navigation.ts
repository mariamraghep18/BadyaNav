import type { PoiCategory } from './campus';
import type { RouteComparisonResult, RouteDto, VerticalAccessPreference } from './javaGraph';

export type NavigationPresentationMode = 'full-map' | 'direction-arrow' | 'step-by-step';

export type LocationSourceKind = 'qr' | 'gps' | 'manual';

export interface DeviceGpsPosition {
  latitude: number;
  longitude: number;
  accuracyMeters: number | null;
  updatedAt: string;
}

export interface RecentDestination {
  id: string;
  labelEn: string;
  labelAr: string;
  buildingId: string;
  category: PoiCategory;
  selectedAt: string;
}

export interface ActiveNavigationState {
  destinationId: string;
  originPointId?: string;
  destinationNameEn: string;
  destinationNameAr: string;
  destinationBuildingId: string;
  destinationCategory: PoiCategory;
  verticalPreference: VerticalAccessPreference;
  presentationMode: NavigationPresentationMode;
  routeComparison: RouteComparisonResult | null;
  activeRoute: RouteDto | null;
  currentStepIndex: number;
  usePrototypeGraph: boolean;
  recalculationCount: number;
  lastRecalculatedAt: string | null;
  startedAt: string;
}
