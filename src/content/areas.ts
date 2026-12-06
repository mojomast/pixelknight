import type { RoomKind } from '../core/types.ts';
import type { SaltRoadAreaId } from './saltroad.ts';

/**
 * Fixed lock-and-key graph for one run. The seed changes foes and offers,
 * not which verb opens which door, so a run cannot softlock.
 * Placeholder layout, not locked in SPEC.md.
 *
 * Critical path: Courtyard → Cloister (Phase) → Ash Crypt (Climb)
 * → Forge → Rookery (Grapple) → Sanctum.
 * Optional wings: Cinder Foundry (Climb off Forge, shortcut to Vault),
 * Sunken Undercroft (Phase off Cloister, shortcut to Sanctuary), Bell Chain
 * Spire (Grapple off Belfry, shortcut to Gauntlet), and Ossuary Garden
 * (Grapple off Crypt, shortcut to Vault). Each has a landmark, a quiet room,
 * a secret and a far-side shortcut; the Spire hosts a second Seneschal.
 * Gale wing (Phase, off the Pearl Airlock): Gale Aerie, Windrelight Loft,
 * and Saltglass Cache behind an optional Hook gate.
 */

/** Rooms of the Sunlit Keep (the original 26-area region). The Salt Road's ids are in saltroad.ts. */
export type KeepAreaId =
  | 'courtyard'
  | 'cloister'
  | 'forge'
  | 'crypt'
  | 'rookery'
  | 'belfry'
  | 'sanctum'
  | 'sanctuary'
  | 'vault'
  | 'well'
  | 'gauntlet'
  | 'cinder-foundry'
  | 'cinder-cooling'
  | 'cinder-cache'
  | 'sunken-undercroft'
  | 'sunken-mosaic'
  | 'sunken-cache'
  | 'bell-spire'
  | 'bell-chapel'
  | 'bell-cache'
  | 'ossuary-garden'
  | 'ossuary-memorial'
  | 'ossuary-cache'
  | 'gale-aerie'
  | 'gale-loft'
  | 'saltglass-cache';

export type AreaId = KeepAreaId | SaltRoadAreaId;

export type Dir = 'n' | 'e' | 's' | 'w';
export type Verb = 'phase' | 'climb' | 'grapple';
export type Gate = 'open' | Verb | 'shortcut';
export type Squad = 'default' | 'empty' | 'seneschal' | 'bulwark' | 'lancer' | 'chanter';

export type Link = {
  dir: Dir;
  to: AreaId;
  gate: Gate;
  shortcut?: string;
  /** Clearing this room opens the shortcut from the far side. */
  opens?: boolean;
};

export type AreaDef = {
  id: AreaId;
  kind: RoomKind;
  col: number;
  row: number;
  size: 'normal' | 'large' | 'grand';
  title: string;
  /** Area-card subtitle shown when the player enters. */
  subtitle: string;
  /** Designed intensity 0..1 for the pacing director. */
  intensity: number;
  /** Safe room. Omitted means foes may spawn. */
  rest?: true;
  /** Theme id keyed in THEMES; omitted plays the default courtyard theme. */
  theme?: string;
  landmark: string;
  links: Link[];
  grant?: Verb;
  shrine?: boolean;
  secret?: 'health' | 'stamina';
  squad: Squad;
  boss?: boolean;
  miniboss?: boolean;
  fogNear: number;
  fogFar: number;
  fill: number;
};

