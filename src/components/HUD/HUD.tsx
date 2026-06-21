import styles from './HUD.module.css';

interface HUDProps {
  health: number;
  maxHealth: number;
  wpm: number;
  accuracy?: number;
  combo: number;
  score: number;
  progress: number;
  progressMax: number;
  activeWord?: { word: string; progress: number; targetId: string } | null;
}

export function HUD({ health, maxHealth, wpm, combo, score, activeWord }: HUDProps) {
  return (
    <div className={styles.hud}>
      <div className={styles.topBar}>
        <div className={styles.healthBar}>
          {Array.from({ length: maxHealth }, (_, i) => (
            <span key={i} className={i < health ? styles.heartFull : styles.heartEmpty}>
              {i < health ? '❤️' : '🖤'}
            </span>
          ))}
        </div>
        <div className={styles.stats}>
          <span className={styles.wpm}>WPM {wpm}</span>
          <span className={styles.score}>⭐{score}</span>
        </div>
      </div>
      {combo > 1 && (
        <div className={styles.combo}>
          COMBO x{combo}! 🔥
        </div>
      )}
      {activeWord && (
        <div className={styles.inputHint}>
          <span className={styles.prompt}>{'>'} </span>
          <span className={styles.typed}>{activeWord.word.slice(0, activeWord.progress)}</span>
          <span className={styles.remaining}>{activeWord.word.slice(activeWord.progress)}</span>
          <span className={styles.cursor}>_</span>
        </div>
      )}
    </div>
  );
}
