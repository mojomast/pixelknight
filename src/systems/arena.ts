import type { Bank } from '../assets';
import { hitsAny } from '../collision';
import { showAreaCard } from '../dialogue';
import type { Enemy } from '../enemy';
import type { ExtraSave } from '../extrasave';
import type { Hud } from '../hud';
import type { AudioCues } from '../ports/audio';
import type { AreaId } from '../region';
import { spawnFoe, type BuiltRoom } from '../rooms';
import { SET_PIECES, type ArenaRun, type SetPiece, type Wave } from '../setpieces';
import type { SideEvent } from '../sidequests';
import { createDangerDisc, type TelegraphRing } from '../vfx';
import type { Scene } from 'three/webgpu';

export type PendingArenaSpawn = { kind: Enemy['kind']; x: number; z: number; remaining: number; ring: TelegraphRing };

/** State the arena region reads (getters) and writes (setters), plus the effects it causes (callbacks). */
export interface ArenaDeps {
  scene: Scene;
  bank: Bank;
  audio: AudioCues;
  hud: Hud;
  getRoom: () => BuiltRoom | null;
  getAreaId: () => AreaId | null;
  getRunOver: () => boolean;
  getModalMode: () => 'none' | 'sanctuary' | 'shrine' | 'well';
  /** The player circle; only read. */
  getPlayer: () => { x: number; z: number; alive: boolean };
  getExtra: () => ExtraSave;
  setExtra: (value: ExtraSave) => void;
  getArena: () => { piece: SetPiece; run: ArenaRun } | null;
  setArena: (value: { piece: SetPiece; run: ArenaRun } | null) => void;
  /** Mutated in place (add/delete/clear); never reassigned. */
  getArenaFoes: () => Set<Enemy>;
  getArenaPending: () => PendingArenaSpawn[];
  setArenaPending: (value: PendingArenaSpawn[]) => void;
  getArenaEntryX: () => number;
  getArenaEntryZ: () => number;
  /** Builds the run; game.ts owns the ArenaRun import so the test harness can spy on it. */
  createRun: (piece: SetPiece) => ArenaRun;
  foeScale: () => number;
  gainShards: (amount: number) => void;
  grantRewardItem: (item: string | undefined) => void;
  saveExtra: () => void;
  onArenaCleared: () => void;
  advanceSide: (event: SideEvent) => void;
}

