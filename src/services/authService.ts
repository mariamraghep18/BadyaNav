import { STORAGE_KEYS } from '@/config/constants';
import {
  createMockCampusUser,
  type SelfSelectableRole,
} from '@/mocks/mockAuth';
import type { AuthSession, LoginCredentials } from '@/types';
import { readStorageJson, removeStorageKey, writeStorageJson } from '@/utils/storage';

export interface AuthServiceContract {
  restoreSession(): AuthSession | null;
  loginMock(credentials: LoginCredentials, role: SelfSelectableRole): Promise<AuthSession>;
  loginAdminPortalMock(email: string): Promise<AuthSession>;
  logout(): void;
}

function resolveSessionStorage(remember: boolean): Storage {
  return remember ? window.localStorage : window.sessionStorage;
}

export const authService: AuthServiceContract = {
  restoreSession(): AuthSession | null {
    const local = readStorageJson<AuthSession>(STORAGE_KEYS.session, window.localStorage);
    if (local) return local;
    return readStorageJson<AuthSession>(STORAGE_KEYS.session, window.sessionStorage);
  },

  async loginMock(credentials: LoginCredentials, role: SelfSelectableRole): Promise<AuthSession> {
    // Password is validated client-side and NEVER persisted or placed in session objects.
    const user = createMockCampusUser(credentials.identifier, role);
    const session: AuthSession = {
      user,
      issuedAt: new Date().toISOString(),
      rememberSession: credentials.rememberSession,
      authMode: 'mock-phase-1',
    };
    removeStorageKey(STORAGE_KEYS.session, window.localStorage);
    removeStorageKey(STORAGE_KEYS.session, window.sessionStorage);
    removeStorageKey(STORAGE_KEYS.authToken, window.localStorage);
    removeStorageKey(STORAGE_KEYS.authToken, window.sessionStorage);
    writeStorageJson(
      STORAGE_KEYS.session,
      session,
      resolveSessionStorage(credentials.rememberSession),
    );
    return Promise.resolve(session);
  },

  async loginAdminPortalMock(email: string): Promise<AuthSession> {
    const trimmed = email.trim().toLowerCase();
    const session: AuthSession = {
      user: {
        id: `mock-admin-${trimmed.split('@')[0] ?? 'ops'}`,
        identifier: trimmed,
        email: trimmed,
        fullName: 'Authorized Prototype Administrator',
        role: 'admin',
        department: 'Campus IT & Navigation Governance',
        emailOtpVerified: true,
        isMockAccount: true,
      },
      issuedAt: new Date().toISOString(),
      rememberSession: false,
      authMode: 'mock-phase-1',
    };
    removeStorageKey(STORAGE_KEYS.session, window.localStorage);
    writeStorageJson(STORAGE_KEYS.session, session, window.sessionStorage);
    return Promise.resolve(session);
  },

  logout(): void {
    removeStorageKey(STORAGE_KEYS.session, window.localStorage);
    removeStorageKey(STORAGE_KEYS.session, window.sessionStorage);
    removeStorageKey(STORAGE_KEYS.authToken, window.localStorage);
    removeStorageKey(STORAGE_KEYS.authToken, window.sessionStorage);
    removeStorageKey(STORAGE_KEYS.authToken, window.localStorage);
    removeStorageKey(STORAGE_KEYS.authToken, window.sessionStorage);
  },
};
