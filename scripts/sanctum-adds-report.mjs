#!/usr/bin/env node
// Card #127: are the Sovereign Beetle's phase-2 add-wave shades reachable? Measurement only.
// One row per sanctum seed FL-1..FL-6 for the `survivor` pilot on the shipped DEFAULT_WEIGHT.
// The base cell comes from the shared M5 harness (`runCell`). A second, traced pass of the same
// survivor pilot records, for every shade the add wave spawns, its closest approach to the knight,
// how many hits it took, and how long it stayed alive. Nothing here changes a tuning value.
//
// Usage:
//   node --experimental-strip-types scripts/sanctum-adds-report.mjs
//   node --experimental-strip-types scripts/sanctum-adds-report.mjs --from-results
//     (--from-results re-renders the base table from docs/pixel-knight/fight-length/sanctum-adds-127.jsonl,
//      the six pre-#140 sanctum survivor cells frozen when card #152 regenerated results.jsonl;
//      it runs no cell, so it needs no game boot)
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { runCell } from '../tests/harness/sweep-encounter.mjs';
import { DEFAULT_WEIGHT } from '../src/content/combatweight.ts';

export const SEEDS = ['FL-1', 'FL-2', 'FL-3', 'FL-4', 'FL-5', 'FL-6'];
export const ENCOUNTER = 'area:sanctum';
export const PILOT = 'survivor';
export const REACHABLE = 'reachable - FL-5 death is difficulty (numbers)';
export const UNREACHABLE_PREFIX = 'unreachable shade path at ';

// Card #152: results.jsonl now carries the post-#140 sanctum cells; the #127 answer reads its own frozen copy.
const RESULTS = new URL('../docs/pixel-knight/fight-length/sanctum-adds-127.jsonl', import.meta.url);
const r2 = (v) => Math.round(v * 100) / 100;

/** Parse one `kind:state:hp/max@x,z` entry from a sweep cell's `left` list. */
export function parseFoe(entry) {
  const m = String(entry).match(/^([a-z]+):([a-z]+):(\d+)\/(\d+)@(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)$/);
  if (!m) return null;
  return { kind: m[1], state: m[2], hp: Number(m[3]), maxHp: Number(m[4]), x: Number(m[5]), z: Number(m[6]) };
}

/** Reduce one runCell cell to the card's per-seed row. Pure: same cell, same row. */
export function analyzeCell(cell) {
  const left = (cell.left ?? []).map(parseFoe).filter(Boolean);
  const shadesSpawned = (cell.foes ?? []).filter((kind) => kind === 'shade').length;
  const shadesLeft = left.filter((foe) => foe.kind === 'shade');
  return {
    seed: cell.seed,
    survived: cell.survived === true,
    duration: cell.duration,
    timeToDie: cell.timeToDie,
    foesLeft: cell.left ?? [],
    shadesSpawned,
    shadesLeft,
  };
}

function shadeOutcome(row) {
  if (row.shadesSpawned === 0) return 'not spawned';
  if (row.shadesLeft.length === 0) return 'both killed';
  return row.shadesLeft
    .map((s) => `${s.hp}/${s.maxHp}@${s.x.toFixed(1)},${s.z.toFixed(1)}`)
    .join('; ');
}

/** The card's one stated answer, from the committed evidence alone. */
export function decide(rows) {
  const spawned = rows.filter((row) => row.shadesSpawned > 0);
  const untouched = spawned.every((row) =>
    row.shadesLeft.length === row.shadesSpawned && row.shadesLeft.every((s) => s.hp >= s.maxHp),
  );
  if (spawned.length > 0 && untouched) {
    const spots = spawned.flatMap((row) => row.shadesLeft).map((s) => `${s.x.toFixed(1)},${s.z.toFixed(1)}`);
    return UNREACHABLE_PREFIX + (spots.length ? spots.join('; ') : 'unknown') + ' - needs a separate defect card';
  }
  return REACHABLE;
}

export function renderTable(rows) {
  const lines = [
    '| seed | survived | duration s | timeToDie s | foes left | shades spawned | shade outcome |',
    '|---|---|---|---|---|---|---|',
  ];
  for (const row of rows) {
    lines.push(
      `| ${row.seed} | ${row.survived ? 'yes' : 'no'} | ${row.duration} | ${row.timeToDie === null ? '-' : row.timeToDie} | ` +
        `${row.foesLeft.length ? row.foesLeft.join('; ') : '-'} | ${row.shadesSpawned} | ${shadeOutcome(row)} |`,
    );
  }
  return lines.join('\n');
}

