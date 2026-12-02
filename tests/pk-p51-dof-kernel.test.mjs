// Approved tests (card #51, Board Runner): the tilt-shift DoF kernel is data in src/core/dofkernel.ts.
// Before = the 8-tap, 9-fetch baseline; after = a cheaper kernel that keeps the focus band and the blur reach.
//   node --experimental-strip-types --test tests/pk-p51-dof-kernel.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  DOF_BASELINE, DOF_KERNEL, DOF_BAND_INNER, DOF_BAND_OUTER, DOF_Y_STRETCH,
  dofCoc, dofFetches, dofAvgFetches, dofWeightSum, dofRmsRadius, dofMaxRadius, dofCentroid,
} from '../src/core/dofkernel.ts';

const ROOT = new URL('..', import.meta.url).pathname;
const TIER_BLUR = { medium: 0.0038, high: 0.0056, ultra: 0.0062 };
const post = readFileSync(ROOT + 'src/post.ts', 'utf8');

test('DofKernel::test_baseline_is_the_shipped_8_tap_9_fetch_kernel', () => {
  assert.equal(DOF_BASELINE.taps.length, 8);
  assert.equal(DOF_BASELINE.center, 0.24);
  assert.equal(DOF_BASELINE.skipBelowCoc, 0);
  assert.deepEqual(DOF_BASELINE.taps.map((t) => t.w), Array(8).fill(0.095));
  // the original literals: ring 0.55 for the first four, 1.0 for the rest
  assert.deepEqual(DOF_BASELINE.taps[0], { x: 0.55, y: 0, w: 0.095 });
  assert.ok(Math.abs(DOF_BASELINE.taps[1].x - -0.737 * 0.55) < 1e-9);
  assert.ok(Math.abs(DOF_BASELINE.taps[7].y - -0.891) < 1e-9);
  assert.equal(dofFetches(DOF_BASELINE, 0), 9, 'baseline pays 9 fetches even inside the focus band');
  assert.equal(dofFetches(DOF_BASELINE, 0.005), 9);
  assert.equal(dofAvgFetches(DOF_BASELINE, 0.5, 0.0056), 9);
});

