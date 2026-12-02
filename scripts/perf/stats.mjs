export const TIERS = ['low', 'medium', 'high', 'ultra'];

export function median(arr) {
  if (arr.length === 0) throw new Error('median of an empty array');
  const sorted = [...arr].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  if (sorted.length % 2 === 0) {
    return (sorted[mid - 1] + sorted[mid]) / 2;
  }
  return sorted[mid];
}

export function summarize(samples) {
  const sorted = [...samples].sort((a, b) => a - b);
  const n = sorted.length;
  const mid = Math.floor(n / 2);
  return {
    n,
    median: median(sorted),
    min: sorted[0],
    max: sorted[n - 1],
    p25: median(sorted.slice(0, mid)),
    p75: median(sorted.slice(mid + (n % 2))),
  };
}

export function pctReduction(before, after) {
  if (before <= 0) throw new Error('before must be greater than 0');
  return Math.round((1 - after / before) * 1000) / 10;
}

function isPositiveNumber(value) {
  return typeof value === 'number' && Number.isFinite(value) && value > 0;
}

function arraysEqual(a, b) {
  return a.length === b.length && a.every((value, index) => value === b[index]);
}

const EXPECTED_ACTIVE = {
  low: ['scene', 'lut'],
  medium: ['scene', 'dof', 'bloom', 'lut'],
  high: ['scene', 'dof', 'bloom', 'lut'],
  ultra: ['scene', 'dof', 'bloom', 'lut', 'gtao'],
};

export function validateBudget(b) {
  const errors = [];
  const root = b && typeof b === 'object' ? b : {};

  if (root.schema !== 1) errors.push('schema must be 1');
  if (typeof root.card !== 'number') errors.push('card must be a number');

  const method = root.method && typeof root.method === 'object' ? root.method : {};
  if (typeof method.unit !== 'string' || !/ratio/i.test(method.unit)) {
    errors.push('method.unit must label software-rasteriser times as ratios');
  }
  if (typeof method.rasteriser !== 'string' || method.rasteriser.length === 0) {
    errors.push('method.rasteriser must be a non-empty string');
  }
  if (
    !Array.isArray(method.resolution) ||
    method.resolution.length !== 2 ||
    !method.resolution.every(isPositiveNumber)
  ) {
    errors.push('method.resolution must be [w,h] positive numbers');
  }

  const tiers = root.tiers && typeof root.tiers === 'object' ? root.tiers : {};
  for (const tier of TIERS) {
    const entry = tiers[tier];
    if (!entry || typeof entry !== 'object') {
      errors.push('tiers.' + tier + ' missing');
      continue;
    }
    if (!isPositiveNumber(entry.totalBefore)) {
      errors.push('tiers.' + tier + '.totalBefore must be a finite number > 0');
    }
    if (!isPositiveNumber(entry.totalAfter)) {
      errors.push('tiers.' + tier + '.totalAfter must be a finite number > 0');
    }
    if (!Array.isArray(entry.active) || !arraysEqual(entry.active, EXPECTED_ACTIVE[tier])) {
      errors.push(
        'tiers.' + tier + '.active must equal [' + EXPECTED_ACTIVE[tier].join(', ') + ']',
      );
    }
  }

  const passes = root.passes && typeof root.passes === 'object' ? root.passes : {};
  for (const name of ['scene', 'bloom', 'lut', 'gtao']) {
    const entry = passes[name];
    if (!entry || typeof entry !== 'object' || !isPositiveNumber(entry.ms)) {
      errors.push('passes.' + name + '.ms must be a finite number > 0');
    }
  }

  const dofPass = passes.dof && typeof passes.dof === 'object' ? passes.dof : {};
  const before = dofPass.before && typeof dofPass.before === 'object' ? dofPass.before : {};
  const after = dofPass.after && typeof dofPass.after === 'object' ? dofPass.after : {};
  const validBefore = isPositiveNumber(before.ms);
  const validAfter = isPositiveNumber(after.ms);

  if (!validBefore) errors.push('passes.dof.before.ms must be a finite number > 0');
  if (!validAfter) errors.push('passes.dof.after.ms must be a finite number > 0');
  if (validBefore && validAfter && after.ms > before.ms) {
    errors.push('passes.dof: after costs more than before');
  }

  const dof = root.dof && typeof root.dof === 'object' ? root.dof : {};
  if (validBefore && validAfter) {
    const expectedReduction = pctReduction(before.ms, after.ms);
    if (
      typeof dof.reductionPct !== 'number' ||
      !Number.isFinite(dof.reductionPct) ||
      Math.abs(dof.reductionPct - expectedReduction) > 0.1
    ) {
      errors.push('dof.reductionPct must match the measured DoF change');
    }
  } else if (typeof dof.reductionPct !== 'number' || !Number.isFinite(dof.reductionPct)) {
    errors.push('dof.reductionPct must be a number');
  }

  if (typeof dof.psnrDb !== 'number' || !(dof.psnrDb >= 30)) {
    errors.push('dof.psnrDb must be a number >= 30');
  }

  return errors;
}

