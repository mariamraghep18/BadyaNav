import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, MapPin, Search } from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Badge,
  Button,
  Card,
  Input,
  MockPhaseBanner,
  StateView,
} from '@/components/ui';
import { POI_CATEGORIES } from '@/config/constants';
import { appEnv } from '@/config/env';
import { useI18n } from '@/hooks';
import { AppMobileShell } from '@/layouts/AppMobileShell';
import { campusService, springBootService } from '@/services';
import type { PoiCategory, PointOfInterest } from '@/types';
import { cn } from '@/utils/cn';

export function SearchPage() {
  const { t, language, pickText } = useI18n();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [query, setQuery] = useState(searchParams.get('q') ?? '');
  const [selectedCategory, setSelectedCategory] = useState<PoiCategory | 'all'>('all');
  const [apiResults, setApiResults] = useState<PointOfInterest[]>([]);
  const [loading, setLoading] = useState(appEnv.isBackendConfigured);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!appEnv.isBackendConfigured) return;
    let active = true;
    void Promise.resolve().then(() => {
      if (!active) return;
      setLoading(true);
      return springBootService
        .search(query)
        .then((items) => {
          if (!active) return;
          setApiResults(
            selectedCategory === 'all'
              ? items
              : items.filter((poi) => poi.category === selectedCategory),
          );
          setError('');
        })
        .catch((err: unknown) => {
          if (!active) return;
          setError(
            err instanceof Error
              ? err.message
              : pickText({
                en: 'Failed to load campus destinations from the backend.',
                ar: 'تعذر تحميل الوجهات من خادم الجامعة.',
              }),
          );
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    });
    return () => {
      active = false;
    };
  }, [query, selectedCategory, pickText]);

  const localResults = useMemo(
    () =>
      appEnv.isBackendConfigured ? [] : campusService.searchPois(query, selectedCategory),
    [query, selectedCategory],
  );
  const results = appEnv.isBackendConfigured ? apiResults : localResults;

  return (
    <AppMobileShell>
      <div className="space-y-5">
        <div className="space-y-1">
          <h1 className="text-xl sm:text-2xl font-bold text-[#1E1915]">{t.search.title}</h1>
          <p className="text-xs sm:text-sm text-[#5D5247]">{t.search.subtitle}</p>
        </div>

        <MockPhaseBanner
          tone="gold"
          title={t.search.pendingRoomBannerTitle}
          body={t.search.pendingRoomBannerBody}
        />

        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t.search.inputPlaceholder}
          aria-label={t.search.inputPlaceholder}
          leftAdornment={<Search className="h-4 w-4 text-[#CC783E]" aria-hidden="true" />}
          rightAdornment={
            query ? (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="text-xs font-semibold text-[#5D5247] hover:text-[#1E1915] px-2 cursor-pointer"
              >
                {t.common.clear}
              </button>
            ) : undefined
          }
        />

        {/* Scrollable category chips covering all 12 official facility types */}
        <div
          role="tablist"
          aria-label="Destination categories"
          className="flex items-center gap-2 overflow-x-auto pb-1.5"
        >
          <button
            type="button"
            role="tab"
            aria-selected={selectedCategory === 'all'}
            onClick={() => setSelectedCategory('all')}
            className={cn(
              'shrink-0 rounded-full px-3.5 py-2 text-xs font-semibold border transition-colors cursor-pointer min-h-9',
              selectedCategory === 'all'
                ? 'bg-[#3B2516] text-white border-[#3B2516]'
                : 'bg-white text-[#5D5247] border-[#D3C7B4] hover:bg-[#F4EFE6]',
            )}
          >
            {t.search.allCategories}
          </button>
          {POI_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              role="tab"
              aria-selected={selectedCategory === cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={cn(
                'shrink-0 rounded-full px-3.5 py-2 text-xs font-semibold border transition-colors cursor-pointer min-h-9',
                selectedCategory === cat.id
                  ? 'bg-[#3B2516] text-white border-[#3B2516]'
                  : 'bg-white text-[#5D5247] border-[#D3C7B4] hover:bg-[#F4EFE6]',
              )}
            >
              {language === 'ar' ? cat.labelAr : cat.labelEn}
            </button>
          ))}
        </div>

        {error ? (
          <StateView
            variant="error"
            title={pickText({ en: 'Backend Connection Error', ar: 'تعذر الاتصال بالخادم' })}
            description={error}
          />
        ) : loading ? (
          <StateView
            variant="loading"
            title={pickText({ en: 'Loading campus destinations...', ar: 'جاري تحميل الوجهات...' })}
          />
        ) : results.length === 0 ? (
          <StateView
            variant="empty"
            title={t.search.emptyTitle}
            description={t.search.emptyBody}
            actionLabel={t.common.clear}
            onAction={() => {
              setQuery('');
              setSelectedCategory('all');
            }}
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {results.map((poi) => {
              const building = campusService.getBuildingById(poi.buildingId);
              const categoryMeta = POI_CATEGORIES.find((c) => c.id === poi.category);

              return (
                <Card key={poi.id} padding="md" className="flex flex-col justify-between gap-3">
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-start gap-2.5 min-w-0">
                        <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#F4EFE6] text-[#CC783E]">
                          <MapPin className="h-4 w-4" aria-hidden="true" />
                        </div>
                        <div className="min-w-0">
                          <h2 className="text-sm font-bold text-[#1E1915]">
                            {pickText(poi.name)}
                          </h2>
                          <p className="text-xs text-[#6D6258]">
                            {building ? pickText(building.name) : poi.buildingId}
                          </p>
                        </div>
                      </div>
                    </div>

                    {poi.description && (
                      <p className="text-xs text-[#5D5247] leading-relaxed">
                        {pickText(poi.description)}
                      </p>
                    )}

                    <div className="flex flex-wrap gap-1.5">
                      {categoryMeta && (
                        <Badge tone="neutral">
                          {language === 'ar' ? categoryMeta.labelAr : categoryMeta.labelEn}
                        </Badge>
                      )}
                      {poi.isVerifiedRoomData ? (
                        <Badge tone="success">{t.search.verifiedLabel}</Badge>
                      ) : (
                        <Badge tone="warning">{t.search.pendingDataLabel}</Badge>
                      )}
                    </div>
                  </div>

                  <Button
                    variant="primary"
                    size="sm"
                    fullWidth
                    disabled={poi.availability === 'unavailable'}
                    rightIcon={<ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden="true" />}
                    onClick={() => void navigate(`/route-config?destination=${poi.id}`)}
                  >
                    {t.search.selectDestination}
                  </Button>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </AppMobileShell>
  );
}
