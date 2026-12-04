#!/usr/bin/env node
// Card #131 slice 1: measure the sanctum boss room, no tuning.
// Runs the M5 survivor cell for seeds FL-1..FL-6 on the shipped DEFAULT_WEIGHT and reports,
// per seed, the outcome, duration, the first boss hit, hits taken, damage frames, boss HP at
// the end, foes seen, and whether the boss was engaged at all.
//
// Usage:
//   node --experimental-strip-types scripts/sanctum-length-report.mjs
//   node --experimental-strip-types scripts/sanctum-length-report.mjs --trace FL-2
//
// `--trace <seed>` prints the deterministic per-second knight/boss/target/distance trace for one
// seed plus the room solids near the straight spawn->boss path. Same seed, same trace.
//
// The harness records one first-exchange timestamp (first foe HP drop or knight HP drop). The
// sanctum boss is the only live foe before its half-health add wave, so that timestamp is the
// first boss hit in either direction. Hits taken and damage frames are reported alongside it
// because runCell does not timestamp the two directions separately.
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { runCell } from '../tests/harness/sweep-encounter.mjs';
import { bootGame } from '../tests/harness/game.mjs';
import { DEFAULT_WEIGHT } from '../src/content/combatweight.ts';
import { SET_PIECES } from '../src/content/setpieces.ts';
import { TUNE } from '../src/content/tune.ts';
import { hashSeed } from '../src/rng.ts';

export const ENCOUNTER = 'area:sanctum';
export const PILOT = 'survivor';
export const SEEDS = ['FL-1', 'FL-2', 'FL-3', 'FL-4', 'FL-5', 'FL-6'];

const round1 = (value) => Math.round(value * 10) / 10;

