import type { ReactNode } from 'react';
import { cn } from '@/utils/cn';

export type BadgeTone = 'brand' | 'gold' | 'banner' | 'success' | 'warning' | 'danger' | 'neutral';

interface BadgeProps {
  tone?: BadgeTone;
  children: ReactNode;
  className?: string;
}

const TONE_CLASSES: Record<BadgeTone, string> = {
  brand: 'bg-[#3B2516] text-[#FBF9F5] border-[#3B2516]',
  gold: 'bg-[#F4EFE6] text-[#6B4E24] border-[#D6BD99]',
  banner: 'bg-[#F9EBE9] text-[#94352E] border-[#E7C2BF]',
  success: 'bg-[#EAF4EE] text-[#235A3B] border-[#C5E0CF]',
  warning: 'bg-[#FBF1E4] text-[#864E13] border-[#E9CFA8]',
  danger: 'bg-[#FBECEA] text-[#962E28] border-[#EABEB9]',
  neutral: 'bg-[#F5F2EC] text-[#5D5247] border-[#E5DDD0]',
};

export function Badge({ tone = 'neutral', children, className }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold leading-5 whitespace-nowrap',
        TONE_CLASSES[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
