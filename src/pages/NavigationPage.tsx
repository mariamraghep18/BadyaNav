import { lazy, Suspense, useEffect, useState } from 'react';
import {
  Box,
  ChevronLeft,
  ChevronRight,
  Compass,
  Globe,
  Layers,
  ListOrdered,
  Map,
  QrCode,
  RefreshCw,
  Share2,
  XCircle,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Badge, Button, Card, MockPhaseBanner, StateView } from '@/components/ui';
import { DirectionArrowView } from '@/features/navigation/DirectionArrowView';
import { IndoorFloorMap2D } from '@/features/navigation/IndoorFloorMap2D';
import { LeafletOutdoorMap } from '@/features/navigation/LeafletOutdoorMap';
import { LiveShareModal } from '@/features/navigation/LiveShareModal';
import { type MapProviderId } from '@/features/navigation/mapAdapter';
import { StepByStepView } from '@/features/navigation/StepByStepView';
import { VoiceGuidanceBar } from '@/features/navigation/VoiceGuidanceBar';
import { WebGLErrorBoundary } from '@/features/navigation/WebGLErrorBoundary';
import { appEnv } from '@/config/env';
import { useAppSession, useI18n, useVoiceGuidance } from '@/hooks';
import { AppMobileShell } from '@/layouts/AppMobileShell';
import { campusService, routingService } from '@/services';
import type { NavigationPresentationMode } from '@/types';
import { cn } from '@/utils/cn';
import { formatDistance, formatDuration, formatTimestamp } from '@/utils/format';

const LazyCampusMap3D = lazy(() => import('@/features/navigation/CampusMap3D'));

