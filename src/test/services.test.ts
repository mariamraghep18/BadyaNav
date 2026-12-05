import { describe, expect, it, vi } from 'vitest';
import { appEnv } from '@/config/env';
import {
  BleBeaconFutureProvider,
  GpsLocationProvider,
  QrCheckpointLocationProvider,
} from '@/features/positioning/locationProviders';
import {
  adminService,
  authService,
  campusService,
  qrService,
  routingService,
  shareService,
  springBootService,
} from '@/services';

describe('BADYNAV services, QR states, Admin CRUD, and security boundaries', () => {
  it('handles valid, unknown, inactive, and expired QR checkpoints accurately', () => {
    const invalid = qrService.validateQrPayload('UNTRUSTED_FAKE_QR', 'manual-token');
    expect(invalid.valid).toBe(false);
    expect(invalid.errorCode).toBe('UNKNOWN_CHECKPOINT');

    const expired = qrService.validateQrPayload('BADYNAV_DEMO_EXPIRED_MARKER', 'manual-token');
    expect(expired.valid).toBe(false);
    expect(expired.errorCode).toBe('EXPIRED_CHECKPOINT');

    const inactive = qrService.validateQrPayload('BADYNAV_DEMO_INACTIVE_MARKER', 'manual-token');
    expect(inactive.valid).toBe(false);
    expect(inactive.errorCode).toBe('INACTIVE_CHECKPOINT');

    const valid = qrService.validateQrPayload('BADYNAV_DEMO_MPT_MAIN_CORRIDOR', 'camera');
    expect(valid.valid).toBe(true);

    const retained = qrService.getRetainedScannedLocation();
    expect(retained).not.toBeNull();
    expect(retained?.buildingId).toBe('medicine-physical-therapy');
    expect(retained?.category).toBe('main-corridor');
  });

  it('never fabricates route steps when usePrototypeGraph is false', () => {
    const result = routingService.calculateRouteComparison(
      {
        originPointId: 'proto-pt-adm-main',
        destinationId: 'proto-pt-eng-first',
        verticalPreference: 'any',
      },
      false,
    );
    expect(result.graphStatus).toBe('pending-supply');
    expect(result.primaryRoute).toBeNull();
    expect(result.closerOption).toBe('insufficient-data');
  });

  it('computes Dijkstra path and elevator-vs-stairs explanation in Prototype Graph mode', () => {
    const result = routingService.calculateRouteComparison(
      {
        originPointId: 'proto-pt-adm-main',
        destinationId: 'proto-pt-eng-first',
        verticalPreference: 'any',
      },
      true,
    );
    expect(result.graphStatus).toBe('prototype-simulation');
    expect(result.primaryRoute).not.toBeNull();
    expect(result.closerOption).toBe('elevator');
    expect(result.recommendationReasonEn).toContain('Elevator');
  });

  it('requires consent for route sharing and marks output as static snapshot', () => {
    expect(() => shareService.createShareSession(false, null)).toThrow();

    const active = shareService.createShareSession(true, null);
    expect(active.status).toBe('active');
    expect(active.liveProviderStatus).toBe('static-route-snapshot-awaiting-backend');

    const stopped = shareService.stopShareSession();
    expect(stopped?.status).toBe('stopped');
  });

  it('never stores plaintext passwords or grants admin via standard login', async () => {
    const session = await authService.loginMock(
      { identifier: 'student@badya.edu.eg', password: 'MySecretPassword!', rememberSession: false },
      'student',
    );
    expect(session.user.role).toBe('student');
    expect(window.sessionStorage.getItem('badynav.auth.session')).not.toContain('MySecretPassword!');
  });

  it('performs Admin CRUD, records audit logs, and blocks publishing disconnected graphs', () => {
    adminService.resetWorkspace();

    const added = adminService.addPoi(
      {
        id: 'poi-test-crud',
        buildingId: 'engineering',
        floorId: 'engineering-ground',
        category: 'teaching-lab',
        name: { en: 'Sample Robotics Lab', ar: 'معمل تجريبي' },
        availability: 'pending-data',
        isVerifiedRoomData: false,
        keywords: ['robotics'],
      },
      'admin@badya.mock.local',
    );
    expect(added.pois.some((p) => p.id === 'poi-test-crud')).toBe(true);
    expect(added.auditLogs[0]?.action).toBe('CREATE_POI');

    // Disconnect Dentistry first floor by closing both vertical edges
    adminService.toggleSegmentAvailability('proto-seg-den-stairs', 'admin@badya.mock.local');
    adminService.toggleSegmentAvailability('proto-seg-den-elev', 'admin@badya.mock.local');

    const publishAttempt = adminService.setGraphPublished(true, 'admin@badya.mock.local');
    expect(publishAttempt.validation.isValid).toBe(false);
    expect(publishAttempt.validation.disconnectedNodeIds).toContain('proto-pt-den-first');
    expect(publishAttempt.state.graphPublished).toBe(false);
  });

  it('exposes all 9 campus entries (6 buildings + 3 facilities) and non-simulated BLE stub', () => {
    const entries = campusService.getBuildings();
    expect(entries).toHaveLength(9);
    const ids = entries.map((b) => b.id);
    expect(ids).toContain('computing-data-science');
    expect(ids).toContain('master-cafeteria');
    expect(ids).toContain('bayt');
    expect(ids).toContain('gym');

    expect(QrCheckpointLocationProvider.isAvailableInCurrentPhase).toBe(true);
    expect(GpsLocationProvider.id).toBe('gps');
    expect(BleBeaconFutureProvider.isAvailableInCurrentPhase).toBe(false);
    expect(BleBeaconFutureProvider.isSupported()).toBe(false);
  });

  it('calls Spring Boot REST endpoints via springBootService when API base URL is set', async () => {
    const mutableEnv = appEnv as { apiBaseUrl: string; isBackendConfigured: boolean };
    const origUrl = mutableEnv.apiBaseUrl;
    const origConfigured = mutableEnv.isBackendConfigured;

    const mockFetch = vi.fn().mockImplementation((url: string) => {
      if (url.endsWith('/auth/guest')) {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve({ role: 'GUEST' }),
        });
      }
      if (url.endsWith('/qr/resolve')) {
        return Promise.resolve({
          ok: true,
          json: () =>
            Promise.resolve({
              checkpointId: 'qr-cds-lobby',
              qrToken: 'PROVISIONAL_CDS_F0_LOBBY',
              buildingId: 'computing-data-science',
              floorId: 'computing-data-science-ground',
              floorLevel: 0,
              entranceLabelEn: 'CDS Main Lobby',
              entranceLabelAr: 'بهو كلية الحاسبات',
              checkpointCategory: 'main-entrance',
              mapPointId: 'CDS-F0-LOBBY',
              routingSupported: true,
              physicallyVerified: false,
              verificationStatus: 'PROVISIONAL_CDS',
            }),
        });
      }
      return Promise.resolve({
        ok: true,
        json: () => Promise.resolve({}),
      });
    });

    vi.stubGlobal('fetch', mockFetch);
    mutableEnv.apiBaseUrl = 'https://api.badynav.test/api/v1';
    mutableEnv.isBackendConfigured = true;

    try {
      const guestSession = await springBootService.continueAsGuest();
      expect(guestSession.user.role).toBe('guest');
      expect(guestSession.authMode).toBe('spring-boot-guest');

      const qr = await springBootService.resolveQrToken('PROVISIONAL_CDS_F0_LOBBY');
      expect(qr.mapPointId).toBe('CDS-F0-LOBBY');
      expect(qr.physicallyVerified).toBe(false);
      expect(qr.verificationStatus).toBe('PROVISIONAL_CDS');

      mockFetch.mockImplementationOnce(() =>
        Promise.resolve({
          ok: true,
          json: () =>
            Promise.resolve({
              shareId: 'shr-test-1',
              revokeToken: 'secret-revoke-999',
              buildingId: 'computing-data-science',
              destinationNameEn: 'CS127',
              destinationNameAr: 'CS127',
              checkpointLabel: 'CDS Lobby',
              createdAt: new Date().toISOString(),
              expiresAt: new Date(Date.now() + 1800000).toISOString(),
              totalDistanceMeters: 27.7,
            }),
        }),
      );
      const share = await springBootService.createShare({
        originPointId: 'CDS-F0-LOBBY',
        destinationId: 'CDS-F1-CS127',
        destinationNameEn: 'CS127',
        destinationNameAr: 'CS127',
        buildingId: 'computing-data-science',
        checkpointLabel: 'CDS Lobby',
        verticalPreference: 'any',
        totalDistanceMeters: 27.7,
      });
      expect(share.revokeToken).toBe('secret-revoke-999');

      mockFetch.mockImplementationOnce((_u: string, init: RequestInit) => {
        expect((init.headers as Record<string, string>)['X-Share-Revoke-Token']).toBe(
          'secret-revoke-999',
        );
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve({ revoked: true, shareId: 'shr-test-1' }),
        });
      });
      await springBootService.revokeShare('shr-test-1', share.revokeToken);

      mockFetch.mockImplementationOnce(() => Promise.reject(new Error('Connection refused')));
      await expect(springBootService.getCampus(true)).rejects.toMatchObject({
        code: 'NETWORK_ERROR',
      });
    } finally {
      mutableEnv.apiBaseUrl = origUrl;
      mutableEnv.isBackendConfigured = origConfigured;
      vi.unstubAllGlobals();
    }
  });
});
