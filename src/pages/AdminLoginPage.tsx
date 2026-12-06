import { useState, type FormEvent } from 'react';
import { KeyRound, Lock, Mail, ShieldCheck } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { Badge, BrandLogo, Button, Card, Input, MockPhaseBanner } from '@/components/ui';
import { appEnv } from '@/config/env';
import { useAppSession, useI18n } from '@/hooks';
import { OnboardingLayout } from '@/layouts/OnboardingLayout';
import { springBootService } from '@/services';
import { validateLoginInput } from '@/utils/validation';

export function AdminLoginPage() {
  const { t, pickText } = useI18n();
  const { loginAdminPortal } = useAppSession();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [passphrase, setPassphrase] = useState('');
  const [issuedOtp, setIssuedOtp] = useState<string | null>(null);
  const [otpRequestedBackend, setOtpRequestedBackend] = useState(false);
  const [otpInput, setOtpInput] = useState('');
  const [errorText, setErrorText] = useState<string | undefined>();
  const [submitting, setSubmitting] = useState(false);

  const handleRequestOtp = async (e: FormEvent) => {
    e.preventDefault();
    const check = validateLoginInput(email, passphrase);
    if (!email.includes('@') || check.identifierError) {
      setErrorText(t.adminLogin.invalidAdminEmail);
      return;
    }
    if (check.passwordError) {
      setErrorText(t.login.errors.passwordShort);
      return;
    }
    setErrorText(undefined);

    if (appEnv.isBackendConfigured) {
      setSubmitting(true);
      try {
        await springBootService.requestOtp(email.trim(), 'ADMIN_LOGIN');
        setOtpRequestedBackend(true);
      } catch (err: unknown) {
        setErrorText(err instanceof Error ? err.message : 'Unable to dispatch admin OTP.');
      } finally {
        setSubmitting(false);
      }
      return;
    }

    const code = String(Math.floor(100000 + Math.random() * 900000));
    setIssuedOtp(code);
  };

  const handleVerifyOtp = async (e: FormEvent) => {
    e.preventDefault();
    if (!appEnv.isBackendConfigured) {
      if (!issuedOtp || otpInput.trim() !== issuedOtp) {
        setErrorText(t.adminLogin.invalidOtp);
        return;
      }
    } else if (otpInput.trim().length !== 6) {
      setErrorText(t.adminLogin.invalidOtp);
      return;
    }
    setErrorText(undefined);
    setSubmitting(true);
    try {
      await loginAdminPortal(
        email.trim(),
        appEnv.isBackendConfigured ? passphrase : undefined,
        appEnv.isBackendConfigured ? otpInput.trim() : undefined,
      );
      void navigate('/admin', { replace: true });
    } catch (err: unknown) {
      setErrorText(err instanceof Error ? err.message : 'Administrator verification failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const showOtpStep = appEnv.isBackendConfigured ? otpRequestedBackend : Boolean(issuedOtp);

  return (
    <OnboardingLayout>
      <div className="mx-auto w-full max-w-md space-y-4">
        <Card accent="banner-red" padding="lg" className="space-y-5">
          <div className="text-center space-y-2">
            <div className="flex justify-center">
              <BrandLogo variant="compact" />
            </div>
            <Badge tone="banner">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              RBAC + OTP Boundary
            </Badge>
            <h1 className="text-xl font-bold text-[#1E1915]">{t.adminLogin.title}</h1>
            <p className="text-xs sm:text-sm text-[#5D5247]">{t.adminLogin.subtitle}</p>
          </div>

          <MockPhaseBanner
            tone="banner"
            title={t.adminLogin.bannerTitle}
            body={t.adminLogin.bannerBody}
          />

          {!showOtpStep ? (
            <form onSubmit={(e) => void handleRequestOtp(e)} noValidate className="space-y-4">
              <Input
                label={t.adminLogin.emailLabel}
                placeholder={t.adminLogin.emailPlaceholder}
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                leftAdornment={<Mail className="h-4 w-4" aria-hidden="true" />}
              />
              <Input
                label={t.adminLogin.passwordLabel}
                type="password"
                placeholder={t.login.passwordPlaceholder}
                value={passphrase}
                onChange={(e) => setPassphrase(e.target.value)}
                errorText={errorText}
                leftAdornment={<Lock className="h-4 w-4" aria-hidden="true" />}
              />
              <Button type="submit" variant="banner" size="lg" fullWidth loading={submitting}>
                {appEnv.isBackendConfigured ? t.login.sendOtpCta : t.adminLogin.requestOtpBtn}
              </Button>
            </form>
          ) : (
            <form onSubmit={(e) => void handleVerifyOtp(e)} noValidate className="space-y-4">
              {!appEnv.isBackendConfigured && issuedOtp ? (
                <div className="rounded-xl border border-[#D6BD99] bg-[#FAF7F2] p-3 text-xs space-y-1">
                  <p className="font-semibold text-[#5D5247]">{t.adminLogin.otpGeneratedNotice}</p>
                  <p className="font-mono text-lg font-bold tracking-widest text-[#3B2516]">
                    {issuedOtp}
                  </p>
                </div>
              ) : (
                <div className="rounded-xl border border-[#C5E0CF] bg-[#EAF4EE] p-3 text-xs text-[#235A3B]">
                  {pickText({
                    en: 'A single-use 6-digit OTP was sent to the administrator email via Spring Boot SMTP.',
                    ar: 'تم إرسال رمز تحقق مكون من ٦ أرقام إلى بريد المسؤول عبر خادم البريد.',
                  })}
                </div>
              )}

              <Input
                label={t.adminLogin.otpLabel}
                placeholder="6-digit OTP"
                inputMode="numeric"
                value={otpInput}
                onChange={(e) => setOtpInput(e.target.value)}
                errorText={errorText}
                leftAdornment={<KeyRound className="h-4 w-4" aria-hidden="true" />}
              />

              <Button
                type="submit"
                variant="primary"
                size="lg"
                fullWidth
                loading={submitting}
              >
                {t.adminLogin.verifyAndEnter}
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                fullWidth
                onClick={() => {
                  setIssuedOtp(null);
                  setOtpRequestedBackend(false);
                  setOtpInput('');
                  setErrorText(undefined);
                }}
              >
                {pickText({
                  en: 'Change email or request a new code',
                  ar: 'تغيير البريد أو طلب رمز جديد',
                })}
              </Button>
            </form>
          )}

          <div className="text-center pt-1">
            <Link to="/login" className="text-xs font-semibold text-[#5D5247] hover:underline">
              {t.adminLogin.backToUserLogin}
            </Link>
          </div>
        </Card>
      </div>
    </OnboardingLayout>
  );
}
