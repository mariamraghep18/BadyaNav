import type { FloorLevelCode } from './campus';
import type { LocalizedText } from './i18n';

export type QrCheckpointCategory =
  | 'main-entrance'
  | 'side-entrance'
  | 'back-entrance'
  | 'elevator'
  | 'stairs'
  | 'main-corridor';

export interface QrCheckpoint {
  id: string;
  /** Non-sensitive QR checkpoint identifier (never holds auth credentials or PII) */
  qrToken: string;
  buildingId: string;
  floorLevel: FloorLevelCode;
  category: QrCheckpointCategory;
  label: LocalizedText;
  isActive: boolean;
  /** Optional ISO expiration timestamp to validate expired QR states */
  expiresAt?: string | null;
  isMockSample: boolean;
  linkedMapPointId?: string | null;
}

export interface ScannedLocationRecord {
  checkpointId: string;
  qrToken: string;
  buildingId: string;
  floorLevel: FloorLevelCode;
  category: QrCheckpointCategory;
  label: LocalizedText;
  scannedAt: string;
  scanMethod: 'camera' | 'manual-token' | 'phase1-mock-sample';
  isMockSample: boolean;
  linkedMapPointId?: string | null;
  physicallyVerified?: boolean;
  verificationStatus?: string;
}

export interface QrValidationResult {
  valid: boolean;
  checkpoint?: QrCheckpoint;
  errorCode?:
    | 'INVALID_FORMAT'
    | 'UNKNOWN_CHECKPOINT'
    | 'INACTIVE_CHECKPOINT'
    | 'EXPIRED_CHECKPOINT'
    | 'UNVERIFIED_CHECKPOINT';
  errorMessageEn?: string;
  errorMessageAr?: string;
}
