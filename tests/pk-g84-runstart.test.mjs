// Card #84 GEAR-B, finding 1 of review 755: the run-start wiring is the line that makes
// "a run starts with exactly the carried relics" true, so it needs a test that reaches it.
// These boot the real createGame() (beginRun included); a source-only test of the pure rule
// stayed green when `src/game.ts` was mutated back to `: []`.
//   node --experimental-strip-types --test tests/pk-g84-runstart.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bootGame } from './harness/game.mjs';

const M = await import('../src/meta.ts');
const KEY = 'pixel_knight_neon_meta_v1';
const OWNED = ['cinder_edge', 'glacial_signet', 'storm_coil', 'thermal_shock', 'aegis_crest'];

/** A stored meta document with `chosen` as the saved loadout. */
function metaDoc(chosen) {
  const meta = M.defaultMeta();
  meta.ownedRelics = [...OWNED];
  M.setLoadout(meta, chosen);
  return JSON.stringify(meta);
}

test('RunStart::fresh_run_starts_with_exactly_the_saved_loadout', async () => {
  const h = await bootGame({ storage: { [KEY]: metaDoc(['thermal_shock', 'aegis_crest']) } });
  h.game.startRun('G84-RUNSTART');
  h.step(5);
  assert.deepEqual(h.pk.snap().relics, ['thermal_shock', 'aegis_crest'], 'hook applies the loadout, not []');
});

test('RunStart::empty_loadout_starts_with_no_relics', async () => {
  const h = await bootGame({ storage: { [KEY]: metaDoc([]) } });
  h.game.startRun('G84-EMPTY');
  h.step(5);
  assert.deepEqual(h.pk.snap().relics, [], 'empty loadout is a first-class start');
});

test('RunStart::loadout_cap_applies_at_run_start', async () => {
  const h = await bootGame({ storage: { [KEY]: metaDoc(OWNED) } });
  h.game.startRun('G84-CAP');
  h.step(5);
  assert.deepEqual(h.pk.snap().relics, OWNED.slice(0, 3), 'capped at 3, in owned order');
});
