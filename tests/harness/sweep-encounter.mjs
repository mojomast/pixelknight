// Test-only: one cell of the M5 lever sweep (card #35). It generalises the M4 scripted encounter
// (tests/harness/weight-encounter.mjs, unchanged) to any tuning-table row, any of the sweep's
// encounters, a seed, and a pilot. Each cell runs in its own Node process, so module-level
// counters from an earlier boot cannot leak into the next run and every cell is reproducible.
//
// What a seed changes: the game seed (startRun), the harness Math.random stream (foe AI and
// loot rolls), and a small offset of the knight's start position (±0.75 m on each axis). Same
// seed, same cell: the same numbers, every time.
//
// Pilots (scripted players, no human timing):
//   press   walk at the nearest live foe; in reach, press light attack every 6 frames (2 held).
//           This is the M4 pilot. It never dodges, so the dodge i-frame lever cannot act on it.
//   dodger  the same, plus: when a foe within 3 m leaves its telegraph ('tele') for an attack
//           state, dodge away from it once (1 frame later, 2 frames held). The i-frame lever acts.
//
// Metrics per cell (see docs/pixel-knight/LEVER-SWEEP.md for definitions and caveats):
//   ttk            seconds until the room is clear (null: not within the cap, or the knight fell)
//   duration       seconds the encounter lasted (clear, fall or cap)
//   hitsTaken      times the knight lost health
//   damageTaken    health lost, in pips
//   timeToDie      seconds until the knight fell (null if not)
//   survived       the knight did not fall
//   hpLeft         health left as a fraction of max at the end
//   latencyMs      mean time from a light press made while idle to that swing's first damage
//   hitstopFrames  frames frozen by hit-stop; hitstopPerHit per damage frame
//   damageFrames   frames on which foe health went down
//   maxHurtChainS  longest unbroken time any one foe spent in its 'hurt' state (stunlock signal)
//   hurtShare      share of foe-alive frames spent in 'hurt', across all foes
//   dodges         dodges the pilot sent
//   left           foes still alive at the end (kind:state:hp/max@x,z), for capped cells
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { bootGame } from './game.mjs';
import { AREAS } from '../../src/region.ts';

const FPS = 60;
const PAD = () => ({ buttons: Array(17).fill(false), axes: [0, 0, 0, 0] });
const ATTACK_STATES = new Set(['charge', 'slash', 'slam', 'cast']);

/**
 * The sweep's encounters: each is an area's own room roster (no foes are added or removed).
 * Kinds: single (one tough elite; the belfry Seneschal calls adds), trio (a small mixed group of
 * 3-4 foes; the saltglass splitter splits), crowd (eight or more), boss (the Sovereign Beetle).
 * Two areas for trio and crowd, with different geometry. Sleeping gargoyles are left asleep.
 */
export const ENCOUNTERS = {
  'single-belfry': { kind: 'single', area: 'belfry', start: { x: 0, z: 4 }, capSeconds: 90 },
  'trio-cloister': { kind: 'trio', area: 'cloister', start: { x: 0, z: 3 }, capSeconds: 90 },
  'trio-saltglass': { kind: 'trio', area: 'saltglass-cache', start: { x: 0, z: 3 }, capSeconds: 90 },
  'crowd-courtyard': { kind: 'crowd', area: 'courtyard', start: { x: 0, z: 3 }, capSeconds: 120 },
  'crowd-forge': { kind: 'crowd', area: 'forge', start: { x: 0, z: 3 }, capSeconds: 120 },
  'boss-sanctum': { kind: 'boss', area: 'sanctum', start: { x: 0, z: 5 }, capSeconds: 180 },
};

/** An area's own roster, with the shipped cap for its band. */
export function areaEncounter(id) {
  const area = AREAS.find((a) => a.id === id);
  if (!area) throw new Error('unknown area ' + id);
  return {
    kind: 'area',
    area: id,
    start: { x: 0, z: area.boss ? 5 : 3 },
    capSeconds: area.boss ? 240 : 150,
  };
}

function resolveEncounter(name) {
  const enc = ENCOUNTERS[name] ?? (name.startsWith('area:') ? areaEncounter(name.slice(5)) : undefined);
  if (!enc) throw new Error('unknown encounter ' + name);
  return enc;
}

