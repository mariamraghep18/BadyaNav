import type { ChangeEvent } from 'react';
import { ImagePlus, Layers, Trash2 } from 'lucide-react';
import { Badge, Button, Card } from '@/components/ui';
import { useI18n } from '@/hooks';
import type { Building, FloorSummary } from '@/types';

interface FloorsModuleProps {
  buildings: Building[];
  floors: FloorSummary[];
  onToggleAccessibility: (floorId: string) => void;
  onUpdateFloorPlan: (floorId: string, dataUrl: string | null) => void;
}

export function FloorsModule({
  buildings,
  floors,
  onToggleAccessibility,
  onUpdateFloorPlan,
}: FloorsModuleProps) {
  const { pickText } = useI18n();

  const handleFileChange = (floorId: string, e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onUpdateFloorPlan(floorId, reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
      {floors.map((floor) => {
        const building = buildings.find((b) => b.id === floor.buildingId);
        return (
          <Card key={floor.id} padding="md" className="space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-2.5 min-w-0">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#FAF7F2] text-[#9B7847]">
                  <Layers className="h-4 w-4" aria-hidden="true" />
                </div>
                <div className="min-w-0 space-y-1">
                  <p className="text-sm font-bold text-[#1E1915] truncate">
                    {building ? pickText(building.shortName) : floor.buildingId} —{' '}
                    {pickText(floor.name)}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    <Badge tone="neutral">{floor.floorPlanStatus}</Badge>
                    <Badge tone={floor.isAccessible ? 'success' : 'danger'}>
                      {floor.isAccessible
                        ? pickText({ en: 'accessible', ar: 'متاح الوصول' })
                        : pickText({ en: 'restricted', ar: 'مقيد' })}
                    </Badge>
                  </div>
                </div>
              </div>
              <Button size="sm" variant="outline" onClick={() => onToggleAccessibility(floor.id)}>
                {pickText({ en: 'Toggle Access', ar: 'تبديل الإتاحة' })}
              </Button>
            </div>

            {floor.floorPlanImageUrl && (
              <img
                src={floor.floorPlanImageUrl}
                alt={`Preview floor plan for ${floor.id}`}
                className="w-full max-h-36 object-contain rounded-xl border border-[#E7DFD3] bg-[#FAF7F2]"
              />
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-[#E7DFD3]">
              <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#3B2516] hover:text-[#CC783E] cursor-pointer">
                <ImagePlus className="h-4 w-4" aria-hidden="true" />
                <span>
                  {pickText({
                    en: 'Upload Floor Plan (SVG / PNG)',
                    ar: 'رفع مخطط الطابق (SVG / PNG)',
                  })}
                </span>
                <input
                  type="file"
                  accept="image/*,.svg"
                  onChange={(e) => handleFileChange(floor.id, e)}
                  className="hidden"
                />
              </label>

              {floor.floorPlanImageUrl && (
                <Button
                  size="sm"
                  variant="ghost"
                  leftIcon={<Trash2 className="h-3.5 w-3.5 text-[#B43C35]" />}
                  onClick={() => onUpdateFloorPlan(floor.id, null)}
                >
                  {pickText({ en: 'Clear Plan', ar: 'مسح المخطط' })}
                </Button>
              )}
            </div>
          </Card>
        );
      })}
    </div>
  );
}
