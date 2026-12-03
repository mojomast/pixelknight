// Gale wing content: reachability, enemy data, and the two world upgrades.
//   node --experimental-strip-types --test tests/pk-content.test.mjs
// Behaviour: the Gale foes exist in the live enemy module (created with a model), are really
// spawned by area squads in a running game, and their scripted behaviours fire (harrier phase 2,
// charger block, splitter split, burrow telegraph) instead of matching source text.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bootGame, harnessImport } from './harness/game.mjs';

const region = await import('../src/region.ts');
const quests = await import('../src/quest.ts');
const bestiary = await import('../src/bestiary.ts');
const gear = await import('../src/gear.ts');
const relics = await import('../src/relics.ts');
const pacing = await import('../src/pacing.ts');
const dress = await import('../src/areadress.ts');
const codex = await import('../src/codex.ts');
const story = await import('../src/story.ts');

const NEW_AREAS = ['gale-aerie', 'gale-loft', 'saltglass-cache'];
const NEW_FOES = ['caster', 'charger', 'swooper', 'burrower', 'splitter', 'harrier'];
const byId = new Map(region.AREAS.map((area) => [area.id, area]));

test('Content::test_gale_wing_is_reachable_after_phase', () => {
  assert.deepEqual(region.auditReachability(), []);
  for (const id of NEW_AREAS) assert.ok(byId.has(id), id);
  const phase = quests.reachable(new Set(['phase']));
  assert.ok(phase.has('gale-aerie'), 'the aerie opens once Phase Step is known');
  assert.ok(phase.has('gale-loft'), 'the loft is on the open side of the aerie');
  assert.ok(!phase.has('saltglass-cache'), 'the cache stays shut without the Hook');
  const early = quests.reachable(new Set());
  assert.ok(!early.has('gale-aerie') && !early.has('gale-loft') && !early.has('saltglass-cache'));
  const hooked = quests.reachable(new Set(['phase', 'grapple']));
  assert.ok(hooked.has('saltglass-cache'), 'the Hook opens the secret room');
});

test('Content::test_secret_room_sits_behind_an_ability_gate', () => {
  const aerie = byId.get('gale-aerie');
  const cache = byId.get('saltglass-cache');
  const gate = aerie.links.find((link) => link.to === 'saltglass-cache');
  assert.equal(gate.gate, 'grapple');
  assert.equal(gate.dir, 'w');
  assert.ok(cache.links.some((link) => link.to === 'gale-aerie' && link.dir === 'e'));
  assert.equal(cache.secret, 'stamina');
  assert.equal(aerie.miniboss, true);
  assert.equal(byId.get('gale-loft').shrine, true);
  assert.ok(pacing.REST_AREAS.includes('gale-loft'));
  assert.ok(pacing.INTENSITY['gale-aerie'] < 1);
  assert.ok(pacing.INTENSITY['gale-loft'] <= 0.3);
});

test('Content::test_new_areas_have_their_own_dress_and_cards', () => {
  for (const id of NEW_AREAS) {
    assert.ok(dress.AREA_DRESS[id], id + ' palette');
    assert.ok(dress.AREA_KITS[id].length >= 4, id + ' props');
    const card = story.AREA_CARDS[id];
    assert.equal(card.title, byId.get(id).title);
    assert.ok(card.subtitle.length >= 8 && card.subtitle.length <= 60);
  }
  const kits = NEW_AREAS.map((id) => dress.AREA_KITS[id].map((prop) => prop.kind).join(','));
  assert.equal(new Set(kits).size, NEW_AREAS.length, 'each area kit is distinct');
  const spawned = Object.values(dress.AREA_SQUADS).flat();
  for (const kind of NEW_FOES) assert.ok(spawned.includes(kind), 'squads spawn ' + kind);
});

