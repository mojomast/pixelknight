/** Seed-stable stand-in for the retired 5-room blueprint draw. */

import type { SeededRng } from '../rng';
import type { RoomKind } from './types';

/**
 * Consume exactly the rng.shuffle draws the old 5-room blueprint draw used to make.
 * The 5-room path is dead; this keeps existing and Daily Seeds on the same stream.
 */
export function advanceLegacyRoomRolls(rng: SeededRng, index: number): void {
  const nextIndex = index + 1;
  if (nextIndex >= 4) return;

  let pool: RoomKind[];
  if (nextIndex === 1) pool = ['crypt', 'puzzle', 'forge', 'well'];
  else if (nextIndex === 2) pool = ['forge', 'sanctuary', 'crypt', 'well'];
  else pool = ['elite', 'sanctuary', 'forge', 'well'];

  rng.shuffle(pool);
}
