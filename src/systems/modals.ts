import { SANCTUARY_SHARDS } from '../content/relicplacements.ts';
import { isRestArea, REST_AREAS } from '../pacing';
import { respecFee, spentPoints } from '../build.ts';
import { spawnFoe } from '../rooms.ts';
import { spawn } from '../vfx';
import type { Hud, SanctuaryOption, WellCard } from '../hud';
import type { AudioCues } from '../ports/audio';
import type { MetaState } from '../meta';
import type { BuiltRoom } from '../rooms.ts';
import type { AreaId } from '../region';
import type { BoonId, CurseId, OathId, WellPact } from '../runmods';
import type { ParticleKind } from '../particles';
import type { Flipbook } from '../vfx';

type ModalMode = 'none' | 'sanctuary' | 'shrine' | 'well';

/** What the sanctuary, shrine and well modals read and write: the player, the run's reward flags, and the modal state. */
export interface ModalsDeps {
  /** Scene objects and pools; mutated in place. */
  hud: Hud;
  audio: AudioCues;
  scene: Parameters<typeof spawnFoe>[0];
  bank: Parameters<typeof spawnFoe>[1];
  particles: { emitBurst: (x: number, y: number, z: number, n: number, kind: ParticleKind, color: number, speed?: number) => void };
  heals: Flipbook[];
  /** The player circle; mutated in place. */
  player: { x: number; z: number; hp: number; maxHp: number; shield: number; maxShield: number };
  meta: MetaState;
  /** A Set mutated in place (add), never reassigned. */
  cleared: Set<AreaId>;
  /** Closure helpers that stay in `game.ts`. */
  floatAt: (x: number, y: number, z: number, text: string, cls?: string) => void;
  runScoreMult: () => number;
  runShardMult: () => number;
  gainShards: (n: number) => void;
  syncBuild: () => void;
  foeScale: () => number;
  healAmount: (base: number) => number;
  pushTags: () => void;
  respecSkills: () => { refund: number; fee: number };
  /** Modal state: the three `let`s stay in `game.ts`. */
  getModalMode: () => ModalMode;
  setModalMode: (next: ModalMode) => void;
  getSanctuaryOptions: () => SanctuaryOption[];
  setSanctuaryOptions: (next: SanctuaryOption[]) => void;
  getModalSelected: () => number;
  setModalSelected: (next: number) => void;
  /** Reassigned `let`s read here: read at point of use. */
  getRoom: () => BuiltRoom | null;
  getWellPact: () => WellPact | null;
  getAreaId: () => AreaId | null;
  getOathId: () => OathId;
  getScore: () => number;
  /** Reassigned `let`s written here. */
  setScore: (next: number) => void;
  setRoomRewardClaimed: (next: boolean) => void;
  setRoomCleared: (next: boolean) => void;
  getRoomsClearedCount: () => number;
  setRoomsClearedCount: (next: number) => void;
  setCheckpoint: (next: AreaId | null) => void;
  setBoon: (next: BoonId | null) => void;
  setCurse: (next: CurseId | null) => void;
  setBoonName: (next: string | null) => void;
  setCurseName: (next: string | null) => void;
}

