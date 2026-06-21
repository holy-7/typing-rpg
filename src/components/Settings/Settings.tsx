import { useNavigate } from 'react-router-dom';
import { useSettingsStore } from '../../stores/settingsStore';
import { useProgressStore } from '../../stores/progressStore';
import { useT } from '../../i18n/LanguageContext';
import styles from './Settings.module.css';

export function Settings() {
  const navigate = useNavigate();
  const { t } = useT();
  const { soundVolume, showKeyboard, language, setSoundVolume, setShowKeyboard, setLanguage } = useSettingsStore();
  const resetProgress = useProgressStore((s) => s.reset);

  return (
    <div className={styles.container}>
      <h1 className={styles.title}>{t('settings.title')}</h1>
      <div className={styles.settingGroup}>
        <div className={styles.settingRow}>
          <span className={styles.label}>{t('settings.sound')}</span>
          <input
            type="range"
            min="0"
            max="100"
            value={Math.round(soundVolume * 100)}
            onChange={(e) => setSoundVolume(Number(e.target.value) / 100)}
            className={styles.slider}
          />
          <span className={styles.value}>{Math.round(soundVolume * 100)}%</span>
        </div>
        <div className={styles.settingRow}>
          <span className={styles.label}>{t('settings.keyboard')}</span>
          <button
            className={`${styles.toggle} ${showKeyboard ? styles.toggleOn : ''}`}
            onClick={() => setShowKeyboard(!showKeyboard)}
          >
            {showKeyboard ? t('settings.on') : t('settings.off')}
          </button>
        </div>
        <div className={styles.settingRow}>
          <span className={styles.label}>{t('settings.language')}</span>
          <button
            className={`${styles.toggle} ${language === 'zh' ? styles.toggleOn : ''}`}
            onClick={() => setLanguage(language === 'zh' ? 'en' : 'zh')}
          >
            {t(language === 'zh' ? 'settings.lang.zh' : 'settings.lang.en')}
          </button>
        </div>
      </div>
      <div className={styles.dangerZone}>
        <button className={styles.dangerBtn} onClick={() => { if (confirm(t('settings.resetConfirm'))) resetProgress(); }}>
          {t('settings.reset')}
        </button>
      </div>
      <button className={styles.backBtn} onClick={() => navigate('/')}>{t('settings.back')}</button>
    </div>
  );
}
