/**
 * Save and continue (card #36): the state of an adventure in progress.
 *
 * One JSON record under RUN_KEY. It is written by `createGame` (autosave, Quit to title, page hide)
 * and read back by "Continue". The long-lived stores (meta, codex, extra, settings) are separate and
 * keep their own keys; this record only holds what an adventure needs to carry on: which hall the
 * knight is in, what they carry, and what the world remembers of this attempt.
 *
 * `parseRun` never throws. An old version, a corrupt string or an unknown area gives `null` and the
 * title screen simply does not offer Continue. Smaller problems (an unknown relic, a stray key) are
 * repaired field by field so one bad entry does not cost the whole adventure.
 */
import { ALL_AREAS as AREAS } from './region.ts';
import type { AreaId, Dir, Verb } from './region.ts';
import { RELICS } from './relics.ts';
import { MODIFIERS, OATHS } from './runmods.ts';
import type { BoonId, CurseId, ModifierId, OathId } from './runmods.ts';

export const RUN_KEY = 'pixel-knight-neon-run-v1';
export const RUN_VERSION = 1;

export type RunSave = {
  v: 1;
  /** Internal adventure seed (never shown). */
  seed: string;
  oath: OathId;
  modifiers: ModifierId[];
  /** The hall the knight is in, the way they came in, and where they stand. */
  area: AreaId;
  entry: Dir | null;
  x: number;
  z: number;
  hp: number;
  maxHp: number;
  visited: AreaId[];
  cleared: AreaId[];
  verbs: Verb[];
  shortcuts: string[];
  checkpoint: AreaId | null;
  revives: number;
  score: number;
  shards: number;
  kills: number;
  elapsed: number;
  maxCombo: number;
  relics: string[];
  boon: BoonId | null;
  curse: CurseId | null;
  noHitRooms: number;
  damageTaken: number;
  perfectDodges: number;
  ripostes: number;
  /** Shop effects bought this adventure (added to the base build). */
  shop: { dmg: number; crit: number; speed: number; shield: number };
  bosses: string[];
  /**
   * Room RNG state as it was when the knight entered this hall (card #94), so Continue rebuilds the same
   * squad. Optional: saves written before this field exist load without it and re-roll that one hall once.
   */
  rng?: number;
};

const AREA_IDS: ReadonlySet<string> = new Set(AREAS.map((area) => area.id));
const VERBS: ReadonlySet<string> = new Set(['phase', 'climb', 'grapple']);
const DIRS: ReadonlySet<string> = new Set(['n', 'e', 's', 'w']);
const BOONS: ReadonlySet<string> = new Set(['ember_sip', 'iron_lung', 'ghost_step']);
const CURSES: ReadonlySet<string> = new Set(['brittle', 'leaden', 'dulled']);
const RELIC_IDS: ReadonlySet<string> = new Set(RELICS.map((relic) => relic.id));
const OATH_IDS: ReadonlySet<string> = new Set(OATHS.map((oath) => oath.id));
const MODIFIER_IDS: ReadonlySet<string> = new Set(MODIFIERS.map((mod) => mod.id));
const MAX_LIST = 200;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function count(value: unknown, max = 1_000_000): number {
  return typeof value === 'number' && Number.isFinite(value) && value > 0 ? Math.min(max, Math.floor(value)) : 0;
}

function finite(value: unknown, fallback = 0): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback;
}

function pick<T extends string>(value: unknown, known: ReadonlySet<string>): T[] {
  if (!Array.isArray(value)) return [];
  const out: T[] = [];
  for (const entry of value.slice(0, MAX_LIST)) {
    if (typeof entry === 'string' && known.has(entry) && !out.includes(entry as T)) out.push(entry as T);
  }
  return out;
}

function strings(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  const out: string[] = [];
  for (const entry of value.slice(0, MAX_LIST)) {
    if (typeof entry === 'string' && entry.length > 0 && entry.length <= 64 && !out.includes(entry)) out.push(entry);
  }
  return out;
}

function isRngState(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 0 && value <= 0xffffffff;
}

export function serializeRun(run: RunSave): string {
  return JSON.stringify(run);
}

/** The saved adventure, or `null` when there is none or it cannot be trusted. Never throws. */
export function parseRun(raw: string | null): RunSave | null {
  const found = inspectRun(raw);
  return found.status === 'ok' ? found.run : null;
}

/** Why a save did or did not load. `future` and `corrupt` are the two cases the player should hear about. */
export type RunInspect =
  | { status: 'none' }
  | { status: 'ok'; run: RunSave; migratedFrom: number | null }
  | { status: 'future'; version: number }
  | { status: 'corrupt' };

/** Where an unreadable save is kept before anything can overwrite it (one slot). */
export const RUN_BACKUP_KEY = 'pixel-knight-neon-run-unreadable';

/**
 * Migrations, keyed by the version they read: `RUN_MIGRATIONS[n]` turns a version-n document into a
 * version n+1 document. Version 1 is the only shape today, so the table is empty. See SAVE-FORMAT.md
 * for the bump procedure.
 */
export const RUN_MIGRATIONS: Record<number, (doc: Record<string, unknown>) => Record<string, unknown>> = {};

/** Walk a document from one version to another through `table`. `null` when a step is missing. */
export function migrateRunDocument(
  doc: Record<string, unknown>,
  from: number,
  to: number,
  table: Record<number, (doc: Record<string, unknown>) => Record<string, unknown>> = RUN_MIGRATIONS,
): Record<string, unknown> | null {
  let out = doc;
  for (let at = from; at < to; at += 1) {
    const step = table[at];
    if (!step) return null;
    out = { ...step(out), v: at + 1 };
  }
  return out;
}

