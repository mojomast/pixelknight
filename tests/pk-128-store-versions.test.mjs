// Tests for #128: the extra, codex and meta stores are never silently replaced by an older build.
// Run: node --experimental-strip-types --test tests/pk-128-store-versions.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';

const S = await import('../src/savestore.ts');
const E = await import('../src/extrasave.ts');
const C = await import('../src/storyflow.ts');
const M = await import('../src/meta.ts');

const memory = (seed = {}) => {
  const map = new Map(Object.entries(seed));
  return { map, getItem: (k) => (map.has(k) ? map.get(k) : null), setItem: (k, v) => void map.set(k, String(v)) };
};

const extraFixture = {
  v: 1,
  wallet: { shards: 37, bought: { 'hearth-tonic': 2, 'keen-eye-sigil': 1 } },
  side: { accepted: ['beetle-tally'], done: ['hearth-stories'], progress: { 'beetle-tally': 3 } },
  arenas: ['rookery-last-vigil', 'gauntlet-third-bell'],
  items: ['phantom_cloak', 'storm_coil'],
};

const codexFixture = {
  v: 1,
  lore: ['lamp-of-the-deep', 'vow-of-glass'],
  kills: { skeleton: 7, shade: 2 },
  areas: ['courtyard', 'rookery'],
  achievements: ['first-blood', 'no-hit-hall'],
  difficulty: 'hard',
  cycle: 3,
  seenIntro: true,
  textSpeed: 'fast',
  bestTime: 123.5,
  finished: 4,
};

test('StoreVersions::inspectVersioned classifies every document', () => {
  assert.deepEqual(S.inspectVersioned(null, 1), { status: 'none' });
  assert.deepEqual(S.inspectVersioned('', 1), { status: 'none' });
  assert.deepEqual(S.inspectVersioned(JSON.stringify({ v: 1 }), 1), { status: 'ok' });
  assert.deepEqual(S.inspectVersioned(JSON.stringify({ v: 2 }), 1), { status: 'future', version: 2 });
  for (const bad of ['{', '7', '"x"', 'null', '[]', JSON.stringify({ v: 0 }), JSON.stringify({ v: 'x' })]) {
    assert.deepEqual(S.inspectVersioned(bad, 1), { status: 'corrupt' }, 'corrupt: ' + bad);
  }
  assert.deepEqual(S.inspectVersioned(JSON.stringify({}), 2), { status: 'corrupt' });
  assert.deepEqual(S.inspectVersioned(JSON.stringify({}), 2, 1), { status: 'ok' });
});

test('StoreVersions::a v1 extra fixture parses field by field', () => {
  const parsed = E.parseExtra(JSON.stringify(extraFixture));
  for (const [key, value] of Object.entries(extraFixture)) assert.deepEqual(parsed[key], value, 'field ' + key);
});

test('StoreVersions::a v1 codex fixture parses field by field', () => {
  const parsed = C.parseSave(JSON.stringify(codexFixture));
  for (const [key, value] of Object.entries(codexFixture)) assert.deepEqual(parsed[key], value, 'field ' + key);
});

test('StoreVersions::a newer extra survives the next write in its unreadable slot', () => {
  const future = JSON.stringify({ v: E.EXTRA_VERSION + 1, wallet: { shards: 9, bought: {} }, side: {}, arenas: [], items: [] });
  const store = memory({ [E.EXTRA_KEY]: future });
  assert.match(E.savedExtraProblem(store), /newer/);
  E.writeExtraSave(store, E.serializeExtra(E.emptyExtra()));
  assert.equal(store.getItem(E.EXTRA_BACKUP_KEY), future);
  assert.deepEqual(E.parseExtra(store.getItem(E.EXTRA_KEY)), E.emptyExtra());
});

test('StoreVersions::a newer codex survives the next write in its unreadable slot', () => {
  const future = JSON.stringify({ v: C.CODEX_VERSION + 1, lore: ['future-page'] });
  const store = memory({ [C.SAVE_KEY]: future });
  assert.match(C.savedCodexProblem(store), /newer/);
  C.writeCodexSave(store, C.serialize(C.emptySave()));
  assert.equal(store.getItem(C.CODEX_BACKUP_KEY), future);
  assert.deepEqual(C.parseSave(store.getItem(C.SAVE_KEY)), C.emptySave());
});

test('StoreVersions::garbage text is stashed verbatim before the write', () => {
  const extraGarbage = '{"v":1,"wallet":';
  const extraStore = memory({ [E.EXTRA_KEY]: extraGarbage });
  E.writeExtraSave(extraStore, E.serializeExtra(E.emptyExtra()));
  assert.equal(extraStore.getItem(E.EXTRA_BACKUP_KEY), extraGarbage);
  assert.deepEqual(E.parseExtra(extraStore.getItem(E.EXTRA_KEY)), E.emptyExtra());

  const codexGarbage = '{"v":1,"lore":';
  const codexStore = memory({ [C.SAVE_KEY]: codexGarbage });
  C.writeCodexSave(codexStore, C.serialize(C.emptySave()));
  assert.equal(codexStore.getItem(C.CODEX_BACKUP_KEY), codexGarbage);
  assert.deepEqual(C.parseSave(codexStore.getItem(C.SAVE_KEY)), C.emptySave());
});

test('StoreVersions::a readable v1 doc is not copied on write', () => {
  const extraStore = memory({ [E.EXTRA_KEY]: JSON.stringify(extraFixture) });
  E.writeExtraSave(extraStore, E.serializeExtra(E.emptyExtra()));
  assert.equal(extraStore.getItem(E.EXTRA_BACKUP_KEY), null);

  const codexStore = memory({ [C.SAVE_KEY]: JSON.stringify(codexFixture) });
  C.writeCodexSave(codexStore, C.serialize(C.emptySave()));
  assert.equal(codexStore.getItem(C.CODEX_BACKUP_KEY), null);
});

test('StoreVersions::savedMetaProblem reports a newer meta and ignores a missing version', () => {
  const future = memory({ pixel_knight_neon_meta_v1: JSON.stringify({ v: M.META_VERSION + 1 }) });
  assert.match(M.savedMetaProblem(future), /newer/);

  const current = memory({ pixel_knight_neon_meta_v1: JSON.stringify({ v: M.META_VERSION }) });
  assert.equal(M.savedMetaProblem(current), null);

  const missing = memory({ pixel_knight_neon_meta_v1: JSON.stringify({ shards: 1 }) });
  assert.equal(M.savedMetaProblem(missing), null);
});