function formatChange(before, after) {
  const pct = (after / before - 1) * 100;
  const safe = Object.is(pct, -0) ? 0 : pct;
  return safe.toFixed(1) + '%';
}

export function renderTable(b) {
  const lines = [];
  lines.push('| tier | active passes | frame before ms | frame after ms | change |');
  lines.push('|---|---|---:|---:|---:|');
  for (const tier of TIERS) {
    const entry = b.tiers[tier];
    lines.push(
      '| ' +
        tier +
        ' | ' +
        entry.active.join(', ') +
        ' | ' +
        entry.totalBefore.toFixed(1) +
        ' | ' +
        entry.totalAfter.toFixed(1) +
        ' | ' +
        formatChange(entry.totalBefore, entry.totalAfter) +
        ' |',
    );
  }

  lines.push('');
  lines.push('| pass | before ms | after ms | before x scene | after x scene |');
  lines.push('|---|---:|---:|---:|---:|');
  const sceneMs = b.passes.scene.ms;
  const rows = [
    ['scene', b.passes.scene.ms, b.passes.scene.ms],
    ['dof', b.passes.dof.before.ms, b.passes.dof.after.ms],
    ['bloom', b.passes.bloom.ms, b.passes.bloom.ms],
    ['lut', b.passes.lut.ms, b.passes.lut.ms],
    ['gtao', b.passes.gtao.ms, b.passes.gtao.ms],
  ];
  for (const [name, beforeMs, afterMs] of rows) {
    lines.push(
      '| ' +
        name +
        ' | ' +
        beforeMs.toFixed(1) +
        ' | ' +
        afterMs.toFixed(1) +
        ' | ' +
        (beforeMs / sceneMs).toFixed(2) +
        'x | ' +
        (afterMs / sceneMs).toFixed(2) +
        'x |',
    );
  }

  lines.push('');
  lines.push(
    'DoF cost reduced by ' +
      b.dof.reductionPct.toFixed(1) +
      '%, from ' +
      b.dof.fetchesBefore +
      ' texture fetches per pixel to ' +
      b.dof.fetchesAfterAvg.toFixed(1) +
      ' on average at focus ' +
      b.dof.focusY +
      ' (PSNR ' +
      b.dof.psnrDb.toFixed(1) +
      ' dB against the baseline).',
  );
  if (Array.isArray(b.dof.repeatReductionPct) && b.dof.repeatReductionPct.length > 1) {
    const r = b.dof.repeatReductionPct;
    lines.push('');
    lines.push(
      'Repeat runs of the whole measurement (' +
        r.length +
        '): DoF reduction ' +
        r.map((x) => x.toFixed(1) + '%').join(', ') +
        '; the table above is the median run.',
    );
  }

  return lines.join('\n');
}
