import { useCallback, useEffect, useState } from 'react';
import { speechService } from '@/services';
import { useAppSession } from './useAppSession';
import { useI18n } from './useI18n';

export function useVoiceGuidance() {
  const { language } = useI18n();
  const { preferences, updatePreferences } = useAppSession();
  const [isSupported] = useState<boolean>(() => speechService.isSupported());

  useEffect(() => {
    if (!preferences.voiceEnabled) {
      speechService.stop();
    }
  }, [preferences.voiceEnabled]);

  useEffect(() => {
    return () => {
      speechService.stop();
    };
  }, []);

  const toggleVoice = useCallback(() => {
    updatePreferences({ voiceEnabled: !preferences.voiceEnabled });
  }, [preferences.voiceEnabled, updatePreferences]);

  const speakInstruction = useCallback(
    (text: string): boolean => {
      if (!preferences.voiceEnabled || !isSupported) return false;
      return speechService.speak(text, language);
    },
    [isSupported, language, preferences.voiceEnabled],
  );

  const stopVoice = useCallback(() => {
    speechService.stop();
  }, []);

  return {
    isSupported,
    voiceEnabled: preferences.voiceEnabled,
    voiceLanguage: language,
    toggleVoice,
    speakInstruction,
    stopVoice,
  };
}
