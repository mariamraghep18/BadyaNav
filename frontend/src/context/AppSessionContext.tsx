import {
  useCallback,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { STORAGE_KEYS } from '@/config/constants';
import { useDeviceGps, type GpsStatus } from '@/hooks/useDeviceGps';
import type { SelfSelectableRole } from '@/mocks/mockAuth';
import {
  authService,
  campusService,
  qrService,
  routingService,
  shareService,
} from '@/services';
import type {
  ActiveNavigationState,
  AuthSession,
  DeviceGpsPosition,
  LocationSourceKind,
  LoginCredentials,
  NavigationPresentationMode,
  PointOfInterest,
  RecentDestination,
  ScannedLocationRecord,
  VerticalAccessPreference,
} from '@/types';
import { readStorageJson, removeStorageKey, writeStorageJson } from '@/utils/storage';
import { AppSessionContext } from './sessionContextDef';

export interface UserPreferences {
  voiceEnabled: boolean;
  preferredMode: NavigationPresentationMode;
}

const DEFAULT_PREFERENCES: UserPreferences = {
  voiceEnabled: false,
  preferredMode: 'full-map',
};

export interface AppSessionContextValue {
  session: AuthSession | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  scannedLocation: ScannedLocationRecord | null;
  gpsStatus: GpsStatus;
  gpsPosition: DeviceGpsPosition | null;
  locationSource: LocationSourceKind;
  recentDestinations: RecentDestination[];
  activeNavigation: ActiveNavigationState | null;
  preferences: UserPreferences;
  login: (credentials: LoginCredentials, role: SelfSelectableRole) => Promise<void>;
  loginAdminPortal: (email: string) => Promise<void>;
  logout: () => void;
  refreshScannedLocation: () => void;
  setScannedLocationDirect: (record: ScannedLocationRecord | null) => void;
  requestGpsLocation: () => void;
  clearGpsLocation: () => void;
  configureAndStartNavigation: (params: {
    poi: PointOfInterest;
    verticalPreference: VerticalAccessPreference;
    presentationMode: NavigationPresentationMode;
    usePrototypeGraph: boolean;
    originPointId?: string;
  }) => Promise<void>;
  recalculateNavigation: () => Promise<void>;
  setNavigationMode: (mode: NavigationPresentationMode) => void;
  setPrototypeGraphMode: (enabled: boolean) => Promise<void>;
  stepNavigation: (delta: -1 | 1) => void;
  cancelNavigation: () => void;
  updatePreferences: (patch: Partial<UserPreferences>) => void;
  clearPrivacyDeviceData: () => void;
}

function resolveOriginPointId(scanned: ScannedLocationRecord | null): string {
  if (!scanned) return 'CDS-F0-LOBBY';
  const match = qrService
    .getAvailableCheckpoints()
    .find((cp) => cp.id === scanned.checkpointId);
  const candidate = match?.linkedMapPointId;
  return candidate?.startsWith('CDS-') ? candidate : 'CDS-F0-LOBBY';
}

export function AppSessionContextProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<AuthSession | null>(() => authService.restoreSession());
  const [scannedLocation, setScannedLocation] = useState<ScannedLocationRecord | null>(() =>
    qrService.getRetainedScannedLocation(),
  );
  const [recentDestinations, setRecentDestinations] = useState<RecentDestination[]>(() =>
    campusService.getRecentDestinations(),
  );
  const [preferences, setPreferences] = useState<UserPreferences>(() => {
    const saved = readStorageJson<UserPreferences>(STORAGE_KEYS.preferences);
    return saved ?? DEFAULT_PREFERENCES;
  });
  const [activeNavigation, setActiveNavigation] = useState<ActiveNavigationState | null>(() =>
    readStorageJson<ActiveNavigationState>(STORAGE_KEYS.activeNavigation, window.sessionStorage),
  );

  const {
    gpsStatus,
    gpsPosition,
    requestGpsLocation,
    clearGpsLocation,
  } = useDeviceGps();

  const locationSource: LocationSourceKind = scannedLocation
    ? 'qr'
    : gpsPosition
      ? 'gps'
      : 'manual';

  const persistNavigation = useCallback((next: ActiveNavigationState | null) => {
    setActiveNavigation(next);
    if (next) {
      writeStorageJson(STORAGE_KEYS.activeNavigation, next, window.sessionStorage);
    } else {
      removeStorageKey(STORAGE_KEYS.activeNavigation, window.sessionStorage);
    }
  }, []);

  const login = useCallback(async (credentials: LoginCredentials, role: SelfSelectableRole) => {
    const nextSession = await authService.loginMock(credentials, role);
    setSession(nextSession);
  }, []);

  const loginAdminPortal = useCallback(async (email: string) => {
    const nextSession = await authService.loginAdminPortalMock(email);
    setSession(nextSession);
  }, []);

  const logout = useCallback(() => {
    authService.logout();
    setSession(null);
    persistNavigation(null);
  }, [persistNavigation]);

  const refreshScannedLocation = useCallback(() => {
    setScannedLocation(qrService.getRetainedScannedLocation());
  }, []);

  const setScannedLocationDirect = useCallback((record: ScannedLocationRecord | null) => {
    setScannedLocation(record);
    if (!record) {
      qrService.clearRetainedScannedLocation();
    }
  }, []);

  const configureAndStartNavigation = useCallback(
    async (params: {
      poi: PointOfInterest;
      verticalPreference: VerticalAccessPreference;
      presentationMode: NavigationPresentationMode;
      usePrototypeGraph: boolean;
      originPointId?: string;
    }) => {
      const updatedRecents = campusService.recordRecentDestination(params.poi);
      setRecentDestinations(updatedRecents);

      const originPointId = params.originPointId ?? resolveOriginPointId(scannedLocation);
      const destinationId = params.poi.id;
      const comparison = await routingService.calculateRouteFromBackend({
        originPointId, destinationId, verticalPreference: params.verticalPreference,
      });

      persistNavigation({
        destinationId: params.poi.id,
        originPointId,
        destinationNameEn: params.poi.name.en,
        destinationNameAr: params.poi.name.ar,
        destinationBuildingId: params.poi.buildingId,
        destinationCategory: params.poi.category,
        verticalPreference: params.verticalPreference,
        presentationMode: params.presentationMode,
        routeComparison: comparison,
        activeRoute: comparison.primaryRoute,
        currentStepIndex: 0,
        usePrototypeGraph: true,
        recalculationCount: 0,
        lastRecalculatedAt: null,
        startedAt: new Date().toISOString(),
      });
    },
    [persistNavigation, scannedLocation],
  );

  const recalculateNavigation = useCallback(async () => {
    if (!activeNavigation) return;
    const originPointId = resolveOriginPointId(scannedLocation);
    const destinationId = activeNavigation.destinationId;
    const comparison = await routingService.calculateRouteFromBackend({
      originPointId: activeNavigation.originPointId ?? originPointId,
      destinationId, verticalPreference: activeNavigation.verticalPreference,
    });

    persistNavigation({
      ...activeNavigation,
      routeComparison: comparison,
      activeRoute: comparison.primaryRoute,
      currentStepIndex: 0,
      recalculationCount: (activeNavigation.recalculationCount ?? 0) + 1,
      lastRecalculatedAt: new Date().toISOString(),
    });
  }, [activeNavigation, persistNavigation, scannedLocation]);

  const setNavigationMode = useCallback(
    (mode: NavigationPresentationMode) => {
      if (!activeNavigation) return;
      persistNavigation({ ...activeNavigation, presentationMode: mode });
    },
    [activeNavigation, persistNavigation],
  );

  const setPrototypeGraphMode = useCallback(
    async (enabled: boolean) => {
      void enabled;
      if (!activeNavigation) return;
      const originPointId = resolveOriginPointId(scannedLocation);
      const destinationId = activeNavigation.destinationId;
      const comparison = await routingService.calculateRouteFromBackend({
        originPointId: activeNavigation.originPointId ?? originPointId,
        destinationId, verticalPreference: activeNavigation.verticalPreference,
      });
      persistNavigation({
        ...activeNavigation,
        usePrototypeGraph: enabled,
        routeComparison: comparison,
        activeRoute: comparison.primaryRoute,
        currentStepIndex: 0,
      });
    },
    [activeNavigation, persistNavigation, scannedLocation],
  );

  const stepNavigation = useCallback(
    (delta: -1 | 1) => {
      if (!activeNavigation?.activeRoute) return;
      const maxIndex = Math.max(0, activeNavigation.activeRoute.steps.length - 1);
      const nextIndex = Math.min(maxIndex, Math.max(0, activeNavigation.currentStepIndex + delta));
      persistNavigation({ ...activeNavigation, currentStepIndex: nextIndex });
    },
    [activeNavigation, persistNavigation],
  );

  const cancelNavigation = useCallback(() => {
    persistNavigation(null);
  }, [persistNavigation]);

  const updatePreferences = useCallback((patch: Partial<UserPreferences>) => {
    setPreferences((prev) => {
      const next = { ...prev, ...patch };
      writeStorageJson(STORAGE_KEYS.preferences, next);
      return next;
    });
  }, []);

  const clearPrivacyDeviceData = useCallback(() => {
    qrService.clearRetainedScannedLocation();
    campusService.clearRecentDestinations();
    shareService.clearShareSession();
    clearGpsLocation();
    setScannedLocation(null);
    setRecentDestinations([]);
    persistNavigation(null);
  }, [clearGpsLocation, persistNavigation]);

  const value = useMemo<AppSessionContextValue>(
    () => ({
      session,
      isAuthenticated: Boolean(session),
      isAdmin: session?.user.role === 'admin',
      scannedLocation,
      gpsStatus,
      gpsPosition,
      locationSource,
      recentDestinations,
      activeNavigation,
      preferences,
      login,
      loginAdminPortal,
      logout,
      refreshScannedLocation,
      setScannedLocationDirect,
      requestGpsLocation,
      clearGpsLocation,
      configureAndStartNavigation,
      recalculateNavigation,
      setNavigationMode,
      setPrototypeGraphMode,
      stepNavigation,
      cancelNavigation,
      updatePreferences,
      clearPrivacyDeviceData,
    }),
    [
      session,
      scannedLocation,
      gpsStatus,
      gpsPosition,
      locationSource,
      recentDestinations,
      activeNavigation,
      preferences,
      login,
      loginAdminPortal,
      logout,
      refreshScannedLocation,
      setScannedLocationDirect,
      requestGpsLocation,
      clearGpsLocation,
      configureAndStartNavigation,
      recalculateNavigation,
      setNavigationMode,
      setPrototypeGraphMode,
      stepNavigation,
      cancelNavigation,
      updatePreferences,
      clearPrivacyDeviceData,
    ],
  );

  return <AppSessionContext.Provider value={value}>{children}</AppSessionContext.Provider>;
}
