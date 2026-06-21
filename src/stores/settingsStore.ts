import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface SettingsState {
  soundVolume: number;
  showKeyboard: boolean;
  setSoundVolume: (v: number) => void;
  setShowKeyboard: (v: boolean) => void;
  reset: () => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      soundVolume: 0.7,
      showKeyboard: true,
      setSoundVolume: (soundVolume) => set({ soundVolume }),
      setShowKeyboard: (showKeyboard) => set({ showKeyboard }),
      reset: () => set({ soundVolume: 0.7, showKeyboard: true }),
    }),
    { name: 'typing-rpg-settings' }
  )
);
