import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { appEnv } from '@/config/env';
import { STORAGE_KEYS } from '@/config/constants';
import { useDeviceGps, type GpsStatus } from '@/hooks/useDeviceGps';
import type { SelfSelectableRole } from '@/mocks/mockAuth';
import {
  authService,
  campusService,
  qrService,
  routingService,
  shareService,
  springBootService,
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
  theme: 'light' | 'dark';
  largeText: boolean;
  highContrast: boolean;
  clearInstructions: boolean;
  avoidStairs: boolean;
}

const DEFAULT_PREFERENCES: UserPreferences = {
  voiceEnabled: false,
  preferredMode: 'full-map',
  theme: 'light',
  largeText: false,
  highContrast: false,
  clearInstructions: false,
  avoidStairs: false,
};

export interface AppSessionContextValue {
  session: AuthSession | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  isGuest: boolean;
  scannedLocation: ScannedLocationRecord | null;
  gpsStatus: GpsStatus;
  gpsPosition: DeviceGpsPosition | null;
  locationSource: LocationSourceKind;
  recentDestinations: RecentDestination[];
  activeNavigation: ActiveNavigationState | null;
  preferences: UserPreferences;
  login: (credentials: LoginCredentials, role: SelfSelectableRole) => Promise<void>;
  continueAsGuest: () => Promise<void>;
  loginWithBackend: (params: {
    email: string;
    password?: string;
    otpCode?: string;
    rememberSession: boolean;
  }) => Promise<void>;
  registerWithBackend: (params: {
    email: string;
    universityMemberId: string;
    fullName: string;
    password: string;
    otpCode: string;
    rememberSession: boolean;
  }) => Promise<void>;
  loginAdminPortal: (email: string, password?: string, otpCode?: string) => Promise<void>;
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
  if (!scanned) return appEnv.isBackendConfigured ? 'CDS-F0-LOBBY' : 'proto-pt-adm-main';
  if (scanned.linkedMapPointId) return scanned.linkedMapPointId;
  const match = qrService
    .getAvailableCheckpoints()
    .find((cp) => cp.id === scanned.checkpointId);
  return match?.linkedMapPointId ?? (appEnv.isBackendConfigured ? 'CDS-F0-LOBBY' : 'proto-pt-adm-main');
}

