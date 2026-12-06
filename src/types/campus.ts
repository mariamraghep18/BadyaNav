import type { LocalizedText } from './i18n';

export type OfficialBuildingId =
  | 'admission'
  | 'computing-data-science'
  | 'medicine-physical-therapy'
  | 'dentistry'
  | 'business-fine-arts'
  | 'engineering';

export type BuildingId = OfficialBuildingId | (string & {});

export type FloorLevelCode = 'ground' | 'first' | 'second';

export interface FloorSummary {
  id: string;
  buildingId: BuildingId;
  levelCode: FloorLevelCode;
  orderIndex: number;
  name: LocalizedText;
  floorPlanStatus: 'pending-supply' | 'schematic-only' | 'published';
  /** Optional SVG or image URL uploaded in Admin Floor Management */
  floorPlanImageUrl?: string | null;
  isAccessible: boolean;
}

export interface BuildingEntranceMeta {
  id: string;
  type: 'main-entrance' | 'side-entrance' | 'back-entrance';
  label: LocalizedText;
  qrCheckpointId?: string;
  coordinatesStatus: 'pending-survey' | 'verified';
}

export interface BuildingCoordinates {
  latitude: number | null;
  longitude: number | null;
  status: 'pending-survey' | 'verified';
}

export interface Building {
  id: BuildingId;
  code: string;
  name: LocalizedText;
  shortName: LocalizedText;
  description: LocalizedText;
  isStartingPoint: boolean;
  isActive: boolean;
  status: 'operational' | 'restricted' | 'maintenance';
  accentTone: 'gold' | 'brown' | 'banner-red';
  floors: FloorSummary[];
  entrances: BuildingEntranceMeta[];
  coordinates: BuildingCoordinates;
  photoUrl: string | null;
  photoStatus: 'pending-supply' | 'provided';
  /** Abstract schematic diagram anchor (0-100%); NOT real GPS/survey coordinates. */
  schematicPosition: {
    xPercent: number;
    yPercent: number;
  };
}

export type PoiCategory =
  | 'building'
  | 'lecture-room'
  | 'teaching-lab'
  | 'deans-office'
  | 'vice-deans-office'
  | 'staff-office'
  | 'elevator'
  | 'stairs'
  | 'restroom'
  | 'cafeteria'
  | 'library'
  | 'prayer-area'
  | 'reception'
  | 'bayt'
  | 'gym';

export interface PointOfInterest {
  id: string;
  buildingId: string;
  floorId: string | null;
  category: PoiCategory;
  name: LocalizedText;
  description?: LocalizedText;
  photoUrl?: string | null;
  availability: 'available' | 'unavailable' | 'pending-data';
  isVerifiedRoomData: boolean;
  linkedMapPointId?: string | null;
  keywords: string[];
}
