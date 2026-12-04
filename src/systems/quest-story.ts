import { Group, Mesh, type BufferGeometry, type Material } from 'three/webgpu';
import type { AreaId, Dir, Verb } from '../region';
import type { BuiltRoom } from '../rooms';
import type { Hud } from '../hud';
import type { QUESTS as Quests } from '../quest';
import type { BARK_SPOTS as BarkSpots } from '../story';
import type { roomExtent as RoomExtentFn } from '../roomsize';
import type { SideQuest } from '../sidequests';
import type { LoreMarker } from './lore-npc';
import type { Merchant } from '../shop.ts';
import type { MetaState } from '../meta';
import type { Settings } from '../settings';
import type { Viewport } from '../ports/viewport';
import type { AutoSave } from '../qol.ts';
import type { RunState } from './runstate';

type Quest = (typeof Quests)[number];
type NpcMarker = { speaker: string; mesh: Mesh; alert: Group; merchant: boolean };

/** Scene objects `addStoryToRoom` builds NPCs, alert marks and merchant stalls from. */
export interface QuestStoryArt {
  npcGeometry: BufferGeometry;
  npcMaterial: Material;
  merchantMaterial: Material;
  questAlertMaterial: Material;
  questAlertStemGeometry: BufferGeometry;
  questAlertDotGeometry: BufferGeometry;
  merchantStallGeometry: BufferGeometry;
  merchantStallMaterial: Material;
  merchantLanternGeometry: BufferGeometry;
  merchantLanternMaterial: Material;
}

/**
 * What the quest tracker and NPC placement read and write. Every runtime helper arrives here rather than
 * through an import, so the test harness's spy on `game.ts` imports (`sideStatus`, `questBeats`, `nextExit`,
 * `roomExtent`) still sees each call.
 */
export interface QuestStoryDeps {
  /** Shared state: `extra`, `meta`, `verbs` and `sideHudDirty` (read at point of use). */
  run: RunState;
  hud: Hud;
  autoSave: AutoSave;
  localStore: Parameters<typeof import('../meta').saveMeta>[1];
  player: { x: number; z: number };
  cleared: Set<AreaId>;
  visited: Set<AreaId>;
  shortcuts: Set<string>;
  art: QuestStoryArt;
  getRoom: () => BuiltRoom | null;
  getAreaId: () => AreaId | null;
  getEntryDir: () => Dir | null;
  getRoomCleared: () => boolean;
  getRunOver: () => boolean;
  getPaused: () => boolean;
  getMapOpen: () => boolean;
  getModalMode: () => 'none' | 'sanctuary' | 'shrine' | 'well';
  getStarted: () => boolean;
  getWon: () => boolean;
  getSettings: () => Settings;
  getViewport: () => Viewport;
  getNpcMarkers: () => NpcMarker[];
  setNpcMarkers: (next: NpcMarker[]) => void;
  setLoreMarkers: (next: LoreMarker[]) => void;
  getQuestShown: () => number;
  setQuestShown: (next: number) => void;
  getEndingRequested: () => boolean;
  setEndingRequested: (next: boolean) => void;
  getPresentingEnding: () => boolean;
  presentEnding: () => void;
  projectToScreen: (x: number, y: number, z: number) => { x: number; y: number; visible: boolean };
  promptGlyph: (action: string) => string;
  placeLorePages: (id: AreaId, extent: { halfW: number; halfD: number }) => void;
  queueScript: (key: string) => void;
  saveMeta: (meta: MetaState, store: QuestStoryDeps['localStore']) => void;
  verbName: (verb: Verb) => string;
  QUESTS: readonly Quest[];
  QUEST_IDS: readonly string[];
  questIndex: (state: { verbs: Set<Verb>; cleared: Set<AreaId>; visited: Set<AreaId>; won: boolean }) => number;
  questBeats: (prev: number, idx: number, ids: readonly string[]) => readonly string[];
  questHint: (step: Quest, glyphs: { dodge: string; grapple: string }) => string;
  nextExit: (from: AreaId, target: AreaId, verbs: Set<Verb>, shortcuts: Set<string>) => { dir: Dir; to: AreaId; hops: number } | null;
  SIDE_QUESTS: readonly SideQuest[];
  sideStatus: (quest: SideQuest, side: RunState['extra']['side']) => string;
  MERCHANTS: readonly Merchant[];
  BARK_SPOTS: typeof BarkSpots;
  merchantAt: (area: AreaId) => Merchant | undefined;
  hitsAny: (x: number, z: number, r: number, solids: BuiltRoom['solids']) => boolean;
  roomExtent: typeof RoomExtentFn;
  areaById: (id: AreaId) => { title: string; size: string; kind: string };
}