function persistAuthSession(nextSession: AuthSession): void {
  const storage = nextSession.rememberSession ? window.localStorage : window.sessionStorage;
  removeStorageKey(STORAGE_KEYS.session, window.localStorage);
  removeStorageKey(STORAGE_KEYS.session, window.sessionStorage);
  removeStorageKey(STORAGE_KEYS.authToken, window.localStorage);
  removeStorageKey(STORAGE_KEYS.authToken, window.sessionStorage);
  writeStorageJson(STORAGE_KEYS.session, nextSession, storage);
  if (nextSession.token) {
    writeStorageJson(STORAGE_KEYS.authToken, nextSession.token, storage);
  }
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
    const saved = readStorageJson<Partial<UserPreferences>>(STORAGE_KEYS.preferences);
    return { ...DEFAULT_PREFERENCES, ...(saved ?? {}) };
  });

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', preferences.theme === 'dark');
    root.classList.toggle('badya-a11y-large-text', Boolean(preferences.largeText));
    root.classList.toggle('badya-a11y-high-contrast', Boolean(preferences.highContrast));
  }, [preferences.theme, preferences.largeText, preferences.highContrast]);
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

  const continueAsGuest = useCallback(async () => {
    const nextSession: AuthSession = appEnv.isBackendConfigured
      ? await springBootService.continueAsGuest()
      : {
          user: {
            id: 'guest-campus-visitor',
            identifier: 'guest',
            email: 'guest@badya.visitor.local',
            fullName: 'Campus Guest',
            role: 'guest',
            emailOtpVerified: false,
            affiliationVerified: false,
            isMockAccount: true,
          },
          token: null,
          issuedAt: new Date().toISOString(),
          rememberSession: false,
          authMode: 'mock-phase-1',
        };
    persistAuthSession(nextSession);
    setSession(nextSession);
  }, []);

  const loginWithBackend = useCallback(
    async (params: {
      email: string;
      password?: string;
      otpCode?: string;
      rememberSession: boolean;
    }) => {
      const nextSession = await springBootService.loginBackend({
        email: params.email,
        password: params.password,
        otpCode: params.otpCode,
        adminPortal: false,
        rememberSession: params.rememberSession,
      });
      persistAuthSession(nextSession);
      setSession(nextSession);
    },
    [],
  );

  const registerWithBackend = useCallback(
    async (params: {
      email: string;
      universityMemberId: string;
      fullName: string;
      password: string;
      otpCode: string;
      rememberSession: boolean;
    }) => {
      const nextSession = await springBootService.registerUser(params);
      persistAuthSession(nextSession);
      setSession(nextSession);
    },
    [],
  );

  const loginAdminPortal = useCallback(
    async (email: string, password?: string, otpCode?: string) => {
      const nextSession = appEnv.isBackendConfigured
        ? await springBootService.loginBackend({
            email,
            password,
            otpCode,
            adminPortal: true,
            rememberSession: false,
          })
        : await authService.loginAdminPortalMock(email);
      persistAuthSession(nextSession);
      setSession(nextSession);
    },
    [],
  );

  const logout = useCallback(() => {
    authService.logout();
    springBootService.clearCache();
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
      const destinationId = appEnv.isBackendConfigured
        ? params.poi.id
        : (params.poi.linkedMapPointId ?? 'proto-pt-adm-main');

      const comparison = appEnv.isBackendConfigured
        ? await routingService.calculateRouteFromBackend({
            originPointId,
            destinationId,
            verticalPreference: params.verticalPreference,
          })
        : routingService.calculateRouteComparison(
            {
              originPointId,
              destinationId,
              verticalPreference: params.verticalPreference,
            },
            params.usePrototypeGraph,
          );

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
        usePrototypeGraph: appEnv.isBackendConfigured ? true : params.usePrototypeGraph,
        recalculationCount: 0,
        lastRecalculatedAt: null,
        startedAt: new Date().toISOString(),
      });
    },
    [persistNavigation, scannedLocation],
  );

  const recalculateNavigation = useCallback(async () => {
    if (!activeNavigation) return;
    const poi = campusService
      .getPois()
      .find((p) => p.id === activeNavigation.destinationId);
    const originPointId = activeNavigation.originPointId ?? resolveOriginPointId(scannedLocation);
    const destinationId = appEnv.isBackendConfigured
      ? activeNavigation.destinationId
      : (poi?.linkedMapPointId ?? 'proto-pt-adm-main');

    const comparison = appEnv.isBackendConfigured
      ? await routingService.calculateRouteFromBackend({
          originPointId,
          destinationId,
          verticalPreference: activeNavigation.verticalPreference,
        })
      : routingService.calculateRouteComparison(
          {
            originPointId,
            destinationId,
            verticalPreference: activeNavigation.verticalPreference,
          },
          activeNavigation.usePrototypeGraph,
        );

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
      if (!activeNavigation) return;
      const poi = campusService
        .getPois()
        .find((p) => p.id === activeNavigation.destinationId);
      const originPointId = activeNavigation.originPointId ?? resolveOriginPointId(scannedLocation);
      const destinationId = appEnv.isBackendConfigured
        ? activeNavigation.destinationId
        : (poi?.linkedMapPointId ?? 'proto-pt-adm-main');

      const comparison = appEnv.isBackendConfigured
        ? await routingService.calculateRouteFromBackend({
            originPointId,
            destinationId,
            verticalPreference: activeNavigation.verticalPreference,
          })
        : routingService.calculateRouteComparison(
            {
              originPointId,
              destinationId,
              verticalPreference: activeNavigation.verticalPreference,
            },
            enabled,
          );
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
      isAdmin:
        session?.user.role === 'admin' || session?.user.role === 'super_admin',
      isGuest: session?.user.role === 'guest',
      scannedLocation,
      gpsStatus,
      gpsPosition,
      locationSource,
      recentDestinations,
      activeNavigation,
      preferences,
      login,
      continueAsGuest,
      loginWithBackend,
      registerWithBackend,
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
      continueAsGuest,
      loginWithBackend,
      registerWithBackend,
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
