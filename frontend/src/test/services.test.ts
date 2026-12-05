import { describe, expect, it } from 'vitest';
import {
  adminService,
  authService,
  qrService,
  routingService,
  shareService,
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
});
