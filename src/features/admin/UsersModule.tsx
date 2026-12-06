import { useState, type FormEvent } from 'react';
import { ShieldCheck, UserPlus } from 'lucide-react';
import { Badge, Button, Card, Input, MockPhaseBanner } from '@/components/ui';
import { useI18n } from '@/hooks';
import type { AdminUserRecord, UserRole } from '@/types';

interface UsersModuleProps {
  users: AdminUserRecord[];
  actorEmail: string;
  actorRole?: UserRole;
  backendMode?: boolean;
  onAddUser: (user: AdminUserRecord) => void;
  onUpdateUser: (userId: string, role: UserRole, status: AdminUserRecord['status']) => void;
  onVerifyAffiliation?: (userId: string, verified: boolean) => void | Promise<void>;
}

export function UsersModule({
  users,
  actorEmail,
  actorRole = 'admin',
  backendMode = false,
  onAddUser,
  onUpdateUser,
  onVerifyAffiliation,
}: UsersModuleProps) {
  const { pickText } = useI18n();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<UserRole>('staff');

  const handleAdd = (e: FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !email.trim()) return;
    onAddUser({
      id: `usr-${Date.now().toString(36)}`,
      fullName: fullName.trim(),
      email: email.trim(),
      username: email.trim().split('@')[0] ?? 'user',
      role,
      status: 'pending-otp',
      emailOtpStatus: 'pending-backend-otp',
      provisionedBy: actorEmail,
      lastActiveAt: null,
    });
    setFullName('');
    setEmail('');
  };

  return (
    <div className="space-y-4">
      <MockPhaseBanner
        tone="banner"
        title={pickText({
          en: 'Backend RBAC & Provisioning Boundary',
          ar: 'حدود الصلاحيات وإنشاء الحسابات بالخادم',
        })}
        body={pickText({
          en: 'Production role assignment and admin creation require authorized IT administrator credentials and backend Email OTP enforcement.',
          ar: 'يتطلب تعيين الصلاحيات وإنشاء حسابات الإدارة في الإنتاج تفويض مسؤول تقنية المعلومات والتحقق عبر OTP في الخادم.',
        })}
      />

      {!backendMode && (
        <Card accent="brown" padding="md" className="space-y-3">
          <h2 className="text-sm font-bold text-[#1E1915] flex items-center gap-2">
            <UserPlus className="h-4 w-4 text-[#CC783E]" aria-hidden="true" />
            {pickText({ en: 'Provision Mock User Account', ar: 'إضافة حساب مستخدم تجريبي' })}
          </h2>
          <form onSubmit={handleAdd} className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
            <Input
              placeholder={pickText({ en: 'Full Name', ar: 'الاسم الكامل' })}
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
            />
            <Input
              placeholder={pickText({ en: 'Email Address', ar: 'البريد الإلكتروني' })}
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as UserRole)}
              aria-label="Provisioned user role"
              className="min-h-11 rounded-xl border border-[#D3C7B4] bg-white px-3 text-sm"
            >
              <option value="student">student</option>
              <option value="faculty">faculty</option>
              <option value="staff">staff</option>
              <option value="visitor">visitor</option>
              <option value="admin">admin (IT provisioned)</option>
            </select>
            <Button type="submit" variant="primary">
              {pickText({ en: 'Provision', ar: 'إنشاء' })}
            </Button>
          </form>
        </Card>
      )}

      <div className="space-y-2.5">
        {users.map((usr) => (
          <Card key={usr.id} padding="sm" className="flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-1">
              <p className="text-sm font-bold text-[#1E1915] flex items-center gap-1.5">
                {(usr.role === 'admin' || usr.role === 'super_admin') && (
                  <ShieldCheck className="h-4 w-4 text-[#B84A42]" aria-hidden="true" />
                )}
                {usr.fullName}
              </p>
              <p className="text-xs text-[#6D6258]">
                {usr.email} · {usr.provisionedBy}
              </p>
              <div className="flex flex-wrap gap-1.5">
                <Badge tone="gold">{usr.emailOtpStatus}</Badge>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {(!backendMode || (actorRole === 'super_admin' && usr.role !== 'super_admin')) ? (
                <select
                  value={usr.role}
                  aria-label={`Role for ${usr.fullName}`}
                  onChange={(e) => onUpdateUser(usr.id, e.target.value as UserRole, usr.status)}
                  className="min-h-9 rounded-lg border border-[#D3C7B4] bg-white px-2 text-xs font-semibold"
                >
                  {backendMode ? (
                    <>
                      <option value="user">user</option>
                      <option value="admin">admin</option>
                    </>
                  ) : (
                    <>
                      <option value="student">student</option>
                      <option value="faculty">faculty</option>
                      <option value="staff">staff</option>
                      <option value="visitor">visitor</option>
                      <option value="admin">admin</option>
                    </>
                  )}
                </select>
              ) : (
                <Badge tone={usr.role === 'admin' || usr.role === 'super_admin' ? 'banner' : 'neutral'}>
                  {usr.role}
                </Badge>
              )}
              {backendMode && onVerifyAffiliation && usr.role === 'user' && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => void onVerifyAffiliation(usr.id, true)}
                >
                  {pickText({ en: 'Verify Affiliation', ar: 'اعتماد الانتساب' })}
                </Button>
              )}
              {(!backendMode || usr.role !== 'super_admin') && (
                <select
                  value={usr.status}
                  aria-label={`Status for ${usr.fullName}`}
                  onChange={(e) =>
                    onUpdateUser(usr.id, usr.role, e.target.value as AdminUserRecord['status'])
                  }
                  className="min-h-9 rounded-lg border border-[#D3C7B4] bg-white px-2 text-xs font-semibold"
                >
                  <option value="active">active</option>
                  {!backendMode && <option value="pending-otp">pending-otp</option>}
                  <option value="suspended">suspended</option>
                </select>
              )}
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
