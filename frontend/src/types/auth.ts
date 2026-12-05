export type UserRole = 'student' | 'faculty' | 'staff' | 'visitor' | 'admin';

export interface AuthUser {
  id: string;
  identifier: string;
  email: string;
  fullName: string;
  role: UserRole;
  department?: string;
  emailOtpVerified: boolean;
  isMockAccount: boolean;
}

export interface AuthSession {
  user: AuthUser;
  issuedAt: string;
  rememberSession: boolean;
  authMode: 'mock-phase-1' | 'spring-boot-sso';
}

export interface LoginCredentials {
  /** University email or username/university ID */
  identifier: string;
  password: string;
  rememberSession: boolean;
}

export interface AuthStatusState {
  session: AuthSession | null;
  isAuthenticated: boolean;
  isInitializing: boolean;
}
