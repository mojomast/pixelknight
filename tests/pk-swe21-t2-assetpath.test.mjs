import test from 'node:test';
import assert from 'node:assert/strict';
import { pxPath, normalizePxPath } from '../src/core/assetpath.ts';

test('SWE21-T2: pxPath stays unchanged', () => {
  assert.equal(pxPath('./', 'hero.png'), './px/hero.png');
  assert.equal(pxPath('/pixelknight/', 'tiles/floor.png'), '/pixelknight/px/tiles/floor.png');
});

test('SWE21-T2: normalizePxPath normalizes base and path slashes and prefixes', () => {
  assert.equal(normalizePxPath('/pixelknight', 'hero.png'), '/pixelknight/px/hero.png');
  assert.equal(normalizePxPath('/pixelknight///', '/hero.png'), '/pixelknight/px/hero.png');
  assert.equal(normalizePxPath('./', './px/tiles//floor.png'), './px/tiles/floor.png');
  assert.equal(normalizePxPath('  /app/  ', '  px/ui///icon.png  '), '/app/px/ui/icon.png');
  assert.equal(normalizePxPath('', 'px/hero.png'), 'px/hero.png');
  assert.equal(normalizePxPath('res://', '/px/sprites//knight.png'), 'res://px/sprites/knight.png');
});
