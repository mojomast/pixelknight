// Test-only: the M4 scripted encounter (card #27). One fixed fight, run headless through the
// real game, so variant A and variant B can be compared on the same footing:
//   - same seed, same room, same foes, same player start, same (default) camera;
//   - the same scripted pilot: walk at the nearest live foe, and once in reach press light
//     attack on a fixed 6-frame cadence (2 frames held). No dodges, no heavies.
// The only thing that changes between runs is the `weight` URL switch.
//
// It reports, per run:
//   ttk          seconds until every foe in the room is dead (null if not within the cap)
//   hitsTaken    times the knight lost health
//   latencyMs    mean time from a light press made while idle to that swing's first damage
//   firstLatencyMs  the same for the first press of the fight
//   hitstopFrames   frames the simulation was frozen by hit-stop (hitstopPerHit: per damage frame)
//   presses      light presses sent
//
// Each run happens in its own Node process, so module-level counters from an earlier boot
// (foe ids, projectile ids) cannot leak into the next run and every run is reproducible.
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { bootGame } from './game.mjs';

export const ENCOUNTER = { area: 'cloister', start: { x: 0, z: 3 }, seed: 'M4-WEIGHT', capSeconds: 60, cadence: 6, held: 2 };
const FPS = 60;
const PAD = () => ({ buttons: Array(17).fill(false), axes: [0, 0, 0, 0] });

/**
 * Run the encounter in a fresh process. `query` is the URL switch, e.g. 'weight=a'.
 * `rows` optionally overrides tuning-table rows first, e.g. { A: { hitstop: 1 } }.
 */
export async function runEncounter({ query = '', rows = null } = {}) {
  const out = execFileSync(process.execPath, ['--experimental-strip-types', '--no-warnings', fileURLToPath(import.meta.url), JSON.stringify({ query, rows })], { encoding: 'utf8', maxBuffer: 1 << 24 });
  const line = out.trim().split('\n').filter((l) => l.startsWith('{"encounter":')).at(-1);
  if (!line) throw new Error('encounter: no result\n' + out.slice(-2000));
  return JSON.parse(line).encounter;
}

async function runHere({ query = '', rows = null } = {}) {
  if (rows) {
    const W = await import('../../src/content/combatweight.ts');
    for (const [k, v] of Object.entries(rows)) Object.assign(W.COMBAT_WEIGHT[k], v);
  }
  const h = await bootGame({ query });
  h.game.startRun(ENCOUNTER.seed);
  h.step(10);
  await h.clearScreens();
  h.e2e.teleport(ENCOUNTER.area, ENCOUNTER.start.x, ENCOUNTER.start.z);
  h.step(1);
  await h.clearScreens();
  const player = h.called('updatePlayer').at(-1)?.args[0];
  if (!player) throw new Error('encounter: no player');
  const foes = () => h.pk.snap().enemies.filter((e) => e.alive);
  const foeHp = () => h.pk.snap().enemies.reduce((sum, e) => sum + (e.alive ? e.hp : 0), 0);

  let hp = h.e2e.state().hp;
  let hitsTaken = 0;
  let hitstopFrames = 0;
  let presses = 0;
  const latencies = [];
  let pending = null;
  let cadenceT = 0;
  let frames = 0;
  let ttk = null;
  let landed = 0;
  let lastFoeHp = foeHp();
  const cap = ENCOUNTER.capSeconds * FPS;
  for (; frames < cap; frames++) {
    const live = foes();
    if (live.length === 0) { ttk = frames / FPS; break; }
    if (h.e2e.state().hp <= 0 || h.e2e.state().mode === 'over') break;
    let best = null;
    for (const f of live) {
      const d = Math.hypot(f.x - player.x, f.z - player.z);
      if (!best || d < best.d) best = { f, d };
    }
    const pad = PAD();
    const dx = best.f.x - player.x;
    const dz = best.f.z - player.z;
    const reach = 1.25 + 0.5;
    if (best.d > reach) {
      pad.axes = [dx / best.d, dz / best.d, 0, 0];
      cadenceT = 0;
    } else {
      // Face the foe with a light touch of the stick, then press on the cadence.
      pad.axes = [(dx / best.d) * 0.3, (dz / best.d) * 0.3, 0, 0];
      const press = cadenceT % ENCOUNTER.cadence < ENCOUNTER.held;
      if (press) pad.buttons[7] = true;
      if (cadenceT % ENCOUNTER.cadence === 0) {
        presses += 1;
        if (!pending && player.state === 'idle') pending = { frame: frames, hp: foeHp() };
      }
      cadenceT += 1;
    }
    h.pk.injectPad(pad);
    const sims = h.count('updatePlayer');
    h.step(1);
    if (h.count('updatePlayer') === sims && h.e2e.state().mode === 'playing') hitstopFrames += 1;
    const nowHp = h.e2e.state().hp;
    if (nowHp < hp) hitsTaken += 1;
    hp = nowHp;
    const fh = foeHp();
    if (fh < lastFoeHp) landed += 1;
    lastFoeHp = fh;
    if (pending) {
      if (fh < pending.hp) {
        latencies.push((frames + 1 - pending.frame) * 1000 / FPS);
        pending = null;
      } else if (frames - pending.frame > FPS) pending = null;
    }
  }
  h.pk.injectPad(null);
  const mean = latencies.length ? latencies.reduce((a, b) => a + b, 0) / latencies.length : null;
  return {
    ttk: ttk === null ? null : Math.round(ttk * 100) / 100,
    hitsTaken,
    latencyMs: mean === null ? null : Math.round(mean * 10) / 10,
    firstLatencyMs: latencies.length ? Math.round(latencies[0] * 10) / 10 : null,
    hitstopFrames,
    hitstopPerHit: landed ? Math.round((hitstopFrames / landed) * 100) / 100 : 0,
    damageFrames: landed,
    presses,
    frames,
    foes: h.pk.snap().enemies.map((e) => e.kind),
    survived: h.e2e.state().hp > 0,
    weight: { ...player.weight },
  };
}

/** Markdown table of A vs B results. */
export function formatTable(rows) {
  const head = '| variant | time-to-kill (s) | hits taken | input-to-hit latency, mean (ms) | first press latency (ms) | hit-stop frames per hit | light presses |';
  const sep = '|---|---|---|---|---|---|---|';
  const line = ([name, r]) => `| ${name} | ${r.ttk ?? 'not within ' + ENCOUNTER.capSeconds + 's'} | ${r.hitsTaken} | ${r.latencyMs ?? '-'} | ${r.firstLatencyMs ?? '-'} | ${r.hitstopPerHit} | ${r.presses} |`;
  return [head, sep, ...rows.map(line)].join('\n');
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const result = await runHere(JSON.parse(process.argv[2] ?? '{}'));
  process.stdout.write(JSON.stringify({ encounter: result }) + '\n');
  process.exit(0);
}
