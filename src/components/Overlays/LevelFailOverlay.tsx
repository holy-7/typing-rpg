import { useT } from '../../i18n/LanguageContext';
import styles from './Overlay.module.css';

interface Props {
  reason: string;
  onRetry: () => void;
  onQuit: () => void;
}

export function LevelFailOverlay({ reason, onRetry, onQuit }: Props) {
  const { t } = useT();
  return (
    <div className={styles.overlay}>
      <div className={styles.title}>{t('fail.title')}</div>
      <div className={styles.subtitle}>{t(reason)}</div>
      <div className={styles.buttons}>
        <button className={`${styles.btn} ${styles.btnPrimary}`} onClick={onRetry}>{t('fail.retry')}</button>
        <button className={styles.btn} onClick={onQuit}>{t('fail.quit')}</button>
      </div>
    </div>
  );
}
