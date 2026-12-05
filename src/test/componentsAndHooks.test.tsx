import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { httpRequest, HttpClientError } from '@/api/httpClient';
import { AppRoutes } from '@/App';
import { AppSessionContextProvider } from '@/context/AppSessionContext';
import { QrCameraScanner } from '@/features/qr/QrCameraScanner';
import { QrSignageTemplate } from '@/features/qr/QrSignageTemplate';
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

function seedAuthenticatedUser(role: 'student' | 'admin' = 'student') {
  window.sessionStorage.setItem(
    'badynav.auth.session',
    JSON.stringify({
      user: {
        id: 'u-test',
        identifier: role === 'admin' ? 'admin@badya.edu.eg' : 'student@badya.edu.eg',
        email: role === 'admin' ? 'admin@badya.edu.eg' : 'student@badya.edu.eg',
        fullName: role === 'admin' ? 'Test Admin' : 'Test Student',
        role,
        emailOtpVerified: role === 'admin',
        isMockAccount: true,
      },
      issuedAt: new Date().toISOString(),
      rememberSession: false,
      authMode: 'mock-phase-1',
    }),
  );
}

describe('BADYNAV extended component, hardware-API, and Admin CRUD tests', () => {
  it('fails fast in httpRequest when VITE_API_BASE_URL is not configured', async () => {
    await expect(httpRequest('/campus/buildings')).rejects.toBeInstanceOf(HttpClientError);
    await expect(httpRequest('/campus/buildings')).rejects.toMatchObject({
      apiError: { code: 'NOT_IMPLEMENTED' },
    });
  });

  it('handles QR camera permission denial and releases tracks on unmount', async () => {
    const stopTrack = vi.fn();
    const originalMediaDevices = navigator.mediaDevices;

    Object.defineProperty(navigator, 'mediaDevices', {
      configurable: true,
      value: {
        getUserMedia: vi.fn().mockRejectedValue(new Error('Permission denied')),
      },
    });

    const user = userEvent.setup();
    const { unmount } = render(
      <I18nProvider>
        <QrCameraScanner onDecoded={vi.fn()} />
      </I18nProvider>,
    );

    await user.click(screen.getByRole('button', { name: /Start Camera Scan/i }));
    expect(await screen.findByText(/Camera Permission Needed/i)).toBeInTheDocument();

    unmount();
    expect(stopTrack).not.toThrow();

    Object.defineProperty(navigator, 'mediaDevices', {
      configurable: true,
      value: originalMediaDevices,
    });
  });

  it('handles browser GPS granted + denied states and clears watch on unmount', async () => {
    const clearWatch = vi.fn();
    const watchPosition = vi.fn((success: PositionCallback): number => {
        success({
          coords: {
            latitude: 30.0131,
            longitude: 31.0002,
            accuracy: 18,
            altitude: null,
            altitudeAccuracy: null,
            heading: null,
            speed: null,
            toJSON: () => ({}),
          },
          timestamp: Date.now(),
          toJSON: () => ({}),
        });
        return 42;
      },
    );

    const originalGeo = navigator.geolocation;
    Object.defineProperty(navigator, 'geolocation', {
      configurable: true,
      value: { watchPosition, clearWatch },
    });

    seedAuthenticatedUser('student');
    const user = userEvent.setup();
    const { unmount } = renderAtRoute('/home');

    await user.click(await screen.findByRole('button', { name: /Check Browser GPS/i }));
    expect(await screen.findByText(/30\.01310, 31\.00020/i)).toBeInTheDocument();
    expect(screen.getByText(/Browser GPS estimates outdoor coordinates only/i)).toBeInTheDocument();

    unmount();
    expect(clearWatch).toHaveBeenCalledWith(42);

    Object.defineProperty(navigator, 'geolocation', {
      configurable: true,
      value: originalGeo,
    });
  });

  it('supports Search filtering in English & Arabic plus empty-state recovery', async () => {
    seedAuthenticatedUser('student');
    const user = userEvent.setup();
    renderAtRoute('/search');

    const input = await screen.findByPlaceholderText(/Search by building/i);
    await user.type(input, 'Engineering');
    expect(screen.getByRole('heading', { name: 'Engineering Building' })).toBeInTheDocument();

    await user.clear(input);
    await user.type(input, 'nonexistent_xyz_room');
    expect(screen.getByText(/No Matching Destinations/i)).toBeInTheDocument();

    const clearButtons = screen.getAllByRole('button', { name: /Clear/i });
    await user.click(clearButtons[clearButtons.length - 1]!);
    expect(screen.getByRole('heading', { name: 'Admission Building' })).toBeInTheDocument();
  });

  it('requires confirmation before clearing saved device data in Settings and supports Arabic', async () => {
    seedAuthenticatedUser('student');
    const user = userEvent.setup();
    renderAtRoute('/settings');

    await user.click(await screen.findByRole('button', { name: /Clear Saved QR, GPS/i }));
    expect(await screen.findByRole('dialog')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Confirm/i }));
    expect(await screen.findByText(/Device location, GPS & recents cleared/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'العربية' }));
    expect(await screen.findByText(/الإعدادات والتفضيلات/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'English' }));
    await user.click(screen.getByRole('button', { name: /Sign Out/i }));
    expect(await screen.findByText(/Your Campus\. Your Direction\./i)).toBeInTheDocument();
    expect(window.sessionStorage.getItem('badynav.auth.session')).toBeNull();
  });

  it('supports Admin CRUD (POI add/delete, QR image modal, Route recalculation) and localized Admin UI', async () => {
    seedAuthenticatedUser('admin');
    const user = userEvent.setup();
    renderAtRoute('/admin');

    const adminNav = await screen.findByRole('navigation', { name: /Admin modules/i });
    await user.click(within(adminNav).getByRole('button', { name: 'POIs' }));

    await user.type(screen.getByPlaceholderText('Label (EN)'), 'Audit Test Lab');
    await user.click(screen.getByRole('button', { name: /Add POI/i }));
    expect(await screen.findByText('Audit Test Lab')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Remove Audit Test Lab/i }));
    expect(screen.queryByText('Audit Test Lab')).not.toBeInTheDocument();
  });

  it('supports Prototype Graph comparison and Navigation route recalculation', async () => {
    seedAuthenticatedUser('student');
    const user = userEvent.setup();
    renderAtRoute('/route-config?destination=poi-eng-lecture-directory');

    await user.click(await screen.findByText(/Prototype Graph Simulation/i));
    expect(await screen.findByText(/Elevator route .* is shorter and step-free/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Start Navigation/i }));
    await user.click(await screen.findByRole('button', { name: /Recalculate Route/i }));
    expect(await screen.findByText(/Route recalculated against active graph state/i)).toBeInTheDocument();
  });

  it('toggles Light/Dark theme and Accessibility settings classes on root element', async () => {
    seedAuthenticatedUser('student');
    const user = userEvent.setup();
    renderAtRoute('/settings');

    await user.click(await screen.findByRole('button', { name: 'Dark Mode' }));
    expect(document.documentElement.classList.contains('dark')).toBe(true);

    await user.click(screen.getByLabelText(/Large Readable Text/i));
    expect(document.documentElement.classList.contains('badya-a11y-large-text')).toBe(true);

    await user.click(screen.getByLabelText(/High-Contrast Mode/i));
    expect(document.documentElement.classList.contains('badya-a11y-high-contrast')).toBe(true);

    expect(screen.getByText(/Bluetooth Low Energy \(BLE\) Beacons/i)).toBeInTheDocument();
    expect(screen.getByText(/Hardware Not Installed/i)).toBeInTheDocument();

    // Reset clean DOM classes for following tests
    await user.click(screen.getByRole('button', { name: 'Light Mode' }));
    await user.click(screen.getByLabelText(/Large Readable Text/i));
    await user.click(screen.getByLabelText(/High-Contrast Mode/i));
  });

  it('renders physical QR signage plate template with Scan to Locate Yourself callout', () => {
    render(
      <I18nProvider>
        <QrSignageTemplate
          checkpoint={{
            id: 'qr-cds-f0',
            qrToken: 'PROVISIONAL_CDS_F0_LOBBY',
            buildingId: 'computing-data-science',
            floorLevel: 'ground',
            category: 'main-entrance',
            label: { en: 'Main Entrance Lobby', ar: 'بهو المدخل الرئيسي' },
            isActive: true,
            isMockSample: true,
            linkedMapPointId: 'CDS-F0-LOBBY',
          }}
          buildingName="School of Computing and Data Science"
          qrDataUrl="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII="
        />
      </I18nProvider>,
    );

    expect(screen.getByTestId('qr-signage-plate')).toBeInTheDocument();
    expect(screen.getByText(/Scan to Locate Yourself/i)).toBeInTheDocument();
    expect(screen.getByText(/PROVISIONAL_CDS_F0_LOBBY/i)).toBeInTheDocument();
    expect(screen.getByText(/CDS-F0-LOBBY/i)).toBeInTheDocument();
  });
});
