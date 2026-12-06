import { useEffect } from 'react';
import { ArrowRight, Building2, Compass, Globe2, Layers, QrCode } from 'lucide-react';
import { motion } from 'framer-motion';
import { useLocation, useNavigate } from 'react-router-dom';
import { Badge, BrandLogo, Button, Card } from '@/components/ui';
import { useAppSession, useI18n, useReducedMotionPref } from '@/hooks';
import { OnboardingLayout } from '@/layouts/OnboardingLayout';
import { cn } from '@/utils/cn';

export function WelcomePage() {
  const { language, setLanguage, t } = useI18n();
  const { isAuthenticated, continueAsGuest, logout } = useAppSession();
  const prefersReducedMotion = useReducedMotionPref();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const navState = location.state as { signedOut?: boolean } | null;
    if (navState?.signedOut) {
      logout();
      void navigate('/', { replace: true, state: null });
    }
  }, [location.state, logout, navigate]);

  return (
    <OnboardingLayout>
      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.28 }}
        className="mx-auto w-full max-w-2xl space-y-5"
      >
        <Card padding="none" className="overflow-hidden border-[#D3C7B4]">
          <div className="badya-hero-gradient px-5 py-7 sm:px-8 sm:py-9 text-center text-[#FBF9F5] space-y-5">
            <div className="flex justify-center">
              <BrandLogo variant="crest" />
            </div>

            <div className="space-y-2.5 max-w-xl mx-auto">
              <Badge tone="gold" className="bg-[#3B2516] text-[#D6BD99] border-[#D6BD99]/35">
                <Compass className="h-3.5 w-3.5 text-[#CC783E]" aria-hidden="true" />
                {t.welcome.badge}
              </Badge>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#D6BD99]">
                {t.common.fullName}
              </p>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
                {t.welcome.title}
              </h1>
              <p className="text-sm sm:text-base text-[#FBF9F5]/85 leading-relaxed">
                {t.welcome.subtitle}
              </p>
            </div>

            <div className="grid grid-cols-3 gap-2 sm:gap-3 pt-2 max-w-lg mx-auto">
              <div className="rounded-xl bg-white/10 border border-white/15 px-2.5 py-2.5">
                <Building2 className="h-4 w-4 mx-auto text-[#D6BD99] mb-1" aria-hidden="true" />
                <p className="text-[11px] sm:text-xs font-semibold text-white">
                  {t.welcome.buildingsCountLabel}
                </p>
              </div>
              <div className="rounded-xl bg-white/10 border border-white/15 px-2.5 py-2.5">
                <Layers className="h-4 w-4 mx-auto text-[#D6BD99] mb-1" aria-hidden="true" />
                <p className="text-[11px] sm:text-xs font-semibold text-white">
                  {t.welcome.floorsPerBuildingLabel}
                </p>
              </div>
              <div className="rounded-xl bg-white/10 border border-white/15 px-2.5 py-2.5">
                <Globe2 className="h-4 w-4 mx-auto text-[#D6BD99] mb-1" aria-hidden="true" />
                <p className="text-[11px] sm:text-xs font-semibold text-white">
                  {t.welcome.bilingualReadyLabel}
                </p>
              </div>
            </div>
          </div>

          <div className="p-5 sm:p-7 space-y-5 bg-white">
            <div className="space-y-2.5">
              <p className="text-xs font-bold uppercase tracking-wider text-[#6D6258]">
                {t.welcome.languageLabel}
              </p>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setLanguage('en')}
                  className={cn(
                    'flex flex-col items-start rounded-xl border p-3.5 text-start transition-all cursor-pointer min-h-16',
                    language === 'en'
                      ? 'border-[#3B2516] bg-[#FCF8F0] ring-2 ring-[#CC783E]/30'
                      : 'border-[#E7DFD3] bg-white hover:bg-[#FAF7F2]',
                  )}
                >
                  <span className="text-sm font-bold text-[#1E1915]">English</span>
                  <span className="text-xs text-[#6D6258]">Left-to-Right (LTR)</span>
                </button>
                <button
                  type="button"
                  onClick={() => setLanguage('ar')}
                  className={cn(
                    'flex flex-col items-start rounded-xl border p-3.5 text-start transition-all cursor-pointer min-h-16',
                    language === 'ar'
                      ? 'border-[#3B2516] bg-[#FCF8F0] ring-2 ring-[#CC783E]/30'
                      : 'border-[#E7DFD3] bg-white hover:bg-[#FAF7F2]',
                  )}
                >
                  <span className="text-sm font-bold text-[#1E1915]">العربية</span>
                  <span className="text-xs text-[#6D6258]">من اليمين إلى اليسار (RTL)</span>
                </button>
              </div>
            </div>

            <div className="space-y-3 pt-1">
              <Button
                variant="primary"
                size="lg"
                fullWidth
                leftIcon={<QrCode className="h-5 w-5 text-[#D6BD99]" aria-hidden="true" />}
                rightIcon={<ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />}
                onClick={() => void navigate(isAuthenticated ? '/home' : '/scan')}
              >
                {isAuthenticated ? t.nav.home : t.welcome.continueCta}
              </Button>
              {!isAuthenticated && (
                <>
                  <Button
                    variant="secondary"
                    size="md"
                    fullWidth
                    onClick={() => {
                      void continueAsGuest()
                        .then(() => void navigate('/home'))
                        .catch(() => void navigate('/login'));
                    }}
                  >
                    {t.welcome.guestCta}
                  </Button>
                  <div className="flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#6D6258]">
                    <span>{t.welcome.skipQrNotice}</span>
                    <button
                      type="button"
                      onClick={() => void navigate('/login')}
                      className="font-semibold text-[#B84A42] hover:underline cursor-pointer shrink-0"
                    >
                      {t.login.title}
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </Card>
      </motion.div>
    </OnboardingLayout>
  );
}
