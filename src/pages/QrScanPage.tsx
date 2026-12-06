import { useEffect, useState, type FormEvent } from 'react';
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
import { appEnv } from '@/config/env';
import { QrCameraScanner } from '@/features/qr/QrCameraScanner';
import { useAppSession, useI18n } from '@/hooks';
import { AppMobileShell } from '@/layouts/AppMobileShell';
import { OnboardingLayout } from '@/layouts/OnboardingLayout';
import { qrService, springBootService } from '@/services';
import type { QrCheckpointCategory, QrValidationResult, ScannedLocationRecord } from '@/types';

const VALID_QR_CATEGORIES: ReadonlyArray<QrCheckpointCategory> = [
  'main-entrance',
  'side-entrance',
  'back-entrance',
  'elevator',
  'stairs',
  'main-corridor',
];

function mapFloorLevel(level: number): ScannedLocationRecord['floorLevel'] {
  if (level === 1) return 'first';
  if (level === 2) return 'second';
  return 'ground';
}

function mapQrCategory(cat: string): QrCheckpointCategory {
  return VALID_QR_CATEGORIES.includes(cat as QrCheckpointCategory)
    ? (cat as QrCheckpointCategory)
    : 'main-entrance';
}

export function QrScanPage() {
  const { t, pickText } = useI18n();
  const { isAuthenticated, continueAsGuest, refreshScannedLocation, scannedLocation } = useAppSession();
  const navigate = useNavigate();

  const [manualToken, setManualToken] = useState('');
  const [validation, setValidation] = useState<QrValidationResult | null>(null);
  const [resolving, setResolving] = useState(false);
  const [renderTimestampMs] = useState(() => Date.now());
  const [backendError, setBackendError] = useState<string | null>(null);
  const [backendSamples, setBackendSamples] = useState<
    Array<{
      id: string;
      qrToken: string;
      buildingId: string;
      floorId: string;
      floorLevel: number;
      entranceLabelEn: string;
      entranceLabelAr: string;
      checkpointCategory: string;
      mapPointId: string | null;
      verificationStatus: string;
      physicallyVerified: boolean;
    }>
  >([]);
  const checkpoints = appEnv.isBackendConfigured ? [] : qrService.getAvailableCheckpoints();

  useEffect(() => {
    if (!appEnv.isBackendConfigured) return;
    let active = true;
    springBootService
      .listCdsQrCheckpoints()
      .then((list) => {
        if (active) {
          setBackendSamples(list);
          setBackendError(null);
        }
      })
      .catch((err: unknown) => {
        if (active) {
          setBackendSamples([]);
          setBackendError(err instanceof Error ? err.message : 'Unable to reach QR verification service.');
        }
      });
    return () => {
      active = false;
    };
  }, []);

  const handlePayload = async (
    payload: string,
    method: ScannedLocationRecord['scanMethod'],
  ) => {
    if (appEnv.isBackendConfigured) {
      setResolving(true);
      try {
        const res = await springBootService.resolveQrToken(payload.trim());
        if (!res.physicallyVerified) {
          setValidation({
            valid: false,
            errorCode: 'UNVERIFIED_CHECKPOINT',
            errorMessageEn: t.qr.checkpointNotAvailableBody,
            errorMessageAr: t.qr.checkpointNotAvailableBody,
          });
          return;
        }
        const record: ScannedLocationRecord = {
          checkpointId: res.checkpointId,
          qrToken: res.qrToken,
          buildingId: res.buildingId,
          floorLevel: mapFloorLevel(res.floorLevel),
          category: mapQrCategory(res.checkpointCategory),
          label: { en: res.entranceLabelEn, ar: res.entranceLabelAr },
          scannedAt: new Date().toISOString(),
          scanMethod: method,
          isMockSample: false,
          linkedMapPointId: res.mapPointId,
          physicallyVerified: res.physicallyVerified,
          verificationStatus: res.verificationStatus,
        };
        qrService.saveScannedLocation(record);
        refreshScannedLocation();
        setValidation({
          valid: true,
          checkpoint: {
            id: res.checkpointId,
            qrToken: res.qrToken,
            buildingId: res.buildingId,
            floorLevel: record.floorLevel,
            category: record.category,
            label: record.label,
            isActive: true,
            isMockSample: false,
            linkedMapPointId: res.mapPointId,
          },
        });
      } catch (err: unknown) {
        const rawMsg = err instanceof Error ? err.message : '';
        let msgEn = 'This QR code is not a recognized BADYNAV checkpoint.';
        let msgAr = 'رمز QR هذا غير مسجل ضمن نقاط BADYNAV المعتمدة.';
        let code: QrValidationResult['errorCode'] = 'UNKNOWN_CHECKPOINT';
        if (rawMsg.includes('EXPIRED')) {
          code = 'EXPIRED_CHECKPOINT';
          msgEn = 'This QR checkpoint has expired. You can continue browsing without scanning.';
          msgAr = 'انتهت صلاحية رمز QR هذا. يمكنك متابعة التصفح بدون مسح الرمز.';
        } else if (rawMsg.includes('INACTIVE')) {
          code = 'INACTIVE_CHECKPOINT';
          msgEn = t.qr.checkpointNotAvailableBody;
          msgAr = t.qr.checkpointNotAvailableBody;
        } else if (rawMsg.toLowerCase().includes('malformed') || rawMsg.toLowerCase().includes('empty')) {
          code = 'INVALID_FORMAT';
          msgEn = 'Please enter or scan a valid BADYNAV QR code.';
          msgAr = 'يرجى إدخال أو مسح رمز QR صالح.';
        }
        setValidation({
          valid: false,
          errorCode: code,
          errorMessageEn: msgEn,
          errorMessageAr: msgAr,
        });
      } finally {
        setResolving(false);
      }
      return;
    }

    const result = qrService.validateQrPayload(payload, method);
    setValidation(result);
    if (result.valid) {
      refreshScannedLocation();
    }
  };

  const handleManualSubmit = (e: FormEvent) => {
    e.preventDefault();
    void handlePayload(manualToken, 'manual-token');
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
          onDecoded={(raw) => void handlePayload(raw, 'camera')}
        />

        {validation && !validation.valid && (
          <StateView
            variant={validation.errorCode === 'UNVERIFIED_CHECKPOINT' ? 'empty' : 'error'}
            title={
              validation.errorCode === 'UNVERIFIED_CHECKPOINT'
                ? t.qr.checkpointNotAvailableTitle
                : t.qr.invalidTitle
            }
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

        {backendError && <StateView variant="error" title={backendError} />}

        <form onSubmit={handleManualSubmit} className="flex flex-col sm:flex-row gap-2">
          <div className="flex-1">
            <Input
              value={manualToken}
              onChange={(e) => setManualToken(e.target.value)}
              placeholder={t.qr.tokenPlaceholder}
              aria-label={t.qr.tokenPlaceholder}
            />
          </div>
          <Button type="submit" variant="secondary" className="shrink-0" loading={resolving}>
            {t.qr.verifyToken}
          </Button>
        </form>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {appEnv.isBackendConfigured && backendSamples.length > 0
            ? backendSamples.map((cp) => (
              <button
                key={cp.id}
                type="button"
                onClick={() => void handlePayload(cp.qrToken, 'phase1-mock-sample')}
                className="flex items-start justify-between gap-2 rounded-xl border border-[#E7DFD3] bg-[#FAF7F2] hover:bg-[#F4EFE6] p-3 text-start transition-colors cursor-pointer"
              >
                <div className="min-w-0 space-y-1">
                  <p className="text-xs font-bold text-[#1E1915] truncate">
                    {pickText({ en: cp.entranceLabelEn, ar: cp.entranceLabelAr })}
                  </p>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Badge tone="neutral">
                      {t.qr.categories[mapQrCategory(cp.checkpointCategory)]}
                    </Badge>
                    <Badge tone={cp.physicallyVerified ? 'success' : 'warning'}>
                      {cp.physicallyVerified ? t.qr.verifiedBadge : t.qr.notAvailableBadge}
                    </Badge>
                  </div>
                </div>
              </button>
            ))
            : checkpoints.map((cp) => {
              const isExpired = Boolean(
                cp.expiresAt && new Date(cp.expiresAt).getTime() <= renderTimestampMs,
              );
              return (
                <button
                  key={cp.id}
                  type="button"
                  onClick={() => void handlePayload(cp.qrToken, 'phase1-mock-sample')}
                  className="flex items-start justify-between gap-2 rounded-xl border border-[#E7DFD3] bg-[#FAF7F2] hover:bg-[#F4EFE6] p-3 text-start transition-colors cursor-pointer"
                >
                  <div className="min-w-0 space-y-1">
                    <p className="text-xs font-bold text-[#1E1915] truncate">
                      {pickText(cp.label)}
                    </p>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Badge tone="neutral">{t.qr.categories[cp.category]}</Badge>
                      {!cp.isActive && <Badge tone="danger">{t.qr.unavailableBadge}</Badge>}
                      {isExpired && <Badge tone="warning">{t.qr.expiredBadge}</Badge>}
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
          <div className="pt-1 flex flex-wrap items-center justify-center gap-2">
            <Button
              variant="secondary"
              onClick={() => {
                void continueAsGuest()
                  .then(() => void navigate('/home'))
                  .catch((err: unknown) => {
                    setBackendError(
                      err instanceof Error ? err.message : 'Unable to start guest session.',
                    );
                  });
              }}
            >
              {t.welcome.guestCta}
            </Button>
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
