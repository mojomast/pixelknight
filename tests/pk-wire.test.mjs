// Approved test (coordinator). Audio wiring + combat level for Pixel Knight.
// O2: the wiring tests run the real game headless (tests/harness/) instead of reading the game source. Run:
//   node --experimental-strip-types --test tests/pk-wire.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bootApp, bootGame } from './harness/game.mjs';

const { combatLevel } = await import('../src/sound/cues.ts');

test('Wire::test_combat_level', () => {
  const base = { awakeFoes: 0, bossActive: false, nearestFoe: Infinity, playerHpFrac: 1 };
  assert.equal(combatLevel(base), 0);
  assert.equal(combatLevel({ ...base, awakeFoes: 2, nearestFoe: 14 }), 1);
  assert.equal(combatLevel({ ...base, awakeFoes: 2, nearestFoe: 4 }), 2);
  assert.equal(combatLevel({ ...base, awakeFoes: 1, nearestFoe: 40, bossActive: true }), 3);
  assert.equal(combatLevel({ ...base, awakeFoes: 1, nearestFoe: 14, playerHpFrac: 0.2 }), 2, 'low health raises tension');
});

// Behaviour: playing a run drives the audio port. Music follows the area, the mixer is
// ticked every frame, combat intensity comes from combatLevel(), pause and the two volume
// controls reach the bus, and each of the five stingers fires at its moment (clear, secret,
// grant, boss, death).
test('Wire::test_game_drives_audio', async () => {
  const h = await bootGame();
  h.game.startRun('WIRE');
  h.step(10);
  await h.clearScreens();
  assert.ok(h.audio('setArea').some((c) => c.args[0] === 'courtyard'), 'run start sets the courtyard theme');

  const ticks = h.count('tick', 'audio');
  h.step(30);
  assert.ok(h.count('tick', 'audio') >= ticks + 30, 'audio.tick runs every frame');
  assert.ok(h.audio('tick').every((c) => c.args[0] >= 0 && c.args[0] < 1), 'ticked with the frame delta');

  h.game.requestPause();
  assert.deepEqual(h.audio('setPaused').at(-1).args, [true], 'pause reaches the bus');
  h.game.resume();
  assert.deepEqual(h.audio('setPaused').at(-1).args, [false], 'resume reaches the bus');
  h.game.setMusicVolume(0.25);
  assert.deepEqual(h.audio('setMusicVolume').at(-1).args, [0.25]);
  h.game.setSfxVolume(0.4);
  assert.deepEqual(h.audio('setSfxVolume').at(-1).args, [0.4]);

  h.e2e.teleport('belfry', 0, 2);
  h.step(240);
  assert.ok(h.audio('setIntensity').some((c) => c.args[0] === 3), 'a boss fight drives the top level');
  await h.collectLore('courtyard');
  assert.ok(await h.waitForDeath(), 'the knight can fall');
  await h.playToEnd();
  assert.ok(h.e2e.state().ended, 'the quest line reaches the ending');

  assert.ok(h.count('combatLevel') > 0, 'combat intensity is computed with combatLevel');
  const levels = new Set(h.audio('setIntensity').map((c) => c.args[0]));
  for (const l of levels) assert.ok([0, 1, 2, 3].includes(l), 'intensity is a combat level: ' + l);
  assert.ok(new Set(h.audio('setArea').map((c) => c.args[0])).size >= 5, 'music follows the areas visited');
  const stingers = new Set(h.audio('stinger').map((c) => c.args[0]));
  for (const k of ['clear', 'secret', 'grant', 'boss', 'death']) assert.ok(stingers.has(k), `no ${k} stinger`);
});

// Behaviour: the settings sliders in index.html move the music and SFX buses through the real
// HUD (src/hud.ts) and game, as in the browser.
test('Wire::test_settings_have_music_and_sfx', async () => {
  const h = await bootApp();
  assert.equal(h.byId('set-music')?.tagName, 'INPUT', 'settings music slider');
  assert.equal(h.byId('set-sfx')?.tagName, 'INPUT', 'settings sfx slider');
  h.input('set-music', 30);
  assert.deepEqual(h.audio('setMusicVolume').at(-1).args, [0.3], 'onSetMusicVolume reaches the bus');
  h.input('set-sfx', 45);
  assert.deepEqual(h.audio('setSfxVolume').at(-1).args, [0.45], 'onSetSfxVolume reaches the bus');
});