export const AREAS: readonly AreaDef[] = [
  {
    id: 'courtyard', kind: 'courtyard', col: 2, row: 2, size: 'large', title: 'Sunlit Courtyard', squad: 'default',
    intensity: 0.15, subtitle: 'Allied banners stir around the old sundial', theme: 'courtyard',
    landmark: 'Sundial of allied banners', shrine: true, fogNear: 18, fogFar: 54, fill: 0xffe0a8,
    links: [
      { dir: 'e', to: 'cloister', gate: 'open' },
      { dir: 'n', to: 'forge', gate: 'open' },
      { dir: 'w', to: 'crypt', gate: 'phase' },
      { dir: 's', to: 'sanctuary', gate: 'open' },
    ],
  },
  {
    id: 'cloister', kind: 'crypt', col: 3, row: 2, size: 'large', title: 'Flooded Cloister', squad: 'default',
    intensity: 0.22, subtitle: 'The drowned bell tolls beneath still water', theme: 'cloister',
    landmark: 'Drowned bell tower', grant: 'phase', fogNear: 14, fogFar: 42, fill: 0x9fd0ff,
    links: [
      { dir: 'w', to: 'courtyard', gate: 'open' },
      { dir: 'e', to: 'well', gate: 'open' },
      { dir: 'n', to: 'belfry', gate: 'shortcut', shortcut: 'belfry-drop' },
      { dir: 's', to: 'sunken-undercroft', gate: 'phase' },
    ],
  },
  {
    id: 'well', kind: 'well', col: 4, row: 2, size: 'normal', title: 'Moonwell', squad: 'default',
    intensity: 0.05, rest: true, subtitle: 'Moonlight gathers in a pact-deep pool', theme: 'well',
    landmark: 'Moonlit pact pool', fogNear: 16, fogFar: 46, fill: 0xb7c8ff,
    links: [
      { dir: 'w', to: 'cloister', gate: 'open' },
      { dir: 'n', to: 'gauntlet', gate: 'open' },
    ],
  },
  {
    id: 'forge', kind: 'forge', col: 2, row: 1, size: 'large', title: 'Magma Forge', squad: 'lancer',
    intensity: 0.38, subtitle: 'A crucible rains fire over the anvils', theme: 'forge',
    landmark: 'Suspended magma crucible', fogNear: 12, fogFar: 40, fill: 0xff9955,
    links: [
      { dir: 's', to: 'courtyard', gate: 'open' },
      { dir: 'n', to: 'rookery', gate: 'climb' },
      { dir: 'e', to: 'gauntlet', gate: 'shortcut', shortcut: 'gauntlet-forge' },
      { dir: 'w', to: 'cinder-foundry', gate: 'climb' },
    ],
  },
  {
    id: 'crypt', kind: 'crypt', col: 0, row: 2, size: 'normal', title: 'Ash Crypt', squad: 'bulwark',
    intensity: 0.35, subtitle: 'An ash-sealed king dreams beneath stone', theme: 'crypt',
    landmark: 'Ash-sealed king effigy', grant: 'climb', fogNear: 10, fogFar: 34, fill: 0x6a88c8,
    links: [
      { dir: 'e', to: 'courtyard', gate: 'open' },
      { dir: 'n', to: 'sanctum', gate: 'grapple' },
      { dir: 's', to: 'ossuary-garden', gate: 'grapple' },
    ],
  },
  {
    id: 'rookery', kind: 'elite', col: 2, row: 0, size: 'large', title: 'Lantern Rookery', squad: 'empty',
    intensity: 0.72, subtitle: 'Lantern rooks watch from their high perch', theme: 'rookery',
    landmark: 'Lantern rook perch', grant: 'grapple', secret: 'stamina', fogNear: 20, fogFar: 58, fill: 0xd8c0ff,
    links: [
      { dir: 's', to: 'forge', gate: 'open' },
      { dir: 'e', to: 'belfry', gate: 'grapple' },
    ],
  },
  {
    id: 'belfry', kind: 'elite', col: 3, row: 0, size: 'large', title: 'Chain Belfry', squad: 'seneschal',
    intensity: 0.75, subtitle: 'Broken chains silence the great carillon', theme: 'belfry',
    landmark: 'Broken chain carillon', miniboss: true, fogNear: 12, fogFar: 38, fill: 0xc080ff,
    links: [
      { dir: 'w', to: 'rookery', gate: 'open' },
      { dir: 's', to: 'cloister', gate: 'shortcut', shortcut: 'belfry-drop', opens: true },
      { dir: 'e', to: 'bell-spire', gate: 'grapple' },
    ],
  },
  {
    id: 'sanctum', kind: 'boss', col: 0, row: 1, size: 'grand', title: "Sovereign's Sanctum", squad: 'default',
    intensity: 1, subtitle: 'The obsidian throne waits beyond the chains', theme: 'sanctum',
    landmark: 'Sovereign obsidian throne', boss: true, fogNear: 14, fogFar: 44, fill: 0xffb070,
    links: [
      { dir: 's', to: 'crypt', gate: 'open' },
    ],
  },
  {
    id: 'sanctuary', kind: 'sanctuary', col: 2, row: 3, size: 'normal', title: 'Lantern Sanctuary', squad: 'default',
    intensity: 0.05, rest: true, subtitle: 'An evergreen hearth keeps the dark at bay', theme: 'sanctuary',
    landmark: 'Evergreen lantern hearth', shrine: true, fogNear: 18, fogFar: 52, fill: 0xb0ffd0,
    links: [
      { dir: 'n', to: 'courtyard', gate: 'open' },
      { dir: 'w', to: 'vault', gate: 'phase' },
      { dir: 's', to: 'sunken-cache', gate: 'shortcut', shortcut: 'undercroft-sanctuary' },
    ],
  },
  {
    id: 'vault', kind: 'puzzle', col: 1, row: 3, size: 'normal', title: 'Plate Vault', squad: 'default',
    intensity: 0.18, subtitle: 'Four sun plates guard a hidden promise', theme: 'vault',
    landmark: 'Four-plate sun lock', secret: 'health', fogNear: 16, fogFar: 46, fill: 0xffe2a0,
    links: [
      { dir: 'e', to: 'sanctuary', gate: 'open' },
      { dir: 'n', to: 'cinder-cache', gate: 'shortcut', shortcut: 'cinder-vault' },
      { dir: 's', to: 'ossuary-cache', gate: 'shortcut', shortcut: 'ossuary-vault' },
    ],
  },
  {
    id: 'gauntlet', kind: 'elite', col: 4, row: 1, size: 'large', title: 'Obsidian Gauntlet', squad: 'chanter',
    intensity: 0.78, subtitle: 'Blades of obsidian line the trial arcade', theme: 'gauntlet',
    landmark: 'Obsidian blade arcade', fogNear: 11, fogFar: 36, fill: 0xb070e0,
    links: [
      { dir: 's', to: 'well', gate: 'open' },
      { dir: 'w', to: 'forge', gate: 'shortcut', shortcut: 'gauntlet-forge', opens: true },
      { dir: 'e', to: 'bell-cache', gate: 'shortcut', shortcut: 'spire-gauntlet' },
    ],
  },
  {
    id: 'cinder-foundry', kind: 'forge', col: 1, row: 1, size: 'grand', title: 'Cinder Foundry', squad: 'lancer',
    intensity: 0.55, subtitle: 'Cinder hammers fall in a fiery cascade',
    landmark: 'Cinder hammer waterfall', fogNear: 13, fogFar: 43, fill: 0xff6f3d,
    links: [
      { dir: 'e', to: 'forge', gate: 'open' },
      { dir: 'n', to: 'cinder-cooling', gate: 'open' },
      { dir: 's', to: 'cinder-cache', gate: 'open' },
    ],
  },
  {
    id: 'cinder-cooling', kind: 'puzzle', col: 1, row: 0, size: 'normal', title: 'Cooling Gallery', squad: 'default',
    intensity: 0.03, rest: true, subtitle: 'Warm crucibles rest in a verdant garden',
    landmark: 'Cooling crucible garden', shrine: true, fogNear: 17, fogFar: 49, fill: 0x8fd8c8,
    links: [
      { dir: 's', to: 'cinder-foundry', gate: 'open' },
    ],
  },
  {
    id: 'cinder-cache', kind: 'forge', col: 1, row: 2, size: 'normal', title: 'Ember Reliquary', squad: 'lancer',
    intensity: 0.5, subtitle: 'A hidden ember glows behind the cinders',
    landmark: 'Hidden ember reliquary', secret: 'health', fogNear: 10, fogFar: 32, fill: 0xe89a62,
    links: [
      { dir: 'n', to: 'cinder-foundry', gate: 'open' },
      { dir: 's', to: 'vault', gate: 'shortcut', shortcut: 'cinder-vault', opens: true },
    ],
  },
  {
    id: 'sunken-undercroft', kind: 'crypt', col: 3, row: 3, size: 'grand', title: 'Sunken Undercroft', squad: 'bulwark',
    intensity: 0.38, subtitle: 'A sunken saint keeps vigil in the nave',
    landmark: 'Sunken saint nave', fogNear: 12, fogFar: 38, fill: 0x629bb5,
    links: [
      { dir: 'n', to: 'cloister', gate: 'open' },
      { dir: 's', to: 'sunken-mosaic', gate: 'open' },
    ],
  },
  {
    id: 'sunken-mosaic', kind: 'puzzle', col: 3, row: 4, size: 'large', title: 'Tide Mosaic', squad: 'default',
    intensity: 0.02, rest: true, subtitle: 'The tide holds a mosaic beneath its glass',
    landmark: 'Tide-locked mosaic', fogNear: 18, fogFar: 50, fill: 0x83c6d9,
    links: [
      { dir: 'n', to: 'sunken-undercroft', gate: 'open' },
      { dir: 'w', to: 'sunken-cache', gate: 'open' },
    ],
  },
  {
    id: 'sunken-cache', kind: 'crypt', col: 2, row: 4, size: 'normal', title: 'Pearl Airlock', squad: 'bulwark',
    intensity: 0.45, subtitle: 'Pearls mark a pocket of borrowed air',
    landmark: 'Pearl airlock cache', secret: 'stamina', fogNear: 11, fogFar: 35, fill: 0x78b7a9,
    links: [
      { dir: 'e', to: 'sunken-mosaic', gate: 'open' },
      { dir: 'n', to: 'sanctuary', gate: 'shortcut', shortcut: 'undercroft-sanctuary', opens: true },
      { dir: 's', to: 'gale-aerie', gate: 'open' },
    ],
  },
  {
    id: 'bell-spire', kind: 'elite', col: 4, row: 0, size: 'grand', title: 'Bell Chain Spire', squad: 'seneschal',
    intensity: 0.85, subtitle: 'A chain skybridge crosses the open clouds',
    landmark: 'Bell chain skybridge', miniboss: true, fogNear: 19, fogFar: 57, fill: 0xd5b5ff,
    links: [
      { dir: 'w', to: 'belfry', gate: 'open' },
      { dir: 'e', to: 'bell-chapel', gate: 'open' },
    ],
  },
  {
    id: 'bell-chapel', kind: 'sanctuary', col: 5, row: 0, size: 'normal', title: 'Silent Clapper Chapel', squad: 'default',
    intensity: 0.04, rest: true, subtitle: 'A silent clapper hangs in candlelight',
    landmark: 'Silent clapper chapel', shrine: true, fogNear: 20, fogFar: 60, fill: 0xc7e5ff,
    links: [
      { dir: 'w', to: 'bell-spire', gate: 'open' },
      { dir: 's', to: 'bell-cache', gate: 'open' },
    ],
  },
  {
    id: 'bell-cache', kind: 'courtyard', col: 5, row: 1, size: 'normal', title: 'Cloudbound Rope Cache', squad: 'chanter',
    intensity: 0.48, subtitle: 'Coiled ropes rest above the drifting clouds',
    landmark: 'Cloudbound rope cache', secret: 'stamina', fogNear: 15, fogFar: 45, fill: 0xa8c8e8,
    links: [
      { dir: 'n', to: 'bell-chapel', gate: 'open' },
      { dir: 'w', to: 'gauntlet', gate: 'shortcut', shortcut: 'spire-gauntlet', opens: true },
    ],
  },
  {
    id: 'ossuary-garden', kind: 'courtyard', col: 0, row: 3, size: 'grand', title: 'Ossuary Garden', squad: 'bulwark',
    intensity: 0.4, subtitle: 'Boneflowers bloom in the quiet conservatory',
    landmark: 'Boneflower conservatory', fogNear: 14, fogFar: 44, fill: 0xb8d79a,
    links: [
      { dir: 'n', to: 'crypt', gate: 'open' },
      { dir: 's', to: 'ossuary-memorial', gate: 'open' },
    ],
  },
  {
    id: 'ossuary-memorial', kind: 'courtyard', col: 0, row: 4, size: 'large', title: 'White Root Memorial', squad: 'empty',
    intensity: 0.01, rest: true, subtitle: 'White roots cradle the names of the lost',
    landmark: 'White root memorial', shrine: true, fogNear: 19, fogFar: 55, fill: 0xe2dbc0,
    links: [
      { dir: 'n', to: 'ossuary-garden', gate: 'open' },
      { dir: 'e', to: 'ossuary-cache', gate: 'open' },
    ],
  },
  {
    id: 'ossuary-cache', kind: 'crypt', col: 1, row: 4, size: 'normal', title: 'Marrow Glass Cache', squad: 'chanter',
    intensity: 0.52, subtitle: 'Marrow glass glimmers around a hidden cache',
    landmark: 'Marrow glass cache', secret: 'health', fogNear: 9, fogFar: 30, fill: 0xc8a8b8,
    links: [
      { dir: 'w', to: 'ossuary-memorial', gate: 'open' },
      { dir: 'n', to: 'vault', gate: 'shortcut', shortcut: 'ossuary-vault', opens: true },
    ],
  },
  {
    id: 'gale-aerie', kind: 'elite', col: 2, row: 5, size: 'normal', title: 'Gale Aerie', squad: 'default',
    intensity: 0.68, subtitle: 'A stormglass nest hangs in the open wind', theme: 'gale-aerie',
    landmark: 'Stormglass rook nest', miniboss: true, fogNear: 16, fogFar: 50, fill: 0x8ee7ff,
    links: [
      { dir: 'n', to: 'sunken-cache', gate: 'open' },
      { dir: 'e', to: 'gale-loft', gate: 'open' },
      { dir: 'w', to: 'saltglass-cache', gate: 'grapple' },
    ],
  },
  {
    id: 'gale-loft', kind: 'puzzle', col: 3, row: 5, size: 'normal', title: 'Windrelight Loft', squad: 'empty',
    intensity: 0.07, rest: true, subtitle: 'A quiet desk keeps the gale dash ready', theme: 'gale-loft',
    landmark: 'Windrelight reading desk', shrine: true, fogNear: 18, fogFar: 52, fill: 0xffe3a4,
    links: [
      { dir: 'w', to: 'gale-aerie', gate: 'open' },
    ],
  },
  {
    id: 'saltglass-cache', kind: 'crypt', col: 1, row: 5, size: 'normal', title: 'Saltglass Cache', squad: 'default',
    intensity: 0.44, subtitle: 'Saltglass hides a locket behind the hook', theme: 'saltglass-cache',
    landmark: 'Saltglass heart casket', secret: 'stamina', fogNear: 10, fogFar: 32, fill: 0xe7b6ff,
    links: [
      { dir: 'e', to: 'gale-aerie', gate: 'open' },
    ],
  },
];

/**
 * Target fight length per standard room, in seconds (card #71). Standard rooms are the ones whose kind
 * band is standard (crypt onward); the point inside the band is scaled by the room's designed
 * `intensity`, linear from 12 s at 0.35 (`crypt`, the first standard room) to 25 s at 0.55
 * (`cinder-foundry`), rounded to the nearest second. PLACEHOLDER proportions: an owner may move any
 * number without touching code.
 *
 * `courtyard` and `cloister` are deliberately absent: Kyle, 2026-12-05 09:51 ET (card #163) gave the
 * opening rooms their own ramp band, 2.5-11 s, so they have no per-room target inside 12-25 s.
 */
export const FIGHT_TARGET_S: Readonly<Record<string, number>> = {
  crypt: 12, forge: 14, 'sunken-undercroft': 14, 'ossuary-garden': 15,
  'saltglass-cache': 18, 'sunken-cache': 19, 'bell-cache': 20,
  'cinder-cache': 22, 'ossuary-cache': 23, 'cinder-foundry': 25,
};
