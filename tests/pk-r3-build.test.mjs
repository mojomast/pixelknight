// R3 (#30): one build system. Spec: docs/pixel-knight/BUILD-SYSTEM.md.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  SKILL_TREE, ARCHETYPES, MIGRATION, RESPEC_FEE_RATE, skillById, spentPoints, respecFee, buySkill, respec,
  migrateLegacy, legacyUpgradesOf, newProfile,
} from '../src/build.ts';
import { META_UPGRADES, upgradeCost, defaultMeta } from '../src/meta.ts';
import { OATHS } from '../src/runmods.ts';

const REPO = join(import.meta.dirname, '..');
const doc = (f) => readFileSync(join(REPO, 'docs/pixel-knight', f), 'utf8');
const own = (...ids) => ({ ...newProfile(), points: 10000, skills: ids });

test('Migration::every one of the 7 old meta upgrades has a named disposition', () => {
  assert.equal(META_UPGRADES.length, 7);
  assert.deepEqual(MIGRATION.map((m) => m.key).sort(), META_UPGRADES.map((u) => u.key).sort());
  for (const m of MIGRATION) {
    assert.ok(['converted', 'removed'].includes(m.disposition), `${m.key}: disposition is explicit, not "keep"`);
    assert.ok(m.note.length > 10, `${m.key}: has a reason`);
    const def = META_UPGRADES.find((u) => u.key === m.key);
    if (m.disposition === 'converted') {
      assert.equal(m.nodes.length, def.maxRank, `${m.key}: one node per rank`);
      m.nodes.forEach((id, i) => {
        const n = skillById(id);
        assert.ok(n, `${id} exists`);
        assert.equal(n.cost, upgradeCost(def, i), `${id} costs what rank ${i + 1} of ${m.key} cost`);
        assert.deepEqual(n.legacy, { key: m.key, rank: i + 1 });
      });
    } else assert.deepEqual(m.nodes, []);
  }
  // the migration table in the doc names each one too
  const d = doc('BUILD-SYSTEM.md');
  for (const u of META_UPGRADES) assert.ok(d.includes('`' + u.key + '`'), `doc table names ${u.key}`);
});

test('Tree::the tree is today\'s shop, one node per rank, 905 points, same prices', () => {
  assert.equal(SKILL_TREE.length, 17);
  assert.equal(SKILL_TREE.reduce((a, n) => a + n.cost, 0), 905);
  const legacyTotal = META_UPGRADES.reduce((a, d) => a + Array.from({ length: d.maxRank }, (_, r) => upgradeCost(d, r)).reduce((x, y) => x + y, 0), 0);
  assert.equal(legacyTotal, 905);
  assert.equal(new Set(SKILL_TREE.map((n) => n.id)).size, 17, 'ids are unique');
  for (const n of SKILL_TREE) if (n.requires) assert.ok(skillById(n.requires), `${n.id} requires a real node`);
  assert.deepEqual([...new Set(SKILL_TREE.map((n) => n.branch))].sort(), ['edge', 'iron', 'vow', 'wind']);
});

test('Archetypes::the four oaths become four archetypes with identical numbers', () => {
  assert.deepEqual(ARCHETYPES.map((a) => a.id), OATHS.map((o) => o.id));
  for (const a of ARCHETYPES) {
    const o = OATHS.find((x) => x.id === a.id);
    assert.equal(a.name, o.name);
    assert.equal(a.damageMult, o.damageMult);
    assert.equal(a.scoreMult, o.scoreMult);
    assert.equal(a.shardMult, o.shardMult);
    assert.equal(a.hpPenalty, o.hpPenalty);
  }
});

test('Buy::prerequisites, points, ownership and the archetype gate', () => {
  const p = { ...newProfile(), points: 1000 };
  assert.equal(buySkill(p, 'nope').reason, 'unknown');
  assert.equal(buySkill(p, 'iron.vitality-2').reason, 'locked');
  assert.equal(buySkill({ ...p, points: 24 }, 'iron.vitality-1').reason, 'points');
  const a = buySkill(p, 'iron.vitality-1');
  assert.ok(a.ok);
  assert.equal(a.profile.points, 975);
  assert.deepEqual(a.profile.skills, ['iron.vitality-1']);
  assert.equal(p.points, 1000, 'input is not mutated');
  assert.equal(buySkill(a.profile, 'iron.vitality-1').reason, 'owned');
  assert.ok(buySkill(a.profile, 'iron.vitality-2').ok);
  assert.equal(buySkill(p, 'vow.steady-1').reason, 'archetype');
  assert.ok(buySkill({ ...p, archetype: 'glass' }, 'vow.steady-1').ok);
});

