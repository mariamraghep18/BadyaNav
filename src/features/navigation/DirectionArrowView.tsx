import {
  ArrowUp,
  ArrowUpRight,
  Bluetooth,
  Building,
  CheckCircle2,
  Compass,
  Footprints,
  Layers,
  LocateFixed,
  QrCode,
} from 'lucide-react';
import { Badge, Card, StateView } from '@/components/ui';
import { REGISTERED_LOCATION_PROVIDERS } from '@/features/positioning/locationProviders';
import { useAppSession, useI18n } from '@/hooks';
import type { ActiveNavigationState } from '@/types';

interface DirectionArrowViewProps {
  navigation: ActiveNavigationState;
  onEnablePrototype: () => void;
}

export function DirectionArrowView({
  navigation,
  onEnablePrototype,
}: DirectionArrowViewProps) {
  const { language, t } = useI18n();
  const { locationSource, gpsPosition, preferences } = useAppSession();
  const route = navigation.activeRoute;
  const currentStep = route?.steps[navigation.currentStepIndex] ?? null;

  const PositioningStrip = (
    <Card padding="md" className="space-y-2.5 text-start">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-bold uppercase tracking-wider text-[#9B7847]">
          {t.navigation.livePositioningTitle}
        </p>
        <Badge tone="gold">{t.home.locationSources[locationSource]}</Badge>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
        {REGISTERED_LOCATION_PROVIDERS.map((provider) => {
          const Icon =
            provider.id === 'qr' ? QrCode : provider.id === 'gps' ? LocateFixed : Bluetooth;
          const activeNow =
            (provider.id === 'qr' && locationSource === 'qr') ||
            (provider.id === 'gps' && Boolean(gpsPosition));

          return (
            <div
              key={provider.id}
              className="rounded-xl border border-[#E7DFD3] bg-[#FAF7F2] px-3 py-2 text-xs space-y-1"
            >
              <div className="flex items-center justify-between gap-1.5">
                <span className="font-bold text-[#1E1915] flex items-center gap-1.5">
                  <Icon className="h-3.5 w-3.5 text-[#CC783E]" aria-hidden="true" />
                  {language === 'ar' ? provider.labelAr : provider.labelEn}
                </span>
                <Badge
                  tone={
                    !provider.isAvailableInCurrentPhase
                      ? 'neutral'
                      : activeNow
                        ? 'success'
                        : 'warning'
                  }
                >
                  {!provider.isAvailableInCurrentPhase
                    ? language === 'ar'
                      ? 'غير متوفر'
                      : 'Slot Ready'
                    : activeNow
                      ? language === 'ar'
                        ? 'نشط'
                        : 'Active'
                      : language === 'ar'
                        ? 'جاهز'
                        : 'Standby'}
                </Badge>
              </div>
              <p className="text-[11px] text-[#5D5247]">
                {language === 'ar' ? provider.statusNoteAr : provider.statusNoteEn}
              </p>
            </div>
          );
        })}
      </div>
    </Card>
  );

  if (!route || !currentStep) {
    return (
      <div className="space-y-3">
        {PositioningStrip}
        <StateView
          variant="empty"
          icon={<Compass className="h-6 w-6" aria-hidden="true" />}
          title={t.navigation.noRouteGraphTitle}
          description={t.navigation.noRouteGraphBody}
          actionLabel={t.navigation.enablePrototypePreview}
          onAction={onEnablePrototype}
        />
      </div>
    );
  }

  const instructionText =
    language === 'ar' ? currentStep.instructionAr : currentStep.instructionEn;

  const ManeuverIcon =
    currentStep.maneuver === 'elevator'
      ? Building
      : currentStep.maneuver === 'stairs'
        ? Footprints
        : currentStep.maneuver === 'arrive'
          ? CheckCircle2
          : currentStep.maneuver === 'right'
            ? ArrowUpRight
            : ArrowUp;

  return (
    <div className="space-y-3">
      {PositioningStrip}
      <Card accent="brown" padding="lg" className="text-center space-y-5">
        <div className="flex flex-wrap items-center justify-center gap-2">
          <Badge tone="gold">
            Step {currentStep.stepNumber} / {route.steps.length}
          </Badge>
          {currentStep.distanceMeters !== null && (
            <Badge tone="neutral">{currentStep.distanceMeters} m</Badge>
          )}
          <Badge
            tone={
              route.graphStatus === 'verified' && route.verifiedAccessible ? 'success' : 'warning'
            }
          >
            {route.graphStatus === 'verified' && route.verifiedAccessible
              ? t.navigation.verifiedAccessibleBadge
              : t.navigation.accessibilityUnverifiedBadge}
          </Badge>
          {currentStep.floorTransition && (
            <Badge tone="banner">
              <Layers className="h-3 w-3" aria-hidden="true" />
              {t.navigation.floorTransitionLabel}: {currentStep.floorTransition.via}
            </Badge>
          )}
        </div>

        <div className="mx-auto flex h-28 w-28 items-center justify-center rounded-full bg-[#3B2516] text-[#D6BD99] ring-8 ring-[#FAF7F2] shadow-md">
          <ManeuverIcon className="h-12 w-12" aria-hidden="true" />
        </div>

        <div className="space-y-2 max-w-md mx-auto">
          <p className="text-xs font-bold uppercase tracking-wider text-[#9B7847]">
            {t.navigation.nextInstruction}
          </p>
          <h2
            className={
              preferences.clearInstructions
                ? 'text-xl sm:text-2xl font-bold text-[#1E1915] leading-relaxed'
                : 'text-lg sm:text-xl font-bold text-[#1E1915] leading-snug'
            }
          >
            {instructionText}
          </h2>
        </div>

        <div className="rounded-xl bg-[#FAF7F2] border border-[#E7DFD3] p-3.5 flex items-center justify-center gap-2 text-xs text-[#3B2516]">
          <QrCode className="h-4 w-4 text-[#CC783E] shrink-0" aria-hidden="true" />
          <span className="font-semibold">{t.navigation.nextCheckpoint}:</span>
          <span>{currentStep.nextQrCheckpointLabel ?? t.navigation.nextCheckpointPending}</span>
        </div>
      </Card>
    </div>
  );
}
