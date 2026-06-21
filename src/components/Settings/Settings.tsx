import { useNavigate } from 'react-router-dom';
import { useSettingsStore } from '../../stores/settingsStore';
import { useProgressStore } from '../../stores/progressStore';
import styles from './Settings.module.css';

export function Settings() {
  const navigate = useNavigate();
  const { soundVolume, showKeyboard, setSoundVolume, setShowKeyboard } = useSettingsStore();
  const resetProgress = useProgressStore((s) => s.reset);

  return (
    <div className={styles.container}>
      <h1 className={styles.title}>SETTINGS</h1>
      <div className={styles.settingGroup}>
        <div className={styles.settingRow}>
          <span className={styles.label}>Sound Volume</span>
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
          <span className={styles.label}>Show Keyboard</span>
          <button
            className={`${styles.toggle} ${showKeyboard ? styles.toggleOn : ''}`}
            onClick={() => setShowKeyboard(!showKeyboard)}
          >
            {showKeyboard ? 'ON' : 'OFF'}
          </button>
        </div>
      </div>
      <div className={styles.dangerZone}>
        <button className={styles.dangerBtn} onClick={() => { if (confirm('Reset all progress?')) resetProgress(); }}>
          Reset Progress
        </button>
      </div>
      <button className={styles.backBtn} onClick={() => navigate('/')}>← Back</button>
    </div>
  );
}
