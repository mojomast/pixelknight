// Hand-laid room layouts: a small ASCII grid per room, parsed into collision boxes, hazards, doors,
// spawn points and named spots, and checked against the map-series rules in
// docs/pixel-knight/MAP-SERIES.md.
//
// Pure: no three.js, no DOM. src/rooms/authored.ts turns a parsed layout into meshes, and
// tests/pk-map-series.test.mjs runs the validator and a stuck-foe walk over every layout.
//
// One tile is TILE metres. Row 0 is north (−z), column 0 is west (−x); the room is centred on the
// origin. The outer ring of the grid is the room's shell: walls, void, and the door slots.
//
// Legend
//   #  wall, 2.75 m. Structure: the shell and load-bearing walls.
//   =  screen wall, 1.6 m. An interior partition the camera can see over.
//   :  low wall, 0.85 m. A parapet, a table, a pew: blocks walking, reads as cover.
//   _  void: outside the building. Blocks, draws nothing, may only touch walls.
//   o  pillar.  +  crate or rubble.  %  deep water (blocks).
//   .  floor.   ,  floor that may take loose dressing.   ~  shallow water.   ^  lava (burns).
//   N E S W  a two-tile door on that edge of the shell.
//   @ start (where a run begins in this room)   G verb grant   H shrine   ? secret   L landmark (3×3)
//   C campfire   A altar   K moonwell   X push crate   P plate   $ chest   * spare foe slot   t torch
//   r light shaft (visual only)
//   Foes: s skeleton  b beetle  i wisp  g golem  h hexer  n sentinel  y gargoyle  x mite pack
//         d shade  m moth  l lancer  u bulwark  c chanter  k caster  j charger  B boss  M seneschal

import { SALT_ROAD_LAYOUTS } from '../content/saltroad.ts';

export const TILE = 1.4;

export type LayoutDir = 'n' | 'e' | 's' | 'w';
export type Box = { minX: number; maxX: number; minZ: number; maxZ: number };
export type Pt = { x: number; z: number };
export type WallKind = 'wall' | 'screen' | 'low';

export const FOE_LETTERS: Readonly<Record<string, string>> = {
  s: 'skeleton', b: 'beetle', i: 'wisp', g: 'golem', h: 'hexer', n: 'sentinel', y: 'gargoyle',
  x: 'mite', d: 'shade', m: 'moth', l: 'lancer', u: 'bulwark', c: 'chanter', k: 'caster',
  j: 'charger', B: 'boss', M: 'seneschal',
};

const WALKABLE = new Set(['.', ',', '~', '^', '@', 'G', 'H', '?', 'L', 't', 'C', 'A', 'K', 'X', 'P', '$', '*', 'r', ...Object.keys(FOE_LETTERS)]);
const BLOCKING = new Set(['#', '=', ':', '_', 'o', '+', '%']);
const DOORS: Readonly<Record<string, LayoutDir>> = { N: 'n', E: 'e', S: 's', W: 'w' };
const SPOTS = ['@', 'G', 'H', '?', 'L', 'C', 'A', 'K', 'X', 'P', '$'] as const;
type SpotChar = (typeof SPOTS)[number];
export type SpotName = 'start' | 'grant' | 'shrine' | 'secret' | 'landmark' | 'campfire' | 'altar' | 'well' | 'crate' | 'plate' | 'chest';
const SPOT_NAME: Readonly<Record<SpotChar, SpotName>> = {
  '@': 'start', G: 'grant', H: 'shrine', '?': 'secret', L: 'landmark', C: 'campfire', A: 'altar', K: 'well', X: 'crate', P: 'plate', $: 'chest',
};

export type LayoutDoor = {
  dir: LayoutDir;
  /** Centre of the two door tiles, on the shell. */
  x: number;
  z: number;
  /** Where the exit pad sits: 1.55 m inside the shell's inner face, as in the box rooms. */
  pad: Pt;
  /** Where the knight appears when arriving through this door: 3.0 m inside the inner face. */
  entry: Pt;
};

