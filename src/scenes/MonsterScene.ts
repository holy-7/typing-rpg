import type { LevelDef } from '../types';

/** Monster mode: side-scroll, enemies approach from right, type words to attack.
 *  This is the default engine mode. No additional scene-specific logic needed. */
export function createMonsterLevel(level: LevelDef): LevelDef {
  return { ...level, mode: 'monster' };
}
