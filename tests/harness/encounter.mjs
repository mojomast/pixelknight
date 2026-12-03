// Test-only encounter harness (card #79 ENC-A).
//
// observeEncounter() boots the real game from tests/harness/game.mjs, enters one
// area through the game's own e2e teleport, and records the live room: the
// knight's entry point, the arena bounds rooms.ts computes, solids, lava and
// every foe with its spawn position and wake frame. It also plays a sealed
// arena's waves to record what the arena actually spawned.
//
// checkEncounter() then applies five stable checks to that observation.
// encounterTable() renders the 26-area report.
import { bootGame } from './game.mjs';
import { AREAS, areaById } from '../../src/region.ts';
import { roomExtent } from '../../src/roomsize.ts';
import { SET_PIECES } from '../../src/content/setpieces.ts';
import { TUNE } from '../../src/content/tune.ts';

const PLAYER_RADIUS = TUNE.playerRadius;
const GRID = 0.25;
const WAKE_FRAMES = 600;
const WAVE_FRAMES = 7200;
export const CHECKS = ['inside-arena', 'not-in-solid', 'reachable', 'wake-order', 'wave-kinds'];

const round = (value) => Math.round(value * 1000) / 1000;

function aggregate(foes) {
  const counts = new Map();
  for (const foe of foes) counts.set(foe.kind, (counts.get(foe.kind) ?? 0) + 1);
  return [...counts.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([kind, count]) => ({ kind, count }));
}

/** Per-wave { kind, count } merged and sorted by kind (entries may already carry a count). */
function normaliseWaves(waves) {
  return (waves ?? []).map((wave) => {
    const counts = new Map();
    for (const foe of wave) counts.set(foe.kind, (counts.get(foe.kind) ?? 0) + (foe.count ?? 1));
    return [...counts.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([kind, count]) => ({ kind, count }));
  });
}

/** Boot a fresh game, enter one area, and record what spawned and when foes woke. */
export async function observeEncounter(areaId, { seed = 'ENC-A' } = {}) {
  const def = areaById(areaId);
  const index = AREAS.findIndex((area) => area.id === areaId);
  const h = await bootGame();
  h.game.startRun(seed);
  h.step(10);
  await h.clearScreens();
  h.e2e.teleport(areaId);
  h.step(1);
  await h.clearScreens();
  if (h.e2e.state().area !== areaId) throw new Error(`encounter harness: could not enter ${areaId}`);

  const snap = h.pk.snap();
  const entry = { x: round(snap.player.x), z: round(snap.player.z) };
  const extent = roomExtent(def.size, def.kind);
  const arena = {
    minX: -extent.halfW + 0.8,
    maxX: extent.halfW - 0.8,
    minZ: -extent.halfD + 0.8,
    maxZ: extent.halfD - 0.8,
  };
  const geometry = h.e2e.state().roomGeometry;
  const solids = geometry.solids.map((b) => ({ ...b }));
  const lava = geometry.lavaZones.map((b) => ({ ...b }));

  const spawned = h.pk.enemies().map((foe) => ({
    kind: foe.kind,
    x: round(foe.x),
    z: round(foe.z),
    r: round(foe.r),
    awakeAtSpawn: Boolean(foe.awake),
    wakeFrame: foe.awake ? 0 : null,
  }));

  if (spawned.some((foe) => foe.wakeFrame === null)) {
    for (let frame = 1; frame <= WAKE_FRAMES; frame += 1) {
      h.step(1);
      const state = h.e2e.state();
      if (state.area !== areaId || state.mode === 'over') break;
      const live = h.pk.enemies();
      if (live.length !== spawned.length) break;
      for (let i = 0; i < spawned.length; i += 1) {
        if (spawned[i].wakeFrame === null && live[i]?.awake) spawned[i].wakeFrame = frame;
      }
      if (spawned.every((foe) => foe.wakeFrame !== null)) break;
    }
  }

  const piece = SET_PIECES.find((entryPiece) => entryPiece.area === areaId);
  let waves = [];
  if (piece) waves = await observeWaves(h, areaId, piece.id);

  return { area: areaId, index, entry, arena, solids, lava, foes: spawned, waves };
}

