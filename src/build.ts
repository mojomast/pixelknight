// Build system: archetypes, skill tree, respec and legacy migration. See docs/pixel-knight/BUILD-SYSTEM.md.
import type { MetaState, MetaUpgradeKey } from './meta.ts';
import { META_UPGRADES, saveMeta, upgradeCost } from './meta.ts';
import type { KeyValueStore } from './ports/storage.ts';
import { OATHS, type OathId } from './runmods.ts';

export type ArchetypeId = OathId;

export type Archetype = {
  id: ArchetypeId;
  name: string;
  damageMult: number;
  scoreMult: number;
  shardMult: number;
  hpPenalty: number;
};

export const ARCHETYPES: readonly Archetype[] = OATHS.map((o) => ({
  id: o.id,
  name: o.name,
  damageMult: o.damageMult,
  scoreMult: o.scoreMult,
  shardMult: o.shardMult,
  hpPenalty: o.hpPenalty,
}));

export type Branch = 'iron' | 'edge' | 'wind' | 'vow';

export type SkillNode = {
  id: string;
  branch: Branch;
  name: string;
  desc: string;
  cost: number;
  requires: string | null;
  archetype: ArchetypeId | null;
  legacy: { key: MetaUpgradeKey; rank: number } | null;
};

const BRANCH_OF: Record<MetaUpgradeKey, { slug: string; branch: Branch }> = {
  vitality: { slug: 'vitality', branch: 'iron' },
  aegisWard: { slug: 'aegis', branch: 'iron' },
  keenEdge: { slug: 'keen', branch: 'edge' },
  focusDrill: { slug: 'riposte', branch: 'edge' },
  swiftBoots: { slug: 'swift', branch: 'wind' },
  arcaneQuiver: { slug: 'quiver', branch: 'wind' },
  oathBrand: { slug: 'steady', branch: 'vow' },
};

export const SKILL_TREE: readonly SkillNode[] = [
  ...META_UPGRADES.flatMap((def) => {
    const { slug, branch } = BRANCH_OF[def.key];
    return Array.from({ length: def.maxRank }, (_, i): SkillNode => {
      const rank = i + 1;
      const id = `${branch}.${slug}-${rank}`;
      return {
        id,
        branch,
        name: def.name,
        desc: def.desc,
        cost: upgradeCost(def, rank - 1),
        requires: rank > 1 ? `${branch}.${slug}-${rank - 1}` : null,
        archetype: def.key === 'oathBrand' ? 'glass' : null,
        legacy: { key: def.key, rank },
      };
    });
  }),
  { id: 'iron.aegis-2', branch: 'iron', name: 'Second Ward', desc: 'Start every room with another +1 Shield', cost: 80, requires: 'iron.aegis-1', archetype: null, legacy: null },
  { id: 'edge.finisher-1', branch: 'edge', name: 'Finisher Drill', desc: 'Finishers hit for +1', cost: 70, requires: 'edge.keen-2', archetype: null, legacy: null },
  { id: 'edge.coldeye-1', branch: 'edge', name: 'Cold Eye', desc: 'Status crits hit 25% harder', cost: 60, requires: 'edge.keen-3', archetype: null, legacy: null },
  { id: 'edge.knock-1', branch: 'edge', name: 'Weighty Blows', desc: '+20% knockback', cost: 45, requires: 'edge.keen-1', archetype: null, legacy: null },
  { id: 'wind.longstep-1', branch: 'wind', name: 'Long Step', desc: '+10% dodge i-frames', cost: 55, requires: 'wind.swift-2', archetype: null, legacy: null },
  { id: 'wind.spin-1', branch: 'wind', name: 'Spin Drill', desc: '-15% Spin cooldown', cost: 50, requires: 'wind.swift-3', archetype: null, legacy: null },
  { id: 'wind.bounce-1', branch: 'wind', name: 'Glancing Bolt', desc: 'Javelins bounce once more', cost: 65, requires: 'wind.quiver-3', archetype: null, legacy: null },
];

export const RESPEC_FEE_RATE = 0.1;

export type Disposition = { key: MetaUpgradeKey; disposition: 'converted' | 'removed'; nodes: readonly string[]; note: string };

