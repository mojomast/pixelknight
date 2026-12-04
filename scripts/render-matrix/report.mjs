export const BACKENDS = ['webgpu', 'webgl2'];
export const TIERS = ['low', 'medium', 'high', 'ultra'];

export const FIRST_FRAME_MS = {
  hardware: 3000,
  software: null,
};

export const THRESHOLDS = {
  firstFrameMs: FIRST_FRAME_MS.hardware,
  maxConsoleErrors: 0,
  minGradeDiff: 0.02,
};

const SOFTWARE_RENDERER = /swiftshader|llvmpipe|softpipe|software|microsoft basic render/i;

export function machineClass(measuredOn) {
  if (measuredOn === null || measuredOn === undefined) return 'unknown';
  const text = String(measuredOn).trim();
  if (text === '') return 'unknown';
  if (SOFTWARE_RENDERER.test(text)) return 'software';
  // run.mjs writes 'unknown renderer' when the renderer read fails: that run cannot claim hardware.
  if (/unknown renderer/i.test(text)) return 'unknown';
  return 'hardware';
}

const EXPECTED_BACKEND = {
  webgpu: 'WebGPU',
  webgl2: 'WebGL2',
};

export function cells() {
  return BACKENDS.flatMap((backend) => TIERS.map((tier) => ({ backend, tier })));
}

export function summarizeFrames(msList) {
  const list = Array.isArray(msList) ? msList : [];
  const n = list.length;
  if (n === 0) return { n: 0, median: null, p95: null, mean: null };
  const sorted = [...list].sort((a, b) => a - b);
  const mid = Math.floor(n / 2);
  const median = n % 2 === 1 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
  const rank = Math.ceil(0.95 * n);
  const p95 = sorted[Math.max(1, Math.min(n, rank)) - 1];
  const mean = sorted.reduce((sum, value) => sum + value, 0) / n;
  return { n, median, p95, mean };
}

export function judgeCell(cell, { machineClass: cls = 'hardware' } = {}) {
  const frames = summarizeFrames(cell.frameMs);
  const consoleErrors = Array.isArray(cell.consoleErrors) ? cell.consoleErrors : [];
  const firstFrameMs = cell.firstFrameMs ?? null;
  const gradeDiff = cell.gradeDiff ?? null;
  const actualBackend = cell.actualBackend ?? null;
  const expectedBackend = EXPECTED_BACKEND[cell.backend];
  const software = cls === 'software';

  const checks = {
    boots: cell.booted === true,
    backend: actualBackend === expectedBackend,
    errors: consoleErrors.length <= THRESHOLDS.maxConsoleErrors,
    grade: gradeDiff !== null && gradeDiff >= THRESHOLDS.minGradeDiff,
  };
  if (!software) {
    checks.firstFrame = firstFrameMs !== null && firstFrameMs < FIRST_FRAME_MS.hardware;
  }

  const reasons = [];
  if (!checks.boots) reasons.push('did not boot');
  if (!checks.backend) {
    if (cell.backend === 'webgpu' && actualBackend === 'WebGL2') reasons.push('fell back to WebGL2');
    else reasons.push(`backend used ${actualBackend ?? 'none'}, expected ${expectedBackend}`);
  }
  if (!checks.errors) {
    reasons.push(`${consoleErrors.length} console error(s), max ${THRESHOLDS.maxConsoleErrors}`);
  }
  if (!software && !checks.firstFrame) {
    reasons.push(
      firstFrameMs === null
        ? 'no first frame'
        : `first frame ${firstFrameMs} ms, max ${FIRST_FRAME_MS.hardware} ms`,
    );
  }
  if (!checks.grade) {
    reasons.push(
      gradeDiff === null
        ? 'HD-2D grade not measured'
        : `HD-2D diff ${gradeDiff}, min ${THRESHOLDS.minGradeDiff}`,
    );
  }

  const pass = Object.values(checks).every(Boolean);
  return { ...cell, frames, checks, pass, reasons };
}

const formatMs = (value) => (value === null ? 'n/a' : String(Math.round(value * 100) / 100));
const formatFirst = (value) => (value === null ? 'n/a' : String(Math.round(value)));
const formatGrade = (cell) =>
  cell.gradeDiff === null || cell.gradeDiff === undefined
    ? 'n/a'
    : `${cell.checks.grade ? 'yes' : 'no'} (${(cell.gradeDiff * 100).toFixed(1)}%)`;

export function renderMatrix(judged, { measuredOn } = {}) {
  const cls = machineClass(measuredOn);
  const classLine =
    cls === 'software'
      ? 'Machine class: software (SwiftShader) - first-frame limit applies to hardware only'
      : cls === 'unknown'
        ? `Machine class: unknown - first frame must be < ${FIRST_FRAME_MS.hardware} ms`
        : `Machine class: hardware - first frame must be < ${FIRST_FRAME_MS.hardware} ms`;
  const firstFrameSuffix = cls === 'software' ? ' (software, not judged)' : '';
  const lines = [];
  lines.push(`Measured on: ${measuredOn ?? 'unknown'}`);
  lines.push(classLine);
  lines.push('');
  lines.push('| backend | tier | boots | backend used | console errors | first frame ms | frame ms median / p95 | HD-2D applied | result |');
  lines.push('|---|---|---|---|---:|---:|---|---|---|');
  for (const cell of judged) {
    const errors = Array.isArray(cell.consoleErrors) ? cell.consoleErrors.length : 0;
    const median = cell.frames ? cell.frames.median : null;
    const p95 = cell.frames ? cell.frames.p95 : null;
    const result = cell.pass ? 'PASS' : `FAIL: ${cell.reasons.join('; ')}`;
    lines.push(
      '| ' +
        cell.backend +
        ' | ' +
        cell.tier +
        ' | ' +
        (cell.checks.boots ? 'yes' : 'no') +
        ' | ' +
        (cell.actualBackend ?? 'n/a') +
        ' | ' +
        errors +
        ' | ' +
        formatFirst(cell.firstFrameMs ?? null) +
        firstFrameSuffix +
        ' | ' +
        `${formatMs(median)} / ${formatMs(p95)}` +
        ' | ' +
        formatGrade(cell) +
        ' | ' +
        result +
        ' |',
    );
  }
  lines.push('');
  lines.push('### Facts and predictions');
  lines.push('');
  lines.push('- Measured: every number in the table above, on the machine named on the first line.');
  lines.push('- Not measured (predictions only): performance on real GPUs. Software-rasteriser frame times are ratios between cells, not hardware predictions.');
  return lines.join('\n');
}

export function ratios(judged) {
  const list = Array.isArray(judged) ? judged : [];
  const baseline = list.find((cell) => cell.backend === 'webgl2' && cell.tier === 'low');
  const baseMedian = baseline?.frames?.median ?? null;
  return list.map((cell) => {
    const median = cell.frames?.median ?? null;
    if (median === null || baseMedian === null || baseMedian === 0) return null;
    return median / baseMedian;
  });
}
