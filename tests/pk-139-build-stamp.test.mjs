// Card #139: the running build states its own SHA and build date.
// The wiring case fails if src/main.ts stops calling mountBuildStamp.
import test from 'node:test';
import assert from 'node:assert/strict';
import { harnessImport, bootApp } from './harness/game.mjs';

const BUILT = '2026-12-04T03:41:00.000Z';

test('formatBuildLabel shows sha and UTC date for a build', async () => {
  const { formatBuildLabel } = await harnessImport('../../src/adapters/dom/buildstamp.ts');
  assert.equal(formatBuildLabel({ sha: 'abc1234', built: BUILT }), 'BUILD abc1234\n2026-12-04 03:41 UTC');
});

test('formatBuildLabel says DEV BUILD for the dev sha', async () => {
  const { formatBuildLabel } = await harnessImport('../../src/adapters/dom/buildstamp.ts');
  assert.equal(formatBuildLabel({ sha: 'dev', built: BUILT }), 'DEV BUILD\n2026-12-04 03:41 UTC');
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
      'BUILD abc1234\n2026-12-04 03:41 UTC',
    );
  } finally {
    delete globalThis.__PK_BUILD__;
  }
});

// Source-constant check: the #help legend's right lane must clear the #build-stamp.
// The stamp is 146 px wide at a 10 px right margin; the legend needs a 20 px gutter.
test('help legend right lane clears the build stamp (861-1128 px band)', async () => {
  const { readFileSync } = await import('node:fs');
  const { fileURLToPath } = await import('node:url');
  const { dirname, resolve } = await import('node:path');
  const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
  const html = readFileSync(resolve(root, 'index.html'), 'utf8');
  const block = (sel) => {
    const m = html.match(new RegExp(`${sel}\\s*\\{[^}]*\\}`));
    assert.ok(m, `${sel} block not found in index.html`);
    return m[0];
  };
  const stampMatch = block('#build-stamp').match(/right:\s*max\((\d+)px/);
  const laneMatch = block('#help').match(/right:\s*max\((\d+)px/);
  assert.ok(stampMatch, '#build-stamp right margin not found');
  assert.ok(laneMatch, '#help right lane not found');
  const STAMP_MARGIN = Number(stampMatch[1]);
  const LANE = Number(laneMatch[1]);
  assert.ok(
    LANE >= 146 + STAMP_MARGIN + 20,
    `#help right lane ${LANE}px must be >= 146 px stamp width + ${STAMP_MARGIN} px margin + 20 px gutter`,
  );
});