/** Per-shade final state, for every seed whose add wave spawned. */
export function renderShadeTable(rows) {
  const lines = ['| seed | shade | hp at end | position | damage taken |', '|---|---|---|---|---|'];
  let any = false;
  for (const row of rows) {
    if (row.shadesSpawned === 0) continue;
    any = true;
    if (row.shadesLeft.length === 0) {
      lines.push(`| ${row.seed} | both | - | - | killed |`);
      continue;
    }
    if (row.shadesLeft.length < row.shadesSpawned) {
      lines.push(`| ${row.seed} | killed | - | - | killed |`);
    }
    row.shadesLeft.forEach((shade, i) => {
      lines.push(`| ${row.seed} | ${i + 1} | ${shade.hp}/${shade.maxHp} | ${shade.x.toFixed(1)},${shade.z.toFixed(1)} | ${shade.maxHp - shade.hp} |`);
    });
  }
  if (!any) lines.push('| - | - | - | - | - |');
  return lines.join('\n');
}

export function summarize(rows) {
  const cleared = rows.filter((row) => row.survived && row.timeToDie === null);
  const withAdds = rows.filter((row) => row.shadesSpawned > 0);
  return {
    runs: rows.length,
    cleared: cleared.length,
    withAdds: withAdds.length,
    verdict: decide(rows),
  };
}

/** Read the committed survivor sanctum cells (no game boot). */
export function committedCells(file = RESULTS) {
  const cells = fs.readFileSync(file, 'utf8').trim().split('\n').map((line) => JSON.parse(line));
  return cells.filter((cell) => cell.area === 'sanctum' && cell.pilot === PILOT);
}

export function reportFromResults(file = RESULTS) {
  return committedCells(file)
    .filter((cell) => SEEDS.includes(cell.seed))
    .sort((a, b) => SEEDS.indexOf(a.seed) - SEEDS.indexOf(b.seed))
    .map(analyzeCell);
}

// ---------------------------------------------------------------------------------------------
// Traced pass: same survivor pilot as tests/harness/sweep-encounter.mjs, plus per-shade tracking.
// It exists because a runCell only reports the foes still alive at the end; the report also needs
// how close each shade got and how long it lived. Each trace runs in its own child process, so the
// module-level counters of an earlier boot cannot leak in.
async function runTracedHere({ seed }) {
  const { bootGame } = await import('../tests/harness/game.mjs');
  const W = await import('../src/content/combatweight.ts');
  const { SET_PIECES } = await import('../src/content/setpieces.ts');
  const { hashSeed } = await import('../tests/harness/sweep-encounter.mjs');
  Object.assign(W.COMBAT_WEIGHT.A, { ...W.NEUTRAL_WEIGHT, ...DEFAULT_WEIGHT });
  const h0 = hashSeed(seed);
  const h = await bootGame({ query: 'weight=a', mathSeed: h0 });
  h.game.startRun('M5-' + seed);
  h.step(10);
  await h.clearScreens();
  const ox = (((h0 & 0xffff) / 0xffff) - 0.5) * 1.5;
  const oz = ((((h0 >>> 16) & 0xffff) / 0xffff) - 0.5) * 1.5;
  h.e2e.teleport('sanctum', ox, oz + 5);
  h.step(1);
  await h.clearScreens();
  const player = h.called('updatePlayer').at(-1)?.args[0];
  if (!player) throw new Error('sanctum trace: no player');
  const setPiece = SET_PIECES.find((p) => p.area === 'sanctum')?.id ?? null;
  const solids = h.e2e.state().roomGeometry.solids;
  const maxHp = h.e2e.state().maxHp;
  const cap = 240 * 60;
  const PAD = () => ({ buttons: Array(17).fill(false), axes: [0, 0, 0, 0] });
  const shades = new Map();
  let revives = 0;
  let virtualHp = maxHp;
  let sign = 1;
  let stuck = 0;
  let flipAt = -999;
  let lastPos = [player.x, player.z];
  let hp = h.e2e.state().hp;
  let frames = 0;
  let ttk = null;
  let timeToDie = null;
  for (; frames < cap; frames++) {
    const s = h.pk.snap();
    const all = s.enemies;
    const live = all.filter((e) => e.alive && e.state !== 'sleep');
    if (live.length === 0 && (setPiece === null || s.clearedArenas.includes(setPiece))) { ttk = frames / 60; break; }
    const st = h.e2e.state();
    if (st.hp <= 0 || st.area !== 'sanctum' || st.mode === 'over') { timeToDie = frames / 60; break; }
    // Track every shade by its index in the room roster (indices are stable: spawnFoe appends).
    all.forEach((e, index) => {
      if (e.kind !== 'shade' || !e.alive) return;
      const d = Math.hypot(e.x - player.x, e.z - player.z);
      const rec = shades.get(index) ?? { firstFrame: frames, minDistance: Infinity, hitsTaken: 0, lastHp: e.maxHp };
      rec.minDistance = Math.min(rec.minDistance, d);
      if (e.hp < rec.lastHp) rec.hitsTaken += 1;
      rec.lastHp = e.hp;
      rec.aliveFrames = frames - rec.firstFrame + 1;
      shades.set(index, rec);
    });
    let best = null;
    for (const f of live) {
      const d = Math.hypot(f.x - player.x, f.z - player.z);
      if (!best || d < best.d) best = { f, d };
    }
    let target = best ? best.f : null;
    if (!target && s.arena && s.arena.state === 'running') {
      let closest = null;
      for (const f of all) {
        if (!f.alive || f.state !== 'sleep') continue;
        const d = Math.hypot(f.x - player.x, f.z - player.z);
        if (!closest || d < closest.d) closest = { f, d };
      }
      target = closest ? closest.f : null;
    }
    const pad = PAD();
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
              sign = -sign; stuck = 0; flipAt = frames; dir = dirFor(sign);
            }
            pad.axes = [dir[0], dir[1], 0, 0];
            const moved = Math.hypot(player.x - lastPos[0], player.z - lastPos[1]);
            stuck = moved < 0.005 ? stuck + 1 : 0;
            lastPos = [player.x, player.z];
          }
        }
      }
      if (!circling) {
        const dist = Math.hypot(tx, tz) || 1;
        if (dist > 1.75) pad.axes = [tx / dist, tz / dist, 0, 0];
        else {
          pad.axes = [(tx / dist) * 0.3, (tz / dist) * 0.3, 0, 0];
          if (frames % 6 < 2) pad.buttons[7] = true;
        }
      }
    }
    h.pk.injectPad(pad);
    h.step(1);
    const nowHp = h.e2e.state().hp;
    if (nowHp < hp) {
      virtualHp -= hp - nowHp;
      if (virtualHp <= 0) { revives += 1; virtualHp = maxHp; }
    }
    if (player.alive && player.hp < player.maxHp) player.hp = player.maxHp;
    hp = player.maxHp;
  }
  h.pk.injectPad(null);
  const out = [...shades.entries()].map(([index, rec]) => ({
    index,
    minDistance: r2(rec.minDistance),
    hitsTaken: rec.hitsTaken,
    aliveSeconds: r2((rec.aliveFrames ?? 0) / 60),
    hp: rec.lastHp,
  }));
  return { seed, ttk: ttk === null ? null : r2(ttk), timeToDie: timeToDie === null ? null : r2(timeToDie), revives, shades: out };
}

