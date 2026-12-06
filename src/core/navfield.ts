/**
 * Grid navigation for foes: a walkability grid rasterised from the room's collision boxes,
 * a breadth-first distance field out from one target, and a smoothed next waypoint.
 *
 * Pure (no three.js, no browser), so it runs in `node:test`. The game builds one field per
 * frame at most, shared by every foe in the room, because they all chase the same knight.
 */

export type NavBox = { minX: number; maxX: number; minZ: number; maxZ: number };

export type NavGrid = {
  minX: number;
  minZ: number;
  cell: number;
  cols: number;
  rows: number;
  /** 1 where a body of radius `clearance` would touch a solid. */
  blocked: Uint8Array;
  /** Steps to the target cell; -1 where the target cannot be reached. */
  dist: Int32Array;
  /** The cell the distance field was last built toward, or -1. */
  target: number;
};

/** Cell size in metres. Placeholder: half a metre keeps a 40 m room under 7,000 cells. */
export const NAV_CELL = 0.5;
/** Clearance used to inflate solids. Placeholder: close to the common foe radius (0.46-0.6). */
export const NAV_CLEARANCE = 0.45;

export function createNavGrid(bounds: NavBox, solids: readonly NavBox[], clearance = NAV_CLEARANCE, cell = NAV_CELL): NavGrid {
  const cols = Math.max(1, Math.ceil((bounds.maxX - bounds.minX) / cell));
  const rows = Math.max(1, Math.ceil((bounds.maxZ - bounds.minZ) / cell));
  const grid: NavGrid = {
    minX: bounds.minX,
    minZ: bounds.minZ,
    cell,
    cols,
    rows,
    blocked: new Uint8Array(cols * rows),
    dist: new Int32Array(cols * rows).fill(-1),
    target: -1,
  };
  for (const b of solids) {
    // A cell is blocked when its centre lies inside the box grown by the clearance.
    const c0 = Math.max(0, Math.ceil((b.minX - clearance - grid.minX) / cell - 0.5));
    const c1 = Math.min(cols - 1, Math.floor((b.maxX + clearance - grid.minX) / cell - 0.5));
    const r0 = Math.max(0, Math.ceil((b.minZ - clearance - grid.minZ) / cell - 0.5));
    const r1 = Math.min(rows - 1, Math.floor((b.maxZ + clearance - grid.minZ) / cell - 0.5));
    for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) grid.blocked[r * cols + c] = 1;
  }
  return grid;
}

export function cellOf(g: NavGrid, x: number, z: number): number {
  const c = Math.floor((x - g.minX) / g.cell);
  const r = Math.floor((z - g.minZ) / g.cell);
  if (c < 0 || r < 0 || c >= g.cols || r >= g.rows) return -1;
  return r * g.cols + c;
}

export function cellCentre(g: NavGrid, i: number): { x: number; z: number } {
  return { x: g.minX + ((i % g.cols) + 0.5) * g.cell, z: g.minZ + (Math.floor(i / g.cols) + 0.5) * g.cell };
}

/** The open cell nearest to (x, z) within `reach` rings, or -1. Bodies hug walls, so their own cell is often blocked. */
export function openCellNear(g: NavGrid, x: number, z: number, reach = 3): number {
  const c0 = Math.floor((x - g.minX) / g.cell);
  const r0 = Math.floor((z - g.minZ) / g.cell);
  let best = -1;
  let bestD = Infinity;
  for (let dr = -reach; dr <= reach; dr++) {
    for (let dc = -reach; dc <= reach; dc++) {
      const c = c0 + dc;
      const r = r0 + dr;
      if (c < 0 || r < 0 || c >= g.cols || r >= g.rows) continue;
      const i = r * g.cols + c;
      if (g.blocked[i]) continue;
      const p = cellCentre(g, i);
      const d = (p.x - x) ** 2 + (p.z - z) ** 2;
      if (d < bestD) {
        bestD = d;
        best = i;
      }
    }
  }
  return best;
}

/** Breadth-first steps from the open cell nearest (x, z) to every reachable open cell. */
export function buildDistances(g: NavGrid, x: number, z: number): boolean {
  const start = openCellNear(g, x, z);
  g.dist.fill(-1);
  g.target = start;
  if (start < 0) return false;
  const queue = new Int32Array(g.cols * g.rows);
  let head = 0;
  let tail = 0;
  queue[tail++] = start;
  g.dist[start] = 0;
  while (head < tail) {
    const i = queue[head++]!;
    const c = i % g.cols;
    const d = g.dist[i]! + 1;
    const visit = (j: number) => {
      if (g.blocked[j] || g.dist[j]! >= 0) return;
      g.dist[j] = d;
      queue[tail++] = j;
    };
    if (c > 0) visit(i - 1);
    if (c < g.cols - 1) visit(i + 1);
    if (i >= g.cols) visit(i - g.cols);
    if (i < g.cols * (g.rows - 1)) visit(i + g.cols);
  }
  return true;
}

/** True when the straight segment between two points crosses only open cells. */
export function gridLineClear(g: NavGrid, x0: number, z0: number, x1: number, z1: number): boolean {
  const len = Math.hypot(x1 - x0, z1 - z0);
  const steps = Math.max(1, Math.ceil(len / (g.cell * 0.5)));
  for (let s = 0; s <= steps; s++) {
    const t = s / steps;
    const i = cellOf(g, x0 + (x1 - x0) * t, z0 + (z1 - z0) * t);
    if (i < 0 || g.blocked[i]) return false;
  }
  return true;
}

/**
 * Where a body at (x, z) should head next to close on the field's target: walk down the
 * distance field up to `lookahead` cells and keep the farthest cell it can reach in a
 * straight line (string pulling), so paths hug corners instead of stair-stepping.
 * Null when the body is off the grid or cut off from the target.
 */
export function nextWaypoint(g: NavGrid, x: number, z: number, lookahead = 12): { x: number; z: number; steps: number } | null {
  if (g.target < 0) return null;
  const own = cellOf(g, x, z);
  let at = own >= 0 && g.blocked[own] === 0 ? own : openCellNear(g, x, z);
  if (at < 0 || g.dist[at]! < 0) return null;
  let best = cellCentre(g, at);
  // Line tests start from the body when it stands on open ground, else from the open cell it is stepping onto.
  const ox = at === own ? x : best.x;
  const oz = at === own ? z : best.z;
  const steps = g.dist[at]!;
  for (let n = 0; n < lookahead && g.dist[at]! > 0; n++) {
    const c = at % g.cols;
    let next = -1;
    let nextD = g.dist[at]!;
    const consider = (j: number) => {
      const d = g.dist[j]!;
      if (d >= 0 && d < nextD) {
        nextD = d;
        next = j;
      }
    };
    if (c > 0) consider(at - 1);
    if (c < g.cols - 1) consider(at + 1);
    if (at >= g.cols) consider(at - g.cols);
    if (at < g.cols * (g.rows - 1)) consider(at + g.cols);
    if (next < 0) break;
    at = next;
    const p = cellCentre(g, at);
    if (gridLineClear(g, ox, oz, p.x, p.z)) best = p;
  }
  return { x: best.x, z: best.z, steps };
}
