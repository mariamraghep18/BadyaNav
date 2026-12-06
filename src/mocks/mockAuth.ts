import type { AuthUser, UserRole } from '@/types';

/**
 * Prototype-only mock authentication builder.
 * NEVER stores plaintext passwords and NEVER allows self-selecting 'admin'.
 */
export type SelfSelectableRole = Exclude<UserRole, 'admin' | 'super_admin' | 'guest' | 'user'>;

export function createMockCampusUser(
  identifier: string,
  selectedRole: SelfSelectableRole,
): AuthUser {
  const trimmed = identifier.trim();
  const isEmail = trimmed.includes('@');
  const displaySlug = isEmail ? (trimmed.split('@')[0] ?? 'campus.member') : trimmed;
  const formattedName = displaySlug
    .split(/[._-]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');

  return {
    id: `mock-user-${displaySlug.toLowerCase()}`,
    identifier: trimmed,
    email: isEmail ? trimmed : `${trimmed}@badya.mock.local`,
    fullName: formattedName || 'Campus User',
    role: selectedRole,
    emailOtpVerified: false,
    isMockAccount: true,
  };
}