export function traceSeed(seed) {
  const out = execFileSync(
    process.execPath,
    ['--experimental-strip-types', '--no-warnings', fileURLToPath(import.meta.url), JSON.stringify({ trace: seed })],
    { encoding: 'utf8', maxBuffer: 1 << 24 },
  );
  const line = out.trim().split('\n').filter((l) => l.startsWith('{"trace":')).at(-1);
  if (!line) throw new Error('sanctum trace: no result\n' + out.slice(-2000));
  return JSON.parse(line).trace;
}

/** Live report: one runCell and one trace per seed. This is what a rerun measures. */
export async function buildReport() {
  const rows = [];
  const traces = [];
  for (const seed of SEEDS) {
    const cell = await runCell({ encounter: ENCOUNTER, seed, weight: DEFAULT_WEIGHT, pilot: PILOT, sidestep: true });
    rows.push(analyzeCell(cell));
    traces.push(traceSeed(seed));
  }
  return { rows, traces, summary: summarize(rows) };
}

function main() {
  if (process.argv[2] && process.argv[2].startsWith('{')) {
    const args = JSON.parse(process.argv[2]);
    if (args.trace) {
      runTracedHere({ seed: args.trace }).then((trace) => {
        process.stdout.write(JSON.stringify({ trace }) + '\n');
        process.exit(0);
      }).catch((error) => { console.error(error); process.exit(1); });
      return;
    }
  }
  if (process.argv.includes('--from-results')) {
    const rows = reportFromResults();
    console.log(renderTable(rows));
    console.log('');
    console.log(renderShadeTable(rows));
    console.log('');
    console.log(decide(rows));
    return;
  }
  buildReport().then((report) => {
    console.log(JSON.stringify(report, null, 2));
    console.log('');
    console.log(renderTable(report.rows));
    console.log('');
    console.log(renderShadeTable(report.rows));
    console.log('');
    console.log(report.summary.verdict);
  }).catch((error) => { console.error(error); process.exit(1); });
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) main();
