import { Globe } from 'lucide-react';
import { useI18n } from '@/hooks';
import { cn } from '@/utils/cn';

interface LanguageSwitcherProps {
  className?: string;
  tone?: 'light' | 'dark';
}

export function LanguageSwitcher({ className, tone = 'light' }: LanguageSwitcherProps) {
  const { language, toggleLanguage, t } = useI18n();

  return (
    <button
      type="button"
      onClick={toggleLanguage}
      aria-label={language === 'en' ? 'Switch language to Arabic' : 'التبديل إلى اللغة الإنجليزية'}
      className={cn(
        'inline-flex items-center gap-1.5 min-h-10 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer select-none',
        tone === 'dark'
          ? 'bg-[#2B1A10]/80 text-[#FBF9F5] border-[#D6BD99]/35 hover:bg-[#3B2516]'
          : 'bg-white text-[#3B2516] border-[#D3C7B4] hover:bg-[#F4EFE6]',
        className,
      )}
    >
      <Globe className="h-3.5 w-3.5 text-[#CC783E]" aria-hidden="true" />
      <span>{language === 'en' ? t.common.switchToArabic : t.common.switchToEnglish}</span>
    </button>
  );
}
