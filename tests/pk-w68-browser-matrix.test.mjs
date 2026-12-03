// Approved tests (card #68, Board Runner): the browser-readiness results template. Docs only; nothing is filled in.
//   node --experimental-strip-types --test tests/pk-w68-browser-matrix.test.mjs
// Kyle decided on 2026-12-02 18:50 ET (t37s303) which platforms to cover: Chrome on Windows, Safari on Mac, Chrome on
// Android, Safari on iPhone, and Kyle has the physical gamepad. The hardware pass is human work; this is the sheet.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const DOC = 'docs/pixel-knight/BROWSER-MATRIX.md';
const read = (rel) => fs.readFileSync(new URL('../' + rel, import.meta.url), 'utf8');
const doc = read(DOC);
const types = read('src/core/types.ts');
const tiers = /export type QualityTier = ([^;]+);/.exec(types)[1].match(/'([a-z]+)'/g).map((s) => s.replaceAll("'", ''));
const PLATFORMS = ['Chrome on Windows', 'Safari on Mac', 'Chrome on Android', 'Safari on iPhone'];
const PATHS = ['WebGPU', 'WebGL2'];
const rows = (text) => text.split('\n').filter((l) => l.trim().startsWith('|') && !/^\|\s*-/.test(l.trim()));
const headings = [...doc.matchAll(/^##\s+(.+)$/gm)].map((m) => m[1].trim());

test('BrowserMatrix::the sheet has the sections the card asks for', () => {
  for (const name of ['Platforms', 'Render paths and quality tiers', 'Input', 'Save and continue', 'Failures', 'How to fill this in']) {
    assert.ok(headings.includes(name), 'missing ## ' + name + ' (found: ' + headings.join(' | ') + ')');
  }
});

test('BrowserMatrix::the four decided platforms are listed, and nothing else is promised', () => {
  for (const p of PLATFORMS) assert.ok(doc.includes(p), p);
  assert.doesNotMatch(doc, /Firefox|Edge|Linux|iPad|Steam Deck/, 'a platform nobody asked for');
});

test('BrowserMatrix::there is one result row per platform and render path, with a column per quality tier', () => {
  assert.deepEqual(tiers, ['low', 'medium', 'high', 'ultra'], 'the sheet is written against the four tiers in src/core/types.ts');
  const section = doc.split(/^## /m).find((s) => s.startsWith('Render paths and quality tiers'));
  const table = rows(section);
  const header = table[0];
  for (const t of tiers) assert.match(header, new RegExp('\\b' + t + '\\b', 'i'), 'tier column: ' + t);
  for (const p of PLATFORMS) {
    for (const path of PATHS) {
      assert.ok(table.some((r) => r.includes(p) && r.includes(path)), 'a row for ' + p + ' + ' + path);
    }
  }
  const body = table.slice(1);
  assert.equal(body.length, PLATFORMS.length * PATHS.length, 'exactly 8 rows');
});

test('BrowserMatrix::the WebGL2 path is reached with the flag the game really reads', () => {
  assert.match(read('src/game.ts'), /params\.get\('gl'\) === '1'/, 'the game still reads ?gl=1');
  assert.match(doc, /\?gl=1/);
});

test('BrowserMatrix::every result cell has a result, one-line evidence and a severity', () => {
  assert.match(doc, /pass.{0,12}fail.{0,12}blocked/is, 'the three results');
  assert.match(doc, /one-line evidence/i);
  for (const sev of ['blocker', 'major', 'minor']) assert.match(doc, new RegExp('\\b' + sev + '\\b', 'i'), 'severity: ' + sev);
  assert.match(doc, /every failure (gets|becomes) (its own )?card/i);
  assert.match(doc, /60 fps/i);
  for (const col of ['Device', 'Browser', 'GPU', 'Build SHA']) assert.match(doc, new RegExp(col), 'record: ' + col);
});

test('BrowserMatrix::input rows cover keyboard, touch and a real pad, and the pad test is not injectPad', () => {
  const section = doc.split(/^## /m).find((s) => s.startsWith('Input'));
  assert.match(section, /keyboard/i);
  assert.match(section, /touch/i);
  assert.match(section, /physical (gamepad|pad)/i);
  assert.match(section, /not `?injectPad`?/i);
  for (const step of ['bind', 'deadzone', 'rumble', 'menu navigation', 'results screen']) assert.match(section, new RegExp(step, 'i'), 'pad step: ' + step);
  assert.match(section, /#62/, 'the controller fixes belong to card #62');
});

test('BrowserMatrix::save and continue is checked across a full browser restart, with the overwrite prompt', () => {
  const section = doc.split(/^## /m).find((s) => s.startsWith('Save and continue'));
  assert.match(section, /quit the browser (entirely|completely)/i);
  assert.match(section, /reopen/i);
  assert.match(section, /continue/i);
  assert.match(section, /overwrite/i);
  for (const p of PLATFORMS) assert.ok(section.includes(p), 'save row for ' + p);
});

test('BrowserMatrix::this card makes no code claims and the sheet ships blank', () => {
  assert.match(doc, /findings only/i);
  assert.match(doc, /not filled in|blank/i);
  const body = rows(doc).join('\n');
  assert.doesNotMatch(body, /\|\s*(pass|fail)\s*\|/i, 'no result is pre-filled');
  assert.doesNotMatch(doc, /\.ts\.net|tailnet|tailscale|\b100\.\d+\.\d+\.\d+\b|https?:\/\//i);
  assert.doesNotMatch(doc, /\/workspace\/|\/home\/|C:\\/);
});
