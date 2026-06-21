import type { LevelDef } from '../types';

/** Chase mode: thief runs right, player chases by typing words to boost.
 *  Same engine core; chase-specific behavior (boost, obstacles) configured
 *  via level settings. This file is a hook for future chase-unique rendering. */
export function createChaseLevel(level: LevelDef): LevelDef {
  return { ...level, mode: 'chase' };
}
