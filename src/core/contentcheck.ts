import { AREAS } from '../region.ts';
import { QUESTS } from '../quest.ts';
import { BESTIARY } from '../bestiary.ts';
import { MERCHANT, STOCK } from '../shop.ts';
import { SIDE_QUESTS } from '../sidequests.ts';
import { SET_PIECES } from '../setpieces.ts';
import { BARK_SPOTS, BARKS, SCRIPTS, SPEAKERS } from '../story.ts';
import { RELICS, computeBuildStats } from '../relics.ts';
import { defaultMeta } from '../meta.ts';
import { effectPlan } from '../extrasave.ts';
import { JOURNAL, LORE } from '../codex.ts';
import { RELIC_PLACEMENTS, RELIC_SHOPS } from '../content/relicplacements.ts';
import { AREA_DRESS, AREA_KITS, AREA_SQUADS } from '../areadress.ts';
import { THEMES } from '../sound/score.ts';
import type { RoomKind } from './types.ts';

export const CONTENT_SCHEMA_VERSION = 2;

const AREA_KINDS = ['courtyard', 'crypt', 'forge', 'puzzle', 'sanctuary', 'elite', 'boss', 'well'] as const satisfies readonly RoomKind[];
type MissingAreaKind = Exclude<RoomKind, (typeof AREA_KINDS)[number]>;
export const AREA_KINDS_EXHAUSTIVE: [MissingAreaKind] extends [never] ? true : never = true;

// #41: metres a pickup must keep from an exit point; at least the 1.45 m pickup radius.
export const RELIC_EXIT_CLEARANCE = 1.5;
type AABBLike = { minX: number; maxX: number; minZ: number; maxZ: number };
export type RelicSpotGeometry = {
  solids: readonly AABBLike[];
  lavaZones: readonly AABBLike[];
  exits: readonly { x: number; z: number }[];
};

export type ContentBundle = {
  schemaVersion: number;
  areas: typeof AREAS;
  quests: typeof QUESTS;
  foes: typeof BESTIARY;
  stock: typeof STOCK;
  merchant: typeof MERCHANT;
  sideQuests: typeof SIDE_QUESTS;
  setPieces: typeof SET_PIECES;
  speakers: typeof SPEAKERS;
  relics: typeof RELICS;
  barkSpots: typeof BARK_SPOTS;
  relicPlacements: typeof RELIC_PLACEMENTS;
  relicShops: typeof RELIC_SHOPS;
  lore: typeof LORE;
  journal: typeof JOURNAL;
  barks: typeof BARKS;
  scripts: typeof SCRIPTS;
};

export function buildContentBundle(): ContentBundle {
  return {
    schemaVersion: CONTENT_SCHEMA_VERSION,
    areas: AREAS,
    quests: QUESTS,
    foes: BESTIARY,
    stock: STOCK,
    merchant: MERCHANT,
    sideQuests: SIDE_QUESTS,
    setPieces: SET_PIECES,
    speakers: SPEAKERS,
    relics: RELICS,
    barkSpots: BARK_SPOTS,
    relicPlacements: RELIC_PLACEMENTS,
    relicShops: RELIC_SHOPS,
    lore: LORE,
    journal: JOURNAL,
    barks: BARKS,
    scripts: SCRIPTS,
  };
}

function checkDuplicates(values: readonly string[], label: string, issues: string[]): void {
  const seen = new Set<string>();
  const reported = new Set<string>();
  for (const value of values) {
    if (seen.has(value) && !reported.has(value)) {
      issues.push(`duplicate ${label} ${value}`);
      reported.add(value);
    }
    seen.add(value);
  }
}

function addRelicPlace(locations: Map<string, string[]>, relic: string, place: string): void {
  const list = locations.get(relic) ?? [];
  if (!list.includes(place)) list.push(place);
  locations.set(relic, list);
}

