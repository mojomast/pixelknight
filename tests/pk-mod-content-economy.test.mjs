// Approved test (coordinator, modularity slice S4D). Run:
//   node --experimental-strip-types --test tests/pk-mod-content-economy.test.mjs
// Shop stock, side quests and set pieces move to src/content/ as plain data; the old module re-exports the very same objects.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { plainDataProblems } from './harness/plain.mjs';

const B = await import('../scripts/check-boundaries.mjs');
const CASES = [["shop.ts", "shop.ts", ["STOCK", "MERCHANT"]], ["sidequests.ts", "sidequests.ts", ["SIDE_QUESTS"]], ["setpieces.ts", "setpieces.ts", ["SET_PIECES"]]];

test('ContentMove::test_tables_live_in_content_and_old_modules_reexport', async () => {
  for (const [file, oldMod, names] of CASES) {
    const C = await import('../src/content/' + file);
    const O = await import('../src/' + oldMod);
    for (const n of names) {
      assert.ok(C[n] !== undefined, 'content/' + file + ' exports ' + n);
      assert.equal(O[n], C[n], oldMod + ' re-exports the same ' + n);
      assert.deepEqual(JSON.parse(JSON.stringify(C[n])), C[n], n + ' is JSON-safe data');
    }
  }
});

// Behaviour (O2: checked on the loaded modules, not their source text): every export of each
// content file is plain data all the way down (no functions, classes, Maps or other
// instances), the old module's export is that very content object rather than its own
// definition, and the layer checker confirms content files import only other content files.
test('ContentMove::test_content_files_are_data_only', async () => {
  for (const [file, oldMod, names] of CASES) {
    const C = await import('../src/content/' + file);
    for (const [k, v] of Object.entries(C)) assert.deepEqual(plainDataProblems(v, file + ':' + k), [], file + ' holds data, not code');
    assert.equal(B.layerOf('content/' + file), 'content');
    const O = await import('../src/' + oldMod);
    for (const n of names) assert.equal(O[n], C[n], oldMod + ' no longer defines its own ' + n);
  }
  assert.deepEqual(B.ALLOWED.content, ['content'], 'content may only import content');
  assert.deepEqual(B.scan(new URL('..', import.meta.url).pathname).violations, []);
});

test('ContentMove::test_snapshot_unchanged', async () => {
  const SNAP = {"STOCK":1441,"MERCHANT":420,"SIDE_QUESTS":4705,"SET_PIECES":2755};
  for (const [file, , names] of CASES) {
    const C = await import('../src/content/' + file);
    for (const n of names) if (SNAP[n] !== undefined) assert.equal(JSON.stringify(C[n]).length, SNAP[n], n + ' content is byte-for-byte the same size');
  }
});