export type ParsedLayout = {
  cols: number;
  rows: number;
  halfW: number;
  halfD: number;
  grid: readonly string[];
  /** Everything that stops a walker: walls of each height, void, pillars, crates, deep water. */
  solids: Box[];
  walls: { box: Box; kind: WallKind }[];
  pillars: Pt[];
  props: Pt[];
  water: Box[];
  deep: Box[];
  lava: Box[];
  clutter: Box[];
  torches: Pt[];
  shafts: Pt[];
  doors: Partial<Record<LayoutDir, LayoutDoor>>;
  foes: { kind: string; x: number; z: number }[];
  slots: Pt[];
  spots: Partial<Record<SpotName, Pt>>;
  /** Walkable box for clamping the knight and foes: the shell's inner faces, inset 0.8 m like the box rooms. */
  bounds: Box;
  /** Problems found while reading the text itself (bad characters, ragged rows, stray doors). */
  problems: string[];
};

const center = (c: number, r: number, cols: number, rows: number): Pt => ({
  x: (c + 0.5) * TILE - (cols * TILE) / 2,
  z: (r + 0.5) * TILE - (rows * TILE) / 2,
});

/** Turns runs of one character into as few boxes as possible: row runs first, then stacked runs merge. */
function mergeBoxes(grid: readonly string[], pick: (ch: string) => boolean): { c0: number; c1: number; r0: number; r1: number }[] {
  const open = new Map<string, { c0: number; c1: number; r0: number; r1: number }>();
  const done: { c0: number; c1: number; r0: number; r1: number }[] = [];
  for (let r = 0; r < grid.length; r += 1) {
    const row = grid[r]!;
    const runs: [number, number][] = [];
    for (let c = 0; c < row.length;) {
      if (!pick(row[c]!)) { c += 1; continue; }
      let e = c;
      while (e + 1 < row.length && pick(row[e + 1]!)) e += 1;
      runs.push([c, e]);
      c = e + 1;
    }
    const keys = new Set(runs.map(([a, b]) => `${a}:${b}`));
    for (const [key, rect] of open) {
      if (!keys.has(key)) { done.push(rect); open.delete(key); }
    }
    for (const [a, b] of runs) {
      const key = `${a}:${b}`;
      const prev = open.get(key);
      if (prev) prev.r1 = r;
      else open.set(key, { c0: a, c1: b, r0: r, r1: r });
    }
  }
  done.push(...open.values());
  return done;
}