function checkRelicPlacements(
  b: ContentBundle,
  areasById: Map<string, (typeof AREAS)[number]>,
  areaIds: Set<string>,
  relicIds: Set<string>,
  issues: string[],
): Map<string, string[]> {
  const locations = new Map<string, string[]>();
  const byArea = new Map<string, Map<string, number>>();

  for (const p of b.relicPlacements) {
    if (!areaIds.has(p.area)) {
      issues.push(`relic placement ${p.relic} area ${p.area}: unknown area`);
    } else if (areasById.get(p.area)?.boss === true) {
      issues.push(`area ${p.area} is a boss hall: it cannot hold a relic pickup`);
    }
    if (!relicIds.has(p.relic)) {
      issues.push(`relic placement ${p.relic} in ${p.area}: unknown relic`);
    }
    addRelicPlace(locations, p.relic, p.area);

    const areaCounts = byArea.get(p.area) ?? new Map<string, number>();
    areaCounts.set(p.relic, (areaCounts.get(p.relic) ?? 0) + 1);
    byArea.set(p.area, areaCounts);
  }

  for (const [area, areaCounts] of byArea) {
    for (const [relic, count] of areaCounts) {
      if (count > 1) issues.push(`area ${area} places relic ${relic} twice`);
    }
  }

  for (const shop of b.relicShops) {
    if (!areaIds.has(shop.area)) {
      issues.push(`relic shop ${shop.area}: unknown area`);
    }
    for (const item of shop.stock) {
      if (!relicIds.has(item.relic)) {
        issues.push(`relic shop ${shop.area} relic ${item.relic}: unknown relic`);
      }
      if (!Number.isInteger(item.price) || item.price <= 0) {
        issues.push(`relic shop ${shop.area} price ${item.price} for ${item.relic}: must be a positive whole number`);
      }
      addRelicPlace(locations, item.relic, `shop:${shop.area}`);
    }
  }

  for (const piece of b.setPieces) {
    const item = piece.reward?.item;
    if (item !== undefined && relicIds.has(item)) addRelicPlace(locations, item, `arena:${piece.id}`);
  }

  return locations;
}

function checkRelicLocations(
  b: ContentBundle,
  locations: Map<string, string[]>,
  issues: string[],
): void {
  for (const [relic, where] of locations) {
    if (where.length >= 2) {
      issues.push(`relic ${relic} is placed more than once (${where.join(', ')})`);
    }
  }
  for (const relic of b.relics) {
    if (!locations.has(relic.id)) {
      issues.push(`relic ${relic.id} is placed nowhere`);
    }
  }
}

// #41: a pickup spot inside a solid or lava, or too near an exit, is unreachable on foot.
export function checkRelicSpots(
  placements: readonly { area: string; relic: string; x: number; z: number }[],
  geometryFor: (area: string) => RelicSpotGeometry | undefined,
): string[] {
  const issues: string[] = [];
  for (const p of placements) {
    const g = geometryFor(p.area);
    if (g === undefined) continue;
    const inside = (box: AABBLike) => box.minX <= p.x && p.x <= box.maxX && box.minZ <= p.z && p.z <= box.maxZ;
    if (g.solids.some(inside)) {
      issues.push(`relic placement ${p.relic} in ${p.area} at (${p.x}, ${p.z}) sits inside a solid`);
    }
    if (g.lavaZones.some(inside)) {
      issues.push(`relic placement ${p.relic} in ${p.area} at (${p.x}, ${p.z}) sits in a lava zone`);
    }
    if (g.exits.some((e) => Math.hypot(p.x - e.x, p.z - e.z) < RELIC_EXIT_CLEARANCE)) {
      issues.push(`relic placement ${p.relic} in ${p.area} at (${p.x}, ${p.z}) sits on an exit`);
    }
  }
  return issues;
}

export function checkStockEffects(b: ContentBundle, issues: string[]): void {
  for (const item of b.stock) {
    if (Object.keys(effectPlan(item.effect)).length === 0) {
      issues.push(`stock ${item.id} effect ${item.effect}: unknown effect`);
    }
  }
}

