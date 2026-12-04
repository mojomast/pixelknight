import { areaById, AREAS, type AreaId } from '../region';
import { merchantAt } from '../shop.ts';
import { REST_AREAS } from '../pacing';
import { LORE } from '../codex';
import { roomExtent } from '../roomsize';
import { MARKER_ICONS, layoutMap, type FogGrid, type MarkerSet, type Rect } from '../mapfog.ts';
import { TRAVEL_NODES, canTravel, unlockedNodes, type TravelNode } from '../travel.ts';
import type { MapCellView, Minimap, MinimapState } from '../minimap.ts';
import { startTravelFade, TRAVEL_ENTER_MS, type TravelFade } from './travelfade';
import { fullViewport, type Viewport } from '../ports/viewport';
import { collectHudRects } from '../adapters/dom/viewport';
import type { Hud } from '../hud';
import type { AudioCues } from '../ports/audio';
import type { KeyValueStore } from '../ports/storage';
import type { BuiltRoom } from '../rooms.ts';
import type { ArenaRun } from '../setpieces.ts';
import type { RunState } from './runstate';

/** The fog grid and the minimap share one set of bounds; derived from the area grid. */
export const MAP_BOUNDS = {
  minX: Math.min(...AREAS.map((area) => area.col)) - 0.5,
  maxX: Math.max(...AREAS.map((area) => area.col)) + 1,
  minZ: Math.min(...AREAS.map((area) => area.row)) - 0.5,
  maxZ: Math.max(...AREAS.map((area) => area.row)) + 1,
} as const;

/** What the minimap, fog, pins and shrine-travel panel read and write: the player, the run's lore, and the map-open flag. */
export interface MapTravelDeps {
  /** Scene objects and ports. */
  hud: Hud;
  audio: AudioCues;
  localStore: KeyValueStore;
  /**
   * Built in `game.ts` and passed in: the headless harness spies only the modules `game.ts` imports,
   * so constructing them here would blind `pk-hook4` (`new FogGrid`/`new Minimap`/`MarkerSet.parse`)
   * and `pk-f43` (`Minimap.setMarkers`). Their bodies are unchanged.
   */
  minimap: Minimap;
  fog: FogGrid;
  markers: MarkerSet;
  /** Storage keys, kept in `game.ts` where the fog and pins are parsed. */
  keys: { fog: string; markers: string };
  /** Only `run.save.lore` is read, at point of use. */
  run: RunState;
  /** The player circle; read only. */
  player: { x: number; z: number; facingX: number; facingZ: number };
  /** A Set mutated in place elsewhere, never reassigned; read only here. */
  visited: Set<AreaId>;
  /** Live options object; `reducedMotion` is read at point of use. */
  opts: { reducedMotion: boolean };
  /** The three `#map-*` elements, looked up in `game.ts`; any may be null. */
  els: { panel: HTMLElement | null; list: HTMLElement | null; status: HTMLElement | null };
  /** Closure helpers that stay in `game.ts`. */
  questTarget: () => AreaId | null;
  /** Every area id; `game.ts` keeps the set because `paintChart` uses it too. */
  allAreaIds: ReadonlySet<AreaId>;
  /** Marks the chart dirty and repaints it (the chart `let`s stay in `game.ts` with `paintChart`). */
  repaintChart: () => void;
  /** Reassigned `let`s read here: read at point of use. */
  getViewport: () => Viewport;
  getAreaId: () => AreaId | null;
  getRoom: () => BuiltRoom | null;
  getArena: () => { run: ArenaRun } | null;
  getStarted: () => boolean;
  getLastMs: () => number;
  readMapOpen: () => boolean;
  /** Reassigned `let`s written here. */
  writeMapOpen: (open: boolean) => void;
  setPausedState: (next: boolean) => void;
  setTravelFade: (next: { node: AreaId; timer: TravelFade } | null) => void;
}