/** 32-bit FNV-1a of a string; used to derive the Math.random stream and the start offset. */
export function hashSeed(text) {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 0x01000193); }
  return h >>> 0;
}

/**
 * Run one cell in a fresh process.
 * `weight` is a full or partial CombatWeight row (missing levers stay at 1, today's value).
 */
export async function runCell({ weight = {}, encounter, seed, pilot = 'press' }) {
  resolveEncounter(encounter);
  const arg = JSON.stringify({ weight, encounter, seed: String(seed), pilot });
  const out = execFileSync(process.execPath, ['--experimental-strip-types', '--no-warnings', fileURLToPath(import.meta.url), arg], { encoding: 'utf8', maxBuffer: 1 << 24 });
  const line = out.trim().split('\n').filter((l) => l.startsWith('{"cell":')).at(-1);
  if (!line) throw new Error('sweep cell: no result\n' + out.slice(-2000));
  return JSON.parse(line).cell;
}

async function runHere({ weight, encounter, seed, pilot }) {
  const enc = resolveEncounter(encounter);
  const W = await import('../../src/content/combatweight.ts');
  Object.assign(W.COMBAT_WEIGHT.A, { ...W.NEUTRAL_WEIGHT, ...weight });
  const h0 = hashSeed(seed);
  const h = await bootGame({ query: 'weight=a', mathSeed: h0 });
  h.game.startRun('M5-' + seed);
  h.step(10);
  await h.clearScreens();
  const ox = (((h0 & 0xffff) / 0xffff) - 0.5) * 1.5;
  const oz = ((((h0 >>> 16) & 0xffff) / 0xffff) - 0.5) * 1.5;
  h.e2e.teleport(enc.area, enc.start.x + ox, enc.start.z + oz);
  h.step(1);
  await h.clearScreens();
  const player = h.called('updatePlayer').at(-1)?.args[0];
  if (!player) throw new Error('sweep cell: no player');
  const snapFoes = () => h.pk.snap().enemies;
  const foeHp = (list) => list.reduce((sum, e) => sum + (e.alive ? e.hp : 0), 0);

  const maxHp = h.e2e.state().maxHp;
  let hp = h.e2e.state().hp;
  let hitsTaken = 0;
  let damageTaken = 0;
  let hitstopFrames = 0;
  let presses = 0;
  let dodges = 0;
  const latencies = [];
  let pending = null;
  let cadenceT = 0;
  let frames = 0;
  let ttk = null;
  let foeCount = 0;
  let engageS = null;
  let timeToDie = null;
  let landed = 0;
  let dodgeFrames = 0;
  let dodgeDir = [0, 0];
  let lastFoeHp = foeHp(snapFoes());
  const lastState = new Map();
  const hurtRun = new Map();
  let maxHurtChain = 0;
  let hurtFrames = 0;
  let aliveFrames = 0;
  const cap = enc.capSeconds * FPS;
  for (; frames < cap; frames++) {
    const all = snapFoes();
    // A sleeping gargoyle is scenery until woken; the game does not count it as a live foe either.
    const live = all.filter((e) => e.alive && e.state !== 'sleep');
    if (frames === 0) foeCount = live.length;
    if (live.length === 0) { ttk = frames / FPS; break; }
    const st = h.e2e.state();
    if (st.hp <= 0 || st.area !== enc.area || st.mode === 'over') { timeToDie = frames / FPS; break; }
    let best = null;
    for (const f of live) {
      const d = Math.hypot(f.x - player.x, f.z - player.z);
      if (!best || d < best.d) best = { f, d };
    }
    // Stunlock signal: unbroken frames each foe spends in 'hurt'.
    all.forEach((f, i) => {
      if (!f.alive) return;
      aliveFrames += 1;
      if (f.state === 'hurt') {
        hurtFrames += 1;
        const run = (hurtRun.get(i) ?? 0) + 1;
        hurtRun.set(i, run);
        if (run > maxHurtChain) maxHurtChain = run;
      } else hurtRun.set(i, 0);
    });
    const pad = PAD();
    const dx = best.f.x - player.x;
    const dz = best.f.z - player.z;
    let dodgeNow = false;
    if (pilot === 'dodger' && dodgeFrames === 0) {
      all.forEach((f, i) => {
        const prev = lastState.get(i);
        if (!dodgeNow && f.alive && prev === 'tele' && ATTACK_STATES.has(f.state) && Math.hypot(f.x - player.x, f.z - player.z) < 3) {
          const d = Math.max(0.001, Math.hypot(f.x - player.x, f.z - player.z));
          dodgeDir = [-(f.x - player.x) / d, -(f.z - player.z) / d];
          dodgeNow = true;
        }
      });
      if (dodgeNow) { dodgeFrames = 3; dodges += 1; }
    }
    all.forEach((f, i) => lastState.set(i, f.state));
    if (dodgeFrames > 0) {
      // Frame 1: the reaction frame (nothing pressed). Frames 2-3: dodge held, stick away.
      if (dodgeFrames <= 2) { pad.buttons[4] = true; pad.axes = [dodgeDir[0], dodgeDir[1], 0, 0]; }
      dodgeFrames -= 1;
      cadenceT = 0;
    } else if (best.d > 1.75) {
      pad.axes = [dx / best.d, dz / best.d, 0, 0];
      cadenceT = 0;
    } else {
      pad.axes = [(dx / best.d) * 0.3, (dz / best.d) * 0.3, 0, 0];
      if (cadenceT % 6 < 2) pad.buttons[7] = true;
      if (cadenceT % 6 === 0) {
        presses += 1;
        if (!pending && player.state === 'idle') pending = { frame: frames, hp: foeHp(all) };
      }
      cadenceT += 1;
    }
    h.pk.injectPad(pad);
    const sims = h.count('updatePlayer');
    h.step(1);
    if (h.count('updatePlayer') === sims && h.e2e.state().mode === 'playing') hitstopFrames += 1;
    const nowHp = h.e2e.state().hp;
    const fh = foeHp(snapFoes());
    if (engageS === null && (nowHp < hp || fh < lastFoeHp)) engageS = frames / FPS;
    if (nowHp < hp) { hitsTaken += 1; damageTaken += hp - nowHp; }
    hp = nowHp;
    if (fh < lastFoeHp) landed += 1;
    lastFoeHp = fh;
    if (pending) {
      if (fh < pending.hp) { latencies.push((frames + 1 - pending.frame) * 1000 / FPS); pending = null; }
      else if (frames - pending.frame > FPS) pending = null;
    }
  }
  h.pk.injectPad(null);
  const r2 = (v) => Math.round(v * 100) / 100;
  const mean = latencies.length ? latencies.reduce((a, b) => a + b, 0) / latencies.length : null;
  const survived = timeToDie === null;
  const fightS = ttk !== null && engageS !== null ? r2(ttk - engageS) : null;
  return {
    encounter,
    kind: enc.kind,
    area: enc.area,
    seed,
    pilot,
    weight: { ...player.weight },
    ttk: ttk === null ? null : r2(ttk),
    foeCount,
    engageS: engageS === null ? null : r2(engageS),
    fightS,
    duration: r2(frames / FPS),
    capped: ttk === null && survived,
    hitsTaken,
    damageTaken,
    timeToDie: timeToDie === null ? null : r2(timeToDie),
    survived,
    hpLeft: r2(Math.max(0, survived ? hp : 0) / Math.max(1, maxHp)),
    latencyMs: mean === null ? null : Math.round(mean * 10) / 10,
    hitstopFrames,
    hitstopPerHit: landed ? r2(hitstopFrames / landed) : 0,
    damageFrames: landed,
    maxHurtChainS: r2(maxHurtChain / FPS),
    hurtShare: aliveFrames ? Math.round((hurtFrames / aliveFrames) * 1000) / 1000 : 0,
    presses,
    dodges,
    foes: snapFoes().map((e) => e.kind),
    left: snapFoes().filter((e) => e.alive).map((e) => `${e.kind}:${e.state}:${e.hp}/${e.maxHp}@${e.x.toFixed(1)},${e.z.toFixed(1)}`),
  };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const result = await runHere(JSON.parse(process.argv[2] ?? '{}'));
  process.stdout.write(JSON.stringify({ cell: result }) + '\n');
  process.exit(0);
}