export function NavigationPage() {
  const { t, language, pickText } = useI18n();
  const {
    activeNavigation,
    scannedLocation,
    locationSource,
    setNavigationMode,
    setPrototypeGraphMode,
    recalculateNavigation,
    stepNavigation,
    cancelNavigation,
  } = useAppSession();
  const { speakInstruction } = useVoiceGuidance();
  const navigate = useNavigate();

  const [mapView, setMapView] = useState<MapProviderId>('indoor-svg');
  const [shareOpen, setShareOpen] = useState(false);

  useEffect(() => {
    if (!appEnv.isBackendConfigured) return;
    routingService.loadBackendGraph().catch(() => {
      /* Handled gracefully when backend is unavailable */
    });
  }, []);

  const currentStep =
    activeNavigation?.activeRoute?.steps[activeNavigation.currentStepIndex] ?? null;

  const currentInstruction = currentStep
    ? language === 'ar'
      ? currentStep.instructionAr
      : currentStep.instructionEn
    : '';

  useEffect(() => {
    if (currentInstruction) {
      speakInstruction(currentInstruction);
    }
  }, [currentInstruction, speakInstruction]);

  if (!activeNavigation) {
    return (
      <AppMobileShell>
        <div className="mx-auto max-w-lg py-6">
          <StateView
            variant="empty"
            icon={<Compass className="h-6 w-6" aria-hidden="true" />}
            title={t.routeConfig.title}
            description={t.routeConfig.subtitle}
            actionLabel={t.home.configureRoute}
            onAction={() => void navigate('/route-config')}
          />
        </div>
      </AppMobileShell>
    );
  }

  const originBuildingId =
    activeNavigation.activeRoute?.steps[0]?.fromPoint.buildingId ??
    scannedLocation?.buildingId ??
    (appEnv.isBackendConfigured ? 'computing-data-science' : 'admission');
  const originBuilding = campusService.getBuildingById(originBuildingId);
  const totalSteps = activeNavigation.activeRoute?.steps.length ?? 0;

  return (
    <AppMobileShell>
      <div className="space-y-4">
        <Card accent="brown" padding="md" className="space-y-3">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#9B7847]">
                  {t.navigation.activeDestination}
                </span>
                <Badge tone="gold">{t.home.locationSources[locationSource]}</Badge>
              </div>
              <h1 className="text-lg sm:text-xl font-bold text-[#1E1915]">
                {language === 'ar'
                  ? activeNavigation.destinationNameAr
                  : activeNavigation.destinationNameEn}
              </h1>
              <p className="text-xs text-[#5D5247]">
                {t.navigation.currentLocation}:{' '}
                {scannedLocation
                  ? pickText(scannedLocation.label)
                  : originBuilding
                    ? pickText(originBuilding.name)
                    : originBuildingId}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Button
                variant="secondary"
                size="sm"
                leftIcon={<RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />}
                onClick={() => void recalculateNavigation()}
              >
                {t.navigation.recalculateBtn}
              </Button>
              <Button
                variant="secondary"
                size="sm"
                leftIcon={<Share2 className="h-3.5 w-3.5" aria-hidden="true" />}
                onClick={() => setShareOpen(true)}
              >
                {t.navigation.share.openButton}
              </Button>
              <Button
                variant="outline"
                size="sm"
                leftIcon={<XCircle className="h-3.5 w-3.5 text-[#B43C35]" aria-hidden="true" />}
                onClick={() => {
                  cancelNavigation();
                  void navigate('/home');
                }}
              >
                {t.navigation.cancelRoute}
              </Button>
            </div>
          </div>

          {activeNavigation.recalculationCount > 0 && activeNavigation.lastRecalculatedAt && (
            <div className="rounded-xl bg-[#EAF4EE] border border-[#C5E0CF] px-3 py-2 text-xs text-[#235A3B]">
              {t.navigation.recalculatedNotice} (
              {formatTimestamp(activeNavigation.lastRecalculatedAt, language)})
            </div>
          )}

          {locationSource !== 'qr' && (
            <p className="text-xs text-[#864E13] bg-[#FBF1E4] border border-[#E9CFA8] rounded-xl px-3 py-2">
              {t.navigation.gpsLimitationNote}
            </p>
          )}

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-1">
            <div className="rounded-xl bg-[#FAF7F2] border border-[#E7DFD3] px-3 py-2">
              <p className="text-[11px] text-[#6D6258]">{t.navigation.estimatedDistance}</p>
              <p className="text-xs sm:text-sm font-bold text-[#1E1915]">
                {formatDistance(
                  activeNavigation.activeRoute?.totalDistanceMeters ?? null,
                  language,
                )}
              </p>
            </div>
            <div className="rounded-xl bg-[#FAF7F2] border border-[#E7DFD3] px-3 py-2">
              <p className="text-[11px] text-[#6D6258]">{t.navigation.estimatedTime}</p>
              <p className="text-xs sm:text-sm font-bold text-[#1E1915]">
                {formatDuration(
                  activeNavigation.activeRoute?.estimatedDurationSeconds ?? null,
                  language,
                )}
              </p>
            </div>
            <div className="col-span-2 sm:col-span-1 rounded-xl bg-[#FAF7F2] border border-[#E7DFD3] px-3 py-2">
              <p className="text-[11px] text-[#6D6258]">{t.navigation.nextCheckpoint}</p>
              <p className="text-xs font-bold text-[#3B2516] truncate flex items-center gap-1">
                <QrCode className="h-3.5 w-3.5 text-[#CC783E] shrink-0" aria-hidden="true" />
                <span>
                  {currentStep?.nextQrCheckpointLabel ?? t.navigation.nextCheckpointPending}
                </span>
              </p>
            </div>
          </div>
        </Card>

        {activeNavigation.usePrototypeGraph && (
          <div className="space-y-2">
            <MockPhaseBanner
              tone="warning"
              title={t.common.mockLabel}
              body={t.navigation.prototypeBanner}
            />
            {!appEnv.isBackendConfigured && (
              <div className="flex justify-end">
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => void setPrototypeGraphMode(false)}
                >
                  {t.navigation.disablePrototypePreview}
                </Button>
              </div>
            )}
          </div>
        )}

        <VoiceGuidanceBar currentInstruction={currentInstruction} />

        {/* Mode Switcher Tabs — preserves destination across switches */}
        <div
          role="tablist"
          aria-label="Navigation presentation mode"
          className="grid grid-cols-3 gap-1.5 rounded-2xl bg-[#FAF7F2] p-1.5 border border-[#E7DFD3]"
        >
          {(
            [
              {
                id: 'full-map',
                label: t.routeConfig.modes['full-map'].title,
                shortLabel: language === 'ar' ? 'الخريطة' : 'Self Map',
                icon: Map,
              },
              {
                id: 'direction-arrow',
                label: t.routeConfig.modes['direction-arrow'].title,
                shortLabel: language === 'ar' ? 'مباشر' : 'Live Nav',
                icon: Compass,
              },
              {
                id: 'step-by-step',
                label: t.routeConfig.modes['step-by-step'].title,
                shortLabel: language === 'ar' ? 'الخطوات' : 'Steps',
                icon: ListOrdered,
              },
            ] as Array<{
              id: NavigationPresentationMode;
              label: string;
              shortLabel: string;
              icon: typeof Map;
            }>
          ).map((tab) => {
            const Icon = tab.icon;
            const active = activeNavigation.presentationMode === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-label={tab.label}
                aria-selected={active}
                onClick={() => setNavigationMode(tab.id)}
                className={cn(
                  'flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-1.5 rounded-xl px-2 py-2 text-[11px] sm:text-xs font-semibold transition-colors cursor-pointer min-h-11',
                  active
                    ? 'bg-[#3B2516] text-white shadow-xs'
                    : 'text-[#5D5247] hover:text-[#1E1915]',
                )}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span className="sm:hidden">{tab.shortLabel}</span>
                <span className="hidden sm:inline truncate">{tab.label}</span>
              </button>
            );
          })}
        </div>

        {activeNavigation.presentationMode === 'full-map' && (
          <Card padding="md" className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <Button
                size="sm"
                variant={mapView === 'indoor-svg' ? 'primary' : 'outline'}
                leftIcon={<Layers className="h-3.5 w-3.5" aria-hidden="true" />}
                onClick={() => setMapView('indoor-svg')}
              >
                {t.navigation.mapViews.indoor2d}
              </Button>
              <Button
                size="sm"
                variant={mapView === 'leaflet-osm' ? 'primary' : 'outline'}
                leftIcon={<Globe className="h-3.5 w-3.5" aria-hidden="true" />}
                onClick={() => setMapView('leaflet-osm')}
              >
                {t.navigation.mapViews.outdoorLeaflet}
              </Button>
              <Button
                size="sm"
                variant={mapView === 'r3f-3d' ? 'primary' : 'outline'}
                leftIcon={<Box className="h-3.5 w-3.5 text-[#CC783E]" aria-hidden="true" />}
                onClick={() => setMapView('r3f-3d')}
              >
                {t.navigation.mapViews.conceptual3d}
              </Button>
            </div>

            {mapView === 'indoor-svg' && (
              <IndoorFloorMap2D
                originBuildingId={originBuildingId}
                destinationBuildingId={activeNavigation.destinationBuildingId}
                activeRoute={activeNavigation.activeRoute}
                usePrototypeGraph={activeNavigation.usePrototypeGraph}
              />
            )}

            {mapView === 'leaflet-osm' && <LeafletOutdoorMap />}

            {mapView === 'r3f-3d' && (
              <WebGLErrorBoundary
                fallbackTitle={t.navigation.mapViews.indoor2d}
                fallbackBody={t.navigation.schematicDisclaimer}
              >
                <Suspense fallback={<StateView variant="loading" title={t.navigation.loading3D} />}>
                  <LazyCampusMap3D
                    originBuildingId={originBuildingId}
                    destinationBuildingId={activeNavigation.destinationBuildingId}
                  />
                </Suspense>
              </WebGLErrorBoundary>
            )}

            {!activeNavigation.usePrototypeGraph && (
              <StateView
                variant="empty"
                title={t.navigation.noRouteGraphTitle}
                description={t.navigation.noRouteGraphBody}
                actionLabel={t.navigation.enablePrototypePreview}
                onAction={() => void setPrototypeGraphMode(true)}
              />
            )}

            {activeNavigation.routeComparison &&
              activeNavigation.usePrototypeGraph &&
              (activeNavigation.routeComparison.elevatorOption.available ||
                activeNavigation.routeComparison.stairsOption.available) && (
                <div className="rounded-xl border border-[#E7DFD3] bg-[#FAF7F2] p-3 space-y-2 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-bold text-[#3B2516]">
                      {t.navigation.alternativeRoutesTitle}
                    </span>
                    <Badge
                      tone={
                        activeNavigation.routeComparison.graphStatus === 'verified' &&
                        activeNavigation.activeRoute?.verifiedAccessible
                          ? 'success'
                          : 'warning'
                      }
                    >
                      {activeNavigation.routeComparison.graphStatus === 'verified' &&
                      activeNavigation.activeRoute?.verifiedAccessible
                        ? t.navigation.verifiedAccessibleBadge
                        : t.navigation.accessibilityUnverifiedBadge}
                    </Badge>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <div className="rounded-lg bg-white border border-[#E7DFD3] p-2.5 flex items-center justify-between gap-2">
                      <span className="font-semibold text-[#1E1915]">
                        {t.routeConfig.elevatorOption}
                      </span>
                      <span className="text-[#5D5247]">
                        {formatDistance(
                          activeNavigation.routeComparison.elevatorOption.distanceMeters,
                          language,
                        )}
                      </span>
                    </div>
                    <div className="rounded-lg bg-white border border-[#E7DFD3] p-2.5 flex items-center justify-between gap-2">
                      <span className="font-semibold text-[#1E1915]">
                        {t.routeConfig.stairsOption}
                      </span>
                      <span className="text-[#5D5247]">
                        {formatDistance(
                          activeNavigation.routeComparison.stairsOption.distanceMeters,
                          language,
                        )}
                      </span>
                    </div>
                  </div>
                  {(activeNavigation.routeComparison.recommendationReasonEn ||
                    activeNavigation.routeComparison.recommendationReasonAr) && (
                    <p className="text-[11px] font-medium text-[#2C6E49]">
                      {language === 'ar'
                        ? activeNavigation.routeComparison.recommendationReasonAr
                        : activeNavigation.routeComparison.recommendationReasonEn}
                    </p>
                  )}
                </div>
              )}
          </Card>
        )}

        {activeNavigation.presentationMode === 'direction-arrow' && (
          <DirectionArrowView
            navigation={activeNavigation}
            onEnablePrototype={() => void setPrototypeGraphMode(true)}
          />
        )}

        {activeNavigation.presentationMode === 'step-by-step' && (
          <StepByStepView
            navigation={activeNavigation}
            onEnablePrototype={() => void setPrototypeGraphMode(true)}
          />
        )}

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() =>
                void navigate(`/route-config?destination=${activeNavigation.destinationId}`)
              }
            >
              {t.navigation.changeDestination}
            </Button>
          </div>

          {totalSteps > 1 && (
            <div className="flex items-center gap-2">
              <Button
                variant="secondary"
                size="sm"
                disabled={activeNavigation.currentStepIndex <= 0}
                leftIcon={<ChevronLeft className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />}
                onClick={() => stepNavigation(-1)}
              >
                {t.navigation.returnStep}
              </Button>
              <Button
                variant="primary"
                size="sm"
                disabled={activeNavigation.currentStepIndex >= totalSteps - 1}
                rightIcon={<ChevronRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />}
                onClick={() => stepNavigation(1)}
              >
                {t.navigation.advanceStep}
              </Button>
            </div>
          )}
        </div>
      </div>

      <LiveShareModal open={shareOpen} onClose={() => setShareOpen(false)} />
    </AppMobileShell>
  );
}