test('Content::test_new_foes_have_distinct_data', () => {
  const specs = NEW_FOES.map((kind) => bestiary.foeSpec(kind));
  assert.equal(new Set(specs.map((spec) => spec.counter)).size, NEW_FOES.length);
  assert.equal(new Set(specs.map((spec) => spec.name)).size, NEW_FOES.length);
  assert.ok(new Set(specs.map((spec) => spec.role)).size >= 4, 'several roles');
  assert.equal(bestiary.foeSpec('caster').role, 'ranged');
  assert.equal(bestiary.foeSpec('charger').role, 'tank');
  assert.equal(bestiary.foeSpec('swooper').role, 'striker');
  assert.equal(bestiary.foeSpec('burrower').role, 'striker');
  assert.equal(bestiary.foeSpec('splitter').role, 'fodder');
  assert.equal(bestiary.foeSpec('harrier').role, 'elite');
  assert.ok(bestiary.foeSpec('harrier').hp >= 12 && bestiary.foeSpec('harrier').hp < bestiary.foeSpec('seneschal').hp);
  for (const spec of specs) {
    assert.ok(spec.teleSeconds >= 0.3 && spec.teleSeconds <= 1.6, spec.kind);
    assert.ok(codex.JOURNAL[spec.kind].notes.length === 3);
  }
});

test('Content::test_enemy_module_wires_behaviours', async () => {
  const enemyModule = await harnessImport('../../src/enemy.ts');
  const foeModels = await harnessImport('../../src/foemodels.ts');
  const rooms = await harnessImport('../../src/rooms.ts');
  const areaDress = await harnessImport('../../src/areadress.ts');
  assert.equal(typeof rooms.spawnFoe, 'function', 'rooms spawn foes');
  assert.equal(typeof rooms.buildRoom, 'function', 'rooms build live rooms');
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

  // Every new kind can be constructed and gets its own drawn model.
  for (const kind of NEW_FOES) {
    const foe = enemyModule.createEnemy(kind, 0, 0, rig(), bounds);
    assert.equal(foe.kind, kind, 'createEnemy keeps the kind ' + kind);
    assert.ok(foe.hp > 0 && foe.maxHp > 0 && foe.r > 0, `${kind} has combat stats`);
    const model = foeModels.attachFoeModel(kind, foe.view.mesh);
    assert.ok(model, `${kind} has a model`);
    assert.equal(foe.view.mesh.children.includes(model.root), true, `${kind} model is attached to the foe mesh`);
    assert.ok(model.root.children.length >= 1, `${kind} model has geometry`);
    model.dispose();
  }

  // The live area squads really ask rooms to spawn every new kind.
  const squadKinds = new Set(Object.values(areaDress.AREA_SQUADS).flat());
  for (const kind of NEW_FOES) assert.ok(squadKinds.has(kind), 'squads spawn ' + kind);

  const h = await bootGame();
  h.game.startRun('GALE-CONTENT');
  h.step(10);
  await h.clearScreens();
  const spawned = new Set();
  for (const area of ['gale-aerie', 'saltglass-cache']) {
    assert.equal(h.e2e.teleport(area, 0, 0), true, 'teleport to ' + area);
    h.step(2);
    for (const foe of h.pk.enemies()) spawned.add(foe.kind);
    for (const foe of h.pk.snap().enemies) spawned.add(foe.kind);
  }
  for (const kind of NEW_FOES) assert.ok(spawned.has(kind), 'a live room spawns ' + kind);

  // Harrier: crossing half health enters the second phase and changes its move set.
  const harrier = enemyModule.createEnemy('harrier', 0, 0, rig(), bounds);
  harrier.hp = harrier.maxHp;
  const phaseDamage = Math.ceil(harrier.maxHp * 0.5);
  assert.equal(enemyModule.strikeEnemy(harrier, phaseDamage, 1, 0, 1, false, 0), 'hit');
  assert.ok(harrier.hp > 0 && harrier.hp <= harrier.maxHp * 0.5, 'harrier is below half health');
  assert.equal(harrier.didSummon, true, 'harrier enters phase 2');
  assert.equal(harrier.cue, 'roar', 'phase 2 is announced');
  harrier.state = 'patrol';
  harrier.stateT = 2;
  enemyModule.updateEnemy(harrier, 1 / 60, 1, 0, [], true, false, 0, 1);
  assert.ok(['slam', 'nova', 'charge'].includes(harrier.teleKind), 'phase 2 uses its close-range move set');

  // Charger: a frontal hit while charging clangs off, a piercing hit lands.
  const charger = enemyModule.createEnemy('charger', 0, 0, rig(), bounds);
  charger.state = 'charge';
  charger.facingX = 1;
  charger.facingZ = 0;
  charger.invuln = 0;
  const chargerHp = charger.hp;
  assert.equal(enemyModule.strikeEnemy(charger, 2, 1, 0, 1, false, 0), 'no', 'blocked frontal hit');
  assert.equal(charger.cue, 'block', 'charger raises its block');
  assert.equal(charger.hp, chargerHp, 'blocked hit deals no damage');
  charger.invuln = 0;
  assert.equal(enemyModule.strikeEnemy(charger, 2, 1, 0, 1, true, 0), 'hit', 'piercing hit bypasses the block');
  assert.ok(charger.hp < chargerHp, 'piercing hit deals damage');

  // Burrower: the update starts a burrow telegraph when the player is in reach.
  const burrower = enemyModule.createEnemy('burrower', 0, 0, rig(), bounds);
  burrower.state = 'patrol';
  burrower.stateT = 2;
  enemyModule.updateEnemy(burrower, 1 / 60, 1, 0, [], true, false, 0, 1);
  assert.equal(burrower.state, 'tele', 'burrower telegraphs');
  assert.equal(burrower.teleKind, 'burrow', 'the telegraph is a burrow');

  // Splitter: dying in a live room really leaves its brood behind.
  assert.equal(h.e2e.teleport('saltglass-cache', 0, 0), true);
  h.step(2);
  assert.ok(h.pk.enemies().some((foe) => foe.kind === 'splitter'), 'the cache spawns a splitter');
  h.e2e.defeatAll();
  const brood = h.pk.enemies().filter((foe) => foe.kind === 'mite');
  assert.ok(brood.length >= 2, 'the splitter produces mite children on death');
});

