// Card #155 LETTERBOX slice 1: the pure viewport -> gameplay rect + bands function.
// Kyle, 2026-12-06: cinema mode is a true letterbox (black bars TOP and BOTTOM, picture at full screen width,
// wide film aspect), not side pillars.
// Run: node --experimental-strip-types --test tests/pk-155-letterbox.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

import { CINEMA_ASPECT, CINEMA_MIN_BAND_PX, cinemaLayout, pointerToGameplay } from '../src/content/letterbox.ts';

const here = dirname(fileURLToPath(import.meta.url));

const nearFilm = (r) => Math.abs(r.w / r.h - CINEMA_ASPECT) < 0.01;
const inside = (L, v) => L.rect.x >= 0 && L.rect.y >= 0 && L.rect.x + L.rect.w <= v.w && L.rect.y + L.rect.h <= v.h;
const centred = (L, v) =>
  Math.abs(L.topBand - L.bottomBand) <= 1 && Math.abs(L.rect.x - (v.w - L.rect.x - L.rect.w)) <= 1;

test('Letterbox::test_constants', () => {
  assert.equal(CINEMA_ASPECT, 2.39);
  // Card #158 (Kyle 2026-12-06): bands thinner than the HUD fall back to today's overlay; 24 -> 92 px, the measured
  // band height the HUD needs (tests/pk-158-cinema-min-band.test.mjs).
  assert.equal(CINEMA_MIN_BAND_PX, 92);
});

test('Letterbox::test_16x9_is_full_width_with_bars_top_and_bottom', () => {
  for (const v of [{ w: 1920, h: 1080 }, { w: 1280, h: 720 }, { w: 1366, h: 768 }]) {
    const L = cinemaLayout(v);
    assert.equal(L.mode, 'bands');
    assert.equal(L.rect.w, v.w, 'picture uses the full screen width');
    assert.equal(L.rect.x, 0);
    assert.equal(L.sideBar, 0, 'no bars on the left or right');
    assert.ok(L.topBand >= CINEMA_MIN_BAND_PX && L.bottomBand >= CINEMA_MIN_BAND_PX);
    assert.ok(nearFilm(L.rect), JSON.stringify(L.rect));
    assert.equal(L.topBand + L.rect.h + L.bottomBand, v.h);
  }
  assert.deepEqual(cinemaLayout({ w: 1920, h: 1080 }).rect, { x: 0, y: 138, w: 1920, h: 803 });
});

test('Letterbox::test_21x9_is_nearly_the_film_aspect_bars_too_thin_for_hud', () => {
  const L = cinemaLayout({ w: 2560, h: 1080 });
  assert.equal(L.rect.w, 2560);
  assert.equal(L.sideBar, 0);
  assert.equal(L.mode, 'overlay');
  assert.ok(L.topBand < CINEMA_MIN_BAND_PX);
});

test('Letterbox::test_wider_than_film_keeps_the_framing_with_side_pillars', () => {
  const a = cinemaLayout({ w: 3840, h: 1080 });
  const b = cinemaLayout({ w: 5120, h: 1440 });
  assert.equal(a.rect.h, 1080);
  assert.equal(a.topBand + a.bottomBand, 0);
  assert.ok(nearFilm(a.rect) && nearFilm(b.rect));
  assert.equal(a.mode, 'overlay');
  assert.ok(a.sideBar > 0 && b.sideBar > 0);
  // Same picture shape as every other screen: the framing is fixed by CINEMA_ASPECT, not by the display.
  assert.ok(Math.abs(a.rect.w / a.rect.h - cinemaLayout({ w: 1920, h: 1080 }).rect.w / cinemaLayout({ w: 1920, h: 1080 }).rect.h) < 0.01);
});

test('Letterbox::test_4x3_gets_deep_bars_top_and_bottom', () => {
  const L = cinemaLayout({ w: 1024, h: 768 });
  assert.equal(L.mode, 'bands');
  assert.deepEqual(L.rect, { x: 0, y: 170, w: 1024, h: 428 });
  assert.equal(L.sideBar, 0);
  assert.ok(nearFilm(L.rect));
});

test('Letterbox::test_phone_landscape_letterboxes_but_overlays_the_hud', () => {
  const L = cinemaLayout({ w: 844, h: 390 });
  assert.equal(L.rect.w, 844);
  assert.equal(L.sideBar, 0);
  assert.equal(L.mode, 'overlay'); // 18 px bars cannot hold the HUD
  assert.ok(L.topBand > 0);
});

test('Letterbox::test_portrait_phone_is_not_a_postage_stamp', () => {
  const v = { w: 360, h: 640 };
  const L = cinemaLayout(v);
  assert.equal(L.mode, 'portrait');
  assert.deepEqual(L.rect, { x: 0, y: 0, w: 360, h: 640 });
  assert.equal(L.topBand + L.bottomBand + L.sideBar, 0);
});

test('Letterbox::test_degenerate_viewports_do_not_throw', () => {
  for (const v of [{ w: 0, h: 0 }, { w: 100, h: 0 }, { w: 0, h: 100 }]) {
    const L = cinemaLayout(v);
    assert.equal(L.mode, 'portrait');
  }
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
    assert.ok(nearFilm(L.rect), `${w}x${h} ${JSON.stringify(L.rect)}`);
    assert.equal(L.topBand + L.rect.h + L.bottomBand, h);
    // The picture is only ever narrower than the screen when the screen is wider than the film aspect.
    if (w / h <= CINEMA_ASPECT) assert.equal(L.rect.w, w, `${w}x${h} should use the full width`);
  }
});

test('Letterbox::test_pointer_maps_into_rect_with_the_vertical_bar_offset', () => {
  const L = cinemaLayout({ w: 1920, h: 1080 }); // rect y 138..940
  assert.equal(pointerToGameplay(960, 0, L), null); // top bar
  assert.equal(pointerToGameplay(960, 137, L), null); // last row of the top bar
  assert.equal(pointerToGameplay(960, 941, L), null); // bottom bar
  assert.equal(pointerToGameplay(960, 1079, L), null);
  assert.deepEqual(pointerToGameplay(0, 138, L), { x: 0, y: 0 }); // first pixel of the picture
  assert.deepEqual(pointerToGameplay(960, 540, L), { x: 960, y: 540 - 138 }); // screen centre is the picture centre
  assert.deepEqual(pointerToGameplay(1919, 940, L), { x: 1919, y: 802 });
  // A wider-than-film screen still rejects the pillars.
  const W = cinemaLayout({ w: 3840, h: 1080 });
  assert.equal(pointerToGameplay(10, 500, W), null);
  const P = cinemaLayout({ w: 360, h: 640 });
  assert.deepEqual(pointerToGameplay(100, 600, P), { x: 100, y: 600 });
});

test('Letterbox::test_module_is_pure', () => {
  const src = readFileSync(resolve(here, '../src/content/letterbox.ts'), 'utf8');
  assert.doesNotMatch(src, /\b(window|document|localStorage|requestAnimationFrame)\b/);
});
