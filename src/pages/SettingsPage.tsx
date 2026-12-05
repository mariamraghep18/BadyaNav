import { useState } from 'react';
import {
  Bluetooth,
  Download,
  Eye,
  Globe,
  LocateFixed,
  LogOut,
  Moon,
  QrCode,
  Shield,
  Smartphone,
  Sun,
  Trash2,
  User,
  Volume2,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Badge, Button, Card, Modal, StateView } from '@/components/ui';
import { REGISTERED_LOCATION_PROVIDERS } from '@/features/positioning/locationProviders';
import { useAppSession, useI18n, useVoiceGuidance } from '@/hooks';
import { AppMobileShell } from '@/layouts/AppMobileShell';
import type { NavigationPresentationMode } from '@/types';
import { cn } from '@/utils/cn';
import { usePwaInstall } from '@/utils/pwa';

export function SettingsPage() {
  const { t, language, setLanguage, pickText } = useI18n();
  const { session, isGuest, preferences, updatePreferences, clearPrivacyDeviceData } =
    useAppSession();
  const { isSupported: speechSupported } = useVoiceGuidance();
  const { canPromptInstall, isInstalled, promptInstall } = usePwaInstall();
  const navigate = useNavigate();
  const [clearedNotice, setClearedNotice] = useState(false);
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);

  return (
    <AppMobileShell>
      <div className="mx-auto max-w-2xl space-y-5">
        <div className="space-y-1">
          <h1 className="text-xl sm:text-2xl font-bold text-[#1E1915]">{t.settings.title}</h1>
          <p className="text-xs sm:text-sm text-[#5D5247]">{t.settings.subtitle}</p>
        </div>

        {/* Language */}
        <Card accent="brown" padding="md" className="space-y-3">
          <div className="flex items-center gap-2">
            <Globe className="h-4 w-4 text-[#CC783E]" aria-hidden="true" />
            <h2 className="text-sm font-bold text-[#1E1915]">{t.settings.languageSection}</h2>
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => setLanguage('en')}
              className={cn(
                'rounded-xl border p-3 text-sm font-semibold cursor-pointer min-h-11 transition-colors',
                language === 'en'
                  ? 'border-[#3B2516] bg-[#3B2516] text-white'
                  : 'border-[#E7DFD3] bg-[#FAF7F2] text-[#1E1915] hover:bg-[#F4EFE6]',
              )}
            >
              English
            </button>
            <button
              type="button"
              onClick={() => setLanguage('ar')}
              className={cn(
                'rounded-xl border p-3 text-sm font-semibold cursor-pointer min-h-11 transition-colors',
                language === 'ar'
                  ? 'border-[#3B2516] bg-[#3B2516] text-white'
                  : 'border-[#E7DFD3] bg-[#FAF7F2] text-[#1E1915] hover:bg-[#F4EFE6]',
              )}
            >
              العربية
            </button>
          </div>
        </Card>

        {/* Appearance (Light & Dark Mode) */}
        <Card padding="md" className="space-y-3">
          <div className="flex items-center gap-2">
            {preferences.theme === 'dark' ? (
              <Moon className="h-4 w-4 text-[#CC783E]" aria-hidden="true" />
            ) : (
              <Sun className="h-4 w-4 text-[#CC783E]" aria-hidden="true" />
            )}
            <h2 className="text-sm font-bold text-[#1E1915]">{t.settings.themeSection}</h2>
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => updatePreferences({ theme: 'light' })}
              className={cn(
                'flex items-center justify-center gap-2 rounded-xl border p-3 text-sm font-semibold cursor-pointer min-h-11 transition-colors',
                preferences.theme === 'light'
                  ? 'border-[#3B2516] bg-[#3B2516] text-white'
                  : 'border-[#E7DFD3] bg-[#FAF7F2] text-[#1E1915] hover:bg-[#F4EFE6]',
              )}
            >
              <Sun className="h-4 w-4" aria-hidden="true" />
              {t.settings.themeLight}
            </button>
            <button
              type="button"
              onClick={() => updatePreferences({ theme: 'dark' })}
              className={cn(
                'flex items-center justify-center gap-2 rounded-xl border p-3 text-sm font-semibold cursor-pointer min-h-11 transition-colors',
                preferences.theme === 'dark'
                  ? 'border-[#3B2516] bg-[#3B2516] text-white'
                  : 'border-[#E7DFD3] bg-[#FAF7F2] text-[#1E1915] hover:bg-[#F4EFE6]',
              )}
            >
              <Moon className="h-4 w-4" aria-hidden="true" />
              {t.settings.themeDark}
            </button>
          </div>
        </Card>

        {/* Accessibility & Wayfinding Needs */}
        <Card accent="gold" padding="md" className="space-y-3">
          <div className="flex items-center gap-2">
            <Eye className="h-4 w-4 text-[#9B7847]" aria-hidden="true" />
            <h2 className="text-sm font-bold text-[#1E1915]">{t.settings.accessibilitySection}</h2>
          </div>
          <div className="space-y-2">
            {(
              [
                { key: 'largeText', label: t.settings.largeTextToggle },
                { key: 'highContrast', label: t.settings.highContrastToggle },
                { key: 'clearInstructions', label: t.settings.clearInstructionsToggle },
                { key: 'avoidStairs', label: t.settings.avoidStairsToggle },
              ] as const
            ).map((item) => (
              <label
                key={item.key}
                className="flex items-center justify-between gap-3 rounded-xl border border-[#E7DFD3] bg-[#FAF7F2] p-3 cursor-pointer"
              >
                <span className="text-xs sm:text-sm font-semibold text-[#1E1915]">
                  {item.label}
                </span>
                <input
                  type="checkbox"
                  checked={Boolean(preferences[item.key])}
                  onChange={(e) => updatePreferences({ [item.key]: e.target.checked })}
                  className="h-5 w-5 accent-[#3B2516]"
                />
              </label>
            ))}
          </div>
        </Card>

        {/* Voice */}
        <Card padding="md" className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Volume2 className="h-4 w-4 text-[#CC783E]" aria-hidden="true" />
              <h2 className="text-sm font-bold text-[#1E1915]">{t.settings.voiceSection}</h2>
            </div>
            <Badge tone={speechSupported ? 'success' : 'warning'}>
              {speechSupported
                ? pickText({ en: 'Web Speech Ready', ar: 'النطق جاهز' })
                : pickText({ en: 'Unavailable', ar: 'غير متاح' })}
            </Badge>
          </div>

          <label className="flex items-center justify-between gap-3 rounded-xl border border-[#E7DFD3] bg-[#FAF7F2] p-3.5 cursor-pointer">
            <div className="space-y-0.5">
              <p className="text-xs sm:text-sm font-semibold text-[#1E1915]">
                {t.settings.voiceToggle}
              </p>
              <p className="text-xs text-[#6D6258]">{t.settings.voiceFollowsApp}</p>
            </div>
            <input
              type="checkbox"
              checked={preferences.voiceEnabled}
              onChange={(e) => updatePreferences({ voiceEnabled: e.target.checked })}
              className="h-5 w-5 accent-[#3B2516]"
            />
          </label>
        </Card>

        {/* Preferred Mode */}
        <Card padding="md" className="space-y-3">
          <h2 className="text-sm font-bold text-[#1E1915]">{t.settings.modeSection}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {(['full-map', 'direction-arrow', 'step-by-step'] as NavigationPresentationMode[]).map(
              (modeKey) => (
                <button
                  key={modeKey}
                  type="button"
                  onClick={() => updatePreferences({ preferredMode: modeKey })}
                  className={cn(
                    'rounded-xl border px-3 py-2.5 text-xs font-semibold cursor-pointer min-h-11 transition-colors',
                    preferences.preferredMode === modeKey
                      ? 'border-[#3B2516] bg-[#FCF8F0] text-[#3B2516] ring-1 ring-[#CC783E]/40'
                      : 'border-[#E7DFD3] bg-white text-[#5D5247] hover:bg-[#FAF7F2]',
                  )}
                >
                  {t.routeConfig.modes[modeKey].title}
                </button>
              ),
            )}
          </div>
        </Card>

        {/* Account Info */}
        <Card accent="gold" padding="md" className="space-y-3">
          <div className="flex items-center gap-2">
            <User className="h-4 w-4 text-[#9B7847]" aria-hidden="true" />
            <h2 className="text-sm font-bold text-[#1E1915]">{t.settings.accountSection}</h2>
          </div>
          <div className="rounded-xl bg-[#FAF7F2] border border-[#E7DFD3] p-3.5 space-y-1.5 text-xs">
            <div className="flex justify-between gap-2">
              <span className="text-[#6D6258]">
                {pickText({ en: 'Name:', ar: 'الاسم:' })}
              </span>
              <span className="font-bold text-[#1E1915]">{session?.user.fullName}</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-[#6D6258]">
                {pickText({ en: 'Identifier:', ar: 'المعرّف:' })}
              </span>
              <span className="font-semibold text-[#1E1915]">{session?.user.identifier}</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-[#6D6258]">
                {pickText({ en: 'Role:', ar: 'الدور:' })}
              </span>
              <Badge
                tone={
                  session?.user.role === 'admin' || session?.user.role === 'super_admin'
                    ? 'banner'
                    : 'brand'
                }
              >
                {session?.user.role}
              </Badge>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-[#6D6258]">
                {pickText({ en: 'Verification:', ar: 'التحقق:' })}
              </span>
              <Badge tone={session?.user.affiliationVerified ? 'success' : 'warning'}>
                {isGuest
                  ? t.home.verificationGuestNotice
                  : session?.user.affiliationVerified
                    ? pickText({ en: 'Email + Affiliation Verified', ar: 'البريد والانتساب معتمدان' })
                    : session?.user.emailOtpVerified
                      ? `${t.home.verificationEmailVerified} · ${t.home.verificationAffiliationPending}`
                      : t.home.verificationAffiliationPending}
              </Badge>
            </div>
          </div>
          <p className="text-[11px] text-[#6D6258]">{t.settings.otpStatusNote}</p>
        </Card>

        {/* Positioning Providers (GPS / QR / Future BLE Slot) */}
        <Card padding="md" className="space-y-3">
          <div className="flex items-center gap-2">
            <LocateFixed className="h-4 w-4 text-[#CC783E]" aria-hidden="true" />
            <h2 className="text-sm font-bold text-[#1E1915]">{t.settings.positioningSection}</h2>
          </div>
          <div className="space-y-2">
            {REGISTERED_LOCATION_PROVIDERS.map((provider) => {
              const Icon =
                provider.id === 'qr' ? QrCode : provider.id === 'gps' ? LocateFixed : Bluetooth;
              return (
                <div
                  key={provider.id}
                  className="rounded-xl border border-[#E7DFD3] bg-[#FAF7F2] p-3 text-xs space-y-1"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-[#1E1915] flex items-center gap-1.5">
                      <Icon className="h-3.5 w-3.5 text-[#CC783E]" aria-hidden="true" />
                      {language === 'ar' ? provider.labelAr : provider.labelEn}
                    </span>
                    <Badge tone={provider.isAvailableInCurrentPhase ? 'success' : 'neutral'}>
                      {provider.isAvailableInCurrentPhase
                        ? pickText({ en: 'Available', ar: 'متاح' })
                        : pickText({ en: 'Hardware Not Installed', ar: 'الأجهزة غير مركبة' })}
                    </Badge>
                  </div>
                  <p className="text-[#5D5247]">
                    {language === 'ar' ? provider.statusNoteAr : provider.statusNoteEn}
                  </p>
                </div>
              );
            })}
          </div>
        </Card>

        {/* Android PWA Readiness */}
        <Card padding="md" className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Smartphone className="h-4 w-4 text-[#CC783E]" aria-hidden="true" />
              <h2 className="text-sm font-bold text-[#1E1915]">{t.settings.pwaSection}</h2>
            </div>
            <Badge tone={isInstalled ? 'success' : 'gold'}>
              {isInstalled
                ? pickText({ en: 'Installed App', ar: 'مثبّت كتطبيق' })
                : 'Android PWA Ready'}
            </Badge>
          </div>
          <p className="text-xs text-[#5D5247]">{t.settings.pwaOfflineNote}</p>
          {canPromptInstall ? (
            <Button
              type="button"
              variant="primary"
              size="sm"
              leftIcon={<Download className="h-4 w-4" aria-hidden="true" />}
              onClick={() => void promptInstall()}
            >
              {t.settings.pwaInstallButton}
            </Button>
          ) : (
            <p className="text-xs font-medium text-[#3B2516]">{t.settings.pwaInstalledNote}</p>
          )}
        </Card>

        {/* Privacy & Sign Out */}
        <Card accent="banner-red" padding="md" className="space-y-3">
          <div className="flex items-center gap-2">
            <Shield className="h-4 w-4 text-[#B84A42]" aria-hidden="true" />
            <h2 className="text-sm font-bold text-[#1E1915]">{t.settings.privacySection}</h2>
          </div>

          {clearedNotice && (
            <StateView
              variant="success"
              title={pickText({
                en: 'Device location, GPS & recents cleared',
                ar: 'تم مسح بيانات الموقع ورموز QR والوجهات الأخيرة',
              })}
            />
          )}

          <div className="flex flex-col sm:flex-row gap-2.5">
            <Button
              variant="outline"
              fullWidth
              leftIcon={<Trash2 className="h-4 w-4 text-[#B43C35]" aria-hidden="true" />}
              onClick={() => setConfirmClearOpen(true)}
            >
              {t.settings.clearLocationData}
            </Button>
            <Button
              variant="danger"
              fullWidth
              leftIcon={<LogOut className="h-4 w-4" aria-hidden="true" />}
              onClick={() => {
                void navigate('/', { replace: true, state: { signedOut: true } });
              }}
            >
              {t.settings.signOut}
            </Button>
          </div>
        </Card>
      </div>

      <Modal
        open={confirmClearOpen}
        onClose={() => setConfirmClearOpen(false)}
        title={t.settings.clearLocationData}
      >
        <div className="space-y-4">
          <p className="text-sm text-[#5D5247] leading-relaxed">
            {pickText({
              en: 'This will remove your retained QR checkpoint, browser GPS reading, recent destinations, and any active route snapshot stored on this device.',
              ar: 'سيؤدي هذا إلى مسح نقطة QR المحفوظة وقراءة GPS والوجهات الأخيرة وأي رابط مشاركة نشط على هذا الجهاز.',
            })}
          </p>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setConfirmClearOpen(false)}>
              {t.common.cancel}
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                clearPrivacyDeviceData();
                setClearedNotice(true);
                setConfirmClearOpen(false);
              }}
            >
              {t.common.confirm}
            </Button>
          </div>
        </div>
      </Modal>
    </AppMobileShell>
  );
}
