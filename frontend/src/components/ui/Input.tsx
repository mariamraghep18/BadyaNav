import { forwardRef, useId, type InputHTMLAttributes, type ReactNode } from 'react';
import { cn } from '@/utils/cn';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  helperText?: string;
  errorText?: string;
  leftAdornment?: ReactNode;
  rightAdornment?: ReactNode;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { label, helperText, errorText, leftAdornment, rightAdornment, className, id, ...props },
  ref,
) {
  const generatedId = useId();
  const inputId = id ?? generatedId;

  return (
    <div className="flex flex-col gap-1.5 w-full">
      {label && (
        <label htmlFor={inputId} className="text-sm font-semibold text-[#1E1915]">
          {label}
        </label>
      )}
      <div
        className={cn(
          'flex items-center rounded-xl border bg-white px-3 min-h-11 transition-colors',
          errorText
            ? 'border-[#B43C35] focus-within:ring-2 focus-within:ring-[#B43C35]/20'
            : 'border-[#D3C7B4] focus-within:border-[#CC783E] focus-within:ring-2 focus-within:ring-[#CC783E]/20',
        )}
      >
        {leftAdornment && <div className="me-2 text-[#75695D] shrink-0">{leftAdornment}</div>}
        <input
          ref={ref}
          id={inputId}
          aria-invalid={Boolean(errorText)}
          className={cn(
            'w-full bg-transparent py-2 text-sm text-[#1E1915] placeholder:text-[#8E8276] focus:outline-none',
            className,
          )}
          {...props}
        />
        {rightAdornment && <div className="ms-2 shrink-0">{rightAdornment}</div>}
      </div>
      {errorText ? (
        <p role="alert" className="text-xs font-medium text-[#B43C35]">
          {errorText}
        </p>
      ) : (
        helperText && <p className="text-xs text-[#75695D]">{helperText}</p>
      )}
    </div>
  );
});
