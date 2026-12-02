// Approved test (coordinator, card #52 C1). Run:
//   node --experimental-strip-types --test tests/pk-c52-content-text.test.mjs
// The content export carries the player-facing words (lore, journal notes, barks, story scripts) next to the
// existing tables, additively, with a schema bump; the validator rejects blank text and text for unknown ids.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const C = await import('../src/core/contentcheck.ts');
const { LORE, JOURNAL } = await import('../src/codex.ts');
const { BARKS, SCRIPTS } = await import('../src/story.ts');
const { AREAS } = await import('../src/region.ts');
const { BESTIARY } = await import('../src/bestiary.ts');
const { RELICS } = await import('../src/relics.ts');
const { QUESTS } = await import('../src/quest.ts');
const clone = (x) => JSON.parse(JSON.stringify(x));
const esc = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const OLD_KEYS = ['schemaVersion', 'areas', 'quests', 'foes', 'stock', 'merchant', 'sideQuests', 'setPieces', 'speakers', 'relics', 'barkSpots', 'relicPlacements', 'relicShops'];
const TEXT_KEYS = ['lore', 'journal', 'barks', 'scripts'];

const blank = (s) => typeof s !== 'string' || s.trim().length === 0;

// Every id in areas/foes/relics/quests (and every lore page, bark speaker and script) has its words present.
function missingText(j) {
  const miss = [];
  for (const a of j.areas ?? []) for (const f of ['title', 'subtitle']) if (blank(a[f])) miss.push(`area ${a.id} ${f}`);
  for (const f of j.foes ?? []) {
    for (const k of ['name', 'counter']) if (blank(f[k])) miss.push(`foe ${f.kind} ${k}`);
    const notes = j.journal?.[f.kind]?.notes;
    if (!Array.isArray(notes) || notes.length !== 3 || notes.some(blank)) miss.push(`foe ${f.kind} journal`);
  }
  for (const r of j.relics ?? []) for (const k of ['name', 'desc']) if (blank(r[k])) miss.push(`relic ${r.id} ${k}`);
  for (const q of j.quests ?? []) for (const k of ['title', 'hint', 'voice']) if (blank(q[k])) miss.push(`quest ${q.id} ${k}`);
  const areaIds = new Set((j.areas ?? []).map((a) => a.id));
  if (!Array.isArray(j.lore) || j.lore.length === 0) miss.push('lore table');
  for (const p of j.lore ?? []) {
    if (blank(p.title) || blank(p.body)) miss.push(`lore ${p.id}`);
    if (!areaIds.has(p.area)) miss.push(`lore ${p.id} area`);
  }
  for (const s of j.barkSpots ?? []) {
    const lines = j.barks?.[s.speaker];
    if (!Array.isArray(lines) || lines.length === 0 || lines.some(blank)) miss.push(`barks ${s.speaker}`);
  }
  for (const name of ['intro', 'ending']) {
    const lines = j.scripts?.[name];
    if (!Array.isArray(lines) || lines.length === 0 || lines.some((l) => blank(l.text))) miss.push(`script ${name}`);
  }
  return miss;
}

function exported() {
  const dir = mkdtempSync(join(tmpdir(), 'pk-c52-'));
  try {
    const out = join(dir, 'content.json');
    execFileSync(process.execPath, ['--experimental-strip-types', '--no-warnings', new URL('../scripts/export-content.mjs', import.meta.url).pathname, out], { stdio: 'pipe', timeout: 60000 });
    return JSON.parse(readFileSync(out, 'utf8'));
  } finally { rmSync(dir, { recursive: true, force: true }); }
}

test('ContentText::test_text_keys_are_additive_with_schema_bump', () => {
  const b = C.buildContentBundle();
  assert.equal(C.CONTENT_SCHEMA_VERSION, 2, 'schemaVersion bumped for the new text keys');
  assert.equal(b.schemaVersion, 2);
  assert.deepEqual(Object.keys(b).sort(), [...OLD_KEYS, ...TEXT_KEYS].sort(), 'exactly the old keys plus lore, journal, barks, scripts');
  // Existing key shapes do not change: the old tables are still the source tables, untouched.
  assert.deepEqual(clone(b.areas), clone(AREAS));
  assert.deepEqual(clone(b.foes), clone(BESTIARY));
  assert.deepEqual(clone(b.relics), clone(RELICS));
  assert.deepEqual(clone(b.quests), clone(QUESTS));
  // The new keys are the in-game text tables verbatim (no copy rewritten, no strings moved).
  assert.deepEqual(clone(b.lore), clone(LORE));
  assert.deepEqual(clone(b.journal), clone(JOURNAL));
  assert.deepEqual(clone(b.barks), clone(BARKS));
  assert.deepEqual(clone(b.scripts), clone(SCRIPTS));
});

test('ContentText::test_export_round_trips_text_for_every_id', () => {
  const j = exported();
  assert.equal(j.schemaVersion, 2);
  assert.deepEqual(missingText(j), [], 'every exported id has its player-facing text');
  assert.ok(j.lore.length >= 16 && Object.keys(j.journal).length >= j.foes.length);
  // The checker is not vacuous: deleting any one text entry is caught.
  const cuts = [
    (x) => { delete x.journal[x.foes[0].kind]; },
    (x) => { x.lore = x.lore.slice(1).concat([{ ...x.lore[0], body: '' }]); },
    (x) => { delete x.barks[x.barkSpots[0].speaker]; },
    (x) => { delete x.scripts.intro; },
    (x) => { delete x.lore; },
    (x) => { delete x.relics[0].desc; },
  ];
  for (const cut of cuts) { const x = clone(j); cut(x); assert.ok(missingText(x).length > 0, 'deleted text entry must be reported: ' + cut); }
});

