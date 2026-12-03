import {
  ArrowUp,
  ArrowUpRight,
  Building,
  CheckCircle2,
  Compass,
  Footprints,
  Layers,
  QrCode,
} from 'lucide-react';
import { Badge, Card, StateView } from '@/components/ui';
import { useI18n } from '@/hooks';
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
  const route = navigation.activeRoute;
  const currentStep = route?.steps[navigation.currentStepIndex] ?? null;

  if (!route || !currentStep) {
    return (
      <StateView
        variant="empty"
        icon={<Compass className="h-6 w-6" aria-hidden="true" />}
        title={t.navigation.noRouteGraphTitle}
        description={t.navigation.noRouteGraphBody}
        actionLabel={t.navigation.enablePrototypePreview}
        onAction={onEnablePrototype}
      />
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
    <Card accent="brown" padding="lg" className="text-center space-y-5">
      <div className="flex flex-wrap items-center justify-center gap-2">
        <Badge tone="gold">
          Step {currentStep.stepNumber} / {route.steps.length}
        </Badge>
        {currentStep.distanceMeters !== null && (
          <Badge tone="neutral">{currentStep.distanceMeters} m</Badge>
        )}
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
        <h2 className="text-lg sm:text-xl font-bold text-[#1E1915] leading-snug">
          {instructionText}
        </h2>
      </div>

      <div className="rounded-xl bg-[#FAF7F2] border border-[#E7DFD3] p-3.5 flex items-center justify-center gap-2 text-xs text-[#3B2516]">
        <QrCode className="h-4 w-4 text-[#CC783E] shrink-0" aria-hidden="true" />
        <span className="font-semibold">{t.navigation.nextCheckpoint}:</span>
        <span>{currentStep.nextQrCheckpointLabel ?? t.navigation.nextCheckpointPending}</span>
      </div>
    </Card>
  );
}
