import type { PropReq } from './scatter';
import { SALT_ROAD_CHAPTER, SALT_ROAD_PALETTES, type Chapter } from './content/saltroad.ts';

/**
 * Palette and prop kit for the Gale wing. Each room keeps its own colors and
 * a prop mix that is not a copy of the shared room-kind kits. An area with no
 * entry here uses the room-kind palette and kit.
 */

export type RoomPalette = {
  bg: number;
  fog: number;
  sun: number;
  sunInt: number;
  hemiSky: number;
  hemiGround: number;
  ember: number;
  shaftHex: number;
  floor: number;
  outer: number;
};

export const AREA_DRESS: Readonly<Record<string, RoomPalette>> = {
  'gale-aerie': {
    bg: 0x0e1c28,
    fog: 0x123044,
    sun: 0xb7f3ff,
    sunInt: 2.35,
    hemiSky: 0x7ee0ff,
    hemiGround: 0x1a2430,
    ember: 0x5ce1ff,
    shaftHex: 0x9af6ff,
    floor: 0xc5e6f2,
    outer: 0x1c3344,
  },
  'gale-loft': {
    bg: 0x142033,
    fog: 0x1a2840,
    sun: 0xffe7b0,
    sunInt: 2.5,
    hemiSky: 0xc7d6ff,
    hemiGround: 0x243028,
    ember: 0xffd27a,
    shaftHex: 0xfff1c4,
    floor: 0xf3e6c4,
    outer: 0x3a4634,
  },
  'saltglass-cache': {
    bg: 0x1a1428,
    fog: 0x221832,
    sun: 0xf0c8ff,
    sunInt: 2.05,
    hemiSky: 0xd0a0e8,
    hemiGround: 0x2a2030,
    ember: 0xe080ff,
    shaftHex: 0xf0c0ff,
    floor: 0xe4d0ee,
    outer: 0x2a2438,
  },
};

export const AREA_KITS: Readonly<Record<string, readonly PropReq[]>> = {
  'gale-aerie': [
    { kind: 'obelisk', count: 2, radius: 0.85 },
    { kind: 'banner', count: 8, radius: 0.45 },
    { kind: 'crystal_cluster', count: 6, radius: 0.55 },
    { kind: 'chain_post', count: 6, radius: 0.35 },
    { kind: 'reed', count: 10, radius: 0.25 },
  ],
  'gale-loft': [
    { kind: 'arch', count: 2, radius: 1.2 },
    { kind: 'lily', count: 10, radius: 0.3 },
    { kind: 'candle_rack', count: 4, radius: 0.4 },
    { kind: 'rune_stone', count: 4, radius: 0.4 },
    { kind: 'reed', count: 8, radius: 0.25 },
  ],
  'saltglass-cache': [
    { kind: 'crystal_cluster', count: 8, radius: 0.55 },
    { kind: 'gravestone', count: 4, radius: 0.45 },
    { kind: 'statue', count: 2, radius: 0.8 },
    { kind: 'bones', count: 8, radius: 0.3 },
    { kind: 'candle_rack', count: 4, radius: 0.4 },
  ],
};

/** One foe of a room's second wave, in room coordinates (normal-size room, in front of solids). */
export type WaveFoe = { kind: 'swooper'; x: number; z: number; elite: boolean };

/**
 * A second wave for a named-elite room: spawned once, the first time the room's opening pack is
 * all down (card #124, Kyle 2026-12-04: "add a second swooper wave"). The room clears only after
 * this wave falls too. src/core/roomwaves.ts decides when it spawns.
 * gale-aerie: 7 elite swoopers. One swooper wave plateaus near 20 s (13-22 s for 4-8 elites), so
 * Kyle (2026-12-04 19:36 ET, superseding his 11:16 ET 15-25 s band) added a third wave
 * (AREA_THIRD_WAVE) and moved gale-aerie back to the 25-45 s named-elite band.
 */
