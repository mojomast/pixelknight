// Approved test (coordinator). Pure bestiary table for Pixel Knight Neon. Run:
//   node --experimental-strip-types --test tests/pk-bestiary.test.mjs
// Behaviour: every new foe kind can be constructed by the live enemy module with a model and
// is actually spawned when a real room of the matching kind is built, instead of matching text.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bootGame, harnessImport } from './harness/game.mjs';

const OLD = ['beetle', 'skeleton', 'wisp', 'golem', 'boss', 'shade', 'moth', 'bulwark', 'lancer', 'chanter', 'seneschal'];
const NEW = ['hexer', 'gargoyle', 'mite', 'sentinel'];
const OLD_HP = { beetle: 5, skeleton: 3, wisp: 3, golem: 8, boss: 18, shade: 4, moth: 3, bulwark: 7, lancer: 4, chanter: 4, seneschal: 16 };
const ROLES = new Set(['fodder', 'striker', 'ranged', 'tank', 'support', 'elite', 'boss']);

const mod = await import('../src/bestiary.ts');

test('Bestiary::test_covers_every_kind', () => {
  const kinds = mod.BESTIARY.map((s) => s.kind);
  for (const k of [...OLD, ...NEW]) assert.ok(kinds.includes(k), `missing ${k}`);
  assert.equal(new Set(kinds).size, kinds.length, 'duplicate kinds');
});

test('Bestiary::test_existing_stats_unchanged', () => {
  for (const k of OLD) assert.equal(mod.foeSpec(k).hp, OLD_HP[k], `hp for ${k}`);
});

test('Bestiary::test_specs_are_readable', () => {
  const names = new Set();
  for (const s of mod.BESTIARY) {
    assert.ok(s.teleSeconds >= 0.3 && s.teleSeconds <= 1.6, `${s.kind} tele ${s.teleSeconds}`);
    assert.ok(s.hp >= 1 && s.radius > 0.2 && s.radius < 1.5 && s.poise >= 1, `${s.kind} stats`);
    assert.ok(ROLES.has(s.role), `${s.kind} role ${s.role}`);
    assert.ok(typeof s.counter === 'string' && s.counter.length >= 12, `${s.kind} counter`);
    assert.ok(Number.isInteger(s.tint) && s.tint >= 0 && s.tint <= 0xffffff, `${s.kind} tint`);
    assert.ok(!names.has(s.name), `duplicate name ${s.name}`);
    names.add(s.name);
  }
});

test('Bestiary::test_new_foes_are_distinct', () => {
  const specs = NEW.map((k) => mod.foeSpec(k));
  assert.equal(new Set(specs.map((s) => s.counter)).size, NEW.length, 'counters must differ');
  assert.ok(new Set(specs.map((s) => s.role)).size >= 3, 'new foes need at least 3 different roles');
  assert.equal(mod.foeSpec('mite').role, 'fodder');
  assert.ok(mod.foeSpec('mite').hp <= 2, 'mites die fast');
  assert.ok(mod.foeSpec('gargoyle').teleSeconds >= 0.7, 'the gargoyle dive needs a strong tell');
});

test('Bestiary::test_foe_spec_throws_on_unknown', () => {
  assert.throws(() => mod.foeSpec('not-a-foe'));
});

test('Bestiary::test_enemy_module_knows_new_kinds', async () => {
  const enemyModule = await harnessImport('../../src/enemy.ts');
  const foeModels = await harnessImport('../../src/foemodels.ts');
  const rooms = await harnessImport('../../src/rooms.ts');
  assert.equal(typeof rooms.spawnFoe, 'function', 'rooms spawn foes');
  const { Group } = await import('three/webgpu');
  const bounds = { minX: -12, maxX: 12, minZ: -12, maxZ: 12 };
  const slot = () => ({ visible: false, position: { y: 0, set() {} }, rotation: { y: 0 }, scale: { setScalar() {} } });
  const rig = () => ({
    mesh: new Group(),
    lane: { mesh: slot(), fill: { value: 0 }, color: { value: { set() {} } } },
    disc: { mesh: slot(), progress: { value: 0 }, color: { value: { set() {} } } },
    tint: { value: { set() {} } },
    emissive: { value: { set() {} } },
    walking: { value: 0 },
    alert: { value: 0 },
    flash: { value: 0 },
    scaleX: { value: 1 },
    scaleY: { value: 1 },
    model: null,
  });

  for (const kind of NEW) {
    const foe = enemyModule.createEnemy(kind, 0, 0, rig(), bounds);
    assert.equal(foe.kind, kind, `createEnemy keeps ${kind}`);
    assert.ok(foe.hp > 0 && foe.r > 0, `${kind} has combat stats`);
    const model = foeModels.attachFoeModel(kind, foe.view.mesh);
    assert.ok(model, `foemodels.ts has no model for ${kind}`);
    assert.equal(foe.view.mesh.children.includes(model.root), true, `${kind} model is attached`);
    assert.ok(model.root.children.length >= 1, `${kind} model has geometry`);
    model.dispose();
  }

  const h = await bootGame();
  h.game.startRun('BESTIARY');
  h.step(10);
  await h.clearScreens();
  const byArea = {
    courtyard: ['gargoyle', 'mite'],
    cloister: ['hexer'],
    vault: ['sentinel'],
  };
  for (const [area, expected] of Object.entries(byArea)) {
    assert.equal(h.e2e.teleport(area, 0, 0), true, 'teleport to ' + area);
    h.step(2);
    const kinds = new Set(h.pk.enemies().map((foe) => foe.kind));
    for (const kind of expected) assert.ok(kinds.has(kind), `rooms.ts never spawns ${kind} in ${area}`);
  }
});
