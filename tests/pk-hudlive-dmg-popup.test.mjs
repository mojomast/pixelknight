// The live HUD check flaked on "fight 360x640: objective overlaps pk-qol-dmg by 39 px²": a damage number (src/qolui.ts
// DamageLayer) drifting over the objective for a frame. Kyle (2026-12-06 18:26 ET): "Fix the flake by excluding the
// damage popup from the HUD check". This pins that the popup is excluded and that nothing else got looser.
// Run: node --experimental-strip-types --test tests/pk-hudlive-dmg-popup.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { DAMAGE_POPUP_IDS, TOUCH_ZONE_IDS, hudOverlapCounts } from '../src/content/hudlayout.ts';

const HUD = ['objective', 'top-left', 'top-right', 'weapon-box', 'coach', 'dialogue-panel', 'stick', 'touch-pad'];

test('HudLiveDmgPopup::test_the_damage_popup_class_is_the_one_the_layer_renders', () => {
  assert.deepEqual([...DAMAGE_POPUP_IDS], ['pk-qol-dmg']);
  assert.match(readFileSync(new URL('../src/qolui.ts', import.meta.url), 'utf8'), /span\.className = 'pk-qol-dmg'/);
});

test('HudLiveDmgPopup::test_damage_popup_overlaps_never_count', () => {
  for (const id of HUD) {
    assert.equal(hudOverlapCounts('pk-qol-dmg', id), false, `pk-qol-dmg vs ${id}`);
    assert.equal(hudOverlapCounts(id, 'pk-qol-dmg'), false, `${id} vs pk-qol-dmg`);
  }
  for (const m of ['pk-qol-dmg', 'quest-marker', 'door-tag', 'exit-marker']) assert.equal(hudOverlapCounts('pk-qol-dmg', m), false);
});

test('HudLiveDmgPopup::test_real_hud_overlaps_still_fail', () => {
  // The exact pair from the flake, with a real HUD element in place of the popup, still counts.
  assert.equal(hudOverlapCounts('objective', 'top-left'), true);
  assert.equal(hudOverlapCounts('objective', 'coach'), true);
  assert.equal(hudOverlapCounts('weapon-box', 'touch-pad'), true);
  // Only an exact id is excluded: a HUD element whose id merely contains "dmg" is still checked.
  assert.equal(hudOverlapCounts('pk-qol-dmg-total', 'objective'), true);
  assert.equal(hudOverlapCounts('dmg-meter', 'objective'), true);
});

test('HudLiveDmgPopup::test_card_160_label_vs_touch_zone_still_fails', () => {
  for (const label of ['door-tag', 'exit-marker']) for (const zone of TOUCH_ZONE_IDS) {
    assert.equal(hudOverlapCounts(label, zone), true, `${label} vs ${zone}`);
    assert.equal(hudOverlapCounts(zone, label), true, `${zone} vs ${label}`);
  }
});

test('HudLiveDmgPopup::test_live_check_judges_through_hudOverlapCounts', () => {
  const src = readFileSync(new URL('../scripts/hud-live-check.mjs', import.meta.url), 'utf8');
  assert.match(src, /if \(!hudOverlapCounts\(a, b\)\) continue;/);
  assert.doesNotMatch(src, /pk-qol-dmg['"`]\)?\s*\)?\s*continue/, 'no ad-hoc skip in the script; the rule lives in hudlayout.ts');
});

// Card #162 rework: a repeat run reported "fight 360x640: stick overlaps exit-marker by 44 px²". Exit markers are
// rotated arrows; the #160 clamp used the unrotated box, so a diagonal arrow's corners could poke past the gap.
test('HudLiveDmgPopup::test_exit_marker_clamp_uses_the_rotated_box', async () => {
  const { rotatedBox, clampCentreOutOfZones, LABEL_ZONE_GAP_PX } = await import('../src/content/hudlayout.ts');
  const near = (a, b) => Math.abs(a - b) < 1e-9;
  assert.deepEqual(rotatedBox(10, 20, 0), { w: 10, h: 20 });
  const q = rotatedBox(10, 20, Math.PI / 2); assert.ok(near(q.w, 20) && near(q.h, 10));
  const d = rotatedBox(12, 18, Math.PI / 4); assert.ok(near(d.w, 30 / Math.SQRT2) && near(d.h, 30 / Math.SQRT2));
  // A 12x18 arrow turned 45 degrees, clamped with its rotated box, ends fully above the stick plus the gap.
  const stick = { x: 0, y: 500, w: 120, h: 120 };
  const pos = clampCentreOutOfZones(60, 505, d.w, d.h, [stick]);
  assert.ok(pos.y + d.h / 2 <= stick.y - LABEL_ZONE_GAP_PX + 1e-9);
  const src = readFileSync(new URL('../src/hud.ts', import.meta.url), 'utf8');
  assert.match(src, /const box = rotatedBox\(el\.offsetWidth, el\.offsetHeight, turn\);/);
  assert.match(src, /clampCentreOutOfZones\(mark\.x, mark\.y, box\.w, box\.h, zones\)/);
});
