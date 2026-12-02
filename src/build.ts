// Build system: archetypes, skill tree, respec and legacy migration. See docs/pixel-knight/BUILD-SYSTEM.md.
import type { MetaUpgradeKey } from './meta.ts';
import { META_UPGRADES, upgradeCost } from './meta.ts';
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
  legacy: { key: MetaUpgradeKey; rank: number };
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

export const SKILL_TREE: readonly SkillNode[] = META_UPGRADES.flatMap((def) => {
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
});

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
  nodes: SKILL_TREE.filter((n) => n.legacy.key === def.key).map((n) => n.id),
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

export function respec(p: Profile, archetype?: ArchetypeId): { profile: Profile; refund: number; fee: number } {
  const spent = spentPoints(p);
  const fee = respecFee(spent);
  const refund = spent - fee;
  const nextArchetype = archetype && ARCHETYPES.some((a) => a.id === archetype) ? archetype : p.archetype;
  return {
    profile: { points: p.points + refund, archetype: nextArchetype, skills: [] },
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
      if (node.legacy.key === def.key && node.legacy.rank <= capped) owned.add(node.id);
    }
  }
  return SKILL_TREE.filter((n) => owned.has(n.id)).map((n) => n.id);
}

export function legacyUpgradesOf(skills: readonly string[]): Record<MetaUpgradeKey, number> {
  const out = {} as Record<MetaUpgradeKey, number>;
  for (const def of META_UPGRADES) out[def.key] = 0;
  for (const id of skills) {
    const node = skillById(id);
    if (!node) continue;
    if (node.legacy.rank > out[node.legacy.key]) out[node.legacy.key] = node.legacy.rank;
  }
  return out;
}
