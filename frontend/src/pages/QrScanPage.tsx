import { useState, type FormEvent } from 'react';
import { ArrowRight, CheckCircle2, QrCode, Sparkles } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import {
  Badge,
  Button,
  Card,
  Input,
  MockPhaseBanner,
  StateView,
} from '@/components/ui';
import { QrCameraScanner } from '@/features/qr/QrCameraScanner';
import { useAppSession, useI18n } from '@/hooks';
import { AppMobileShell } from '@/layouts/AppMobileShell';
import { OnboardingLayout } from '@/layouts/OnboardingLayout';
import { qrService } from '@/services';
import type { QrValidationResult, ScannedLocationRecord } from '@/types';

export function QrScanPage() {
  const { t, pickText } = useI18n();
  const { isAuthenticated, refreshScannedLocation, scannedLocation } = useAppSession();
  const navigate = useNavigate();

  const [manualToken, setManualToken] = useState('');
  const [validation, setValidation] = useState<QrValidationResult | null>(null);
  const [renderTimestampMs] = useState(() => Date.now());
  const checkpoints = qrService.getAvailableCheckpoints();

  const handlePayload = (
    payload: string,
    method: ScannedLocationRecord['scanMethod'],
  ) => {
    const result = qrService.validateQrPayload(payload, method);
    setValidation(result);
    if (result.valid) {
      refreshScannedLocation();
    }
  };

  const handleManualSubmit = (e: FormEvent) => {
    e.preventDefault();
    handlePayload(manualToken, 'manual-token');
  };

  const content = (
    <div className="mx-auto w-full max-w-2xl space-y-5">
      <div className="space-y-1.5">
        <div className="flex items-center gap-2">
          <Badge tone="gold">
            <QrCode className="h-3.5 w-3.5 text-[#CC783E]" aria-hidden="true" />
            {t.common.appName}
          </Badge>
        </div>
        <h1 className="text-xl sm:text-2xl font-bold text-[#1E1915]">{t.qr.title}</h1>
        <p className="text-sm text-[#5D5247]">{t.qr.subtitle}</p>
      </div>

      <Card accent="brown" padding="md" className="space-y-4">
        <QrCameraScanner
          onDecoded={(raw) => handlePayload(raw, 'camera')}
        />

        {validation && !validation.valid && (
          <StateView
            variant="error"
            title={t.qr.invalidTitle}
            description={
              validation.errorMessageEn
                ? pickText({
                  en: validation.errorMessageEn,
                  ar: validation.errorMessageAr ?? t.qr.invalidBody,
                })
                : t.qr.invalidBody
            }
          />
        )}

        {(validation?.valid || scannedLocation) && (
          <div className="space-y-3">
            <StateView
              variant="success"
              icon={<CheckCircle2 className="h-6 w-6" aria-hidden="true" />}
              title={t.qr.scanSuccessTitle}
              description={
                scannedLocation
                  ? `${pickText(scannedLocation.label)} · ${t.qr.categories[scannedLocation.category]}`
                  : undefined
              }
            />
            {!isAuthenticated && (
              <p className="text-xs text-[#2C6E49] font-medium text-center">
                {t.qr.retainedNotice}
              </p>
            )}
            <Button
              variant="primary"
              size="lg"
              fullWidth
              rightIcon={<ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />}
              onClick={() => void navigate(isAuthenticated ? '/home' : '/login')}
            >
              {isAuthenticated ? t.qr.proceedToHome : t.qr.proceedToLogin}
            </Button>
          </div>
        )}
      </Card>

      <Card accent="gold" padding="md" className="space-y-4">
        <MockPhaseBanner
          tone="gold"
          title={t.qr.manualSectionTitle}
          body={t.qr.manualSectionNote}
        />

        <form onSubmit={handleManualSubmit} className="flex flex-col sm:flex-row gap-2">
          <div className="flex-1">
            <Input
              value={manualToken}
              onChange={(e) => setManualToken(e.target.value)}
              placeholder={t.qr.tokenPlaceholder}
              aria-label={t.qr.tokenPlaceholder}
            />
          </div>
          <Button type="submit" variant="secondary" className="shrink-0">
            {t.qr.verifyToken}
          </Button>
        </form>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {checkpoints.map((cp) => {
            const isExpired = Boolean(
              cp.expiresAt && new Date(cp.expiresAt).getTime() <= renderTimestampMs,
            );
            return (
              <button
                key={cp.id}
                type="button"
                onClick={() => handlePayload(cp.qrToken, 'phase1-mock-sample')}
                className="flex items-start justify-between gap-2 rounded-xl border border-[#E7DFD3] bg-[#FAF7F2] hover:bg-[#F4EFE6] p-3 text-start transition-colors cursor-pointer"
              >
                <div className="min-w-0 space-y-1">
                  <p className="text-xs font-bold text-[#1E1915] truncate">
                    {pickText(cp.label)}
                  </p>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Badge tone="neutral">{t.qr.categories[cp.category]}</Badge>
                    {!cp.isActive && <Badge tone="danger">inactive</Badge>}
                    {isExpired && <Badge tone="warning">expired</Badge>}
                    {cp.isMockSample && cp.isActive && !isExpired && (
                      <Badge tone="gold">
                        <Sparkles className="h-3 w-3" aria-hidden="true" />
                        {t.common.mockLabel}
                      </Badge>
                    )}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {!isAuthenticated && (
          <div className="pt-1 text-center">
            <Button variant="ghost" onClick={() => void navigate('/login')}>
              {t.qr.skipWithoutQr}
            </Button>
          </div>
        )}
      </Card>
    </div>
  );

  if (isAuthenticated) {
    return <AppMobileShell>{content}</AppMobileShell>;
  }

  return <OnboardingLayout>{content}</OnboardingLayout>;
}
