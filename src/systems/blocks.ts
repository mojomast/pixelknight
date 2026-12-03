import { hitsAny, type AABB } from '../collision';
import { areaById, type AreaId, type Dir, type Link, type Verb } from '../region';
import type { BuiltRoom, PushBlock } from '../rooms';
import type { ArenaRun, SetPiece } from '../setpieces';
import { TUNE } from '../tune';

/** State the block/collision region reads (getters) and effects it causes (callbacks). */
export interface BlocksDeps {
  getRoom: () => BuiltRoom | null;
  getRoomCleared: () => boolean;
  getRoomRewardClaimed: () => boolean;
  getEntryDir: () => Dir | null;
  getArena: () => { piece: SetPiece; run: ArenaRun } | null;
  getVerbs: () => Set<Verb>;
  linkOpen: (link: Link) => boolean;
  /** The player circle; resolveBlocks nudges x/z in place. */
  getPlayer: () => { x: number; z: number; r: number };
  getWish: () => { x: number; z: number };
  onPush: () => void;
  onPushDust: (x: number, z: number) => void;
}

export function createBlocks(deps: BlocksDeps) {
  const activeSolids = (): AABB[] => {
    const room = deps.getRoom();
    const roomCleared = deps.getRoomCleared();
    const roomRewardClaimed = deps.getRoomRewardClaimed();
    const arena = deps.getArena();
    const entryDir = deps.getEntryDir();
    const verbs = deps.getVerbs();
    if (!room) return [];
    const list = room.solids.slice();
    if (!room.blueprint.areaId) {
      if (!roomCleared || !roomRewardClaimed) {
        for (const ex of room.exits) list.push(ex.solid);
      }
      return list;
    }
    for (const ex of room.exits) {
      if (arena?.run.sealed) {
        list.push(ex.solid);
        continue;
      }
      const entrance = entryDir !== null && ex.dir === entryDir;
      const link = areaById(room.blueprint.areaId as AreaId).links.find((item) => item.dir === ex.dir);
      const pass = entrance || (link ? deps.linkOpen(link) : false);
      if (!pass || !roomCleared && !entrance) {
        list.push(ex.solid);
        continue;
      }
      if (link?.gate === 'phase' && verbs.has('phase') && !entrance) {
        list.push({ ...ex.solid, phase: true });
      } else if ((link?.gate === 'climb' || link?.gate === 'grapple') && !entrance) {
        list.push(ex.solid);
      }
    }
    return list;
  };

  const blockBoxes = (skip?: PushBlock): AABB[] => {
    const room = deps.getRoom();
    if (!room) return [];
    return room.blocks.filter((b) => b !== skip).map((b) => ({
      minX: b.x - b.half,
      maxX: b.x + b.half,
      minZ: b.z - b.half,
      maxZ: b.z + b.half,
    }));
  };

  const plateDown = (): boolean => {
    const room = deps.getRoom();
    if (!room || !room.plate) return false;
    const b = room.blocks[0];
    if (!b) return false;
    return Math.hypot(b.x - room.plateX, b.z - room.plateZ) < 0.72;
  };

  const slideBlocks = (dt: number) => {
    const room = deps.getRoom();
    if (!room) return;
    for (const block of room.blocks) {
      if (!block.sliding) continue;
      block.slide += dt / TUNE.pushTime;
      const k = Math.min(1, block.slide);
      const s = k * k * (3 - 2 * k);
      block.x = block.fromX + (block.toX - block.fromX) * s;
      block.z = block.fromZ + (block.toZ - block.fromZ) * s;
      if (k >= 1) block.sliding = false;
      block.mesh.position.set(block.x, 0.58, block.z);
    }
  };

  const tryPush = (block: PushBlock, dirX: number, dirZ: number): boolean => {
    const room = deps.getRoom();
    if (block.sliding || !room) return false;
    if (dirX <= 0 || dirZ !== 0 || block.x >= room.plateX - 0.1) return false;
    const step = Math.min(TUNE.pushStep, room.plateX - block.x);
    const nx = block.x + dirX * step;
    const nz = block.z;
    const walls = activeSolids().concat(blockBoxes(block));
    if (hitsAny(nx, nz, block.half - 0.04, walls)) return false;
    block.sliding = true;
    block.slide = 0;
    block.fromX = block.x;
    block.fromZ = block.z;
    block.toX = nx;
    block.toZ = nz;
    deps.onPush();
    deps.onPushDust(nx, nz);
    return true;
  };

  const resolveBlocks = () => {
    const room = deps.getRoom();
    const player = deps.getPlayer();
    if (!room || room.blocks.length === 0) return;
    const wish = deps.getWish();
    const walls = activeSolids();
    for (const block of room.blocks) {
      const dx = player.x - block.x;
      const dz = player.z - block.z;
      const penX = player.r + block.half - Math.abs(dx);
      const penZ = player.r + block.half - Math.abs(dz);
      if (penX <= 0 || penZ <= 0) continue;
      if (penX < penZ) {
        const dir = dx < 0 ? 1 : -1;
        if (!block.sliding && Math.sign(wish.x) === dir && Math.abs(wish.x) > 0.35) tryPush(block, dir, 0);
        const nx = player.x + (dx >= 0 ? penX : -penX);
        if (!hitsAny(nx, player.z, player.r, walls)) player.x = nx;
      } else {
        const nz = player.z + (dz >= 0 ? penZ : -penZ);
        if (!hitsAny(player.x, nz, player.r, walls)) player.z = nz;
      }
    }
  };
  return { activeSolids, blockBoxes, plateDown, slideBlocks, tryPush, resolveBlocks };
}
