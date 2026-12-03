import { useEffect, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { useI18n } from '@/hooks';
import { cn } from '@/utils/cn';

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  className?: string;
}

export function Modal({ open, onClose, title, children, className }: ModalProps) {
  const { t } = useI18n();

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#1E1915]/55 p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className={cn(
          'w-full sm:max-w-lg rounded-t-3xl sm:rounded-2xl bg-white border border-[#E5DDD0] badya-floating-shadow max-h-[90dvh] overflow-y-auto p-5 sm:p-6',
          className,
        )}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3 pb-3 mb-4 border-b border-[#E5DDD0]">
          <h2 className="text-base sm:text-lg font-bold text-[#1E1915]">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.common.close}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-[#5D5247] hover:bg-[#F4EFE6] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
