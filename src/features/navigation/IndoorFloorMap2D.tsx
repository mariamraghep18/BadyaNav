import { useState } from 'react';
import { Layers, MapPin, Navigation, ZoomIn, ZoomOut } from 'lucide-react';
import { Badge } from '@/components/ui';
import { useI18n } from '@/hooks';
import { campusService, routingService } from '@/services';
import type { FloorLevelCode, RouteDto } from '@/types';
import { cn } from '@/utils/cn';

interface IndoorFloorMap2DProps {
  originBuildingId: string;
  destinationBuildingId: string;
  activeRoute: RouteDto | null;
  usePrototypeGraph: boolean;
}

const FLOOR_TABS: Array<{
  code: FloorLevelCode;
  labelKey: 'groundFloor' | 'firstFloor' | 'secondFloor';
}> = [
  { code: 'ground', labelKey: 'groundFloor' },
  { code: 'first', labelKey: 'firstFloor' },
  { code: 'second', labelKey: 'secondFloor' },
];

export function IndoorFloorMap2D({
  originBuildingId,
  destinationBuildingId,
  activeRoute,
  usePrototypeGraph,
}: IndoorFloorMap2DProps) {
  const { t, pickText } = useI18n();
  const [selectedFloor, setSelectedFloor] = useState<FloorLevelCode>('ground');
  const [focusedBuildingId, setFocusedBuildingId] = useState<string>(destinationBuildingId);
  const [zoom, setZoom] = useState<number>(1);

  const buildings = campusService.getBuildings();
  const activeBuilding =
    buildings.find((b) => b.id === focusedBuildingId) ??
    buildings.find((b) => b.id === destinationBuildingId) ??
    buildings[0];
  const activeFloor = activeBuilding?.floors.find((f) => f.levelCode === selectedFloor);
  const prototypeGraph = routingService.getPrototypeGraph();

  const routePolylinePoints =
    usePrototypeGraph && activeRoute && activeRoute.steps.length > 0
      ? [activeRoute.steps[0]!.fromPoint, ...activeRoute.steps.map((s) => s.toPoint)]
          .filter((pt) => {
            const hasCoords = pt.schematicX !== null && pt.schematicY !== null;
            if (!hasCoords) return false;
            if (activeFloor?.floorPlanImageUrl && pt.floorId !== activeFloor.id) {
              return false;
            }
            return true;
          })
          .map((pt) => `${pt.schematicX},${pt.schematicY}`)
          .join(' ')
      : '';

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex items-center gap-1 rounded-xl bg-[#FAF7F2] p-1 border border-[#E7DFD3]">
          <Layers className="h-3.5 w-3.5 text-[#5D5247] ms-2 me-1" aria-hidden="true" />
          {FLOOR_TABS.map((tab) => (
            <button
              key={tab.code}
              type="button"
              onClick={() => setSelectedFloor(tab.code)}
              className={cn(
                'px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer',
                selectedFloor === tab.code
                  ? 'bg-[#3B2516] text-white'
                  : 'text-[#5D5247] hover:text-[#1E1915]',
              )}
            >
              {t.common[tab.labelKey]}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <select
            value={activeBuilding?.id ?? ''}
            onChange={(e) => setFocusedBuildingId(e.target.value)}
            aria-label="Inspect building floor schematic"
            className="min-h-9 rounded-xl border border-[#D3C7B4] bg-white px-2.5 text-xs font-semibold text-[#1E1915]"
          >
            {buildings.map((b) => (
              <option key={b.id} value={b.id}>
                {b.code} · {pickText(b.shortName)}
              </option>
            ))}
          </select>

          <button
            type="button"
            aria-label="Zoom out indoor floor map"
            onClick={() => setZoom((z) => Math.max(0.85, Number((z - 0.15).toFixed(2))))}
            className="h-9 w-9 inline-flex items-center justify-center rounded-xl border border-[#D3C7B4] bg-white text-[#3B2516] hover:bg-[#FAF7F2] cursor-pointer"
          >
            <ZoomOut className="h-4 w-4" />
          </button>
          <button
            type="button"
            aria-label="Zoom in indoor floor map"
            onClick={() => setZoom((z) => Math.min(1.45, Number((z + 0.15).toFixed(2))))}
            className="h-9 w-9 inline-flex items-center justify-center rounded-xl border border-[#D3C7B4] bg-white text-[#3B2516] hover:bg-[#FAF7F2] cursor-pointer"
          >
            <ZoomIn className="h-4 w-4" />
          </button>
        </div>
      </div>

      {activeFloor?.floorPlanImageUrl ? (
        <div className="rounded-2xl border border-[#D3C7B4] bg-white p-3 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-[#1E1915]">
              {activeBuilding ? pickText(activeBuilding.name) : ''} — {pickText(activeFloor.name)}
            </span>
            <Badge tone="gold">{activeFloor.floorPlanStatus}</Badge>
          </div>
          <div className="relative w-full">
            <img
              src={activeFloor.floorPlanImageUrl}
              alt={`${activeBuilding ? pickText(activeBuilding.name) : ''} - ${pickText(activeFloor.name)}`}
              className="w-full max-h-[340px] object-contain rounded-xl border border-[#E7DFD3]"
            />
            {routePolylinePoints && (
              <svg
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
                className="absolute inset-0 h-full w-full pointer-events-none"
                aria-hidden="true"
              >
                <polyline
                  points={routePolylinePoints}
                  fill="none"
                  stroke="#CC783E"
                  strokeWidth="1.8"
                  strokeDasharray="2.5 1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            )}
          </div>
        </div>
      ) : (
        <div className="relative overflow-auto rounded-2xl border border-[#D3C7B4] bg-[#FCFBF8] min-h-[340px] sm:min-h-[380px]">
          <div
            className="relative w-full min-h-[340px] sm:min-h-[380px] origin-center transition-transform duration-200"
            style={{ transform: `scale(${zoom})` }}
          >
            <svg
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              className="absolute inset-0 h-full w-full pointer-events-none"
              aria-hidden="true"
            >
              <defs>
                <pattern id="badya-grid" width="10" height="10" patternUnits="userSpaceOnUse">
                  <path
                    d="M 10 0 L 0 0 0 10"
                    fill="none"
                    stroke="#E7DFD3"
                    strokeWidth="0.3"
                  />
                </pattern>
              </defs>
              <rect width="100" height="100" fill="url(#badya-grid)" />

              {/* Prototype graph edges when synthetic mode is enabled */}
              {usePrototypeGraph &&
                prototypeGraph.segments.map((seg) => {
                  const fromPt = prototypeGraph.points.find((p) => p.id === seg.fromPointId);
                  const toPt = prototypeGraph.points.find((p) => p.id === seg.toPointId);
                  if (
                    !fromPt ||
                    !toPt ||
                    fromPt.schematicX === null ||
                    fromPt.schematicY === null ||
                    toPt.schematicX === null ||
                    toPt.schematicY === null
                  ) {
                    return null;
                  }
                  return (
                    <line
                      key={seg.id}
                      x1={fromPt.schematicX}
                      y1={fromPt.schematicY}
                      x2={toPt.schematicX}
                      y2={toPt.schematicY}
                      stroke={seg.isAvailable ? '#D6BD99' : '#D9827B'}
                      strokeWidth="0.7"
                      strokeDasharray={seg.isAvailable ? undefined : '1.5 1.5'}
                    />
                  );
                })}

              {routePolylinePoints && (
                <polyline
                  fill="none"
                  stroke="#CC783E"
                  strokeWidth="1.8"
                  strokeDasharray="2.5 1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  points={routePolylinePoints}
                />
              )}
            </svg>

            {buildings.map((building) => {
              const isOrigin = building.id === originBuildingId;
              const isDestination = building.id === destinationBuildingId;
              const floorData = building.floors.find((f) => f.levelCode === selectedFloor);

              return (
                <button
                  key={building.id}
                  type="button"
                  onClick={() => setFocusedBuildingId(building.id)}
                  style={{
                    left: `${building.schematicPosition.xPercent}%`,
                    top: `${building.schematicPosition.yPercent}%`,
                  }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 z-10 w-[100px] sm:w-34 cursor-pointer"
                >
                  <div
                    className={cn(
                      'rounded-xl border px-1.5 py-1.5 sm:p-2 text-center shadow-xs transition-all bg-white',
                      isDestination
                        ? 'border-[#B84A42] ring-2 ring-[#B84A42]/30 bg-[#FFF9F8]'
                        : isOrigin
                          ? 'border-[#3B2516] ring-2 ring-[#CC783E]/35'
                          : focusedBuildingId === building.id
                            ? 'border-[#9B7847]'
                            : 'border-[#D3C7B4]',
                    )}
                  >
                    <div className="flex items-center justify-center gap-1 mb-0.5">
                      <span className="text-[10px] font-bold tracking-wider text-[#9B7847]">
                        {building.code}
                      </span>
                      {isOrigin && (
                        <Navigation className="h-3 w-3 text-[#3B2516]" aria-label="Origin" />
                      )}
                      {isDestination && (
                        <MapPin className="h-3 w-3 text-[#B84A42]" aria-label="Destination" />
                      )}
                    </div>
                    <p className="text-[11px] font-semibold text-[#1E1915] leading-tight line-clamp-2">
                      {pickText(building.shortName)}
                    </p>
                    {floorData && !floorData.isAccessible && (
                      <Badge tone="warning" className="mt-1 text-[9px] px-1.5 py-0">
                        Restricted
                      </Badge>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      <p className="text-xs text-[#6D6258] bg-[#FAF7F2] rounded-xl px-3 py-2 border border-[#E7DFD3]">
        {t.navigation.schematicDisclaimer}
      </p>
    </div>
  );
}
