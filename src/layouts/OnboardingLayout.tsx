import type { ReactNode } from 'react';
import { Badge, BrandLogo, LanguageSwitcher, ThemeToggle } from '@/components/ui';
import { useI18n } from '@/hooks';

export function OnboardingLayout({ children }: { children: ReactNode }) {
  const { t } = useI18n();

  return (
    <div className="min-h-dvh flex flex-col badya-warm-gradient">
      <header className="w-full border-b border-[#E5DDD0] bg-white/90 backdrop-blur-xs sticky top-0 z-30">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-2 px-3 sm:px-4 py-2.5">
          <BrandLogo variant="header" className="shrink-0" />
          <div className="flex items-center gap-2 shrink-0">
            <div className="hidden sm:block">
              <Badge tone="gold">{t.common.phaseNotice}</Badge>
            </div>
            <ThemeToggle />
            <LanguageSwitcher />
          </div>
        </div>
      </header>
      <main className="flex-1 w-full mx-auto max-w-5xl px-4 py-6 sm:py-10 flex flex-col justify-center">
        {children}
      </main>
    </div>
  );
}
