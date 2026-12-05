import { Printer } from 'lucide-react';
import { Badge, Button } from '@/components/ui';
import { useI18n } from '@/hooks';
import type { QrCheckpoint } from '@/types';

interface QrSignageTemplateProps {
  checkpoint: QrCheckpoint;
  buildingName: string;
  qrDataUrl: string;
}

/**
 * Physical Badya University QR Signage Preview Template.
 * Clean printable white card with Badya Navy (#0F2942) accent frame and high-contrast
 * black QR code matrix for physical campus placement previewing.
 */
export function QrSignageTemplate({
  checkpoint,
  buildingName,
  qrDataUrl,
}: QrSignageTemplateProps) {
  const { pickText, language } = useI18n();

  const floorLabel =
    checkpoint.floorLevel === 'ground'
      ? pickText({ en: 'Ground Floor', ar: 'الدور الأرضي' })
      : checkpoint.floorLevel === 'first'
        ? pickText({ en: 'First Floor', ar: 'الدور الأول' })
        : pickText({ en: 'Second Floor', ar: 'الدور الثاني' });

  return (
    <div className="w-full max-w-sm mx-auto space-y-3">
      <div
        data-testid="qr-signage-plate"
        className="rounded-2xl border-2 border-[#0F2942] bg-white text-[#0F2942] overflow-hidden shadow-sm text-center"
      >
        {/* Navy University Header */}
        <div className="bg-[#0F2942] px-4 py-3 text-white flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <img
              src="/assets/badya-logo.png"
              alt="Badya University"
              className="h-7 w-7 rounded-md bg-white p-0.5 object-contain"
            />
            <div className="text-start">
              <p className="text-xs font-extrabold tracking-wider uppercase text-white">
                BADYNAV
              </p>
              <p className="text-[10px] text-white/80">
                {language === 'ar' ? 'نظام الملاحة لجامعة باديا' : 'Badya University Smart Navigation'}
              </p>
            </div>
          </div>
          <span className="rounded-md bg-white/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">
            {floorLabel}
          </span>
        </div>

        {/* High-Contrast Black-on-White QR Block */}
        <div className="px-5 py-4 space-y-3 bg-white">
          <div className="space-y-0.5">
            <p className="text-xs font-bold uppercase tracking-wide text-[#0F2942]/75">
              {buildingName}
            </p>
            <p className="text-sm font-extrabold text-[#0F2942]">{pickText(checkpoint.label)}</p>
          </div>

          <div className="mx-auto inline-flex items-center justify-center rounded-xl border-2 border-[#0F2942] bg-white p-3">
            <img
              src={qrDataUrl}
              alt={`High-contrast QR code for ${checkpoint.qrToken}`}
              className="h-44 w-44 object-contain"
            />
          </div>

          <div className="rounded-xl bg-[#0F2942] px-3 py-2 text-white">
            <p className="text-sm font-bold tracking-wide">
              {language === 'ar' ? 'امسح لتحديد موقعك' : 'Scan to Locate Yourself'}
            </p>
          </div>

          <div className="space-y-1 text-[11px] text-[#0F2942]/80">
            <p className="font-mono font-semibold break-all">REF: {checkpoint.qrToken}</p>
            {checkpoint.linkedMapPointId && (
              <p className="font-mono text-[10px] text-[#0F2942]/65">
                NODE: {checkpoint.linkedMapPointId}
              </p>
            )}
            <div className="pt-1 flex justify-center">
              <Badge tone={checkpoint.isMockSample ? 'warning' : 'success'}>
                {checkpoint.isMockSample
                  ? pickText({
                      en: 'Provisional Signage Template (Verify Before Print)',
                      ar: 'نموذج لافتة أولية (يتطلب التحقق قبل الطباعة)',
                    })
                  : pickText({ en: 'Verified Physical Placement', ar: 'موقع مادي معتمد' })}
              </Badge>
            </div>
          </div>
        </div>
      </div>

      <div className="flex justify-center">
        <Button
          type="button"
          size="sm"
          variant="outline"
          leftIcon={<Printer className="h-3.5 w-3.5" aria-hidden="true" />}
          onClick={() => window.print()}
        >
          {pickText({ en: 'Print Signage Template', ar: 'طباعة قالب اللافتة' })}
        </Button>
      </div>
    </div>
  );
}
