import type { LevelDef } from '../types';

/** Racing mode: top-down scroll, typing accelerates car.
 *  Same engine core; racing-specific behavior (track scroll, lane changes)
 *  configured via level settings. This file is a hook for future racing-unique rendering. */
export function createRacingLevel(level: LevelDef): LevelDef {
  return { ...level, mode: 'racing' };
}
