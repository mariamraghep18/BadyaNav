# BADYNAV — Super Admin Provisioning & RBAC Governance Guide

## 1. Zero Public Admin Signup Policy
- Public endpoints **never** accept role selection for `ADMIN` or `SUPER_ADMIN`.
- Standard registration (`POST /api/v1/auth/register`) creates `USER` accounts with `affiliationVerified = false`.

## 2. Initial Super Admin Provisioning Procedure
On backend boot (`SuperAdminBootstrapRunner`), Spring Boot checks `app_users` for an existing `SUPER_ADMIN`.
- If none exists **and** both environment variables are supplied:
  - `BADYNAV_INITIAL_SUPER_ADMIN_EMAIL=<university-admin-email>`
  - `BADYNAV_INITIAL_SUPER_ADMIN_PASSWORD=<strong-password-min-8-chars>`
- It hashes the password using `BCryptPasswordEncoder`, creates the single `SUPER_ADMIN` record, sets `emailVerified=true`, and logs `SUPER_ADMIN_PROVISIONED` to `audit_logs` (never logging plaintext secrets).
- If the variables are omitted, the server refuses to create any default fallback admin account and logs a provisioning warning.

## 3. Daily Admin Sign-In & Role Delegation
1. Any `ADMIN` or `SUPER_ADMIN` signs in strictly via `/admin/login`.
2. They must submit **both** their valid BCrypt password AND a single-use 6-digit **SMTP Email OTP** (`purpose=ADMIN_LOGIN`).
3. Only `SUPER_ADMIN` may promote or demote accounts between `USER` and `ADMIN` (`PATCH /api/v1/admin/users/{id}/role`), protected by `@PreAuthorize("hasRole('SUPER_ADMIN')")`.

## 4. University Domain & Affiliation Verification Policy
- `BADYNAV_ALLOWED_EMAIL_DOMAINS`: Comma-separated list of permitted university email domains (empty = domain check left open with warning until Badya University IT confirms official domain whitelist).
- `affiliationVerified` remains `false` for self-registered users until verified by an authorized Super Admin / Admin or a future official Badya University IT SSO / directory feed.
