// Approved tests (card #79 ENC-A, Board Runner): the encounter verification harness.
//   node --experimental-strip-types --test tests/pk-e79-encounters.test.mjs
// The harness (tests/harness/encounter.mjs) boots the real game, walks into an area, records what the live room
// spawned (kind, position, awake flag, wave) and checks it against the area's authored plan (planFor in
// src/content/encounters.ts; the schema is documented in docs/pixel-knight/ENCOUNTERS.md).
// Every check has a stable name so a failure says which rule broke:
//   inside-arena   every foe stands inside the arena bounds
//   not-in-solid   no foe stands inside a wall, prop or pillar
//   reachable      every foe can be reached on foot from the knight's entry point
//   wake-order     foes wake in the planned order (awake at spawn first, dormant foes later)
//   wave-kinds     a sealed arena's waves spawn the planned kinds and counts, in order
// The run over all 26 areas must report exactly the failures recorded in KNOWN_FAILURES (each with the reason),
// so a new failure, or a fixed one that is still listed, turns this test red.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { observeEncounter, checkEncounter, encounterTable, KNOWN_FAILURES } from './harness/encounter.mjs';

const { AREAS } = await import('../src/region.ts');
const { planFor, ENCOUNTER_PLANS } = await import('../src/content/encounters.ts');
const { SET_PIECES } = await import('../src/content/setpieces.ts');
const CHECKS = ['inside-arena', 'not-in-solid', 'reachable', 'wake-order', 'wave-kinds'];
const REPO = join(import.meta.dirname, '..');

const observed = new Map();
async function obs(area) {
  if (!observed.has(area)) observed.set(area, await observeEncounter(area));
  return observed.get(area);
}

test('Encounters::observeEncounter records the live room: arena bounds, entry point and every foe', async () => {
  const o = await obs('forge');
  assert.equal(o.area, 'forge');
  for (const k of ['minX', 'maxX', 'minZ', 'maxZ']) assert.equal(typeof o.arena[k], 'number', 'arena.' + k);
  assert.ok(o.arena.minX < o.arena.maxX && o.arena.minZ < o.arena.maxZ, 'arena bounds are a box');
  assert.equal(typeof o.entry.x, 'number');
  assert.equal(typeof o.entry.z, 'number');
  assert.ok(Array.isArray(o.solids), 'solids recorded');
  assert.ok(o.foes.length > 0, 'the forge has foes');
  for (const f of o.foes) {
    assert.equal(typeof f.kind, 'string');
    assert.ok(Number.isFinite(f.x) && Number.isFinite(f.z), 'foe position');
    assert.equal(typeof f.awakeAtSpawn, 'boolean', 'awakeAtSpawn recorded for ' + f.kind);
    assert.ok(f.wakeFrame === null || Number.isInteger(f.wakeFrame), 'wakeFrame is a frame number or null');
  }
});

test('Encounters::planFor gives every one of the 26 areas a plan, and set-piece areas plan their waves from SET_PIECES', () => {
  assert.equal(AREAS.length, 26);
  for (const a of AREAS) {
    const p = planFor(a.id);
    assert.equal(p.area, a.id, 'plan for ' + a.id);
    assert.ok(Array.isArray(p.wake), 'wake order listed for ' + a.id);
    const piece = SET_PIECES.find((s) => s.area === a.id);
    if (piece) assert.deepEqual(p.waves, piece.waves.map((w) => w.foes.map((f) => ({ kind: f.kind, count: f.count }))), 'waves of ' + a.id);
    else assert.deepEqual(p.waves ?? [], [], a.id + ' has no waves');
  }
  assert.equal(typeof ENCOUNTER_PLANS, 'object', 'authored plans live in content data');
});

