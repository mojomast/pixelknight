// Approved tests (card #83 GEAR-A follow-up, Board Runner, Kyle 2026-12-03 4:03 PM ET): before the profile is
// written in the new (v2) format over an older or unreadable document, the old document is kept verbatim under
// a backup key. The backup is written once and never overwritten; if it cannot be written, the old save is left
// in place. loadMeta stays read-only.
//   node --experimental-strip-types --test tests/pk-g83-meta-backup.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const M = await import('../src/meta.ts');
const S = await import('../src/ports/storage.ts');
const KEY = 'pixel_knight_neon_meta_v1';
const BACKUP = 'pixel_knight_neon_meta_backup';
const LEGACY_BACKUP = 'pixel_knight_neon_meta_v1_backup';
const V1 = fs.readFileSync(new URL('./fixtures/meta-v1-pre-g83.json', import.meta.url), 'utf8');

test('MetaBackup::test_backup_key_constant', () => {
  assert.equal(M.META_BACKUP_KEY, BACKUP);
  assert.equal(M.LEGACY_META_BACKUP_KEY, LEGACY_BACKUP);
});

test('MetaBackup::test_v1_save_is_backed_up_verbatim_before_v2_write', () => {
  const s = S.createMemoryStore({ [KEY]: V1 });
  const m = M.loadMeta(s);
  assert.equal(s.getItem(BACKUP), null, 'loadMeta writes nothing');
  assert.equal(s.getItem(KEY), V1, 'loadMeta leaves the old save alone');
  M.saveMeta(m, s);
  assert.equal(s.getItem(BACKUP), V1, 'old v1 document kept byte-identical under the backup key');
  assert.equal(JSON.parse(s.getItem(KEY)).v, 2, 'new document is v2');
});

test('MetaBackup::test_backup_written_once_and_never_overwritten', () => {
  const s = S.createMemoryStore({ [KEY]: V1 });
  const m = M.loadMeta(s);
  M.saveMeta(m, s);
  m.shards += 5;
  M.saveMeta(m, s);
  assert.equal(s.getItem(BACKUP), V1, 'later saves leave the backup alone');
  const s2 = S.createMemoryStore({ [KEY]: V1, [BACKUP]: 'EARLIER' });
  M.saveMeta(M.loadMeta(s2), s2);
  assert.equal(s2.getItem(BACKUP), 'EARLIER', 'an existing backup is never overwritten');
});

test('MetaBackup::test_no_backup_for_current_version_or_empty_store', () => {
  const s = S.createMemoryStore();
  M.saveMeta(M.defaultMeta(), s);
  assert.equal(s.getItem(BACKUP), null, 'nothing to back up on a fresh profile');
  M.saveMeta(M.loadMeta(s), s);
  assert.equal(s.getItem(BACKUP), null, 'a v2 document is not backed up');
});

test('MetaBackup::test_newer_or_unreadable_document_is_backed_up', () => {
  const newer = JSON.stringify({ ...JSON.parse(V1), v: 99 });
  const s = S.createMemoryStore({ [KEY]: newer });
  M.saveMeta(M.loadMeta(s), s);
  assert.equal(s.getItem(BACKUP), newer, 'a newer-than-known profile is kept before being replaced');
  const junk = S.createMemoryStore({ [KEY]: '{not json' });
  M.saveMeta(M.loadMeta(junk), junk);
  assert.equal(junk.getItem(BACKUP), '{not json', 'an unparseable profile is kept before being replaced');
});

test('MetaBackup::test_failed_backup_leaves_old_save_in_place', () => {
  const inner = S.createMemoryStore({ [KEY]: V1 });
  const s = {
    getItem: (k) => inner.getItem(k),
    setItem: (k, v) => { if (k === BACKUP) throw new Error('quota'); inner.setItem(k, v); },
    removeItem: (k) => inner.removeItem(k),
  };
  assert.doesNotThrow(() => M.saveMeta(M.loadMeta(s), s));
  assert.equal(inner.getItem(KEY), V1, 'old save not overwritten when its backup could not be written');
});
