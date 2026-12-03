import { useState, type FormEvent } from 'react';
import { KeyRound, Lock, Mail, ShieldCheck } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { Badge, BrandLogo, Button, Card, Input, MockPhaseBanner } from '@/components/ui';
import { useAppSession, useI18n } from '@/hooks';
import { OnboardingLayout } from '@/layouts/OnboardingLayout';
import { validateLoginInput } from '@/utils/validation';

export function AdminLoginPage() {
  const { t } = useI18n();
  const { loginAdminPortal } = useAppSession();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [passphrase, setPassphrase] = useState('');
  const [issuedOtp, setIssuedOtp] = useState<string | null>(null);
  const [otpInput, setOtpInput] = useState('');
  const [errorText, setErrorText] = useState<string | undefined>();
  const [submitting, setSubmitting] = useState(false);

  const handleRequestOtp = (e: FormEvent) => {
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
    const code = String(Math.floor(100000 + Math.random() * 900000));
    setIssuedOtp(code);
  };

  const handleVerifyOtp = async (e: FormEvent) => {
    e.preventDefault();
    if (!issuedOtp || otpInput.trim() !== issuedOtp) {
      setErrorText(t.adminLogin.invalidOtp);
      return;
    }
    setSubmitting(true);
    try {
      await loginAdminPortal(email);
      void navigate('/admin', { replace: true });
    } finally {
      setSubmitting(false);
    }
  };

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

          {!issuedOtp ? (
            <form onSubmit={handleRequestOtp} noValidate className="space-y-4">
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
              <Button type="submit" variant="banner" size="lg" fullWidth>
                {t.adminLogin.requestOtpBtn}
              </Button>
            </form>
          ) : (
            <form onSubmit={(e) => void handleVerifyOtp(e)} noValidate className="space-y-4">
              <div className="rounded-xl border border-[#D6BD99] bg-[#FAF7F2] p-3 text-xs space-y-1">
                <p className="font-semibold text-[#5D5247]">{t.adminLogin.otpGeneratedNotice}</p>
                <p className="font-mono text-lg font-bold tracking-widest text-[#3B2516]">
                  {issuedOtp}
                </p>
              </div>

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