test('Content::test_gear_save_and_build', () => {
  assert.deepEqual(gear.readGear(null), { dashStrike: false, charmSlot: false });
  assert.deepEqual(gear.readGear({ dashStrike: true, charmSlot: 'no' }), { dashStrike: true, charmSlot: false });
  const granted = gear.grantGear(gear.EMPTY_GEAR, 'dash-strike');
  assert.equal(granted.dashStrike, true);
  assert.equal(gear.grantGear(granted, 'dash-strike'), granted, 'granting twice keeps the same flags object when already owned');
  const both = gear.grantGear(granted, 'charm-slot');
  assert.deepEqual(both, { dashStrike: true, charmSlot: true });
  assert.equal(gear.GEAR_PLACEMENTS['gale-loft'].id, 'dash-strike');
  assert.equal(gear.GEAR_PLACEMENTS['saltglass-cache'].id, 'charm-slot');

  const upgrades = {
    vitality: 0, keenEdge: 0, swiftBoots: 0, arcaneQuiver: 0, aegisWard: 0, focusDrill: 0, oathBrand: 0,
  };
  const plain = relics.computeBuildStats([], { upgrades, gear: gear.EMPTY_GEAR });
  const dressed = relics.computeBuildStats([], { upgrades, gear: both });
  assert.equal(plain.dashStrike, false);
  assert.equal(dressed.dashStrike, true);
  assert.equal(dressed.maxHpBonus, plain.maxHpBonus + 1);
  assert.equal(dressed.roomShields, plain.roomShields + 1);
});
