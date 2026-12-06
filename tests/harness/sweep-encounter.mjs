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
import { SET_PIECES } from '../../src/content/setpieces.ts';

const FPS = 60;
const PAD = () => ({ buttons: Array(17).fill(false), axes: [0, 0, 0, 0] });
const ATTACK_STATES = new Set(['charge', 'slash', 'slam', 'cast']);
// Card #174: the survivor pilot only circles a Prism Sentinel inside this range when `sidestep` is on.
const CIRCLE_RANGE = 2.6;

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
 * Prepare the saved profile and the starting knight for a build cell. Skills go into the same
 * meta save the game loads; relics go through the same run save the game resumes from. Both are
 * read by `computeBuildStats` in the real start path, so no stats are re-implemented here.
 */
async function prepareBuild(build) {
  const M = await import('../../src/meta.ts');
  const B = await import('../../src/build.ts');
  const R = await import('../../src/relics.ts');
  const meta = M.defaultMeta();
  meta.skills = [...(build.skills ?? [])];
  B.ensureSkills(meta);
  if (meta.skills.length !== new Set(build.skills ?? []).size) {
    throw new Error('sweep cell: unknown or locked build skill');
  }
  const known = new Set(R.RELICS.map((relic) => relic.id));
  for (const id of build.relics ?? []) if (!known.has(id)) throw new Error('sweep cell: unknown build relic ' + id);
  const store = {
    map: new Map(),
    getItem(key) { return this.map.has(key) ? this.map.get(key) : null; },
    setItem(key, value) { this.map.set(key, String(value)); },
    removeItem(key) { this.map.delete(key); },
  };
  M.saveMeta(meta, store);
  return { meta, storage: Object.fromEntries(store.map) };
}

async function startBuildRun(h, seed, build, prepared) {
  const { TUNE } = await import('../../src/tune.ts');
  const { RUN_KEY } = await import('../../src/runsave.ts');
  const stats = (await import('../../src/relics.ts')).computeBuildStats(build.relics ?? [], prepared.meta);
  const maxHp = TUNE.playerHp + stats.maxHpBonus + (prepared.meta.healthShards ?? 0);
  const run = {
    v: 1,
    seed: 'M5-' + seed,
    oath: 'unbound',
    modifiers: [],
    area: 'courtyard',
    entry: null,
    x: 0,
    z: 9,
    hp: maxHp,
    maxHp,
    visited: [],
    cleared: [],
    verbs: [],
    shortcuts: [],
    checkpoint: 'courtyard',
    revives: 2,
    score: 0,
    shards: 0,
    kills: 0,
    elapsed: 0,
    maxCombo: 0,
    relics: [...(build.relics ?? [])],
    boon: null,
    curse: null,
    noHitRooms: 0,
    damageTaken: 0,
    perfectDodges: 0,
    ripostes: 0,
    shop: { dmg: 0, crit: 0, speed: 0, shield: 0 },
    bosses: [],
  };
  h.env.storage.setItem(RUN_KEY, JSON.stringify(run));
  if (!h.game.continueRun()) throw new Error('sweep cell: the build save was rejected');
}

/**
 * Run one cell in a fresh process.
 * `weight` is a full or partial CombatWeight row (missing levers stay at 1, today's value).
 * `build` is optional: { relics: RelicId[], skills: string[] }. With no build the cell is exactly
 * today's cell, including its fields.
 * `sidestep` is optional and off by default: the survivor pilot strafes around a solid only when
 * it has been stuck for more than 20 frames while approaching. With it off the axes are unchanged.
 */
export async function runCell({ weight = {}, encounter, seed, pilot = 'press', build = null, sidestep = false }) {
  resolveEncounter(encounter);
  const arg = JSON.stringify({ weight, encounter, seed: String(seed), pilot, build, sidestep });
  const out = execFileSync(process.execPath, ['--experimental-strip-types', '--no-warnings', fileURLToPath(import.meta.url), arg], { encoding: 'utf8', maxBuffer: 1 << 24 });
  const line = out.trim().split('\n').filter((l) => l.startsWith('{"cell":')).at(-1);
  if (!line) throw new Error('sweep cell: no result\n' + out.slice(-2000));
  return JSON.parse(line).cell;
}