export function checkSlayCounts(b: ContentBundle, issues: string[]): void {
  for (const quest of b.sideQuests) {
    if (quest.kind === 'slay' && (!Number.isInteger(quest.count) || quest.count < 1)) {
      issues.push(`side quest ${quest.id} count ${quest.count}: slay count must be a whole number of at least 1`);
    }
  }
}

export function checkSideQuestLore(b: ContentBundle, issues: string[]): void {
  const loreIds = b.sideQuests
    .map((quest) => quest.reward.lore)
    .filter((id): id is string => typeof id === 'string');
  checkDuplicates(loreIds, 'side quest lore', issues);
}

export function checkSetPieceWaves(b: ContentBundle, issues: string[]): void {
  for (const piece of b.setPieces) {
    if (piece.waves.length === 0) {
      issues.push(`set piece ${piece.id}: no waves`);
    }
  }
}

export function checkFoeJournal(b: ContentBundle, issues: string[]): void {
  for (const foe of b.foes) {
    if (!Object.hasOwn(b.journal, foe.kind)) {
      issues.push(`foe ${foe.kind}: no journal entry`);
    }
  }
}

export function checkSetPieceRewards(b: ContentBundle, relicIds: Set<string>, issues: string[]): void {
  for (const piece of b.setPieces) {
    if (piece.reward.item !== undefined && !relicIds.has(piece.reward.item)) {
      issues.push(`set piece ${piece.id} reward item ${piece.reward.item}: not a relic`);
    }
  }
}

function isBlank(s: unknown): boolean {
  return typeof s !== 'string' || s.trim().length === 0;
}

function checkText(
  b: ContentBundle,
  areaIds: Set<string>,
  foeIds: Set<string>,
  speakerIds: Set<string>,
  issues: string[],
): void {
  for (const area of b.areas) {
    for (const field of ['title', 'subtitle'] as const) {
      if (isBlank(area[field])) issues.push(`area ${area.id}: empty ${field}`);
    }
  }

  for (const foe of b.foes) {
    for (const field of ['name', 'counter'] as const) {
      if (isBlank(foe[field])) issues.push(`foe ${foe.kind}: empty ${field}`);
    }
  }

  for (const relic of b.relics) {
    for (const field of ['name', 'desc'] as const) {
      if (isBlank(relic[field])) issues.push(`relic ${relic.id}: empty ${field}`);
    }
  }

  for (const quest of b.quests) {
    for (const field of ['title', 'hint', 'voice'] as const) {
      if (isBlank(quest[field])) issues.push(`quest ${quest.id}: empty ${field}`);
    }
  }

  for (const item of b.stock) {
    for (const field of ['name', 'desc'] as const) {
      if (isBlank(item[field])) issues.push(`stock ${item.id}: empty ${field}`);
    }
  }

  for (const quest of b.sideQuests) {
    if (isBlank(quest.title)) issues.push(`side quest ${quest.id}: empty title`);
  }

  for (const piece of b.setPieces) {
    for (const field of ['title', 'intro', 'outro'] as const) {
      if (isBlank(piece[field])) issues.push(`set piece ${piece.id}: empty ${field}`);
    }
  }

  if (isBlank(b.merchant.name)) issues.push('merchant: empty name');
  const greet = Array.isArray(b.merchant.greet) ? b.merchant.greet : [];
  greet.forEach((line, i) => {
    if (isBlank(line)) issues.push(`merchant: empty greet line ${i + 1}`);
  });
  const thanks = Array.isArray(b.merchant.thanks) ? b.merchant.thanks : [];
  thanks.forEach((line, i) => {
    if (isBlank(line)) issues.push(`merchant: empty thanks line ${i + 1}`);
  });

  for (const page of b.lore) {
    for (const field of ['title', 'body'] as const) {
      if (isBlank(page[field])) issues.push(`lore ${page.id}: empty ${field}`);
    }
    if (!areaIds.has(page.area)) {
      issues.push(`lore ${page.id} area ${page.area}: unknown area`);
    }
  }

  const journal = b.journal as Record<string, { notes?: unknown }>;
  for (const key of Object.keys(journal)) {
    if (!foeIds.has(key)) issues.push(`journal ${key}: unknown foe`);
    const notes = journal[key]?.notes;
    if (!Array.isArray(notes) || notes.length !== 3) {
      issues.push(`journal ${key}: needs 3 notes`);
    } else {
      notes.forEach((note, i) => {
        if (isBlank(note)) issues.push(`journal ${key}: empty note ${i + 1}`);
      });
    }
  }

  const barks = b.barks as Record<string, unknown>;
  for (const key of Object.keys(barks)) {
    if (!speakerIds.has(key)) issues.push(`bark ${key}: unknown speaker`);
    const lines = barks[key];
    if (Array.isArray(lines)) {
      lines.forEach((line, i) => {
        if (isBlank(line)) issues.push(`bark ${key}: empty line ${i + 1}`);
      });
    }
  }

  for (const spot of b.barkSpots) {
    const lines = Object.hasOwn(barks, spot.speaker) ? barks[spot.speaker] : undefined;
    if (!Array.isArray(lines) || lines.length === 0) {
      issues.push(`bark spot speaker ${spot.speaker}: no barks`);
    }
  }

  const scripts = b.scripts as Record<string, unknown>;
  for (const key of Object.keys(scripts)) {
    const lines = scripts[key];
    if (!Array.isArray(lines) || lines.length === 0) {
      issues.push(`script ${key}: no lines`);
      continue;
    }
    lines.forEach((line, i) => {
      const entry = line as { speaker?: unknown; text?: unknown };
      if (typeof entry.speaker !== 'string' || !speakerIds.has(entry.speaker)) {
        issues.push(`script ${key} speaker ${String(entry.speaker)}: unknown speaker`);
      }
      if (isBlank(entry.text)) issues.push(`script ${key}: empty line ${i + 1}`);
    });
  }
}

