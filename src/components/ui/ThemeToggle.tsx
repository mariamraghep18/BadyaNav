import { Moon, Sun } from 'lucide-react';
import { useAppSession, useI18n } from '@/hooks';
import { cn } from '@/utils/cn';

interface ThemeToggleProps {
  tone?: 'light' | 'dark';
  className?: string;
}

export function ThemeToggle({ tone = 'light', className }: ThemeToggleProps) {
  const { preferences, updatePreferences } = useAppSession();
  const { pickText } = useI18n();
  const isDark = preferences.theme === 'dark';

  return (
    <button
      type="button"
      onClick={() => updatePreferences({ theme: isDark ? 'light' : 'dark' })}
      aria-label={pickText({
        en: isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode',
        ar: isDark ? 'التبديل إلى الوضع الفاتح' : 'التبديل إلى الوضع الداكن',
      })}
      title={pickText({
        en: isDark ? 'Light Mode' : 'Dark Mode',
        ar: isDark ? 'الوضع الفاتح' : 'الوضع الداكن',
      })}
      className={cn(
        'inline-flex h-10 w-10 items-center justify-center rounded-xl border transition-colors cursor-pointer shrink-0',
        tone === 'dark'
          ? 'border-[#D6BD99]/30 bg-[#3B2516] text-[#FBF9F5] hover:bg-[#52341F]'
          : 'border-[#D3C7B4] bg-white text-[#3B2516] hover:bg-[#FAF7F2]',
        className,
      )}
    >
      {isDark ? (
        <Sun className="h-4 w-4 text-[#CC783E]" aria-hidden="true" />
      ) : (
        <Moon
          className={cn('h-4 w-4', tone === 'dark' ? 'text-[#D6BD99]' : 'text-[#3B2516]')}
          aria-hidden="true"
        />
      )}
    </button>
  );
}
