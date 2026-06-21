import styles from './Overlay.module.css';

interface Props {
  onResume: () => void;
  onQuit: () => void;
}

export function PauseOverlay({ onResume, onQuit }: Props) {
  return (
    <div className={styles.overlay}>
      <div className={styles.title}>PAUSED</div>
      <div className={styles.subtitle}>Press ESC to resume</div>
      <div className={styles.buttons}>
        <button className={styles.btn} onClick={onResume}>Resume</button>
        <button className={styles.btn} onClick={onQuit}>Quit</button>
      </div>
    </div>
  );
}
