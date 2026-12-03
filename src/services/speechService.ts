import type { AppLanguage } from '@/types';

export interface SpeechCapability {
  supported: boolean;
}

export const speechService = {
  isSupported(): boolean {
    return (
      typeof window !== 'undefined' &&
      'speechSynthesis' in window &&
      typeof SpeechSynthesisUtterance !== 'undefined'
    );
  },

  stop(): void {
    if (!speechService.isSupported()) return;
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore synthesis cancel errors in restricted webviews
    }
  },

  speak(text: string, language: AppLanguage): boolean {
    if (!speechService.isSupported() || !text.trim()) {
      return false;
    }
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = language === 'ar' ? 'ar-EG' : 'en-US';
      utterance.rate = 0.98;
      window.speechSynthesis.speak(utterance);
      return true;
    } catch {
      return false;
    }
  },
};
