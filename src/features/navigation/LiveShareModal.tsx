import { useState } from 'react';
import { Check, Copy, ShieldCheck, StopCircle } from 'lucide-react';
import { Badge, Button, MockPhaseBanner, Modal, StateView } from '@/components/ui';
import { appEnv } from '@/config/env';
import { useAppSession, useI18n } from '@/hooks';
import { shareService, springBootService } from '@/services';
import type { LiveLocationShareSession } from '@/types';
import { formatTimestamp } from '@/utils/format';

interface LiveShareModalProps {
  open: boolean;
  onClose: () => void;
}

export function LiveShareModal({ open, onClose }: LiveShareModalProps) {
  const { t, language } = useI18n();
  const { scannedLocation, activeNavigation } = useAppSession();
  const [consentChecked, setConsentChecked] = useState(false);
  const [copied, setCopied] = useState(false);
  const [busy, setBusy] = useState(false);
  const [errorText, setErrorText] = useState<string | undefined>();
  const [shareSession, setShareSession] = useState<LiveLocationShareSession | null>(() =>
    shareService.getActiveShare(),
  );

  const handleGenerate = async () => {
    if (!consentChecked) return;
    setErrorText(undefined);

    if (appEnv.isBackendConfigured) {
      setBusy(true);
      try {
        const created = await springBootService.createShare({
          originPointId: activeNavigation?.originPointId ?? scannedLocation?.linkedMapPointId ?? 'CDS-F0-LOBBY',
          destinationId: activeNavigation?.destinationId ?? 'unknown',
          destinationNameEn: activeNavigation?.destinationNameEn ?? 'Campus Destination',
          destinationNameAr: activeNavigation?.destinationNameAr ?? 'وجهة بالحرم الجامعي',
          buildingId: scannedLocation?.buildingId ?? activeNavigation?.destinationBuildingId ?? 'admission',
          checkpointLabel: scannedLocation?.label.en ?? 'Manual / Provisional Origin',
          verticalPreference: activeNavigation?.verticalPreference ?? 'any',
          totalDistanceMeters: activeNavigation?.activeRoute?.totalDistanceMeters ?? null,
        });
        setShareSession(created);
      } catch (err: unknown) {
        setErrorText(err instanceof Error ? err.message : 'Unable to create shared route link.');
      } finally {
        setBusy(false);
      }
      return;
    }

    const created = shareService.createShareSession(true, scannedLocation, activeNavigation);
    setShareSession(created);
  };

  const handleStop = async () => {
    setErrorText(undefined);
    if (appEnv.isBackendConfigured && shareSession?.shareId) {
      setBusy(true);
      try {
        await springBootService.revokeShare(shareSession.shareId, shareSession.revokeToken);
        setShareSession(null);
        setConsentChecked(false);
      } catch (err: unknown) {
        setErrorText(err instanceof Error ? err.message : 'Unable to revoke share session.');
      } finally {
        setBusy(false);
      }
      return;
    }
    const stopped = shareService.stopShareSession();
    setShareSession(stopped);
    setConsentChecked(false);
  };

  const handleCopy = async () => {
    if (!shareSession?.shareUrl) return;
    try {
      await navigator.clipboard.writeText(shareSession.shareUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const isActive = shareSession?.status === 'active';

  return (
    <Modal open={open} onClose={onClose} title={t.navigation.share.title}>
      <div className="space-y-4">
        <MockPhaseBanner
          tone="gold"
          title={t.navigation.share.consentTitle}
          body={t.navigation.share.consentBody}
        />

        {errorText && <StateView variant="error" title={errorText} />}

        {!isActive ? (
          <div className="space-y-4">
            <label className="flex items-start gap-2.5 rounded-xl border border-[#E7DFD3] bg-[#FAF7F2] p-3 text-xs sm:text-sm text-[#1E1915] cursor-pointer">
              <input
                type="checkbox"
                checked={consentChecked}
                onChange={(e) => setConsentChecked(e.target.checked)}
                className="mt-0.5 h-4 w-4 accent-[#3B2516]"
              />
              <span>{t.navigation.share.consentCheckbox}</span>
            </label>

            <Button
              variant="primary"
              fullWidth
              disabled={!consentChecked}
              loading={busy}
              leftIcon={<ShieldCheck className="h-4 w-4" aria-hidden="true" />}
              onClick={() => void handleGenerate()}
            >
              {t.navigation.share.generateLink}
            </Button>
          </div>
        ) : (
          <div className="space-y-3 rounded-2xl border border-[#D3C7B4] bg-[#FAF7F2] p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-[#3B2516]">
                {t.navigation.share.activeLinkLabel}
              </span>
              <Badge tone="success">{shareSession.status}</Badge>
            </div>

            {shareSession.destinationNameEn && (
              <p className="text-xs font-semibold text-[#1E1915]">
                {t.navigation.activeDestination}:{' '}
                {language === 'ar'
                  ? shareSession.destinationNameAr
                  : shareSession.destinationNameEn}
              </p>
            )}

            <div className="rounded-xl bg-white border border-[#E7DFD3] px-3 py-2 text-xs font-mono text-[#1E1915] break-all">
              {shareSession.shareUrl}
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs text-[#5D5247]">
              <div>
                <span className="font-semibold">{t.navigation.share.expiresAt}: </span>
                <span>{formatTimestamp(shareSession.expiresAt, language)}</span>
              </div>
              <div>
                <span className="font-semibold">{t.navigation.share.lastUpdated}: </span>
                <span>{formatTimestamp(shareSession.lastUpdatedAt, language)}</span>
              </div>
            </div>

            <p className="text-[11px] text-[#6D6258]">{t.navigation.share.providerNote}</p>

            <div className="flex flex-wrap gap-2 pt-1">
              <Button
                variant="outline"
                size="sm"
                leftIcon={
                  copied ? (
                    <Check className="h-3.5 w-3.5 text-[#2C6E49]" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )
                }
                onClick={() => {
                  void handleCopy();
                }}
              >
                {copied ? t.navigation.share.copied : t.navigation.share.copyLink}
              </Button>
              <Button
                variant="danger"
                size="sm"
                loading={busy}
                leftIcon={<StopCircle className="h-3.5 w-3.5" />}
                onClick={() => void handleStop()}
              >
                {t.navigation.share.stopSharing}
              </Button>
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
}
