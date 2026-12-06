// Extra waves that spawn when a room's foes are all down (card #124 moved them out of game.ts).
// Pure: game.ts asks nextRoomWave() once the room is otherwise clear and spawns what it returns.
//  - An area's own second wave (AREA_SECOND_WAVE, e.g. gale-aerie's elite swoopers) comes first,
//    once, and never on a revisit of a cleared area; its third wave (AREA_THIRD_WAVE) follows the
//    same way once the second wave is down.
//  - The Swarm Pact oath then adds one more pack in courtyard, crypt, forge and elite rooms.
import type { EnemyKind } from '../enemy';
import type { RoomKind } from './types';
import { AREA_SECOND_WAVE, AREA_THIRD_WAVE } from '../areadress.ts';

export type WaveSpawn = readonly [kind: EnemyKind, x: number, z: number, elite: boolean];
export type RoomWave = { wave: number; foes: readonly WaveSpawn[]; banner: string };
export type RoomWaveInput = { areaId?: string; kind: RoomKind; wave: number; swarm: boolean; areaCleared: boolean };

const SWARM_KINDS: readonly RoomKind[] = ['courtyard', 'crypt', 'forge', 'elite'];
const SWARM_BANNER = 'Swarm Pact — the next pack heard the first fall.';
const AREA_BANNER = 'More swoopers ride the gale into the nest.';
const AREA_THIRD_BANNER = 'The storm sends its last swoopers down.';

function swarmPack(kind: RoomKind): WaveSpawn[] {
  if (kind === 'elite') return [['shade', -2.2, -3.2, true], ['moth', 2.4, -4.4, false]];
  if (kind === 'forge') return [['moth', -2.1, -4.2, false], ['wisp', 2.2, -5.1, false]];
  if (kind === 'crypt') return [['shade', 0.2, -3.4, false], ['skeleton', 3.1, -4.6, false]];
  return [['shade', -2.2, -2.4, false], ['beetle', 2.4, -3.2, false]];
}

/** The wave to spawn now that the room is otherwise clear, or null when the room may clear. */
export function nextRoomWave(input: RoomWaveInput): RoomWave | null {
  const area = input.areaId ? AREA_SECOND_WAVE[input.areaId] : undefined;
  if (area && input.wave === 0 && !input.areaCleared) {
    return { wave: 1, foes: area.map((f) => [f.kind, f.x, f.z, f.elite] as const), banner: AREA_BANNER };
  }
  const third = input.areaId ? AREA_THIRD_WAVE[input.areaId] : undefined;
  if (area && third && input.wave === 1 && !input.areaCleared) {
    return { wave: 2, foes: third.map((f) => [f.kind, f.x, f.z, f.elite] as const), banner: AREA_THIRD_BANNER };
  }
  const swarmAt = area ? (third ? 2 : 1) : 0;
  if (input.wave === swarmAt && input.swarm && SWARM_KINDS.includes(input.kind)) {
    return { wave: swarmAt + 1, foes: swarmPack(input.kind), banner: SWARM_BANNER };
  }
  return null;
}
