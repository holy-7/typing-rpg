import { useT } from '../../i18n/LanguageContext';
import styles from './Overlay.module.css';

interface Props {
  onResume: () => void;
  onQuit: () => void;
}

export function PauseOverlay({ onResume, onQuit }: Props) {
  const { t } = useT();
  return (
    <div className={styles.overlay}>
      <div className={styles.title}>{t('pause.title')}</div>
      <div className={styles.subtitle}>{t('pause.hint')}</div>
      <div className={styles.buttons}>
        <button className={styles.btn} onClick={onResume}>{t('pause.resume')}</button>
        <button className={styles.btn} onClick={onQuit}>{t('pause.quit')}</button>
      </div>
    </div>
  );
}
