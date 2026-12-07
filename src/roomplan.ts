// Room plan: what a room is called, what it pays, and which foes stand where.
// Pure data and rules, no three.js. The mesh side (rooms.ts) consumes ROOM_SPAWNS.
import type { RoomKind } from './core/types.ts';
import type { SeededRng } from './rng.ts';

export type RoomRules = {
  swarm: boolean;
  thickShell: boolean;
  ashWarden: boolean;
  foeHp?: number;
  eliteChance?: number;
  remix?: boolean;
  extraFoes?: number;
};

export type RoomReward = 'heal' | 'shards' | 'boss';

export function roomTitle(kind: RoomKind): string {
  switch (kind) {
    case 'courtyard': return 'Sunlit Courtyard';
    case 'crypt': return 'Flooded Cloister';
    case 'forge': return 'Magma Forge';
    case 'puzzle': return 'Vault of the Plate';
    case 'sanctuary': return 'Lantern Sanctuary';
    case 'elite': return 'Obsidian Gauntlet';
    case 'boss': return "Sovereign's Sanctum";
    case 'well': return 'Moonwell';
  }
}

export function roomRewardMeta(kind: RoomKind): { reward: RoomReward; label: string } {
  switch (kind) {
    case 'puzzle': return { reward: 'heal', label: 'Crate Vault · Heal' };
    case 'sanctuary': return { reward: 'heal', label: 'Campfire · Heal' };
    case 'forge': return { reward: 'shards', label: 'Magma Arena · Shards' };
    case 'elite': return { reward: 'shards', label: 'Elite Trial · 35 Shards' };
    case 'boss': return { reward: 'boss', label: 'Final Boss · Sovereign' };
    case 'well': return { reward: 'shards', label: 'Moonwell · Boon or Seal' };
    default: return { reward: 'shards', label: 'Combat · Shards' };
  }
}

/** Foe kinds the static per-kind tables use (a subset of EnemyKind in enemy.ts, which this pure module may not import). */
export type SpawnKind = 'beetle' | 'skeleton' | 'wisp' | 'golem' | 'boss' | 'gargoyle' | 'sentinel' | 'hexer';

/** `whenIndex`: only spawned when the blueprint index (rooms cleared in the run) is at least this. */
export type SpawnEntry = { kind: SpawnKind; x: number; z: number; elite?: boolean; whenIndex?: number };

/** A ring of 3 to 5 mites; the count is drawn from the build rng when the pack is emitted. */
export type RoomSpawn = SpawnEntry | { pack: 'mite'; cx: number; cz: number };

/** Mites in a pack: 3 to 5, exactly one rng draw. Call it where the pack entry sits so the stream advances identically. */
export function miteCount(rng: SeededRng): number {
  return 3 + Math.floor(rng.next() * 3);
}

/**
 * Static foes per room kind, in spawn order. Coordinates are in unscaled room units
 * (the builder multiplies by the room's spawn scale).
 * The level-gated extras are entries at the end of their arrays with `whenIndex: 2`
 * (crypt beetle, forge golem); use spawnPlan(kind, index) to get the entries for a room.
 * Sanctuary and well spawn nothing here.
 */
