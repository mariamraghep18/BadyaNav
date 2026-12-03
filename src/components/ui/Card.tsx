import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '@/utils/cn';

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  accent?: 'none' | 'gold' | 'brown' | 'banner-red';
  padding?: 'none' | 'sm' | 'md' | 'lg';
  children: ReactNode;
}

const ACCENT_CLASSES: Record<NonNullable<CardProps['accent']>, string> = {
  none: '',
  gold: 'border-t-[3px] border-t-[#9B7847]',
  brown: 'border-t-[3px] border-t-[#3B2516]',
  'banner-red': 'border-t-[3px] border-t-[#B84A42]',
};

const PADDING_CLASSES: Record<NonNullable<CardProps['padding']>, string> = {
  none: '',
  sm: 'p-3.5',
  md: 'p-4 sm:p-5',
  lg: 'p-5 sm:p-6',
};

export function Card({
  accent = 'none',
  padding = 'md',
  className,
  children,
  ...props
}: CardProps) {
  return (
    <div
      className={cn(
        'rounded-2xl bg-white border border-[#E5DDD0] badya-card-shadow',
        ACCENT_CLASSES[accent],
        PADDING_CLASSES[padding],
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}
