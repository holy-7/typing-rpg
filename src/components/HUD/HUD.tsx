import { useT } from '../../i18n/LanguageContext';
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
  activeWord?: { word: string; progress: number; targetId: string; translation?: string } | null;
}

export function HUD({ health, maxHealth, wpm, combo, score, activeWord }: HUDProps) {
  const { t } = useT();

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
          <span className={styles.wpm}>{t('hud.wpm')} {wpm}</span>
          <span className={styles.score}>⭐{score}</span>
        </div>
      </div>
      {combo > 1 && (
        <div className={styles.combo}>
          {t('hud.combo')} x{combo}! 🔥
        </div>
      )}
      {activeWord && (
        <div className={styles.inputHint}>
          <div className={styles.wordRow}>
            <span className={styles.prompt}>{'>'} </span>
            <span className={styles.typed}>{activeWord.word.slice(0, activeWord.progress)}</span>
            <span className={styles.remaining}>{activeWord.word.slice(activeWord.progress)}</span>
            <span className={styles.cursor}>_</span>
          </div>
          {activeWord.translation && (
            <div className={styles.translation}>{activeWord.translation}</div>
          )}
        </div>
      )}
    </div>
  );
}
