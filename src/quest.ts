import { ACTIVE_QUESTS, activeRegion, areaById, linkPassable, type AreaId, type Dir, type RegionDef, type Verb } from './region.ts';
import { QUESTS, type QuestStep } from './content/quests.ts';

/**
 * Main quest line for one run. Each region has its own: the Keep's is QUESTS (./content/quests.ts),
 * the Salt Road's is in ./content/saltroad.ts, and ACTIVE_QUESTS (src/region.ts) is the one being
 * played. Lines are checked against their region's areas here: each step names a target room and a
 * completion condition, and auditQuests() proves the chain is walkable in order with only the
 * verbs earned by earlier steps.
 */

export { QUESTS };
export type { QuestStep };
export type { QuestDone } from './content/quests.ts';

export type QuestState = {
  verbs: ReadonlySet<Verb>;
  cleared: ReadonlySet<AreaId>;
  visited: ReadonlySet<AreaId>;
  won: boolean;
};

export function stepDone(step: QuestStep, s: QuestState): boolean {
  const d = step.done;
  if (d.kind === 'verb') return s.verbs.has(d.verb);
  if (d.kind === 'clear') return s.cleared.has(d.area);
  if (d.kind === 'enter') return s.visited.has(d.area);
  return s.won;
}

/** Index of the first unfinished step of the active line, or its length when the line is done. */
export function questIndex(s: QuestState): number {
  const i = ACTIVE_QUESTS.findIndex((step) => !stepDone(step, s));
  return i < 0 ? ACTIVE_QUESTS.length : i;
}

export function questHint(step: QuestStep, glyph: { dodge: string; grapple: string }): string {
  return step.hint.replace('{dodge}', glyph.dodge).replace('{grapple}', glyph.grapple);
}

export type Waypoint = { dir: Dir; to: AreaId; hops: number };

/**
 * Shortest passable route from `from` to `target`; returns the first exit.
 * null when already there or when no passable route exists.
 */
export function nextExit(
  from: AreaId,
  target: AreaId,
  verbs: ReadonlySet<Verb>,
  shortcuts: ReadonlySet<string>,
): Waypoint | null {
  if (from === target) return null;
  const first = new Map<AreaId, Dir>();
  const hops = new Map<AreaId, number>([[from, 0]]);
  const queue: AreaId[] = [from];
  while (queue.length > 0) {
    const id = queue.shift()!;
    for (const link of areaById(id).links) {
      if (hops.has(link.to) || !linkPassable(link, verbs, shortcuts)) continue;
      hops.set(link.to, hops.get(id)! + 1);
      first.set(link.to, id === from ? link.dir : first.get(id)!);
      if (link.to === target) {
        const dir = first.get(link.to)!;
        const to = areaById(from).links.find((l) => l.dir === dir)!.to;
        return { dir, to, hops: hops.get(link.to)! };
      }
      queue.push(link.to);
    }
  }
  return null;
}

/** Areas a player can stand in with these verbs, assuming each reached room is cleared. */
export function reachable(verbs: ReadonlySet<Verb>, region: RegionDef = activeRegion()): Set<AreaId> {
  const shortcuts = new Set<string>();
  const seen = new Set<AreaId>([region.start]);
  let grew = true;
  while (grew) {
    grew = false;
    for (const id of [...seen]) {
      for (const link of areaById(id).links) {
        if (link.opens && link.shortcut && !shortcuts.has(link.shortcut)) {
          shortcuts.add(link.shortcut);
          grew = true;
        }
        if (!seen.has(link.to) && linkPassable(link, verbs, shortcuts)) {
          seen.add(link.to);
          grew = true;
        }
      }
    }
  }
  return seen;
}

/** Empty when every step is reachable in order and grants match the region's areas. */
export function auditQuests(region: RegionDef = activeRegion()): string[] {
  const problems: string[] = [];
  const verbs = new Set<Verb>();
  const areas = region.areas;
  const quests = region.quests;
  const granted = new Set(areas.filter((a) => a.grant).map((a) => a.grant as Verb));
  for (const step of quests) {
    const area = areas.find((a) => a.id === step.target);
    if (!area) {
      problems.push(`${step.id}: unknown target ${step.target}`);
      continue;
    }
    if (!reachable(verbs, region).has(step.target)) problems.push(`${step.id}: ${step.target} not reachable with [${[...verbs].join(',')}]`);
    const d = step.done;
    if (d.kind === 'verb') {
      if (area.grant !== d.verb) problems.push(`${step.id}: ${step.target} does not grant ${d.verb}`);
      verbs.add(d.verb);
    } else if (d.kind === 'clear') {
      if (d.area !== step.target) problems.push(`${step.id}: clears ${d.area} but targets ${step.target}`);
      if (!area.miniboss && !area.boss) problems.push(`${step.id}: ${d.area} is not a boss beat`);
    } else if (d.kind === 'boss' && !area.boss) {
      problems.push(`${step.id}: ${step.target} has no boss`);
    }
  }
  for (const verb of granted) {
    if (!quests.some((q) => q.done.kind === 'verb' && q.done.verb === verb)) problems.push(`no step grants ${verb}`);
  }
  return problems;
}
