import { useNavigate } from 'react-router-dom';
import { useT } from '../../i18n/LanguageContext';
import styles from './MainMenu.module.css';

export function MainMenu() {
  const navigate = useNavigate();
  const { t } = useT();

  return (
    <div className={styles.container}>
      <h1 className={styles.title}>{t('menu.title')}</h1>
      <p className={styles.subtitle}>{t('menu.subtitle')}</p>
      <div className={styles.menu}>
        <button className={styles.menuBtn} onClick={() => navigate('/select')}>
          {t('menu.start')}
        </button>
        <button className={styles.menuBtn} onClick={() => navigate('/stats')}>
          {t('menu.stats')}
        </button>
        <button className={styles.menuBtn} onClick={() => navigate('/settings')}>
          {t('menu.settings')}
        </button>
      </div>
      <p className={styles.hint}>{t('menu.hint')}</p>
    </div>
  );
}
