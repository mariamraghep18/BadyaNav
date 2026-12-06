import { useState, type FormEvent } from 'react';
import {
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Mail,
  MapPin,
  ShieldCheck,
  User,
  UserCheck,
  UserPlus,
} from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Badge,
  BrandLogo,
  Button,
  Card,
  Input,
  MockPhaseBanner,
  StateView,
} from '@/components/ui';
import { appEnv } from '@/config/env';
import { useAppSession, useI18n } from '@/hooks';
import { OnboardingLayout } from '@/layouts/OnboardingLayout';
import type { SelfSelectableRole } from '@/mocks/mockAuth';
import { campusService, springBootService } from '@/services';
import { validateLoginInput } from '@/utils/validation';

const SELF_SELECTABLE_ROLES: Array<{ id: SelfSelectableRole; labelEn: string; labelAr: string }> = [
  { id: 'student', labelEn: 'Student', labelAr: 'طالب' },
  { id: 'faculty', labelEn: 'Faculty', labelAr: 'عضو هيئة تدريس' },
  { id: 'staff', labelEn: 'Staff', labelAr: 'موظف إداري' },
  { id: 'visitor', labelEn: 'Visitor', labelAr: 'زائر' },
];

export function LoginPage() {
  const { t, language, pickText } = useI18n();
  const { login, continueAsGuest, loginWithBackend, registerWithBackend, scannedLocation } =
    useAppSession();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = (location.state as { from?: string } | null)?.from ?? '/home';

  const [authTab, setAuthTab] = useState<'signin' | 'register'>('signin');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [memberId, setMemberId] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [otpRequested, setOtpRequested] = useState(false);
  const [useOtpLogin, setUseOtpLogin] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [rememberSession, setRememberSession] = useState(true);
  const [selectedRole, setSelectedRole] = useState<SelfSelectableRole>('student');
  const [identifierError, setIdentifierError] = useState<string | undefined>();
  const [passwordError, setPasswordError] = useState<string | undefined>();
  const [backendError, setBackendError] = useState<string | undefined>();
  const [otpNotice, setOtpNotice] = useState<string | undefined>();
  const [submitting, setSubmitting] = useState(false);
  const [sendingOtp, setSendingOtp] = useState(false);

  const scannedBuilding = scannedLocation
    ? campusService.getBuildingById(scannedLocation.buildingId)
    : undefined;

  const handleSendBackendOtp = async (purpose: 'USER_SIGNUP' | 'USER_LOGIN') => {
    setBackendError(undefined);
    setOtpNotice(undefined);
    if (!identifier.trim().includes('@')) {
      setIdentifierError(t.login.errors.identifierInvalid);
      return;
    }
    setSendingOtp(true);
    try {
      await springBootService.requestOtp(identifier.trim(), purpose);
      setOtpRequested(true);
      setOtpNotice(t.login.otpSentNotice);
    } catch (err: unknown) {
      setBackendError(err instanceof Error ? err.message : 'Unable to send OTP code.');
    } finally {
      setSendingOtp(false);
    }
  };

  const handleGuestAccess = async () => {
    setSubmitting(true);
    setBackendError(undefined);
    try {
      await continueAsGuest();
      void navigate(redirectTo, { replace: true });
    } catch (err: unknown) {
      setBackendError(err instanceof Error ? err.message : 'Unable to start guest session.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setBackendError(undefined);

    if (appEnv.isBackendConfigured) {
      if (!identifier.trim().includes('@')) {
        setIdentifierError(t.login.errors.identifierInvalid);
        return;
      }
      setIdentifierError(undefined);

      if (authTab === 'register') {
        if (!fullName.trim() || !memberId.trim() || otpCode.trim().length !== 6 || password.length < 6) {
          setBackendError(
            pickText({
              en: 'Complete email, university ID, full name, password (min 6 chars), and 6-digit Email OTP.',
              ar: 'أكمل البريد الجامعي والرقم الجامعي والاسم وكلمة المرور ورمز OTP المكون من 6 أرقام.',
            }),
          );
          return;
        }
        setSubmitting(true);
        try {
          await registerWithBackend({
            email: identifier.trim(),
            universityMemberId: memberId.trim(),
            fullName: fullName.trim(),
            password,
            otpCode: otpCode.trim(),
            rememberSession,
          });
          void navigate(redirectTo, { replace: true });
        } catch (err: unknown) {
          setBackendError(err instanceof Error ? err.message : 'Registration failed.');
        } finally {
          setSubmitting(false);
        }
        return;
      }

      setSubmitting(true);
      try {
        await loginWithBackend({
          email: identifier.trim(),
          password: useOtpLogin ? undefined : password,
          otpCode: useOtpLogin ? otpCode.trim() : undefined,
          rememberSession,
        });
        void navigate(redirectTo, { replace: true });
      } catch (err: unknown) {
        setBackendError(err instanceof Error ? err.message : 'Sign-in failed.');
      } finally {
        setSubmitting(false);
      }
      return;
    }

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

          {!appEnv.isBackendConfigured ? (
            <MockPhaseBanner
              tone="gold"
              title={t.login.mockBannerTitle}
              body={t.login.mockBannerBody}
            />
          ) : (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-2 rounded-xl bg-[#FAF7F2] p-1 border border-[#E7DFD3]">
                <button
                  type="button"
                  onClick={() => {
                    setAuthTab('signin');
                    setBackendError(undefined);
                  }}
                  className={`rounded-lg px-3 py-2 text-xs font-bold cursor-pointer transition-colors ${
                    authTab === 'signin'
                      ? 'bg-[#3B2516] text-white'
                      : 'text-[#5D5247] hover:text-[#1E1915]'
                  }`}
                >
                  {t.login.modeSignIn}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAuthTab('register');
                    setBackendError(undefined);
                  }}
                  className={`rounded-lg px-3 py-2 text-xs font-bold cursor-pointer transition-colors ${
                    authTab === 'register'
                      ? 'bg-[#3B2516] text-white'
                      : 'text-[#5D5247] hover:text-[#1E1915]'
                  }`}
                >
                  {t.login.modeRegister}
                </button>
              </div>
              <Badge tone="gold">{t.login.emailDomainPendingNote}</Badge>
            </div>
          )}

          {backendError && (
            <StateView variant="error" title={backendError} />
          )}
          {otpNotice && (
            <StateView variant="success" title={otpNotice} />
          )}

          <form onSubmit={(e) => void handleSubmit(e)} noValidate className="space-y-4">
            <Input
              label={t.login.identifierLabel}
              placeholder={t.login.identifierPlaceholder}
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              errorText={identifierError}
              autoComplete="username"
              leftAdornment={<Mail className="h-4 w-4" aria-hidden="true" />}
            />

            {appEnv.isBackendConfigured && authTab === 'register' && (
              <>
                <Input
                  label={t.login.fullNameLabel}
                  placeholder={t.login.fullNamePlaceholder}
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  leftAdornment={<User className="h-4 w-4" aria-hidden="true" />}
                />
                <Input
                  label={t.login.memberIdLabel}
                  placeholder={t.login.memberIdPlaceholder}
                  value={memberId}
                  onChange={(e) => setMemberId(e.target.value)}
                  leftAdornment={<UserPlus className="h-4 w-4" aria-hidden="true" />}
                />
              </>
            )}

            {(!appEnv.isBackendConfigured || authTab === 'register' || !useOtpLogin) && (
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
            )}

            {appEnv.isBackendConfigured && (authTab === 'register' || useOtpLogin) && (
              <div className="space-y-2.5">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  fullWidth
                  loading={sendingOtp}
                  onClick={() =>
                    void handleSendBackendOtp(
                      authTab === 'register' ? 'USER_SIGNUP' : 'USER_LOGIN',
                    )
                  }
                >
                  {t.login.sendOtpCta}
                </Button>
                {(otpRequested || authTab === 'register') && (
                  <Input
                    label={t.login.otpLabel}
                    placeholder="123456"
                    inputMode="numeric"
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value)}
                    leftAdornment={<KeyRound className="h-4 w-4" aria-hidden="true" />}
                  />
                )}
              </div>
            )}

            {appEnv.isBackendConfigured && authTab === 'signin' && (
              <label className="flex items-center gap-2 text-xs text-[#5D5247] cursor-pointer">
                <input
                  type="checkbox"
                  checked={useOtpLogin}
                  onChange={(e) => setUseOtpLogin(e.target.checked)}
                  className="h-4 w-4 accent-[#3B2516]"
                />
                <span>
                  {pickText({
                    en: 'Sign in using single-use Email OTP instead of password',
                    ar: 'الدخول باستخدام رمز التحقق عبر البريد (OTP) بدلاً من كلمة المرور',
                  })}
                </span>
              </label>
            )}

            {!appEnv.isBackendConfigured && (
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
            )}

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
              {appEnv.isBackendConfigured && authTab === 'register'
                ? t.login.registerCta
                : t.login.signInCta}
            </Button>
          </form>

          <div className="pt-2 border-t border-[#E7DFD3]">
            <Button
              type="button"
              variant="secondary"
              size="md"
              fullWidth
              leftIcon={<UserCheck className="h-4 w-4" aria-hidden="true" />}
              onClick={() => void handleGuestAccess()}
            >
              {t.login.guestCta}
            </Button>
          </div>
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
