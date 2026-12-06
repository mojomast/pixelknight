// Card #160 (approved tests, Board Runner): world-projected labels (door-tag, exit-marker) never sit under the
// touch pad or the stick. Kyle (2026-12-06 13:11 ET): "clamp labels out of the touch pad and stick zones".
// The live HUD check reports a label vs stick/touch-pad overlap as a failure again (it used to skip every marker).
// Run: node --experimental-strip-types --test tests/pk-160-door-tag-clamp.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

import { LABEL_ZONE_GAP_PX, TOUCH_ZONE_IDS, clampCentreOutOfZones, hudOverlapCounts } from '../src/content/hudlayout.ts';

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '..');
const read = (p) => readFileSync(resolve(root, p), 'utf8');

// A 390x844 phone: stick bottom-left, touch pad bottom-right (sizes as index.html's phone rules).
const STICK = { x: 16, y: 690, w: 130, h: 130 };
const PAD = { x: 196, y: 660, w: 180, h: 160 };
const box = (c, w, h) => ({ x: c.x - w / 2, y: c.y - h / 2, w, h });
const hits = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

test('LabelClamp::test_constants', () => {
  assert.equal(LABEL_ZONE_GAP_PX, 6);
  assert.deepEqual([...TOUCH_ZONE_IDS], ['stick', 'touch-pad']);
});

test('LabelClamp::test_no_zones_or_clear_label_is_unchanged', () => {
  assert.deepEqual(clampCentreOutOfZones(200, 700, 120, 40, []), { x: 200, y: 700 });
  assert.deepEqual(clampCentreOutOfZones(200, 300, 120, 40, [STICK, PAD]), { x: 200, y: 300 });
  // Zero-size zones (touch controls hidden) never move a label.
  assert.deepEqual(clampCentreOutOfZones(280, 720, 120, 40, [{ x: 0, y: 0, w: 0, h: 0 }]), { x: 280, y: 720 });
});

test('LabelClamp::test_label_under_the_pad_moves_up_above_it', () => {
  const w = 120, h = 40;
  const out = clampCentreOutOfZones(280, 720, w, h, [STICK, PAD]);
  assert.equal(out.x, 280, 'only moved vertically');
  assert.ok(out.y < 720, 'moved up');
  const b = box(out, w, h);
  assert.ok(!hits(b, PAD) && !hits(b, STICK), JSON.stringify(b));
  assert.ok(b.y + b.h <= PAD.y - LABEL_ZONE_GAP_PX + 0.001, 'clears the pad top by the gap');
  // Not pushed further than needed.
  assert.ok(b.y + b.h >= PAD.y - LABEL_ZONE_GAP_PX - 0.5);
});

test('LabelClamp::test_label_under_the_stick_moves_up_above_it', () => {
  const out = clampCentreOutOfZones(80, 760, 100, 36, [STICK, PAD]);
  const b = box(out, 100, 36);
  assert.equal(out.x, 80);
  assert.ok(!hits(b, STICK) && !hits(b, PAD));
  assert.ok(b.y + b.h <= STICK.y - LABEL_ZONE_GAP_PX + 0.001);
});

test('LabelClamp::test_wide_label_spanning_both_zones_clears_both', () => {
  const out = clampCentreOutOfZones(195, 760, 300, 40, [STICK, PAD]);
  const b = box(out, 300, 40);
  assert.ok(!hits(b, STICK) && !hits(b, PAD), JSON.stringify(b));
  assert.ok(b.y + b.h <= Math.min(STICK.y, PAD.y) - LABEL_ZONE_GAP_PX + 0.001);
});

test('LabelClamp::test_stacked_zones_are_all_cleared', () => {
  // Moving above the lower zone lands in a second zone above it: the label keeps moving up.
  const upper = { x: 180, y: 600, w: 200, h: 50 };
  const out = clampCentreOutOfZones(280, 720, 120, 40, [PAD, upper]);
  const b = box(out, 120, 40);
  assert.ok(!hits(b, PAD) && !hits(b, upper), JSON.stringify(b));
});

test('LabelClamp::test_live_check_counts_label_vs_touch_zone_overlaps', () => {
  for (const label of ['door-tag', 'exit-marker']) {
    for (const zone of TOUCH_ZONE_IDS) {
      assert.equal(hudOverlapCounts(label, zone), true, `${label} vs ${zone}`);
      assert.equal(hudOverlapCounts(zone, label), true, `${zone} vs ${label}`);
    }
    // World-projected labels still ride over the rest of the HUD and each other.
    assert.equal(hudOverlapCounts(label, 'top-left'), false);
    assert.equal(hudOverlapCounts(label, 'quest-marker'), false);
  }
  assert.equal(hudOverlapCounts('quest-marker', 'objective'), false);
  // HUD-HUD overlaps keep failing as before.
  assert.equal(hudOverlapCounts('top-left', 'coach'), true);
  assert.equal(hudOverlapCounts('coach', 'touch-pad'), true);
});

test('LabelClamp::test_live_check_uses_the_rule', () => {
  const src = read('scripts/hud-live-check.mjs');
  assert.match(src, /hudOverlapCounts/);
  assert.doesNotMatch(src, /if \(isMarker\(a\) \|\| isMarker\(b\)\) continue;/, 'markers are no longer skipped wholesale');
});

test('LabelClamp::test_hud_clamps_door_tags_and_exit_markers', () => {
  const src = read('src/hud.ts');
  // The implementations, not the Hud type declarations above them.
  const at = (name) => src.indexOf(name + ': (');
  const door = src.slice(src.lastIndexOf('setDoorLabels: ('), src.lastIndexOf('setExitMarkers: ('));
  const exit = src.slice(src.lastIndexOf('setExitMarkers: ('), src.lastIndexOf('setExitMarkers: (') + 2000);
  assert.ok(at('setDoorLabels') >= 0 && door.length > 0 && exit.length > 0);
  assert.match(door, /clampCentreOutOfZones/, 'door tags are clamped');
  assert.match(exit, /clampCentreOutOfZones/, 'exit markers are clamped');
});

test('LabelClamp::test_module_stays_pure', () => {
  const src = read('src/content/hudlayout.ts');
  assert.doesNotMatch(src, /\b(window|document|localStorage|requestAnimationFrame)\b/);
});
