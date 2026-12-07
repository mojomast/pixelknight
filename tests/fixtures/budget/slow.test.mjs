// Fixture for tests/pk-177-test-budget.test.mjs (not part of npm test). Sleeps PK_FIXTURE_SLEEP_MS (default 1500).
import { test } from 'node:test';
test('BudgetFixture::slow', async () => {
  await new Promise((r) => setTimeout(r, Number(process.env.PK_FIXTURE_SLEEP_MS || 1500)));
});
