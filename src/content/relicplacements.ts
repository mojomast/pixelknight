/**
 * R4 (#31): where the 13 relics are found. Authored placements replace the random 1-of-3 offers.
 *
 * Owner answers (Kyle, 2026-12-02 06:44 ET, card #31): a hall relic appears only after the hall is cleared;
 * two shops (Mira at the Lantern Sanctuary, a second shelf at Silent Clapper Chapel); prices greed_crown 90 and
 * thermal_shock 130; Lantern Sanctuary is heal or shards; relics last one adventure (superseded by G2: relics persist on the
 * profile, docs/pixel-knight/BUILD-SYSTEM.md section 10); the four arena-reward relics stay.
 * PLACEHOLDER still: pickup positions and the remaining hall assignments (one data edit to change). The validator in
 * src/core/contentcheck.ts keeps it honest: every relic is placed exactly once, in a hall, a shop, or an arena reward.
 *
 * A hall placement is a free pickup that appears once the hall is cleared. A shop stocks relics for shards.
 * Four relics are authored as arena rewards in src/content/setpieces.ts (rookery: phantom_cloak, belfry: storm_coil,
 * gauntlet: heavy_gauntlets, bell-spire: mirror_sigil); they stay as they are and count as those relics' one placement.
 * Shop split: Mira (hub, earlier) sells greed_crown; the chapel (bell wing, later) sells thermal_shock.
 */
import type { RelicId } from './relics.ts';

export const RELIC_TABLE_STATUS = 'placeholder' as const;

export type RelicPlacement = { area: string; relic: RelicId; x: number; z: number };
export type RelicShopItem = { relic: RelicId; price: number };
export type RelicShop = { area: string; stock: readonly RelicShopItem[] };

// Puzzle halls (vault, cooling gallery, tide mosaic) hold no relic yet: their clear needs the crate puzzle, which the headless route test cannot play.
// One shared pickup spot per hall, clear of the shrine (0.2, 6.1), the secret (6.6, 5.2), the verb and gear spots (-6.4, 5.4) / (-5.4, 4.8).
const SPOT = { x: 2.4, z: 2.6 } as const;

export const RELIC_PLACEMENTS: readonly RelicPlacement[] = [
  { area: 'courtyard', relic: 'cinder_edge', ...SPOT },
  { area: 'cloister', relic: 'aegis_crest', ...SPOT },
  { area: 'forge', relic: 'whirlwind_talisman', ...SPOT },
  { area: 'crypt', relic: 'vampiric_chalice', ...SPOT },
  { area: 'cinder-foundry', relic: 'executioner_fang', ...SPOT },
  { area: 'sunken-undercroft', relic: 'glacial_signet', ...SPOT },
  { area: 'bell-cache', relic: 'ricochet_rune', ...SPOT },
];

export const RELIC_SHOPS: readonly RelicShop[] = [
  {
    area: 'sanctuary',
    stock: [
      { relic: 'greed_crown', price: 90 },
    ],
  },
  {
    area: 'bell-chapel',
    stock: [
      { relic: 'thermal_shock', price: 130 },
    ],
  },
];

/** What the Moonwell's "Break the Seal" pays now that it no longer offers a relic. Tunable default. */
export const WELL_SEAL_SHARDS = 30;

/** What the Lantern Sanctuary (and other sanctuary hearths) pay if you pick shards instead of a heal. Tunable default; same number as the Moonwell seal so the two rest rewards stay consistent. */
export const SANCTUARY_SHARDS = 30;