export function validateContent(b: ContentBundle): string[] {
  const issues: string[] = [];
  const areasById = new Map<string, (typeof AREAS)[number]>();
  for (const area of b.areas) areasById.set(area.id, area);
  const areaIds = new Set(areasById.keys());
  const foeIds = new Set<string>(b.foes.map((foe) => foe.kind));
  const relicIds = new Set<string>(b.relics.map((relic) => relic.id));
  const speakerIds = new Set(Object.keys(b.speakers));

  checkDuplicates(b.areas.map((area) => area.id), 'area', issues);
  checkDuplicates(b.stock.map((item) => item.id), 'stock', issues);
  checkDuplicates(b.foes.map((foe) => foe.kind), 'foe', issues);
  checkDuplicates(b.relics.map((relic) => relic.id), 'relic', issues);
  checkDuplicates(b.lore.map((page) => page.id), 'lore', issues);

  const mapCells = new Set<string>();
  for (const area of b.areas) {
    if (typeof area.subtitle !== 'string' || area.subtitle.length === 0) {
      issues.push(`area ${area.id}: missing card`);
    }
    if (area.theme !== undefined && !Object.hasOwn(THEMES, area.theme)) {
      issues.push(`area ${area.id} theme ${area.theme}: unknown theme`);
    }
    if (typeof area.intensity !== 'number' || !Number.isFinite(area.intensity) || area.intensity < 0 || area.intensity > 1) {
      issues.push(`area ${area.id}: missing intensity`);
    }
    if (!AREA_KINDS.includes(area.kind)) {
      issues.push(`area ${area.id} kind ${area.kind}: unknown kind`);
    }
    const cell = `${area.col},${area.row}`;
    if (mapCells.has(cell)) {
      issues.push(`duplicate map cell ${area.col},${area.row}`);
    } else {
      mapCells.add(cell);
    }
    for (const link of area.links) {
      const target = areasById.get(link.to);
      if (!target) {
        issues.push(`area ${area.id} link ${link.dir} -> ${link.to}: unknown area`);
        continue;
      }
      if (!target.links.some((back) => back.to === area.id)) {
        issues.push(`one-way link ${area.id} -> ${link.to}`);
      }
    }
  }

  for (const key of Object.keys(AREA_DRESS)) {
    if (!areaIds.has(key)) issues.push(`AREA_DRESS key ${key}: unknown area`);
  }
  for (const key of Object.keys(AREA_KITS)) {
    if (!areaIds.has(key)) issues.push(`AREA_KITS key ${key}: unknown area`);
  }
  for (const key of Object.keys(AREA_SQUADS)) {
    if (!areaIds.has(key)) issues.push(`AREA_SQUADS key ${key}: unknown area`);
  }

  for (const quest of b.quests) {
    if (!areaIds.has(quest.target)) {
      issues.push(`quest ${quest.id} target ${quest.target}: unknown area`);
    }
    if (!speakerIds.has(quest.speaker)) {
      issues.push(`quest ${quest.id} speaker ${quest.speaker}: unknown speaker`);
    }
    for (const suffix of ['start', 'done'] as const) {
      if (!Object.hasOwn(SCRIPTS, `${quest.id}:${suffix}`)) {
        issues.push(`quest ${quest.id}: no SCRIPTS entry ${quest.id}:${suffix}`);
      }
    }
  }

  const baselineBuild = JSON.stringify(computeBuildStats([], defaultMeta()));
  for (const relic of b.relics) {
    if (JSON.stringify(computeBuildStats([relic.id], defaultMeta())) === baselineBuild) {
      issues.push(`relic ${relic.id}: no effect in computeBuildStats`);
    }
  }

  for (const quest of b.sideQuests) {
    if (!speakerIds.has(quest.giver)) {
      issues.push(`side quest ${quest.id} giver ${quest.giver}: unknown speaker`);
    }
    if (!areaIds.has(quest.area)) {
      issues.push(`side quest ${quest.id} area ${quest.area}: unknown area`);
    }
    if (quest.kind === 'slay' && !foeIds.has(quest.target)) {
      issues.push(`side quest ${quest.id} target ${quest.target}: unknown foe`);
    }
    if (quest.kind === 'visit' && !areaIds.has(quest.target)) {
      issues.push(`side quest ${quest.id} target ${quest.target}: unknown area`);
    }
  }

  // #41: a side-quest reward naming a relic would be a second, uncounted grant path.
  for (const quest of b.sideQuests) {
    if (quest.reward.item !== undefined && relicIds.has(quest.reward.item)) {
      issues.push(`side quest ${quest.id} reward item ${quest.reward.item} is a relic: relics are placed only in halls, shops or arena rewards`);
    }
  }

  for (const setPiece of b.setPieces) {
    if (!areaIds.has(setPiece.area)) {
      issues.push(`set piece ${setPiece.id} area ${setPiece.area}: unknown area`);
    }
    for (const wave of setPiece.waves) {
      for (const foe of wave.foes) {
        if (!foeIds.has(foe.kind)) {
          issues.push(`set piece ${setPiece.id} foe ${foe.kind}: unknown foe`);
        }
      }
    }
  }

  if (!areaIds.has(b.merchant.area)) {
    issues.push(`merchant area ${b.merchant.area}: unknown area`);
  }
  if (!speakerIds.has(b.merchant.speaker)) {
    issues.push(`merchant speaker ${b.merchant.speaker}: unknown speaker`);
  }

  for (const spot of b.barkSpots) {
    if (!speakerIds.has(spot.speaker)) {
      issues.push(`bark spot speaker ${spot.speaker}: unknown speaker`);
    }
    if (!areaIds.has(spot.area)) {
      issues.push(`bark spot area ${spot.area}: unknown area`);
    }
  }

  const relicLocations = checkRelicPlacements(b, areasById, areaIds, relicIds, issues);
  checkRelicLocations(b, relicLocations, issues);
  checkText(b, areaIds, foeIds, speakerIds, issues);

  checkStockEffects(b, issues);
  checkSlayCounts(b, issues);
  checkSideQuestLore(b, issues);
  checkSetPieceWaves(b, issues);
  checkFoeJournal(b, issues);
  checkSetPieceRewards(b, relicIds, issues);

  return issues;
}
