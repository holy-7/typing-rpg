import { create } from 'zustand';
import type { GameStats } from '../types';

type GamePhase = 'idle' | 'playing' | 'paused' | 'complete' | 'fail';

interface GameState {
  phase: GamePhase;
  currentLevelId: string | null;
  stats: GameStats;
  health: number;
  maxHealth: number;
  activeWord: { word: string; progress: number; targetId: string; translation?: string } | null;
  speedMultiplier: number;
  endData: { wpm: number; accuracy: number; stars: number; score: number; time: number; reason?: string; progress?: number } | null;
  setPhase: (phase: GamePhase) => void;
  setCurrentLevel: (id: string) => void;
  updateStats: (stats: GameStats) => void;
  setHealth: (health: number, maxHealth: number) => void;
  setActiveWord: (word: { word: string; progress: number; targetId: string; translation?: string } | null) => void;
  setSpeedMultiplier: (n: number) => void;
  setEndData: (data: GameState['endData']) => void;
  reset: () => void;
}

const defaultStats: GameStats = {
  wpm: 0, accuracy: 100, combo: 0, maxCombo: 0, score: 0,
  wordsTyped: 0, correctKeystrokes: 0, totalKeystrokes: 0, elapsedTime: 0,
};

export const useGameStore = create<GameState>()((set) => ({
  phase: 'idle',
  currentLevelId: null,
  stats: { ...defaultStats },
  health: 5,
  maxHealth: 5,
  activeWord: null,
  speedMultiplier: 1,
  endData: null,
  setPhase: (phase) => set({ phase }),
  setCurrentLevel: (id) => set({ currentLevelId: id, phase: 'idle', stats: { ...defaultStats }, health: 5, maxHealth: 5, activeWord: null, speedMultiplier: 1, endData: null }),
  updateStats: (stats) => set({ stats }),
  setHealth: (health, maxHealth) => set({ health, maxHealth }),
  setActiveWord: (activeWord) => set({ activeWord }),
  setSpeedMultiplier: (speedMultiplier) => set({ speedMultiplier }),
  setEndData: (data) => set({ endData: data }),
  reset: () => set({ phase: 'idle', currentLevelId: null, stats: { ...defaultStats }, health: 5, maxHealth: 5, activeWord: null, speedMultiplier: 1, endData: null }),
}));
