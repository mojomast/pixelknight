// Card #177: the one test that launches Chrome, moved out of tests/pk-162-hud-live.test.mjs (unchanged apart from
// where it lives) so `npm test` stays fast and cannot hang on a browser. Run it with `npm run test:live`, which the
// merge checklist in AGENTS.md requires. It skips cleanly, with the reason printed, when there is no browser,
// no display or PK_HUD_LIVE=0, and the wrapper kills the whole process tree at a hard limit.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

import { hudLivePlan, runHudLive } from '../../scripts/hud-live-gate.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');

test('HudLiveGate::test_live_hud_check_passes_when_a_browser_is_available', { timeout: 1_500_000 }, async (t) => {
  const plan = hudLivePlan();
  if (!plan.run) {
    console.log(plan.reason);
    t.skip(plan.reason);
    return;
  }
  console.log(`check:hud-live running with ${plan.browser}${plan.wrap.length ? ' under ' + plan.wrap.join(' ') : ''}`);
  const res = await runHudLive(plan, { cwd: root });
  if (res.status !== 0) console.log(res.output.slice(-6000));
  assert.equal(res.build, 0, 'vite build for the live check');
  assert.equal(res.status, 0, 'check:hud-live exit code');
  assert.match(res.output, /ok: no HUD overlaps/);
});
