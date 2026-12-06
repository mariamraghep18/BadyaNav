import { STORAGE_KEYS } from '@/config/constants';
import type { QrCheckpoint, QrValidationResult, ScannedLocationRecord } from '@/types';
import { readStorageJson, removeStorageKey, writeStorageJson } from '@/utils/storage';
import { adminService } from './adminService';

export const qrService = {
  getAvailableCheckpoints(): QrCheckpoint[] {
    return adminService.getWorkspace().checkpoints;
  },

  validateQrPayload(
    rawPayload: string,
    scanMethod: ScannedLocationRecord['scanMethod'],
  ): QrValidationResult {
    const normalized = rawPayload.trim();
    if (!normalized || normalized.length < 6) {
      return {
        valid: false,
        errorCode: 'INVALID_FORMAT',
        errorMessageEn: 'QR payload is empty or malformed.',
        errorMessageAr: 'محتوى رمز QR فارغ أو غير صالح التنسيق.',
      };
    }

    const checkpoints = adminService.getWorkspace().checkpoints;
    const match = checkpoints.find(
      (cp) => cp.qrToken.toLowerCase() === normalized.toLowerCase() || cp.id === normalized,
    );

    if (!match) {
      return {
        valid: false,
        errorCode: 'UNKNOWN_CHECKPOINT',
        errorMessageEn: 'This QR code does not match any authorized BADYNAV checkpoint.',
        errorMessageAr: 'هذا الرمز لا يطابق أي نقطة تحقق معتمدة في نظام BADYNAV.',
      };
    }

    if (match.expiresAt && new Date(match.expiresAt).getTime() <= Date.now()) {
      return {
        valid: false,
        errorCode: 'EXPIRED_CHECKPOINT',
        errorMessageEn: 'This QR checkpoint has expired. Please scan a current entrance marker.',
        errorMessageAr: 'انتهت صلاحية رمز QR هذا. يرجى مسح رمز مدخل ساري المفعول.',
      };
    }

    if (!match.isActive) {
      return {
        valid: false,
        errorCode: 'INACTIVE_CHECKPOINT',
        errorMessageEn: 'This campus checkpoint is currently marked inactive by administration.',
        errorMessageAr: 'نقطة التحقق هذه معطلة حالياً من قبل الإدارة.',
      };
    }

    const record: ScannedLocationRecord = {
      checkpointId: match.id,
      qrToken: match.qrToken,
      buildingId: match.buildingId,
      floorLevel: match.floorLevel,
      category: match.category,
      label: match.label,
      scannedAt: new Date().toISOString(),
      scanMethod,
      isMockSample: match.isMockSample,
      linkedMapPointId: match.linkedMapPointId ?? null,
    };
    writeStorageJson(STORAGE_KEYS.scannedLocation, record);

    return {
      valid: true,
      checkpoint: match,
    };
  },

  saveScannedLocation(record: ScannedLocationRecord): void {
    writeStorageJson(STORAGE_KEYS.scannedLocation, record);
  },

  getRetainedScannedLocation(): ScannedLocationRecord | null {
    return readStorageJson<ScannedLocationRecord>(STORAGE_KEYS.scannedLocation);
  },

  clearRetainedScannedLocation(): void {
    removeStorageKey(STORAGE_KEYS.scannedLocation);
  },
};