export function createModals(deps: ModalsDeps) {
  const { hud, audio, scene, bank, particles, heals, player, meta, cleared, floatAt, runScoreMult, runShardMult, gainShards, syncBuild, foeScale, healAmount, pushTags, respecSkills } = deps;

  const openSanctuaryModal = () => {
    deps.setSanctuaryOptions([
      {
        id: 'heal',
        title: 'Ember Hearth',
        badge: 'REST · VITALITY',
        icon: 'icons/chalice.png',
        desc: deps.getOathId() === 'greed'
          ? `Greed Pact: restore only +${healAmount(1)} HP and refill Aegis. No extra Max HP.`
          : `Restore +${healAmount(3)} HP, gain +1 Max HP for this adventure, and refill Aegis.`,
      },
      {
        id: 'shards',
        title: 'Shard Purse',
        badge: 'REST · SHARDS',
        icon: 'icons/crown.png',
        desc: `Take +${Math.round(SANCTUARY_SHARDS * runShardMult())} shards and refill Aegis. No extra Max HP.`,
      },
    ]);
    deps.setModalMode('sanctuary');
    deps.setModalSelected(0);
    hud.showSanctuaryOffer(deps.getSanctuaryOptions(), 0);
  };

  const openShrineModal = () => {
    const spent = spentPoints({ skills: meta.skills ?? [] });
    const fee = respecFee(spent);
    const refund = spent - fee;
    const desc = spent === 0
      ? 'Nothing to respec: you have no skills.'
      : `Refund every skill: +${refund} skill points come back (fee ${fee}). You will be weaker until you spend them again on the title's Sanctuary tab; Quit to title saves this adventure.`;
    deps.setSanctuaryOptions([
      {
        id: 'respec',
        title: 'Respec',
        badge: 'SHRINE · SKILLS',
        icon: 'icons/chalice.png',
        desc,
      },
      {
        id: 'leave',
        title: 'Leave',
        badge: 'SHRINE',
        icon: 'icons/chalice.png',
        desc: 'Keep your skills as they are.',
      },
    ]);
    deps.setModalMode('shrine');
    deps.setModalSelected(0);
    hud.showShrineOffer(deps.getSanctuaryOptions(), 0);
  };

  const openWellModal = () => {
    // Narrowing: the closure's `let` is read once here.
    const wellPact = deps.getWellPact();
    if (!wellPact || deps.getModalMode() !== 'none') return;
    const cards: WellCard[] = [
      {
        id: 'drink',
        title: `${wellPact.boonName} / ${wellPact.curseName}`,
        badge: 'DRINK · BOON AND CURSE',
        icon: wellPact.icon,
        desc: `${wellPact.boonDesc} Curse: ${wellPact.curseDesc}`,
      },
      {
        id: 'ambush',
        title: 'Break the Seal',
        badge: REST_AREAS.includes('well') ? 'CLEAN SEAL · SAFE' : 'FIGHT · CLEAN SEAL',
        icon: 'icons/fang.png',
        desc: REST_AREAS.includes('well')
          ? 'Refuse the pact. The keeper stills the shades; the seal pays shards with no curse.'
          : 'Refuse the pact. Three shades rise. Win, and the seal pays shards with no curse.',
      },
    ];
    deps.setModalMode('well');
    deps.setModalSelected(0);
    hud.showWellOffer(cards, 0);
  };

  const pickModal = (idx: number) => {
    // Narrowing: these `let`s are read once per pick; nothing in the body reassigns them.
    const areaId = deps.getAreaId();
    const oathId = deps.getOathId();
    const modalMode = deps.getModalMode();
    if (modalMode === 'sanctuary') {
      const opt = deps.getSanctuaryOptions()[idx];
      if (!opt) return;
      deps.setModalMode('none');
      hud.hideModal();
      if (opt.id === 'heal') {
        deps.setRoomRewardClaimed(true);
        if (oathId === 'greed') {
          player.hp = Math.min(player.maxHp, player.hp + healAmount(1));
        } else {
          player.maxHp += 1;
          player.hp = Math.min(player.maxHp, player.hp + healAmount(3));
        }
        player.shield = player.maxShield;
        if (areaId) deps.setCheckpoint(areaId);
        audio.heal();
        spawn(heals, player.x, 0.1, player.z, 0.45);
        particles.emitBurst(player.x, 0.8, player.z, 22, 'heal', 0x55ffaa, 3.6);
        floatAt(player.x, 1.8, player.z, oathId === 'greed' ? `+${healAmount(1)} HP` : `+${healAmount(3)} HP · +1 MAX HP`, 'heal');
      } else if (opt.id === 'shards') {
        deps.setRoomRewardClaimed(true);
        const pay = Math.round(SANCTUARY_SHARDS * runShardMult());
        gainShards(pay);
        player.shield = player.maxShield;
        if (areaId) deps.setCheckpoint(areaId);
        audio.key();
        particles.emitBurst(player.x, 0.8, player.z, 22, 'loot', 0xffd255, 3.6);
        floatAt(player.x, 1.8, player.z, `+${pay} SHARDS`, 'relic');
      }
    } else if (modalMode === 'shrine') {
      const opt = deps.getSanctuaryOptions()[idx];
      if (!opt) return;
      deps.setModalMode('none');
      hud.hideModal();
      if (opt.id === 'respec' && (meta.skills?.length ?? 0) > 0) {
        const { refund } = respecSkills();
        floatAt(player.x, 1.8, player.z, `+${refund} SKILL POINTS`, 'relic');
      }
    } else if (modalMode === 'well') {
      const choice = idx === 0 ? 'drink' : 'ambush';
      const room = deps.getRoom();
      const wellPact = deps.getWellPact();
      if (!room || !wellPact) return;
      deps.setModalMode('none');
      hud.hideModal();
      if (choice === 'drink') {
        deps.setBoon(wellPact.boon);
        deps.setCurse(wellPact.curse);
        deps.setBoonName(wellPact.boonName);
        deps.setCurseName(wellPact.curseName);
        if (wellPact.boon === 'iron_lung') {
          player.maxHp += 2;
          player.hp += 2;
        }
        if (wellPact.curse === 'brittle') {
          player.maxHp = Math.max(1, player.maxHp - 1);
          player.hp = Math.min(player.hp, player.maxHp);
        }
        syncBuild();
        deps.setRoomCleared(true);
        deps.setRoomRewardClaimed(true);
        if (areaId) {
          cleared.add(areaId);
          deps.setRoomsClearedCount(cleared.size);
        } else {
          deps.setRoomsClearedCount(deps.getRoomsClearedCount() + 1);
        }
        const shardGain = Math.round(14 * runShardMult());
        gainShards(shardGain);
        deps.setScore(deps.getScore() + Math.round(180 * runScoreMult()));
        audio.relic();
        particles.emitBurst(player.x, 1.1, player.z, 24, 'loot', 0x9ec4ff, 4.4);
        floatAt(player.x, 1.9, player.z, `${wellPact.boonName} / ${wellPact.curseName}`, 'relic');
        pushTags();
      } else {
        room.ambush = true;
        if (areaId && isRestArea(areaId)) {
          audio.stinger('grant');
          hud.flashRoomBanner('SEAL CALMED', 'The keeper stills the shades. The seal pays out clean.');
        } else {
          spawnFoe(scene, bank, room, 'shade', -2.2, -2.2, { hpScale: foeScale() });
          spawnFoe(scene, bank, room, 'shade', 2.3, -3.1, { hpScale: foeScale() });
          spawnFoe(scene, bank, room, 'moth', 0.2, -5.2, { hpScale: foeScale() });
          audio.roar();
          hud.flashRoomBanner('SEAL BROKEN', 'Shades answer. A clean payout waits if you win.');
        }
      }
    }
  };

  return { openSanctuaryModal, openShrineModal, openWellModal, pickModal };
}
