import badyaLogoImg from '@/assets/badya-logo.png';
import { cn } from '@/utils/cn';

interface BrandLogoProps {
  variant?: 'crest' | 'compact' | 'header';
  className?: string;
  showSubBrand?: boolean;
}

/**
 * Renders the verbatim supplied Badya University logo PNG without redrawing or distorting it.
 * Uses a deep university-brown backing so both the copper crest (#CC783E) and champagne-gold
 * wordmark (#D6BD99) remain legible with strong visual contrast.
 */
export function BrandLogo({
  variant = 'crest',
  className,
  showSubBrand = true,
}: BrandLogoProps) {
  if (variant === 'header') {
    return (
      <div className={cn('inline-flex items-center gap-2 shrink-0', className)}>
        <div className="shrink-0 rounded-xl bg-[#2B1A10] px-2.5 py-1.5 border border-[#9B7847]/35 shadow-sm">
          <img
            src={badyaLogoImg}
            alt="Badya University"
            width={1024}
            height={292}
            className="h-6 w-auto min-w-[84px] object-contain select-none"
            loading="eager"
          />
        </div>
        {showSubBrand && (
          <span className="text-xs font-bold tracking-[0.14em] uppercase text-[#3B2516] whitespace-nowrap">
            BADYNAV
          </span>
        )}
      </div>
    );
  }

  if (variant === 'compact') {
    return (
      <div
        className={cn(
          'inline-flex items-center gap-3 rounded-2xl bg-[#2B1A10] px-3.5 py-2 border border-[#D6BD99]/30 shadow-sm',
          className,
        )}
      >
        <img
          src={badyaLogoImg}
          alt="Badya University"
          width={1024}
          height={292}
          className="h-8 w-auto object-contain select-none"
          loading="eager"
        />
        {showSubBrand && (
          <span className="border-s border-[#D6BD99]/25 ps-2.5 text-xs font-semibold tracking-[0.16em] text-[#D6BD99]">
            BADYNAV
          </span>
        )}
      </div>
    );
  }

  return (
    <div
      className={cn(
        'inline-flex flex-col items-center gap-2 rounded-2xl bg-[#2B1A10] px-5 py-4 border border-[#D6BD99]/30 shadow-md',
        className,
      )}
    >
      <img
        src={badyaLogoImg}
        alt="Badya University"
        width={1024}
        height={292}
        className="h-12 sm:h-14 w-auto max-w-full object-contain select-none"
        loading="eager"
      />
      {showSubBrand && (
        <div className="flex items-center gap-2 text-[11px] font-semibold tracking-[0.22em] uppercase text-[#D6BD99]">
          <span className="h-px w-6 bg-[#CC783E]/70" />
          <span>BADYNAV</span>
          <span className="h-px w-6 bg-[#CC783E]/70" />
        </div>
      )}
    </div>
  );
}
