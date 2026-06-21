import { useNavigate } from 'react-router-dom';
import { useProgressStore } from '../../stores/progressStore';
import { useT } from '../../i18n/LanguageContext';
import styles from './Stats.module.css';

export function Stats() {
  const navigate = useNavigate();
  const { t } = useT();
  const stats = useProgressStore((s) => s.stats);
  const progress = useProgressStore((s) => s.progress);

  const ACHIEVEMENTS = [
    { id: 'first_win', check: (s: any) => s.totalGamesPlayed >= 1 },
    { id: 'wpm_30', check: (_s: any, p: any) => Object.values(p).some((l: any) => l.bestWPM >= 30) },
    { id: 'wpm_50', check: (_s: any, p: any) => Object.values(p).some((l: any) => l.bestWPM >= 50) },
    { id: 'acc_100', check: (_s: any, p: any) => Object.values(p).some((l: any) => l.bestAcc >= 100) },
    { id: 'three_stars', check: (_s: any, p: any) => Object.values(p).some((l: any) => l.stars >= 3) },
    { id: 'beat_forest', check: (_s: any, p: any) => !!p['forest-5'] },
    { id: 'games_10', check: (s: any) => s.totalGamesPlayed >= 10 },
    { id: 'games_50', check: (s: any) => s.totalGamesPlayed >= 50 },
  ];

  return (
    <div className={styles.container}>
      <h1 className={styles.title}>{t('stats.title')}</h1>
      <div className={styles.summary}>
        <div className={styles.statCard}>
          <div className={styles.statLabel}>{t('stats.gamesPlayed')}</div>
          <div className={styles.statValue}>{stats.totalGamesPlayed}</div>
        </div>
        <div className={styles.statCard}>
          <div className={styles.statLabel}>{t('stats.avgWpm')}</div>
          <div className={styles.statValue}>{stats.averageWPM}</div>
        </div>
        <div className={styles.statCard}>
          <div className={styles.statLabel}>{t('stats.avgAcc')}</div>
          <div className={styles.statValue}>{stats.averageAcc}%</div>
        </div>
      </div>
      <h2 className={styles.sectionTitle}>{t('stats.achievements')}</h2>
      <div className={styles.achievements}>
        {ACHIEVEMENTS.map((a) => {
          const unlocked = a.check(stats, progress);
          return (
            <div key={a.id} className={`${styles.achCard} ${unlocked ? '' : styles.locked}`}>
              <div className={styles.achIcon}>{unlocked ? '🏆' : '🔒'}</div>
              <div className={styles.achName}>{t(`ach.${a.id}.name`)}</div>
              <div className={styles.achDesc}>{t(`ach.${a.id}.desc`)}</div>
            </div>
          );
        })}
      </div>
      <button className={styles.backBtn} onClick={() => navigate('/')}>{t('stats.back')}</button>
    </div>
  );
}
