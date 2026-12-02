// R3 (#30) slices 2-3, core wiring: the skill tree drives the build. Owner answers 2026-12-02:
// a large tree (24 nodes), skills and skill points carry over between adventures, separate currencies
// (the merchant uses shards, the tree uses banked skill points = meta.shards), respec only at a shrine.
// Run: node --experimental-strip-types --test tests/pk-r3-wiring.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SKILL_TREE, skillById, skillEffects, ensureSkills, buyMetaSkill, respecMeta, migrateLegacy } from '../src/build.ts';
import { computeBuildStats } from '../src/relics.ts';
import { defaultMeta, loadMeta, saveMeta, META_UPGRADES } from '../src/meta.ts';
import { bootGame } from './harness/game.mjs';

const mem = (init = {}) => { const m = new Map(Object.entries(init)); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => void m.set(k, String(v)), removeItem: (k) => void m.delete(k), map: m }; };
const close = (a, b, msg) => assert.ok(Math.abs(a - b) < 1e-9, `${msg}: ${a} vs ${b}`);
const NEW = {
  'iron.aegis-2': { cost: 80, requires: 'iron.aegis-1' },
  'edge.finisher-1': { cost: 70, requires: 'edge.keen-2' },
  'edge.coldeye-1': { cost: 60, requires: 'edge.keen-3' },
  'edge.knock-1': { cost: 45, requires: 'edge.keen-1' },
  'wind.longstep-1': { cost: 55, requires: 'wind.swift-2' },
  'wind.spin-1': { cost: 50, requires: 'wind.swift-3' },
  'wind.bounce-1': { cost: 65, requires: 'wind.quiver-3' },
};

test('Wiring::the seven new nodes exist with their prices and prerequisites, and carry no legacy rank', () => {
  for (const [id, want] of Object.entries(NEW)) {
    const n = skillById(id);
    assert.ok(n, id + ' exists');
    assert.equal(n.cost, want.cost, id + ' cost');
    assert.equal(n.requires, want.requires, id + ' requires');
    assert.equal(n.legacy, null, id + ' is new, not a legacy rank');
    assert.ok(n.name.length > 2 && n.desc.length > 8, id + ' is named and described');
  }
  assert.equal(SKILL_TREE.length, 24);
});

test('Wiring::legacy skills give exactly the old build numbers', () => {
  const ranks = (o) => ({ ...defaultMeta().upgrades, ...o });
  for (const r of [{}, { vitality: 3, keenEdge: 3, swiftBoots: 3, arcaneQuiver: 3, aegisWard: 1, focusDrill: 3, oathBrand: 1 }, { vitality: 2, keenEdge: 1, swiftBoots: 2, arcaneQuiver: 1, focusDrill: 2 }]) {
    const meta = { ...defaultMeta(), skills: migrateLegacy(ranks(r)) };
    const b = computeBuildStats([], meta);
    const up = ranks(r);
    assert.equal(b.maxHpBonus, up.vitality);
    assert.equal(b.roomShields, up.aegisWard);
    close(b.moveSpeedMult, 1 + up.swiftBoots * 0.08, 'speed');
    close(b.dodgeCdMult, Math.max(0.65, 1 - up.swiftBoots * 0.1), 'dodge cd');
    close(b.javelinCdMult, Math.max(0.5, 1 - up.arcaneQuiver * 0.15), 'javelin cd');
    assert.equal(b.javelinPierce, 1 + up.arcaneQuiver);
    close(b.baseCritChance, 0.08 + up.keenEdge * 0.1, 'crit');
    close(b.riposteChargeMult, 1 + up.focusDrill * 0.25, 'riposte charge');
    assert.equal(b.glassHpRelief, up.oathBrand);
    assert.equal(b.finisherBonusDmg, 0); assert.equal(b.javelinBounces, 0); assert.equal(b.statusCritMult, 1); assert.equal(b.knockbackMult, 1);
  }
});

test('Wiring::each new node changes the build as documented', () => {
  const base = computeBuildStats([], { ...defaultMeta(), skills: [] });
  const withS = (...ids) => computeBuildStats([], { ...defaultMeta(), skills: ids });
  const chain = (id) => { const out = []; for (let n = skillById(id); n; n = n.requires ? skillById(n.requires) : null) out.unshift(n.id); return out; };
  assert.equal(withS(...chain('iron.aegis-2')).roomShields, base.roomShields + 2);
  assert.equal(withS(...chain('edge.finisher-1')).finisherBonusDmg, base.finisherBonusDmg + 1);
  close(withS(...chain('edge.coldeye-1')).statusCritMult, base.statusCritMult + 0.25, 'status crit');
  close(withS(...chain('edge.knock-1')).knockbackMult, base.knockbackMult + 0.2, 'knockback');
  close(withS(...chain('wind.longstep-1')).dodgeIFrameMult, base.dodgeIFrameMult * 1.1, 'i-frames');
  close(withS(...chain('wind.spin-1')).spinCdMult, base.spinCdMult * 0.85, 'spin cd');
  assert.equal(withS(...chain('wind.bounce-1')).javelinBounces, base.javelinBounces + 1);
  assert.equal(typeof skillEffects([]), 'object');
});

