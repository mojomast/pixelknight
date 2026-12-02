// Approved tests (card #51): the post-processing budget doc, its data file and its screenshots.
//   node --experimental-strip-types --test tests/pk-p51-budget-doc.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { validateBudget, renderTable, TIERS } from '../scripts/perf/stats.mjs';

const ROOT = new URL('..', import.meta.url).pathname;
const read = (p) => readFileSync(ROOT + p, 'utf8');
const DOC = 'docs/pixel-knight/POST-BUDGET.md';
const DATA = 'docs/pixel-knight/perf/post-budget.json';
const PNGS = ['dof-before.png', 'dof-after.png', 'dof-side-by-side.png'];

test('BudgetDoc::test_data_file_is_valid_measured_and_labelled_as_ratios', () => {
  const b = JSON.parse(read(DATA));
  assert.deepEqual(validateBudget(b), []);
  assert.equal(b.card, 51);
  assert.match(b.method.unit, /ratio/i);
  assert.deepEqual(Object.keys(b.tiers), TIERS);
  assert.ok(b.passes.dof.after.ms < b.passes.dof.before.ms, 'DoF is cheaper after');
  assert.ok(b.dof.reductionPct >= 20, 'DoF cost reduced by at least 20%: ' + b.dof.reductionPct);
  assert.ok(b.dof.psnrDb >= 30, 'screenshots stay close at the same focus depth');
});

test('BudgetDoc::test_doc_embeds_the_generated_table_and_states_the_rule', () => {
  const doc = read(DOC);
  const b = JSON.parse(read(DATA));
  const m = doc.match(/<!-- table:start -->\n([\s\S]*?)\n<!-- table:end -->/);
  assert.ok(m, 'table markers present');
  assert.equal(m[1].trim(), renderTable(b).trim(), 'the table is the generated one, not hand-typed');
  for (const tier of TIERS) assert.match(doc, new RegExp('\\| ' + tier + ' \\|'));
  assert.match(doc, /software rasteriser/i);
  assert.match(doc, /ratio/i);
  assert.match(doc, /not hardware/i);
  assert.match(doc, /## Rule for new effects/);
  assert.match(doc, new RegExp('reduced by ' + b.dof.reductionPct.toFixed(1) + '%'), 'states the DoF reduction measured');
  assert.match(doc, /npm run measure:post/, 'says how to reproduce');
  for (const f of PNGS) assert.ok(doc.includes('perf/' + f), 'doc shows ' + f);
});

test('BudgetDoc::test_screenshots_exist_and_are_real_pngs', () => {
  for (const f of PNGS) {
    const p = 'docs/pixel-knight/perf/' + f;
    assert.ok(existsSync(ROOT + p), p);
    const buf = readFileSync(ROOT + p);
    assert.deepEqual([...buf.subarray(0, 8)], [137, 80, 78, 71, 13, 10, 26, 10], f + ' has the PNG signature');
    assert.ok(buf.length > 20000, f + ' is not a stub');
  }
  assert.ok(readFileSync(ROOT + 'docs/pixel-knight/perf/dof-side-by-side.png').length > 60000);
});

test('BudgetDoc::test_architecture_perf_section_links_the_budget', () => {
  const arch = read('docs/pixel-knight/ARCHITECTURE.md');
  const i = arch.indexOf('## Rendering pipeline');
  const j = arch.indexOf('## Input');
  assert.ok(i > 0 && j > i);
  const section = arch.slice(i, j);
  assert.match(section, /### Frame budget/);
  assert.match(section, /\]\(POST-BUDGET\.md\)/, 'link to the budget doc');
  assert.match(section, /`src\/core\/dofkernel\.ts`/);
  assert.ok(arch.includes('`src/core/dofkernel.ts`'), 'codemap row');
  assert.match(read('docs/pixel-knight/README.md'), /POST-BUDGET\.md/, 'doc index lists it');
});

test('BudgetDoc::test_measure_script_is_wired', () => {
  const pkg = JSON.parse(read('package.json'));
  assert.match(pkg.scripts['measure:post'], /scripts\/perf\/measure-post\.mjs/);
  for (const f of ['scripts/perf/measure-post.mjs', 'scripts/perf/post-bench.ts', 'scripts/perf/post-bench.html', 'scripts/perf/stats.mjs']) assert.ok(existsSync(ROOT + f), f);
  const bench = read('scripts/perf/post-bench.ts');
  assert.match(bench, /DOF_BASELINE/, 'the bench measures the baseline kernel');
  assert.match(bench, /DOF_KERNEL/, 'and the shipped kernel');
  assert.match(read('tsconfig.json'), /scripts\/perf/, 'bench is type-checked');
});