export const ROOM_SPAWNS: Partial<Record<RoomKind, readonly RoomSpawn[]>> = {
  courtyard: [
    { kind: 'beetle', x: -3.2, z: -0.4 },
    { kind: 'skeleton', x: 3.1, z: -0.8 },
    { kind: 'gargoyle', x: -9.4, z: -4.8 },
    { pack: 'mite', cx: 0, cz: -4.8 },
  ],
  crypt: [
    { kind: 'skeleton', x: -5.6, z: -0.6 },
    { kind: 'skeleton', x: 5.6, z: -0.6 },
    { kind: 'wisp', x: 0, z: -5.2 },
    { kind: 'hexer', x: 0, z: -7.2 },
    { kind: 'beetle', x: 3.6, z: -4.4, whenIndex: 2 },
  ],
  forge: [
    { kind: 'beetle', x: -1.8, z: -2.5 },
    { kind: 'wisp', x: -2.8, z: -5.8 },
    { kind: 'wisp', x: 2.8, z: -5.8 },
    { kind: 'gargoyle', x: -9.2, z: -6.5 },
    { pack: 'mite', cx: 0, cz: 1.8 },
    { kind: 'golem', x: 0, z: -4.2, whenIndex: 2 },
  ],
  puzzle: [
    { kind: 'beetle', x: -3.2, z: -1.2 },
    { kind: 'skeleton', x: -1.8, z: -4.8 },
    { kind: 'sentinel', x: -8.2, z: -6.4 },
  ],
  elite: [
    { kind: 'golem', x: 0, z: -2.6, elite: true },
    { kind: 'wisp', x: -4.2, z: -6.2 },
    { kind: 'wisp', x: 4.2, z: -6.2 },
    { kind: 'hexer', x: -6.3, z: -1.8 },
    { kind: 'sentinel', x: 6.3, z: -1.8 },
  ],
  boss: [
    { kind: 'boss', x: 0, z: -3.2, elite: false },
  ],
};

/** The entries a room of this kind spawns at this blueprint index, in table order. Does not mutate ROOM_SPAWNS. */
export function spawnPlan(kind: RoomKind, index: number): readonly RoomSpawn[] {
  return (ROOM_SPAWNS[kind] ?? []).filter((e) => !('whenIndex' in e) || e.whenIndex === undefined || index >= e.whenIndex);
}

/**
 * Per-room final-unit spawn offsets for grand rooms, keyed by area id then by the
 * entry's index in spawnPlan(kind, index) order. The shared layout stays clean for
 * normal rooms; only these two scaled-up spawns land inside a room fixture.
 */
export const GRAND_SPAWN_NUDGE: Readonly<Record<string, Readonly<Record<number, { dx: number; dz: number }>>>> = {
  // Scaled beetle lands at (-2.92,-3.88) in the pillar; +0.7 z clears the pillar's z -3.8 edge.
  'cinder-foundry': { 0: { dx: 0, dz: 0.7 } },
  // Scaled second skeleton lands at (9.09,-0.93) in the crystal; -0.8 x clears its x 8.9 edge.
  'sunken-undercroft': { 1: { dx: -0.8, dz: 0 } },
};

/**
 * Spawn offsets for normal-size rooms, same shape as GRAND_SPAWN_NUDGE (card #151; kept apart because
 * tests/pk-c117-spawn-nudge.test.mjs locks GRAND_SPAWN_NUDGE to the two grand rooms).
 * Card #151: this table is empty. An ossuary-cache nudge (hexer west, chanter east off the x 0 column) was written to
 * unblock a later element, then measured: with it the room stopped clearing on seed FL-2 (three guards left alive), so
 * it was removed rather than shipped. The element stays out of that room until the squad is moved properly.
 */
export const ROOM_SPAWN_NUDGE: Readonly<Record<string, Readonly<Record<number, { dx: number; dz: number }>>>> = {
};

/**
 * Offset for the blueprint.squad spawn (the chanter here) in final room units, keyed by area id (card #151).
 */
export const SQUAD_SPAWN_NUDGE: Readonly<Record<string, { dx: number; dz: number }>> = {
};

export function squadNudge(areaId: string | undefined): { dx: number; dz: number } | undefined {
  return areaId ? SQUAD_SPAWN_NUDGE[areaId] : undefined;
}

/** Offset in final (already scaled) room units for one spawn entry; zero when the room needs none. */
export function spawnNudge(areaId: string | undefined, entryIndex: number): { dx: number; dz: number } {
  return areaId ? (GRAND_SPAWN_NUDGE[areaId]?.[entryIndex] ?? ROOM_SPAWN_NUDGE[areaId]?.[entryIndex] ?? { dx: 0, dz: 0 }) : { dx: 0, dz: 0 };
}