function mean(values) {
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

function spread(values) {
  if (values.length === 0) return null;
  const m = mean(values);
  const variance = values.reduce((sum, value) => sum + (value - m) * (value - m), 0) / values.length;
  return Math.sqrt(variance);
}

/** Read the boss out of a cell's `left` list; a boss that is absent from `left` is dead (0 HP). */
function bossStatus(cell) {
  const present = Array.isArray(cell.foes) && cell.foes.includes('boss');
  if (!present) return { present: false, hp: null, max: null };
  const entry = (cell.left ?? []).find((text) => text.startsWith('boss:'));
  if (!entry) return { present: true, hp: 0, max: null };
  const match = entry.match(/^boss:[^:]+:(\d+)\/(\d+)@/);
  if (!match) return { present: true, hp: null, max: null };
  return { present: true, hp: Number(match[1]), max: Number(match[2]) };
}

function outcomeOf(cell) {
  if (cell.survived === false) return 'died';
  if (cell.ttk !== null && cell.ttk !== undefined) return 'cleared';
  return 'capped';
}

/**
 * Turn raw cells into one row per seed. `bossMax` is the largest boss max HP seen across the
 * cells (the dead runs have no boss in `left`), so a dead boss can still be printed as 0/max.
 */
export function buildRows(cells) {
  const maxes = cells.map(bossStatus).map((status) => status.max).filter((value) => value !== null);
  const bossMax = maxes.length ? Math.max(...maxes) : null;
  return cells.map((cell) => {
    const boss = bossStatus(cell);
    const bossHp = boss.present ? (boss.hp ?? 0) : null;
    const engaged = boss.present && bossHp !== null && (bossHp === 0 || (bossMax !== null && bossHp < bossMax));
    return {
      seed: cell.seed,
      outcome: outcomeOf(cell),
      duration: cell.duration,
      firstHit: cell.engageS === undefined ? null : cell.engageS,
      fightS: cell.fightS === undefined ? null : cell.fightS,
      hitsTaken: cell.hitsTaken,
      damageFrames: cell.damageFrames,
      bossHp,
      bossMax,
      foesSeen: cell.foesSeen,
      classification: engaged ? 'engaged' : 'not engaged',
    };
  });
}

/** The card's summary: how many seeds clear and the mean/spread of the cleared fight times. */
export function summarizeRows(rows) {
  const cleared = rows.filter((row) => row.outcome === 'cleared');
  const fights = cleared.map((row) => row.fightS).filter((value) => typeof value === 'number');
  const engaged = rows.filter((row) => row.classification === 'engaged').length;
  return {
    runs: rows.length,
    cleared: cleared.length,
    engaged,
    notEngaged: rows.length - engaged,
    meanFight: fights.length ? round1(mean(fights)) : null,
    spreadFight: fights.length ? round1(spread(fights)) : null,
  };
}

export function renderReport(rows, summary) {
  const lines = [
    '<!-- sanctum-len:start -->',
    '| seed | outcome | duration s | first boss hit s | hits taken | damage frames | boss HP at end | foes seen | classification |',
    '|---|---|---|---|---|---|---|---|---|',
  ];
  for (const row of rows) {
    const firstHit = row.firstHit === null ? '-' : String(row.firstHit);
    const bossHp = row.bossHp === null ? '-' : String(row.bossHp);
    const bossMax = row.bossMax === null ? '-' : String(row.bossMax);
    lines.push(
      `| ${row.seed} | ${row.outcome} | ${row.duration} | ${firstHit} | ${row.hitsTaken} | ${row.damageFrames} | ${bossHp}/${bossMax} | ${row.foesSeen} | ${row.classification} |`,
    );
  }
  const meanText = summary.meanFight === null ? '-' : `${summary.meanFight} s`;
  const spreadText = summary.spreadFight === null ? '-' : `${summary.spreadFight} s`;
  lines.push('');
  lines.push(
    `Cleared: ${summary.cleared}/${summary.runs}. Mean fight time (first boss hit to clear): ${meanText}, spread ${spreadText}. Engaged: ${summary.engaged}/${summary.runs}; not engaged: ${summary.notEngaged}/${summary.runs}.`,
  );
  lines.push('<!-- sanctum-len:end -->');
  return lines.join('\n');
}

/** Run the six cells in fresh processes (runCell spawns one process per cell). */
export async function collectCells() {
  const cells = [];
  for (const seed of SEEDS) {
    // Slice A pilot sidestep: the survivor rounds a scattered pillar instead of wedging on it, so
    // FL-2 and FL-4 reach the boss. It never changes an unblocked seed (tests/pk-140-pilot-sidestep).
    cells.push(await runCell({ encounter: ENCOUNTER, seed, weight: DEFAULT_WEIGHT, pilot: PILOT, sidestep: true }));
  }
  return cells;
}

export async function collectReport() {
  const cells = await collectCells();
  const rows = buildRows(cells);
  return { cells, rows, summary: summarizeRows(rows) };
}

// ---- Deterministic per-second trace (card #131 scope item 2) ------------------------------
// Why FL-2 and FL-4 never engage is a geometry question, so the trace runs the same
// `area:sanctum` / survivor cell as the report but records the knight, the boss, the pilot's
// target and the knight->boss distance once per simulated second. Each seed runs in its own
// process (like runCell) so module-level state cannot leak between traces.

const FPS = 60;
const TRACE_CAP_S = 240;
const START = { x: 0, z: 5 };
const PAD = () => ({ buttons: Array(17).fill(false), axes: [0, 0, 0, 0] });

const round2 = (value) => Math.round(value * 100) / 100;

function pointRectDistance(x, z, box) {
  const dx = Math.max(box.minX - x, 0, x - box.maxX);
  const dz = Math.max(box.minZ - z, 0, z - box.maxZ);
  return Math.hypot(dx, dz);
}

/** Smallest distance from the straight segment to the solid's rectangle, sampled every 0.1 m. */
function segmentRectDistance(x0, z0, x1, z1, box) {
  const length = Math.hypot(x1 - x0, z1 - z0);
  const steps = Math.max(1, Math.ceil(length / 0.1));
  let min = Infinity;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const d = pointRectDistance(x0 + (x1 - x0) * t, z0 + (z1 - z0) * t, box);
    if (d < min) min = d;
  }
  return min;
}

function traceSample(frames, player, all, target) {
  const boss = all.find((foe) => foe.kind === 'boss') ?? null;
  return {
    t: frames / FPS,
    knight: { x: round2(player.x), z: round2(player.z) },
    boss: boss ? { x: round2(boss.x), z: round2(boss.z), state: boss.state, hp: boss.hp, maxHp: boss.maxHp } : null,
    target: target ? target.kind : null,
    distance: boss ? round2(Math.hypot(boss.x - player.x, boss.z - player.z)) : null,
  };
}

