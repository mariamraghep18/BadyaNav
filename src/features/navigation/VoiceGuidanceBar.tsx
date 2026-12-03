import { Volume2, VolumeX } from 'lucide-react';
import { Badge, Button } from '@/components/ui';
import { useI18n, useVoiceGuidance } from '@/hooks';

interface VoiceGuidanceBarProps {
  currentInstruction: string;
}

export function VoiceGuidanceBar({ currentInstruction }: VoiceGuidanceBarProps) {
  const { t, language } = useI18n();
  const { isSupported, voiceEnabled, toggleVoice, speakInstruction } = useVoiceGuidance();

  if (!isSupported) {
    return (
      <div className="rounded-xl border border-[#E5DDD0] bg-[#F4EFE6] px-3.5 py-2.5 text-xs text-[#5D5247] flex items-center gap-2">
        <VolumeX className="h-4 w-4 shrink-0 text-[#9B7847]" aria-hidden="true" />
        <span>{t.navigation.voice.unsupported}</span>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-[#E5DDD0] bg-white px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2">
      <div className="flex items-center gap-2">
        {voiceEnabled ? (
          <Volume2 className="h-4 w-4 text-[#CC783E]" aria-hidden="true" />
        ) : (
          <VolumeX className="h-4 w-4 text-[#75695D]" aria-hidden="true" />
        )}
        <span className="text-xs font-semibold text-[#1E1915]">{t.navigation.voice.title}</span>
        <Badge tone="gold">
          {language === 'ar' ? 'العربية' : 'EN'} · {t.navigation.voice.languageSync}
        </Badge>
      </div>

      <div className="flex items-center gap-2">
        {voiceEnabled && currentInstruction && (
          <Button
            size="sm"
            variant="secondary"
            onClick={() => speakInstruction(currentInstruction)}
          >
            {t.navigation.voice.speakNow}
          </Button>
        )}
        <Button
          size="sm"
          variant={voiceEnabled ? 'primary' : 'outline'}
          onClick={toggleVoice}
        >
          {voiceEnabled ? t.navigation.voice.disable : t.navigation.voice.enable}
        </Button>
      </div>
    </div>
  );
}
