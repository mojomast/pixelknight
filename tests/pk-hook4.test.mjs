// Approved test (coordinator, wave 4 wiring). Run:
//   node --experimental-strip-types --test tests/pk-hook4.test.mjs
// O2: these run the real game headless (tests/harness/) instead of reading source files.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bootApp, bootGame, harnessImport } from './harness/game.mjs';

const SETTINGS_KEY = 'pixel-knight-neon-settings-v1';
const FOG_KEY = 'pixel-knight-neon-map-fog-v1';
const MARKER_KEY = 'pixel-knight-neon-map-markers-v1';
const key = (h, type, code) => globalThis.window.dispatchEvent(new globalThis.KeyboardEvent(type, { code, key: code }));
const tap = (h, code, frames = 2) => { key(h, 'keydown', code); h.step(frames); key(h, 'keyup', code); h.step(1); };

// Behaviour: settings, map and quality-of-life systems are live in a run. Stored settings are
// parsed at boot and applied (palette and text scale to the page, quest tracker and damage
// numbers toggles honoured); a change from the settings menu is applied and saved; the map fog
// reveals and persists; map pins persist; fast travel between visited shrines is checked by
// canTravel and moves the knight; the minimap draws; damage numbers, autosave and its
// indicator run; prompt glyphs follow the detected pad.
test('Wire4::test_game_wires_settings_map_and_qol', async () => {
  const S = await import('../src/settings.ts');
  const stored = { ...S.defaultSettings(), palette: 'deuteranopia', textSize: 'large', damageNumbers: false, questTracker: false };
  const h = await bootGame({ storage: { [SETTINGS_KEY]: S.serializeSettings(stored), [MARKER_KEY]: '{not json' } });
  assert.ok(h.called('parseSettings').some((c) => c.args[0] === S.serializeSettings(stored)), 'stored settings are parsed');
  const root = h.env.document.documentElement.style;
  assert.equal(root.getPropertyValue('--pk-danger'), S.PALETTES.deuteranopia.danger, 'palette from PALETTES');
  assert.equal(root.getPropertyValue('--pk-text-scale'), String(S.TEXT_SCALE.large), 'text size from TEXT_SCALE');
  assert.ok(h.env.document.body.classList.contains('quest-off'), 'quest tracker toggle honoured');
  assert.ok(h.count('new SettingsMenu') > 0 && h.count('new FogGrid') > 0 && h.count('new Minimap') > 0);
  assert.ok(h.count('new DamageNumbers') > 0 && h.count('new DamageLayer') > 0 && h.count('new AutoSave') > 0 && h.count('new SaveIndicator') > 0);
  assert.ok(h.called('MarkerSet.parse').some((c) => c.args[0] === '{not json'), 'map pins load through MarkerSet');

  h.game.startRun('QOL');
  h.step(10);
  await h.clearScreens();
  h.step(30);
  assert.equal(h.hud('quest').filter((c) => c.args[0] !== null).length, 0, 'tracker stays hidden while switched off');
  h.e2e.defeatAll();
  h.step(20);
  assert.ok(h.count('DamageLayer.render') > 0, 'damage layer renders each frame');
  assert.ok(h.called('DamageLayer.render').every((c) => c.args[0].length === 0), 'damage numbers follow the setting (off)');

  const onChange = h.called('new SettingsMenu')[0].args[0].onChange;
  onChange({ ...stored, damageNumbers: true, questTracker: true, palette: 'protanopia' });
  h.step(2);
  assert.equal(root.getPropertyValue('--pk-danger'), S.PALETTES.protanopia.danger, 'menu change applied live');
  assert.equal(h.env.document.body.classList.contains('quest-off'), false);
  assert.equal(S.parseSettings(h.env.storage.getItem(SETTINGS_KEY)).palette, 'protanopia', 'menu change saved');
  assert.ok(h.count('serializeSettings') > 0);
  h.e2e.teleport('cloister', 0, 0);
  h.step(2);
  h.e2e.defeatAll();
  h.step(5);
  assert.ok(h.count('DamageNumbers.spawn') > 0, 'hits spawn damage numbers');
  assert.ok(h.called('DamageLayer.render').some((c) => c.args[0].length > 0), 'damage numbers follow the setting (on)');
  h.step(30);
  assert.ok(h.hud('quest').some((c) => c.args[0] !== null), 'tracker returns when switched on');

  assert.ok(h.count('FogGrid.reveal') > 0, 'walking reveals the map');
  assert.ok(h.env.storage.getItem(FOG_KEY), 'fog persisted');
  assert.ok(h.count('Minimap.draw') > 0, 'minimap draws');
  assert.ok(h.count('AutoSave.mark') > 0 && h.count('SaveIndicator.show') > 0, 'autosave marks and shows the indicator');

  // Fast travel: visit two shrines, open the map at one, travel to the other.
  const T = await import('../src/travel.ts');
  h.e2e.teleport('courtyard', 0, 0); h.e2e.defeatAll(); h.step(5); await h.clearScreens();
  h.e2e.teleport('cinder-cooling', 0, 0); h.e2e.defeatAll(); h.step(5); await h.clearScreens();
  tap(h, 'KeyM');
  assert.equal(h.pk.snap().mapOpen, true, 'the map opens');
  const buttons = h.env.document.querySelectorAll('.map-travel-btn');
  const target = T.TRAVEL_NODES.find((n) => n.area === 'courtyard');
  const btn = buttons.find((b) => b.textContent === target.name);
  assert.ok(btn, 'travel lists the visited shrine from TRAVEL_NODES');
  const pins = h.env.storage.getItem(MARKER_KEY);
  tap(h, 'KeyE');
  assert.notEqual(h.env.storage.getItem(MARKER_KEY), pins, 'E pins the room and the pin is saved');
  btn.click();
  h.step(90);
  assert.ok(h.called('canTravel').some((c) => c.args[0] === 'cooling-gallery' && c.args[1] === target.id), 'travel is checked by canTravel');
  assert.equal(h.e2e.state().area, 'courtyard', 'travel moves the knight');

  h.pk.injectPad({ buttons: Array(17).fill(false), axes: [0.9, 0, 0, 0] });
  h.step(5);
  h.pk.injectPad(null);
  assert.ok(h.called('detectScheme').some((c) => c.args[0] === 'virtual-standard'), 'pad scheme detected');
  assert.ok(h.count('glyphFor') > 0, 'prompts use glyphFor');
  for (const m of ['settings', 'settingsui', 'mapfog', 'travel', 'minimap', 'qol', 'qolui']) assert.ok(h.names(m).length > 0, 'game uses ' + m);
});

