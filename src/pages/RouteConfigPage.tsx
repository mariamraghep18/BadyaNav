import { useState } from 'react';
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
import { Badge, Button, Card, MockPhaseBanner } from '@/components/ui';
import { useAppSession, useI18n } from '@/hooks';
import { AppMobileShell } from '@/layouts/AppMobileShell';
import { campusService, qrService, routingService } from '@/services';
import type { NavigationPresentationMode, VerticalAccessPreference } from '@/types';
import { cn } from '@/utils/cn';
import { formatDistance, formatDuration } from '@/utils/format';

export function RouteConfigPage() {
  const { t, language, pickText } = useI18n();
  const { scannedLocation, preferences, configureAndStartNavigation } = useAppSession();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const pois = campusService.getPois();
  const initialDestId = searchParams.get('destination') ?? pois[1]?.id ?? pois[0]?.id ?? '';
  const [selectedDestId, setSelectedDestId] = useState(initialDestId);
  const [verticalPref, setVerticalPref] = useState<VerticalAccessPreference>('any');
  const [mode, setMode] = useState<NavigationPresentationMode>(preferences.preferredMode);
  const [usePrototypeGraph, setUsePrototypeGraph] = useState(false);

  const selectedPoi = pois.find((p) => p.id === selectedDestId) ?? pois[0];

  const originCheckpoint = scannedLocation
    ? qrService.getAvailableCheckpoints().find((cp) => cp.id === scannedLocation.checkpointId)
    : undefined;
  const originPointId = originCheckpoint?.linkedMapPointId ?? 'proto-pt-adm-main';

  const comparison = selectedPoi
    ? routingService.calculateRouteComparison(
        {
          originPointId,
          destinationId: selectedPoi.linkedMapPointId ?? 'proto-pt-adm-main',
          verticalPreference: verticalPref,
        },
        usePrototypeGraph,
      )
    : null;

  const handleStart = () => {
    if (!selectedPoi) return;
    configureAndStartNavigation({
      poi: selectedPoi,
      verticalPreference: verticalPref,
      presentationMode: mode,
      usePrototypeGraph,
    });
    void navigate('/navigate');
  };

  return (
    <AppMobileShell>
      <div className="mx-auto max-w-2xl space-y-5">
        <div className="space-y-1">
          <h1 className="text-xl sm:text-2xl font-bold text-[#1E1915]">{t.routeConfig.title}</h1>
          <p className="text-xs sm:text-sm text-[#5D5247]">{t.routeConfig.subtitle}</p>
        </div>

        <Card accent="brown" padding="md" className="space-y-4">
          <div className="space-y-1">
            <span className="text-xs font-bold uppercase tracking-wider text-[#9B7847]">
              {t.routeConfig.originLabel}
            </span>
            {scannedLocation ? (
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
              <Badge tone={usePrototypeGraph ? 'warning' : 'neutral'}>
                {usePrototypeGraph ? t.common.mockLabel : t.common.pendingData}
              </Badge>
            </div>

            {!usePrototypeGraph || !comparison ? (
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
          onClick={handleStart}
        >
          {t.routeConfig.startNavigation}
        </Button>
      </div>
    </AppMobileShell>
  );
}
