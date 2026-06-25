import { useRef, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useGameStore } from '../../stores/gameStore';
import { useGameEngine } from '../../hooks/useGameEngine';
import { useT } from '../../i18n/LanguageContext';
import { HUD } from '../HUD/HUD';
import { PauseOverlay } from '../Overlays/PauseOverlay';
import { LevelCompleteOverlay } from '../Overlays/LevelCompleteOverlay';
import { LevelFailOverlay } from '../Overlays/LevelFailOverlay';
import levelsData from '../../data/levels.json';
import type { LevelDef, LevelsData } from '../../types';

const typedLevelsData = levelsData as LevelsData;

function getNextLevelId(currentId: string): string | null {
  const allLevels = typedLevelsData.worlds.flatMap((w) => w.levels);
  const idx = allLevels.findIndex((l) => l.id === currentId);
  if (idx >= 0 && idx < allLevels.length - 1) return allLevels[idx + 1].id;
  return null;
}

export function GameScreen() {
  const { levelId } = useParams<{ levelId: string }>();
  const navigate = useNavigate();
  const { t } = useT();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const phase = useGameStore((s) => s.phase);
  const stats = useGameStore((s) => s.stats);
  const health = useGameStore((s) => s.health);
  const maxHealth = useGameStore((s) => s.maxHealth);
  const activeWord = useGameStore((s) => s.activeWord);
  const speedMultiplier = useGameStore((s) => s.speedMultiplier);
  const endData = useGameStore((s) => s.endData);
  const setCurrentLevel = useGameStore((s) => s.setCurrentLevel);
  const setSpeedStore = useGameStore((s) => s.setSpeedMultiplier);

  const level: LevelDef | undefined = typedLevelsData.worlds
    .flatMap((w) => w.levels)
    .find((l) => l.id === levelId);

  const { startGame, pauseGame, resumeGame, quitGame, setSpeed } = useGameEngine(canvasRef, level!);

  const SPEEDS = [0.5, 1.5, 2, 3];
  const cycleSpeed = () => {
    const idx = SPEEDS.indexOf(speedMultiplier);
    const next = SPEEDS[(idx + 1) % SPEEDS.length];
    setSpeed(next);
    setSpeedStore(next);
  };

  useEffect(() => {
    if (!level) {
      navigate('/select');
      return;
    }
    setCurrentLevel(level.id);
    // Destroy any existing engine from a previous level before starting fresh
    quitGame();
    const timer = setTimeout(() => startGame(), 100);
    return () => clearTimeout(timer);
  }, [levelId]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (phase === 'playing') pauseGame();
        else if (phase === 'paused') resumeGame();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [phase, pauseGame, resumeGame]);

  if (!level) return null;

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
      <canvas
        ref={canvasRef}
        width={960}
        height={540}
        style={{
          display: 'block',
          width: '100%',
          height: '100%',
          imageRendering: 'pixelated',
        }}
      />
      {phase === 'playing' && (
        <>
          <button
            onClick={cycleSpeed}
            style={{
              position: 'absolute',
              top: 40,
              right: 16,
              zIndex: 20,
              fontFamily: "'Press Start 2P', monospace",
              fontSize: 11,
              padding: '6px 12px',
              background: 'rgba(0,0,0,0.6)',
              border: '2px solid #888',
              color: speedMultiplier === 1 ? '#fff' : '#FFD700',
              cursor: 'pointer',
              borderRadius: 4,
            }}
            title="怪兽速度"
          >
            {speedMultiplier}x
          </button>
          <HUD
          health={health}
          maxHealth={maxHealth}
          wpm={stats.wpm}
          combo={stats.combo}
          score={stats.score}
          progress={0}
          progressMax={0}
          activeWord={activeWord}
        />
        </>
      )}
      {phase === 'paused' && (
        <PauseOverlay onResume={resumeGame} onQuit={() => { quitGame(); navigate('/select'); }} />
      )}
      {phase === 'complete' && endData && (
        <LevelCompleteOverlay
          wpm={endData.wpm}
          accuracy={endData.accuracy}
          stars={endData.stars}
          score={endData.score}
          onNext={() => {
            const nextLevel = getNextLevelId(levelId!);
            if (nextLevel) navigate(`/game/${nextLevel}`);
            else navigate('/select');
          }}
          onQuit={() => { quitGame(); navigate('/select'); }}
        />
      )}
      {phase === 'fail' && endData && (
        <LevelFailOverlay
          reason={endData.reason ?? t('failed')}
          onRetry={() => { quitGame(); setTimeout(() => startGame(), 50); }}
          onQuit={() => { quitGame(); navigate('/select'); }}
        />
      )}
    </div>
  );
}
