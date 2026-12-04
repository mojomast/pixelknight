import type { Bank } from '../assets';
import { bossWarded, phaseOf } from '../core/foephases.ts';
import type { Enemy } from '../enemy';
import type { AudioCues } from '../ports/audio';
import { spawnFoe, type BuiltRoom } from '../rooms';
import type { Scene } from 'three/webgpu';

/** State the boss add-wave reads (getters) plus the effects it causes (callbacks). */
export interface BossWaveDeps {
  scene: Scene;
  bank: Bank;
  audio: AudioCues;
  getRoom: () => BuiltRoom | null;
  foeScale: () => number;
  getElapsed: () => number;
  showText: (x: number, y: number, z: number, text: string, cls: string) => void;
}

export function createBossWave(deps: BossWaveDeps) {
  let wardTextAt = -1;
  const isWarded = (enemy: Enemy): boolean => {
    const room = deps.getRoom();
    return enemy.kind === 'boss' && room !== null && bossWarded(enemy, room.enemies);
  };

  // Waves are sequential within a phase: the next one is called only once the previous shades die.
  const waveSteps = new Map<number, { didPhase: number; step: number }>();

  const onAddWave = (enemy: Enemy): void => {
    if (!enemy.alive || enemy.didPhase < 1) return;
    const room = deps.getRoom();
    if (!room) return;
    if (isWarded(enemy)) return;
    const phase = phaseOf(enemy);
    const waves = Math.max(1, phase?.waves ?? 1);
    let record = waveSteps.get(enemy.id);
    if (!record || record.didPhase !== enemy.didPhase) {
      record = { didPhase: enemy.didPhase, step: 0 };
      waveSteps.set(enemy.id, record);
    }
    if (record.step >= waves) return;
    record.step += 1;
    const adds = phase?.adds ?? 0;
    const waveId = enemy.id * 1000 + record.step;
    enemy.wavePhase = enemy.didPhase;
    enemy.waveId = waveId;
    if (adds <= 0) return;
    deps.audio.roar();
    deps.showText(enemy.x, 2.1, enemy.z, 'ADDS CALLED', 'hurt');
    const spots = [{ x: 2.4, z: 1.2 }, { x: -2.4, z: -1.2 }, { x: 0, z: 2.4 }];
    for (let i = 0; i < adds; i++) {
      const spot = spots[i] ?? spots[spots.length - 1]!;
      const shade = spawnFoe(deps.scene, deps.bank, room, 'shade', enemy.x + spot.x, enemy.z + spot.z, { hpScale: deps.foeScale() });
      shade.summonedBy = enemy.id;
      shade.waveId = waveId;
    }
  };

  const showWard = (enemy: Enemy): void => {
    const now = deps.getElapsed();
    if (now - wardTextAt < 1) return;
    wardTextAt = now;
    deps.showText(enemy.x, 1.5, enemy.z, 'WARDED', 'hurt');
  };

  return { onAddWave, isWarded, showWard };
}
