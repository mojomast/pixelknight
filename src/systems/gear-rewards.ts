import { Mesh, type BufferGeometry, type Material } from 'three/webgpu';
import { areaById, verbName, type AreaId, type Verb } from '../region';
import { RELICS, type BuildStats, type RelicId } from '../relics';
import { RELIC_PLACEMENTS } from '../content/relicplacements.ts';
import { grantGear, hasGear, type GearId } from '../gear';
import { saveMeta } from '../meta';
import { addLore } from '../storyflow';
import { SIDE_QUESTS, type onEvent as OnEvent, type sideStatus as SideStatus, type SideEvent, type SideQuest } from '../sidequests';
import { SPEAKERS } from '../story';
import type { BuiltRoom } from '../rooms';
import type { Hud } from '../hud';
import type { ParticleSystem } from '../particles';
import type { AudioCues } from '../ports/audio';
import type { KeyValueStore } from '../ports/storage';
import type { RunState } from './runstate';

/** State the gear/relic/side-reward region reads and writes (through `run`), plus the effects it causes. */
export interface GearRewardsDeps {
  /** Shared state: verbs, meta, extra, save, ownedRelics, gearMarkers, relicMarkers, sideHudDirty. */
  run: RunState;
  /** The player circle; mutated in place (hp, shield, phaseVerb). */
  player: { x: number; z: number; hp: number; maxHp: number; shield: number; maxShield: number; phaseVerb: boolean };
  audio: AudioCues;
  hud: Hud;
  particles: ParticleSystem;
  localStore: KeyValueStore;
  gearGeometry: BufferGeometry;
  gearMaterial: Material;
  allAreaIds: ReadonlySet<AreaId>;
  /** Passed in, not imported: game.ts owns these imports so the test harness can spy on them. */
  onEvent: typeof OnEvent;
  sideStatus: typeof SideStatus;
  showPickup: (title: string) => void;
  getRoom: () => BuiltRoom | null;
  getAreaId: () => AreaId | null;
  /** Read after `syncBuild()`: the closure reassigns it. */
  getBuildStats: () => BuildStats;
  syncBuild: () => void;
  floatAt: (x: number, y: number, z: number, text: string, cls?: string) => void;
  pushTags: () => void;
  gainShards: (amount: number) => void;
  saveCodex: () => void;
  saveExtra: () => void;
}

