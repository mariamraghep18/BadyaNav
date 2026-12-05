import { useEffect, useState, type FormEvent } from 'react';
import {
  ArrowRight,
  Building2,
  Clock,
  Compass,
  Layers,
  LocateFixed,
  MapPin,
  QrCode,
  Search,
  Settings,
  ShieldCheck,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Badge, Button, Card, Input, StateView } from '@/components/ui';
import { appEnv } from '@/config/env';
import { useAppSession, useI18n } from '@/hooks';
import { AppMobileShell } from '@/layouts/AppMobileShell';
import { campusService, springBootService } from '@/services';
import { formatTimestamp } from '@/utils/format';

export function HomePage() {
  const { t, language, pickText } = useI18n();
  const {
    session,
    isAdmin,
    isGuest,
    scannedLocation,
    gpsPosition,
    gpsStatus,
    locationSource,
    requestGpsLocation,
    recentDestinations,
  } = useAppSession();
  const navigate = useNavigate();
  const [quickQuery, setQuickQuery] = useState('');

  const [buildings, setBuildings] = useState(() =>
    appEnv.isBackendConfigured ? [] : campusService.getBuildings().filter((b) => b.isActive),
  );
  const [loadingBuildings, setLoadingBuildings] = useState(appEnv.isBackendConfigured);
  const [buildingsError, setBuildingsError] = useState<string | null>(null);

  useEffect(() => {
    if (!appEnv.isBackendConfigured) return;
    let active = true;
    springBootService
      .getCampus()
      .then(({ buildings: apiBuildings }) => {
        if (active) {
          setBuildings(apiBuildings.filter((b) => b.isActive));
          setBuildingsError(null);
        }
      })
      .catch((err: unknown) => {
        if (active) {
          setBuildings([]);
          setBuildingsError(
            err instanceof Error
              ? err.message
              : pickText({
                  en: 'Unable to load campus directory from Spring Boot server.',
                  ar: 'تعذر تحميل دليل الحرم الجامعي من الخادم.',
                }),
          );
        }
      })
      .finally(() => {
        if (active) setLoadingBuildings(false);
      });
    return () => {
      active = false;
    };
  }, [pickText]);

  const currentBuilding = scannedLocation
    ? campusService.getBuildingById(scannedLocation.buildingId)
    : undefined;

  const handleQuickSearch = (e: FormEvent) => {
    e.preventDefault();
    const params = quickQuery.trim() ? `?q=${encodeURIComponent(quickQuery.trim())}` : '';
    void navigate(`/search${params}`);
  };

  return (
    <AppMobileShell>
      <div className="space-y-6">
        <section className="rounded-3xl badya-hero-gradient p-5 sm:p-6 text-[#FBF9F5] shadow-md space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="gold" className="bg-[#3B2516] text-[#D6BD99] border-[#D6BD99]/35">
                  {session?.user.role}
                </Badge>
                <Badge tone="neutral" className="bg-white/10 text-[#FBF9F5] border-white/20">
                  {t.home.locationSources[locationSource]}
                </Badge>
                {isGuest ? (
                  <Badge tone="neutral" className="bg-white/10 text-[#FBF9F5] border-white/20">
                    {t.home.verificationGuestNotice}
                  </Badge>
                ) : (
                  <>
                    {session?.user.emailOtpVerified && (
                      <Badge tone="success">{t.home.verificationEmailVerified}</Badge>
                    )}
                    {session && !session.user.affiliationVerified && (
                      <Badge tone="warning">{t.home.verificationAffiliationPending}</Badge>
                    )}
                  </>
                )}
              </div>
              <h1 className="text-xl sm:text-2xl font-bold">
                {t.home.greetingPrefix} {session?.user.fullName}
              </h1>
            </div>

            <div className="flex flex-wrap gap-2">
              <Button
                variant="outline"
                size="sm"
                className="bg-white/10 text-white border-white/25 hover:bg-white/20"
                leftIcon={<LocateFixed className="h-4 w-4 text-[#D6BD99]" aria-hidden="true" />}
                onClick={requestGpsLocation}
              >
                {t.home.requestGps}
              </Button>
              <Button
                variant="gold"
                size="sm"
                leftIcon={<QrCode className="h-4 w-4" aria-hidden="true" />}
                onClick={() => void navigate('/scan')}
              >
                {scannedLocation ? t.home.rescanQr : t.home.scanNow}
              </Button>
            </div>
          </div>

          <div className="rounded-2xl bg-white/10 border border-white/15 p-4 space-y-2.5">
            {scannedLocation ? (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#CC783E] text-white">
                    <MapPin className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div className="space-y-0.5">
                    <p className="text-[11px] uppercase tracking-wider text-[#D6BD99] font-semibold">
                      {t.home.currentLocationTitle}
                    </p>
                    <p className="text-sm sm:text-base font-bold text-white">
                      {currentBuilding ? pickText(currentBuilding.name) : scannedLocation.buildingId}
                    </p>
                    <p className="text-xs text-[#FBF9F5]/85">
                      {pickText(scannedLocation.label)} ·{' '}
                      {t.qr.categories[scannedLocation.category]} ·{' '}
                      {formatTimestamp(scannedLocation.scannedAt, language)}
                    </p>
                  </div>
                </div>
                <Badge tone="gold" className="self-start sm:self-center">
                  {scannedLocation.floorLevel === 'ground'
                    ? t.common.groundFloor
                    : scannedLocation.floorLevel === 'first'
                      ? t.common.firstFloor
                      : t.common.secondFloor}
                </Badge>
              </div>
            ) : (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-0.5">
                  <p className="text-sm font-bold text-white">{t.home.noLocationTitle}</p>
                  <p className="text-xs text-[#FBF9F5]/80">{t.home.noLocationBody}</p>
                </div>
                <Button variant="secondary" size="sm" onClick={() => void navigate('/scan')}>
                  {t.home.scanNow}
                </Button>
              </div>
            )}

            {gpsPosition && (
              <div className="rounded-xl bg-[#26170D]/60 border border-[#D6BD99]/25 px-3 py-2 text-xs text-[#FBF9F5]/90 space-y-0.5">
                <p className="font-semibold">
                  GPS: {gpsPosition.latitude.toFixed(5)}, {gpsPosition.longitude.toFixed(5)} (±
                  {gpsPosition.accuracyMeters ?? '?'}m)
                </p>
                <p className="text-[11px] text-[#D6BD99]">{t.home.gpsIndoorDisclaimer}</p>
              </div>
            )}

            {(gpsStatus === 'denied' || gpsStatus === 'unavailable' || gpsStatus === 'unsupported') && (
              <p className="text-xs text-[#F9EBE9]">{t.home.gpsUnavailable}</p>
            )}
          </div>

          <form onSubmit={handleQuickSearch} className="flex flex-col sm:flex-row gap-2">
            <div className="flex-1">
              <Input
                value={quickQuery}
                onChange={(e) => setQuickQuery(e.target.value)}
                placeholder={t.home.searchPlaceholder}
                aria-label={t.home.searchPrompt}
                leftAdornment={<Search className="h-4 w-4 text-[#CC783E]" aria-hidden="true" />}
              />
            </div>
            <Button type="submit" variant="banner" size="md" className="shrink-0">
              {t.common.search}
            </Button>
          </form>
        </section>

        <section className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <button
            type="button"
            onClick={() => void navigate('/scan')}
            className="rounded-2xl border border-[#E7DFD3] bg-white p-3.5 text-start hover:bg-[#FAF7F2] transition-colors badya-card-shadow cursor-pointer"
          >
            <QrCode className="h-5 w-5 text-[#CC783E] mb-2" aria-hidden="true" />
            <p className="text-xs sm:text-sm font-bold text-[#1E1915]">{t.nav.scanQr}</p>
          </button>
          <button
            type="button"
            onClick={() => void navigate('/search')}
            className="rounded-2xl border border-[#E7DFD3] bg-white p-3.5 text-start hover:bg-[#FAF7F2] transition-colors badya-card-shadow cursor-pointer"
          >
            <Search className="h-5 w-5 text-[#3B2516] mb-2" aria-hidden="true" />
            <p className="text-xs sm:text-sm font-bold text-[#1E1915]">{t.nav.search}</p>
          </button>
          <button
            type="button"
            onClick={() => void navigate('/route-config')}
            className="rounded-2xl border border-[#E7DFD3] bg-white p-3.5 text-start hover:bg-[#FAF7F2] transition-colors badya-card-shadow cursor-pointer"
          >
            <Compass className="h-5 w-5 text-[#B84A42] mb-2" aria-hidden="true" />
            <p className="text-xs sm:text-sm font-bold text-[#1E1915]">{t.home.configureRoute}</p>
          </button>
          <button
            type="button"
            onClick={() => void navigate(isAdmin ? '/admin' : '/settings')}
            className="rounded-2xl border border-[#E7DFD3] bg-white p-3.5 text-start hover:bg-[#FAF7F2] transition-colors badya-card-shadow cursor-pointer"
          >
            {isAdmin ? (
              <ShieldCheck className="h-5 w-5 text-[#B84A42] mb-2" aria-hidden="true" />
            ) : (
              <Settings className="h-5 w-5 text-[#9B7847] mb-2" aria-hidden="true" />
            )}
            <p className="text-xs sm:text-sm font-bold text-[#1E1915]">
              {isAdmin ? t.home.openAdmin : t.home.openSettings}
            </p>
          </button>
        </section>

        <section className="space-y-3">
          <div className="space-y-0.5">
            <h2 className="text-lg font-bold text-[#1E1915]">{t.home.campusBuildingsTitle}</h2>
            <p className="text-xs sm:text-sm text-[#5D5247]">{t.home.campusBuildingsSubtitle}</p>
          </div>

          {loadingBuildings ? (
            <StateView
              variant="loading"
              title={pickText({ en: 'Loading campus buildings...', ar: 'جاري تحميل مباني الحرم...' })}
            />
          ) : buildingsError ? (
            <StateView
              variant="error"
              title={pickText({ en: 'Backend Connection Error', ar: 'تعذر الاتصال بالخادم' })}
              description={buildingsError}
            />
          ) : null}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {buildings.map((building) => {
              const isFacility =
                building.id === 'master-cafeteria' ||
                building.id === 'bayt' ||
                building.id === 'gym';
              const isCdsBuilding = building.id === 'computing-data-science';

              return (
              <Card
                key={building.id}
                accent={building.accentTone}
                padding="md"
                className="flex flex-col justify-between gap-3 hover:border-[#CC783E]/60 transition-colors"
              >
                <div className="space-y-2">
                  <div className="flex items-start gap-2">
                    <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#FAF7F2] border border-[#E7DFD3] text-xs font-bold text-[#3B2516]">
                      {building.code}
                    </span>
                    <h3 className="text-sm font-bold text-[#1E1915] leading-snug">
                      {pickText(building.name)}
                    </h3>
                  </div>

                  <p className="text-xs text-[#5D5247] leading-relaxed">
                    {pickText(building.description)}
                  </p>

                  {building.photoUrl && (
                    <img
                      src={building.photoUrl}
                      alt={pickText(building.name)}
                      className="h-28 w-full rounded-xl object-cover border border-[#E7DFD3]"
                    />
                  )}

                  <div className="flex flex-wrap gap-1.5">
                    {building.isStartingPoint && (
                      <Badge tone="brand">{t.home.startingPointBadge}</Badge>
                    )}
                    <Badge tone="neutral">
                      {isFacility ? t.home.facilityBadge : t.home.academicBadge}
                    </Badge>
                    {building.status !== 'operational' && (
                      <Badge tone={building.status === 'restricted' ? 'danger' : 'warning'}>
                        {building.status}
                      </Badge>
                    )}
                    {!isFacility && (
                      <Badge tone="gold">
                        <Layers className="h-3 w-3" aria-hidden="true" />
                        {t.home.floorsBadge}
                      </Badge>
                    )}
                    {isCdsBuilding ? (
                      <Badge tone="warning">{t.home.cdsProvisionalBadge}</Badge>
                    ) : (
                      <Badge tone="neutral">{t.home.coordinatesPendingBadge}</Badge>
                    )}
                  </div>
                </div>

                <Button
                  variant="secondary"
                  size="sm"
                  fullWidth
                  rightIcon={<ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden="true" />}
                  onClick={() =>
                    void navigate(`/route-config?destination=poi-building-${building.id}`)
                  }
                >
                  {t.home.configureRoute}
                </Button>
              </Card>
              );
            })}
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="text-base sm:text-lg font-bold text-[#1E1915] flex items-center gap-2">
            <Clock className="h-4 w-4 text-[#9B7847]" aria-hidden="true" />
            {t.home.recentTitle}
          </h2>

          {recentDestinations.length === 0 ? (
            <StateView
              variant="empty"
              icon={<Building2 className="h-5 w-5" aria-hidden="true" />}
              title={t.home.recentTitle}
              description={t.home.recentEmpty}
            />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {recentDestinations.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => void navigate(`/route-config?destination=${item.id}`)}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-[#E7DFD3] bg-white px-4 py-3 text-start hover:bg-[#FAF7F2] transition-colors cursor-pointer"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-[#1E1915] truncate">
                      {language === 'ar' ? item.labelAr : item.labelEn}
                    </p>
                    <p className="text-xs text-[#6D6258]">
                      {formatTimestamp(item.selectedAt, language)}
                    </p>
                  </div>
                  <ArrowRight className="h-4 w-4 text-[#CC783E] shrink-0 rtl:rotate-180" aria-hidden="true" />
                </button>
              ))}
            </div>
          )}
        </section>
      </div>
    </AppMobileShell>
  );
}
