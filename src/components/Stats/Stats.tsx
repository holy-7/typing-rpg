import { useNavigate } from 'react-router-dom';
import { useProgressStore } from '../../stores/progressStore';
import styles from './Stats.module.css';

const ACHIEVEMENTS = [
  { id: 'first_win', name: 'First Victory', desc: 'Complete your first level', check: (s: any) => s.totalGamesPlayed >= 1 },
  { id: 'wpm_30', name: 'Speedster', desc: 'Reach 30 WPM in any level', check: (_s: any, p: any) => Object.values(p).some((l: any) => l.bestWPM >= 30) },
  { id: 'wpm_50', name: 'Turbo Typer', desc: 'Reach 50 WPM in any level', check: (_s: any, p: any) => Object.values(p).some((l: any) => l.bestWPM >= 50) },
  { id: 'acc_100', name: 'Perfect', desc: 'Get 100% accuracy in any level', check: (_s: any, p: any) => Object.values(p).some((l: any) => l.bestAcc >= 100) },
  { id: 'three_stars', name: 'Star Collector', desc: 'Get 3 stars on any level', check: (_s: any, p: any) => Object.values(p).some((l: any) => l.stars >= 3) },
  { id: 'beat_forest', name: 'Forest Champion', desc: 'Complete the Forest world', check: (_s: any, p: any) => !!p['forest-5'] },
  { id: 'games_10', name: 'Dedicated', desc: 'Play 10 games', check: (s: any) => s.totalGamesPlayed >= 10 },
  { id: 'games_50', name: 'Grinder', desc: 'Play 50 games', check: (s: any) => s.totalGamesPlayed >= 50 },
];

export function Stats() {
  const navigate = useNavigate();
  const stats = useProgressStore((s) => s.stats);
  const progress = useProgressStore((s) => s.progress);

  return (
    <div className={styles.container}>
      <h1 className={styles.title}>STATS</h1>
      <div className={styles.summary}>
        <div className={styles.statCard}>
          <div className={styles.statLabel}>Games Played</div>
          <div className={styles.statValue}>{stats.totalGamesPlayed}</div>
        </div>
        <div className={styles.statCard}>
          <div className={styles.statLabel}>Avg WPM</div>
          <div className={styles.statValue}>{stats.averageWPM}</div>
        </div>
        <div className={styles.statCard}>
          <div className={styles.statLabel}>Avg Accuracy</div>
          <div className={styles.statValue}>{stats.averageAcc}%</div>
        </div>
      </div>
      <h2 className={styles.sectionTitle}>ACHIEVEMENTS</h2>
      <div className={styles.achievements}>
        {ACHIEVEMENTS.map((a) => {
          const unlocked = a.check(stats, progress);
          return (
            <div key={a.id} className={`${styles.achCard} ${unlocked ? styles.unlocked : styles.locked}`}>
              <div className={styles.achIcon}>{unlocked ? '🏆' : '🔒'}</div>
              <div className={styles.achName}>{a.name}</div>
              <div className={styles.achDesc}>{a.desc}</div>
            </div>
          );
        })}
      </div>
      <button className={styles.backBtn} onClick={() => navigate('/')}>← Back</button>
    </div>
  );
}
