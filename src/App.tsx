import { lazy, Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { RequireAdmin, RequireAuth } from '@/components/routing/AuthGuards';
import { StateView } from '@/components/ui';
import { AppSessionContextProvider } from '@/context/AppSessionContext';
import { I18nProvider } from '@/i18n/I18nContext';
import { WelcomePage } from '@/pages/WelcomePage';

const QrScanPage = lazy(() =>
  import('@/pages/QrScanPage').then((m) => ({ default: m.QrScanPage })),
);
const LoginPage = lazy(() =>
  import('@/pages/LoginPage').then((m) => ({ default: m.LoginPage })),
);
const AdminLoginPage = lazy(() =>
  import('@/pages/AdminLoginPage').then((m) => ({ default: m.AdminLoginPage })),
);
const HomePage = lazy(() =>
  import('@/pages/HomePage').then((m) => ({ default: m.HomePage })),
);
const SearchPage = lazy(() =>
  import('@/pages/SearchPage').then((m) => ({ default: m.SearchPage })),
);
const RouteConfigPage = lazy(() =>
  import('@/pages/RouteConfigPage').then((m) => ({ default: m.RouteConfigPage })),
);
const NavigationPage = lazy(() =>
  import('@/pages/NavigationPage').then((m) => ({ default: m.NavigationPage })),
);
const SettingsPage = lazy(() =>
  import('@/pages/SettingsPage').then((m) => ({ default: m.SettingsPage })),
);
const SharedLocationPage = lazy(() =>
  import('@/pages/SharedLocationPage').then((m) => ({ default: m.SharedLocationPage })),
);
const AdminDashboardPage = lazy(() =>
  import('@/pages/AdminDashboardPage').then((m) => ({ default: m.AdminDashboardPage })),
);

function RouteLoadingFallback() {
  return (
    <div className="min-h-dvh flex items-center justify-center p-6 bg-white">
      <div className="w-full max-w-sm">
        <StateView variant="loading" title="BADYNAV" description="Loading module..." />
      </div>
    </div>
  );
}

export function AppRoutes() {
  return (
    <Suspense fallback={<RouteLoadingFallback />}>
      <Routes>
        <Route path="/" element={<WelcomePage />} />
        <Route path="/scan" element={<QrScanPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/admin/login" element={<AdminLoginPage />} />
        <Route path="/share/:shareId" element={<SharedLocationPage />} />

        <Route
          path="/home"
          element={
            <RequireAuth>
              <HomePage />
            </RequireAuth>
          }
        />
        <Route
          path="/search"
          element={
            <RequireAuth>
              <SearchPage />
            </RequireAuth>
          }
        />
        <Route
          path="/route-config"
          element={
            <RequireAuth>
              <RouteConfigPage />
            </RequireAuth>
          }
        />
        <Route
          path="/navigate"
          element={
            <RequireAuth>
              <NavigationPage />
            </RequireAuth>
          }
        />
        <Route
          path="/settings"
          element={
            <RequireAuth>
              <SettingsPage />
            </RequireAuth>
          }
        />
        <Route
          path="/admin"
          element={
            <RequireAdmin>
              <AdminDashboardPage />
            </RequireAdmin>
          }
        />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
}

export function App() {
  return (
    <I18nProvider>
      <AppSessionContextProvider>
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
      </AppSessionContextProvider>
    </I18nProvider>
  );
}

export default App;
