import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Lang } from '../i18n/translations';

interface SettingsState {
  soundVolume: number;
  showKeyboard: boolean;
  language: Lang;
  setSoundVolume: (v: number) => void;
  setShowKeyboard: (v: boolean) => void;
  setLanguage: (v: Lang) => void;
  reset: () => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      soundVolume: 0.7,
      showKeyboard: true,
      language: 'zh',
      setSoundVolume: (soundVolume) => set({ soundVolume }),
      setShowKeyboard: (showKeyboard) => set({ showKeyboard }),
      setLanguage: (language) => set({ language }),
      reset: () => set({ soundVolume: 0.7, showKeyboard: true, language: 'zh' }),
    }),
    { name: 'typing-rpg-settings' }
  )
);
