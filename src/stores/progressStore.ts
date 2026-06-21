import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { LevelProgress } from '../types';

interface ProgressState {
  progress: Record<string, LevelProgress>;
  stats: { totalGamesPlayed: number; averageWPM: number; averageAcc: number };
  unlockedWorlds: string[];
  updateLevelResult: (levelId: string, result: { wpm: number; accuracy: number; stars: number }) => void;
  reset: () => void;
}

export const useProgressStore = create<ProgressState>()(
  persist(
    (set, get) => ({
      progress: {},
      stats: { totalGamesPlayed: 0, averageWPM: 0, averageAcc: 0 },
      unlockedWorlds: ['forest'],
      updateLevelResult: (levelId, result) => {
        const prev = get();
        const current = prev.progress[levelId];
        const newProgress = {
          ...prev.progress,
          [levelId]: {
            stars: Math.max(current?.stars ?? 0, result.stars),
            bestWPM: Math.max(current?.bestWPM ?? 0, result.wpm),
            bestAcc: Math.max(current?.bestAcc ?? 0, result.accuracy),
          },
        };
        const newTotal = prev.stats.totalGamesPlayed + 1;
        const newAvgWPM = Math.round(
          (prev.stats.averageWPM * prev.stats.totalGamesPlayed + result.wpm) / newTotal
        );
        const newAvgAcc = Math.round(
          (prev.stats.averageAcc * prev.stats.totalGamesPlayed + result.accuracy) / newTotal
        );
        // Unlock next world
        const newUnlocked = [...prev.unlockedWorlds];
        if (levelId.startsWith('forest') && levelId === 'forest-5' && !newUnlocked.includes('city')) {
          newUnlocked.push('city');
        }
        if (levelId.startsWith('city') && levelId === 'city-5' && !newUnlocked.includes('desert')) {
          newUnlocked.push('desert');
        }
        set({
          progress: newProgress,
          stats: { totalGamesPlayed: newTotal, averageWPM: newAvgWPM, averageAcc: newAvgAcc },
          unlockedWorlds: newUnlocked,
        });
      },
      reset: () =>
        set({
          progress: {},
          stats: { totalGamesPlayed: 0, averageWPM: 0, averageAcc: 0 },
          unlockedWorlds: ['forest'],
        }),
    }),
    { name: 'typing-rpg-progress' }
  )
);