async function runHere({ weight, encounter, seed, pilot, build = null, sidestep = false }) {
  const enc = resolveEncounter(encounter);
  const W = await import('../../src/content/combatweight.ts');
  Object.assign(W.COMBAT_WEIGHT.A, { ...W.NEUTRAL_WEIGHT, ...weight });
  const h0 = hashSeed(seed);
  const prepared = build ? await prepareBuild(build) : null;
  const h = await bootGame({ query: 'weight=a', mathSeed: h0, storage: prepared?.storage });
  if (build) await startBuildRun(h, seed, build, prepared);
  else h.game.startRun('M5-' + seed);
  h.step(10);
  await h.clearScreens();
  const ox = (((h0 & 0xffff) / 0xffff) - 0.5) * 1.5;
  const oz = ((((h0 >>> 16) & 0xffff) / 0xffff) - 0.5) * 1.5;
  h.e2e.teleport(enc.area, enc.start.x + ox, enc.start.z + oz);
  h.step(1);
  await h.clearScreens();
  const player = h.called('updatePlayer').at(-1)?.args[0];
  if (!player) throw new Error('sweep cell: no player');
  const appliedBuild = build ? {
    relics: [...h.pk.snap().relics],
    skills: [...prepared.meta.skills],
    maxHp: player.maxHp,
    maxShield: player.maxShield,
  } : null;
  const snapFoes = () => h.pk.snap().enemies;
  const foeHp = (list) => list.reduce((sum, e) => sum + (e.alive ? e.hp : 0), 0);

  const maxHp = h.e2e.state().maxHp;
  const setPiece = pilot === 'survivor' ? (SET_PIECES.find((p) => p.area === enc.area)?.id ?? null) : null;
  const solids = pilot === 'survivor' ? h.e2e.state().roomGeometry.solids : [];
  if (process.env.PK_TRACE) console.log('SOLIDS ' + JSON.stringify(solids.map((b) => [b.minX, b.maxX, b.minZ, b.maxZ])));
  let revives = 0;
  let virtualHp = maxHp;
  const seen = new Set();
  let sign = 1;
  let stuck = 0;
  let flipAt = -999;
  let lastPos = [player.x, player.z];
  let approachStuck = 0;
  let sidestepLeft = 0;
  let sidestepDir = [0, 0];
  let approachSign = 1;
  let approachPos = [player.x, player.z];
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
    const s = pilot === 'survivor' ? h.pk.snap() : null;
    const all = s ? s.enemies : snapFoes();
    // A sleeping gargoyle is scenery until woken; the game does not count it as a live foe either.
    const live = all.filter((e) => e.alive && e.state !== 'sleep');
    if (frames === 0) foeCount = live.length;
    if (pilot === 'survivor') {
      all.forEach((e, i) => { if (e.alive && e.state !== 'sleep') seen.add(i); });
      if (live.length === 0 && (setPiece === null || s.clearedArenas.includes(setPiece))) { ttk = frames / FPS; break; }
    } else if (live.length === 0) { ttk = frames / FPS; break; }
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
    if (pilot === 'survivor') {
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
            // Card #174: with the opt-in sidestep, a sentinel farther than CIRCLE_RANGE is approached like any other foe
            // (so a solid prop between the pilot and the sentinel is rounded) and circled only once the pilot is close.
            if (rear >= -0.2 && !(sidestep && dd > CIRCLE_RANGE)) {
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
            const canSidestep = sidestep && (target.kind !== 'sentinel' || dist > CIRCLE_RANGE);
            if (canSidestep && sidestepLeft > 0) {
              sidestepLeft -= 1;
              pad.axes = [sidestepDir[0], sidestepDir[1], 0, 0];
              cadenceT = 0;
              approachPos = [player.x, player.z];
              if (sidestepLeft === 0) approachStuck = 0;
            } else if (canSidestep) {
              if (frames > 0) {
                const moved = Math.hypot(player.x - approachPos[0], player.z - approachPos[1]);
                approachStuck = moved < 0.005 ? approachStuck + 1 : 0;
              }
              approachPos = [player.x, player.z];
              if (approachStuck > 20) {
                const blocked = (x, z) => solids.some((b) => x > b.minX - 0.45 && x < b.maxX + 0.45 && z > b.minZ - 0.45 && z < b.maxZ + 0.45);
                const perp = (sg) => [(-tz / dist) * sg, (tx / dist) * sg];
                const probeBlocked = (sg) => {
                  const p = perp(sg);
                  return blocked(player.x + p[0] * 0.5, player.z + p[1] * 0.5);
                };
                if (probeBlocked(approachSign)) approachSign = -approachSign;
                sidestepDir = perp(approachSign);
                sidestepLeft = target.kind === 'sentinel' ? 40 : 15; // #174: a sentinel behind a prop needs a longer detour
                approachStuck = 0;
                pad.axes = [sidestepDir[0], sidestepDir[1], 0, 0];
                cadenceT = 0;
              } else {
                pad.axes = [tx / dist, tz / dist, 0, 0];
                cadenceT = 0;
              }
            } else {
              pad.axes = [tx / dist, tz / dist, 0, 0];
              cadenceT = 0;
            }
          } else {
            if (sidestep) {
              approachStuck = 0;
              sidestepLeft = 0;
              approachPos = [player.x, player.z];
            }
            pad.axes = [(tx / dist) * 0.3, (tz / dist) * 0.3, 0, 0];
            if (cadenceT % 6 < 2) pad.buttons[7] = true;
            if (cadenceT % 6 === 0) {
              presses += 1;
              if (!pending && player.state === 'idle') pending = { frame: frames, hp: foeHp(all) };
            }
            cadenceT += 1;
          }
        }
      } else {
        const d = Math.hypot(player.x, player.z);
        if (d > 0.5) pad.axes = [-player.x / d, -player.z / d, 0, 0];
        else pad.axes = [0, 0, 0, 0];
        cadenceT = 0;
      }
    } else {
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
    }
    if (process.env.PK_TRACE && pilot === 'survivor' && live.length <= Number(process.env.PK_TRACE) && frames % 30 === 0) {
      const objs = [...new Set(h.called('updateEnemy').map((r) => r.args[0]))];
      const desc = live.map((f) => { const o = objs.find((q) => q.alive && Math.abs(q.x - f.x) < 0.01 && Math.abs(q.z - f.z) < 0.01); return `${f.kind}:${f.state}:${f.hp}@${f.x.toFixed(1)},${f.z.toFixed(1)}${o ? ' face ' + o.facingX.toFixed(2) + ',' + o.facingZ.toFixed(2) : ''}`; }).join(' | ');
      console.log(`T f=${frames} p=${player.x.toFixed(2)},${player.z.toFixed(2)} st=${player.state} ax=${pad.axes.slice(0, 2).map((v) => v.toFixed(2))} btn=${pad.buttons[7] ? 1 : 0} sign=${sign} stuck=${stuck} live: ${desc}`);
    }
    h.pk.injectPad(pad);
    const sims = h.count('updatePlayer');
    h.step(1);
    if (h.count('updatePlayer') === sims && h.e2e.state().mode === 'playing') hitstopFrames += 1;
    const nowHp = h.e2e.state().hp;
    const fh = foeHp(snapFoes());
    if (engageS === null && (nowHp < hp || fh < lastFoeHp)) engageS = frames / FPS;
    if (nowHp < hp) {
      hitsTaken += 1;
      damageTaken += hp - nowHp;
      if (pilot === 'survivor') {
        virtualHp -= hp - nowHp;
        if (virtualHp <= 0) { revives += 1; virtualHp = maxHp; }
      }
    }
    if (pilot === 'survivor') {
      if (player.alive && player.hp < player.maxHp) player.hp = player.maxHp;
      hp = player.maxHp;
    } else {
      hp = nowHp;
    }
    if (fh < lastFoeHp) landed += 1;
    lastFoeHp = fh;
    if (pending) {
      if (fh < pending.hp) { latencies.push((frames + 1 - pending.frame) * 1000 / FPS); pending = null; }
      else if (frames - pending.frame > FPS) pending = null;
    }
  }
  h.pk.injectPad(null);
  const finalSnap = pilot === 'survivor' ? h.pk.snap() : null;
  const r2 = (v) => Math.round(v * 100) / 100;
  const mean = latencies.length ? latencies.reduce((a, b) => a + b, 0) / latencies.length : null;
  const survived = timeToDie === null;
  const fightS = ttk !== null && engageS !== null ? r2(ttk - engageS) : null;
  const cell = {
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
  if (pilot === 'survivor') {
    cell.foesSeen = seen.size;
    cell.revives = revives;
    cell.setPiece = setPiece;
    cell.arenaCleared = setPiece !== null && finalSnap.clearedArenas.includes(setPiece);
  }
  if (appliedBuild) cell.build = appliedBuild;
  return cell;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const result = await runHere(JSON.parse(process.argv[2] ?? '{}'));
  process.stdout.write(JSON.stringify({ cell: result }) + '\n');
  process.exit(0);
}
