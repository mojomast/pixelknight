/**
 * R4 (#31): where the 13 relics are found. Authored placements replace the random 1-of-3 offers.
 *
 * PLACEHOLDER DATA. Every row below is the default Board Runner proposed on card #31 (questions Q1 to Q8);
 * the owners decide the real table. Changing the table is a data edit here, nothing else. The validator in
 * src/core/contentcheck.ts keeps it honest: every relic is placed exactly once, in a hall or in a shop.
 *
 * A hall placement is a free pickup that appears once the hall is cleared. A shop stocks relics for shards.
 * Four relics are ALREADY authored as arena rewards in src/content/setpieces.ts (rookery: phantom_cloak, belfry: storm_coil,
 * gauntlet: heavy_gauntlets, bell-spire: mirror_sigil); they stay as they are and count as those relics' one placement.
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
      { relic: 'thermal_shock', price: 130 },
    ],
  },
];

/** Q6 placeholder: what the Moonwell's "Break the Seal" pays now that it no longer offers a relic. */
export const WELL_SEAL_SHARDS = 30;