async function observeWaves(h, areaId, pieceId) {
  h.e2e.teleport(areaId, 0, 0);
  h.step(1);
  await h.clearScreens();
  if (h.e2e.state().area !== areaId) return [];

  let seen = h.pk.enemies().length;
  let started = Boolean(h.pk.snap().arena);
  let previousPending = h.pk.snap().arena?.pending ?? 0;
  const waves = [];
  for (let frame = 0; frame < WAVE_FRAMES; frame += 1) {
    const state = h.e2e.state();
    if (state.area !== areaId || state.mode === 'over') break;
    const before = h.pk.snap();
    if (before.arena) started = true;
    if (started && before.arena === null && before.clearedArenas.includes(pieceId)) break;

    h.e2e.defeatAll();
    h.step(1);

    const snap = h.pk.snap();
    const pendingNow = snap.arena?.pending ?? 0;
    const foes = h.pk.enemies();
    if (previousPending > 0 && pendingNow === 0 && foes.length > seen) {
      waves.push(aggregate(foes.slice(seen)));
    }
    if (foes.length >= seen) seen = foes.length;
    previousPending = pendingNow;

    if (started && !snap.arena && snap.clearedArenas.includes(pieceId)) break;
  }
  return waves;
}

/** Apply the five encounter checks to one observation and one plan. */
export function checkEncounter(observed, plan) {
  const results = [];
  const foes = observed.foes ?? [];
  const arena = observed.arena;

  const outside = foes.filter((foe) => foe.x < arena.minX || foe.x > arena.maxX || foe.z < arena.minZ || foe.z > arena.maxZ);
  results.push(result('inside-arena', outside.length === 0, outside));

  const inSolid = foes.filter((foe) => observed.solids.some((box) =>
    foe.x > box.minX && foe.x < box.maxX && foe.z > box.minZ && foe.z < box.maxZ));
  results.push(result('not-in-solid', inSolid.length === 0, inSolid));

  const reachable = reachableSet(observed);
  const unreachable = foes.filter((foe) => {
    if (inSolid.includes(foe)) return true;
    return !hasReachableCellNear(reachable, foe);
  });
  results.push(result('reachable', unreachable.length === 0, unreachable));

  const wakeProblems = wakeOrderProblems(observed, plan);
  results.push({ check: 'wake-order', pass: wakeProblems.length === 0, detail: wakeProblems.length ? wakeProblems.join(', ') : 'ok' });

  const observedWaves = normaliseWaves(observed.waves);
  const planWaves = normaliseWaves(plan.waves);
  const wavesPass = JSON.stringify(observedWaves) === JSON.stringify(planWaves);
  results.push({
    check: 'wave-kinds',
    pass: wavesPass,
    detail: wavesPass ? 'ok' : `observed ${describeWaves(observedWaves)}; planned ${describeWaves(planWaves)}`,
  });

  return results;
}

function result(check, pass, badFoes) {
  return {
    check,
    pass,
    detail: pass ? 'ok' : badFoes.map((foe) => `${foe.kind}@${round(foe.x)},${round(foe.z)}`).join(', '),
  };
}

function describeWaves(waves) {
  if (!waves.length) return '[]';
  return waves.map((wave) => `[${wave.map((foe) => `${foe.kind}x${foe.count}`).join(' ')}]`).join(' ');
}

/** Engine-dormant kinds are the only foes allowed to stay asleep for the whole observation. */
function canStartDormant(foe) {
  return foe.kind === 'gargoyle' || foe.kind === 'boss';
}

function wakeOrderProblems(observed, plan) {
  const problems = [];
  const groups = (plan.wake ?? []).map((group) => ({
    group,
    foes: (observed.foes ?? []).filter((foe) => group === 'awake-at-spawn' ? foe.awakeAtSpawn : !foe.awakeAtSpawn),
  }));

  for (const { group, foes } of groups) {
    for (const foe of foes) {
      if (group === 'awake-at-spawn' && foe.wakeFrame !== 0) {
        problems.push(`${foe.kind}@${round(foe.x)},${round(foe.z)} did not wake at spawn`);
      } else if (group === 'dormant' && foe.wakeFrame === null && !canStartDormant(foe)) {
        problems.push(`${foe.kind}@${round(foe.x)},${round(foe.z)} stayed dormant but cannot start asleep`);
      }
    }
  }

  const latest = (foes) => foes.reduce((max, foe) => Math.max(max, foe.wakeFrame ?? Infinity), 0);
  const earliest = (foes) => foes.reduce((min, foe) => Math.min(min, foe.wakeFrame ?? Infinity), Infinity);
  for (let i = 0; i + 1 < groups.length; i += 1) {
    const earlier = groups[i].foes;
    const later = groups[i + 1].foes;
    if (!earlier.length || !later.length) continue;
    if (latest(earlier) > earliest(later)) {
      problems.push(`${groups[i].group} woke after ${groups[i + 1].group}`);
    }
  }

  return problems;
}

