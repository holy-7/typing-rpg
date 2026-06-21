import { createContext, useContext, useCallback } from 'react';
import { useSettingsStore } from '../stores/settingsStore';
import { translations, Lang } from './translations';

const LanguageContext = createContext<{ t: (key: string) => string; lang: Lang }>({
  t: (k) => k,
  lang: 'zh',
});

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const lang = useSettingsStore((s) => s.language);
  const t = useCallback(
    (key: string) => {
      return translations[lang]?.[key as keyof typeof translations.zh] ?? key;
    },
    [lang],
  );
  return (
    <LanguageContext.Provider value={{ t, lang }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useT() {
  return useContext(LanguageContext);
}