const MIGRATION_NOTES: Record<MetaUpgradeKey, string> = {
  vitality: '+1 max HP per rank, same cost.',
  keenEdge: '+10% crit per rank, same cost.',
  swiftBoots: 'Speed and dash cooldown, same cost.',
  arcaneQuiver: 'Javelin cooldown and pierce, same cost.',
  aegisWard: '+1 shield per room, same cost.',
  focusDrill: '+25% riposte charge per rank, same cost.',
  oathBrand: 'It only ever mattered under Glass Vow, so it becomes a Glass Vow skill.',
};

export const MIGRATION: readonly Disposition[] = META_UPGRADES.map((def) => ({
  key: def.key,
  disposition: 'converted',
  nodes: SKILL_TREE.filter((n) => n.legacy?.key === def.key).map((n) => n.id),
  note: MIGRATION_NOTES[def.key],
}));

export type Profile = { points: number; archetype: ArchetypeId; skills: string[] };

export function newProfile(): Profile {
  return { points: 0, archetype: 'unbound', skills: [] };
}

export function skillById(id: string): SkillNode | undefined {
  return SKILL_TREE.find((n) => n.id === id);
}

export function spentPoints(p: Pick<Profile, 'skills'>): number {
  return p.skills.reduce((sum, id) => sum + (skillById(id)?.cost ?? 0), 0);
}

export function respecFee(spent: number): number {
  if (spent <= 0) return 0;
  return Math.ceil(Math.round(spent * RESPEC_FEE_RATE * 1000) / 1000);
}

export type BuyResult = { ok: true; profile: Profile } | { ok: false; reason: 'unknown' | 'owned' | 'locked' | 'archetype' | 'points' };

export function buySkill(p: Profile, id: string): BuyResult {
  const node = skillById(id);
  if (!node) return { ok: false, reason: 'unknown' };
  if (p.skills.includes(id)) return { ok: false, reason: 'owned' };
  if (node.requires && !p.skills.includes(node.requires)) return { ok: false, reason: 'locked' };
  if (node.archetype && node.archetype !== p.archetype) return { ok: false, reason: 'archetype' };
  if (p.points < node.cost) return { ok: false, reason: 'points' };
  return { ok: true, profile: { points: p.points - node.cost, archetype: p.archetype, skills: [...p.skills, id] } };
}

export function respec(p: Profile): { profile: Profile; refund: number; fee: number } {
  const spent = spentPoints(p);
  const fee = respecFee(spent);
  const refund = spent - fee;
  return {
    profile: { points: p.points + refund, archetype: p.archetype, skills: [] },
    refund,
    fee,
  };
}

export function migrateLegacy(ranks: Partial<Record<MetaUpgradeKey, number>>): string[] {
  const owned = new Set<string>();
  for (const def of META_UPGRADES) {
    const raw = ranks[def.key];
    const rank = typeof raw === 'number' && Number.isInteger(raw) && raw > 0 ? raw : 0;
    const capped = Math.min(rank, def.maxRank);
    for (const node of SKILL_TREE) {
      if (node.legacy?.key === def.key && node.legacy.rank <= capped) owned.add(node.id);
    }
  }
  return SKILL_TREE.filter((n) => owned.has(n.id)).map((n) => n.id);
}

export function legacyUpgradesOf(skills: readonly string[]): Record<MetaUpgradeKey, number> {
  const out = {} as Record<MetaUpgradeKey, number>;
  for (const def of META_UPGRADES) out[def.key] = 0;
  for (const id of skills) {
    const node = skillById(id);
    if (!node?.legacy) continue;
    if (node.legacy.rank > out[node.legacy.key]) out[node.legacy.key] = node.legacy.rank;
  }
  return out;
}

export type SkillEffects = {
  maxHp: number;
  roomShields: number;
  speed: number;
  dodgeCdCut: number;
  javelinCdCut: number;
  pierce: number;
  crit: number;
  riposteCharge: number;
  glassRelief: number;
  finisherDmg: number;
  statusCrit: number;
  knock: number;
  iframe: number;
  spinCdCut: number;
  bounces: number;
};

