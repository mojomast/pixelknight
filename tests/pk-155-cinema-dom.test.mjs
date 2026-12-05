// Card #155 LETTERBOX slice 2b: what the DOM layer is told (body class + CSS vars), and that the wiring exists.
// Run: node --experimental-strip-types --test tests/pk-155-cinema-dom.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

import { cinemaLayout, cinemaBodyClass, cinemaVars } from '../src/content/letterbox.ts';

const here = dirname(fileURLToPath(import.meta.url));
const read = (p) => readFileSync(resolve(here, '..', p), 'utf8');

test('CinemaDom::test_body_class', () => {
  const wide = cinemaLayout({ w: 2560, h: 1080 });
  assert.equal(cinemaBodyClass(false, wide), null);
  assert.equal(cinemaBodyClass(true, wide), 'cinema-bands');
  assert.equal(cinemaBodyClass(true, cinemaLayout({ w: 1920, h: 1080 })), 'cinema-overlay');
  assert.equal(cinemaBodyClass(true, cinemaLayout({ w: 360, h: 640 })), null);
});

test('CinemaDom::test_vars', () => {
  const v = cinemaVars(cinemaLayout({ w: 2560, h: 1080 }));
  assert.deepEqual(v, {
    '--cine-x': '512px', '--cine-y': '108px', '--cine-w': '1536px', '--cine-h': '864px',
    '--cine-top': '108px', '--cine-bottom': '108px',
  });
});

test('CinemaDom::test_viewport_adapter_applies_cinema', () => {
  const src = read('src/adapters/dom/viewport.ts');
  assert.match(src, /cinemaLayout/);
  assert.match(src, /cinemaBodyClass/);
  assert.match(src, /cinemaVars/);
  assert.match(src, /export function setCinemaMode\(/);
});

test('CinemaDom::test_css_places_canvas_and_bands', () => {
  const html = read('index.html');
  assert.match(html, /body\.cinema-bands/);
  assert.match(html, /var\(--cine-w\)/);
  assert.match(html, /var\(--cine-top\)/);
  assert.match(html, /var\(--cine-bottom\)/);
});

test('CinemaDom::test_game_wires_setting', () => {
  const src = read('src/game.ts');
  assert.match(src, /setCinemaMode\(/);
});
