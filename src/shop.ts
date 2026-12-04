/**
 * In-world Ember Shard economy. This module is deliberately pure and has no
 * DOM access, storage, or renderer dependencies. The wiring layer
 * owns persistence and maps each item's `effect` key to a gameplay action.
 */

import { MERCHANTS, STOCK } from './content/shop.ts';
import type { Merchant, ShopItem } from './content/shop.ts';
import { RELIC_SHOPS } from './content/relicplacements.ts';
import { RELICS } from './content/relics.ts';

export { STOCK, MERCHANT, MERCHANTS } from './content/shop.ts';
export type { Merchant, ShopItem, ShopKind } from './content/shop.ts';

/** The shelf that stands in this area, if any. */
export function merchantAt(areaId: string): Merchant | undefined {
  return MERCHANTS.find((merchant) => merchant.area === areaId);
}

export type Wallet = {
  shards: number;
  bought: Record<string, number>;
};

export type BuyReason = 'unknown' | 'funds' | 'soldout';

export type BuyResult = {
  ok: boolean;
  state: Wallet;
  reason?: BuyReason;
};

function wholeNonNegative(value: number): number {
  return Number.isFinite(value) ? Math.max(0, Math.floor(value)) : 0;
}

/** Create an independent purchase ledger with no stock bought. */
export function emptyWallet(shards = 0): Wallet {
  return { shards: wholeNonNegative(shards), bought: {} };
}

/**
 * Price after repeat purchases and New Game Plus cycles. Repeat purchases
 * compound at 40% and cycles at 25%; the final price is rounded once.
 */
export function priceFor(item: ShopItem, cycle: number, boughtCount: number): number {
  const repeats = wholeNonNegative(boughtCount);
  const ngCycle = wholeNonNegative(cycle);
  return Math.round(item.price * Math.pow(1.4, repeats) * Math.pow(1.25, ngCycle));
}

function relicItems(areaId: string, owned: readonly string[], wantOwned: boolean): ShopItem[] {
  const shop = RELIC_SHOPS.find((entry) => entry.area === areaId);
  if (!shop) return [];
  const items: ShopItem[] = [];
  for (const entry of shop.stock) {
    if (owned.includes(entry.relic) !== wantOwned) continue;
    const def = RELICS.find((relic) => relic.id === entry.relic);
    if (!def) continue;
    items.push({
      id: `relic:${entry.relic}`,
      name: def.name,
      desc: def.desc,
      price: entry.price,
      max: 1,
      kind: 'relic',
      icon: '✧',
      effect: `relic:${entry.relic}`,
    });
  }
  return items;
}

/**
 * Relics on this area's shelf that the profile does not own yet. Find-once:
 * an owned relic is dropped from the shelf. `owned` defaults to empty, so an
 * old save with no owned set sees every relic.
 */
export function relicStock(areaId: string, owned: readonly string[] = []): ShopItem[] {
  return relicItems(areaId, owned, false);
}

/** Shelf relics the profile already owns, for a muted "OWNED" row in the UI. */
export function ownedRelicStock(areaId: string, owned: readonly string[] = []): ShopItem[] {
  return relicItems(areaId, owned, true);
}

export function shopStock(areaId: string, owned: readonly string[] = []): readonly ShopItem[] {
  return [...STOCK, ...relicStock(areaId, owned)];
}

/** Attempt one purchase without changing the supplied wallet or its ledger. */
export function buy(w: Wallet, id: string, cycle: number, stock: readonly ShopItem[] = STOCK): BuyResult {
  const item = stock.find((entry) => entry.id === id);
  if (!item) return { ok: false, state: w, reason: 'unknown' };

  const boughtCount = wholeNonNegative(w.bought[id] ?? 0);
  if (boughtCount >= item.max) return { ok: false, state: w, reason: 'soldout' };

  const price = priceFor(item, cycle, boughtCount);
  if (!Number.isFinite(w.shards) || w.shards < price) {
    return { ok: false, state: w, reason: 'funds' };
  }

  return {
    ok: true,
    state: {
      shards: w.shards - price,
      bought: { ...w.bought, [id]: boughtCount + 1 },
    },
  };
}

/**
 * Conservative planning estimate for the existing faucet: a normal room clear
 * pays 12 shards and two common foes pay 5 each. It deliberately excludes
 * elite, boss, well and victory awards plus relic/oath multipliers.
 */
export function expectedIncome(roomsCleared: number): number {
  const rooms = wholeNonNegative(roomsCleared);
  const roomClearShards = 12;
  const expectedCommonFoeShards = 2 * 5;
  return rooms * (roomClearShards + expectedCommonFoeShards);
}