/** Run one seed in this process and return the per-second trace plus the solids on the path. */
export async function traceHere(seed) {
  const W = await import('../src/content/combatweight.ts');
  Object.assign(W.COMBAT_WEIGHT.A, { ...W.NEUTRAL_WEIGHT, ...DEFAULT_WEIGHT });
  const h0 = hashSeed(seed);
  const h = await bootGame({ query: 'weight=a', mathSeed: h0 });
  h.game.startRun('M5-' + seed);
  h.step(10);
  await h.clearScreens();
  const ox = (((h0 & 0xffff) / 0xffff) - 0.5) * 1.5;
  const oz = ((((h0 >>> 16) & 0xffff) / 0xffff) - 0.5) * 1.5;
  h.e2e.teleport('sanctum', START.x + ox, START.z + oz);
  h.step(1);
  await h.clearScreens();
  const player = h.called('updatePlayer').at(-1)?.args[0];
  if (!player) throw new Error('sanctum trace: no player');

  const setPiece = SET_PIECES.find((piece) => piece.area === 'sanctum')?.id ?? null;
  const solids = h.e2e.state().roomGeometry.solids;
  let sign = 1;
  let stuck = 0;
  let flipAt = -999;
  let lastPos = [player.x, player.z];
  let cadenceT = 0;
  const samples = [];
  const cap = TRACE_CAP_S * FPS;
  let frames = 0;
  for (; frames < cap; frames++) {
    const s = h.pk.snap();
    const all = s.enemies;
    const live = all.filter((foe) => foe.alive && foe.state !== 'sleep');
    if (live.length === 0 && (setPiece === null || s.clearedArenas.includes(setPiece))) break;
    const st = h.e2e.state();
    if (st.hp <= 0 || st.area !== 'sanctum' || st.mode === 'over') break;

    let best = null;
    for (const foe of live) {
      const d = Math.hypot(foe.x - player.x, foe.z - player.z);
      if (!best || d < best.d) best = { f: foe, d };
    }
    const pad = PAD();
    let target = best ? best.f : null;
    if (!target && s.arena && s.arena.state === 'running') {
      let closest = null;
      for (const foe of all) {
        if (!foe.alive || foe.state !== 'sleep') continue;
        const d = Math.hypot(foe.x - player.x, foe.z - player.z);
        if (!closest || d < closest.d) closest = { f: foe, d };
      }
      target = closest ? closest.f : null;
    }
    if (target) {
      const tx = target.x - player.x;
      const tz = target.z - player.z;
      let circling = false;
      if (target.kind === 'sentinel') {
        const obj = [...new Set(h.called('updateEnemy').map((r) => r.args[0]))].find(
          (o) => o.kind === 'sentinel' && o.alive && Math.abs(o.x - target.x) < 0.01 && Math.abs(o.z - target.z) < 0.01,
        );
        if (obj) {
          const rx = player.x - target.x;
          const rz = player.z - target.z;
          const dd = Math.hypot(rx, rz) || 1;
          const rear = (rx * obj.facingX + rz * obj.facingZ) / dd;
          if (rear >= -0.2) {
            circling = true;
            const dirFor = (sg) => {
              const ux = (-rz / dd) * sg + (rx / dd) * (1.3 - dd);
              const uz = (rx / dd) * sg + (rz / dd) * (1.3 - dd);
              const len = Math.hypot(ux, uz) || 1;
              return [ux / len, uz / len];
            };
            const blocked = (x, z) => solids.some((b) => x > b.minX - 0.45 && x < b.maxX + 0.45 && z > b.minZ - 0.45 && z < b.maxZ + 0.45);
            let dir = dirFor(sign);
            if ((blocked(player.x + dir[0] * 0.5, player.z + dir[1] * 0.5) && frames - flipAt > 45) || stuck > 20) {
              sign = -sign;
              stuck = 0;
              flipAt = frames;
              dir = dirFor(sign);
            }
            pad.axes = [dir[0], dir[1], 0, 0];
            cadenceT = 0;
            const moved = Math.hypot(player.x - lastPos[0], player.z - lastPos[1]);
            stuck = moved < 0.005 ? stuck + 1 : 0;
            lastPos = [player.x, player.z];
          }
        }
      }
      if (!circling) {
        const dist = Math.hypot(tx, tz) || 1;
        if (dist > 1.75) {
          pad.axes = [tx / dist, tz / dist, 0, 0];
          cadenceT = 0;
        } else {
          pad.axes = [(tx / dist) * 0.3, (tz / dist) * 0.3, 0, 0];
          if (cadenceT % 6 < 2) pad.buttons[7] = true;
          cadenceT += 1;
        }
      }
    } else {
      const d = Math.hypot(player.x, player.z);
      if (d > 0.5) pad.axes = [-player.x / d, -player.z / d, 0, 0];
      else pad.axes = [0, 0, 0, 0];
      cadenceT = 0;
    }

    if (frames % FPS === 0) samples.push(traceSample(frames, player, all, target));
    h.pk.injectPad(pad);
    h.step(1);
    if (player.alive && player.hp < player.maxHp) player.hp = player.maxHp;
  }
  h.pk.injectPad(null);

  if (!samples.length || samples.at(-1).t !== round2(frames / FPS)) {
    const all = h.pk.snap().enemies;
    const live = all.filter((foe) => foe.alive && foe.state !== 'sleep');
    let best = null;
    for (const foe of live) {
      const d = Math.hypot(foe.x - player.x, foe.z - player.z);
      if (!best || d < best.d) best = { f: foe, d };
    }
    samples.push(traceSample(frames, player, all, best ? best.f : null));
  }

  const start = samples[0]?.knight ?? { x: player.x, z: player.z };
  const bossStart = samples[0]?.boss ?? { x: player.x, z: player.z };
  const pathSolids = [];
  const blockers = [];
  for (const box of solids) {
    const distance = segmentRectDistance(start.x, start.z, bossStart.x, bossStart.z, box);
    if (distance > 3) continue;
    const entry = {
      minX: round2(box.minX),
      maxX: round2(box.maxX),
      minZ: round2(box.minZ),
      maxZ: round2(box.maxZ),
      distance: round2(distance),
      blocking: distance <= TUNE.playerRadius,
    };
    pathSolids.push(entry);
    if (entry.blocking) blockers.push(entry);
  }
  pathSolids.sort((a, b) => a.distance - b.distance);
  return { seed, start, bossStart, playerRadius: TUNE.playerRadius, samples, pathSolids, blockers };
}

