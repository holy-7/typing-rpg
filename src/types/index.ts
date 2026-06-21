// ── Word & Input ──
export interface ActiveWord {
  id: string;
  word: string;
  targetId: string;
  progress: number;
  x: number;
  y: number;
}

// ── Entities ──
export interface Enemy {
  id: string;
  type: string;
  hp: number;
  maxHp: number;
  x: number;
  y: number;
  speed: number;
  width: number;
  height: number;
  activeWordId: string | null;
  defeated: boolean;
  reachedPlayer: boolean;
}

export interface Player {
  x: number;
  y: number;
  width: number;
  height: number;
  health: number;
  maxHealth: number;
  state: 'idle' | 'attacking' | 'hurt' | 'boosting';
  stateTimer: number;
}

export interface Obstacle {
  id: string;
  type: string;
  x: number;
  y: number;
  width: number;
  height: number;
  activeWordId: string | null;
  cleared: boolean;
  speed: number;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
}

export interface Opponent {
  id: string;
  x: number;
  y: number;
  speed: number;
  width: number;
  height: number;
}

// ── Skill & Projectile ──
export type SkillType = 'specium_beam' | 'ultra_slash';

export interface Projectile {
  id: string;
  skillType: SkillType;
  x: number;
  y: number;
  targetEnemyId: string;
  vx: number;
  vy: number;
  speed: number;
  width: number;
  height: number;
  damage: number;
  color: string;
  trailTimer: number;
}

// ── Level Config ──
export interface WinCondition {
  type: 'defeatAll' | 'catchThief' | 'reachDistance' | 'survive';
  count?: number;
  distance?: number;
}

export interface EnemyConfig {
  type: string;
  count: number;
  hp: number;
}

export interface LevelSettings {
  wordMinLen: number;
  wordMaxLen: number;
  wordInterval: number;
  maxActiveWords: number;
  enemySpeed: number;
  playerHealth: number;
  timeLimit: number;
  winCondition: WinCondition;
}

export interface LevelDef {
  id: string;
  name: string;
  mode: 'monster' | 'chase' | 'racing';
  difficulty: 1 | 2 | 3 | 4 | 5;
  settings: LevelSettings;
  enemies: EnemyConfig[];
}

export interface WorldDef {
  id: string;
  name: string;
  icon: string;
  theme: 'monster' | 'chase' | 'racing';
  levels: LevelDef[];
}

export interface LevelsData {
  worlds: WorldDef[];
}

// ── Stats ──
export interface GameStats {
  wpm: number;
  accuracy: number;
  combo: number;
  maxCombo: number;
  score: number;
  wordsTyped: number;
  correctKeystrokes: number;
  totalKeystrokes: number;
  elapsedTime: number;
}

export interface LevelProgress {
  stars: number;
  bestWPM: number;
  bestAcc: number;
}

export interface SaveData {
  progress: Record<string, LevelProgress>;
  stats: {
    totalGamesPlayed: number;
    averageWPM: number;
    averageAcc: number;
  };
  unlockedWorlds: string[];
  settings: {
    soundVolume: number;
    showKeyboard: boolean;
  };
}

// ── Event Bus Events ──
export type EngineEvent =
  | { type: 'stats:update'; data: GameStats }
  | { type: 'health:change'; data: { current: number; max: number } }
  | { type: 'word:active'; data: { word: string; progress: number; targetId: string } }
  | { type: 'word:wrong'; data: { word: string; input: string } }
  | { type: 'level:complete'; data: { wpm: number; accuracy: number; stars: number; score: number; time: number } }
  | { type: 'level:fail'; data: { reason: string; progress: number } };

export type EngineCommand =
  | { type: 'game:pause' }
  | { type: 'game:resume' }
  | { type: 'game:restart' }
  | { type: 'game:quit' };