/** Read a saved adventure and say what happened. Never throws and never touches storage. */
export function inspectRun(raw: string | null): RunInspect {
  if (raw === null || raw.length === 0) return { status: 'none' };
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return { status: 'corrupt' };
  }
  if (!isRecord(parsed)) return { status: 'corrupt' };
  const version = parsed.v;
  if (typeof version !== 'number' || !Number.isInteger(version) || version < 1) return { status: 'corrupt' };
  if (version > RUN_VERSION) return { status: 'future', version };
  const doc = migrateRunDocument(parsed, version, RUN_VERSION);
  if (!doc) return { status: 'corrupt' };
  const run = readRunDocument(doc);
  return run ? { status: 'ok', run, migratedFrom: version < RUN_VERSION ? version : null } : { status: 'corrupt' };
}

type RunStore = { getItem(key: string): string | null; setItem(key: string, value: string): void };

/**
 * Keep a copy of a run save that cannot be read, before a new autosave replaces it. Returns the
 * status that was found. A readable or missing save is left alone and nothing is copied.
 */
export function stashUnreadableRun(store: RunStore): RunInspect['status'] {
  const raw = store.getItem(RUN_KEY);
  const found = inspectRun(raw);
  if (raw !== null && (found.status === 'future' || found.status === 'corrupt')) {
    try {
      store.setItem(RUN_BACKUP_KEY, raw);
    } catch {
      // Storage is full or blocked: the autosave will fail the same way.
    }
  }
  return found.status;
}

/** A plain-words reason for the player. Placeholder wording: the owners decide the real text. */
export function runProblemText(found: RunInspect): string | null {
  if (found.status === 'future') return 'This adventure was saved by a newer version of the game, so it was left untouched.';
  if (found.status === 'corrupt') return 'The saved adventure could not be read. A copy was kept.';
  return null;
}

/** The boot notice for a stored save that cannot be read; null when there is nothing to say. */
export function savedRunProblem(store: RunStore): string | null {
  return runProblemText(inspectRun(store.getItem(RUN_KEY)));
}

/** Clear the run (a new adventure). An unreadable save is copied aside first — see `stashUnreadableRun`. */
export function clearRunSave(store: RunStore & { removeItem(key: string): void }): void {
  stashUnreadableRun(store);
  store.removeItem(RUN_KEY);
}

/** Write the run (autosave, quit to title, page hide). An unreadable save is copied aside first. */
export function writeRunSave(store: RunStore, run: RunSave): void {
  stashUnreadableRun(store);
  store.setItem(RUN_KEY, serializeRun(run));
}

function readRunDocument(parsed: Record<string, unknown>): RunSave | null {
  const area = parsed.area;
  if (typeof area !== 'string' || !AREA_IDS.has(area)) return null;
  if (typeof parsed.seed !== 'string' || parsed.seed.length === 0 || parsed.seed.length > 64) return null;
  const maxHpRaw = parsed.maxHp;
  const hpRaw = parsed.hp;
  if (typeof maxHpRaw !== 'number' || !Number.isFinite(maxHpRaw) || maxHpRaw < 1) return null;
  if (typeof hpRaw !== 'number' || !Number.isFinite(hpRaw)) return null;
  const maxHp = Math.min(99, maxHpRaw);
  const hp = Math.min(maxHp, Math.max(1, hpRaw));
  const shopRaw = isRecord(parsed.shop) ? parsed.shop : {};
  const checkpoint = typeof parsed.checkpoint === 'string' && AREA_IDS.has(parsed.checkpoint) ? (parsed.checkpoint as AreaId) : null;
  return {
    v: 1,
    seed: parsed.seed,
    oath: (typeof parsed.oath === 'string' && OATH_IDS.has(parsed.oath) ? parsed.oath : 'unbound') as OathId,
    modifiers: pick<ModifierId>(parsed.modifiers, MODIFIER_IDS),
    area: area as AreaId,
    entry: typeof parsed.entry === 'string' && DIRS.has(parsed.entry) ? (parsed.entry as Dir) : null,
    x: finite(parsed.x),
    z: finite(parsed.z),
    hp,
    maxHp,
    visited: pick<AreaId>(parsed.visited, AREA_IDS),
    cleared: pick<AreaId>(parsed.cleared, AREA_IDS),
    verbs: pick<Verb>(parsed.verbs, VERBS),
    shortcuts: strings(parsed.shortcuts),
    checkpoint,
    revives: Math.min(9, count(parsed.revives)),
    score: count(parsed.score),
    shards: count(parsed.shards),
    kills: count(parsed.kills),
    elapsed: Math.max(0, finite(parsed.elapsed)),
    maxCombo: count(parsed.maxCombo),
    relics: pick<string>(parsed.relics, RELIC_IDS),
    boon: typeof parsed.boon === 'string' && BOONS.has(parsed.boon) ? (parsed.boon as BoonId) : null,
    curse: typeof parsed.curse === 'string' && CURSES.has(parsed.curse) ? (parsed.curse as CurseId) : null,
    noHitRooms: count(parsed.noHitRooms),
    damageTaken: count(parsed.damageTaken),
    perfectDodges: count(parsed.perfectDodges),
    ripostes: count(parsed.ripostes),
    shop: {
      dmg: finite(shopRaw.dmg),
      crit: finite(shopRaw.crit),
      speed: finite(shopRaw.speed),
      shield: count(shopRaw.shield, 99),
    },
    bosses: strings(parsed.bosses),
    // Only present when valid, so a save without it round-trips unchanged.
    ...(isRngState(parsed.rng) ? { rng: parsed.rng } : {}),
  };
}
