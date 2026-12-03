import type { ReactNode } from 'react';
import { AlertTriangle, CheckCircle2, Inbox, Loader2 } from 'lucide-react';
import { cn } from '@/utils/cn';
import { Button } from './Button';

export type StateViewVariant = 'loading' | 'error' | 'empty' | 'success';

interface StateViewProps {
  variant: StateViewVariant;
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
  icon?: ReactNode;
  className?: string;
}

const VARIANT_CONFIG: Record<
  StateViewVariant,
  { container: string; iconWrap: string; defaultIcon: ReactNode }
> = {
  loading: {
    container: 'bg-[#FCF9F3] border-[#E5DDD0]',
    iconWrap: 'bg-[#F4EFE6] text-[#9B7847]',
    defaultIcon: <Loader2 className="h-6 w-6 animate-spin" aria-hidden="true" />,
  },
  error: {
    container: 'bg-[#FBECEA] border-[#EABEB9]',
    iconWrap: 'bg-white text-[#B43C35]',
    defaultIcon: <AlertTriangle className="h-6 w-6" aria-hidden="true" />,
  },
  empty: {
    container: 'bg-[#FCF9F3] border-[#E5DDD0]',
    iconWrap: 'bg-[#F4EFE6] text-[#75695D]',
    defaultIcon: <Inbox className="h-6 w-6" aria-hidden="true" />,
  },
  success: {
    container: 'bg-[#EAF4EE] border-[#C5E0CF]',
    iconWrap: 'bg-white text-[#2C6E49]',
    defaultIcon: <CheckCircle2 className="h-6 w-6" aria-hidden="true" />,
  },
};

export function StateView({
  variant,
  title,
  description,
  actionLabel,
  onAction,
  icon,
  className,
}: StateViewProps) {
  const cfg = VARIANT_CONFIG[variant];

  return (
    <div
      role={variant === 'error' ? 'alert' : 'status'}
      className={cn(
        'flex flex-col items-center text-center rounded-2xl border p-5 sm:p-6 gap-3',
        cfg.container,
        className,
      )}
    >
      <div className={cn('flex h-12 w-12 items-center justify-center rounded-full shadow-xs', cfg.iconWrap)}>
        {icon ?? cfg.defaultIcon}
      </div>
      <div className="space-y-1 max-w-md">
        <h3 className="text-sm sm:text-base font-semibold text-[#1E1915]">{title}</h3>
        {description && <p className="text-xs sm:text-sm text-[#5D5247] leading-relaxed">{description}</p>}
      </div>
      {actionLabel && onAction && (
        <Button
          variant={variant === 'error' ? 'danger' : 'outline'}
          size="sm"
          onClick={onAction}
        >
          {actionLabel}
        </Button>
      )}
    </div>
  );
}
