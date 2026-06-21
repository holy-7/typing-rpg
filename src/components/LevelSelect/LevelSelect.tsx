import { useNavigate } from 'react-router-dom';
import { useProgressStore } from '../../stores/progressStore';
import { useT } from '../../i18n/LanguageContext';
import levelsData from '../../data/levels.json';
import styles from './LevelSelect.module.css';

export function LevelSelect() {
  const navigate = useNavigate();
  const { t } = useT();
  const progress = useProgressStore((s) => s.progress);
  const unlockedWorlds = useProgressStore((s) => s.unlockedWorlds);

  return (
    <div className={styles.container}>
      <h1 className={styles.title}>{t('levelselect.title')}</h1>
      <div className={styles.worlds}>
        {levelsData.worlds.map((world) => {
          const locked = !unlockedWorlds.includes(world.id);
          return (
            <div key={world.id} className={`${styles.worldCard} ${locked ? styles.locked : ''}`}>
              <div className={styles.worldHeader}>
                <span className={styles.worldIcon}>{world.icon}</span>
                <h2 className={styles.worldName}>{t(`world.${world.id}`)}</h2>
                {locked && <span className={styles.lockIcon}>🔒</span>}
              </div>
              <div className={styles.levels}>
                {world.levels.map((level, i) => {
                  const p = progress[level.id];
                  const levelLocked = locked || (i > 0 && !progress[world.levels[i - 1].id]);
                  return (
                    <button
                      key={level.id}
                      className={`${styles.levelBtn} ${levelLocked ? styles.locked : ''}`}
                      disabled={levelLocked}
                      onClick={() => navigate(`/game/${level.id}`)}
                    >
                      <span className={styles.levelNum}>{i + 1}</span>
                      <span className={styles.levelName}>{t(`level.${level.id}`)}</span>
                      {p && (
                        <span className={styles.levelStars}>
                          {'★'.repeat(p.stars)}{'☆'.repeat(3 - p.stars)}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
      <button className={styles.backBtn} onClick={() => navigate('/')}>{t('levelselect.back')}</button>
    </div>
  );
}
