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
import { Badge, Button, Card, StateView } from '@/components/ui';
import { useAppSession, useI18n } from '@/hooks';
import { AppMobileShell } from '@/layouts/AppMobileShell';
import { springBootService } from '@/services/springBootService';
import { routingService } from '@/services/routingService';
import type { NavigationPresentationMode, VerticalAccessPreference } from '@/types';
import { cn } from '@/utils/cn';
import { formatDistance, formatDuration } from '@/utils/format';

export function RouteConfigPage() {
  const { t, language, pickText } = useI18n();
  const { scannedLocation, preferences, configureAndStartNavigation } = useAppSession();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [pois, setPois] = useState<import('@/types').PointOfInterest[]>([]);
  const [originPoints, setOriginPoints] = useState<Array<{ id: string; label: string }>>([]);
  const [selectedDestId, setSelectedDestId] = useState(searchParams.get('destination') ?? '');
  const [originPointId, setOriginPointId] = useState('CDS-F0-LOBBY');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [comparison, setComparison] = useState<import('@/types').RouteComparisonResult | null>(null);
  const [routeLoading, setRouteLoading] = useState(false);
  const [verticalPref, setVerticalPref] = useState<VerticalAccessPreference>('any');
  const [mode, setMode] = useState<NavigationPresentationMode>(preferences.preferredMode);
  const selectedPoi = pois.find((p) => p.id === selectedDestId) ?? pois[0];

  useEffect(() => {
    let active = true;
    springBootService.getCampus().then(({ pois: apiPois, graph }) => {
      if (!active) return;
      routingService.setBackendGraph(graph);
      setPois(apiPois);
      setOriginPoints(graph.points.filter((point) => point.isAvailable).map((point) => ({ id: point.id, label: point.label })));
      setSelectedDestId((current) => current || searchParams.get('destination') || apiPois[0]?.id || '');
      setError('');
    }).catch((err: unknown) => { if (active) setError(err instanceof Error ? err.message : 'تعذر تحميل بيانات المبنى.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [searchParams]);

  useEffect(() => {
    if (!selectedPoi || !originPointId) return;
    let active = true;
    setRouteLoading(true);
    springBootService.calculateRoute(originPointId, selectedPoi.id, verticalPref)
      .then((value) => { if (active) { setComparison(value); setError(''); } })
      .catch((err: unknown) => { if (active) { setComparison(null); setError(err instanceof Error ? err.message : 'تعذر حساب المسار.'); } })
      .finally(() => { if (active) setRouteLoading(false); });
    return () => { active = false; };
  }, [selectedPoi?.id, originPointId, verticalPref]);

  const handleStart = async () => {
    if (!selectedPoi) return;
    try {
      await configureAndStartNavigation({ poi: selectedPoi, verticalPreference: verticalPref, presentationMode: mode, usePrototypeGraph: true, originPointId });
      void navigate('/navigate');
    } catch (err) { setError(err instanceof Error ? err.message : 'تعذر بدء التوجيه.'); }
  };

  return (
    <AppMobileShell>
      <div className="mx-auto max-w-2xl space-y-5">
        {loading && <StateView variant="loading" title="Loading campus data..." />}
        {error && <StateView variant="error" title="API connection" description={error} />} 
        <div className="space-y-1">
          <h1 className="text-xl sm:text-2xl font-bold text-[#1E1915]">{t.routeConfig.title}</h1>
          <p className="text-xs sm:text-sm text-[#5D5247]">{t.routeConfig.subtitle}</p>
        </div>

        <Card accent="brown" padding="md" className="space-y-4">
          <div className="space-y-1">
            <span className="text-xs font-bold uppercase tracking-wider text-[#9B7847]">
              {t.routeConfig.originLabel}
            </span>
            <p className="text-xs text-[#5D5247]">{scannedLocation ? `QR: ${pickText(scannedLocation.label)} (not linked to the Java API yet).` : 'Select your current known point in the CS building.'}</p>
            <select value={originPointId} onChange={(e) => setOriginPointId(e.target.value)} className="w-full min-h-11 rounded-xl border border-[#D3C7B4] bg-white px-3 py-2 text-sm font-semibold text-[#1E1915]">
              {originPoints.map((point) => <option key={point.id} value={point.id}>{point.label}</option>)}
            </select>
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
              <Badge tone="success">Spring Boot API</Badge>
            </div>

            {routeLoading ? <p className="text-xs text-[#5D5247]">Calculating route with Java Dijkstra...</p> : !comparison ? (
              <p className="text-xs text-[#5D5247] leading-relaxed">{error || 'No route is currently available for this selection.'}</p>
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



        <Button
          variant="primary"
          size="lg"
          fullWidth
          disabled={!selectedPoi || loading || routeLoading || !comparison?.primaryRoute}
          rightIcon={<ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />}
          onClick={() => void handleStart()}
        >
          {t.routeConfig.startNavigation}
        </Button>
      </div>
    </AppMobileShell>
  );
}
