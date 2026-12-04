// Card #86 GEAR-D: BUILD-SYSTEM.md records the owner decisions that live only in card comments:
// persistent gear (G2, Kyle 2026-12-02 18:42 ET, superseding the one-adventure answer) and the
// 10-minute farming target (Kyle 2026-12-02 18:50 ET). Docs only; no game behaviour changes.
//   node --experimental-strip-types --test tests/pk-d86-persistent-gear.test.mjs
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const read = (rel) => fs.readFileSync(new URL('../' + rel, import.meta.url), 'utf8');
const BUILD = 'docs/pixel-knight/BUILD-SYSTEM.md';
const SECTION_TITLE = '## 10. Persistent gear (G2) and the farming target';

/** The body of the "## 10." section, up to the next "## ". */
function section(md) {
  const start = md.indexOf('\n' + SECTION_TITLE);
  assert.ok(start >= 0, 'section present: ' + SECTION_TITLE);
  const rest = md.slice(start + SECTION_TITLE.length + 1);
  const end = rest.indexOf('\n## ');
  return end < 0 ? rest : rest.slice(0, end);
}

describe('PersistentGear', () => {
  it('test_relics_persist_on_profile', () => {
    const body = section(read(BUILD));
    assert.match(body, /relics persist on the profile/i, 'says relics persist on the profile');
    assert.match(body, /G2[,\s]+persistent gear/i, 'names the G2 decision');
    assert.match(body, /2026-12-02 18:42 ET/, 'attributes the decision to the 18:42 ET answer');
    assert.match(body, /Kyle/, 'names Kyle as the owner');
    assert.match(body, /supersedes[^.]*2026-12-02 06:44 ET[^.]*relics last one adventure/i, 'says it supersedes the one-adventure answer');
    assert.match(body, /skill points and the skills bought with them are banked on the profile/i, 'skill points and skills carry over');
    assert.match(body, /leftover shards[^.]*bank into skill points/i, 'leftover shards bank into skill points');
    assert.match(body, /owned relics now carry over/i, 'owned relics carry over');
  });

  it('test_no_one_adventure_relic_sentence', () => {
    const md = read(BUILD);
    const lines = md.split('\n');
    for (const line of lines) {
      const oneAdventure = /\b(?:relics?|gear)\b[^.\n]*\b(?:last|lasts|resets?|reset|expire|expires)\b[^.\n]*\b(?:one|a single|each|per)\b[^.\n]*adventure/i.test(line)
        || /per-adventure[^.\n]*relics?/i.test(line)
        || /relics?[^.\n]*per-adventure/i.test(line);
      if (oneAdventure) {
        assert.match(line, /supersed/i, 'a one-adventure relic statement is only present as superseded history: ' + line);
      }
      assert.doesNotMatch(line, /relics? (?:reset|expire)[^.\n]*each adventure/i, 'no line says relics reset each adventure: ' + line);
    }
  });

  it('test_ten_minute_target_attributed_and_unmeasured', () => {
    const body = section(read(BUILD));
    assert.match(body, /a meaningful upgrade about every 10 minutes/i, 'states the 10-minute farming target');
    assert.match(body, /2026-12-02 18:50 ET/, 'attributes the target to the 18:50 ET answer');
    assert.match(body, /Kyle/, 'names Kyle as the owner of the target');
    assert.match(body, /TARGET/, 'labels the 10-minute figure a TARGET');
    assert.match(body, /nothing is measured against it yet/i, 'says nothing is measured against the target yet');
    assert.match(body, /shards earned per foe or per route lap are unmeasured/i, 'says shards per lap are unmeasured');
    assert.doesNotMatch(body, /\d+(?:\.\d+)? shards? per (?:lap|minute)/i, 'does not claim a measured shard rate');
  });

  it('test_relic_split_and_prices', () => {
    const body = section(read(BUILD));
    assert.match(body, /13 relics/i, 'says there are 13 relics');
    assert.match(body, /7 hall pickups/i, 'says 7 hall pickups');
    assert.match(body, /2 shop stock/i, 'says 2 shop stock');
    assert.match(body, /4 arena rewards/i, 'says 4 arena rewards');
    assert.match(body, /90 shards? for `greed_crown`/i, 'prices greed_crown at 90');
    assert.match(body, /130 shards? for `thermal_shock`/i, 'prices thermal_shock at 130');
  });
});
