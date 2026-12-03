/** Size of the drawable window in CSS pixels. Supplied by the host, never read by rules. */
export type Viewport = { w: number; h: number };

/** The full-window rectangle `layoutMap` expects. */
export function fullViewport(v: Viewport): { x: 0; y: 0; w: number; h: number } {
  return { x: 0, y: 0, w: v.w, h: v.h };
}
