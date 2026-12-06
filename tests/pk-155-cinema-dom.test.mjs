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
  const sixteenNine = cinemaLayout({ w: 1920, h: 1080 });
  assert.equal(cinemaBodyClass(false, sixteenNine), null);
  assert.equal(cinemaBodyClass(true, sixteenNine), 'cinema-bands');
  assert.equal(cinemaBodyClass(true, cinemaLayout({ w: 2560, h: 1080 })), 'cinema-overlay'); // 4-5 px bars: too thin for the HUD
  assert.equal(cinemaBodyClass(true, cinemaLayout({ w: 360, h: 640 })), null);
});

test('CinemaDom::test_vars', () => {
  // 16:9 desktop: full width, letterbox bars top and bottom (no side bars).
  assert.deepEqual(cinemaVars(cinemaLayout({ w: 1920, h: 1080 })), {
    '--cine-x': '0px', '--cine-y': '138px', '--cine-w': '1920px', '--cine-h': '803px',
    '--cine-top': '138px', '--cine-bottom': '139px',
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

test('CinemaDom::test_css_pins_world_layers_to_the_rect_and_keeps_bars_black', () => {
  const html = read('index.html');
  // Letterbox: the bars are the black page behind the fixed canvas, not a drawn element.
  assert.match(html, /body\.cinema-bands, body\.cinema-overlay \{ background: #000; \}/);
  // World-projected layers (floaters, door labels, exit markers) are pinned to the gameplay rect, which clips them
  // (each layer is overflow:hidden), so nothing world-anchored is ever drawn inside a bar.
  for (const id of ['float-layer', 'door-layer', 'exit-marker-layer']) {
    assert.match(html, new RegExp(`body\\.cinema-bands #${id}`));
  }
  assert.match(html, /left: var\(--cine-x\) !important;[\s\S]{0,80}top: var\(--cine-y\) !important;/);
  assert.match(html, /width: var\(--cine-w\) !important;[\s\S]{0,80}height: var\(--cine-h\) !important;/);
});

test('CinemaDom::test_minimap_sits_inside_the_picture_not_across_a_bar', () => {
  const html = read('index.html');
  assert.match(html, /body\.cinema-bands \.minimap-mini\.minimap-br[^{]*\{ bottom: calc\(var\(--cine-bottom\) \+ 12px\); \}/);
  assert.match(html, /body\.cinema-bands \.minimap-mini\.minimap-tl[^{]*\{ top: calc\(var\(--cine-top\) \+ 12px\); \}/);
});

test('CinemaDom::test_pointer_offset_is_vertical_aware', () => {
  // Input.setPointer subtracts the canvas rect's left AND top, so the letterbox top bar offsets the aim correctly.
  const src = read('src/input.ts');
  assert.match(src, /this\.mx = clientX - \(r\?\.left \?\? 0\);/);
  assert.match(src, /this\.my = clientY - \(r\?\.top \?\? 0\);/);
  // And the first-person look (pointer lock) still reads movement, not the offset position.
  assert.match(src, /if \(this\.pointerLocked\(\)\) this\.lookDX \+= e\.movementX \?\? 0;/);
});