const SKILL_EFFECT_DELTAS: Readonly<Record<string, Partial<SkillEffects>>> = {
  'iron.vitality-1': { maxHp: 1 },
  'iron.vitality-2': { maxHp: 1 },
  'iron.vitality-3': { maxHp: 1 },
  'iron.aegis-1': { roomShields: 1 },
  'iron.aegis-2': { roomShields: 1 },
  'edge.keen-1': { crit: 0.1 },
  'edge.keen-2': { crit: 0.1 },
  'edge.keen-3': { crit: 0.1 },
  'edge.riposte-1': { riposteCharge: 0.25 },
  'edge.riposte-2': { riposteCharge: 0.25 },
  'edge.riposte-3': { riposteCharge: 0.25 },
  'edge.finisher-1': { finisherDmg: 1 },
  'edge.coldeye-1': { statusCrit: 0.25 },
  'edge.knock-1': { knock: 0.2 },
  'wind.swift-1': { speed: 0.08, dodgeCdCut: 0.1 },
  'wind.swift-2': { speed: 0.08, dodgeCdCut: 0.1 },
  'wind.swift-3': { speed: 0.08, dodgeCdCut: 0.1 },
  'wind.quiver-1': { javelinCdCut: 0.15, pierce: 1 },
  'wind.quiver-2': { javelinCdCut: 0.15, pierce: 1 },
  'wind.quiver-3': { javelinCdCut: 0.15, pierce: 1 },
  'wind.longstep-1': { iframe: 0.1 },
  'wind.spin-1': { spinCdCut: 0.15 },
  'wind.bounce-1': { bounces: 1 },
  'vow.steady-1': { glassRelief: 1 },
};

export function skillEffects(skills: readonly string[]): SkillEffects {
  const effects: SkillEffects = {
    maxHp: 0,
    roomShields: 0,
    speed: 0,
    dodgeCdCut: 0,
    javelinCdCut: 0,
    pierce: 0,
    crit: 0,
    riposteCharge: 0,
    glassRelief: 0,
    finisherDmg: 0,
    statusCrit: 0,
    knock: 0,
    iframe: 0,
    spinCdCut: 0,
    bounces: 0,
  };
  for (const id of skills) {
    const delta = SKILL_EFFECT_DELTAS[id];
    if (!delta) continue;
    for (const key of Object.keys(delta) as (keyof SkillEffects)[]) effects[key] += delta[key] ?? 0;
  }
  return effects;
}

export function ensureSkills(meta: MetaState): void {
  let skills: string[];
  if (!Array.isArray(meta.skills)) {
    skills = migrateLegacy(meta.upgrades);
  } else {
    const owned = new Set(meta.skills.filter((id) => skillById(id)));
    let stable = false;
    while (!stable) {
      stable = true;
      for (const id of owned) {
        const requires = skillById(id)?.requires;
        if (requires && !owned.has(requires)) {
          owned.delete(id);
          stable = false;
        }
      }
    }
    skills = SKILL_TREE.filter((node) => owned.has(node.id)).map((node) => node.id);
  }
  meta.skills = skills;
  meta.upgrades = legacyUpgradesOf(skills);
}

export function buyMetaSkill(
  meta: MetaState,
  archetype: ArchetypeId,
  id: string,
  store: KeyValueStore,
): { ok: true } | { ok: false; reason: 'unknown' | 'owned' | 'locked' | 'archetype' | 'points' } {
  ensureSkills(meta);
  const result = buySkill({ points: meta.shards, archetype, skills: meta.skills ?? [] }, id);
  if (!result.ok) return result;
  meta.shards = result.profile.points;
  meta.skills = result.profile.skills;
  meta.upgrades = legacyUpgradesOf(meta.skills);
  saveMeta(meta, store);
  return { ok: true };
}

export function respecMeta(meta: MetaState, store: KeyValueStore): { refund: number; fee: number } {
  ensureSkills(meta);
  const result = respec({ points: meta.shards, archetype: 'unbound', skills: meta.skills ?? [] });
  meta.shards = result.profile.points;
  meta.skills = result.profile.skills;
  meta.upgrades = legacyUpgradesOf(meta.skills);
  saveMeta(meta, store);
  return { refund: result.refund, fee: result.fee };
}
