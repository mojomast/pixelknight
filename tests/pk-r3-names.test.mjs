// R3 (#30) vocabulary: "shard" means only the adventure currency. The hidden health and stamina pickups are
// renamed (owner answer 2026-12-02: rename them; the names below are PROPOSALS for the owner to confirm in the PR):
// Heartstone (health) and Windstone (stamina). Save field names (healthShards, staminaShards) are unchanged.
// Run: node --experimental-strip-types --test tests/pk-r3-names.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const REPO = join(import.meta.dirname, '..');
const read = (f) => readFileSync(join(REPO, f), 'utf8');

test('Names::player-facing text never calls the hidden pickups shards', () => {
  const sources = ['index.html', 'src/game.ts', 'src/pacing.ts'];
  for (const f of sources) {
    const text = read(f);
    assert.ok(!/health\s+shard/i.test(text), `${f} still says "health shard"`);
    assert.ok(!/stamina\s+shard/i.test(text), `${f} still says "stamina shard"`);
    assert.ok(!/heart\s+shard/i.test(text), `${f} still says "heart shard"`);
  }
});

test('Names::the new names appear where the old ones were', () => {
  const html = read('index.html');
  assert.match(html, /Heartstones? and Windstones?/, 'the how-to text names both pickups');
  const game = read('src/game.ts');
  assert.match(game, /'HEARTSTONE'/);
  assert.match(game, /'WINDSTONE'/);
  const pacing = read('src/pacing.ts');
  assert.match(pacing, /Heartstone secret/);
  assert.match(pacing, /Windstone secret/);
});

test('Names::the title how-to explains banked skill points', () => {
  const html = read('index.html');
  assert.ok(!/Shards you earn stay in the Sanctuary between adventures/.test(html), 'the old currency sentence is gone');
  assert.match(html, /Leftover shards are banked as skill points/);
});
