// Card #155 LETTERBOX slice 1: the pure viewport -> gameplay rect + bands function.
// Run: node --experimental-strip-types --test tests/pk-155-letterbox.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

import {
  CINEMA_ASPECT,
  CINEMA_BAND_FRAC,
  CINEMA_BAND_FULL_ASPECT,
  CINEMA_MIN_BAND_PX,
  cinemaLayout,
  pointerToGameplay,
} from '../src/content/letterbox.ts';

const here = dirname(fileURLToPath(import.meta.url));

const near169 = (r) => Math.abs(r.w / r.h - 16 / 9) < 0.01;
const inside = (L, v) => L.rect.x >= 0 && L.rect.y >= 0 && L.rect.x + L.rect.w <= v.w && L.rect.y + L.rect.h <= v.h;
const centred = (L, v) =>
  Math.abs(L.topBand - L.bottomBand) <= 1 && Math.abs(L.rect.x - (v.w - L.rect.x - L.rect.w)) <= 1;

test('Letterbox::test_constants', () => {
  assert.equal(CINEMA_ASPECT, 16 / 9);
  assert.equal(CINEMA_BAND_FRAC, 0.1);
  assert.equal(CINEMA_BAND_FULL_ASPECT, 21 / 9);
  assert.equal(CINEMA_MIN_BAND_PX, 24);
});

test('Letterbox::test_16x9_degrades_to_overlay', () => {
  for (const v of [{ w: 1920, h: 1080 }, { w: 1280, h: 720 }]) {
    const L = cinemaLayout(v);
    assert.equal(L.mode, 'overlay');
    assert.deepEqual(L.rect, { x: 0, y: 0, w: v.w, h: v.h });
    assert.equal(L.topBand, 0);
    assert.equal(L.bottomBand, 0);
  }
});

test('Letterbox::test_21x9_and_32x9_have_bands_and_same_framing', () => {
  const a = cinemaLayout({ w: 2560, h: 1080 });
  const b = cinemaLayout({ w: 3840, h: 1080 });
  for (const L of [a, b]) {
    assert.equal(L.mode, 'bands');
    assert.ok(near169(L.rect), JSON.stringify(L.rect));
    assert.ok(L.topBand >= CINEMA_MIN_BAND_PX && L.bottomBand >= CINEMA_MIN_BAND_PX);
    assert.ok(L.sideBar > 0);
  }
  assert.equal(a.rect.w, b.rect.w);
  assert.equal(a.rect.h, b.rect.h);
  assert.equal(a.topBand, b.topBand);
});

test('Letterbox::test_4x3_bands_from_height', () => {
  const L = cinemaLayout({ w: 1024, h: 768 });
  assert.equal(L.mode, 'bands');
  assert.equal(L.rect.w, 1024);
  assert.equal(L.sideBar, 0);
  assert.ok(near169(L.rect));
  assert.ok(L.topBand >= CINEMA_MIN_BAND_PX);
});

test('Letterbox::test_portrait_phone_is_not_a_postage_stamp', () => {
  const v = { w: 360, h: 640 };
  const L = cinemaLayout(v);
  assert.equal(L.mode, 'portrait');
  assert.deepEqual(L.rect, { x: 0, y: 0, w: 360, h: 640 });
  assert.equal(L.topBand + L.bottomBand + L.sideBar, 0);
});

test('Letterbox::test_rect_inside_and_centred_sweep', () => {
  const sizes = [
    [1920, 1080], [2560, 1080], [3440, 1440], [3840, 1080], [5120, 1440], [1024, 768], [1280, 800],
    [844, 390], [1366, 768], [1600, 1200], [800, 800], [2000, 1000],
  ];
  for (const [w, h] of sizes) {
    const v = { w, h };
    const L = cinemaLayout(v);
    assert.ok(inside(L, v), `${w}x${h} ${JSON.stringify(L)}`);
    assert.ok(centred(L, v), `${w}x${h} ${JSON.stringify(L)}`);
    if (L.mode !== 'portrait') assert.ok(near169(L.rect), `${w}x${h} ${JSON.stringify(L.rect)}`);
    assert.equal(L.topBand + L.rect.h + L.bottomBand, h);
  }
});

test('Letterbox::test_pointer_maps_into_rect_only', () => {
  const L = cinemaLayout({ w: 2560, h: 1080 });
  assert.equal(pointerToGameplay(10, 10, L), null); // top-left pillar/band
  assert.equal(pointerToGameplay(1280, L.topBand - 1, L), null); // top band
  assert.equal(pointerToGameplay(1280, L.rect.y + L.rect.h, L), null); // bottom band
  assert.deepEqual(pointerToGameplay(L.rect.x, L.rect.y, L), { x: 0, y: 0 });
  assert.deepEqual(pointerToGameplay(1280, 540, L), { x: 1280 - L.rect.x, y: 540 - L.rect.y });
  const P = cinemaLayout({ w: 360, h: 640 });
  assert.deepEqual(pointerToGameplay(100, 600, P), { x: 100, y: 600 });
});

test('Letterbox::test_module_is_pure', () => {
  const src = readFileSync(resolve(here, '../src/content/letterbox.ts'), 'utf8');
  assert.doesNotMatch(src, /\b(window|document|localStorage|requestAnimationFrame)\b/);
});
