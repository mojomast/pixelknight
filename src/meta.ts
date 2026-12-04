import { EMPTY_GEAR, readGear, type WorldGear } from './gear.ts';
import { RELICS, type RelicId } from './content/relics.ts';
import { normalizeLoadout } from './loadout.ts';
import type { QualityTier } from './core/types.ts';
import type { KeyValueStore } from './ports/storage.ts';
import { inspectVersioned, stashIfUnreadable, storeProblemText, unreadableKey, type StoreInspect } from './savestore.ts';

const META_KEY = 'pixel_knight_neon_meta_v1';
const OPTS_KEY = 'pixel_knight_neon_opts_v1';
const OPTS_VERSION = 1;
const OPTS_BACKUP_KEY = unreadableKey(OPTS_KEY);

/** Verbatim copy of an older, newer or unreadable profile, written once before it is replaced. Version-neutral (card #132). */
export const META_BACKUP_KEY = 'pixel_knight_neon_meta_backup';
/** Pre-#132 name of the backup slot. Still read (migration on read); never written. */
export const LEGACY_META_BACKUP_KEY = 'pixel_knight_neon_meta_v1_backup';
/** ISO time the backup slot was last filled. Best-effort: a failed write never blocks a save. */
export const META_BACKUP_AT_KEY = `${META_BACKUP_KEY}_at`;

/** Current meta/save document version. Card #83 bumped it to 2 for owned relics. */
export const META_VERSION = 2;

/** One migration per older version: version N -> N + 1, pure (never mutates its input). */
export const META_MIGRATIONS: Readonly<Record<number, (doc: Record<string, unknown>) => Record<string, unknown>>> = {
  1: (doc) => ({ ...doc, v: 2, ownedRelics: [] }),
};

export type MetaUpgradeKey = 'vitality' | 'keenEdge' | 'swiftBoots' | 'arcaneQuiver' | 'aegisWard' | 'focusDrill' | 'oathBrand';

export type MetaUpgradeDef = {
  key: MetaUpgradeKey;
  name: string;
  desc: string;
  maxRank: number;
  baseCost: number;
  costStep: number;
};

export const META_UPGRADES: readonly MetaUpgradeDef[] = [
  { key: 'vitality', name: 'Vitality', desc: '+1 Max HP per rank', maxRank: 3, baseCost: 25, costStep: 25 },
  { key: 'keenEdge', name: 'Keen Edge', desc: '+10% Crit chance per rank', maxRank: 3, baseCost: 30, costStep: 30 },
  { key: 'swiftBoots', name: 'Swift Boots', desc: '+8% Speed & -10% Dash CD', maxRank: 3, baseCost: 25, costStep: 25 },
  { key: 'arcaneQuiver', name: 'Arcane Quiver', desc: '-15% Javelin CD & +1 Pierce', maxRank: 3, baseCost: 30, costStep: 30 },
  { key: 'aegisWard', name: 'Aegis Ward', desc: 'Start every room with +1 Shield', maxRank: 1, baseCost: 55, costStep: 0 },
  { key: 'focusDrill', name: 'Riposte Drill', desc: '+25% Riposte charge per rank', maxRank: 3, baseCost: 28, costStep: 22 },
  { key: 'oathBrand', name: 'Oath Brand', desc: 'Glass Vow costs 1 less Max HP', maxRank: 1, baseCost: 40, costStep: 0 },
];

export type MetaState = {
  v: 2;
  /** Relic ids the player owns: found once, kept across adventures (card #83). */
  ownedRelics: string[];
  /** Owned relic ids carried into the next adventure (card #84); at most LOADOUT_SLOTS. */
  loadout: string[];
  shards: number;
  bestScore: number;
  runs: number;
  wins: number;
  bestCombo: number;
  upgrades: Record<MetaUpgradeKey, number>;
  skills?: string[];
  /** Persistent exploration rewards, capped at 3. */
  healthShards: number;
  staminaShards: number;
  foundSecrets: string[];
  /** Furthest main-quest step finished in any run (0 = none). */
  questBest: number;
  /** Quest step ids whose intro line has been heard. */
  questHeard: string[];
  /** World pickups: Gale Dash and the Heart Locket. */
  gear: WorldGear;
};

export type AccessibilityOpts = {
  softShake: boolean;
  assistMode: boolean; // Hades-style optional 35% damage resistance
  highContrastTelegraphs: boolean;
  muted: boolean;
  quality: QualityTier;
  /** 0–1 master volume. Mute forces silence on top of this. */
  volume: number;
  reducedMotion: boolean;
  hudLarge: boolean;
  /** Show the on-screen stick even on a fine pointer. */
  touchAlways: boolean;
  /** Radial stick dead zone, about 0.05–0.45. */
  deadzone: number;
  rumble: boolean;
};

export function defaultMeta(): MetaState {
  return {
    v: 2,
    ownedRelics: [],
    loadout: [],
    shards: 0,
    bestScore: 0,
    runs: 0,
    wins: 0,
    bestCombo: 0,
    upgrades: {
      vitality: 0,
      keenEdge: 0,
      swiftBoots: 0,
      arcaneQuiver: 0,
      aegisWard: 0,
      focusDrill: 0,
      oathBrand: 0,
    },
    healthShards: 0,
    staminaShards: 0,
    foundSecrets: [],
    questBest: 0,
    questHeard: [],
    gear: { ...EMPTY_GEAR },
  };
}

