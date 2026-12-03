import { useState, type FormEvent } from 'react';
import { MapPin, Pencil, Plus, Trash2 } from 'lucide-react';
import { Badge, Button, Card, Input, Modal } from '@/components/ui';
import { POI_CATEGORIES } from '@/config/constants';
import { useI18n } from '@/hooks';
import type { Building, PoiCategory, PointOfInterest } from '@/types';

interface PoisModuleProps {
  buildings: Building[];
  pois: PointOfInterest[];
  onAddPoi: (poi: PointOfInterest) => void;
  onEditPoi: (
    poiId: string,
    patch: {
      nameEn: string;
      nameAr: string;
      buildingId: string;
      floorId: string | null;
      linkedMapPointId: string | null;
      photoUrl: string | null;
    },
  ) => void;
  onRemovePoi: (poiId: string) => void;
  onToggleAvailability: (poiId: string) => void;
}

export function PoisModule({
  buildings,
  pois,
  onAddPoi,
  onEditPoi,
  onRemovePoi,
  onToggleAvailability,
}: PoisModuleProps) {
  const { pickText, language, t } = useI18n();
  const [nameEn, setNameEn] = useState('');
  const [nameAr, setNameAr] = useState('');
  const [buildingId, setBuildingId] = useState(buildings[0]?.id ?? 'admission');
  const [category, setCategory] = useState<PoiCategory>('lecture-room');

  const [editing, setEditing] = useState<PointOfInterest | null>(null);
  const [editEn, setEditEn] = useState('');
  const [editAr, setEditAr] = useState('');
  const [editBuilding, setEditBuilding] = useState('');
  const [editFloor, setEditFloor] = useState('');
  const [editNode, setEditNode] = useState('');
  const [editPhoto, setEditPhoto] = useState('');

  const openEditor = (poi: PointOfInterest) => {
    setEditing(poi);
    setEditEn(poi.name.en);
    setEditAr(poi.name.ar);
    setEditBuilding(poi.buildingId);
    setEditFloor(poi.floorId ?? '');
    setEditNode(poi.linkedMapPointId ?? '');
    setEditPhoto(poi.photoUrl ?? '');
  };

  const handleSaveEdit = (e: FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    onEditPoi(editing.id, {
      nameEn: editEn.trim() || editing.name.en,
      nameAr: editAr.trim() || editing.name.ar,
      buildingId: editBuilding,
      floorId: editFloor.trim() || null,
      linkedMapPointId: editNode.trim() || null,
      photoUrl: editPhoto.trim() || null,
    });
    setEditing(null);
  };

  const handleAdd = (e: FormEvent) => {
    e.preventDefault();
    if (!nameEn.trim()) return;
    onAddPoi({
      id: `poi-custom-${Date.now().toString(36)}`,
      buildingId,
      floorId: `${buildingId}-ground`,
      category,
      name: { en: nameEn.trim(), ar: nameAr.trim() || nameEn.trim() },
      availability: 'pending-data',
      isVerifiedRoomData: false,
      keywords: [nameEn.trim().toLowerCase(), category],
    });
    setNameEn('');
    setNameAr('');
  };

  return (
    <div className="space-y-4">
      <Card accent="gold" padding="md" className="space-y-3">
        <h2 className="text-sm font-bold text-[#1E1915] flex items-center gap-2">
          <Plus className="h-4 w-4 text-[#CC783E]" aria-hidden="true" />
          {pickText({
            en: 'Add Point of Interest (Mock Store)',
            ar: 'إضافة نقطة اهتمام / مرفق (مخزن تجريبي)',
          })}
        </h2>
        <form onSubmit={handleAdd} className="grid grid-cols-1 sm:grid-cols-5 gap-2.5">
          <Input
            placeholder={pickText({ en: 'Label (EN)', ar: 'الاسم بالإنجليزية' })}
            value={nameEn}
            onChange={(e) => setNameEn(e.target.value)}
            required
          />
          <Input
            placeholder={pickText({ en: 'Label (AR)', ar: 'الاسم بالعربية' })}
            value={nameAr}
            onChange={(e) => setNameAr(e.target.value)}
          />
          <select
            value={buildingId}
            onChange={(e) => setBuildingId(e.target.value)}
            aria-label="Select building"
            className="min-h-11 rounded-xl border border-[#D3C7B4] bg-white px-3 text-sm"
          >
            {buildings.map((b) => (
              <option key={b.id} value={b.id}>
                {pickText(b.shortName)}
              </option>
            ))}
          </select>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as PoiCategory)}
            aria-label="Select POI category"
            className="min-h-11 rounded-xl border border-[#D3C7B4] bg-white px-3 text-sm"
          >
            {POI_CATEGORIES.map((c) => (
              <option key={c.id} value={c.id}>
                {language === 'ar' ? c.labelAr : c.labelEn}
              </option>
            ))}
          </select>
          <Button type="submit" variant="primary">
            {pickText({ en: 'Add POI', ar: 'إضافة مرفق' })}
          </Button>
        </form>
      </Card>

      <div className="space-y-2.5">
        {pois.map((poi) => (
          <Card key={poi.id} padding="sm" className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-start gap-2.5 min-w-0">
              <MapPin className="h-4 w-4 text-[#CC783E] mt-1 shrink-0" aria-hidden="true" />
              <div className="min-w-0 space-y-1">
                <p className="text-sm font-bold text-[#1E1915]">{pickText(poi.name)}</p>
                <div className="flex flex-wrap gap-1.5">
                  <Badge tone="neutral">{poi.category}</Badge>
                  <Badge
                    tone={
                      poi.availability === 'available'
                        ? 'success'
                        : poi.availability === 'unavailable'
                          ? 'danger'
                          : 'warning'
                    }
                  >
                    {poi.availability}
                  </Badge>
                </div>
              </div>
            </div>
            <div className="flex flex-wrap gap-1.5">
              <Button size="sm" variant="secondary" onClick={() => openEditor(poi)}>
                <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                {pickText({ en: 'Edit', ar: 'تعديل' })}
              </Button>
              <Button size="sm" variant="outline" onClick={() => onToggleAvailability(poi.id)}>
                {poi.availability === 'unavailable'
                  ? pickText({ en: 'Enable', ar: 'تفعيل' })
                  : pickText({ en: 'Disable', ar: 'تعطيل' })}
              </Button>
              <Button
                size="sm"
                variant="ghost"
                aria-label={pickText({ en: `Remove ${poi.name.en}`, ar: `حذف ${poi.name.ar}` })}
                onClick={() => onRemovePoi(poi.id)}
              >
                <Trash2 className="h-3.5 w-3.5 text-[#B43C35]" aria-hidden="true" />
              </Button>
            </div>
          </Card>
        ))}
      </div>

      <Modal
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title={pickText({ en: 'Edit Point of Interest', ar: 'تعديل نقطة الاهتمام' })}
      >
        <form onSubmit={handleSaveEdit} className="space-y-3">
          <Input
            label={pickText({ en: 'English Name', ar: 'الاسم بالإنجليزية' })}
            value={editEn}
            onChange={(e) => setEditEn(e.target.value)}
            required
          />
          <Input
            label={pickText({ en: 'Arabic Name', ar: 'الاسم بالعربية' })}
            value={editAr}
            onChange={(e) => setEditAr(e.target.value)}
            required
          />
          <select
            value={editBuilding}
            onChange={(e) => setEditBuilding(e.target.value)}
            aria-label="Assigned building"
            className="w-full min-h-11 rounded-xl border border-[#D3C7B4] bg-white px-3 text-sm"
          >
            {buildings.map((b) => (
              <option key={b.id} value={b.id}>
                {pickText(b.name)}
              </option>
            ))}
          </select>
          <Input
            label={pickText({ en: 'Floor ID (Optional)', ar: 'معرّف الطابق (اختياري)' })}
            placeholder="e.g. engineering-first"
            value={editFloor}
            onChange={(e) => setEditFloor(e.target.value)}
          />
          <Input
            label={pickText({ en: 'Graph Node Reference (Optional)', ar: 'مرجع عقدة الشبكة (اختياري)' })}
            placeholder="e.g. proto-pt-eng-first"
            value={editNode}
            onChange={(e) => setEditNode(e.target.value)}
          />
          <Input
            label={pickText({ en: 'Photo URL (Optional)', ar: 'رابط الصورة (اختياري)' })}
            placeholder="https://..."
            value={editPhoto}
            onChange={(e) => setEditPhoto(e.target.value)}
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setEditing(null)}>
              {t.common.cancel}
            </Button>
            <Button type="submit" variant="primary">
              {t.common.save}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
