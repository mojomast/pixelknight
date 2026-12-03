// Room plan: what a room is called, what it pays, and which foes stand where.
// Pure data and rules, no three.js. The mesh side (rooms.ts) consumes ROOM_SPAWNS.
import type { RoomKind } from './core/types.ts';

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

export type SpawnEntry = { kind: SpawnKind; x: number; z: number; elite?: boolean };

/** A ring of 3 to 5 mites; the count is drawn from the build rng when the pack is emitted. */
export type RoomSpawn = SpawnEntry | { pack: 'mite'; cx: number; cz: number };

/**
 * Static foes per room kind, in spawn order. Coordinates are in unscaled room units
 * (the builder multiplies by the room's spawn scale).
 * The level-gated extras stay in rooms.ts, after the table: crypt beetle and forge golem
 * (both only when blueprint.index >= 2). Sanctuary and well spawn nothing here.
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
  ],
  forge: [
    { kind: 'beetle', x: -1.8, z: -2.5 },
    { kind: 'wisp', x: -2.8, z: -5.8 },
    { kind: 'wisp', x: 2.8, z: -5.8 },
    { kind: 'gargoyle', x: -9.2, z: -6.5 },
    { pack: 'mite', cx: 0, cz: 1.8 },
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
