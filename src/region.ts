import { AREAS } from './content/areas.ts';
import type { AreaDef, AreaId, Dir, Gate, Link, Verb } from './content/areas.ts';
import { ALL_AREAS, REGION_IDS, REGIONS, type RegionDef, type RegionId } from './content/regions.ts';
import type { QuestStep } from './content/quests.ts';

export { AREAS } from './content/areas.ts';
export { ALL_AREAS, DEFAULT_REGION, REGION_IDS, REGIONS } from './content/regions.ts';
export type { AreaDef, AreaId, Dir, Gate, Link, Squad, Verb } from './content/areas.ts';
export type { RegionDef, RegionId } from './content/regions.ts';

/** Rooms in the Sunlit Keep. Use regionAreaCount() for the region being played. */
export const AREA_COUNT = AREAS.length;

const BY_ID = new Map(ALL_AREAS.map((area) => [area.id, area]));
const REGION_OF = new Map<AreaId, RegionId>(REGION_IDS.flatMap((r) => REGIONS[r].areas.map((a): [AreaId, RegionId] => [a.id, r])));

export function areaById(id: AreaId): AreaDef {
  const area = BY_ID.get(id);
  if (!area) throw new Error(`Unknown area ${id}`);
  return area;
}

// The region being played. It defaults to the Keep so pure tests and the title scene see the
// original map; the game calls useRegion() when an adventure begins, and every room entered
// through enterRegionArea() pulls the active region to the one that room belongs to.
let active: RegionId = 'keep';

// The active region's main quest line, as one array object refilled on every region change, so a
// system that was handed it once (src/systems/quest-story.ts) always reads the current line.
const liveQuests: QuestStep[] = [...REGIONS.keep.quests];
const liveQuestIds: string[] = liveQuests.map((step) => step.id);
export const ACTIVE_QUESTS: readonly QuestStep[] = liveQuests;
export const ACTIVE_QUEST_IDS: readonly string[] = liveQuestIds;

function setActive(id: RegionId): void {
  if (id === active) return;
  active = id;
  liveQuests.splice(0, liveQuests.length, ...REGIONS[id].quests);
  liveQuestIds.splice(0, liveQuestIds.length, ...liveQuests.map((step) => step.id));
}

export function activeRegion(): RegionDef {
  return REGIONS[active];
}

export function regionOf(id: AreaId): RegionDef {
  return REGIONS[REGION_OF.get(id) ?? 'keep'];
}

/** Makes `id` the active region and returns its start room. */
export function useRegion(id: RegionId): AreaId {
  setActive(id);
  return REGIONS[id].start;
}

/** The area's definition, with the active region moved to the one it belongs to. */
export function enterRegionArea(id: AreaId): AreaDef {
  setActive(REGION_OF.get(id) ?? active);
  return areaById(id);
}

export function regionAreaCount(): number {
  return REGIONS[active].areas.length;
}

export function opposite(dir: Dir): Dir {
  if (dir === 'n') return 's';
  if (dir === 's') return 'n';
  if (dir === 'e') return 'w';
  return 'e';
}

export function verbName(verb: Verb): string {
  if (verb === 'phase') return 'Phase Step';
  if (verb === 'climb') return 'Rook Climb';
  return 'Hook';
}

export function gateHint(gate: Gate): string {
  if (gate === 'phase') return 'Dash through · Phase Step';
  if (gate === 'climb') return 'Climb · Rook Climb';
  if (gate === 'grapple') return 'Hook the ring';
  if (gate === 'shortcut') return 'Sealed from the far side';
  return 'Open';
}

export function linkPassable(link: Link, verbs: ReadonlySet<Verb>, shortcuts: ReadonlySet<string>): boolean {
  if (link.gate === 'open') return true;
  if (link.gate === 'phase') return verbs.has('phase');
  if (link.gate === 'climb') return verbs.has('climb');
  if (link.gate === 'grapple') return verbs.has('grapple');
  return link.shortcut ? shortcuts.has(link.shortcut) : false;
}

/**
 * Cold-start reachability for one region (the active one by default). Clearing a reached room is
 * assumed; that is the skill gate, not a lock.
 */
export function auditReachability(region: RegionDef = activeRegion()): string[] {
  const problems: string[] = [];
  const verbs = new Set<Verb>();
  const shortcuts = new Set<string>();
  const seen = new Set<AreaId>();
  const areas = region.areas;
  let grew = true;
  while (grew) {
    grew = false;
    for (const area of areas) {
      if (area.id !== region.start && !reachableFrom(areas, area.id, verbs, shortcuts, seen)) continue;
      if (!seen.has(area.id)) {
        seen.add(area.id);
        grew = true;
      }
      if (area.grant && !verbs.has(area.grant)) {
        verbs.add(area.grant);
        grew = true;
      }
      for (const link of area.links) {
        if (link.opens && link.shortcut && !shortcuts.has(link.shortcut)) {
          shortcuts.add(link.shortcut);
          grew = true;
        }
      }
    }
  }
  for (const area of areas) {
    if (!seen.has(area.id)) problems.push(`unreachable ${area.id}`);
  }
  for (const area of areas) {
    for (const link of area.links) {
      if (regionOf(link.to) !== region) problems.push(`${area.id} ${link.dir} leaves the region for ${link.to}`);
      const back = areaById(link.to).links.some((other) => other.to === area.id);
      if (!back) problems.push(`one-way ${area.id} ${link.dir} → ${link.to}`);
    }
  }
  return problems;
}

function reachableFrom(
  areas: readonly AreaDef[],
  id: AreaId,
  verbs: ReadonlySet<Verb>,
  shortcuts: ReadonlySet<string>,
  seen: ReadonlySet<AreaId>,
): boolean {
  for (const area of areas) {
    if (!seen.has(area.id)) continue;
    for (const link of area.links) {
      if (link.to === id && linkPassable(link, verbs, shortcuts)) return true;
    }
  }
  return false;
}

export type MapCell = {
  col: number;
  row: number;
  name: string;
  state: 'seen' | 'visited' | 'here';
  mark: string;
  /** The current quest target. */
  quest?: boolean;
  /** The next room on the quest route. */
  route?: boolean;
};

export function mapCells(
  visited: ReadonlySet<AreaId>,
  here: AreaId | null,
  questTarget: AreaId | null = null,
  questNext: AreaId | null = null,
): MapCell[] {
  const adjacent = new Set<AreaId>();
  for (const id of visited) {
    for (const link of areaById(id).links) adjacent.add(link.to);
  }
  const cells: MapCell[] = [];
  for (const area of activeRegion().areas) {
    const known = visited.has(area.id) || adjacent.has(area.id);
    if (!known && area.id !== questTarget) continue;
    const state = area.id === here ? 'here' : visited.has(area.id) ? 'visited' : 'seen';
    cells.push({
      col: area.col,
      row: area.row,
      name: state === 'seen' && area.id !== questTarget ? 'Unknown' : area.title,
      state,
      mark: area.boss ? 'B' : area.miniboss ? 'M' : area.shrine ? 'S' : area.secret ? '?' : area.grant ? '▲' : '',
      ...(area.id === questTarget ? { quest: true } : {}),
      ...(area.id === questNext && area.id !== questTarget ? { route: true } : {}),
    });
  }
  return cells;
}
