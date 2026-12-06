import { useState, type ReactNode } from 'react';
import { NavLink } from 'react-router-dom';
import {
  Activity,
  ArrowLeft,
  Building2,
  FileClock,
  GitBranch,
  Layers,
  LayoutDashboard,
  MapPin,
  Menu,
  QrCode,
  Users,
  X,
} from 'lucide-react';
import { Badge, BrandLogo, LanguageSwitcher, ThemeToggle } from '@/components/ui';
import { appEnv } from '@/config/env';
import { useI18n } from '@/hooks';
import type { AdminModuleKey } from '@/types';
import { cn } from '@/utils/cn';

interface AdminLayoutProps {
  activeModule: AdminModuleKey;
  onSelectModule: (module: AdminModuleKey) => void;
  children: ReactNode;
}

const MODULE_ICONS: Record<AdminModuleKey, typeof Building2> = {
  overview: LayoutDashboard,
  buildings: Building2,
  floors: Layers,
  pois: MapPin,
  routes: GitBranch,
  qr: QrCode,
  monitoring: Activity,
  users: Users,
  audit: FileClock,
};

const MODULE_ORDER: AdminModuleKey[] = [
  'overview',
  'buildings',
  'floors',
  'pois',
  'routes',
  'qr',
  'monitoring',
  'users',
  'audit',
];

export function AdminLayout({ activeModule, onSelectModule, children }: AdminLayoutProps) {
  const { t } = useI18n();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const renderMenu = (onDone?: () => void) => (
    <nav aria-label="Admin modules" className="space-y-1">
      {MODULE_ORDER.map((key) => {
        const Icon = MODULE_ICONS[key];
        const active = activeModule === key;
        return (
          <button
            key={key}
            type="button"
            onClick={() => {
              onSelectModule(key);
              onDone?.();
            }}
            className={cn(
              'w-full flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors cursor-pointer text-start min-h-11',
              active
                ? 'bg-[#3B2516] text-[#FBF9F5] shadow-xs'
                : 'text-[#5D5247] hover:bg-[#FAF7F2] hover:text-[#1E1915]',
            )}
          >
            <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="truncate">{t.admin.modules[key]}</span>
          </button>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-dvh flex flex-col bg-[#FAF7F2]">
      <header className="sticky top-0 z-30 bg-[#2B1A10] text-[#FBF9F5] border-b border-[#9B7847]/30">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-4 py-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open admin menu"
              className="lg:hidden inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#3B2516] text-[#D6BD99] cursor-pointer"
            >
              <Menu className="h-5 w-5" />
            </button>
            <BrandLogo
              variant="compact"
              showSubBrand={false}
              className="py-1 px-2 border-0 bg-transparent shadow-none"
            />
            <div className="hidden sm:flex flex-col min-w-0">
              <span className="text-sm font-bold truncate">{t.admin.title}</span>
              <span className="text-[11px] text-[#D6BD99] truncate">{t.admin.otpBadge}</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="hidden md:block">
              <Badge tone="banner">
                {appEnv.isBackendConfigured ? 'Spring Boot RBAC' : t.common.mockLabel}
              </Badge>
            </div>
            <ThemeToggle tone="dark" />
            <LanguageSwitcher tone="dark" />
            <NavLink
              to="/home"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#3B2516] hover:bg-[#52341F] border border-[#D6BD99]/30 px-3 py-2 text-xs font-semibold text-[#FBF9F5]"
            >
              <ArrowLeft className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden="true" />
              <span className="hidden sm:inline">{t.admin.backToApp}</span>
            </NavLink>
          </div>
        </div>
      </header>

      {drawerOpen && (
        <div
          className="fixed inset-0 z-40 lg:hidden flex bg-[#1E1915]/50"
          onClick={() => setDrawerOpen(false)}
        >
          <div
            className="w-72 max-w-[85vw] bg-white h-full p-4 shadow-xl overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 mb-3 border-b border-[#E7DFD3]">
              <span className="text-sm font-bold text-[#3B2516]">{t.admin.title}</span>
              <button
                type="button"
                aria-label={t.common.close}
                onClick={() => setDrawerOpen(false)}
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg hover:bg-[#FAF7F2]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {renderMenu(() => setDrawerOpen(false))}
          </div>
        </div>
      )}

      <div className="mx-auto w-full max-w-7xl flex-1 grid grid-cols-1 lg:grid-cols-[240px_1fr] gap-5 px-4 py-5">
        <aside className="hidden lg:block">
          <div className="sticky top-20 rounded-2xl bg-white border border-[#E7DFD3] p-3 badya-card-shadow">
            {renderMenu()}
          </div>
        </aside>
        <main className="min-w-0 space-y-5">{children}</main>
      </div>
    </div>
  );
}
