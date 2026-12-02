export const DOF_BAND_INNER = 0.14;
export const DOF_BAND_OUTER = 0.48;
export const DOF_Y_STRETCH = 1.45;

export type DofTap = { x: number; y: number; w: number };
export type DofKernel = {
  name: string;
  center: number;
  taps: readonly DofTap[];
  skipBelowCoc: number;
};

const BASELINE_BASE: readonly [number, number][] = [
  [1.0, 0.0],
  [-0.737, 0.675],
  [0.087, -0.996],
  [0.609, 0.793],
  [-0.985, -0.174],
  [0.848, -0.53],
  [-0.259, 0.966],
  [-0.454, -0.891],
];

const BASELINE_TAPS: readonly DofTap[] = BASELINE_BASE.map(([x, y], i) => {
  const ring = i < 4 ? 0.55 : 1.0;
  return { x: x * ring, y: y * ring, w: 0.095 };
});

const HEX6_TAPS: readonly DofTap[] = [0, 60, 120, 180, 240, 300].map((deg) => {
  const a = (deg * Math.PI) / 180;
  return { x: 0.82 * Math.cos(a), y: 0.82 * Math.sin(a), w: 0.125 };
});

export const DOF_BASELINE: DofKernel = {
  name: 'baseline',
  center: 0.24,
  taps: BASELINE_TAPS,
  skipBelowCoc: 0,
};

export const DOF_KERNEL: DofKernel = {
  name: 'hex6',
  center: 0.25,
  taps: HEX6_TAPS,
  skipBelowCoc: 0.0003,
};

function glslSmoothstep(e0: number, e1: number, x: number): number {
  const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
}

export function dofCoc(distY: number, blur: number): number {
  return glslSmoothstep(DOF_BAND_INNER, DOF_BAND_OUTER, distY) * blur;
}

export function dofFetches(k: DofKernel, coc: number): number {
  if (k.skipBelowCoc > 0 && coc <= k.skipBelowCoc) return 1;
  return 1 + k.taps.length;
}

export function dofAvgFetches(k: DofKernel, focusY: number, blur: number): number {
  let total = 0;
  for (let i = 0; i < 1000; i++) {
    const y = (i + 0.5) / 1000;
    total += dofFetches(k, dofCoc(Math.abs(y - focusY), blur));
  }
  return total / 1000;
}

export function dofWeightSum(k: DofKernel): number {
  return k.taps.reduce((sum, tap) => sum + tap.w, k.center);
}

export function dofCentroid(k: DofKernel): [number, number] {
  let cx = 0;
  let cy = 0;
  for (const tap of k.taps) {
    cx += tap.w * tap.x;
    cy += tap.w * tap.y;
  }
  return [cx, cy];
}

export function dofMaxRadius(k: DofKernel): number {
  let max = 0;
  for (const tap of k.taps) {
    max = Math.max(max, Math.hypot(tap.x, tap.y * DOF_Y_STRETCH));
  }
  return max;
}

export function dofRmsRadius(k: DofKernel): number {
  let sum = 0;
  for (const tap of k.taps) {
    const y = tap.y * DOF_Y_STRETCH;
    sum += tap.w * (tap.x * tap.x + y * y);
  }
  return Math.sqrt(sum);
}