test('DofKernel::test_focus_band_constants_are_unchanged_and_shared', () => {
  assert.equal(DOF_BAND_INNER, 0.14);
  assert.equal(DOF_BAND_OUTER, 0.48);
  assert.equal(DOF_Y_STRETCH, 1.45);
  for (const blur of Object.values(TIER_BLUR)) {
    for (const d of [0, 0.05, 0.14]) assert.equal(dofCoc(d, blur), 0, 'no blur inside the 0.14 half-height band');
    assert.ok(dofCoc(0.3, blur) > 0 && dofCoc(0.3, blur) < blur);
    assert.ok(Math.abs(dofCoc(0.48, blur) - blur) < 1e-12, 'full blur at the outer edge');
    assert.ok(Math.abs(dofCoc(0.9, blur) - blur) < 1e-12);
  }
  assert.match(post, /from '\.\/core\/dofkernel/, 'post.ts builds the shader from the kernel data');
  assert.doesNotMatch(post, /smoothstep\(0\.14,\s*0\.48/, 'band constants live in dofkernel.ts only');
});

test('DofKernel::test_shipped_kernel_has_fewer_taps_and_skips_the_band', () => {
  assert.ok(DOF_KERNEL.taps.length <= 6, 'at most 6 taps (7 fetches)');
  assert.ok(DOF_KERNEL.skipBelowCoc > 0, 'the shader early-outs when the blur is sub-pixel');
  for (const blur of Object.values(TIER_BLUR)) {
    for (const d of [0, 0.07, 0.14]) assert.equal(dofFetches(DOF_KERNEL, dofCoc(d, blur)), 1, 'one fetch inside the band');
    assert.equal(dofFetches(DOF_KERNEL, blur), 1 + DOF_KERNEL.taps.length, 'full kernel at full blur');
  }
});

test('DofKernel::test_skipped_blur_is_below_half_a_pixel_at_720p', () => {
  const reachY = Math.max(...DOF_KERNEL.taps.map((t) => Math.abs(t.y))) * DOF_Y_STRETCH * DOF_KERNEL.skipBelowCoc * 720;
  const reachX = Math.max(...DOF_KERNEL.taps.map((t) => Math.abs(t.x))) * DOF_KERNEL.skipBelowCoc * 1280;
  assert.ok(reachY <= 0.5, 'skipped rows move a tap by at most half a pixel in y, got ' + reachY);
  assert.ok(reachX <= 0.5, 'and in x, got ' + reachX);
});

test('DofKernel::test_kernel_is_normalised_and_unbiased', () => {
  for (const k of [DOF_BASELINE, DOF_KERNEL]) assert.ok(Math.abs(dofWeightSum(k) - 1) < 1e-9, k.name + ' weights sum to 1');
  const [bx, by] = dofCentroid(DOF_BASELINE);
  assert.ok(Math.abs(bx + 0.0306) < 0.001 && Math.abs(by + 0.0351) < 0.001, 'the baseline is slightly off-centre (documented, a known quirk of the old taps): ' + bx + ',' + by);
  const [cx, cy] = dofCentroid(DOF_KERNEL);
  assert.ok(Math.abs(cx) < 1e-9 && Math.abs(cy) < 1e-9, 'the shipped kernel is symmetric and does not shift the image, centroid ' + cx + ',' + cy);
});

test('DofKernel::test_blur_reach_matches_the_baseline', () => {
  const rms0 = dofRmsRadius(DOF_BASELINE), rms1 = dofRmsRadius(DOF_KERNEL);
  assert.ok(Math.abs(rms1 / rms0 - 1) <= 0.1, 'rms blur radius within 10%: ' + rms0 + ' vs ' + rms1);
  const max0 = dofMaxRadius(DOF_BASELINE), max1 = dofMaxRadius(DOF_KERNEL);
  assert.ok(max1 / max0 >= 0.7 && max1 / max0 <= 1.15, 'max reach within 0.7-1.15 of baseline: ' + max0 + ' vs ' + max1);
});

test('DofKernel::test_average_fetches_drop_at_every_tier_and_focus_depth', () => {
  for (const [tier, blur] of Object.entries(TIER_BLUR)) {
    for (const focusY of [0.28, 0.4, 0.5, 0.6, 0.72]) {
      const before = dofAvgFetches(DOF_BASELINE, focusY, blur);
      const after = dofAvgFetches(DOF_KERNEL, focusY, blur);
      assert.ok(after <= 0.6 * before, tier + ' focus ' + focusY + ': ' + after.toFixed(2) + ' vs ' + before);
    }
  }
});

test('DofKernel::test_bloom_and_quality_tuning_are_untouched', () => {
  assert.match(post, /bloom\(sceneColor, bloomStrengthU, 0\.48, 0\.82\)/);
  const block = (tier) => {
    const i = post.indexOf(tier === 'ultra' ? '} else {\n        tiltBlurU.value = 0.0062' : "quality === '" + tier + "') {");
    assert.ok(i > 0, tier + ' tier block present');
    return post.slice(i, post.indexOf('}', i + 12));
  };
  for (const [tier, strength, blur] of [['medium', '0.34', '0.0038'], ['high', '0.44', '0.0056'], ['ultra', '0.48', '0.0062']]) {
    const b = block(tier);
    assert.equal(b.match(/bloomStrengthU\.value = ([0-9.]+)/)[1], strength, tier + ' bloom strength unchanged');
    assert.equal(b.match(/tiltBlurU\.value = ([0-9.]+)/)[1], blur, tier + ' blur amount unchanged');
  }
  assert.match(post, /tiltBlurU\.value = 0\.0062/, 'ultra blur unchanged');
  assert.match(post, /const hd2dLinear = dofColor\.add\(bloomPass\)/, 'DoF still feeds the HD-2D chain before bloom is added');
});
