import type { ReactNode } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { Button, Card } from '@/components/ui';
import { useAppSession, useI18n } from '@/hooks';
import { OnboardingLayout } from '@/layouts/OnboardingLayout';

export function RequireAuth({ children }: { children: ReactNode }) {
  const { isAuthenticated } = useAppSession();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  return <>{children}</>;
}

export function RequireAdmin({ children }: { children: ReactNode }) {
  const { isAuthenticated, isAdmin, session } = useAppSession();
  const { t, language } = useI18n();
  const location = useLocation();
  const navigate = useNavigate();

  if (!isAuthenticated) {
    return <Navigate to="/admin/login" replace state={{ from: location.pathname }} />;
  }

  if (!isAdmin) {
    return (
      <OnboardingLayout>
        <Card accent="banner-red" padding="lg" className="max-w-lg mx-auto text-center space-y-4">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#F9EBE9] text-[#B84A42]">
            <ShieldAlert className="h-7 w-7" aria-hidden="true" />
          </div>
          <div className="space-y-1.5">
            <h1 className="text-lg font-bold text-[#1E1915]">{t.admin.deniedTitle}</h1>
            <p className="text-sm text-[#5D5247] leading-relaxed">{t.admin.deniedBody}</p>
          </div>
          <div className="rounded-xl bg-[#FAF7F2] border border-[#E7DFD3] p-3 text-xs text-[#5D5247]">
            {language === 'ar' ? 'الصلاحية الحالية:' : 'Current role:'}{' '}
            <span className="font-bold text-[#3B2516]">{session?.user.role}</span>
          </div>
          <Button variant="primary" onClick={() => void navigate('/home')}>
            {t.admin.backToApp}
          </Button>
        </Card>
      </OnboardingLayout>
    );
  }

  return <>{children}</>;
}