test('ContentText::test_validator_rejects_blank_text', () => {
  const base = clone(C.buildContentBundle());
  assert.deepEqual(C.validateContent(base), [], 'shipped content is valid');
  const a = base.areas[0].id, f = base.foes[0].kind, r = base.relics[0].id, q = base.quests[0].id;
  const s = base.stock[0].id, sq = base.sideQuests[0].id, sp = base.setPieces[0].id, l = base.lore[0].id;
  const bk = Object.keys(base.barks)[0];
  const cases = [
    [(b) => { b.areas[0].title = '   '; }, new RegExp(`area ${esc(a)}: empty title`)],
    [(b) => { b.areas[0].subtitle = ' \t '; }, new RegExp(`area ${esc(a)}: empty subtitle`)],
    [(b) => { b.foes[0].name = ''; }, new RegExp(`foe ${esc(f)}: empty name`)],
    [(b) => { b.foes[0].counter = '  '; }, new RegExp(`foe ${esc(f)}: empty counter`)],
    [(b) => { b.relics[0].name = ' '; }, new RegExp(`relic ${esc(r)}: empty name`)],
    [(b) => { b.relics[0].desc = '\n'; }, new RegExp(`relic ${esc(r)}: empty desc`)],
    [(b) => { b.quests[0].title = ''; }, new RegExp(`quest ${esc(q)}: empty title`)],
    [(b) => { b.quests[0].hint = '  '; }, new RegExp(`quest ${esc(q)}: empty hint`)],
    [(b) => { b.quests[0].voice = ' '; }, new RegExp(`quest ${esc(q)}: empty voice`)],
    [(b) => { b.stock[0].name = ' '; }, new RegExp(`stock ${esc(s)}: empty name`)],
    [(b) => { b.stock[0].desc = ''; }, new RegExp(`stock ${esc(s)}: empty desc`)],
    [(b) => { b.sideQuests[0].title = '  '; }, new RegExp(`side quest ${esc(sq)}: empty title`)],
    [(b) => { b.setPieces[0].title = ' '; }, new RegExp(`set piece ${esc(sp)}: empty title`)],
    [(b) => { b.setPieces[0].intro = ''; }, new RegExp(`set piece ${esc(sp)}: empty intro`)],
    [(b) => { b.setPieces[0].outro = '\t'; }, new RegExp(`set piece ${esc(sp)}: empty outro`)],
    [(b) => { b.lore[0].title = ' '; }, new RegExp(`lore ${esc(l)}: empty title`)],
    [(b) => { b.lore[0].body = '   '; }, new RegExp(`lore ${esc(l)}: empty body`)],
    [(b) => { b.journal[f].notes[1] = ' '; }, new RegExp(`journal ${esc(f)}: empty note`)],
    [(b) => { b.barks[bk][0] = ''; }, new RegExp(`bark ${esc(bk)}: empty line`)],
    [(b) => { b.scripts.intro[0].text = '  '; }, /script intro: empty line/],
    [(b) => { b.merchant.greet[0] = ' '; }, /merchant: empty greet/],
    [(b) => { b.merchant.thanks[0] = ''; }, /merchant: empty thanks/],
    [(b) => { b.merchant.name = ' '; }, /merchant: empty name/],
  ];
  for (const [mutate, want] of cases) {
    const b = clone(base); mutate(b);
    const issues = C.validateContent(b);
    assert.ok(issues.some((i) => want.test(i)), 'expected ' + want + ' in ' + JSON.stringify(issues));
  }
});

test('ContentText::test_validator_cross_checks_text_ids_both_ways', () => {
  const base = clone(C.buildContentBundle());
  const f = base.foes[0].kind, l = base.lore[0].id, spot = base.barkSpots[0].speaker;
  const cases = [
    [(b) => { delete b.journal[f]; }, new RegExp(`foe ${esc(f)}: no journal entry`)],
    [(b) => { b.journal.dragon = { notes: ['a', 'b', 'c'] }; }, /journal dragon: unknown foe/],
    [(b) => { b.journal[f].notes = b.journal[f].notes.slice(0, 2); }, new RegExp(`journal ${esc(f)}: needs 3 notes`)],
    [(b) => { b.lore[0].area = 'atlantis'; }, new RegExp(`lore ${esc(l)} area atlantis: unknown area`)],
    [(b) => { b.lore[1].id = b.lore[0].id; }, new RegExp(`duplicate lore ${esc(l)}`)],
    [(b) => { b.barks.ghost = ['Boo.']; }, /bark ghost: unknown speaker/],
    [(b) => { delete b.barks[spot]; }, new RegExp(`bark spot speaker ${esc(spot)}: no barks`)],
    [(b) => { b.barks[spot] = []; }, new RegExp(`bark spot speaker ${esc(spot)}: no barks`)],
    [(b) => { b.scripts.intro[0].speaker = 'nobody'; }, /script intro speaker nobody: unknown speaker/],
    [(b) => { b.scripts.ending = []; }, /script ending: no lines/],
  ];
  for (const [mutate, want] of cases) {
    const b = clone(base); mutate(b);
    const issues = C.validateContent(b);
    assert.ok(issues.some((i) => want.test(i)), 'expected ' + want + ' in ' + JSON.stringify(issues));
  }
});
