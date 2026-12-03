import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { Loader2 } from 'lucide-react';
import { cn } from '@/utils/cn';

export type ButtonVariant = 'primary' | 'gold' | 'banner' | 'secondary' | 'outline' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  fullWidth?: boolean;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-[#3B2516] text-[#FBF9F5] hover:bg-[#52341F] active:bg-[#2B1A10] border border-transparent shadow-sm',
  gold: 'bg-[#D6BD99] text-[#2B1A10] hover:bg-[#CBB087] active:bg-[#BFA072] border border-[#9B7847]/35 shadow-sm',
  banner:
    'bg-[#B84A42] text-white hover:bg-[#A33E37] active:bg-[#8E332D] border border-transparent shadow-sm',
  secondary:
    'bg-[#F4EFE6] text-[#3B2516] hover:bg-[#EAE1D2] active:bg-[#E1D5C2] border border-[#E5DDD0]',
  outline:
    'bg-white text-[#3B2516] hover:bg-[#FBF9F5] active:bg-[#F4EFE6] border border-[#D3C7B4]',
  ghost: 'bg-transparent text-[#5D5247] hover:bg-[#F4EFE6] hover:text-[#1E1915] border border-transparent',
  danger: 'bg-[#B43C35] text-white hover:bg-[#99302A] border border-transparent shadow-sm',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'min-h-9 px-3 py-1.5 text-xs gap-1.5 rounded-lg',
  md: 'min-h-11 px-4 py-2.5 text-sm gap-2 rounded-xl',
  lg: 'min-h-12 px-5 py-3 text-base gap-2.5 rounded-xl',
};

export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  fullWidth = false,
  leftIcon,
  rightIcon,
  disabled,
  className,
  children,
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={cn(
        'inline-flex items-center justify-center font-semibold transition-colors cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed select-none',
        VARIANT_CLASSES[variant],
        SIZE_CLASSES[size],
        fullWidth && 'w-full',
        className,
      )}
      {...props}
    >
      {loading ? <Loader2 className="h-4 w-4 animate-spin shrink-0" aria-hidden="true" /> : leftIcon}
      <span className="truncate">{children}</span>
      {!loading && rightIcon}
    </button>
  );
}