export function createArena(deps: ArenaDeps) {
  const { scene, bank, audio, hud } = deps;

  const removeArenaTelegraph = (pending: PendingArenaSpawn): void => {
    pending.ring.mesh.removeFromParent();
    pending.ring.mesh.geometry.dispose();
    const material = pending.ring.mesh.material;
    if (Array.isArray(material)) {
      for (const entry of material) entry.dispose();
    } else {
      material.dispose();
    }
  };
  const resetArena = (): void => {
    const arena = deps.getArena();
    const arenaFoes = deps.getArenaFoes();
    arena?.run.reset();
    deps.setArena(null);
    for (const pending of deps.getArenaPending()) removeArenaTelegraph(pending);
    deps.setArenaPending([]);
    for (const enemy of arenaFoes) {
      enemy.alive = false;
      enemy.model?.dispose();
      enemy.model = null;
      enemy.rig.mesh.removeFromParent();
      enemy.lane.mesh.removeFromParent();
      enemy.disc.mesh.removeFromParent();
    }
    arenaFoes.clear();
  };
  const currentSetPiece = (): SetPiece | undefined => {
    const areaId = deps.getAreaId();
    const extra = deps.getExtra();
    if (!areaId || extra.arenas.some((id) => SET_PIECES.find((piece) => piece.id === id)?.area === areaId)) return undefined;
    return SET_PIECES.find((piece) => piece.area === areaId && !extra.arenas.includes(piece.id));
  };
  const queueArenaWave = (foes: Wave['foes']): void => {
    const room = deps.getRoom();
    const player = deps.getPlayer();
    const arenaPending = deps.getArenaPending();
    if (!room) return;
    const b = room.bounds;
    const candidates = [
      { x: b.minX + 2.1, z: b.minZ + 2.1 },
      { x: b.maxX - 2.1, z: b.minZ + 2.1 },
      { x: b.minX + 2.1, z: b.maxZ - 2.1 },
      { x: b.maxX - 2.1, z: b.maxZ - 2.1 },
      { x: 0, z: b.minZ + 2.1 },
      { x: 0, z: b.maxZ - 2.1 },
      { x: b.minX + 2.1, z: 0 },
      { x: b.maxX - 2.1, z: 0 },
    ];
    let slot = 0;
    for (const group of foes) {
      for (let count = 0; count < group.count; count += 1) {
        let chosen = candidates[slot % candidates.length]!;
        for (let attempt = 0; attempt < candidates.length; attempt += 1) {
          const candidate = candidates[(slot + attempt) % candidates.length]!;
          if (!hitsAny(candidate.x, candidate.z, 0.75, room.solids)
            && Math.hypot(candidate.x - player.x, candidate.z - player.z) > 2.2) {
            chosen = candidate;
            break;
          }
        }
        const ring = createDangerDisc();
        ring.mesh.visible = true;
        ring.mesh.scale.setScalar(0.85);
        ring.mesh.position.set(chosen.x, 0.07, chosen.z);
        ring.progress.value = 0;
        room.group.add(ring.mesh);
        arenaPending.push({ kind: group.kind as Enemy['kind'], x: chosen.x, z: chosen.z, remaining: 0.6, ring });
        slot += 1;
      }
    }
  };
  const handleArenaEvents = (events: ReturnType<ArenaRun['start']>): void => {
    const active = deps.getArena();
    if (!active) return;
    for (const event of events) {
      if (event.type === 'intro') {
        showAreaCard(active.piece.title, event.text, 3000);
        audio.roar();
      } else if (event.type === 'wave') {
        queueArenaWave(event.foes);
        hud.flashRoomBanner(`${active.piece.title} · WAVE ${event.index + 1}`, 'Watch the floor: arena foes arrive in 0.6 seconds.');
      } else {
        const extra = deps.getExtra();
        if (!extra.arenas.includes(active.piece.id)) {
          deps.setExtra({ ...extra, arenas: [...extra.arenas, active.piece.id] });
          deps.gainShards(event.reward.shards);
          deps.grantRewardItem(event.reward.item);
          deps.saveExtra();
          deps.onArenaCleared();
          deps.advanceSide({ type: 'arena', id: `arena:${active.piece.area}` });
        }
        showAreaCard(active.piece.title, event.text, 3200);
        audio.stinger('clear');
        deps.setArena(null);
      }
    }
  };
  const updateArena = (dt: number): void => {
    const room = deps.getRoom();
    const player = deps.getPlayer();
    const arenaFoes = deps.getArenaFoes();
    const arenaPending = deps.getArenaPending();
    let arena = deps.getArena();
    if (!room || deps.getRunOver()) return;
    if (!arena) {
      const piece = currentSetPiece();
      if (!piece || !player.alive || deps.getModalMode() !== 'none') return;
      const centreRadius = Math.min(room.bounds.maxX - room.bounds.minX, room.bounds.maxZ - room.bounds.minZ) * 0.22;
      const foothold = Math.hypot(player.x - deps.getArenaEntryX(), player.z - deps.getArenaEntryZ()) > 3.2;
      if (!foothold || Math.hypot(player.x, player.z) >= centreRadius) return;
      arena = { piece, run: deps.createRun(piece) };
      deps.setArena(arena);
      for (const exit of room.exits) {
        exit.pad.visible = false;
        exit.gateMesh.position.y = 1.18;
      }
      handleArenaEvents(arena.run.start());
    }
    for (let index = arenaPending.length - 1; index >= 0; index -= 1) {
      const pending = arenaPending[index]!;
      pending.remaining -= dt;
      pending.ring.progress.value = Math.max(0, Math.min(1, 1 - pending.remaining / 0.6));
      if (pending.remaining > 0) continue;
      const enemy = spawnFoe(scene, bank, room, pending.kind, pending.x, pending.z, { hpScale: deps.foeScale() });
      arenaFoes.add(enemy);
      removeArenaTelegraph(pending);
      arenaPending.splice(index, 1);
    }
    let alive = arenaPending.length;
    for (const enemy of arenaFoes) if (enemy.alive) alive += 1;
    // Re-read live, as the closure variable was: handleArenaEvents(start()) may have cleared it.
    handleArenaEvents(deps.getArena()!.run.update(dt, alive));
  };

  return { removeArenaTelegraph, resetArena, currentSetPiece, queueArenaWave, handleArenaEvents, updateArena };
}
