import test from 'node:test';
import assert from 'node:assert/strict';
import { isNeutralWeight } from '../src/core/combatweight.ts';
import { COMBAT_WEIGHT, NEUTRAL_WEIGHT } from '../src/content/combatweight.ts';

test('SWE21-T3A: isNeutralWeight identifies neutral combat weights', () => {
  assert.equal(isNeutralWeight(NEUTRAL_WEIGHT), true);
  assert.equal(isNeutralWeight({ ...NEUTRAL_WEIGHT }), true);
  assert.equal(isNeutralWeight(COMBAT_WEIGHT.A), false);
  assert.equal(isNeutralWeight(COMBAT_WEIGHT.B), false);
});