test('Encounters::a spawn moved outside the arena is caught by inside-arena, naming the foe', async () => {
  const o = structuredClone(await obs('forge'));
  const before = checkEncounter(o, planFor('forge'));
  assert.equal(before.find((r) => r.check === 'inside-arena').pass, true, 'precondition: the forge foes are inside');
  o.foes[0].x = o.arena.maxX + 3;
  const after = checkEncounter(o, planFor('forge'));
  const r = after.find((x) => x.check === 'inside-arena');
  assert.equal(r.pass, false, 'inside-arena fails');
  assert.match(r.detail, new RegExp(o.foes[0].kind), 'the detail names the foe kind');
});

test('Encounters::a foe inside a wall fails not-in-solid and reachable', async () => {
  const o = structuredClone(await obs('forge'));
  const s = o.solids.find((b) => b.maxX - b.minX > 0.6 && b.maxZ - b.minZ > 0.6 && b.minX > o.arena.minX && b.maxX < o.arena.maxX && b.minZ > o.arena.minZ && b.maxZ < o.arena.maxZ);
  assert.ok(s, 'precondition: the forge has a solid inside the arena');
  o.foes[0].x = (s.minX + s.maxX) / 2;
  o.foes[0].z = (s.minZ + s.maxZ) / 2;
  const res = checkEncounter(o, planFor('forge'));
  assert.equal(res.find((r) => r.check === 'not-in-solid').pass, false, 'not-in-solid fails');
  assert.equal(res.find((r) => r.check === 'reachable').pass, false, 'reachable fails');
});

test('Encounters::wake order: a dormant foe that wakes before an awake one breaks wake-order', async () => {
  const o = structuredClone(await obs('forge'));
  const plan = planFor('forge');
  assert.equal(checkEncounter(o, plan).find((r) => r.check === 'wake-order').pass, true, 'precondition');
  // claim the first awake foe actually started dormant and woke last
  const f = o.foes.find((x) => x.awakeAtSpawn);
  f.awakeAtSpawn = false;
  f.wakeFrame = null;
  assert.equal(checkEncounter(o, plan).find((r) => r.check === 'wake-order').pass, false);
});

test('Encounters::a sealed arena wave with the wrong kinds breaks wave-kinds', async () => {
  const piece = SET_PIECES[0];
  const o = structuredClone(await obs(piece.area));
  assert.ok(o.waves.length > 0, 'precondition: the arena waves were recorded');
  assert.equal(checkEncounter(o, planFor(piece.area)).find((r) => r.check === 'wave-kinds').pass, true, 'precondition: waves match');
  o.waves[0] = o.waves[0].map((f) => ({ ...f, kind: 'not-a-foe' }));
  assert.equal(checkEncounter(o, planFor(piece.area)).find((r) => r.check === 'wave-kinds').pass, false);
});

test('Encounters::all 26 areas: a table, and exactly the known failures', async () => {
  const rows = [];
  for (const a of AREAS) {
    const o = await obs(a.id);
    const res = checkEncounter(o, planFor(a.id));
    assert.deepEqual(res.map((r) => r.check).sort(), [...CHECKS].sort(), 'every check ran for ' + a.id);
    rows.push({ area: a.id, results: res });
  }
  const table = encounterTable(rows);
  console.log(table);
  assert.equal(table.split('\n').filter((l) => /^\| [a-z]/.test(l)).length, 26, 'one table row per area');
  const failing = rows.flatMap((r) => r.results.filter((x) => !x.pass).map((x) => `${r.area}:${x.check}`)).sort();
  const known = Object.keys(KNOWN_FAILURES).sort();
  for (const k of known) assert.ok(typeof KNOWN_FAILURES[k] === 'string' && KNOWN_FAILURES[k].length > 10, 'reason recorded for ' + k);
  assert.deepEqual(failing, known, 'failures match KNOWN_FAILURES');
  const doc = readFileSync(join(REPO, 'docs/pixel-knight/ENCOUNTERS.md'), 'utf8');
  for (const word of ['EncounterPlan', 'wake', 'waves', ...CHECKS]) assert.ok(doc.includes(word), 'ENCOUNTERS.md documents ' + word);
});
