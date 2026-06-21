import { useNavigate } from 'react-router-dom';
import styles from './MainMenu.module.css';

export function MainMenu() {
  const navigate = useNavigate();

  return (
    <div className={styles.container}>
      <h1 className={styles.title}>TYPING RPG</h1>
      <p className={styles.subtitle}>Type to fight. Type to win.</p>
      <div className={styles.menu}>
        <button className={styles.menuBtn} onClick={() => navigate('/select')}>
          ▶ START GAME
        </button>
        <button className={styles.menuBtn} onClick={() => navigate('/stats')}>
          📊 STATS
        </button>
        <button className={styles.menuBtn} onClick={() => navigate('/settings')}>
          ⚙ SETTINGS
        </button>
      </div>
      <p className={styles.hint}>Press ENTER to start</p>
    </div>
  );
}
