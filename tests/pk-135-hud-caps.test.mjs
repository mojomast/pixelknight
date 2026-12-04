// Card #135 slice 2: the chosen tiers, cap fractions and touch-target floor.
// Run: node --experimental-strip-types --test tests/pk-135-hud-caps.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

import {
  TIER_PHONE_MAX_W,
  TIER_TABLET_MAX_W,
  TEXT_PANEL_MAX_VH,
  SHOP_MAX_VH_PHONE,
  MIN_TOUCH_PX,
} from '../src/content/hudlayout.ts';

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '..');
const Hud = await import('../scripts/hud-coverage-report.mjs');

test('HudCaps::test_constants', () => {
  assert.equal(TIER_PHONE_MAX_W, 599);
  assert.equal(TIER_TABLET_MAX_W, 1023);
  assert.equal(TEXT_PANEL_MAX_VH, 35);
  assert.equal(SHOP_MAX_VH_PHONE, 80);
  assert.equal(MIN_TOUCH_PX, 44);
});

test('HudCaps::test_text_panels_capped', () => {
  const cells = Hud.buildReportAfter();
  assert.equal(cells.length, 16, '4 sizes x 4 states');
  for (const size of Hud.SIZES) {
    for (const state of Hud.STATES) {
      const cell = cells.find((item) => item.viewport === size.id && item.state === state);
      assert.ok(cell, `${size.id} ${state} is reported`);
      for (const panel of cell.elements.filter((el) => el.id === 'dialogue' || el.id === 'coach')) {
        const cap = (TEXT_PANEL_MAX_VH / 100) * cell.h;
        assert.ok(
          panel.h <= cap + 0.01,
          `${size.id} ${state} ${panel.id} is ${panel.h}px, over the ${TEXT_PANEL_MAX_VH}% cap of ${cap}px`,
        );
      }
      if (cell.w <= TIER_PHONE_MAX_W) {
        const shop = cell.elements.find((el) => el.id === 'shop');
        if (shop) {
          const cap = (SHOP_MAX_VH_PHONE / 100) * cell.h;
          assert.ok(
            shop.h <= cap + 0.01,
            `${size.id} ${state} shop is ${shop.h}px, over the phone cap of ${cap}px`,
          );
        }
      }
    }
  }
});

test('HudCaps::test_no_hud_overlaps', () => {
  for (const cell of Hud.buildReportAfter()) {
    assert.deepEqual(
      cell.overlaps,
      [],
      `${cell.viewport} ${cell.state} has overlapping HUD rectangles: ${cell.overlaps.map((p) => `${p.a}x${p.b}`).join(', ')}`,
    );
  }
});

test('HudCaps::test_touch_targets', () => {
  for (const cell of Hud.buildReportAfter()) {
    if (cell.w > TIER_PHONE_MAX_W) continue;
    const targets = cell.elements.filter((el) => el.id.startsWith('btn-') || el.id.startsWith('touch-'));
    if (cell.state !== 'dialogue' && cell.state !== 'shop') {
      assert.ok(targets.length > 0, `${cell.viewport} ${cell.state} models touch targets`);
    }
    for (const target of targets) {
      assert.ok(
        target.w >= MIN_TOUCH_PX && target.h >= MIN_TOUCH_PX,
        `${cell.viewport} ${cell.state} ${target.id} is ${target.w}x${target.h}, under ${MIN_TOUCH_PX}px`,
      );
    }
  }
});

test('HudCaps::test_source_uses_caps', () => {
  const dialogue = readFileSync(resolve(root, 'src/dialogue.ts'), 'utf8');
  assert.match(dialogue, new RegExp(`max-height:\\s*${TEXT_PANEL_MAX_VH}vh`), 'dialogue max-height uses TEXT_PANEL_MAX_VH');
  assert.match(dialogue, /overflow-y:\s*auto/, 'dialogue scrolls instead of growing');

  const html = readFileSync(resolve(root, 'index.html'), 'utf8');
  assert.match(html, new RegExp(`max-width:\\s*${TIER_PHONE_MAX_W}px`), 'index.html uses TIER_PHONE_MAX_W');
  assert.match(html, new RegExp(`max-width:\\s*${TIER_TABLET_MAX_W}px`), 'index.html uses TIER_TABLET_MAX_W');
  assert.match(html, new RegExp(`max-height:\\s*${SHOP_MAX_VH_PHONE}vh`), 'shop dialog uses SHOP_MAX_VH_PHONE');
  assert.match(html, new RegExp(`min-width:\\s*${MIN_TOUCH_PX}px`), 'phone HUD buttons use MIN_TOUCH_PX');
  assert.match(html, new RegExp(`#coach,\\s*#recap-body\\s*{\\s*max-height:\\s*${TEXT_PANEL_MAX_VH}vh`), 'coach/results use the text-panel cap');
});
