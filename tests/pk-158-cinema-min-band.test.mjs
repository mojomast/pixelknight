// Card #158 (approved tests, Board Runner): cinema bands thinner than the HUD fall back to today's overlay.
// Kyle (2026-12-06 13:11 ET): "#158: fall back to today's overlay when bands are too thin; take it".
// Measured in headless Chrome on main bce09b9 (bee M158m2 att_f31ccb021d10f5d3), cinema on: at 740x360 the 25 px
// bands clip every band element (top-left needs 92-98 px, the weapon box 87 px); at 1280x720 (92 px bands) the
// band HUD fits. So a band thinner than 92 px cannot hold the HUD and the layout keeps today's overlay.
// Run: node --experimental-strip-types --test tests/pk-158-cinema-min-band.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { CINEMA_MIN_BAND_PX, cinemaBodyClass, cinemaLayout } from '../src/content/letterbox.ts';

const minBand = (L) => Math.min(L.topBand, L.bottomBand);

test('CinemaMinBand::test_min_band_is_the_measured_hud_height', () => {
  assert.equal(CINEMA_MIN_BAND_PX, 92);
});

test('CinemaMinBand::test_844x390_landscape_phone_is_todays_overlay', () => {
  const L = cinemaLayout({ w: 844, h: 390 });
  assert.equal(L.mode, 'overlay');
  assert.equal(cinemaBodyClass(true, L), 'cinema-overlay');
  // The picture itself is unchanged: full width, 2.39:1, centred.
  assert.deepEqual(L.rect, { x: 0, y: 18, w: 844, h: 353 });
});

test('CinemaMinBand::test_thin_bands_on_other_landscape_phones_fall_back', () => {
  // 740x360 had 25 px bands: bands mode before this card, every band element clipped.
  for (const v of [{ w: 740, h: 360 }, { w: 800, h: 400 }, { w: 932, h: 430 }, { w: 667, h: 375 }, { w: 1100, h: 600 }]) {
    const L = cinemaLayout(v);
    assert.ok(minBand(L) < CINEMA_MIN_BAND_PX, `${v.w}x${v.h} bands ${L.topBand}/${L.bottomBand}`);
    assert.equal(L.mode, 'overlay', `${v.w}x${v.h}`);
  }
});

test('CinemaMinBand::test_4x3_and_16x9_keep_bands', () => {
  for (const v of [{ w: 1024, h: 768 }, { w: 1600, h: 1200 }, { w: 1920, h: 1080 }, { w: 1280, h: 720 }, { w: 1366, h: 768 }, { w: 1280, h: 800 }]) {
    const L = cinemaLayout(v);
    assert.equal(L.mode, 'bands', `${v.w}x${v.h}`);
    assert.equal(cinemaBodyClass(true, L), 'cinema-bands');
  }
  assert.deepEqual(cinemaLayout({ w: 1920, h: 1080 }).rect, { x: 0, y: 138, w: 1920, h: 803 });
  assert.deepEqual(cinemaLayout({ w: 1024, h: 768 }).rect, { x: 0, y: 170, w: 1024, h: 428 });
});

test('CinemaMinBand::test_21x9_and_32x9_unchanged', () => {
  const a = cinemaLayout({ w: 2560, h: 1080 });
  assert.equal(a.mode, 'overlay');
  assert.equal(a.rect.w, 2560);
  assert.equal(a.sideBar, 0);
  const b = cinemaLayout({ w: 3840, h: 1080 });
  assert.equal(b.mode, 'overlay');
  assert.equal(b.rect.h, 1080);
  assert.ok(b.sideBar > 0);
});

test('CinemaMinBand::test_bands_mode_always_has_room_for_the_hud_sweep', () => {
  for (let w = 320; w <= 3840; w += 37) {
    for (let h = 240; h <= 2160; h += 29) {
      const L = cinemaLayout({ w, h });
      if (L.mode === 'bands') assert.ok(minBand(L) >= CINEMA_MIN_BAND_PX, `${w}x${h} ${L.topBand}/${L.bottomBand}`);
      if (L.mode === 'overlay') assert.ok(minBand(L) < CINEMA_MIN_BAND_PX, `${w}x${h} overlay with ${L.topBand}/${L.bottomBand}`);
    }
  }
});