export function createMapTravel(deps: MapTravelDeps) {
  const { hud, audio, localStore, run, player, visited, opts, els, questTarget, allAreaIds, minimap, fog, markers, keys } = deps;
  const mapTravelEl = els.panel;
  const mapTravelList = els.list;
  const mapStatusEl = els.status;

  let mapCellViews: MapCellView[] = [];
  const minimapState: MinimapState = {
    cells: mapCellViews,
    bounds: { ...MAP_BOUNDS },
    player: { x: 0, z: 0, heading: 0 },
    quest: null,
  };
  let lastFogArea: AreaId | null = null;
  let lastFogCX = 0;
  let lastFogCZ = 0;
  let lastFogSave = 0;
  let fogDirty = false;
  let lastMapDraw = 0;
  let travelOptions: TravelNode[] = [];
  let travelSelected = 0;

  const saveFog = (): void => {
    try {
      localStore.setItem(keys.fog, fog.serialize());
    } catch {
      // Ignore private-mode quota failures.
    }
  };
  const saveMarkers = (): void => {
    try {
      localStore.setItem(keys.markers, markers.serialize());
    } catch {
      // Ignore private-mode quota failures.
    }
  };

  const refreshMinimapMarkers = (): void => {
    const views = markers.list().map((pin) => ({
      id: pin.id,
      kind: pin.kind,
      x: pin.x,
      z: pin.z,
      label: pin.label,
    }));
    minimap.setMarkers(views, MARKER_ICONS);
  };

  const rebuildMarkers = (): void => {
    for (const pin of markers.list()) {
      if (pin.kind !== 'custom') markers.remove(pin.id);
    }
    const target = questTarget();
    if (target) {
      const area = areaById(target);
      markers.add('quest', area.col + 0.5, area.row + 0.5, 'Objective');
    }
    for (const id of visited) {
      const area = areaById(id);
      const isShop = Boolean(merchantAt(id));
      const isRest = Boolean(area.shrine || REST_AREAS.includes(id));
      // #43: a tile that is both a shop and a rest spot shows both pins side by side
      if (isShop) markers.add('shop', area.col + (isRest ? 0.3 : 0.5), area.row + 0.5, 'Merchant');
      if (isRest) {
        markers.add('rest', area.col + (isShop ? 0.7 : 0.5), area.row + 0.5, area.title.slice(0, 16));
      }
    }
    for (const node of unlockedNodes([...visited])) {
      const area = areaById(node.area as AreaId);
      markers.add('travel', area.col + 0.5, area.row + 0.5, node.name);
    }
    const loreAreas = new Set<string>();
    for (const page of LORE) {
      if (run.save.lore.includes(page.id)) loreAreas.add(page.area);
    }
    for (const id of loreAreas) {
      if (!allAreaIds.has(id as AreaId)) continue;
      const area = areaById(id as AreaId);
      markers.add('lore', area.col + 0.5, area.row + 0.5, 'Lore');
    }
    saveMarkers();
    refreshMinimapMarkers();
  };

  const refreshCells = (cells: readonly { col: number; row: number; name: string; state: string; mark: string; quest?: boolean; route?: boolean }[]): void => {
    mapCellViews = cells.map((cell) => ({
      col: cell.col,
      row: cell.row,
      revealed: cell.state !== 'seen' || fog.isRevealed(cell.col + 0.5, cell.row + 0.5),
      visited: cell.state === 'visited' || cell.state === 'here',
      here: cell.state === 'here',
      title: cell.name,
      mark: cell.quest ? '◆' : cell.route ? '·' : cell.mark,
    }));
    minimapState.cells = mapCellViews;
    const target = questTarget();
    if (target) {
      const area = areaById(target);
      minimapState.quest = { col: area.col, row: area.row };
    } else {
      minimapState.quest = null;
    }
  };

  const placeMapTravel = (rect: Rect): void => {
    if (!mapTravelEl) return;
    const width = Math.max(220, Math.min(300, rect.w * 0.38));
    mapTravelEl.style.left = `${Math.round(rect.x + 14)}px`;
    mapTravelEl.style.top = `${Math.round(rect.y + rect.h - 196)}px`;
    mapTravelEl.style.bottom = 'auto';
    mapTravelEl.style.width = `${Math.round(width)}px`;
  };

  const currentTravelNode = (): TravelNode | undefined => {
    const areaId = deps.getAreaId();
    return areaId ? TRAVEL_NODES.find((node) => node.area === areaId) : undefined;
  };

  const showMapStatus = (text: string): void => {
    if (mapStatusEl) mapStatusEl.textContent = text;
  };

  const paintTravelSelection = (): void => {
    if (!mapTravelList) return;
    const buttons = mapTravelList.querySelectorAll<HTMLButtonElement>('.map-travel-btn');
    buttons.forEach((button, index) => {
      button.classList.toggle('selected', index === travelSelected);
    });
  };

  const renderTravelPanel = (): void => {
    if (!mapTravelEl || !mapTravelList) return;
    const node = currentTravelNode();
    if (!deps.readMapOpen() || !node) {
      mapTravelEl.hidden = true;
      return;
    }
    travelOptions = unlockedNodes([...visited]).filter((entry) => entry.id !== node.id);
    travelSelected = Math.max(0, Math.min(travelSelected, travelOptions.length - 1));
    mapTravelList.replaceChildren();
    travelOptions.forEach((entry, index) => {
      const button = mapTravelList.ownerDocument.createElement('button');
      button.type = 'button';
      button.className = 'map-travel-btn';
      button.textContent = entry.name;
      button.addEventListener('click', () => travelTo(entry));
      if (index === travelSelected) button.classList.add('selected');
      mapTravelList.append(button);
    });
    mapTravelEl.hidden = false;
    showMapStatus(travelOptions.length > 0
      ? 'Up / Down choose · Enter travels · E pins this room'
      : 'Visit another shrine to unlock travel. E pins this room.');
  };

  const travelTo = (node: TravelNode): void => {
    const from = currentTravelNode();
    if (!from) {
      showMapStatus('Stand at a shrine or rest area to travel.');
      return;
    }
    const room = deps.getRoom();
    const arena = deps.getArena();
    const inCombat = Boolean(room && room.enemies.some((foe) => (
      foe.alive && (foe.kind !== 'gargoyle' || foe.awake)
    ))) || Boolean(arena?.run.sealed);
    const check = canTravel(from.id, node.id, [...visited], inCombat);
    if (!check.ok) {
      const reason = check.reason === 'combat'
        ? 'Foes still stir; travel is sealed in combat.'
        : check.reason === 'locked'
          ? 'Visit that shrine before you can return to it.'
          : check.reason === 'same'
            ? 'You are already here.'
            : 'That waypoint is unknown.';
      showMapStatus(reason);
      audio.uiBack();
      return;
    }
    audio.uiConfirm();
    setOpen(false);
    deps.setPausedState(true);
    hud.paused(false);
    audio.setPaused(true);
    // Edit: looked up through the list's owner document (no `document` in systems).
    const fade = mapTravelList?.ownerDocument.getElementById('travel-fade');
    if (fade) {
      fade.hidden = false;
      fade.classList.add('on');
    }
    deps.setTravelFade({ node: node.area as AreaId, timer: startTravelFade(deps.getLastMs(), opts.reducedMotion ? 0 : TRAVEL_ENTER_MS) });
  };

  const toggleCustomMarker = (): void => {
    const areaId = deps.getAreaId();
    if (!areaId) return;
    const area = areaById(areaId);
    const x = area.col + 0.5;
    const z = area.row + 0.5;
    const existing = markers.list().find((pin) => (
      pin.kind === 'custom' && Math.abs(pin.x - x) < 0.01 && Math.abs(pin.z - z) < 0.01
    ));
    if (existing) {
      markers.remove(existing.id);
      saveMarkers();
      refreshMinimapMarkers();
      showMapStatus('Pin removed.');
      audio.uiBack();
      return;
    }
    if (markers.list().filter((pin) => pin.kind === 'custom').length >= 8) {
      showMapStatus('Eight pins is the limit.');
      audio.uiBack();
      return;
    }
    markers.add('custom', x, z, 'Pin');
    saveMarkers();
    refreshMinimapMarkers();
    showMapStatus('Pin dropped here.');
    audio.uiConfirm();
  };

  const setOpen = (open: boolean): void => {
    deps.writeMapOpen(open);
    hud.mapOpen(false);
    minimap.setMode(open ? 'full' : 'mini');
    if (open) {
      const view = fullViewport(deps.getViewport());
      const hudRects = collectHudRects();
      placeMapTravel(layoutMap(view, hudRects, 0.8));
      minimap.resize(view, hudRects);
      rebuildMarkers();
      renderTravelPanel();
    } else if (mapTravelEl) {
      mapTravelEl.hidden = true;
      showMapStatus('');
    }
  };

  const revealFog = (): void => {
    const areaId = deps.getAreaId();
    if (!deps.getStarted() || !areaId) return;
    const area = areaById(areaId);
    const cx = Math.floor(player.x / 4);
    const cz = Math.floor(player.z / 4);
    if (areaId === lastFogArea && cx === lastFogCX && cz === lastFogCZ) return;
    lastFogArea = areaId;
    lastFogCX = cx;
    lastFogCZ = cz;
    fog.reveal(area.col + 0.5, area.row + 0.5, 1.6);
    fogDirty = true;
    deps.repaintChart();
  };

  const drawMinimap = (elapsed: number): void => {
    if (elapsed - lastMapDraw < 0.1) return;
    lastMapDraw = elapsed;
    const areaId = deps.getAreaId();
    const mp = minimapState.player;
    const area = areaId ? areaById(areaId) : null;
    if (mp && area) {
      const ext = roomExtent(area.size, area.kind);
      const fx = Math.max(-0.42, Math.min(0.42, player.x / Math.max(1, ext.halfW * 2)));
      const fz = Math.max(-0.42, Math.min(0.42, player.z / Math.max(1, ext.halfD * 2)));
      mp.x = area.col + 0.5 + fx;
      mp.z = area.row + 0.5 + fz;
      mp.heading = Math.atan2(player.facingX, player.facingZ);
    }
    minimap.draw(minimapState);
  };

  /** `enterArea`: re-reveal around the new area and rebuild the pins. */
  const onAreaEntered = (def: ReturnType<typeof areaById>): void => {
    lastFogArea = null;
    fog.reveal(def.col + 0.5, def.row + 0.5, 1.6);
    fogDirty = true;
    rebuildMarkers();
  };

  /** Per frame: reveal fog, draw the minimap, and flush the fog save every 6 s. */
  const frame = (elapsed: number): void => {
    revealFog();
    drawMinimap(elapsed);
    if (fogDirty && elapsed - lastFogSave > 6) {
      lastFogSave = elapsed;
      fogDirty = false;
      saveFog();
    }
  };

  /** `watchViewport` while the map is open. */
  const relayout = (): void => {
    if (deps.readMapOpen()) {
      const view = fullViewport(deps.getViewport());
      const hudRects = collectHudRects();
      placeMapTravel(layoutMap(view, hudRects, 0.8));
      minimap.resize(view, hudRects);
    }
  };

  /** New run: close the map and hide the travel panel. */
  const reset = (): void => {
    deps.writeMapOpen(false);
    minimap.setMode('mini');
    if (mapTravelEl) mapTravelEl.hidden = true;
  };

  /** Map input: step the selected travel node by -1 or +1 (wraps), when there are options. */
  const moveSelection = (dir: -1 | 1): void => {
    if (travelOptions.length === 0) return;
    travelSelected = (travelSelected + dir + travelOptions.length) % travelOptions.length;
    paintTravelSelection();
    audio.uiMove();
  };

  const confirmSelection = (): void => {
    if (travelOptions.length === 0) return;
    const node = travelOptions[travelSelected];
    if (node) travelTo(node);
  };

  return { setOpen, refreshCells, rebuildMarkers, onAreaEntered, frame, relayout, reset, moveSelection, confirmSelection, togglePin: toggleCustomMarker };
}
