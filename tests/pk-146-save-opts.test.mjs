// Tests for #146: opts, run setup and control binds are never silently replaced by an older build.
// Run: node --experimental-strip-types --test tests/pk-146-save-opts.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';

const M = await import('../src/meta.ts');
const R = await import('../src/runmods.ts');
const P = await import('../src/pad.ts');
const A = await import('../src/core/actions.ts');

const memory = (seed = {}) => {
  const map = new Map(Object.entries(seed));
  return { map, getItem: (k) => (map.has(k) ? map.get(k) : null), setItem: (k, v) => void map.set(k, String(v)) };
};

const stores = [
  {
    name: 'opts',
    key: 'pixel_knight_neon_opts_v1', // gitleaks:allow — localStorage key name, not a secret
    label: 'options',
    save: (s) => M.saveOpts({ ...M.loadOpts(memory()), volume: 0.25 }, s),
    load: (s) => M.loadOpts(s),
    problem: (s) => M.savedOptsProblem(s),
    oldDoc: () => JSON.stringify(M.loadOpts(memory())),
    future: '{"v":2,"volume":0.99,"futureOnlyField":"opts-payload"}',
  },
  {
    name: 'setup',
    key: 'pixel_knight_neon_setup_v1',
    label: 'run setup',
    save: (s) => R.saveSetup({ oath: 'glass', modifiers: ['keenHunt'] }, s),
    load: (s) => R.loadSetup(s),
    problem: (s) => R.savedSetupProblem(s),
    oldDoc: () => JSON.stringify({ oath: 'swarm', modifiers: [] }),
    future: '{"v":2,"oath":"greed","modifiers":["bloodPrice"],"futureOnlyField":"setup-payload"}',
  },
  {
    name: 'binds',
    key: 'pixel_knight_neon_binds_v2', // gitleaks:allow — localStorage key name, not a secret
    label: 'control bindings',
    save: (s) => P.saveBinds(A.defaultBinds(), s),
    load: (s) => P.loadBinds(s),
    problem: (s) => P.savedBindsProblem(s),
    oldDoc: () => JSON.stringify(A.defaultBinds()),
    future: '{"v":2,"keys":{"attack":"KeyZ"},"pads":{},"futureOnlyField":"binds-payload"}',
  },
];

for (const c of stores) {
  const backup = `${c.key}-unreadable`;

  test(`SaveOpts::${c.name} future doc is stashed verbatim before the write`, () => {
    const s = memory({ [c.key]: c.future });
    assert.match(c.problem(s) ?? '', new RegExp(c.label.replace(/[()]/g, '\\$&')));
    c.save(s);
    assert.equal(s.map.get(backup), c.future);
    assert.notEqual(s.map.get(c.key), c.future);
    assert.equal(JSON.parse(s.map.get(c.key)).v, 1);
  });

  for (const bad of ['{"v":1,', 'not json']) {
    test(`SaveOpts::${c.name} corrupt doc ${JSON.stringify(bad)} is stashed verbatim`, () => {
      const s = memory({ [c.key]: bad });
      assert.match(c.problem(s) ?? '', new RegExp(c.label.replace(/[()]/g, '\\$&')));
      c.save(s);
      assert.equal(s.map.get(backup), bad);
      assert.equal(JSON.parse(s.map.get(c.key)).v, 1);
    });
  }

  test(`SaveOpts::${c.name} missing v is version 1: loads, is not stashed, is overwritten`, () => {
    const old = c.oldDoc();
    const s = memory({ [c.key]: old });
    assert.equal(c.problem(s), null);
    c.load(s);
    c.save(s);
    assert.equal(s.map.has(backup), false);
    assert.equal(JSON.parse(s.map.get(c.key)).v, 1);
  });

  test(`SaveOpts::${c.name} problem is null for absent and good docs`, () => {
    const s = memory();
    assert.equal(c.problem(s), null);
    c.save(s);
    assert.equal(c.problem(s), null);
    assert.equal(s.map.has(backup), false);
  });

  test(`SaveOpts::${c.name} loaded object has no v property`, () => {
    const s = memory();
    c.save(s);
    assert.ok(!('v' in c.load(s)));
    const withV = memory({ [c.key]: JSON.stringify({ ...JSON.parse(c.oldDoc()), v: 1 }) });
    assert.ok(!('v' in c.load(withV)));
  });
}