function defaultOpts(): AccessibilityOpts {
  return {
    softShake: false,
    assistMode: false,
    highContrastTelegraphs: false,
    muted: false,
    quality: 'high',
    volume: 0.85,
    reducedMotion: false,
    hudLarge: false,
    touchAlways: false,
    deadzone: 0.18,
    rumble: true,
  };
}

/**
 * Walk the meta document forward to `META_VERSION`. A missing `v` is version 1.
 * Returns null for a newer-than-known or otherwise invalid version; never mutates the input.
 */
export function migrateMetaDocument(doc: Record<string, unknown>): Record<string, unknown> | null {
  const version = typeof doc.v === 'number' ? doc.v : 1;
  if (!Number.isInteger(version) || version < 1 || version > META_VERSION) return null;
  let current = doc;
  for (let from = version; from < META_VERSION; from += 1) {
    const step = META_MIGRATIONS[from];
    if (!step) return null;
    current = step(current);
  }
  return { ...current };
}

const RELIC_IDS = new Set<string>(RELICS.map((relic) => relic.id));

function readOwnedRelics(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  const owned: string[] = [];
  for (const id of value) {
    if (typeof id !== 'string' || !RELIC_IDS.has(id) || owned.includes(id)) continue;
    owned.push(id);
  }
  return owned;
}

/** The relic ids the player owns (read path for the loadout card). No setter yet. */
export function ownedRelicIds(meta: MetaState): readonly string[] {
  return meta.ownedRelics;
}

/** The relics a fresh run starts with: the saved loadout, filtered to what is owned. */
export function loadoutIds(meta: MetaState): RelicId[] {
  // ownedRelics was whitelisted against RELICS on read, so every id here is a RelicId.
  return normalizeLoadout(meta.ownedRelics, meta.loadout) as RelicId[];
}

/** Replace the loadout in memory (owned-only, deduped, capped). Caller persists with saveMeta. */
export function setLoadout(meta: MetaState, ids: readonly string[]): void {
  meta.loadout = normalizeLoadout(meta.ownedRelics, ids);
}

export function loadMeta(store: KeyValueStore): MetaState {
  try {
    const raw = store.getItem(META_KEY);
    if (!raw) return defaultMeta();
    const parsedDoc = JSON.parse(raw) as unknown;
    if (!parsedDoc || typeof parsedDoc !== 'object' || Array.isArray(parsedDoc)) return defaultMeta();
    // Saves from before R2 may carry a daily-seed record; daily seeds are gone, so drop it.
    const { dailyBest: _daily, ...parsed } = parsedDoc as Record<string, unknown>;
    void _daily;
    const migrated = migrateMetaDocument(parsed) as (Partial<MetaState> & Record<string, unknown>) | null;
    if (!migrated) return defaultMeta();
    const base = defaultMeta();
    const ownedRelics = readOwnedRelics(migrated.ownedRelics);
    return {
      ...base,
      ...migrated,
      upgrades: { ...base.upgrades, ...(migrated.upgrades ?? {}) },
      skills: Array.isArray(migrated.skills) && migrated.skills.every((skill) => typeof skill === 'string') ? migrated.skills : undefined,
      healthShards: migrated.healthShards ?? 0,
      staminaShards: migrated.staminaShards ?? 0,
      foundSecrets: migrated.foundSecrets ?? [],
      questBest: typeof migrated.questBest === 'number' ? migrated.questBest : 0,
      questHeard: Array.isArray(migrated.questHeard) ? migrated.questHeard : [],
      gear: readGear(migrated.gear),
      v: META_VERSION,
      ownedRelics,
      loadout: normalizeLoadout(ownedRelics, readOwnedRelics(migrated.loadout)),
    };
  } catch {
    return defaultMeta();
  }
}

function isCurrentVersionDocument(raw: string): boolean {
  try {
    const parsed = JSON.parse(raw) as unknown;
    return !!parsed && typeof parsed === 'object' && !Array.isArray(parsed) && (parsed as Record<string, unknown>).v === META_VERSION;
  } catch {
    return false;
  }
}

export function saveMeta(meta: MetaState, store: KeyValueStore): void {
  try {
    const existing = store.getItem(META_KEY);
    if (existing && !isCurrentVersionDocument(existing) && readMetaBackup(store) === null) {
      try {
        store.setItem(META_BACKUP_KEY, existing);
      } catch {
        return; // Keep the old save in place when its backup cannot be written.
      }
      stampBackup(store);
    }
    store.setItem(META_KEY, JSON.stringify(meta));
  } catch {
    // Ignore storage quota / private mode failures
  }
}

function readMetaBackup(store: KeyValueStore): string | null {
  return store.getItem(META_BACKUP_KEY) ?? store.getItem(LEGACY_META_BACKUP_KEY);
}

