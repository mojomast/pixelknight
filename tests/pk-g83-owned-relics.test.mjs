// Approved tests (card #83 GEAR-A, Board Runner): G2 persistent gear foundation (Kyle, #74 decision 5,
// 2026-12-02 18:42 ET). The profile (meta) carries the relic ids the player owns. The meta document gets a
// version: a document with no `v` is version 1 (everything shipped so far) and migrates to version 2 with an
// empty owned set; nothing else changes. Same names and shape as the run-save scheme proposed on card #72
// (RUN_VERSION / RUN_MIGRATIONS / migrateRunDocument) so there is one scheme, not two.
//   node --experimental-strip-types --test tests/pk-g83-owned-relics.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const M = await import('../src/meta.ts');
const S = await import('../src/ports/storage.ts');
const { RELICS } = await import('../src/content/relics.ts');
const KEY = 'pixel_knight_neon_meta_v1';
const V1 = fs.readFileSync(new URL('./fixtures/meta-v1-pre-g83.json', import.meta.url), 'utf8');
const storeWith = (doc) => S.createMemoryStore({ [KEY]: typeof doc === 'string' ? doc : JSON.stringify(doc) });

test('OwnedRelics::test_version_constants_and_defaults', () => {
  assert.equal(M.META_VERSION, 2);
  assert.equal(M.defaultMeta().v, 2);
  assert.deepEqual(M.defaultMeta().ownedRelics, []);
  assert.equal(typeof M.META_MIGRATIONS[1], 'function', 'a migration from version 1');
  assert.equal(RELICS.length, 13, '13 relics can be owned');
});

test('OwnedRelics::test_v1_fixture_loads_keeps_progress_and_owns_nothing', () => {
  const m = M.loadMeta(storeWith(V1));
  const old = JSON.parse(V1);
  assert.equal(m.v, 2);
  assert.deepEqual(m.ownedRelics, [], 'zero owned relics after migration');
  for (const k of ['shards', 'bestScore', 'runs', 'wins', 'bestCombo', 'healthShards', 'staminaShards', 'questBest']) assert.equal(m[k], old[k], k + ' kept');
  assert.deepEqual(m.skills, old.skills, 'skills kept');
  assert.deepEqual(m.upgrades, old.upgrades, 'upgrades kept');
  assert.deepEqual(m.foundSecrets, old.foundSecrets);
  assert.deepEqual(m.questHeard, old.questHeard);
  assert.deepEqual(m.gear, old.gear);
  assert.deepEqual(M.ownedRelicIds(m), []);
});

test('OwnedRelics::test_migration_is_pure_and_walks_the_chain', () => {
  const doc = JSON.parse(V1);
  const before = JSON.stringify(doc);
  const out = M.migrateMetaDocument(doc);
  assert.equal(JSON.stringify(doc), before, 'input not mutated');
  assert.equal(out.v, 2);
  assert.deepEqual(out.ownedRelics, []);
  assert.equal(out.shards, 140);
  assert.equal(M.migrateMetaDocument({ ...doc, v: 1 }).v, 2, 'an explicit v:1 migrates too');
  assert.equal(M.migrateMetaDocument({ ...doc, v: 2, ownedRelics: ['cinder_edge'] }).ownedRelics[0], 'cinder_edge', 'current version passes through');
  assert.equal(M.migrateMetaDocument({ ...doc, v: 3 }), null, 'a newer version is refused, not guessed at');
});

test('OwnedRelics::test_round_trip_is_stable', () => {
  const s = S.createMemoryStore();
  const m = M.defaultMeta();
  m.shards = 33;
  m.ownedRelics = ['cinder_edge', 'aegis_crest', 'vampiric_chalice'];
  M.saveMeta(m, s);
  const first = s.getItem(KEY);
  assert.equal(JSON.parse(first).v, 2, 'saved documents carry v:2');
  const again = M.loadMeta(s);
  assert.deepEqual(again.ownedRelics, ['cinder_edge', 'aegis_crest', 'vampiric_chalice'], 'same ids, same order');
  M.saveMeta(again, s);
  assert.equal(s.getItem(KEY), first, 'save -> load -> save is byte-identical');
});

test('OwnedRelics::test_duplicates_dropped_unknown_ids_ignored_not_fatal', () => {
  const doc = { ...JSON.parse(V1), v: 2, ownedRelics: ['cinder_edge', 'not_a_relic', 7, null, 'cinder_edge', 'greed_crown'] };
  const m = M.loadMeta(storeWith(doc));
  assert.deepEqual(m.ownedRelics, ['cinder_edge', 'greed_crown'], 'unknown and non-string ids ignored, duplicates dropped, order kept');
  assert.equal(m.shards, 140, 'the rest of the profile still loads');
  const bad = M.loadMeta(storeWith({ ...JSON.parse(V1), v: 2, ownedRelics: 'cinder_edge' }));
  assert.deepEqual(bad.ownedRelics, [], 'a non-array field reads as empty');
  assert.equal(bad.shards, 140);
});

test('OwnedRelics::test_newer_version_does_not_throw', () => {
  const m = M.loadMeta(storeWith({ ...JSON.parse(V1), v: 99 }));
  assert.deepEqual(m, M.defaultMeta(), 'an unreadable newer profile falls back to defaults (stash is a follow-up, see SAVE-FORMAT on #72)');
});
