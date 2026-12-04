import { areaById, opposite, type AreaId, type Dir, type Link } from '../region';
import { TUNE } from '../tune';
import { spawn } from '../vfx';
import type { BuildStats } from '../relics';
import type { Enemy, strikeEnemy as StrikeEnemy } from '../enemy';
import type { Player } from '../player';
import type { BuiltRoom } from '../rooms';
import type { Hud } from '../hud';
import type { InputSource } from '../ports/input';
import type { ParticleSystem } from '../particles';
import type { AudioCues } from '../ports/audio';
import type { RunState } from './runstate';

/** State the Hook and Riposte casts read and write (through `run`), plus the effects they cause. */
export interface VerbsCastDeps {
  /** Shared state: only `verbs` is read here. */
  run: RunState;
  /** The player; mutated in place (stamina, state, iframes, hookT). */
  player: Player;
  audio: AudioCues;
  hud: Hud;
  particles: ParticleSystem;
  input: Pick<InputSource, 'rumble'>;
  opts: { rumble: boolean; reducedMotion: boolean };
  slashes: Parameters<typeof spawn>[0];
  focusMax: number;
  getRoom: () => BuiltRoom | null;
  getAreaId: () => AreaId | null;
  getEntryDir: () => Dir | null;
  getRoomCleared: () => boolean;
  getRunOver: () => boolean;
  getModalMode: () => 'none' | 'sanctuary' | 'shrine' | 'well';
  getArena: () => { run: { sealed?: boolean } } | null;
  /** Read at the point of use: the closure reassigns it. */
  getBuildStats: () => BuildStats;
  getRiposteGauge: () => number;
  setRiposteGauge: (v: number) => void;
  /** `riposteCasts += 1` */
  bumpRiposteCasts: () => void;
  getHitstop: () => number;
  setHitstop: (v: number) => void;
  sanctumOpen: () => boolean;
  linkOpen: (link: Link) => boolean;
  /** Passed in, not imported: game.ts owns this import so the test harness can spy on it. */
  strikeEnemy: typeof StrikeEnemy;
  damageEnemy: (
    enemy: Enemy,
    baseDamage: number,
    dirX: number,
    dirZ: number,
    optsHit: { knockMult?: number; source: 'melee'; pierce?: boolean },
  ) => unknown;
  handleEnemyDeath: (enemy: Enemy) => void;
  enterArea: (id: AreaId, from: Dir | null) => void;
  floatAt: (x: number, y: number, z: number, text: string, cls?: string) => void;
  gainFocus: (amount: number) => void;
  addComboHit: (basePoints: number) => void;
  addShake: (amount: number) => void;
  noteCoach: (event: 'riposte') => void;
}