// Behaviour: input follows rebinds saved in settings; menus play the procedural UI sounds, which
// the Web Audio bus implements; cutscenes skip on a one-second hold (a tap only advances) and
// show the hold ring; the page's settings button opens the full settings menu.
test('Wire4::test_input_audio_and_cutscenes', async () => {
  const S = await import('../src/settings.ts');
  const binds = { ...S.defaultSettings().binds, attack: ['KeyZ'] };
  const h = await bootApp({ storage: { [SETTINGS_KEY]: S.serializeSettings({ ...S.defaultSettings(), binds }) } });
  assert.ok(h.called('Input.setBinds').some((c) => c.args[0].attack?.[0] === 'KeyZ'), 'input reads rebinds from settings');

  const opened = h.count('SettingsMenu.open');
  h.click('settings-btn');
  assert.equal(h.count('SettingsMenu.open'), opened + 1, 'a settings button opens the full settings menu');
  const ui = (n) => h.count(n, 'audio');
  const [m0, c0, b0] = [ui('uiMove'), ui('uiConfirm'), ui('uiBack')];
  h.press(15, 2);
  h.press(0, 2);
  h.press(9, 2);
  assert.ok(ui('uiMove') > m0 && ui('uiConfirm') > c0 && ui('uiBack') > b0, 'menu navigation plays uiMove / uiConfirm / uiBack');
  h.env.document.dispatchEvent(new globalThis.KeyboardEvent('keydown', { key: 'Escape', code: 'Escape' }));
  h.step(2);

  const { AudioBus } = await harnessImport('../../src/audio.ts');
  const bus = new AudioBus();
  for (const f of ['uiMove', 'uiConfirm', 'uiBack']) {
    assert.equal(typeof bus[f], 'function', 'procedural UI sound ' + f);
    assert.doesNotThrow(() => bus[f](), f + ' is safe before the audio device starts');
  }

  h.click('play-btn');
  h.step(10);
  await h.flush();
  assert.equal(h.mode(), 'screen', 'the intro cutscene is up');
  key(h, 'keydown', 'Enter');
  h.step(12);
  assert.ok(h.env.document.querySelector('.pk-qol-hold-ring'), 'holding shows the hold ring');
  key(h, 'keyup', 'Enter');
  h.step(2);
  await h.flush();
  assert.equal(h.mode(), 'screen', 'a short tap does not skip the cutscene');
  key(h, 'keydown', 'Enter');
  h.step(75);
  await h.flush();
  key(h, 'keyup', 'Enter');
  h.step(2);
  await h.flush();
  assert.notEqual(h.mode(), 'screen', 'a one-second hold skips the cutscene');

  h.step(30);
  await h.clearScreens();
  const swings = h.count('swing', 'audio');
  tap(h, 'KeyZ', 3);
  h.step(10);
  assert.ok(h.count('swing', 'audio') > swings, 'the rebound key attacks');
});
