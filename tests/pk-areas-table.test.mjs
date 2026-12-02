// O4: every per-area fact lives on its AREAS row; the old per-area tables are derived from it.
// Behaviour pin: the derived tables must equal the values the game shipped with before the collapse.
import { test } from 'node:test';
import assert from 'node:assert/strict';

const { AREAS } = await import('../src/content/areas.ts');
const P = await import('../src/pacing.ts');
const S = await import('../src/sound/score.ts');
const ST = await import('../src/content/story.ts');
const AC = await import('../src/achievements.ts');
const D = await import('../src/areadress.ts');
const C = await import('../src/core/contentcheck.ts');

const BEFORE = {"ids":["courtyard","cloister","well","forge","crypt","rookery","belfry","sanctum","sanctuary","vault","gauntlet","cinder-foundry","cinder-cooling","cinder-cache","sunken-undercroft","sunken-mosaic","sunken-cache","bell-spire","bell-chapel","bell-cache","ossuary-garden","ossuary-memorial","ossuary-cache","gale-aerie","gale-loft","saltglass-cache"],"intensity":{"courtyard":0.15,"cloister":0.22,"well":0.05,"forge":0.38,"crypt":0.35,"rookery":0.72,"belfry":0.75,"sanctum":1,"sanctuary":0.05,"vault":0.18,"gauntlet":0.78,"cinder-foundry":0.55,"cinder-cooling":0.03,"cinder-cache":0.5,"sunken-undercroft":0.38,"sunken-mosaic":0.02,"sunken-cache":0.45,"bell-spire":0.85,"bell-chapel":0.04,"bell-cache":0.48,"ossuary-garden":0.4,"ossuary-memorial":0.01,"ossuary-cache":0.52,"gale-aerie":0.68,"gale-loft":0.07,"saltglass-cache":0.44},"rest":["sanctuary","bell-chapel","well","cinder-cooling","sunken-mosaic","ossuary-memorial","gale-loft"],"cards":{"courtyard":{"title":"Sunlit Courtyard","subtitle":"Allied banners stir around the old sundial"},"cloister":{"title":"Flooded Cloister","subtitle":"The drowned bell tolls beneath still water"},"well":{"title":"Moonwell","subtitle":"Moonlight gathers in a pact-deep pool"},"forge":{"title":"Magma Forge","subtitle":"A crucible rains fire over the anvils"},"crypt":{"title":"Ash Crypt","subtitle":"An ash-sealed king dreams beneath stone"},"rookery":{"title":"Lantern Rookery","subtitle":"Lantern rooks watch from their high perch"},"belfry":{"title":"Chain Belfry","subtitle":"Broken chains silence the great carillon"},"sanctum":{"title":"Sovereign's Sanctum","subtitle":"The obsidian throne waits beyond the chains"},"sanctuary":{"title":"Lantern Sanctuary","subtitle":"An evergreen hearth keeps the dark at bay"},"vault":{"title":"Plate Vault","subtitle":"Four sun plates guard a hidden promise"},"gauntlet":{"title":"Obsidian Gauntlet","subtitle":"Blades of obsidian line the trial arcade"},"cinder-foundry":{"title":"Cinder Foundry","subtitle":"Cinder hammers fall in a fiery cascade"},"cinder-cooling":{"title":"Cooling Gallery","subtitle":"Warm crucibles rest in a verdant garden"},"cinder-cache":{"title":"Ember Reliquary","subtitle":"A hidden ember glows behind the cinders"},"sunken-undercroft":{"title":"Sunken Undercroft","subtitle":"A sunken saint keeps vigil in the nave"},"sunken-mosaic":{"title":"Tide Mosaic","subtitle":"The tide holds a mosaic beneath its glass"},"sunken-cache":{"title":"Pearl Airlock","subtitle":"Pearls mark a pocket of borrowed air"},"bell-spire":{"title":"Bell Chain Spire","subtitle":"A chain skybridge crosses the open clouds"},"bell-chapel":{"title":"Silent Clapper Chapel","subtitle":"A silent clapper hangs in candlelight"},"bell-cache":{"title":"Cloudbound Rope Cache","subtitle":"Coiled ropes rest above the drifting clouds"},"ossuary-garden":{"title":"Ossuary Garden","subtitle":"Boneflowers bloom in the quiet conservatory"},"ossuary-memorial":{"title":"White Root Memorial","subtitle":"White roots cradle the names of the lost"},"ossuary-cache":{"title":"Marrow Glass Cache","subtitle":"Marrow glass glimmers around a hidden cache"},"gale-aerie":{"title":"Gale Aerie","subtitle":"A stormglass nest hangs in the open wind"},"gale-loft":{"title":"Windrelight Loft","subtitle":"A quiet desk keeps the gale dash ready"},"saltglass-cache":{"title":"Saltglass Cache","subtitle":"Saltglass hides a locket behind the hook"}},"theme":{"courtyard":"courtyard","cloister":"cloister","well":"well","forge":"forge","crypt":"crypt","rookery":"rookery","belfry":"belfry","sanctum":"sanctum","sanctuary":"sanctuary","vault":"vault","gauntlet":"gauntlet","cinder-foundry":"courtyard","cinder-cooling":"courtyard","cinder-cache":"courtyard","sunken-undercroft":"courtyard","sunken-mosaic":"courtyard","sunken-cache":"courtyard","bell-spire":"courtyard","bell-chapel":"courtyard","bell-cache":"courtyard","ossuary-garden":"courtyard","ossuary-memorial":"courtyard","ossuary-cache":"courtyard","gale-aerie":"gale-aerie","gale-loft":"gale-loft","saltglass-cache":"saltglass-cache"},"total":26,"unknownTheme":"courtyard"};