export function createVerbsCast(deps: VerbsCastDeps) {
  const { run, player, audio, particles, input, opts, slashes, focusMax, floatAt, strikeEnemy, damageEnemy, enterArea } = deps;

  const castGrapple = () => {
    const room = deps.getRoom();
    const areaId = deps.getAreaId();
    if (!room || !player.alive || !areaId || deps.getModalMode() !== 'none' || deps.getArena()?.run.sealed) return;
    if (!run.verbs.has('grapple')) {
      floatAt(player.x, 1.7, player.z, 'NO HOOK', 'hurt');
      return;
    }
    const gate = room.exits.find((ex) => ex.gate === 'grapple' && Math.hypot(player.x - ex.x, player.z - ex.z) < 1.8);
    if (gate && player.stamina >= 22) {
      const link = areaById(areaId).links.find((item) => item.dir === gate.dir);
      if (link && link.to === 'sanctum' && !deps.sanctumOpen()) {
        floatAt(player.x, 1.7, player.z, 'CLEAR BOTH HALLS', 'hurt');
        return;
      }
      const entryDir = deps.getEntryDir();
      if (link && deps.linkOpen(link) && (deps.getRoomCleared() || (entryDir !== null && gate.dir === entryDir))) {
        player.stamina -= 22;
        input.rumble(0.35, 0.7, 90, opts.rumble && !opts.reducedMotion);
        particles.emitBurst(player.x, 0.8, player.z, 14, 'spark', 0xffc56a, 4);
        audio.door();
        enterArea(link.to, opposite(link.dir));
        return;
      }
    }
    if (player.stamina < 18) return;
    let best: Enemy | null = null;
    let bestD = 6.5;
    for (const enemy of room.enemies) {
      if (!enemy.alive || (enemy.kind === 'gargoyle' && !enemy.awake)) continue;
      const d = Math.hypot(enemy.x - player.x, enemy.z - player.z);
      const dx = enemy.x - player.x;
      const dz = enemy.z - player.z;
      const facing = dx * player.facingX + dz * player.facingZ;
      if (d < bestD && facing > 0) {
        best = enemy;
        bestD = d;
      }
    }
    if (!best) return;
    player.stamina -= 18;
    const dx = player.x - best.x;
    const dz = player.z - best.z;
    const dist = Math.hypot(dx, dz) || 1;
    if (best.kind !== 'sentinel') {
      best.x += (dx / dist) * Math.min(2.2, bestD - 1.1);
      best.z += (dz / dist) * Math.min(2.2, bestD - 1.1);
    }
    player.hookT = 1.25;
    input.rumble(0.55, 0.25, 120, opts.rumble && !opts.reducedMotion);
    damageEnemy(best, 1, dx / dist, dz / dist, { source: 'melee', pierce: true, knockMult: 0.4 });
    particles.emitBurst(best.x, 0.9, best.z, 12, 'spark', 0xffc56a, 3.6);
    floatAt(best.x, 1.7, best.z, 'HOOK', 'synergy');
    deps.gainFocus(12);
  };

  const castRiposte = () => {
    const room = deps.getRoom();
    if (!room || !player.alive || deps.getRunOver() || deps.getRiposteGauge() < focusMax) return;
    if (player.state === 'attack' || player.state === 'charge' || player.state === 'spin') {
      player.state = 'idle';
      player.stateT = 0;
      player.attack = null;
      player.queued = null;
    }
    deps.setRiposteGauge(0);
    deps.bumpRiposteCasts();
    deps.noteCoach('riposte');
    audio.riposte();
    player.iframes = Math.max(player.iframes, 0.26); player.riposteT = 0.26;
    const bonus = deps.getBuildStats().riposteBonus;
    let killed = false;
    for (const enemy of room.enemies) {
      if (!enemy.alive) continue;
      if (Math.hypot(enemy.x - player.x, enemy.z - player.z) > 2.85 + enemy.r) continue;
      const dx = enemy.x - player.x;
      const dz = enemy.z - player.z;
      const dist = Math.hypot(dx, dz) || 1;
      const hooked = player.hookT > 0;
      const res = strikeEnemy(enemy, 3 + bonus + (hooked ? 2 : 0), dx / dist, dz / dist, 1.4, true, 4);
      if (res === 'no') continue;
      floatAt(enemy.x, 1.6, enemy.z, hooked ? 'HOOK RIPOSTE' : `${3 + bonus}`, 'synergy');
      deps.addComboHit(80);
      if (res === 'kill') {
        deps.handleEnemyDeath(enemy);
        killed = true;
      }
    }
    if (killed && deps.getBuildStats().riposteRefund) deps.setRiposteGauge(Math.max(deps.getRiposteGauge(), 30));
    particles.emitBurst(player.x, 0.9, player.z, 28, 'spark', 0xb388ff, 5.4);
    spawn(slashes, player.x, 0.95, player.z, 0.3, 0, 0xd2c2ff, 1.4);
    deps.setHitstop(Math.max(deps.getHitstop(), opts.reducedMotion ? 0 : TUNE.hitstopHeavy));
    deps.addShake(TUNE.shakeHeavy);
  };

  return { castGrapple, castRiposte };
}