export function createGearRewards(deps: GearRewardsDeps) {
  const { run, player, audio, hud, particles, localStore, floatAt, pushTags, syncBuild, onEvent, sideStatus, showPickup } = deps;

  const grantVerb = (verb: Verb, x: number, z: number): void => {
    if (run.verbs.has(verb)) return;
    run.verbs.add(verb);
    player.phaseVerb = run.verbs.has('phase');
    audio.relic();
    audio.stinger('grant');
    particles.emitBurst(x, 1.1, z, 24, 'loot', 0x9cefff, 4.4);
    floatAt(x, 1.8, z, verbName(verb), 'relic');
    pushTags();
  };

  const grantWorldGear = (id: GearId, x: number, z: number): void => {
    if (hasGear(run.meta.gear, id)) return;
    run.meta.gear = grantGear(run.meta.gear, id);
    saveMeta(run.meta, localStore);
    syncBuild();
    if (id === 'charm-slot') {
      player.maxHp += 1;
      player.hp += 1;
      player.maxShield = deps.getBuildStats().roomShields;
      player.shield = Math.min(player.maxShield, player.shield + 1);
    }
    const marker = run.gearMarkers.find((item) => item.id === id);
    marker?.mesh.removeFromParent();
    run.gearMarkers = run.gearMarkers.filter((item) => item.id !== id);
    audio.relic();
    audio.stinger('grant');
    particles.emitBurst(x, 1.1, z, 22, 'loot', id === 'dash-strike' ? 0x7cefff : 0xffd27a, 4.2);
    floatAt(x, 1.8, z, id === 'dash-strike' ? 'GALE DASH' : 'HEART LOCKET', 'relic');
    showPickup(id === 'dash-strike' ? 'Gale Dash' : 'Heart Locket');
    pushTags();
  };

  const placeRelicPickup = (areaIdArg: AreaId): void => {
    const room = deps.getRoom();
    const p = RELIC_PLACEMENTS.find((placement) => placement.area === areaIdArg);
    if (!p || !room || run.ownedRelics.includes(p.relic)) return;
    const id = `${areaIdArg}-relic-${p.relic}`;
    if (room.extras.some((extra) => extra.id === id)) return;
    room.extras.push({ x: p.x, z: p.z, kind: 'relic', relic: p.relic, id });
    const mesh = new Mesh(deps.gearGeometry, deps.gearMaterial);
    mesh.position.set(p.x, 0.85, p.z);
    room.group.add(mesh);
    run.relicMarkers.push({ id: p.relic, mesh, phase: 0.8 });
  };

  const grantPlacedRelic = (id: RelicId, x: number, z: number): void => {
    const room = deps.getRoom();
    const areaId = deps.getAreaId();
    const def = RELICS.find((relic) => relic.id === id);
    if (!def || run.ownedRelics.includes(id)) return;
    run.ownedRelics = [...run.ownedRelics, id];
    syncBuild();
    player.maxShield = deps.getBuildStats().roomShields;
    player.shield = Math.max(player.shield, deps.getBuildStats().roomShields);
    hud.relics(run.ownedRelics);
    audio.relic();
    particles.emitBurst(x, 1.1, z, 26, 'loot', 0xffd255, 4.5);
    floatAt(x, 1.9, z, `+ ${def.name}`, 'relic');
    const marker = run.relicMarkers.find((item) => item.id === id);
    marker?.mesh.removeFromParent();
    run.relicMarkers = run.relicMarkers.filter((item) => item.id !== id);
    const extraId = areaId ? `${areaId}-relic-${id}` : null;
    const extraIndex = room?.extras.findIndex((extra) => extra.id === extraId) ?? -1;
    if (room && extraIndex >= 0) room.extras.splice(extraIndex, 1);
  };

  const grantRewardItem = (item: string | undefined): void => {
    if (!item) return;
    const def = RELICS.find((relic) => relic.id === item);
    if (!def) return;
    if (!run.extra.items.includes(item)) {
      run.extra = { ...run.extra, items: [...run.extra.items, item] };
      deps.saveExtra();
    }
    if (!run.ownedRelics.includes(def.id)) run.ownedRelics = [...run.ownedRelics, def.id];
    syncBuild();
    player.maxShield = deps.getBuildStats().roomShields;
    player.shield = Math.max(player.shield, deps.getBuildStats().roomShields);
    hud.relics(run.ownedRelics);
    audio.relic();
    particles.emitBurst(player.x, 1.1, player.z, 24, 'loot', 0xffd255, 4.5);
    floatAt(player.x, 1.9, player.z, `+ ${def.name}`, 'relic');
  };

  const grantSideReward = (reward: SideQuest['reward']): void => {
    if (reward.shards > 0) deps.gainShards(reward.shards);
    if (reward.lore) {
      run.save = addLore(run.save, reward.lore);
      deps.saveCodex();
      showPickup(reward.loreTitle ?? 'Side-story fragment');
    }
    grantRewardItem(reward.item);
  };

  const advanceSide = (event: SideEvent): void => {
    const previous = run.extra.side;
    const next = onEvent(previous, event);
    if (next === previous) return;
    run.extra = { ...run.extra, side: next };
    run.sideHudDirty = true;
    deps.saveExtra();
    for (const quest of SIDE_QUESTS) {
      if (sideStatus(quest, previous) !== 'ready' && sideStatus(quest, next) === 'ready') {
        hud.questToast('SIDE QUEST READY', quest.title, `Return to ${SPEAKERS[quest.giver]?.name ?? quest.giver} in ${deps.allAreaIds.has(quest.area as AreaId) ? areaById(quest.area as AreaId).title : quest.area}.`, '');
      }
    }
  };

  return { grantVerb, grantWorldGear, placeRelicPickup, grantPlacedRelic, grantRewardItem, grantSideReward, advanceSide };
}
