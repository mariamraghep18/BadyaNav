import { useState, type FormEvent } from 'react';
import { Eye, EyeOff, Lock, MapPin, ShieldCheck, User } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  BrandLogo,
  Button,
  Card,
  Input,
  MockPhaseBanner,
} from '@/components/ui';
import { useAppSession, useI18n } from '@/hooks';
import { OnboardingLayout } from '@/layouts/OnboardingLayout';
import type { SelfSelectableRole } from '@/mocks/mockAuth';
import { campusService } from '@/services';
import { validateLoginInput } from '@/utils/validation';

const SELF_SELECTABLE_ROLES: Array<{ id: SelfSelectableRole; labelEn: string; labelAr: string }> = [
  { id: 'student', labelEn: 'Student', labelAr: 'طالب' },
  { id: 'faculty', labelEn: 'Faculty', labelAr: 'عضو هيئة تدريس' },
  { id: 'staff', labelEn: 'Staff', labelAr: 'موظف إداري' },
  { id: 'visitor', labelEn: 'Visitor', labelAr: 'زائر' },
];

export function LoginPage() {
  const { t, language, pickText } = useI18n();
  const { login, scannedLocation } = useAppSession();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = (location.state as { from?: string } | null)?.from ?? '/home';

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberSession, setRememberSession] = useState(true);
  const [selectedRole, setSelectedRole] = useState<SelfSelectableRole>('student');
  const [identifierError, setIdentifierError] = useState<string | undefined>();
  const [passwordError, setPasswordError] = useState<string | undefined>();
  const [submitting, setSubmitting] = useState(false);

  const scannedBuilding = scannedLocation
    ? campusService.getBuildingById(scannedLocation.buildingId)
    : undefined;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const check = validateLoginInput(identifier, password);

    setIdentifierError(
      check.identifierError === 'required'
        ? t.login.errors.identifierRequired
        : check.identifierError === 'invalid-format'
          ? t.login.errors.identifierInvalid
          : undefined,
    );
    setPasswordError(
      check.passwordError === 'required'
        ? t.login.errors.passwordRequired
        : check.passwordError === 'too-short'
          ? t.login.errors.passwordShort
          : undefined,
    );

    if (!check.isValid) return;

    setSubmitting(true);
    try {
      await login({ identifier, password, rememberSession }, selectedRole);
      void navigate(redirectTo, { replace: true });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <OnboardingLayout>
      <div className="mx-auto w-full max-w-md space-y-4">
        {scannedLocation && (
          <div className="rounded-2xl border border-[#C5E0CF] bg-[#EAF4EE] p-3.5 flex items-start gap-3">
            <MapPin className="h-5 w-5 text-[#2C6E49] shrink-0 mt-0.5" aria-hidden="true" />
            <div className="min-w-0 space-y-0.5">
              <p className="text-xs font-bold text-[#235A3B]">
                {t.login.scannedCheckpointBanner}
              </p>
              <p className="text-xs text-[#1E1915] font-medium truncate">
                {scannedBuilding ? pickText(scannedBuilding.name) : scannedLocation.buildingId} ·{' '}
                {pickText(scannedLocation.label)}
              </p>
            </div>
          </div>
        )}

        <Card accent="brown" padding="lg" className="space-y-5">
          <div className="text-center space-y-2">
            <div className="flex justify-center">
              <BrandLogo variant="compact" />
            </div>
            <h1 className="text-xl font-bold text-[#1E1915]">{t.login.title}</h1>
            <p className="text-xs sm:text-sm text-[#5D5247]">{t.login.subtitle}</p>
          </div>

          <MockPhaseBanner
            tone="gold"
            title={t.login.mockBannerTitle}
            body={t.login.mockBannerBody}
          />

          <form onSubmit={(e) => void handleSubmit(e)} noValidate className="space-y-4">
            <Input
              label={t.login.identifierLabel}
              placeholder={t.login.identifierPlaceholder}
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              errorText={identifierError}
              autoComplete="username"
              leftAdornment={<User className="h-4 w-4" aria-hidden="true" />}
            />

            <Input
              label={t.login.passwordLabel}
              placeholder={t.login.passwordPlaceholder}
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              errorText={passwordError}
              autoComplete="current-password"
              leftAdornment={<Lock className="h-4 w-4" aria-hidden="true" />}
              rightAdornment={
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? t.login.hidePassword : t.login.showPassword}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#5D5247] hover:bg-[#FAF7F2] cursor-pointer"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              }
            />

            <div className="space-y-1.5">
              <span className="text-xs font-semibold text-[#1E1915] block">
                {t.login.roleLabel}
              </span>
              <div className="grid grid-cols-2 gap-2">
                {SELF_SELECTABLE_ROLES.map((roleOpt) => (
                  <button
                    key={roleOpt.id}
                    type="button"
                    onClick={() => setSelectedRole(roleOpt.id)}
                    className={`rounded-xl border px-3 py-2 text-xs font-semibold transition-colors cursor-pointer min-h-10 ${selectedRole === roleOpt.id
                        ? 'border-[#3B2516] bg-[#3B2516] text-white'
                        : 'border-[#E7DFD3] bg-[#FAF7F2] text-[#5D5247] hover:bg-[#F4EFE6]'
                      }`}
                  >
                    {language === 'ar' ? roleOpt.labelAr : roleOpt.labelEn}
                  </button>
                ))}
              </div>
              <p className="text-[11px] text-[#6D6258]">{t.login.roleHint}</p>
            </div>

            <label className="flex items-center gap-2 text-xs text-[#5D5247] cursor-pointer">
              <input
                type="checkbox"
                checked={rememberSession}
                onChange={(e) => setRememberSession(e.target.checked)}
                className="h-4 w-4 accent-[#3B2516]"
              />
              <span>{t.login.rememberLabel}</span>
            </label>

            <Button type="submit" variant="primary" size="lg" fullWidth loading={submitting}>
              {t.login.signInCta}
            </Button>
          </form>
        </Card>

        <Card padding="md" className="flex items-center justify-between gap-3">
          <div className="min-w-0 space-y-0.5">
            <p className="text-xs font-bold text-[#3B2516] flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-[#B84A42]" aria-hidden="true" />
              {t.login.adminPortalTitle}
            </p>
            <p className="text-[11px] text-[#6D6258]">{t.login.adminPortalDesc}</p>
          </div>
          <Link
            to="/admin/login"
            className="shrink-0 rounded-xl border border-[#D3C7B4] bg-[#FAF7F2] hover:bg-[#F4EFE6] px-3 py-2 text-xs font-semibold text-[#3B2516]"
          >
            {t.login.adminPortalLink}
          </Link>
        </Card>
      </div>
    </OnboardingLayout>
  );
}