export function parseLayout(text: string): ParsedLayout {
  const lines = text.split('\n');
  while (lines.length && lines[0]!.trim() === '') lines.shift();
  while (lines.length && lines[lines.length - 1]!.trim() === '') lines.pop();
  // Layouts are indented in source; the shared indent comes off. Void is '_', so no space is meaningful.
  const grid = lines.map((l) => l.trim());
  const problems: string[] = [];
  const rows = grid.length;
  const cols = Math.max(0, ...grid.map((l) => l.length));
  for (let r = 0; r < rows; r += 1) {
    if (grid[r]!.length !== cols) problems.push(`row ${r} is ${grid[r]!.length} wide, expected ${cols}`);
  }
  const padded = grid.map((l) => l.padEnd(cols, '_'));
  const halfW = (cols * TILE) / 2;
  const halfD = (rows * TILE) / 2;
  const toBox = (m: { c0: number; c1: number; r0: number; r1: number }, inset = 0): Box => ({
    minX: m.c0 * TILE - halfW + inset,
    maxX: (m.c1 + 1) * TILE - halfW - inset,
    minZ: m.r0 * TILE - halfD + inset,
    maxZ: (m.r1 + 1) * TILE - halfD - inset,
  });

  const walls: ParsedLayout['walls'] = [];
  for (const [ch, kind] of [['#', 'wall'], ['=', 'screen'], [':', 'low']] as const) {
    for (const m of mergeBoxes(padded, (x) => x === ch)) walls.push({ box: toBox(m), kind });
  }
  const voids = mergeBoxes(padded, (x) => x === '_').map((m) => toBox(m));
  const deep = mergeBoxes(padded, (x) => x === '%').map((m) => toBox(m));
  const water = mergeBoxes(padded, (x) => x === '~').map((m) => toBox(m));
  const lava = mergeBoxes(padded, (x) => x === '^').map((m) => toBox(m));
  const clutter = mergeBoxes(padded, (x) => x === ',').map((m) => toBox(m));

  const pillars: Pt[] = [];
  const props: Pt[] = [];
  const torches: Pt[] = [];
  const shafts: Pt[] = [];
  const foes: ParsedLayout['foes'] = [];
  const slots: Pt[] = [];
  const spots: ParsedLayout['spots'] = {};
  const doorTiles = new Map<LayoutDir, { c: number; r: number }[]>();
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      const ch = padded[r]![c]!;
      const p = center(c, r, cols, rows);
      if (!WALKABLE.has(ch) && !BLOCKING.has(ch) && !DOORS[ch]) problems.push(`unknown character '${ch}' at ${c},${r}`);
      if (ch === 'o') pillars.push(p);
      else if (ch === '+') props.push(p);
      else if (ch === 't') torches.push(p);
      else if (ch === 'r') shafts.push(p);
      else if (ch === '*') slots.push(p);
      else if (FOE_LETTERS[ch]) foes.push({ kind: FOE_LETTERS[ch]!, ...p });
      else if (DOORS[ch]) {
        const dir = DOORS[ch]!;
        const onEdge = (dir === 'n' && r === 0) || (dir === 's' && r === rows - 1) || (dir === 'w' && c === 0) || (dir === 'e' && c === cols - 1);
        if (!onEdge) problems.push(`door '${ch}' at ${c},${r} is not on its edge`);
        doorTiles.set(dir, [...(doorTiles.get(dir) ?? []), { c, r }]);
      } else if ((SPOTS as readonly string[]).includes(ch)) {
        const name = SPOT_NAME[ch as SpotChar];
        if (spots[name]) problems.push(`more than one '${ch}' (${name})`);
        spots[name] = p;
      }
    }
  }

  const doors: ParsedLayout['doors'] = {};
  const inner = { n: -halfD + TILE, s: halfD - TILE, w: -halfW + TILE, e: halfW - TILE };
  for (const [dir, tiles] of doorTiles) {
    const along = dir === 'n' || dir === 's' ? tiles.map((t) => t.c) : tiles.map((t) => t.r);
    along.sort((a, b) => a - b);
    const max = dir === 'n' || dir === 's' ? cols : rows;
    if (tiles.length !== 2 || along[1]! - along[0]! !== 1) {
      problems.push(`door ${dir} must be exactly two neighbouring tiles`);
      continue;
    }
    if (along[0]! < 1 || along[1]! > max - 2) problems.push(`door ${dir} sits in a corner`);
    const mid = (along[0]! + 1) * TILE - (dir === 'n' || dir === 's' ? halfW : halfD);
    const sign = dir === 'n' || dir === 'w' ? 1 : -1;
    if (dir === 'n' || dir === 's') {
      const face = inner[dir];
      doors[dir] = {
        dir, x: mid, z: dir === 'n' ? -halfD + TILE / 2 : halfD - TILE / 2,
        pad: { x: mid, z: face + sign * 1.55 },
        entry: { x: mid, z: face + sign * 3.0 },
      };
    } else {
      const face = inner[dir];
      doors[dir] = {
        dir, x: dir === 'w' ? -halfW + TILE / 2 : halfW - TILE / 2, z: mid,
        pad: { x: face + sign * 1.55, z: mid },
        entry: { x: face + sign * 3.0, z: mid },
      };
    }
  }

  const solids: Box[] = [
    ...walls.map((w) => w.box),
    ...voids,
    ...deep,
    ...pillars.map((p) => ({ minX: p.x - 0.6, maxX: p.x + 0.6, minZ: p.z - 0.6, maxZ: p.z + 0.6 })),
    ...props.map((p) => ({ minX: p.x - 0.5, maxX: p.x + 0.5, minZ: p.z - 0.5, maxZ: p.z + 0.5 })),
  ];
  const bounds: Box = { minX: inner.w + 0.8, maxX: inner.e - 0.8, minZ: inner.n + 0.8, maxZ: inner.s - 0.8 };
  return { cols, rows, halfW, halfD, grid: padded, solids, walls, pillars, props, water, deep, lava, clutter, torches, shafts, doors, foes, slots, spots, bounds, problems };
}

/** What a layout is checked against: its area's links and flags. */
export type LayoutNeeds = {
  dirs: readonly LayoutDir[];
  kind: string;
  rest: boolean;
  grant: boolean;
  shrine: boolean;
  secret: boolean;
  squad: string;
};

const tileOf = (layout: ParsedLayout, p: Pt): { c: number; r: number } => ({
  c: Math.floor((p.x + layout.halfW) / TILE),
  r: Math.floor((p.z + layout.halfD) / TILE),
});

