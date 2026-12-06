import { useEffect, useState } from 'react';
import { MapPin, Navigation } from 'lucide-react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Badge, Button, Card, MockPhaseBanner, StateView } from '@/components/ui';
import { appEnv } from '@/config/env';
import { useI18n } from '@/hooks';
import { OnboardingLayout } from '@/layouts/OnboardingLayout';
import { campusService, shareService, springBootService } from '@/services';
import type { LiveLocationShareSession } from '@/types';
import { formatDistance, formatTimestamp } from '@/utils/format';

export function SharedLocationPage() {
  const { shareId } = useParams();
  const [searchParams] = useSearchParams();
  const { language, pickText, t } = useI18n();
  const navigate = useNavigate();

  const localShare = shareService.getActiveShare();
  const [backendShare, setBackendShare] = useState<LiveLocationShareSession | null>(null);
  const [loading, setLoading] = useState(Boolean(appEnv.isBackendConfigured && shareId));
  const [campusLoaded, setCampusLoaded] = useState(!appEnv.isBackendConfigured);
  const [fetchError, setFetchError] = useState<string | undefined>();

  useEffect(() => {
    if (!appEnv.isBackendConfigured) return;
    let active = true;
    springBootService
      .getCampus()
      .then(() => {
        if (active) setCampusLoaded(true);
      })
      .catch(() => {
        if (active) setCampusLoaded(true);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!appEnv.isBackendConfigured || !shareId) return;
    let active = true;
    springBootService
      .getShare(shareId)
      .then((res) => {
        if (active) {
          setBackendShare(res);
          setFetchError(undefined);
        }
      })
      .catch((err: unknown) => {
        if (active) {
          setFetchError(err instanceof Error ? err.message : 'Share link unavailable or expired.');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [shareId]);

  const matched =
    backendShare ?? (localShare && localShare.shareId === shareId ? localShare : null);

  const queryDest = searchParams.get('dest');
  const queryBuilding = searchParams.get('b');
  const queryCheckpoint = searchParams.get('cp');

  const buildingId = matched?.buildingId ?? queryBuilding;
  const building = buildingId && campusLoaded ? campusService.getBuildingById(buildingId) : undefined;
  const hasSnapshot = Boolean(matched || queryDest || queryCheckpoint);

  return (
    <OnboardingLayout>
      <div className="mx-auto max-w-md w-full space-y-4">
        <Card accent="brown" padding="lg" className="space-y-4">
          <MockPhaseBanner
            tone="gold"
            title={t.navigation.share.title}
            body={t.navigation.share.providerNote}
          />

          {loading ? (
            <StateView
              variant="loading"
              title={pickText({ en: 'Loading shared route snapshot...', ar: 'جاري تحميل رابط المشاركة...' })}
            />
          ) : fetchError ? (
            <StateView
              variant="error"
              title={fetchError}
              actionLabel={t.common.back}
              onAction={() => void navigate('/')}
            />
          ) : !hasSnapshot ? (
            <StateView
              variant="empty"
              title={pickText({
                en: 'Shared Route Snapshot Unavailable',
                ar: 'لقطة المسار المشاركة غير متاحة',
              })}
              description={pickText({
                en: 'Cross-device live route lookup requires the future Spring Boot /api/v1/share/sessions/{shareId} backend endpoint.',
                ar: 'يتطلب عرض الرابط عبر جهاز آخر ربط خدمة Spring Boot المستقبلية (/api/v1/share/sessions/{shareId}).',
              })}
              actionLabel={t.common.back}
              onAction={() => void navigate('/')}
            />
          ) : (
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-bold text-[#1E1915]">
                  {building
                    ? pickText(building.name)
                    : pickText({ en: 'Campus Snapshot', ar: 'لقطة الحرم الجامعي' })}
                </span>
                <Badge tone={matched?.status === 'active' ? 'success' : 'gold'}>
                  {matched?.status ?? pickText({ en: 'static-snapshot', ar: 'لقطة ثابتة' })}
                </Badge>
              </div>

              {(matched?.destinationNameEn || queryDest) && (
                <div className="rounded-xl bg-[#FAF7F2] border border-[#E7DFD3] p-3 flex items-start gap-2.5 text-xs">
                  <Navigation className="h-4 w-4 text-[#B84A42] shrink-0 mt-0.5" aria-hidden="true" />
                  <div className="space-y-0.5">
                    <p className="font-bold text-[#1E1915]">{t.navigation.activeDestination}</p>
                    <p className="text-[#5D5247]">
                      {matched
                        ? language === 'ar'
                          ? matched.destinationNameAr
                          : matched.destinationNameEn
                        : queryDest}
                    </p>
                    {matched?.totalDistanceMeters != null && (
                      <p className="text-[#6D6258]">
                        {formatDistance(matched.totalDistanceMeters, language)}
                      </p>
                    )}
                  </div>
                </div>
              )}

              <div className="rounded-xl bg-[#FAF7F2] border border-[#E7DFD3] p-3 flex items-start gap-2.5 text-xs">
                <MapPin className="h-4 w-4 text-[#CC783E] shrink-0 mt-0.5" aria-hidden="true" />
                <div className="space-y-1">
                  <p className="font-semibold text-[#1E1915]">
                    {matched
                      ? language === 'ar'
                        ? matched.checkpointLabelAr ?? 'نقطة تحقق غير محددة'
                        : matched.checkpointLabelEn ?? 'Checkpoint pending scan'
                      : queryCheckpoint ??
                        pickText({ en: 'Static route snapshot', ar: 'لقطة مسار ثابتة' })}
                  </p>
                  {matched && (
                    <>
                      <p className="text-[#5D5247]">
                        {t.navigation.share.lastUpdated}:{' '}
                        {formatTimestamp(matched.lastUpdatedAt, language)}
                      </p>
                      <p className="text-[#5D5247]">
                        {t.navigation.share.expiresAt}:{' '}
                        {formatTimestamp(matched.expiresAt, language)}
                      </p>
                    </>
                  )}
                </div>
              </div>

              <Button variant="primary" fullWidth onClick={() => void navigate('/')}>
                {t.common.appName}
              </Button>
            </div>
          )}
        </Card>
      </div>
    </OnboardingLayout>
  );
}