function stampBackup(store: KeyValueStore): void {
  try {
    store.setItem(META_BACKUP_AT_KEY, new Date().toISOString());
  } catch {
    // Best-effort only.
  }
}

/** State of the backup slot (new key first, then the legacy key). `future` means saved by a newer build. */
export function inspectMetaBackup(store: KeyValueStore): StoreInspect {
  try {
    return inspectVersioned(readMetaBackup(store), META_VERSION, 1);
  } catch {
    return { status: 'corrupt' };
  }
}

/** What the title screen needs to offer recovery. `when` names the backup for the confirmation text. */
export function metaBackupOffer(store: KeyValueStore): { status: StoreInspect['status']; when: string } {
  let status = inspectMetaBackup(store).status;
  let when = 'an earlier version';
  try {
    // A newer live profile is never replaced, so recovery is not offered then either.
    if (status === 'ok' && inspectVersioned(store.getItem(META_KEY), META_VERSION, 1).status === 'future') status = 'future';
    const at = store.getItem(META_BACKUP_AT_KEY);
    const date = at ? new Date(at) : null;
    if (date && !Number.isNaN(date.getTime())) when = date.toLocaleDateString();
    else {
      const raw = readMetaBackup(store);
      const v = raw ? (JSON.parse(raw) as { v?: unknown }).v : undefined;
      when = `profile version ${typeof v === 'number' ? v : 1}`;
    }
  } catch {
    // keep defaults
  }
  return { status, when };
}

/**
 * Player-initiated recovery. Adopts the backup only when it is readable and not newer than META_VERSION, and
 * never replaces a newer live profile. Swaps: the replaced live document goes into the backup slot (one click
 * undoes it). The caller re-reads with loadMeta so migrations apply. Never throws; on a storage failure nothing
 * is changed and 'none' is returned.
 */
export function recoverMetaBackup(store: KeyValueStore): 'adopted' | 'none' | 'future' | 'corrupt' {
  try {
    const backup = readMetaBackup(store);
    const found = inspectVersioned(backup, META_VERSION, 1);
    if (backup === null || found.status === 'none') return 'none';
    if (found.status !== 'ok') return found.status;
    const live = store.getItem(META_KEY);
    if (inspectVersioned(live, META_VERSION, 1).status === 'future') return 'future';
    if (live) {
      try {
        store.setItem(META_BACKUP_KEY, live);
      } catch {
        return 'none';
      }
    }
    try {
      store.setItem(META_KEY, backup);
    } catch {
      try {
        store.setItem(META_BACKUP_KEY, backup); // restore the slot we just changed
      } catch {
        // nothing more to do
      }
      return 'none';
    }
    if (live) stampBackup(store);
    else {
      store.removeItem(META_BACKUP_KEY);
      store.removeItem(META_BACKUP_AT_KEY);
    }
    store.removeItem(LEGACY_META_BACKUP_KEY);
    return 'adopted';
  } catch {
    return 'none';
  }
}

export function savedMetaProblem(store: KeyValueStore): string | null {
  return storeProblemText('upgrades and relics', inspectVersioned(store.getItem(META_KEY), META_VERSION, 1));
}

export function upgradeCost(def: MetaUpgradeDef, rank: number): number {
  return def.baseCost + rank * def.costStep;
}

export function buyUpgrade(meta: MetaState, key: MetaUpgradeKey, store: KeyValueStore): boolean {
  const def = META_UPGRADES.find((u) => u.key === key);
  if (!def) return false;
  const rank = meta.upgrades[key] ?? 0;
  if (rank >= def.maxRank) return false;
  const cost = upgradeCost(def, rank);
  if (meta.shards < cost) return false;
  meta.shards -= cost;
  meta.upgrades[key] = rank + 1;
  saveMeta(meta, store);
  return true;
}

export function recordRunResult(
  meta: MetaState,
  score: number,
  shardsEarned: number,
  maxCombo: number,
  won: boolean,
  store: KeyValueStore,
): void {
  meta.runs += 1;
  if (won) meta.wins += 1;
  meta.shards += shardsEarned;
  if (score > meta.bestScore) meta.bestScore = score;
  if (maxCombo > meta.bestCombo) meta.bestCombo = maxCombo;
  saveMeta(meta, store);
}

export function loadOpts(store: KeyValueStore): AccessibilityOpts {
  try {
    const raw = store.getItem(OPTS_KEY);
    if (!raw) return defaultOpts();
    const { v: _v, ...parsed } = JSON.parse(raw) as Partial<AccessibilityOpts> & { v?: unknown };
    return { ...defaultOpts(), ...parsed };
  } catch {
    return defaultOpts();
  }
}

export function saveOpts(opts: AccessibilityOpts, store: KeyValueStore): void {
  try {
    stashIfUnreadable(store, OPTS_KEY, OPTS_BACKUP_KEY, OPTS_VERSION, 1);
    store.setItem(OPTS_KEY, JSON.stringify({ ...opts, v: OPTS_VERSION }));
  } catch {
    // Ignore storage failures
  }
}

export function savedOptsProblem(store: KeyValueStore): string | null {
  return storeProblemText('options', inspectVersioned(store.getItem(OPTS_KEY), OPTS_VERSION, 1));
}
