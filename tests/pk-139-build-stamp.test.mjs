// Card #139: the running build states its own SHA and build date.
// The wiring case fails if src/main.ts stops calling mountBuildStamp.
import test from 'node:test';
import assert from 'node:assert/strict';
import { harnessImport, bootApp } from './harness/game.mjs';

const BUILT = '2026-12-04T03:41:00.000Z';

test('formatBuildLabel shows sha and UTC date for a build', async () => {
  const { formatBuildLabel } = await harnessImport('../../src/adapters/dom/buildstamp.ts');
  assert.equal(formatBuildLabel({ sha: 'abc1234', built: BUILT }), 'BUILD abc1234 · 2026-12-04 03:41 UTC');
});

test('formatBuildLabel says DEV BUILD for the dev sha', async () => {
  const { formatBuildLabel } = await harnessImport('../../src/adapters/dom/buildstamp.ts');
  assert.equal(formatBuildLabel({ sha: 'dev', built: BUILT }), 'DEV BUILD · 2026-12-04 03:41 UTC');
  assert.equal(formatBuildLabel(null), 'BUILD unknown');
});

test('readBuildInfo rejects malformed input', async () => {
  const { readBuildInfo } = await harnessImport('../../src/adapters/dom/buildstamp.ts');
  assert.equal(readBuildInfo(42), null);
  assert.equal(readBuildInfo(undefined), null);
  assert.equal(readBuildInfo('{not json'), null);
  assert.equal(readBuildInfo(JSON.stringify({ built: BUILT })), null);
  assert.equal(readBuildInfo(JSON.stringify({ sha: 'abc1234' })), null);
  assert.equal(readBuildInfo(JSON.stringify({ sha: '  ', built: BUILT })), null);
  assert.deepEqual(readBuildInfo(JSON.stringify({ sha: 'abc1234', built: BUILT })), { sha: 'abc1234', built: BUILT });
});

test('main.ts writes the injected build into #build-stamp', async () => {
  globalThis.__PK_BUILD__ = JSON.stringify({ sha: 'abc1234', built: BUILT });
  try {
    const h = await bootApp();
    assert.equal(
      h.env.document.getElementById('build-stamp').textContent,
      'BUILD abc1234 · 2026-12-04 03:41 UTC',
    );
  } finally {
    delete globalThis.__PK_BUILD__;
  }
});