export const AREA_SECOND_WAVE: Readonly<Record<string, readonly WaveFoe[]>> = {
  'gale-aerie': [
    { kind: 'swooper', x: -3.2, z: -3.6, elite: true },
    { kind: 'swooper', x: 3.2, z: -3.6, elite: true },
    { kind: 'swooper', x: 0, z: -2.2, elite: true },
    { kind: 'swooper', x: -4.4, z: -1.0, elite: true },
    { kind: 'swooper', x: 4.4, z: -1.0, elite: true },
    { kind: 'swooper', x: -1.8, z: -5.0, elite: true },
    { kind: 'swooper', x: 1.8, z: -5.0, elite: true },
    // wave-end
  ],
};

/**
 * A third wave for a named-elite room: spawned once, the first time the second wave is all down
 * (card #124, Kyle 2026-12-04 19:36 ET: "Add one swooper wave and move gale-aerie to the 25-45 s
 * named-elite band"). Its swoopers stand on the second wave's spots, which the knight already
 * reaches, so the wave cannot bring back the #124 stall. src/core/roomwaves.ts decides when it spawns.
 */
export const AREA_THIRD_WAVE: Readonly<Record<string, readonly WaveFoe[]>> = {
  'gale-aerie': [
    { kind: 'swooper', x: -3.2, z: -3.6, elite: true },
    { kind: 'swooper', x: 3.2, z: -3.6, elite: true },
    { kind: 'swooper', x: 0, z: -2.2, elite: true },
    { kind: 'swooper', x: -4.4, z: -1.0, elite: true },
    { kind: 'swooper', x: 4.4, z: -1.0, elite: true },
    { kind: 'swooper', x: -1.8, z: -5.0, elite: true },
    { kind: 'swooper', x: 1.8, z: -5.0, elite: true },
    // wave3-end
  ],
};

/** Curated foes for the new rooms. The loft is a rest room and stays empty. */
export const AREA_SQUADS: Readonly<Record<string, readonly string[]>> = {
  'gale-aerie': ['harrier', 'swooper', 'caster', 'swooper'],
  'saltglass-cache': ['burrower', 'charger', 'splitter'],
};

/**
 * Foes added after an area's AREA_SQUADS lineup, taking the next squad spots (card #93, Kyle
 * 2026-12-04: saltglass-cache becomes burrower, charger, splitter, burrower, splitter so it lands in
 * the 12-25 s standard band; the fifth foe falls back to spot 0). rooms.ts rolls them on a side
 * generator so the run's shared room RNG, and every later room, draws exactly as before.
 */
export const AREA_SQUAD_ADDS: Readonly<Record<string, readonly string[]>> = {
  'saltglass-cache': ['burrower', 'splitter'],
};

/**
 * Per-area squad spot overrides, keyed by squad index (card #93, Kyle 2026-12-04). The shared fourth
 * spot (0.2,-6.8) is never reached in saltglass-cache on FL-2, so that room alone moves it to
 * (1.5,-3.7), nudged from Kyle's (1.6,-3.8) so all six seeds land in band (12.0-15.4 s) once the
 * courtyard fodder was dropped. gale-aerie keeps the shared spot.
 */
export const AREA_SQUAD_SPOTS: Readonly<Record<string, Readonly<Record<number, readonly [number, number]>>>> = {
  'saltglass-cache': { 3: [1.5, -3.7] },
};

/**
 * Extra weak fodder (skeleton/mite, placed after the rules.extraFoes fodder in rooms.ts) per area
 * (card #93, Kyle 2026-12-04: weak enemies only for forge, accepted short of the band; courtyard gets
 * none because the harness starts every run there and any courtyard foe shifts every pinned measurement).
 * Rolled on the same side generator as AREA_SQUAD_ADDS, so the shared room RNG is untouched.
 */
export const AREA_EXTRA_FODDER: Readonly<Record<string, number>> = {
  forge: 2,
};

/** The palette for a room of any region: the table above, then the Salt Road's chapter palettes. */
export function paletteFor(areaId: string): RoomPalette | undefined {
  const own = AREA_DRESS[areaId];
  if (own) return own;
  const chapter = (SALT_ROAD_CHAPTER as Readonly<Record<string, Chapter | undefined>>)[areaId];
  return chapter ? SALT_ROAD_PALETTES[chapter] : undefined;
}