/** Run one trace in a fresh process (the trace spawns its own game boot, like runCell). */
export async function traceSeed(seed) {
  const out = execFileSync(process.execPath, [
    '--experimental-strip-types',
    '--no-warnings',
    fileURLToPath(import.meta.url),
    '--trace-here',
    String(seed),
  ], { encoding: 'utf8', maxBuffer: 1 << 24 });
  const line = out.trim().split('\n').filter((l) => l.startsWith('{"trace":')).at(-1);
  if (!line) throw new Error('sanctum trace: no result\n' + out.slice(-2000));
  return JSON.parse(line).trace;
}

export function renderTrace(trace) {
  const lines = [
    `Sanctum trace ${trace.seed}: knight start (${trace.start.x}, ${trace.start.z}), boss (${trace.bossStart.x}, ${trace.bossStart.z}), player radius ${trace.playerRadius}`,
    't s | knight x,z | boss x,z | boss state | boss hp | target | distance',
  ];
  for (const s of trace.samples) {
    const boss = s.boss ? `${s.boss.x},${s.boss.z}` : '-';
    const state = s.boss ? s.boss.state : '-';
    const hp = s.boss ? `${s.boss.hp}/${s.boss.maxHp}` : '-';
    const distance = s.distance === null ? '-' : String(s.distance);
    lines.push(`${s.t} | ${s.knight.x},${s.knight.z} | ${boss} | ${state} | ${hp} | ${s.target ?? '-'} | ${distance}`);
  }
  lines.push('');
  lines.push('Room solids near the start->boss path (within 3 m; BLOCKING means the straight path enters the player-radius expansion):');
  if (!trace.pathSolids || trace.pathSolids.length === 0) {
    lines.push('  none');
  } else {
    for (const b of trace.pathSolids) {
      lines.push(`  x ${b.minX}..${b.maxX} z ${b.minZ}..${b.maxZ} distance ${b.distance}${b.blocking ? ' BLOCKING' : ''}`);
    }
  }
  return lines.join('\n');
}

function traceSeedArg(argv) {
  const at = argv.indexOf('--trace');
  return at === -1 ? null : (argv[at + 1] ?? null);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const hereAt = process.argv.indexOf('--trace-here');
  const traceArg = traceSeedArg(process.argv);
  if (hereAt !== -1) {
    const trace = await traceHere(process.argv[hereAt + 1]);
    process.stdout.write(JSON.stringify({ trace }) + '\n');
  } else if (traceArg !== null) {
    const trace = await traceSeed(traceArg);
    process.stdout.write(renderTrace(trace) + '\n');
  } else {
    const report = await collectReport();
    process.stdout.write(renderReport(report.rows, report.summary) + '\n');
  }
}
