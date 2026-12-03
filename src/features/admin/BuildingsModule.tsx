import { useState, type FormEvent } from 'react';
import { Building2, Pencil, Plus } from 'lucide-react';
import { Badge, Button, Card, Input, Modal } from '@/components/ui';
import { useI18n } from '@/hooks';
import type { Building } from '@/types';

interface BuildingsModuleProps {
  buildings: Building[];
  onUpdateStatus: (buildingId: string, status: Building['status']) => void;
  onEditBuilding: (
    buildingId: string,
    patch: {
      nameEn: string;
      nameAr: string;
      latitude: number | null;
      longitude: number | null;
      photoUrl: string | null;
      isActive: boolean;
    },
  ) => void;
  onAddBuilding: (building: Building) => void;
}

export function BuildingsModule({
  buildings,
  onUpdateStatus,
  onEditBuilding,
  onAddBuilding,
}: BuildingsModuleProps) {
  const { pickText, t } = useI18n();
  const [nameEn, setNameEn] = useState('');
  const [nameAr, setNameAr] = useState('');
  const [code, setCode] = useState('');

  const [editing, setEditing] = useState<Building | null>(null);
  const [editNameEn, setEditNameEn] = useState('');
  const [editNameAr, setEditNameAr] = useState('');
  const [editLat, setEditLat] = useState('');
  const [editLng, setEditLng] = useState('');
  const [editPhoto, setEditPhoto] = useState('');
  const [editActive, setEditActive] = useState(true);

  const openEditor = (b: Building) => {
    setEditing(b);
    setEditNameEn(b.name.en);
    setEditNameAr(b.name.ar);
    setEditLat(b.coordinates.latitude !== null ? String(b.coordinates.latitude) : '');
    setEditLng(b.coordinates.longitude !== null ? String(b.coordinates.longitude) : '');
    setEditPhoto(b.photoUrl ?? '');
    setEditActive(b.isActive);
  };

  const handleSaveEdit = (e: FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    const parsedLat = editLat.trim() === '' ? null : Number(editLat);
    const parsedLng = editLng.trim() === '' ? null : Number(editLng);
    onEditBuilding(editing.id, {
      nameEn: editNameEn.trim() || editing.name.en,
      nameAr: editNameAr.trim() || editing.name.ar,
      latitude: parsedLat !== null && Number.isFinite(parsedLat) ? parsedLat : null,
      longitude: parsedLng !== null && Number.isFinite(parsedLng) ? parsedLng : null,
      photoUrl: editPhoto.trim() || null,
      isActive: editActive,
    });
    setEditing(null);
  };

  const handleAdd = (e: FormEvent) => {
    e.preventDefault();
    if (!nameEn.trim() || !code.trim()) return;
    const slug = `${code.trim().toLowerCase()}-${Date.now().toString(36)}`;
    onAddBuilding({
      id: slug,
      code: code.trim().toUpperCase().slice(0, 6),
      name: { en: nameEn.trim(), ar: nameAr.trim() || nameEn.trim() },
      shortName: { en: nameEn.trim(), ar: nameAr.trim() || nameEn.trim() },
      description: {
        en: 'Mock building added via Admin Console (coordinates pending).',
        ar: 'مبنى تجريبي مضاف عبر لوحة الإدارة (الإحداثيات معلقة).',
      },
      isStartingPoint: false,
      isActive: true,
      status: 'operational',
      accentTone: 'gold',
      coordinates: { latitude: null, longitude: null, status: 'pending-survey' },
      photoUrl: null,
      photoStatus: 'pending-supply',
      entrances: [
        {
          id: `${slug}-main`,
          type: 'main-entrance',
          label: { en: 'Main Entrance', ar: 'المدخل الرئيسي' },
          coordinatesStatus: 'pending-survey',
        },
      ],
      schematicPosition: { xPercent: 50, yPercent: 50 },
      floors: [
        {
          id: `${slug}-ground`,
          buildingId: slug,
          levelCode: 'ground',
          orderIndex: 0,
          name: { en: 'Ground Floor', ar: 'الدور الأرضي' },
          floorPlanStatus: 'pending-supply',
          floorPlanImageUrl: null,
          isAccessible: true,
        },
        {
          id: `${slug}-first`,
          buildingId: slug,
          levelCode: 'first',
          orderIndex: 1,
          name: { en: 'First Floor', ar: 'الدور الأول' },
          floorPlanStatus: 'pending-supply',
          floorPlanImageUrl: null,
          isAccessible: true,
        },
        {
          id: `${slug}-second`,
          buildingId: slug,
          levelCode: 'second',
          orderIndex: 2,
          name: { en: 'Second Floor', ar: 'الدور الثاني' },
          floorPlanStatus: 'pending-supply',
          floorPlanImageUrl: null,
          isAccessible: true,
        },
      ],
    });
    setNameEn('');
    setNameAr('');
    setCode('');
  };

  return (
    <div className="space-y-4">
      <Card accent="brown" padding="md" className="space-y-3">
        <h2 className="text-sm font-bold text-[#1E1915] flex items-center gap-2">
          <Plus className="h-4 w-4 text-[#CC783E]" aria-hidden="true" />
          {pickText({
            en: 'Create Building Record (Prototype Store)',
            ar: 'إضافة سجل مبنى (بيئة تجريبية)',
          })}
        </h2>
        <form onSubmit={handleAdd} className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <Input
            placeholder={pickText({ en: 'Building Name (EN)', ar: 'اسم المبنى بالإنجليزية' })}
            value={nameEn}
            onChange={(e) => setNameEn(e.target.value)}
            required
          />
          <Input
            placeholder={pickText({ en: 'Building Name (AR)', ar: 'اسم المبنى بالعربية' })}
            value={nameAr}
            onChange={(e) => setNameAr(e.target.value)}
          />
          <div className="flex gap-2">
            <Input
              placeholder={pickText({ en: 'Code (e.g. SCI)', ar: 'الرمز (مثال SCI)' })}
              value={code}
              onChange={(e) => setCode(e.target.value)}
              required
            />
            <Button type="submit" variant="primary" className="shrink-0">
              {pickText({ en: 'Add', ar: 'إضافة' })}
            </Button>
          </div>
        </form>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {buildings.map((b) => (
          <Card key={b.id} padding="md" className="space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-start gap-2.5">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#FAF7F2] text-[#3B2516]">
                  <Building2 className="h-4 w-4" aria-hidden="true" />
                </div>
                <div className="space-y-0.5">
                  <h3 className="text-sm font-bold text-[#1E1915]">
                    {b.code} · {pickText(b.name)}
                  </h3>
                  <p className="text-xs text-[#6D6258]">
                    {b.floors.length} {pickText({ en: 'floors', ar: 'طوابق' })} ·{' '}
                    {b.coordinates.status} · {pickText({ en: 'photo:', ar: 'الصورة:' })}{' '}
                    {b.photoStatus}
                  </p>
                  {b.coordinates.latitude !== null && b.coordinates.longitude !== null && (
                    <p className="text-[11px] font-mono text-[#2C6E49]">
                      GPS: {b.coordinates.latitude}, {b.coordinates.longitude}
                    </p>
                  )}
                </div>
              </div>
              <Badge
                tone={
                  b.status === 'operational'
                    ? 'success'
                    : b.status === 'restricted'
                      ? 'danger'
                      : 'warning'
                }
              >
                {b.status}
              </Badge>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1.5">
                {(['operational', 'restricted', 'maintenance'] as const).map((st) => (
                  <Button
                    key={st}
                    size="sm"
                    variant={b.status === st ? 'primary' : 'outline'}
                    onClick={() => onUpdateStatus(b.id, st)}
                  >
                    {st}
                  </Button>
                ))}
              </div>
              <Button
                size="sm"
                variant="secondary"
                leftIcon={<Pencil className="h-3.5 w-3.5" aria-hidden="true" />}
                onClick={() => openEditor(b)}
              >
                {pickText({ en: 'Edit', ar: 'تعديل' })}
              </Button>
            </div>
          </Card>
        ))}
      </div>

      <Modal
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title={`${pickText({ en: 'Edit Building', ar: 'تعديل المبنى' })}: ${editing?.code ?? ''}`}
      >
        <form onSubmit={handleSaveEdit} className="space-y-3">
          <Input
            label={pickText({ en: 'English Name', ar: 'الاسم بالإنجليزية' })}
            value={editNameEn}
            onChange={(e) => setEditNameEn(e.target.value)}
            required
          />
          <Input
            label={pickText({ en: 'Arabic Name', ar: 'الاسم بالعربية' })}
            value={editNameAr}
            onChange={(e) => setEditNameAr(e.target.value)}
            required
          />
          <div className="grid grid-cols-2 gap-2.5">
            <Input
              label={pickText({ en: 'Latitude (Optional)', ar: 'خط العرض (اختياري)' })}
              placeholder="e.g. 30.0131"
              value={editLat}
              onChange={(e) => setEditLat(e.target.value)}
            />
            <Input
              label={pickText({ en: 'Longitude (Optional)', ar: 'خط الطول (اختياري)' })}
              placeholder="e.g. 31.0000"
              value={editLng}
              onChange={(e) => setEditLng(e.target.value)}
            />
          </div>
          <Input
            label={pickText({ en: 'Building Photo URL (Optional)', ar: 'رابط صورة المبنى (اختياري)' })}
            placeholder="https://... or /assets/..."
            value={editPhoto}
            onChange={(e) => setEditPhoto(e.target.value)}
          />
          <label className="flex items-center gap-2 text-xs font-semibold text-[#1E1915]">
            <input
              type="checkbox"
              checked={editActive}
              onChange={(e) => setEditActive(e.target.checked)}
              className="h-4 w-4 accent-[#3B2516]"
            />
            <span>
              {pickText({
                en: 'Building Active in Campus Directory',
                ar: 'المبنى نشط في دليل الحرم الجامعي',
              })}
            </span>
          </label>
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
