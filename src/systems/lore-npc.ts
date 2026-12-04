import { Mesh, type BufferGeometry, type Material } from 'three/webgpu';
import type { AreaId } from '../region';
import { LORE } from '../codex';
import { addLore } from '../storyflow';
import type { BuiltRoom } from '../rooms';
import type { AudioCues } from '../ports/audio';
import type { SideEvent } from '../sidequests';
import type { RunState } from './runstate';

export type LoreMarker = { page: (typeof LORE)[number]; mesh: Mesh; phase: number };

/** State the lore-page pickups read and write (through `run`), plus the effects they cause. NPC markers and barks stay in game.ts. */
export interface LoreNpcDeps {
  /** Shared state: only `save` is read and written here. */
  run: RunState;
  audio: AudioCues;
  loreGeometry: BufferGeometry;
  loreMaterial: Material;
  getRoom: () => BuiltRoom | null;
  /** Read at the point of use: `game.ts` reassigns the array on every room change. */
  getLoreMarkers: () => LoreMarker[];
  /** `runStats` is reassigned on a new run, so it is read through a getter. */
  getRunStats: () => { lore: number };
  showPickup: (title: string) => void;
  advanceSide: (event: SideEvent) => void;
  saveCodex: () => void;
  checkAchievements: () => void;
}

export function createLoreNpc(deps: LoreNpcDeps) {
  const { run, audio, loreGeometry, loreMaterial, showPickup } = deps;

  /** Drops this area's unfound lore pages into the room; the caller has reset `loreMarkers` and checked `room`. */
  const placeLorePages = (id: AreaId, extent: { halfW: number; halfD: number }): void => {
    const room = deps.getRoom();
    if (!room) return;
    const loreMarkers = deps.getLoreMarkers();
    for (const page of LORE) {
      if (page.area !== id || run.save.lore.includes(page.id)) continue;
      const mesh = new Mesh(loreGeometry, loreMaterial);
      mesh.position.set(page.dx * extent.halfW, 0.72, page.dz * extent.halfD);
      room.group.add(mesh);
      loreMarkers.push({ page, mesh, phase: loreMarkers.length * 1.7 });
    }
  };

  const collectLore = (marker: LoreMarker): void => {
    run.save = addLore(run.save, marker.page.id);
    deps.saveCodex();
    marker.mesh.removeFromParent();
    const loreMarkers = deps.getLoreMarkers();
    const index = loreMarkers.indexOf(marker);
    if (index >= 0) loreMarkers.splice(index, 1);
    deps.getRunStats().lore = run.save.lore.length;
    showPickup(marker.page.title);
    deps.advanceSide({ type: 'lore', id: marker.page.id });
    audio.relic();
    audio.stinger('secret');
    deps.checkAchievements();
  };

  return { placeLorePages, collectLore };
}
