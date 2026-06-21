import { useT } from '../../i18n/LanguageContext';
import styles from './Overlay.module.css';

interface Props {
  wpm: number;
  accuracy: number;
  stars: number;
  score: number;
  onNext: () => void;
  onQuit: () => void;
}

export function LevelCompleteOverlay({ wpm, accuracy, stars, score, onNext, onQuit }: Props) {
  const { t } = useT();
  return (
    <div className={styles.overlay}>
      <div className={styles.title}>{t('complete.title')}</div>
      <div className={styles.stars}>
        {'★'.repeat(stars)}{'☆'.repeat(3 - stars)}
      </div>
      <div className={styles.statRow}>
        <span>{t('complete.wpm')}: <span className={styles.statValue}>{wpm}</span></span>
        <span>{t('complete.acc')}: <span className={styles.statValue}>{accuracy}%</span></span>
        <span>{t('complete.score')}: <span className={styles.statValue}>{score}</span></span>
      </div>
      <div className={styles.buttons}>
        <button className={`${styles.btn} ${styles.btnPrimary}`} onClick={onNext}>{t('complete.next')}</button>
        <button className={styles.btn} onClick={onQuit}>{t('complete.select')}</button>
      </div>
    </div>
  );
}
