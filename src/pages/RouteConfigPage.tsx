import { useEffect, useState } from 'react';
import {
  ArrowRight,
  Building,
  Compass,
  Footprints,
  ListOrdered,
  Map,
  Navigation,
} from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Badge, Button, Card, MockPhaseBanner, StateView } from '@/components/ui';
import { appEnv } from '@/config/env';
import { useAppSession, useI18n } from '@/hooks';
import { AppMobileShell } from '@/layouts/AppMobileShell';
import { campusService, qrService, routingService, springBootService } from '@/services';
import type {
  NavigationPresentationMode,
  PointOfInterest,
  RouteComparisonResult,
  VerticalAccessPreference,
} from '@/types';
import { cn } from '@/utils/cn';
import { formatDistance, formatDuration } from '@/utils/format';

export function RouteConfigPage() {
  const { t, language, pickText } = useI18n();
  const { scannedLocation, preferences, configureAndStartNavigation } = useAppSession();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const initialLocalPois = appEnv.isBackendConfigured ? [] : campusService.getPois();
  const [pois, setPois] = useState<PointOfInterest[]>(initialLocalPois);
  const [originPoints, setOriginPoints] = useState<Array<{ id: string; label: string }>>([]);
  const [originPointId, setOriginPointId] = useState(
    () => scannedLocation?.linkedMapPointId ?? 'CDS-F0-LOBBY',
  );
  const initialDestId =
    searchParams.get('destination') ?? initialLocalPois[1]?.id ?? initialLocalPois[0]?.id ?? '';
  const [selectedDestId, setSelectedDestId] = useState(initialDestId);
  const [verticalPref, setVerticalPref] = useState<VerticalAccessPreference>(
    preferences.avoidStairs ? 'elevator' : 'any',
  );
  const [mode, setMode] = useState<NavigationPresentationMode>(preferences.preferredMode);
  const [usePrototypeGraph, setUsePrototypeGraph] = useState(false);
  const [loadingCampus, setLoadingCampus] = useState(appEnv.isBackendConfigured);
  const [routeLoading, setRouteLoading] = useState(false);
  const [apiError, setApiError] = useState('');
  const [apiComparison, setApiComparison] = useState<RouteComparisonResult | null>(null);

  useEffect(() => {
    if (!appEnv.isBackendConfigured) return;
    let active = true;
    void Promise.resolve().then(() => {
      if (!active) return;
      setLoadingCampus(true);
      return springBootService
        .getCampus()
        .then(({ pois: apiPois, graph }) => {
          if (!active) return;
          routingService.setBackendGraph(graph);
          setPois(apiPois);
          setOriginPoints(
            graph.points
              .filter((point) => point.isAvailable)
              .map((point) => ({ id: point.id, label: point.label })),
          );
          setSelectedDestId(
            (current) => current || searchParams.get('destination') || apiPois[0]?.id || '',
          );
          setApiError('');
        })
        .catch((err: unknown) => {
          if (!active) return;
          setApiError(
            err instanceof Error
              ? err.message
              : pickText({
                  en: 'Failed to load building navigation data.',
                  ar: 'تعذر تحميل بيانات المبنى من الخادم.',
                }),
          );
        })
        .finally(() => {
          if (active) setLoadingCampus(false);
        });
    });
    return () => {
      active = false;
    };
  }, [searchParams, pickText]);

  const selectedPoi = pois.find((p) => p.id === selectedDestId) ?? pois[0];

  useEffect(() => {
    if (!appEnv.isBackendConfigured || !selectedPoi || !originPointId) return;
    let active = true;
    void Promise.resolve().then(() => {
      if (!active) return;
      setRouteLoading(true);
      return springBootService
        .calculateRoute(originPointId, selectedPoi.id, verticalPref)
        .then((value) => {
          if (!active) return;
          setApiComparison(value);
          setApiError('');
        })
        .catch((err: unknown) => {
          if (!active) return;
          setApiComparison(null);
          setApiError(
            err instanceof Error
              ? err.message
              : pickText({
                  en: 'Route calculation failed.',
                  ar: 'تعذر حساب المسار من الخادم.',
                }),
          );
        })
        .finally(() => {
          if (active) setRouteLoading(false);
        });
    });
    return () => {
      active = false;
    };
  }, [selectedPoi, originPointId, verticalPref, pickText]);

  const originCheckpoint = scannedLocation
    ? qrService.getAvailableCheckpoints().find((cp) => cp.id === scannedLocation.checkpointId)
    : undefined;
  const localOriginPointId = originCheckpoint?.linkedMapPointId ?? 'proto-pt-adm-main';

  const localComparison =
    !appEnv.isBackendConfigured && selectedPoi
      ? routingService.calculateRouteComparison(
          {
            originPointId: localOriginPointId,
            destinationId: selectedPoi.linkedMapPointId ?? 'proto-pt-adm-main',
            verticalPreference: verticalPref,
          },
          usePrototypeGraph,
        )
      : null;

  const comparison = appEnv.isBackendConfigured ? apiComparison : localComparison;

  const handleStart = async () => {
    if (!selectedPoi) return;
    try {
      await configureAndStartNavigation({
        poi: selectedPoi,
        verticalPreference: verticalPref,
        presentationMode: mode,
        usePrototypeGraph,
        ...(appEnv.isBackendConfigured ? { originPointId } : {}),
      });
      void navigate('/navigate');
    } catch (err) {
      setApiError(
        err instanceof Error
          ? err.message
          : pickText({
              en: 'Unable to start navigation.',
              ar: 'تعذر بدء التوجيه.',
            }),
      );
    }
  };

  return (
    <AppMobileShell>
      <div className="mx-auto max-w-2xl space-y-5">
        {loadingCampus && (
          <StateView
            variant="loading"
            title={pickText({ en: 'Loading campus route data...', ar: 'جاري تحميل بيانات المسارات...' })}
          />
        )}
        {apiError && (
          <StateView
            variant="error"
            title={pickText({ en: 'API Connection Notice', ar: 'تنبيه اتصال الخادم' })}
            description={apiError}
          />
        )}
        <div className="space-y-1">
          <h1 className="text-xl sm:text-2xl font-bold text-[#1E1915]">{t.routeConfig.title}</h1>
          <p className="text-xs sm:text-sm text-[#5D5247]">{t.routeConfig.subtitle}</p>
        </div>

        <Card accent="brown" padding="md" className="space-y-4">
          <div className="space-y-1.5">
            <span className="text-xs font-bold uppercase tracking-wider text-[#9B7847]">
              {t.routeConfig.originLabel}
            </span>
            {appEnv.isBackendConfigured && originPoints.length > 0 ? (
              <div className="space-y-1.5">
                {scannedLocation && (
                  <p className="text-xs text-[#5D5247]">
                    {pickText({
                      en: `Scanned QR: ${scannedLocation.label.en} (select verified graph point below if switching node).`,
                      ar: `رمز QR الممسوح: ${scannedLocation.label.ar} (اختر نقطة البداية المعتمدة أدناه).`,
                    })}
                  </p>
                )}
                <select
                  value={originPointId}
                  onChange={(e) => setOriginPointId(e.target.value)}
                  aria-label={t.routeConfig.originLabel}
                  className="w-full min-h-11 rounded-xl border border-[#D3C7B4] bg-white px-3 py-2 text-sm font-semibold text-[#1E1915]"
                >
                  {originPoints.map((point) => (
                    <option key={point.id} value={point.id}>
                      {point.label}
                    </option>
                  ))}
                </select>
              </div>
            ) : scannedLocation ? (
              <p className="text-sm font-semibold text-[#1E1915]">
                {pickText(scannedLocation.label)}
              </p>
            ) : (
              <p className="text-xs text-[#864E13] bg-[#FBF1E4] border border-[#E9CFA8] rounded-xl px-3 py-2">
                {t.routeConfig.noOriginWarning}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="destination-select"
              className="text-xs font-bold uppercase tracking-wider text-[#9B7847] block"
            >
              {t.routeConfig.destinationLabel}
            </label>
            <select
              id="destination-select"
              value={selectedPoi?.id ?? ''}
              onChange={(e) => setSelectedDestId(e.target.value)}
              className="w-full min-h-11 rounded-xl border border-[#D3C7B4] bg-white px-3 py-2 text-sm font-semibold text-[#1E1915]"
            >
              {pois.map((poi) => (
                <option key={poi.id} value={poi.id}>
                  {pickText(poi.name)}
                </option>
              ))}
            </select>
          </div>
        </Card>

        <Card accent="gold" padding="md" className="space-y-4">
          <h2 className="text-sm font-bold text-[#1E1915]">{t.routeConfig.verticalTitle}</h2>
          {preferences.avoidStairs && (
            <div className="rounded-xl border border-[#C5E0CF] bg-[#EAF4EE] px-3 py-2 text-xs font-medium text-[#235A3B]">
              {t.routeConfig.avoidStairsActiveNotice}
            </div>
          )}
          <div className="grid grid-cols-3 gap-2">
            {(
              [
                { id: 'elevator', label: t.routeConfig.elevatorOption, icon: Building },
                { id: 'stairs', label: t.routeConfig.stairsOption, icon: Footprints },
                { id: 'any', label: t.routeConfig.anyOption, icon: Navigation },
              ] as const
            ).map((opt) => {
              const Icon = opt.icon;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setVerticalPref(opt.id)}
                  className={cn(
                    'flex flex-col items-center justify-center gap-1.5 rounded-xl border p-3 text-xs font-semibold transition-colors cursor-pointer min-h-16',
                    verticalPref === opt.id
                      ? 'border-[#3B2516] bg-[#3B2516] text-white'
                      : 'border-[#E7DFD3] bg-[#FAF7F2] text-[#5D5247] hover:bg-[#F4EFE6]',
                  )}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  <span>{opt.label}</span>
                </button>
              );
            })}
          </div>

          <div className="rounded-xl border border-[#E7DFD3] bg-[#FAF7F2] p-3.5 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-[#3B2516]">
                {t.routeConfig.comparisonTitle}
              </span>
              <Badge
                tone={
                  appEnv.isBackendConfigured
                    ? 'success'
                    : usePrototypeGraph
                      ? 'warning'
                      : 'neutral'
                }
              >
                {appEnv.isBackendConfigured
                  ? 'Spring Boot API'
                  : usePrototypeGraph
                    ? t.common.mockLabel
                    : t.common.pendingData}
              </Badge>
            </div>

            {routeLoading ? (
              <p className="text-xs text-[#5D5247]">
                {pickText({
                  en: 'Calculating route via Spring Boot Dijkstra engine...',
                  ar: 'جاري حساب المسار عبر خادم Spring Boot...',
                })}
              </p>
            ) : (!appEnv.isBackendConfigured && !usePrototypeGraph) || !comparison ? (
              <p className="text-xs text-[#5D5247] leading-relaxed">
                {t.routeConfig.comparisonPending}
              </p>
            ) : (
              <div className="space-y-2 text-xs">
                <div className="grid grid-cols-2 gap-2">
                  <div className="rounded-lg bg-white border border-[#E7DFD3] p-2.5">
                    <p className="font-bold text-[#1E1915]">{t.routeConfig.elevatorOption}</p>
                    <p className="text-[#5D5247]">
                      {formatDistance(comparison.elevatorOption.distanceMeters, language)} ·{' '}
                      {formatDuration(comparison.elevatorOption.estimatedSeconds, language)}
                    </p>
                  </div>
                  <div className="rounded-lg bg-white border border-[#E7DFD3] p-2.5">
                    <p className="font-bold text-[#1E1915]">{t.routeConfig.stairsOption}</p>
                    <p className="text-[#5D5247]">
                      {formatDistance(comparison.stairsOption.distanceMeters, language)} ·{' '}
                      {formatDuration(comparison.stairsOption.estimatedSeconds, language)}
                    </p>
                  </div>
                </div>
                <p className="font-semibold text-[#2C6E49]">
                  {language === 'ar'
                    ? comparison.recommendationReasonAr
                    : comparison.recommendationReasonEn}
                </p>
              </div>
            )}
          </div>

          {!appEnv.isBackendConfigured && (
            <label className="flex items-start gap-2.5 rounded-xl border border-[#E9CFA8] bg-[#FBF1E4] p-3 cursor-pointer">
              <input
                type="checkbox"
                checked={usePrototypeGraph}
                onChange={(e) => setUsePrototypeGraph(e.target.checked)}
                className="mt-0.5 h-4 w-4 accent-[#3B2516]"
              />
              <div className="space-y-0.5 text-xs">
                <p className="font-bold text-[#754310]">{t.routeConfig.prototypeToggleTitle}</p>
                <p className="text-[#754310]/90">{t.routeConfig.prototypeToggleDesc}</p>
              </div>
            </label>
          )}
        </Card>

        <Card padding="md" className="space-y-3">
          <h2 className="text-sm font-bold text-[#1E1915]">{t.routeConfig.modeTitle}</h2>
          <div className="grid grid-cols-1 gap-2.5">
            {(
              [
                { id: 'full-map', icon: Map },
                { id: 'direction-arrow', icon: Compass },
                { id: 'step-by-step', icon: ListOrdered },
              ] as const
            ).map((opt) => {
              const Icon = opt.icon;
              const info = t.routeConfig.modes[opt.id];
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setMode(opt.id)}
                  className={cn(
                    'flex items-start gap-3 rounded-xl border p-3.5 text-start transition-colors cursor-pointer',
                    mode === opt.id
                      ? 'border-[#3B2516] bg-[#FCF8F0] ring-1 ring-[#CC783E]/40'
                      : 'border-[#E7DFD3] bg-white hover:bg-[#FAF7F2]',
                  )}
                >
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#FAF7F2] text-[#3B2516]">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <div className="space-y-0.5">
                    <p className="text-sm font-bold text-[#1E1915]">{info.title}</p>
                    <p className="text-xs text-[#5D5247]">{info.desc}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </Card>

        {usePrototypeGraph && (
          <MockPhaseBanner
            tone="warning"
            title={t.common.mockLabel}
            body={t.navigation.prototypeBanner}
          />
        )}

        <Button
          variant="primary"
          size="lg"
          fullWidth
          disabled={!selectedPoi}
          rightIcon={<ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />}
          onClick={() => void handleStart()}
        >
          {t.routeConfig.startNavigation}
        </Button>
      </div>
    </AppMobileShell>
  );
}
