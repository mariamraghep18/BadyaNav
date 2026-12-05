import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { AppRoutes } from '@/App';
import { AppSessionContextProvider } from '@/context/AppSessionContext';
import { I18nProvider } from '@/i18n/I18nContext';

function renderAtRoute(initialRoute: string) {
  return render(
    <I18nProvider>
      <AppSessionContextProvider>
        <MemoryRouter initialEntries={[initialRoute]}>
          <AppRoutes />
        </MemoryRouter>
      </AppSessionContextProvider>
    </I18nProvider>,
  );
}

describe('BADYNAV end-to-end user journeys and Admin RBAC', () => {
  it('switches language between English (LTR) and Arabic (RTL) on Welcome screen', async () => {
    const user = userEvent.setup();
    renderAtRoute('/');

    expect(await screen.findByText(/Your Campus\. Your Direction\./i)).toBeInTheDocument();
    expect(document.documentElement.dir).toBe('ltr');

    await user.click(screen.getByRole('button', { name: /العربية/i }));
    expect(document.documentElement.dir).toBe('rtl');
    expect(await screen.findByText(/حرمك الجامعي\. وجهتك الذكية\./i)).toBeInTheDocument();
  });

  it('retains scanned QR checkpoint across mock login and renders all 6 official buildings', async () => {
    const user = userEvent.setup();
    renderAtRoute('/scan');

    await user.click(await screen.findByText(/Admission Building — Main Entrance/i));
    expect(await screen.findByText(/Checkpoint Captured/i)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Continue to University Login/i }));

    expect(await screen.findByText(/Pending Scanned Starting Point/i)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Preview Mock Admin Session/i })).not.toBeInTheDocument();

    await user.type(
      screen.getByLabelText(/University Email or Username/i),
      'ahmed.tarek@badya.edu.eg',
    );
    await user.type(screen.getByLabelText(/^Password$/i), 'campus2026');
    await user.click(screen.getByRole('button', { name: /Sign In to BADYNAV/i }));

    expect(
      await screen.findByRole('heading', { name: /Admission Building/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: /School of Computing and Data Science/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: /Medicine and Physical Therapy Building/i }),
    ).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /Dentistry Building/i })).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: /Business Administration and Fine Arts Building/i }),
    ).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /Engineering Building/i })).toBeInTheDocument();
  });

  it('denies /admin when authenticated as student', async () => {
    window.sessionStorage.setItem(
      'badynav.auth.session',
      JSON.stringify({
        user: {
          id: 'u1',
          identifier: 's1',
          email: 's1@badya.mock.local',
          fullName: 'Student One',
          role: 'student',
          emailOtpVerified: false,
          isMockAccount: true,
        },
        issuedAt: new Date().toISOString(),
        rememberSession: false,
        authMode: 'mock-phase-1',
      }),
    );

    renderAtRoute('/admin');
    expect(await screen.findByText(/Administrative Access Restricted/i)).toBeInTheDocument();
  });

  it('authenticates via protected /admin/login OTP portal and renders all 9 Admin modules', async () => {
    const user = userEvent.setup();
    renderAtRoute('/admin');

    expect(await screen.findByText(/BADYNAV Administration Portal/i)).toBeInTheDocument();
    await user.type(screen.getByLabelText(/Administrator Email/i), 'admin.ops@badya.edu.eg');
    await user.type(screen.getByLabelText(/Passphrase/i), 'AdminPass2026');
    await user.click(screen.getByRole('button', { name: /Send Prototype Verification Code/i }));

    const otpParagraph = await screen.findByText(/^\d{6}$/);
    const otpCode = otpParagraph.textContent ?? '';
    await user.type(screen.getByLabelText(/6-Digit Email OTP Code/i), otpCode);
    await user.click(screen.getByRole('button', { name: /Verify & Open Admin Console/i }));

    expect(await screen.findByText(/BADYNAV Admin Console/i)).toBeInTheDocument();
    const adminNav = screen.getByRole('navigation', { name: /Admin modules/i });
    for (const label of [
      'Overview',
      'Buildings',
      'Floors',
      'POIs',
      'Routes',
      'QR Codes',
      'Monitoring',
      'Users',
      'Audit Logs',
    ]) {
      expect(within(adminNav).getByRole('button', { name: label })).toBeInTheDocument();
    }

    await user.click(within(adminNav).getByRole('button', { name: 'Audit Logs' }));
    expect(await screen.findByText(/SEED_OFFICIAL_CAMPUS_STRUCTURES/i)).toBeInTheDocument();
  });

  it('preserves destination across mode switches and shows honest GPS/map fallbacks', async () => {
    const user = userEvent.setup();
    window.sessionStorage.setItem(
      'badynav.auth.session',
      JSON.stringify({
        user: {
          id: 'u1',
          identifier: 's1',
          email: 's1@badya.mock.local',
          fullName: 'Student One',
          role: 'student',
          emailOtpVerified: false,
          isMockAccount: true,
        },
        issuedAt: new Date().toISOString(),
        rememberSession: false,
        authMode: 'mock-phase-1',
      }),
    );

    renderAtRoute('/route-config?destination=poi-building-engineering');
    await user.click(await screen.findByRole('button', { name: /Start Navigation/i }));

    expect(await screen.findByRole('heading', { name: /Engineering Building/i })).toBeInTheDocument();
    expect(screen.getByText(/Indoor Route Graph Pending University Data/i)).toBeInTheDocument();

    // Switch to Outdoor Leaflet Map tab inside Full Interactive Map
    await user.click(screen.getByRole('button', { name: /Outdoor Leaflet Map/i }));
    expect(await screen.findByText(/Official Campus GPS Coordinates Pending/i)).toBeInTheDocument();

    // Switch across primary navigation presentation modes without losing destination
    expect(screen.getByRole('tab', { name: /Self-Guided Map/i })).toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: /Live Navigation/i }));
    expect(screen.getByRole('heading', { name: /Engineering Building/i })).toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: /Step-by-Step Navigation/i }));
    expect(screen.getByRole('heading', { name: /Engineering Building/i })).toBeInTheDocument();
  });

  it('allows Guest access from welcome screen while keeping Admin console restricted', async () => {
    const user = userEvent.setup();
    renderAtRoute('/');

    await user.click(await screen.findByRole('button', { name: /Continue as Guest/i }));
    expect(await screen.findByText(/Guest Access \(Read-Only Navigation\)/i)).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Master Cafeteria' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Gym' })).toBeInTheDocument();

    renderAtRoute('/admin');
    expect(await screen.findByText(/Administrative Access Restricted/i)).toBeInTheDocument();
  });
});
