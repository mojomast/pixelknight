// Approved tests (card #66, Board Runner): the first-player playtest protocol and the per-player notes template.
//   node --experimental-strip-types --test tests/pk-t66-playtest.test.mjs
// Docs only. The owners (Kyle) decided on 2026-12-02 18:50 ET that the players are friends he picks, this weekend.
// The route is the one the owners decided on 2026-12-02 18:42 ET (card #74): Courtyard, Cloister, Courtyard, Ash Crypt,
// with the Lantern Sanctuary required, and 10-15 minutes as the target for a first-time player.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const read = (rel) => fs.readFileSync(new URL('../' + rel, import.meta.url), 'utf8');
const PROTOCOL = 'docs/pixel-knight/PLAYTEST.md';
const TEMPLATE = 'docs/pixel-knight/playtest/PLAYER-NOTES-TEMPLATE.md';
const { AREAS } = await import('../src/region.ts');
const { RUN_KEY } = await import('../src/runsave.ts');
const area = (id) => AREAS.find((a) => a.id === id);
const headings = (text) => [...text.matchAll(/^##\s+(.+)$/gm)].map((m) => m[1].trim());

test('Playtest::the protocol has the sections a facilitator needs, in order', () => {
  const h = headings(read(PROTOCOL));
  const want = ['Before the session', 'Fresh save', 'The route', 'Rules for the facilitator', 'The four questions', 'Stuck log', 'Integration check', 'After the session'];
  let at = -1;
  for (const name of want) {
    const i = h.findIndex((x, idx) => idx > at && x === name);
    assert.ok(i > at, 'missing or out of order: ## ' + name + ' (found: ' + h.join(' | ') + ')');
    at = i;
  }
});

test('Playtest::the route is the decided route and every room and link exists in the area table', () => {
  const doc = read(PROTOCOL);
  for (const id of ['courtyard', 'cloister', 'crypt', 'sanctuary']) {
    assert.ok(area(id), id + ' is an area');
    assert.ok(doc.includes(area(id).title), 'the route names ' + area(id).title);
  }
  const link = (from, to) => area(from).links.find((l) => l.to === to);
  assert.equal(link('courtyard', 'cloister')?.gate, 'open');
  assert.equal(link('cloister', 'courtyard')?.gate, 'open');
  assert.equal(link('courtyard', 'crypt')?.gate, 'phase');
  assert.equal(link('courtyard', 'sanctuary')?.gate, 'open');
  assert.equal(area('cloister').grant, 'phase');
  assert.equal(area('crypt').grant, 'climb');
  assert.match(doc, /Sunlit Courtyard.*Flooded Cloister.*Sunlit Courtyard.*Ash Crypt/s, 'the order is courtyard, cloister, courtyard, crypt');
  assert.match(doc, /Lantern Sanctuary[^.\n]*required/i, 'the Sanctuary is required');
  assert.match(doc, /10.{1,3}15 minutes/, 'the 10-15 minute target');
  assert.match(doc, /first-time/i);
});

test('Playtest::fresh saves use the real save keys, and normal controls means no debug verbs', () => {
  const doc = read(PROTOCOL);
  const meta = /const META_KEY = '([^']+)'/.exec(fs.readFileSync(new URL('../src/meta.ts', import.meta.url), 'utf8'))?.[1];
  assert.ok(meta, 'src/meta.ts still has a META_KEY');
  assert.ok(doc.includes(RUN_KEY), 'names the adventure save key ' + RUN_KEY);
  assert.ok(doc.includes(meta), 'names the profile save key ' + meta);
  for (const flag of ['e2e', 'weight', 'gl']) assert.match(doc, new RegExp('\\?' + flag + '\\b'), 'forbids the ?' + flag + ' flag');
  assert.match(doc, /no teleport/i);
});

test('Playtest::the pinned build rule and the numbers the card asks for are written down', () => {
  const doc = read(PROTOCOL);
  assert.match(doc, /pinned/i);
  assert.match(doc, /commit SHA/i);
  assert.match(doc, /at least 3 first-time players/i);
  assert.match(doc, /fresh save/i);
  assert.match(doc, /friends/i);
  assert.match(doc, /no design changes during the session/i);
  assert.match(doc, /do not coach/i);
  assert.match(doc, /do not use a build newer than the pinned/i);
});

test('Playtest::the four questions and the five trivial-but-fatal checks are all there', () => {
  const doc = read(PROTOCOL);
  assert.match(doc, /where .*get stuck/i);
  assert.match(doc, /Phase Step when first needed/i);
  assert.match(doc, /meaningful gear choice/i);
  assert.match(doc, /total time/i);
  for (const check of ['die once', 'revive', 'quit', 'continue', 'finish']) assert.match(doc, new RegExp(check, 'i'), 'fatal check: ' + check);
});

test('Playtest::the document carries no private hosts, addresses, keys or absolute paths', () => {
  for (const rel of [PROTOCOL, TEMPLATE]) {
    const text = read(rel);
    assert.doesNotMatch(text, /\.ts\.net|tailscale|tailnet|\b100\.\d+\.\d+\.\d+\b|\b127\.0\.0\.1\b|localhost|https?:\/\//i, rel + ' names a host or URL');
    assert.doesNotMatch(text, /\/workspace\/|\/home\/|C:\\/, rel + ' has an absolute path');
    assert.doesNotMatch(text, /gho_|ghp_|sk-[A-Za-z0-9]{10}/, rel + ' has a token');
  }
});

test('PlayerNotes::the per-player template has a field for everything the card asks to record', () => {
  const t = read(TEMPLATE);
  const h = headings(t);
  for (const name of ['Session', 'Where the player got stuck', 'Q1 Where they got stuck', 'Q2 Phase Step when first needed', 'Q3 A meaningful gear choice', 'Q4 Total time', 'Integration check', 'Failures to turn into cards']) {
    assert.ok(h.includes(name), 'missing ## ' + name + ' (found: ' + h.join(' | ') + ')');
  }
  for (const field of ['Player', 'Date', 'Build SHA', 'Device', 'Browser', 'Fresh save confirmed', 'Facilitator']) assert.match(t, new RegExp(field), 'session field: ' + field);
  assert.match(t, /\| *Room *\| *What happened *\| *Minutes stuck *\| *Coached\? *\|/, 'the stuck log table');
  for (const check of ['Die once', 'Revive', 'Quit', 'Continue', 'Finish']) assert.match(t, new RegExp('\\| *' + check + ' *\\|'), 'row: ' + check);
  for (const room of ['Sunlit Courtyard', 'Flooded Cloister', 'Ash Crypt', 'Lantern Sanctuary']) assert.ok(t.includes(room), room + ' has a time field');
  assert.match(t, /Notes are raw/i, 'raw per-player notes, not a score');
  assert.doesNotMatch(t, /score out of|\/10\b/i, 'no summary score');
});

test('Playtest::the protocol points at the template, and the template points back at the protocol', () => {
  assert.ok(read(PROTOCOL).includes('./playtest/PLAYER-NOTES-TEMPLATE.md'));
  assert.ok(read(TEMPLATE).includes('../PLAYTEST.md'));
});