test('Respec::returns spent points at the documented fee (10 %, rounded up, taken from the refund)', () => {
  assert.equal(RESPEC_FEE_RATE, 0.1);
  assert.equal(respecFee(0), 0);
  assert.equal(respecFee(25), 3);
  assert.equal(respecFee(100), 10);
  assert.equal(respecFee(905), 91);
  let p = { ...newProfile(), points: 200 };
  for (const id of ['iron.vitality-1', 'iron.vitality-2', 'edge.keen-1']) p = buySkill(p, id).profile;
  const spent = 25 + 50 + 30;
  assert.equal(spentPoints(p), spent);
  assert.equal(p.points, 200 - spent);
  const r = respec(p);
  assert.equal(r.fee, 11);
  assert.equal(r.refund, spent - 11);
  assert.deepEqual(r.profile.skills, []);
  assert.equal(r.profile.points, 200 - spent + (spent - 11), 'balance = before + refund');
  assert.equal(r.profile.points, 200 - 11, 'the only loss is the fee');
  assert.equal(r.profile.archetype, 'unbound');
  assert.equal(respec(p, 'swarm').profile.archetype, 'swarm', 'respec may pick an archetype');
  assert.equal(respec(p, 'bogus').profile.archetype, 'unbound', 'unknown archetype is ignored');
  const free = respec({ ...newProfile(), points: 7 });
  assert.deepEqual([free.fee, free.refund, free.profile.points], [0, 0, 7]);
  // float-safe: 30 * 0.1 and 70 * 0.1 are not exact in binary
  assert.equal(respecFee(30), 3);
  assert.equal(respecFee(70), 7);
  assert.equal(respecFee(31), 4);
});

test('Respec::a gated skill is dropped with the rest when the archetype changes', () => {
  let p = { ...newProfile(), archetype: 'glass', points: 500 };
  p = buySkill(p, 'vow.steady-1').profile;
  const r = respec(p, 'greed');
  assert.deepEqual(r.profile.skills, []);
  assert.equal(r.profile.archetype, 'greed');
});

test('Migration::old rank records convert one for one and back, losing no points', () => {
  const keys = META_UPGRADES.map((u) => u.key);
  const cases = [defaultMeta().upgrades, Object.fromEntries(META_UPGRADES.map((u) => [u.key, u.maxRank]))];
  for (let i = 0; i < 40; i++) cases.push(Object.fromEntries(META_UPGRADES.map((u) => [u.key, (i * 7 + keys.indexOf(u.key) * 3) % (u.maxRank + 1)])));
  for (const ranks of cases) {
    const skills = migrateLegacy(ranks);
    const legacySpent = META_UPGRADES.reduce((a, d) => a + Array.from({ length: ranks[d.key] }, (_, r) => upgradeCost(d, r)).reduce((x, y) => x + y, 0), 0);
    assert.equal(spentPoints({ ...newProfile(), skills }), legacySpent);
    assert.deepEqual(legacyUpgradesOf(skills), ranks);
  }
  assert.deepEqual(migrateLegacy({ ...defaultMeta().upgrades, vitality: 99 }), ['iron.vitality-1', 'iron.vitality-2', 'iron.vitality-3'], 'ranks clamp to maxRank');
  assert.deepEqual(migrateLegacy({}), [], 'a missing record migrates to nothing');
});

test('Glossary::one currency and one progression vocabulary are defined', () => {
  const g = doc('GLOSSARY.md');
  for (const w of ['Archetype', 'Skill point', 'Skill tree', 'Respec', 'Gear']) assert.match(g, new RegExp(`\\*\\*[^*]*${w}[^*]*\\*\\*`), `GLOSSARY defines ${w}`);
  assert.match(g, /BUILD-SYSTEM\.md/);
  const d = doc('BUILD-SYSTEM.md');
  for (const w of ['archetype', 'skill point', 'respec', 'gear']) assert.ok(d.toLowerCase().includes(w));
  for (const h of ['## 1. One system, one vocabulary', '## 6. Migration table', '## 7. Decisions for the owners']) assert.ok(d.includes(h), h);
  assert.match(d, /\*\*905\*\*/);
  assert.match(doc('README.md'), /BUILD-SYSTEM\.md/);
});

test('Glossary::currency wording matches MECHANICS.md section 7 (shard = adventure currency, skill point = banked profile currency)', () => {
  const g = doc('GLOSSARY.md');
  const b = doc('BUILD-SYSTEM.md');
  const m = doc('MECHANICS.md');
  assert.match(m, /\*\*Shard\*\* \| the adventure currency/);
  assert.match(b, /\| \*\*Shard\*\* \| the adventure currency/);
  assert.match(b, /\| \*\*Skill point\*\* \| the banked profile currency that buys skills and pays the respec fee/);
  assert.match(g, /\*\*Skill point\.\*\* The banked profile currency that buys skills and pays the respec fee/);
  assert.ok(!/the one currency that buys/.test(g + b), 'skill point is not the shard');
  assert.match(b, /\*\*Adventure\*\*/);
  assert.match(b, /## 4\. Respec\n\nRespec at a shrine/, 'respec is at a shrine');
  assert.ok(!/pick any archetype/.test(b), 'respec does not change the archetype');
  assert.match(g, /\*\*Respec\.\*\* A refund of every spent skill at a shrine/);
  assert.match(g, /changed only between adventures/, 'the archetype rule is in the glossary');
});
