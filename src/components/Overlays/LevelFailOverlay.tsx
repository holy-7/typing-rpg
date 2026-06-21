import styles from './Overlay.module.css';

interface Props {
  reason: string;
  onRetry: () => void;
  onQuit: () => void;
}

export function LevelFailOverlay({ reason, onRetry, onQuit }: Props) {
  return (
    <div className={styles.overlay}>
      <div className={styles.title}>FAILED</div>
      <div className={styles.subtitle}>{reason}</div>
      <div className={styles.buttons}>
        <button className={`${styles.btn} ${styles.btnPrimary}`} onClick={onRetry}>Retry</button>
        <button className={styles.btn} onClick={onQuit}>Quit</button>
      </div>
    </div>
  );
}
