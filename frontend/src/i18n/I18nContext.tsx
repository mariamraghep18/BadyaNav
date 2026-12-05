import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { STORAGE_KEYS } from '@/config/constants';
import type { AppLanguage, LocalizedText, TextDirection } from '@/types';
import { readStorageJson, writeStorageJson } from '@/utils/storage';
import { ar } from './ar';
import { en, type TranslationSchema } from './en';
import { I18nContext } from './i18nContextDef';

export interface I18nContextValue {
  language: AppLanguage;
  direction: TextDirection;
  t: TranslationSchema;
  setLanguage: (lang: AppLanguage) => void;
  toggleLanguage: () => void;
  pickText: (localized: LocalizedText) => string;
}

const DICTIONARIES: Record<AppLanguage, TranslationSchema> = {
  en,
  ar,
};

function getInitialLanguage(): AppLanguage {
  const saved = readStorageJson<AppLanguage>(STORAGE_KEYS.language);
  return saved === 'ar' || saved === 'en' ? saved : 'en';
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<AppLanguage>(getInitialLanguage);

  const direction: TextDirection = language === 'ar' ? 'rtl' : 'ltr';

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = direction;
    writeStorageJson(STORAGE_KEYS.language, language);
  }, [language, direction]);

  const setLanguage = useCallback((lang: AppLanguage) => {
    setLanguageState(lang);
  }, []);

  const toggleLanguage = useCallback(() => {
    setLanguageState((prev) => (prev === 'en' ? 'ar' : 'en'));
  }, []);

  const pickText = useCallback(
    (localized: LocalizedText) => (language === 'ar' ? localized.ar : localized.en),
    [language],
  );

  const value = useMemo<I18nContextValue>(
    () => ({
      language,
      direction,
      t: DICTIONARIES[language],
      setLanguage,
      toggleLanguage,
      pickText,
    }),
    [language, direction, setLanguage, toggleLanguage, pickText],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}
