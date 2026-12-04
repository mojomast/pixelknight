import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  FIRST_FRAME_MS,
  machineClass,
  judgeCell,
  renderMatrix,
} from '../scripts/render-matrix/report.mjs';

function goodCell(overrides = {}) {
  return {
    backend: 'webgpu',
    tier: 'low',
    booted: true,
    actualBackend: 'WebGPU',
    consoleErrors: [],
    firstFrameMs: 1200,
    frameMs: [16, 17, 18],
    gradeDiff: 0.5,
    screenshot: 'webgpu-low.png',
    ...overrides,
  };
}

test('#120 machineClass classifies renderer strings', () => {
  assert.equal(
    machineClass('Chrome/158.0.8127.107 · ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero)), SwiftShader driver)'),
    'software',
  );
  assert.equal(machineClass('ANGLE (Mesa, llvmpipe (LLVM 15.0.7, 256 bits), OpenGL 4.5)'), 'software');
  assert.equal(machineClass('softpipe'), 'software');
  assert.equal(machineClass('Software Rasterizer'), 'software');
  assert.equal(machineClass('Microsoft Basic Render Driver'), 'software');
  assert.equal(machineClass('ANGLE (NVIDIA GeForce RTX 4090 Direct3D11 vs_5_0 ps_5_0)'), 'hardware');
  assert.equal(machineClass('Apple M2'), 'hardware');
  assert.equal(machineClass(null), 'unknown');
  assert.equal(machineClass(undefined), 'unknown');
  assert.equal(machineClass(''), 'unknown');
  // run.mjs emits 'unknown renderer' when the renderer read fails; that is not hardware.
  assert.equal(machineClass('Chrome/158.0.8127.107 · unknown renderer'), 'unknown');
  assert.equal(machineClass('unknown Chrome · unknown renderer'), 'unknown');
  assert.equal(machineClass('   '), 'unknown');
});

test('#120 first frame is judged on hardware', () => {
  assert.deepEqual(FIRST_FRAME_MS, { hardware: 3000, software: null });

  const slow = judgeCell(goodCell({ firstFrameMs: 4500 }), { machineClass: 'hardware' });
  assert.equal(slow.pass, false);
  assert.equal(slow.checks.firstFrame, false);
  assert.match(slow.reasons.join('; '), /first frame 4500 ms, max 3000 ms/);

  const fast = judgeCell(goodCell({ firstFrameMs: 2900 }), { machineClass: 'hardware' });
  assert.equal(fast.pass, true);
  assert.equal(fast.checks.firstFrame, true);
  assert.deepEqual(fast.reasons, []);

  const unknown = judgeCell(goodCell({ firstFrameMs: 4500 }), { machineClass: 'unknown' });
  assert.equal(unknown.pass, false);
  assert.equal(unknown.checks.firstFrame, false);

  const defaultClass = judgeCell(goodCell({ firstFrameMs: 4500 }));
  assert.equal(defaultClass.pass, false);
  assert.equal(defaultClass.checks.firstFrame, false);
});

test('#120 first frame is not judged on software', () => {
  const slow = judgeCell(goodCell({ firstFrameMs: 4500 }), { machineClass: 'software' });
  assert.equal(slow.pass, true);
  assert.equal('firstFrame' in slow.checks, false);
  assert.doesNotMatch(slow.reasons.join('; '), /first frame/);

  const missing = judgeCell(goodCell({ firstFrameMs: null }), { machineClass: 'software' });
  assert.equal(missing.pass, true);
  assert.equal('firstFrame' in missing.checks, false);
  assert.doesNotMatch(missing.reasons.join('; '), /no first frame/);

  const withError = judgeCell(
    goodCell({ firstFrameMs: 4500, consoleErrors: ['boom'] }),
    { machineClass: 'software' },
  );
  assert.equal(withError.pass, false);
  assert.match(withError.reasons.join('; '), /1 console error\(s\), max 0/);
});

test('#120 rendered table names the machine class', () => {
  const softCell = judgeCell(
    goodCell({
      firstFrameMs: 4500,
      actualBackend: 'WebGPU',
    }),
    { machineClass: 'software' },
  );
  const softwareTable = renderMatrix([softCell], {
    measuredOn: 'Chrome · ANGLE (SwiftShader Device), SwiftShader driver',
  });
  assert.match(softwareTable, /^Machine class: software \(SwiftShader\) - first-frame limit applies to hardware only$/m);
  assert.match(softwareTable, /4500 \(software, not judged\)/);
  assert.ok(softwareTable.split('\n').some((line) => line.endsWith('| PASS |')));

  const hardCell = judgeCell(goodCell({ firstFrameMs: 4500 }), { machineClass: 'hardware' });
  const hardwareTable = renderMatrix([hardCell], {
    measuredOn: 'Chrome · ANGLE (NVIDIA GeForce RTX 4090 Direct3D11)',
  });
  assert.match(hardwareTable, /^Machine class: hardware - first frame must be < 3000 ms$/m);
  assert.doesNotMatch(hardwareTable, /\(software, not judged\)/);
  assert.match(hardwareTable, /FAIL: first frame 4500 ms, max 3000 ms/);
});
