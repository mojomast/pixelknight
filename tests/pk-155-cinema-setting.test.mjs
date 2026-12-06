// Card #155 LETTERBOX slice 2a: the cinema-mode setting (off by default, persisted, survives reload).
// Run: node --experimental-strip-types --test tests/pk-155-cinema-setting.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

import { defaultSettings, parseSettings, serializeSettings } from '../src/settings.ts';

const here = dirname(fileURLToPath(import.meta.url));

test('CinemaSetting::test_off_by_default', () => {
  assert.equal(defaultSettings().cinemaMode, false);
});

test('CinemaSetting::test_old_save_parses_off', () => {
  assert.equal(parseSettings('{"v":1,"shake":false}').cinemaMode, false);
  assert.equal(parseSettings('{"v":1,"shake":false}').shake, false);
});

test('CinemaSetting::test_survives_reload', () => {
  const on = { ...defaultSettings(), cinemaMode: true };
  assert.equal(parseSettings(serializeSettings(on)).cinemaMode, true);
});

test('CinemaSetting::test_malformed_value_falls_back', () => {
  assert.equal(parseSettings('{"cinemaMode":"yes"}').cinemaMode, false);
});

test('CinemaSetting::test_toggle_in_display_panel', () => {
  const src = readFileSync(resolve(here, '../src/settingsui.ts'), 'utf8');
  assert.match(src, /addToggle\(panel, 'cinemaMode', 'Cinema mode — widescreen letterbox \(2\.39:1\), HUD in the bars'\)/);
});
