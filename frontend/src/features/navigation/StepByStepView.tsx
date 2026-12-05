import { CheckCircle2, Layers, ListOrdered, QrCode } from 'lucide-react';
import { Badge, Card, StateView } from '@/components/ui';
import { useI18n } from '@/hooks';
import type { ActiveNavigationState } from '@/types';
import { cn } from '@/utils/cn';
import { formatDistance } from '@/utils/format';

interface StepByStepViewProps {
  navigation: ActiveNavigationState;
  onEnablePrototype: () => void;
}

export function StepByStepView({ navigation, onEnablePrototype }: StepByStepViewProps) {
  const { language, t } = useI18n();
  const route = navigation.activeRoute;

  if (!route || route.steps.length === 0) {
    return (
      <StateView
        variant="empty"
        icon={<ListOrdered className="h-6 w-6" aria-hidden="true" />}
        title={t.navigation.noRouteGraphTitle}
        description={t.navigation.noRouteGraphBody}
        actionLabel={t.navigation.enablePrototypePreview}
        onAction={onEnablePrototype}
      />
    );
  }

  return (
    <Card padding="md" className="space-y-3">
      <ol className="space-y-2.5">
        {route.steps.map((step, index) => {
          const isCurrent = index === navigation.currentStepIndex;
          const isCompleted = index < navigation.currentStepIndex;

          return (
            <li
              key={step.segmentId + index}
              className={cn(
                'rounded-xl border p-3.5 transition-colors flex items-start gap-3',
                isCurrent
                  ? 'bg-[#FCF8F0] border-[#CC783E] ring-1 ring-[#CC783E]/30'
                  : isCompleted
                    ? 'bg-[#FAF7F2] border-[#E7DFD3] opacity-75'
                    : 'bg-white border-[#E7DFD3]',
              )}
            >
              <div
                className={cn(
                  'flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold',
                  isCurrent
                    ? 'bg-[#3B2516] text-white'
                    : isCompleted
                      ? 'bg-[#2C6E49] text-white'
                      : 'bg-[#FAF7F2] text-[#5D5247]',
                )}
              >
                {isCompleted ? <CheckCircle2 className="h-4 w-4" /> : step.stepNumber}
              </div>

              <div className="flex-1 min-w-0 space-y-1">
                <p className="text-sm font-semibold text-[#1E1915]">
                  {language === 'ar' ? step.instructionAr : step.instructionEn}
                </p>
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#6D6258]">
                  <Badge tone="neutral">{formatDistance(step.distanceMeters, language)}</Badge>
                  {step.floorTransition && (
                    <Badge tone="banner">
                      <Layers className="h-3 w-3" aria-hidden="true" />
                      {step.floorTransition.via}
                    </Badge>
                  )}
                  {step.nextQrCheckpointLabel && (
                    <span className="inline-flex items-center gap-1">
                      <QrCode className="h-3 w-3 text-[#CC783E]" aria-hidden="true" />
                      {step.nextQrCheckpointLabel}
                    </span>
                  )}
                </div>
              </div>
            </li>
          );
        })}
      </ol>
    </Card>
  );
}