function reachableSet(observed) {
  const { arena, solids, entry } = observed;
  const inflated = solids.map((box) => ({
    minX: box.minX - PLAYER_RADIUS,
    maxX: box.maxX + PLAYER_RADIUS,
    minZ: box.minZ - PLAYER_RADIUS,
    maxZ: box.maxZ + PLAYER_RADIUS,
  }));
  const cols = Math.max(1, Math.ceil((arena.maxX - arena.minX) / GRID));
  const rows = Math.max(1, Math.ceil((arena.maxZ - arena.minZ) / GRID));
  const cellX = (col) => arena.minX + (col + 0.5) * GRID;
  const cellZ = (row) => arena.minZ + (row + 0.5) * GRID;
  const blocked = (x, z) => inflated.some((box) => x > box.minX && x < box.maxX && z > box.minZ && z < box.maxZ);

  const reachable = new Set();
  const startCol = Math.max(0, Math.min(cols - 1, Math.floor((entry.x - arena.minX) / GRID)));
  const startRow = Math.max(0, Math.min(rows - 1, Math.floor((entry.z - arena.minZ) / GRID)));
  const start = `${startCol},${startRow}`;
  if (blocked(cellX(startCol), cellZ(startRow))) return reachable;
  const queue = [start];
  reachable.add(start);
  for (let head = 0; head < queue.length; head += 1) {
    const [col, row] = queue[head].split(',').map(Number);
    for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nc = col + dc;
      const nr = row + dr;
      if (nc < 0 || nr < 0 || nc >= cols || nr >= rows) continue;
      const key = `${nc},${nr}`;
      if (reachable.has(key) || blocked(cellX(nc), cellZ(nr))) continue;
      reachable.add(key);
      queue.push(key);
    }
  }
  return { reachable, cols, rows, cellX, cellZ };
}

function hasReachableCellNear(grid, foe) {
  const { reachable, cols, rows, cellX, cellZ } = grid;
  const radius = foe.r + 1.0;
  const minCol = Math.max(0, Math.floor((foe.x - radius - (cellX(0) - GRID / 2)) / GRID));
  const maxCol = Math.min(cols - 1, Math.ceil((foe.x + radius - (cellX(0) - GRID / 2)) / GRID));
  const minRow = Math.max(0, Math.floor((foe.z - radius - (cellZ(0) - GRID / 2)) / GRID));
  const maxRow = Math.min(rows - 1, Math.ceil((foe.z + radius - (cellZ(0) - GRID / 2)) / GRID));
  for (let row = minRow; row <= maxRow; row += 1) {
    for (let col = minCol; col <= maxCol; col += 1) {
      if (!reachable.has(`${col},${row}`)) continue;
      if (Math.hypot(cellX(col) - foe.x, cellZ(row) - foe.z) <= radius) return true;
    }
  }
  return false;
}

/** Markdown table: one row per area, pass/FAIL for each stable check. */
export function encounterTable(rows) {
  const lines = [
    '| Area | inside-arena | not-in-solid | reachable | wake-order | wave-kinds |',
    '|---|---|---|---|---|---|',
  ];
  for (const row of rows) {
    const cells = CHECKS.map((check) => row.results.find((result) => result.check === check)?.pass ? 'pass' : 'FAIL');
    lines.push(`| ${row.area} | ${cells.join(' | ')} |`);
  }
  return lines.join('\n');
}

/** Every failure the 26-area run finds today, with a one-line true reason. */
export const KNOWN_FAILURES = {
  'cinder-foundry:not-in-solid': 'The shared forge layout beetle spawn (-1.8,-2.5), scaled up for this grand room, lands at (-2.92,-3.88) inside the pillar box x -3.8..-2.6, z -5..-3.8.',
  'cinder-foundry:reachable': 'That beetle starts inside the pillar, so it cannot be reached at spawn; it stays inside for over 2 s and has walked out by 10 s.',
  'sunken-undercroft:not-in-solid': 'The shared crypt layout skeleton spawn (5.6,-0.6), scaled up for this grand room, lands at (9.09,-0.93) inside the prop box x 8.9..9.9, z -1.7..-0.7.',
  'sunken-undercroft:reachable': 'That skeleton starts inside the prop and is still inside it 10 s later, so the knight cannot reach it with melee.',
};
