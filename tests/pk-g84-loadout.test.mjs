// Card #84 GEAR-B: relic loadout. Slot rule LOADOUT_SLOTS = 3 (a proposal, min 0), persisted as the additive
// meta field `loadout` (still meta v2, no migration). Pure level only: no three.js, no DOM.
//   node --experimental-strip-types --test tests/pk-g84-loadout.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';

const L = await import('../src/loadout.ts');
const M = await import('../src/meta.ts');
const S = await import('../src/ports/storage.ts');
const KEY = 'pixel_knight_neon_meta_v1';
const OWNED = ['cinder_edge', 'glacial_signet', 'storm_coil', 'thermal_shock', 'aegis_crest'];
const storeWith = (doc) => S.createMemoryStore({ [KEY]: JSON.stringify(doc) });

test('Loadout::slots_constant_is_three', () => {
  assert.equal(L.LOADOUT_SLOTS, 3);
  assert.equal(M.META_VERSION, 2, 'no version bump');
});

test('Loadout::normalize_drops_unowned_dedupes_and_caps', () => {
  assert.deepEqual(L.normalizeLoadout(OWNED, ['cinder_edge', 'nope', 'cinder_edge', 'storm_coil']), ['cinder_edge', 'storm_coil']);
  assert.deepEqual(L.normalizeLoadout(OWNED, OWNED), ['cinder_edge', 'glacial_signet', 'storm_coil']);
  assert.deepEqual(L.normalizeLoadout(OWNED, []), [], 'empty is legal');
  assert.deepEqual(L.normalizeLoadout([], ['cinder_edge']), []);
  assert.equal(L.loadoutValid(OWNED, ['cinder_edge']), true);
  assert.equal(L.loadoutValid(OWNED, OWNED), false);
});

test('Loadout::toggle_adds_removes_and_refuses_a_fourth', () => {
  let cur = [];
  cur = L.toggleRelic(cur, OWNED, 'cinder_edge');
  cur = L.toggleRelic(cur, OWNED, 'glacial_signet');
  cur = L.toggleRelic(cur, OWNED, 'storm_coil');
  assert.deepEqual(cur, ['cinder_edge', 'glacial_signet', 'storm_coil']);
  assert.deepEqual(L.toggleRelic(cur, OWNED, 'aegis_crest'), cur, 'fourth refused');
  assert.deepEqual(L.toggleRelic(cur, OWNED, 'glacial_signet'), ['cinder_edge', 'storm_coil'], 'remove');
  assert.deepEqual(L.toggleRelic([], OWNED, 'phantom_cloak'), [], 'unowned refused');
});

test('Loadout::defaults_and_legacy_v2_document_load_empty', () => {
  assert.deepEqual(M.defaultMeta().loadout, []);
  const legacy = { ...M.defaultMeta(), ownedRelics: OWNED };
  delete legacy.loadout;
  const m = M.loadMeta(storeWith(legacy));
  assert.equal(m.v, 2);
  assert.deepEqual(m.loadout, []);
  assert.deepEqual(m.ownedRelics, OWNED);
});

test('Loadout::round_trips_through_save_and_load', () => {
  const store = S.createMemoryStore();
  const meta = M.defaultMeta();
  meta.ownedRelics = [...OWNED];
  M.setLoadout(meta, ['storm_coil', 'cinder_edge']);
  M.saveMeta(meta, store);
  const back = M.loadMeta(store);
  assert.deepEqual(back.loadout, ['storm_coil', 'cinder_edge']);
  assert.deepEqual(M.loadoutIds(back), ['storm_coil', 'cinder_edge']);
});

test('Loadout::hand_edited_file_is_filtered_and_capped_on_load', () => {
  const doc = { ...M.defaultMeta(), ownedRelics: OWNED, loadout: ['cinder_edge', 'phantom_cloak', 'cinder_edge', 7, 'glacial_signet', 'storm_coil', 'thermal_shock'] };
  const m = M.loadMeta(storeWith(doc));
  assert.deepEqual(m.loadout, ['cinder_edge', 'glacial_signet', 'storm_coil'], 'unowned, junk and duplicates dropped; capped at 3');
  assert.deepEqual(M.loadMeta(storeWith({ ...doc, loadout: 'x' })).loadout, []);
});

test('Loadout::a_fresh_run_starts_with_exactly_the_loadout', () => {
  const meta = M.defaultMeta();
  meta.ownedRelics = [...OWNED];
  M.setLoadout(meta, ['thermal_shock', 'aegis_crest']);
  assert.deepEqual(L.normalizeLoadout(M.ownedRelicIds(meta), meta.loadout), ['thermal_shock', 'aegis_crest']);
  assert.deepEqual(M.loadoutIds(meta), ['thermal_shock', 'aegis_crest']);
  M.setLoadout(meta, []);
  assert.deepEqual(M.loadoutIds(meta), [], 'empty loadout starts with no relics');
});
