import { useState, type FormEvent } from 'react';
import QRCode from 'qrcode';
import { Download, Plus, QrCode } from 'lucide-react';
import { Badge, Button, Card, Input, Modal } from '@/components/ui';
import { QrSignageTemplate } from '@/features/qr/QrSignageTemplate';
import { useI18n } from '@/hooks';
import type { Building, FloorLevelCode, QrCheckpoint, QrCheckpointCategory } from '@/types';

interface QrModuleProps {
  buildings: Building[];
  checkpoints: QrCheckpoint[];
  validNodeIds?: string[];
  onAddCheckpoint: (cp: QrCheckpoint) => void | Promise<void>;
  onToggleStatus: (checkpointId: string) => void | Promise<void>;
}

const CATEGORIES: QrCheckpointCategory[] = [
  'main-entrance',
  'side-entrance',
  'back-entrance',
  'elevator',
  'stairs',
  'main-corridor',
];

export function QrModule({
  buildings,
  checkpoints,
  validNodeIds,
  onAddCheckpoint,
  onToggleStatus,
}: QrModuleProps) {
  const { pickText, t } = useI18n();
  const [labelEn, setLabelEn] = useState('');
  const [token, setToken] = useState('');
  const [buildingId, setBuildingId] = useState(buildings[0]?.id ?? 'computing-data-science');
  const [floorLevel, setFloorLevel] = useState<FloorLevelCode>('ground');
  const [category, setCategory] = useState<QrCheckpointCategory>('main-entrance');
  const [nodeId, setNodeId] = useState(validNodeIds?.[0] ?? 'CDS-F0-LOBBY');

  const [previewQr, setPreviewQr] = useState<{ cp: QrCheckpoint; dataUrl: string } | null>(
    null,
  );

  const handleAdd = (e: FormEvent) => {
    e.preventDefault();
    if (!labelEn.trim() || !token.trim()) return;
    void onAddCheckpoint({
      id: `qr-mock-${Date.now().toString(36)}`,
      qrToken: token.trim().toUpperCase(),
      buildingId,
      floorLevel,
      category,
      label: { en: labelEn.trim(), ar: labelEn.trim() },
      isActive: true,
      expiresAt: null,
      isMockSample: true,
      linkedMapPointId: nodeId.trim() || null,
    });
    setLabelEn('');
    setToken('');
  };

  const handleGenerateQrImage = async (cp: QrCheckpoint) => {
    const dataUrl = await QRCode.toDataURL(cp.qrToken, {
      width: 280,
      margin: 2,
      color: { dark: '#000000', light: '#FFFFFF' },
    });
    setPreviewQr({ cp, dataUrl });
  };

  return (
    <div className="space-y-4">
      <Card accent="brown" padding="md" className="space-y-3">
        <h2 className="text-sm font-bold text-[#1E1915] flex items-center gap-2">
          <Plus className="h-4 w-4 text-[#CC783E]" aria-hidden="true" />
          {pickText({
            en: 'Register QR Checkpoint (Non-Sensitive Token Only)',
            ar: 'تسجيل نقطة QR جديدة (رمز غير حساس فقط)',
          })}
        </h2>
        <form onSubmit={handleAdd} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
          <Input
            placeholder={pickText({ en: 'Checkpoint Label', ar: 'اسم نقطة التحقق' })}
            value={labelEn}
            onChange={(e) => setLabelEn(e.target.value)}
            required
          />
          <Input
            placeholder="BADYNAV_CP_..."
            value={token}
            onChange={(e) => setToken(e.target.value)}
            required
          />
          <select
            value={buildingId}
            onChange={(e) => setBuildingId(e.target.value)}
            aria-label="Checkpoint building"
            className="min-h-11 rounded-xl border border-[#D3C7B4] bg-white px-3 text-sm"
          >
            {buildings.map((b) => (
              <option key={b.id} value={b.id}>
                {pickText(b.shortName)}
              </option>
            ))}
          </select>
          <select
            value={floorLevel}
            onChange={(e) => setFloorLevel(e.target.value as FloorLevelCode)}
            aria-label="Checkpoint floor"
            className="min-h-11 rounded-xl border border-[#D3C7B4] bg-white px-2 text-xs"
          >
            <option value="ground">{t.common.groundFloor}</option>
            <option value="first">{t.common.firstFloor}</option>
            <option value="second">{t.common.secondFloor}</option>
          </select>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as QrCheckpointCategory)}
            aria-label="Checkpoint category"
            className="min-h-11 rounded-xl border border-[#D3C7B4] bg-white px-2 text-xs"
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {t.qr.categories[c]}
              </option>
            ))}
          </select>
          <div className="flex gap-2 lg:col-span-2">
            {validNodeIds && validNodeIds.length > 0 ? (
              <select
                value={nodeId}
                onChange={(e) => setNodeId(e.target.value)}
                aria-label="Linked campus graph node"
                className="min-h-11 flex-1 rounded-xl border border-[#D3C7B4] bg-white px-2 text-xs font-mono"
              >
                {validNodeIds.map((id) => (
                  <option key={id} value={id}>
                    {id}
                  </option>
                ))}
              </select>
            ) : (
              <Input
                placeholder={pickText({ en: 'Node ID', ar: 'معرّف العقدة' })}
                value={nodeId}
                onChange={(e) => setNodeId(e.target.value)}
              />
            )}
            <Button type="submit" variant="primary" className="shrink-0">
              {pickText({ en: 'Create', ar: 'إنشاء' })}
            </Button>
          </div>
        </form>
      </Card>

      <div className="space-y-2.5">
        {checkpoints.map((cp) => (
          <Card key={cp.id} padding="sm" className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-start gap-2.5 min-w-0">
              <QrCode className="h-4 w-4 text-[#3B2516] mt-1 shrink-0" aria-hidden="true" />
              <div className="min-w-0 space-y-1">
                <p className="text-sm font-bold text-[#1E1915]">{pickText(cp.label)}</p>
                <p className="text-xs font-mono text-[#6D6258] break-all">{cp.qrToken}</p>
                <div className="flex flex-wrap gap-1.5">
                  <Badge tone="neutral">{t.qr.categories[cp.category]}</Badge>
                  <Badge tone={cp.isActive ? 'success' : 'danger'}>
                    {cp.isActive
                      ? pickText({ en: 'active', ar: 'مفعّل' })
                      : pickText({ en: 'inactive', ar: 'معطّل' })}
                  </Badge>
                  {cp.expiresAt && (
                    <Badge tone="warning">
                      {pickText({ en: 'expires:', ar: 'ينتهي:' })} {cp.expiresAt.slice(0, 10)}
                    </Badge>
                  )}
                </div>
              </div>
            </div>
            <div className="flex flex-wrap gap-1.5">
              <Button
                size="sm"
                variant="secondary"
                leftIcon={<Download className="h-3.5 w-3.5" aria-hidden="true" />}
                onClick={() => void handleGenerateQrImage(cp)}
              >
                {pickText({ en: 'Signage Preview', ar: 'معاينة اللافتة' })}
              </Button>
              <Button size="sm" variant="outline" onClick={() => void onToggleStatus(cp.id)}>
                {cp.isActive
                  ? pickText({ en: 'Deactivate', ar: 'تعطيل' })
                  : pickText({ en: 'Activate', ar: 'تفعيل' })}
              </Button>
            </div>
          </Card>
        ))}
      </div>

      <Modal
        open={Boolean(previewQr)}
        onClose={() => setPreviewQr(null)}
        title={previewQr ? pickText(previewQr.cp.label) : 'QR Checkpoint'}
      >
        {previewQr && (
          <div className="flex flex-col items-center gap-4 text-center">
            <QrSignageTemplate
              checkpoint={previewQr.cp}
              buildingName={pickText(
                buildings.find((b) => b.id === previewQr.cp.buildingId)?.name ?? {
                  en: previewQr.cp.buildingId,
                  ar: previewQr.cp.buildingId,
                },
              )}
              qrDataUrl={previewQr.dataUrl}
            />
            <a
              href={previewQr.dataUrl}
              download={`${previewQr.cp.qrToken}.png`}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#3B2516] text-white px-4 py-2.5 text-sm font-semibold hover:bg-[#52341F]"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              {pickText({ en: 'Download QR Matrix PNG', ar: 'تحميل مصفوفة QR بصيغة PNG' })}
            </a>
          </div>
        )}
      </Modal>
    </div>
  );
}
