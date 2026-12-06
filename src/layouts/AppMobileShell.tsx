import type { ReactNode } from 'react';
import { NavLink } from 'react-router-dom';
import { Compass, Home, QrCode, Search, Settings, ShieldCheck } from 'lucide-react';
import { BrandLogo, LanguageSwitcher, ThemeToggle } from '@/components/ui';
import { useAppSession, useI18n } from '@/hooks';
import { cn } from '@/utils/cn';

export function AppMobileShell({ children }: { children: ReactNode }) {
  const { t } = useI18n();
  const { isAdmin, activeNavigation } = useAppSession();

  const navItems = [
    { to: '/home', label: t.nav.home, icon: Home },
    { to: '/scan', label: t.nav.scanQr, icon: QrCode },
    { to: '/search', label: t.nav.search, icon: Search },
    {
      to: activeNavigation ? '/navigate' : '/route-config',
      label: t.nav.navigate,
      icon: Compass,
    },
    { to: '/settings', label: t.nav.settings, icon: Settings },
  ];

  return (
    <div className="min-h-dvh flex flex-col bg-white">
      <header className="sticky top-0 z-30 border-b border-[#E5DDD0] bg-white/95 backdrop-blur-xs">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-2.5">
          <NavLink to="/home" className="shrink-0">
            <BrandLogo variant="header" />
          </NavLink>

          <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    cn(
                      'inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-semibold transition-colors',
                      isActive
                        ? 'bg-[#3B2516] text-[#FBF9F5]'
                        : 'text-[#5D5247] hover:bg-[#F4EFE6] hover:text-[#1E1915]',
                    )
                  }
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
            {isAdmin && (
              <NavLink
                to="/admin"
                className={({ isActive }) =>
                  cn(
                    'inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-semibold transition-colors',
                    isActive
                      ? 'bg-[#B84A42] text-white'
                      : 'text-[#B84A42] bg-[#F9EBE9] hover:bg-[#F2DCDA]',
                  )
                }
              >
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                <span>{t.nav.admin}</span>
              </NavLink>
            )}
          </nav>

          <div className="flex items-center gap-2">
            {isAdmin && (
              <NavLink
                to="/admin"
                className="lg:hidden inline-flex items-center gap-1 rounded-xl bg-[#F9EBE9] px-2.5 py-2 text-xs font-semibold text-[#B84A42]"
              >
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t.nav.admin}</span>
              </NavLink>
            )}
            <ThemeToggle />
            <LanguageSwitcher />
          </div>
        </div>
      </header>

      <main className="flex-1 w-full mx-auto max-w-5xl px-4 pt-4 pb-24 lg:pb-10 badya-fade-in">
        {children}
      </main>

      <nav
        aria-label="Mobile navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 border-t border-[#E5DDD0] bg-white/95 backdrop-blur-xs"
      >
        <div className="mx-auto grid max-w-lg grid-cols-5 px-1 py-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  cn(
                    'flex flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 text-[11px] font-semibold transition-colors min-h-12',
                    isActive ? 'text-[#3B2516] bg-[#F4EFE6]' : 'text-[#6D6258] hover:text-[#1E1915]',
                  )
                }
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="truncate max-w-full px-1">{item.label}</span>
              </NavLink>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
