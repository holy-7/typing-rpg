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
  return (
    <div className={styles.overlay}>
      <div className={styles.title}>LEVEL COMPLETE!</div>
      <div className={styles.stars}>
        {'★'.repeat(stars)}{'☆'.repeat(3 - stars)}
      </div>
      <div className={styles.statRow}>
        <span>WPM: <span className={styles.statValue}>{wpm}</span></span>
        <span>ACC: <span className={styles.statValue}>{accuracy}%</span></span>
        <span>SCORE: <span className={styles.statValue}>{score}</span></span>
      </div>
      <div className={styles.buttons}>
        <button className={`${styles.btn} ${styles.btnPrimary}`} onClick={onNext}>Next Level</button>
        <button className={styles.btn} onClick={onQuit}>Level Select</button>
      </div>
    </div>
  );
}