test('AreasTable::test_every_area_resolves_card_intensity_theme_and_dress', () => {
  for (const a of AREAS) {
    const card = ST.AREA_CARDS[a.id];
    assert.ok(card && card.title === a.title && card.subtitle.length > 0, a.id + ' has a card titled like its row');
    assert.equal(typeof P.INTENSITY[a.id], 'number', a.id + ' has an intensity');
    assert.ok(S.THEMES[S.themeFor(a.id).id], a.id + ' resolves a theme (default: courtyard)');
    const dress = D.AREA_DRESS[a.id];
    assert.ok(dress === undefined || typeof dress.bg === 'number', a.id + ' dress is an override or the room-kind default');
  }
  const ids = new Set(AREAS.map((a) => a.id));
  for (const t of [D.AREA_DRESS, D.AREA_KITS, D.AREA_SQUADS]) for (const k of Object.keys(t)) assert.ok(ids.has(k), 'dress table key ' + k + ' is an area');
});

test('AreasTable::test_rows_are_the_single_source', () => {
  for (const a of AREAS) {
    assert.equal(a.intensity, P.INTENSITY[a.id], a.id + ' intensity comes from its row');
    assert.equal(a.rest === true, P.REST_AREAS.includes(a.id), a.id + ' rest flag comes from its row');
    assert.equal(a.subtitle, ST.AREA_CARDS[a.id].subtitle, a.id + ' card subtitle comes from its row');
  }
  assert.equal(AC.AREA_TOTAL, AREAS.length, 'AREA_TOTAL is the row count');
});

test('AreasTable::test_derived_tables_match_shipped_values', () => {
  assert.deepEqual(AREAS.map((a) => a.id), BEFORE.ids);
  assert.deepEqual({ ...P.INTENSITY }, BEFORE.intensity);
  assert.deepEqual([...P.REST_AREAS].sort(), [...BEFORE.rest].sort());
  assert.deepEqual(JSON.parse(JSON.stringify(ST.AREA_CARDS)), BEFORE.cards);
  for (const a of AREAS) assert.equal(S.themeFor(a.id).id, BEFORE.theme[a.id], a.id + ' plays the same theme');
  assert.equal(S.themeFor('nowhere').id, BEFORE.unknownTheme, 'unknown ids keep the courtyard default');
  assert.equal(AC.AREA_TOTAL, BEFORE.total);
});

function bundleWith(mutate) {
  const b = C.buildContentBundle();
  const areas = AREAS.map((a) => ({ ...a, links: [...a.links] }));
  mutate(areas);
  return { ...b, areas };
}

test('AreasTable::test_contentcheck_is_clean_on_shipped_content', () => {
  assert.deepEqual(C.validateContent(C.buildContentBundle()), []);
});

test('AreasTable::test_contentcheck_flags_missing_card', () => {
  const issues = C.validateContent(bundleWith((areas) => { delete areas[1].subtitle; }));
  assert.ok(issues.some((i) => i.includes(AREAS[1].id) && /card/.test(i)), issues.join('; '));
});

test('AreasTable::test_contentcheck_flags_unknown_theme', () => {
  const issues = C.validateContent(bundleWith((areas) => { areas[2].theme = 'no-such-theme'; }));
  assert.ok(issues.some((i) => i.includes(AREAS[2].id) && /theme/.test(i)), issues.join('; '));
});

test('AreasTable::test_contentcheck_flags_duplicate_map_cell', () => {
  const issues = C.validateContent(bundleWith((areas) => { areas[3] = { ...areas[3], col: areas[0].col, row: areas[0].row }; }));
  assert.ok(issues.some((i) => /map cell/.test(i)), issues.join('; '));
});

test('AreasTable::test_contentcheck_flags_missing_intensity', () => {
  const issues = C.validateContent(bundleWith((areas) => { delete areas[4].intensity; }));
  assert.ok(issues.some((i) => i.includes(AREAS[4].id) && /intensity/.test(i)), issues.join('; '));
});
