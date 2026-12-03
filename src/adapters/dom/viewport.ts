import type { Rect } from '../../mapfog';
import type { Viewport } from '../../ports/viewport';

const HUD_IDS = ['top-left', 'top-center', 'top-right', 'weapon-box', 'objective', 'help', 'coach', 'quest', 'map-travel'];

/** Screen rectangles of the visible HUD panels, so the map can avoid them (DOM layout read). */
export function collectHudRects(): Rect[] {
  const rects: Rect[] = [];
  for (const id of HUD_IDS) {
    const el = document.getElementById(id);
    if (!el || el.hidden) continue;
    const box = el.getBoundingClientRect();
    if (box.width > 0 && box.height > 0) rects.push({ x: box.left, y: box.top, w: box.width, h: box.height });
  }
  return rects;
}

/** The only place in src/ that reads the window size. */
export function readViewport(): Viewport {
  return { w: window.innerWidth, h: window.innerHeight };
}

/** Calls `cb` with the new size on every resize. Returns an unsubscribe function. */
export function watchViewport(cb: (v: Viewport) => void): () => void {
  const onResize = () => cb(readViewport());
  window.addEventListener('resize', onResize);
  return () => window.removeEventListener('resize', onResize);
}
