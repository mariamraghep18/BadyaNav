import { Info } from 'lucide-react';
import { cn } from '@/utils/cn';

interface MockPhaseBannerProps {
  title: string;
  body: string;
  tone?: 'gold' | 'banner' | 'warning';
  className?: string;
}

const TONE_MAP = {
  gold: 'bg-[#FCF8F0] border-[#D6BD99] text-[#5C3B24]',
  banner: 'bg-[#F9EBE9] border-[#E7C2BF] text-[#7D2B25]',
  warning: 'bg-[#FBF1E4] border-[#E9CFA8] text-[#754310]',
};

export function MockPhaseBanner({
  title,
  body,
  tone = 'gold',
  className,
}: MockPhaseBannerProps) {
  return (
    <div
      className={cn(
        'flex items-start gap-2.5 rounded-xl border px-3.5 py-2.5 text-xs leading-relaxed',
        TONE_MAP[tone],
        className,
      )}
    >
      <Info className="h-4 w-4 mt-0.5 shrink-0" aria-hidden="true" />
      <div className="space-y-0.5">
        <p className="font-bold">{title}</p>
        <p className="opacity-90">{body}</p>
      </div>
    </div>
  );
}
