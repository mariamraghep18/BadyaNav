export type UserRole =
  | 'guest'
  | 'user'
  | 'student'
  | 'faculty'
  | 'staff'
  | 'visitor'
  | 'admin'
  | 'super_admin';

export interface AuthUser {
  id: string;
  identifier: string;
  email: string;
  fullName: string;
  role: UserRole;
  department?: string;
  universityMemberId?: string;
  emailOtpVerified: boolean;
  affiliationVerified?: boolean;
  isMockAccount: boolean;
}

export interface AuthSession {
  user: AuthUser;
  token?: string | null;
  issuedAt: string;
  rememberSession: boolean;
  authMode: 'mock-phase-1' | 'spring-boot-sso' | 'spring-boot-jwt' | 'spring-boot-guest';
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