export function createQuestStory(deps: QuestStoryDeps) {
  const { run, hud, autoSave, localStore, player, cleared, visited, shortcuts, art, QUESTS, QUEST_IDS, SIDE_QUESTS, MERCHANTS, BARK_SPOTS } = deps;
  const { promptGlyph, projectToScreen, queueScript, saveMeta, verbName, questIndex, questBeats, questHint, nextExit, sideStatus, merchantAt, hitsAny, roomExtent, areaById, placeLorePages } = deps;

  const DIR_NAME: Record<Dir, string> = { n: 'North', e: 'East', s: 'South', w: 'West' };

  const questGlyphs = () => ({
    dodge: promptGlyph('dodge'),
    grapple: promptGlyph('grapple'),
  });

  /** Announce step changes, save progress, and steer the tracker, map and marker. */
  const tickQuest = () => {
    // Edit: `room`, `areaId`, `entryDir` are read once into consts (the closure `let`s are behind getters,
    // which TypeScript cannot narrow). Nothing in this function reassigns them.
    const room = deps.getRoom();
    const areaId = deps.getAreaId();
    const entryDir = deps.getEntryDir();
    if (!deps.getStarted()) {
      hud.quest(null);
      hud.questMarker(null);
      hud.sideQuests([]);
      return;
    }
    if (run.sideHudDirty) {
      run.sideHudDirty = false;
      hud.sideQuests(SIDE_QUESTS.flatMap((quest) => {
        const status = sideStatus(quest, run.extra.side);
        if (status !== 'active' && status !== 'ready') return [];
        const progress = run.extra.side.progress[quest.id] ?? 0;
        return [`${status === 'ready' ? '✓' : '○'} ${quest.title} · ${progress}/${quest.count}${status === 'ready' ? ' · return' : ''}`];
      }));
    }
    for (const npc of deps.getNpcMarkers()) {
      const quest = SIDE_QUESTS.find((entry) => entry.giver === npc.speaker && entry.area === areaId);
      const status = quest ? sideStatus(quest, run.extra.side) : 'done';
      npc.alert.visible = status === 'offered' || status === 'ready';
    }
    const idx = questIndex({ verbs: run.verbs, cleared, visited, won: deps.getWon() });
    if (idx !== deps.getQuestShown()) {
      const prev = deps.getQuestShown();
      deps.setQuestShown(idx);
      if (prev >= 0) autoSave.mark('quest');
      for (const key of questBeats(prev, idx, QUEST_IDS)) queueScript(key);
      if (idx > (run.meta.questBest ?? 0)) {
        run.meta.questBest = idx;
        saveMeta(run.meta, localStore);
      }
      if (!deps.getRunOver()) {
        const step = QUESTS[idx];
        if (step) {
          const heard = run.meta.questHeard.includes(step.id);
          const voice = `“${step.voice}” — ${step.speaker}`;
          if (prev < 0) hud.questToast(`QUEST ${idx + 1}/${QUESTS.length}`, step.title, questHint(step, questGlyphs()), voice);
          else hud.questToast(`QUEST COMPLETE · ${QUESTS[prev].title}`, `Next: ${step.title}`, questHint(step, questGlyphs()), voice);
          if (!heard) {
            run.meta.questHeard = [...run.meta.questHeard, step.id];
            saveMeta(run.meta, localStore);
          }
        }
      }
    }
    const step = QUESTS[idx];
    const playing = !deps.getRunOver() && !deps.getPaused() && !deps.getMapOpen() && deps.getModalMode() === 'none' && room !== null && areaId !== null;
    let markX: number | null = null;
    let markZ = 0;
    let next = '';
    if (!step) {
      next = 'The Sovereign is defeated.';
    } else if (areaId === step.target) {
      const grant = room?.extras.find((e) => e.kind === 'grant');
      if (step.done.kind === 'verb' && grant) {
        markX = grant.x;
        markZ = grant.z;
        next = `Here · touch the glowing pedestal for ${verbName(step.done.verb)}`;
      } else if (step.done.kind === 'clear') next = 'Here · defeat the Chain Seneschal';
      else if (step.done.kind === 'boss') next = 'Here · defeat the Sovereign';
      else next = 'Here';
    } else if (areaId) {
      const hop = nextExit(areaId, step.target, run.verbs, shortcuts);
      const exit = hop && room ? room.exits.find((ex) => ex.dir === hop.dir) : undefined;
      if (hop) {
        const left = hop.hops - 1;
        next = `${DIR_NAME[hop.dir]} door → ${areaById(hop.to).title}${left > 0 ? ` · ${left} more` : ''}`;
        const entrance = entryDir !== null && hop.dir === entryDir;
        if (!deps.getRoomCleared() && !entrance) next += ' (clear the room first)';
        if (exit) {
          markX = exit.x;
          markZ = exit.z;
        }
      } else {
        next = 'Explore to find a way through.';
      }
    }
    let angle: number | null = null;
    if (playing && markX !== null) {
      const { w, h } = deps.getViewport();
      const at = projectToScreen(markX, 1.4, markZ);
      const me = projectToScreen(player.x, 1.0, player.z);
      angle = Math.atan2(at.y - me.y, at.x - me.x);
      // Keep the marker clear of the HUD corners; the HUD also nudges it below the tracker.
      const mx = 64;
      const top = 120;
      const bottom = 130;
      const inside = at.visible && at.x >= mx && at.x <= w - mx && at.y >= top && at.y <= h - bottom;
      if (inside) {
        hud.questMarker({ x: at.x, y: at.y - 26, angle, edge: false });
      } else {
        const cx = w / 2;
        const cy = (top + h - bottom) / 2;
        const a = Math.atan2(at.y - cy, at.x - cx);
        const dx = Math.cos(a);
        const dy = Math.sin(a);
        const t = Math.min(Math.abs((w / 2 - mx) / (dx || 1e-6)), Math.abs(((h - top - bottom) / 2) / (dy || 1e-6)));
        hud.questMarker({ x: cx + dx * t, y: cy + dy * t, angle: a, edge: true });
      }
    } else {
      hud.questMarker(null);
    }
    if (deps.getSettings().questTracker) {
      hud.quest({
        step: idx + 1,
        total: QUESTS.length,
        best: run.meta.questBest ?? 0,
        title: step ? step.title : 'The Sovereign falls',
        hint: step ? questHint(step, questGlyphs()) : 'Every quest in the region is done.',
        next,
        angle,
      });
    } else {
      hud.quest(null);
    }
    if (deps.getEndingRequested() && idx === QUESTS.length && !deps.getPresentingEnding()) {
      deps.setEndingRequested(false);
      deps.presentEnding();
    }
  };

  const addStoryToRoom = (id: AreaId): void => {
    deps.setNpcMarkers([]);
    deps.setLoreMarkers([]);
    // Edit: `room` read once into a const, for the same narrowing reason as in `tickQuest`.
    const room = deps.getRoom();
    if (!room) return;
    const def = areaById(id);
    const extent = roomExtent(def.size, def.kind);
    const spots: { speaker: string; area: string }[] = BARK_SPOTS.map((spot) => ({ ...spot }));
    for (const merchant of MERCHANTS) {
      if (!spots.some((spot) => spot.speaker === merchant.speaker && spot.area === merchant.area)) {
        spots.push({ speaker: merchant.speaker, area: merchant.area });
      }
    }
    for (const quest of SIDE_QUESTS) {
      if (!spots.some((spot) => spot.speaker === quest.giver && spot.area === quest.area)) {
        spots.push({ speaker: quest.giver, area: quest.area });
      }
    }
    let spotIndex = 0;
    for (const spot of spots) {
      if (spot.area !== id) continue;
      const side = spotIndex % 2 === 0 ? -1 : 1;
      const candidates = [
        { x: side * extent.halfW * 0.3, z: extent.halfD * (0.24 + spotIndex * 0.12) },
        { x: -side * extent.halfW * 0.34, z: extent.halfD * 0.34 },
        { x: side * extent.halfW * 0.18, z: extent.halfD * 0.52 },
      ];
      let chosen = candidates[0]!;
      for (const candidate of candidates) {
        if (!hitsAny(candidate.x, candidate.z, 0.55, room.solids)) {
          chosen = candidate;
          break;
        }
      }
      const merchant = merchantAt(spot.area)?.speaker === spot.speaker;
      const mesh = new Mesh(art.npcGeometry, merchant ? art.merchantMaterial : art.npcMaterial);
      mesh.position.set(chosen.x, 0.63, chosen.z);
      room.group.add(mesh);
      const alert = new Group();
      const stem = new Mesh(art.questAlertStemGeometry, art.questAlertMaterial);
      stem.position.y = 0.18;
      const dot = new Mesh(art.questAlertDotGeometry, art.questAlertMaterial);
      dot.position.y = -0.16;
      alert.add(stem, dot);
      alert.position.set(chosen.x, 1.85, chosen.z);
      alert.visible = false;
      room.group.add(alert);
      deps.getNpcMarkers().push({ speaker: spot.speaker, mesh, alert, merchant });
      if (merchant) {
        const stall = new Mesh(art.merchantStallGeometry, art.merchantStallMaterial);
        stall.position.set(chosen.x - side * 0.95, 0.31, chosen.z + 0.25);
        const lantern = new Mesh(art.merchantLanternGeometry, art.merchantLanternMaterial);
        lantern.position.set(chosen.x - side * 0.95, 0.9, chosen.z + 0.25);
        room.group.add(stall, lantern);
      }
      spotIndex += 1;
    }
    placeLorePages(id, extent);
  };

  return { tickQuest, addStoryToRoom, questGlyphs };
}
