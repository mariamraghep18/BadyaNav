import { useEffect, useMemo, useRef } from 'react';
import L from 'leaflet';
import { LocateFixed, MapPinned } from 'lucide-react';
import { Badge, Button, MockPhaseBanner } from '@/components/ui';
import { useAppSession, useI18n } from '@/hooks';
import { campusService } from '@/services';

// Regional default center used ONLY when neither GPS nor verified building coords exist;
// zero fabricated Badya building pins are placed on this map.
const REGIONAL_DEFAULT_CENTER: [number, number] = [30.0131, 31.0];

export function LeafletOutdoorMap() {
  const { t, pickText } = useI18n();
  const { gpsPosition, gpsStatus, requestGpsLocation } = useAppSession();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);

  const verifiedBuildings = useMemo(
    () =>
      campusService
        .getBuildings()
        .filter((b) => b.coordinates.latitude !== null && b.coordinates.longitude !== null),
    [],
  );

  // Initialize Leaflet map instance once on mount
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    let mapInstance: L.Map | null = null;
    try {
      mapInstance = L.map(el, {
        center: REGIONAL_DEFAULT_CENTER,
        zoom: 12,
        zoomControl: true,
      });

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors',
        maxZoom: 19,
      }).addTo(mapInstance);

      layerGroupRef.current = L.layerGroup().addTo(mapInstance);
      mapRef.current = mapInstance;
    } catch {
      // Headless / JSDOM environments without layout canvas gracefully skip Leaflet DOM setup
    }

    return () => {
      layerGroupRef.current = null;
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      } else if (mapInstance) {
        mapInstance.remove();
      }
    };
  }, []);

  // Update markers & map viewport whenever GPS or verified building coordinates change
  useEffect(() => {
    const mapInstance = mapRef.current;
    const layerGroup = layerGroupRef.current;
    if (!mapInstance || !layerGroup) return;

    layerGroup.clearLayers();

    const firstCoordBuilding = verifiedBuildings[0];
    if (gpsPosition) {
      mapInstance.setView([gpsPosition.latitude, gpsPosition.longitude], 16);
      L.circleMarker([gpsPosition.latitude, gpsPosition.longitude], {
        radius: 8,
        color: '#3B2516',
        weight: 2,
        fillColor: '#CC783E',
        fillOpacity: 0.9,
      })
        .bindPopup('Browser GPS Estimate (Outdoor Only)')
        .addTo(layerGroup);

      if (gpsPosition.accuracyMeters !== null) {
        L.circle([gpsPosition.latitude, gpsPosition.longitude], {
          radius: gpsPosition.accuracyMeters,
          color: '#CC783E',
          weight: 1,
          fillOpacity: 0.12,
        }).addTo(layerGroup);
      }
    } else if (
      firstCoordBuilding?.coordinates.latitude != null &&
      firstCoordBuilding?.coordinates.longitude != null
    ) {
      mapInstance.setView(
        [firstCoordBuilding.coordinates.latitude, firstCoordBuilding.coordinates.longitude],
        16,
      );
    }

    for (const b of verifiedBuildings) {
      if (b.coordinates.latitude !== null && b.coordinates.longitude !== null) {
        L.circleMarker([b.coordinates.latitude, b.coordinates.longitude], {
          radius: 9,
          color: '#2B1A10',
          weight: 2,
          fillColor: '#B84A42',
          fillOpacity: 0.85,
        })
          .bindPopup(`${b.code} — ${pickText(b.name)}`)
          .addTo(layerGroup);
      }
    }
  }, [gpsPosition, pickText, verifiedBuildings]);

  return (
    <div className="space-y-3">
      {verifiedBuildings.length === 0 && (
        <MockPhaseBanner
          tone="gold"
          title={t.navigation.leafletPendingTitle}
          body={t.navigation.leafletPendingBody}
        />
      )}

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Badge tone={gpsPosition ? 'success' : 'neutral'}>
            <MapPinned className="h-3 w-3" aria-hidden="true" />
            {gpsPosition
              ? `${gpsPosition.latitude.toFixed(5)}, ${gpsPosition.longitude.toFixed(5)} (±${gpsPosition.accuracyMeters ?? '?'}m)`
              : t.home.locationSources.manual}
          </Badge>
        </div>

        <Button
          size="sm"
          variant="outline"
          leftIcon={<LocateFixed className="h-3.5 w-3.5 text-[#CC783E]" aria-hidden="true" />}
          onClick={requestGpsLocation}
        >
          {gpsStatus === 'requesting' ? t.common.loading : t.home.requestGps}
        </Button>
      </div>

      <div
        ref={containerRef}
        aria-label="Outdoor OpenStreetMap Leaflet viewer"
        className="h-[290px] sm:h-[340px] w-full rounded-2xl border border-[#D3C7B4] bg-[#FAF7F2] overflow-hidden z-0"
      />

      <p className="text-xs text-[#6D6258]">{t.navigation.gpsLimitationNote}</p>
    </div>
  );
}
