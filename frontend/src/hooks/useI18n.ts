import { useContext } from 'react';
import type { I18nContextValue } from '@/i18n/I18nContext';
import { I18nContext } from '@/i18n/i18nContextDef';

export function useI18n(): I18nContextValue {
  const ctx = useContext(I18nContext);
  if (!ctx) {
    throw new Error('useI18n must be used within an I18nProvider.');
  }
  return ctx;
}