test('Wiring::old saves migrate once, bad saves are repaired, skills survive a reload', () => {
  const old = { ...defaultMeta(), shards: 120, upgrades: { ...defaultMeta().upgrades, vitality: 2, keenEdge: 1 } };
  assert.equal(old.skills, undefined, 'an old save has no skills field');
  ensureSkills(old);
  assert.deepEqual(old.skills, ['iron.vitality-1', 'iron.vitality-2', 'edge.keen-1']);
  assert.equal(old.shards, 120, 'the balance is untouched: costs are unchanged');
  const dirty = { ...defaultMeta(), skills: ['iron.vitality-3', 'nope', 'edge.keen-1', 'edge.keen-1', 'wind.bounce-1'] };
  ensureSkills(dirty);
  assert.deepEqual(dirty.skills, ['edge.keen-1'], 'unknown ids, duplicates and nodes whose prerequisites are missing are dropped');
  const store = mem();
  saveMeta({ ...defaultMeta(), skills: ['iron.vitality-1'] }, store);
  assert.deepEqual(loadMeta(store).skills, ['iron.vitality-1'], 'the skills field is saved and loaded');
});

test('Wiring::buying and respeccing use meta.shards as the banked skill points and persist', () => {
  const store = mem();
  const meta = { ...defaultMeta(), shards: 100, skills: [] };
  assert.deepEqual(buyMetaSkill(meta, 'unbound', 'iron.vitality-1', store), { ok: true });
  assert.equal(meta.shards, 75);
  assert.deepEqual(meta.skills, ['iron.vitality-1']);
  assert.equal(meta.upgrades.vitality, 1, 'the legacy rank record follows the skills');
  assert.deepEqual(buyMetaSkill(meta, 'unbound', 'iron.vitality-1', store), { ok: false, reason: 'owned' });
  assert.deepEqual(buyMetaSkill(meta, 'unbound', 'vow.steady-1', store), { ok: false, reason: 'archetype' });
  assert.deepEqual(buyMetaSkill({ ...meta, shards: 1 }, 'unbound', 'iron.vitality-2', store), { ok: false, reason: 'points' });
  assert.deepEqual(loadMeta(store).skills, ['iron.vitality-1'], 'saved');
  const r = respecMeta(meta, store);
  assert.deepEqual([r.refund, r.fee], [22, 3]);
  assert.equal(meta.shards, 97);
  assert.deepEqual(meta.skills, []);
  assert.equal(meta.upgrades.vitality, 0);
  assert.deepEqual(loadMeta(store).skills, [], 'saved');
});

const META_KEY = 'pixel_knight_neon_meta_v1';
test('Wiring::the running game uses the tree and keeps skills between adventures', async () => {
  const storage = { [META_KEY]: JSON.stringify({ ...defaultMeta(), shards: 200 }) };
  const h = await bootGame({ storage });
  h.game.startRun('R3-WIRE');
  h.step(10);
  await h.clearScreens();
  const base = h.pk.snap().player.maxHp;
  h.game.abandon();
  assert.equal(h.game.buySkill('iron.vitality-1'), true);
  assert.equal(h.game.buySkill('iron.vitality-1'), false, 'cannot buy twice');
  h.game.startRun('R3-WIRE');
  h.step(10);
  await h.clearScreens();
  assert.equal(h.pk.snap().player.maxHp, base + 1, 'the skill reaches the knight');
  h.game.abandon();
  const saved = JSON.parse(h.env.storage.getItem(META_KEY));
  assert.deepEqual(saved.skills, ['iron.vitality-1']);
  assert.equal(saved.shards, 175, 'skill points are spent from the banked balance');
  const h2 = await bootGame({ storage: Object.fromEntries(h.env.storage.map) });
  h2.game.startRun('R3-WIRE');
  h2.step(10);
  await h2.clearScreens();
  assert.equal(h2.pk.snap().player.maxHp, base + 1, 'skills carry over to the next boot');
  h2.game.abandon();
  const r = h2.game.respecSkills();
  assert.deepEqual([r.refund, r.fee], [22, 3]);
  h2.game.startRun('R3-WIRE');
  h2.step(10);
  await h2.clearScreens();
  assert.equal(h2.pk.snap().player.maxHp, base, 'respec removes the bonus');
  assert.equal(JSON.parse(h2.env.storage.getItem(META_KEY)).shards, 197);
});
