import { useEffect, useRef, useCallback } from 'react';
import { GameEngine } from '../engine/GameEngine';
import { useGameStore } from '../stores/gameStore';
import { useProgressStore } from '../stores/progressStore';
import type { LevelDef, GameStats } from '../types';

const WORD_BANKS: Record<number, string[]> = {};

async function loadWordBank(difficulty: number): Promise<string[]> {
  if (WORD_BANKS[difficulty]) return WORD_BANKS[difficulty];
  const mod = await import(`../data/words/difficulty-${difficulty}.json`);
  WORD_BANKS[difficulty] = mod.default;
  return mod.default;
}

export function useGameEngine(
  canvasRef: React.RefObject<HTMLCanvasElement | null>,
  level: LevelDef
) {
  const engineRef = useRef<GameEngine | null>(null);
  const setPhase = useGameStore((s) => s.setPhase);
  const updateStats = useGameStore((s) => s.updateStats);
  const setHealth = useGameStore((s) => s.setHealth);
  const setActiveWord = useGameStore((s) => s.setActiveWord);
  const setEndData = useGameStore((s) => s.setEndData);
  const updateLevelResult = useProgressStore((s) => s.updateLevelResult);

  const handleEvent = useCallback((event: { type: string; data: any }) => {
    switch (event.type) {
      case 'stats:update':
        updateStats(event.data as GameStats);
        break;
      case 'health:change':
        setHealth(event.data.current, event.data.max);
        break;
      case 'word:active':
        setActiveWord(event.data as { word: string; progress: number; targetId: string; translation?: string });
        break;
      case 'word:wrong':
        setActiveWord(null);
        break;
      case 'level:complete':
        setActiveWord(null);
        setEndData(event.data);
        updateLevelResult(level.id, event.data);
        setPhase('complete');
        break;
      case 'level:fail':
        setActiveWord(null);
        setEndData({ ...event.data, wpm: 0, accuracy: 0, stars: 0, score: 0, time: 0 });
        setPhase('fail');
        break;
    }
  }, [level.id, setPhase, updateStats, setHealth, setActiveWord, setEndData, updateLevelResult]);

  const startGame = useCallback(async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    // Destroy any existing engine before creating a new one to prevent leaks
    engineRef.current?.destroy();
    const wordBank = await loadWordBank(level.difficulty);
    const engine = new GameEngine();
    engine.init(canvas, level, wordBank);
    engine.bus.on('stats:update', (d) => handleEvent({ type: 'stats:update', data: d }));
    engine.bus.on('health:change', (d) => handleEvent({ type: 'health:change', data: d }));
    engine.bus.on('word:active', (d) => handleEvent({ type: 'word:active', data: d }));
    engine.bus.on('word:wrong', (d) => handleEvent({ type: 'word:wrong', data: d }));
    engine.bus.on('level:complete', (d) => handleEvent({ type: 'level:complete', data: d }));
    engine.bus.on('level:fail', (d) => handleEvent({ type: 'level:fail', data: d }));
    engine.bus.on('game:pause', () => setPhase('paused'));
    engine.start();
    engineRef.current = engine;
    setPhase('playing');
  }, [canvasRef, level, handleEvent, setPhase]);

  const pauseGame = useCallback(() => {
    engineRef.current?.pause();
    setPhase('paused');
  }, [setPhase]);

  const resumeGame = useCallback(() => {
    engineRef.current?.resume();
    setPhase('playing');
  }, [setPhase]);

  const quitGame = useCallback(() => {
    engineRef.current?.destroy();
    engineRef.current = null;
    setPhase('idle');
  }, [setPhase]);

  const setSpeed = useCallback((n: number) => {
    engineRef.current?.setSpeedMultiplier(n);
  }, []);

  useEffect(() => {
    return () => {
      engineRef.current?.destroy();
    };
  }, []);

  return { startGame, pauseGame, resumeGame, quitGame, setSpeed };
}
