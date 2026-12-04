// Card #132 META-BACKUP: the preserved pre-migration profile can be recovered, player-initiated.
// A newer backup or newer live profile is never adopted/replaced; recovery swaps (live goes to the backup slot).
//   node --experimental-strip-types --test tests/pk-132-meta-recover.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const M = await import('../src/meta.ts');
const S = await import('../src/ports/storage.ts');
const KEY = 'pixel_knight_neon_meta_v1';
const V1 = fs.readFileSync(new URL('./fixtures/meta-v1-pre-g83.json', import.meta.url), 'utf8');

function v1Overwritten() {
  const s = S.createMemoryStore({ [KEY]: V1 });
  const m = M.loadMeta(s);
  m.shards = 1; // the player's v2 profile now differs from the preserved v1 numbers
  M.saveMeta(m, s);
  return s;
}

test('MetaRecover::test_v1_doc_overwritten_by_v2_is_recoverable', () => {
  const s = v1Overwritten();
  assert.equal(M.loadMeta(s).shards, 1);
  assert.deepEqual(M.inspectMetaBackup(s), { status: 'ok' });
  assert.equal(M.recoverMetaBackup(s), 'adopted');
  const m = M.loadMeta(s);
  assert.equal(m.v, 2, 'playable v2 profile');
  assert.equal(m.shards, JSON.parse(V1).shards, 'carries the v1 numbers');
  assert.deepEqual(m.ownedRelics, [], 'v1 -> v2 migration applied');
});

test('MetaRecover::test_newer_backup_is_refused_and_live_doc_untouched', () => {
  const live = JSON.stringify({ v: 2, shards: 3 });
  const s = S.createMemoryStore({ [KEY]: live, [M.META_BACKUP_KEY]: JSON.stringify({ v: 99, shards: 9 }) });
  assert.deepEqual(M.inspectMetaBackup(s), { status: 'future', version: 99 });
  assert.equal(M.recoverMetaBackup(s), 'future');
  assert.equal(s.getItem(KEY), live);
});

test('MetaRecover::test_newer_live_doc_is_never_replaced_by_backup', () => {
  const live = JSON.stringify({ v: 99, shards: 3 });
  const s = S.createMemoryStore({ [KEY]: live, [M.META_BACKUP_KEY]: V1 });
  assert.equal(M.metaBackupOffer(s).status, 'future', 'not offered');
  assert.equal(M.recoverMetaBackup(s), 'future');
  assert.equal(s.getItem(KEY), live);
  assert.equal(s.getItem(M.META_BACKUP_KEY), V1);
});

test('MetaRecover::test_corrupt_backup_is_refused_and_changes_nothing', () => {
  const live = JSON.stringify({ v: 2, shards: 3 });
  const s = S.createMemoryStore({ [KEY]: live, [M.META_BACKUP_KEY]: '{not json' });
  assert.equal(M.recoverMetaBackup(s), 'corrupt');
  assert.equal(s.getItem(KEY), live);
  assert.equal(s.getItem(M.META_BACKUP_KEY), '{not json');
});

test('MetaRecover::test_no_backup_returns_none', () => {
  const s = S.createMemoryStore({ [KEY]: V1 });
  assert.equal(M.recoverMetaBackup(s), 'none');
  assert.equal(s.getItem(KEY), V1);
});

test('MetaRecover::test_recovery_swaps_replaced_profile_into_backup_slot', () => {
  const s = v1Overwritten();
  const replaced = s.getItem(KEY);
  assert.equal(M.recoverMetaBackup(s), 'adopted');
  assert.equal(s.getItem(M.META_BACKUP_KEY), replaced, 'replaced doc kept, readable');
  assert.equal(s.getItem(KEY), V1);
  // One more click undoes it.
  assert.equal(M.recoverMetaBackup(s), 'adopted');
  assert.equal(M.loadMeta(s).shards, 1);
});

test('MetaRecover::test_legacy_key_backup_is_found_and_migrated_away', () => {
  const s = S.createMemoryStore({ [KEY]: JSON.stringify({ v: 2, shards: 3 }), [M.LEGACY_META_BACKUP_KEY]: V1 });
  assert.deepEqual(M.inspectMetaBackup(s), { status: 'ok' });
  assert.equal(M.recoverMetaBackup(s), 'adopted');
  assert.equal(M.loadMeta(s).shards, JSON.parse(V1).shards);
  assert.equal(s.getItem(M.LEGACY_META_BACKUP_KEY), null, 'legacy slot retired');
  assert.equal(JSON.parse(s.getItem(M.META_BACKUP_KEY)).shards, 3);
});

test('MetaRecover::test_legacy_backup_blocks_a_second_backup_write', () => {
  const s = S.createMemoryStore({ [KEY]: V1, [M.LEGACY_META_BACKUP_KEY]: 'EARLIER' });
  M.saveMeta(M.loadMeta(s), s);
  assert.equal(s.getItem(M.META_BACKUP_KEY), null);
  assert.equal(s.getItem(M.LEGACY_META_BACKUP_KEY), 'EARLIER');
});

test('MetaRecover::test_backup_is_dated_and_failed_timestamp_never_blocks_save', () => {
  const s = S.createMemoryStore({ [KEY]: V1 });
  M.saveMeta(M.loadMeta(s), s);
  assert.ok(!Number.isNaN(Date.parse(s.getItem(M.META_BACKUP_AT_KEY))));
  assert.doesNotMatch(M.metaBackupOffer(s).when, /version/);
  const inner = S.createMemoryStore({ [KEY]: V1 });
  const bad = {
    getItem: (k) => inner.getItem(k),
    setItem: (k, v) => { if (k === M.META_BACKUP_AT_KEY) throw new Error('quota'); inner.setItem(k, v); },
    removeItem: (k) => inner.removeItem(k),
  };
  M.saveMeta(M.loadMeta(bad), bad);
  assert.equal(inner.getItem(M.META_BACKUP_KEY), V1);
  assert.equal(JSON.parse(inner.getItem(KEY)).v, 2);
  assert.match(M.metaBackupOffer(bad).when, /version/, 'undated backup names its version');
});

test('MetaRecover::test_storage_failure_returns_status_and_keeps_both_docs', () => {
  const s = v1Overwritten();
  const live = s.getItem(KEY);
  const backup = s.getItem(M.META_BACKUP_KEY);
  const bad = {
    getItem: (k) => s.getItem(k),
    setItem: (k, v) => { if (k === KEY) throw new Error('quota'); s.setItem(k, v); },
    removeItem: (k) => s.removeItem(k),
  };
  assert.equal(M.recoverMetaBackup(bad), 'none');
  assert.equal(s.getItem(KEY), live);
  assert.equal(s.getItem(M.META_BACKUP_KEY), backup);
});