function charAt(layout: ParsedLayout, p: Pt): string | undefined {
  const { c, r } = tileOf(layout, p);
  return layout.grid[r]?.[c];
}

export function walkableAt(layout: ParsedLayout, p: Pt): boolean {
  const ch = charAt(layout, p);
  return ch !== undefined && WALKABLE.has(ch);
}

/**
 * Every rule a hand-laid room must meet. Empty means the room is legal. The rules and the research
 * behind them are in docs/pixel-knight/MAP-SERIES.md.
 */
export function validateLayout(layout: ParsedLayout, needs: LayoutNeeds): string[] {
  const out = [...layout.problems];
  const { grid, cols, rows } = layout;
  const walk = (c: number, r: number): boolean => WALKABLE.has(grid[r]?.[c] ?? '_');

  // 1. Shell: the outer ring is wall, void or door; void never touches floor directly.
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      const ch = grid[r]![c]!;
      const edge = r === 0 || c === 0 || r === rows - 1 || c === cols - 1;
      if (edge && ch !== '#' && ch !== '_' && !DOORS[ch]) out.push(`shell at ${c},${r} is '${ch}', not wall, void or door`);
      if (ch === '_') {
        for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
          if (walk(c + dc, r + dr)) out.push(`void at ${c},${r} touches floor`);
        }
      }
    }
  }

  // 2. Doors match the area's links exactly, each with a clear two-wide lane three tiles deep.
  const have = Object.keys(layout.doors).sort().join('');
  const want = [...needs.dirs].sort().join('');
  if (have !== want) out.push(`doors [${have}] do not match links [${want}]`);
  for (const door of Object.values(layout.doors)) {
    if (!door) continue;
    for (const p of [door.pad, door.entry]) {
      for (const off of [-0.7, 0.7]) {
        const q = door.dir === 'n' || door.dir === 's' ? { x: p.x + off, z: p.z } : { x: p.x, z: p.z + off };
        if (!walkableAt(layout, q)) out.push(`door ${door.dir}: lane blocked near ${q.x.toFixed(1)},${q.z.toFixed(1)}`);
        else if (charAt(layout, q) === '^') out.push(`door ${door.dir}: lane crosses lava near ${q.x.toFixed(1)},${q.z.toFixed(1)}`);
      }
    }
  }

  // 3. Width: every walkable tile sits in some 2×2 walkable square, so nothing is a one-tile squeeze.
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      if (!walk(c, r)) continue;
      let ok = false;
      for (const [dc, dr] of [[0, 0], [-1, 0], [0, -1], [-1, -1]] as const) {
        if (walk(c + dc, r + dr) && walk(c + dc + 1, r + dr) && walk(c + dc, r + dr + 1) && walk(c + dc + 1, r + dr + 1)) ok = true;
      }
      if (!ok) out.push(`one-tile squeeze at ${c},${r}`);
    }
  }

  // 4. One connected floor: every walkable non-lava tile is reachable from the first door without
  // crossing lava, so a hazard is a choice, never the only road.
  const solidFloor = (c: number, r: number): boolean => walk(c, r) && grid[r]![c] !== '^';
  const first = Object.values(layout.doors)[0] ?? null;
  const start = first ? tileOf(layout, first.entry) : null;
  if (start && solidFloor(start.c, start.r)) {
    const seen = new Set<number>([start.r * cols + start.c]);
    const queue = [start];
    while (queue.length) {
      const t = queue.pop()!;
      for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
        const c = t.c + dc;
        const r = t.r + dr;
        if (c < 0 || r < 0 || c >= cols || r >= rows || seen.has(r * cols + c) || !solidFloor(c, r)) continue;
        seen.add(r * cols + c);
        queue.push({ c, r });
      }
    }
    for (let r = 0; r < rows; r += 1) {
      for (let c = 0; c < cols; c += 1) {
        if (solidFloor(c, r) && !seen.has(r * cols + c)) out.push(`floor at ${c},${r} is cut off`);
      }
    }
  }

  // 5. Spots the area needs, and none it cannot use.
  const s = layout.spots;
  const need = (name: SpotName, want: boolean): void => {
    if (want && !s[name]) out.push(`needs a ${name} spot`);
    if (!want && s[name]) out.push(`has a ${name} spot it cannot use`);
  };
  need('grant', needs.grant);
  need('shrine', needs.shrine && needs.kind !== 'sanctuary');
  need('secret', needs.secret);
  need('campfire', needs.kind === 'sanctuary');
  need('altar', needs.kind === 'sanctuary');
  need('well', needs.kind === 'well');
  need('crate', needs.kind === 'puzzle');
  need('plate', needs.kind === 'puzzle');
  need('chest', needs.kind === 'puzzle');
  if (!s.landmark) out.push('needs a landmark (L)');
  else {
    const t = tileOf(layout, s.landmark);
    for (let dr = -1; dr <= 1; dr += 1) for (let dc = -1; dc <= 1; dc += 1) {
      if (!walk(t.c + dc, t.r + dr)) out.push('landmark needs a clear 3×3 footprint');
    }
  }
  if (s.crate && s.plate) {
    // The push system only slides crates east onto the plate, one row.
    const a = tileOf(layout, s.crate);
    const b = tileOf(layout, s.plate);
    if (a.r !== b.r || a.c >= b.c) out.push('crate must sit west of the plate on the same row');
    else for (let c = a.c; c <= b.c; c += 1) if (!walk(c, a.r)) out.push('crate lane to the plate is blocked');
  }

  // 6. Who is in the room. Rest rooms hold nobody; fights hold at least two, never in the doorway.
  const foes = layout.foes;
  const bosses = foes.filter((f) => f.kind === 'boss').length;
  const seneschals = foes.filter((f) => f.kind === 'seneschal').length;
  if (needs.kind === 'boss' && bosses !== 1) out.push('a boss room holds exactly one boss (B)');
  if (needs.kind !== 'boss' && bosses) out.push('only the boss room holds a boss');
  if ((needs.squad === 'seneschal') !== (seneschals === 1) || seneschals > 1) out.push('a seneschal (M) appears exactly when the squad is seneschal');
  if (needs.rest || needs.kind === 'sanctuary') {
    if (foes.length) out.push('rest rooms hold no foes');
  } else if (needs.squad !== 'empty') {
    if (foes.length < 2) out.push('a fight needs at least two foes');
    if (layout.slots.length < 4) out.push('a fight needs at least four spare foe slots (*) for oaths and swarms');
  }
  // Foe bodies run 0.46–1.05 m in radius and collide as boxes (src/collision.ts), so a body wider
  // than half a tile standing in a tile beside any solid, diagonals included, starts inside it and
  // never moves. Every foe and spare slot needs all eight neighbours clear and off the lava.
  for (const f of [...foes, ...layout.slots]) {
    const t = tileOf(layout, f);
    const around = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]] as const;
    if (around.some(([dc, dr]) => !walk(t.c + dc, t.r + dr) || grid[t.r + dr]![t.c + dc] === '^')) {
      out.push(`spawn at ${t.c},${t.r} is too tight for a foe's body`);
    }
    // The landmark is a solid up to 2.0 m from its centre and a body is up to 1.05 m: keep foes and
    // slots three tiles away on at least one axis, so no body can start inside it.
    if (s.landmark) {
      const l = tileOf(layout, s.landmark);
      if (Math.max(Math.abs(l.c - t.c), Math.abs(l.r - t.r)) < 3) out.push(`spawn at ${t.c},${t.r} is inside the landmark's reach`);
    }
  }
  const arrivals = [...Object.values(layout.doors).map((d) => d!.entry), ...(s.start ? [s.start] : [])];
  for (const f of [...foes, ...layout.slots]) {
    for (const a of arrivals) {
      if (Math.hypot(f.x - a.x, f.z - a.z) < 5) out.push(`foe or slot at ${f.x.toFixed(1)},${f.z.toFixed(1)} is within 5 m of an arrival point`);
    }
  }

  // 7. Light: torches make the room's shape readable; too many cost frame time.
  if (layout.torches.length < 2 || layout.torches.length > 8) out.push(`needs 2–8 torches, has ${layout.torches.length}`);
  return [...new Set(out)];
}

const LAYOUTS: Readonly<Record<string, string>> = SALT_ROAD_LAYOUTS;
const parsed = new Map<string, ParsedLayout>();

/** The parsed hand-laid layout for an area, or null for a box room (every Keep area). */
export function layoutFor(areaId: string): ParsedLayout | null {
  const text = LAYOUTS[areaId];
  if (text === undefined) return null;
  let layout = parsed.get(areaId);
  if (!layout) {
    layout = parseLayout(text);
    parsed.set(areaId, layout);
  }
  return layout;
}
