import { RELICS, type BuildStats, type RelicId } from '../relics';
import { MERCHANT, ownedRelicStock, shopStock, type buy as Buy, type Merchant } from '../shop.ts';
import type { effectPlan as EffectPlanFn, EffectPlan } from '../extrasave.ts';
import type { Flipbook } from '../vfx';
import type { ShopPanel } from '../shopui.ts';
import type { Hud } from '../hud';
import type { AudioCues } from '../ports/audio';
import type { AutoSave } from '../qol.ts';
import type { RunState } from './runstate';

/** What the merchant shop reads and writes: the player, the shop panel, and the shared run state. */
export interface ShopFnsDeps {
  /** Shared state: save, extra, ownedRelics (read at point of use; assign `run.extra = ...`). */
  run: RunState;
  hud: Hud;
  audio: AudioCues;
  shop: ShopPanel;
  autoSave: AutoSave;
  /** The player circle; mutated in place. */
  player: { x: number; z: number; hp: number; maxHp: number; shield: number; maxShield: number };
  heals: Flipbook[];
  FOCUS_MAX: number;
  spawn: (pool: Flipbook[], x: number, y: number, z: number, dur: number) => void;
  floatAt: (x: number, y: number, z: number, text: string, cls?: string) => void;
  syncBuild: () => void;
  /** Read after `syncBuild()`: the closure reassigns it. */
  getBuildStats: () => BuildStats;
  getRiposteGauge: () => number;
  setRiposteGauge: (next: number) => void;
  paintChart: () => void;
  getShopGreeting: () => string;
  setShopGreeting: (next: string) => void;
  merchantHere: () => Merchant | undefined;
  merchantBark: (lines: readonly string[]) => void;
  getStarted: () => boolean;
  getRunOver: () => boolean;
  getModalMode: () => 'none' | 'sanctuary' | 'shrine' | 'well';
  getRunElapsed: () => number;
  getElapsed: () => number;
  getLastShopBuy: () => { id: string; at: number };
  markShopBuy: (id: string, at: number) => void;
  setRunShards: (next: number) => void;
  /** Adds to the four shop bonus numbers that stay in the `createGame` closure. */
  addShopBonus: (p: { dmg?: number; crit?: number; speed?: number; shield?: number }) => void;
  grantPlacedRelic: (id: RelicId, x: number, z: number) => void;
  saveExtra: () => void;
  /** Passed in, not imported, so the test harness's spy on `game.ts` imports still sees these calls. */
  buy: typeof Buy;
  effectPlan: typeof EffectPlanFn;
}

export function createShopFns(deps: ShopFnsDeps) {
  const { run, hud, audio, shop, autoSave, player, heals, FOCUS_MAX, spawn, floatAt, syncBuild, paintChart, merchantHere, merchantBark, grantPlacedRelic, saveExtra, buy, effectPlan } = deps;

  const applyShopEffect = (plan: EffectPlan): void => {
    if (plan.maxHp !== undefined) player.maxHp += plan.maxHp;
    if (plan.heal !== undefined) {
      player.hp = Math.min(player.maxHp, player.hp + plan.heal);
      spawn(heals, player.x, 0.1, player.z, 0.36);
      floatAt(player.x, 1.8, player.z, `+${plan.heal} HP`, 'heal');
    }
    if (plan.shield !== undefined) {
      deps.addShopBonus({ shield: plan.shield });
      syncBuild();
      player.maxShield = deps.getBuildStats().roomShields;
      player.shield = Math.min(player.maxShield, player.shield + plan.shield);
      floatAt(player.x, 1.8, player.z, `+${plan.shield} AEGIS`, 'heal');
    }
    if (plan.crit !== undefined) {
      deps.addShopBonus({ crit: plan.crit });
      syncBuild();
    }
    if (plan.dmg !== undefined) deps.addShopBonus({ dmg: plan.dmg });
    if (plan.riposte !== undefined) deps.setRiposteGauge(Math.min(FOCUS_MAX, deps.getRiposteGauge() + plan.riposte));
    if (plan.speed !== undefined) {
      deps.addShopBonus({ speed: plan.speed });
      syncBuild();
    }
    if (plan.revealMap) {
      paintChart();
      deps.setShopGreeting('Chart of Halls: every room is now marked on your map.');
      hud.flashRoomBanner('CHART OF HALLS', 'Every room is now marked on your map.');
    }
    if (plan.loreCompass) {
      deps.setShopGreeting('Lore Compass: unfound pages in the current area glow brighter.');
      hud.flashRoomBanner('LORE COMPASS', 'Unfound pages in the current area now glow brighter.');
    }
  };

  const shopData = () => {
    const m = merchantHere() ?? MERCHANT;
    return {
      wallet: run.extra.wallet,
      cycle: run.save.cycle,
      merchantName: m.name,
      greeting: deps.getShopGreeting(),
      stock: shopStock(m.area, run.ownedRelics),
      ownedStock: ownedRelicStock(m.area, run.ownedRelics),
    };
  };
  const openShop = (): void => {
    const m = merchantHere();
    if (!m) return;
    if (!deps.getStarted() || deps.getRunOver() || deps.getModalMode() !== 'none' || shop.isOpen()) return;
    deps.setShopGreeting(m.greet[Math.floor(deps.getRunElapsed() / 7) % m.greet.length] ?? m.name);
    audio.key();
    audio.setPaused(true);
    shop.open(shopData());
  };
  const buyFromMerchant = (id: string): void => {
    const m = merchantHere();
    if (!m || !shop.isOpen()) return;
    if (deps.getLastShopBuy().id === id && deps.getElapsed() - deps.getLastShopBuy().at < 0.25) return;
    deps.markShopBuy(id, deps.getElapsed());
    const item = shopStock(m.area, run.ownedRelics).find((entry) => entry.id === id);
    const def = item?.kind === 'relic' ? RELICS.find((relic) => `relic:${relic.id}` === item.id) : undefined;
    if (def && run.ownedRelics.includes(def.id)) {
      merchantBark(['You already carry that relic.']);
      return;
    }
    const result = buy(run.extra.wallet, id, run.save.cycle, shopStock(m.area, run.ownedRelics));
    if (!result.ok) {
      if (result.reason === 'funds') merchantBark(m.broke);
      else merchantBark(['That shelf space is already empty.']);
      return;
    }
    if (!item) return;
    run.extra.wallet = result.state;
    deps.setRunShards(run.extra.wallet.shards);
    if (item.kind === 'relic') {
      if (def) grantPlacedRelic(def.id, player.x, player.z);
    } else {
      if (item.kind === 'trinket' && !run.extra.items.includes(item.id)) {
        run.extra = { ...run.extra, items: [...run.extra.items, item.id] };
      }
      applyShopEffect(effectPlan(item.effect));
    }
    saveExtra();
    autoSave.mark('shop');
    shop.update(shopData());
    audio.key();
    merchantBark(m.thanks);
  };

  return { applyShopEffect, shopData, openShop, buyFromMerchant };
}
