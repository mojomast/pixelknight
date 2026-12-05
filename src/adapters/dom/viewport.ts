import type { Rect } from '../../mapfog';
import type { Viewport } from '../../ports/viewport';
import { cinemaBodyClass, cinemaLayout, cinemaVars } from '../../content/letterbox';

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

let cinema = false;

function applyCinemaLayout(): void {
  const layout = cinemaLayout({ w: window.innerWidth, h: window.innerHeight });
  const cls = cinemaBodyClass(cinema, layout);
  document.body.classList.remove('cinema-bands', 'cinema-overlay');
  if (cls) document.body.classList.add(cls);
  const vars = cinemaVars(layout);
  for (const key of Object.keys(vars)) {
    if (cls) document.body.style.setProperty(key, vars[key]);
    else document.body.style.removeProperty(key);
  }
}

/** Turn cinema mode on or off, re-apply the DOM layout and ask the renderer to resize. */
export function setCinemaMode(on: boolean): void {
  cinema = on;
  applyCinemaLayout();
  window.dispatchEvent(new Event('resize'));
}

/** The only place in src/ that reads the window size. */
export function readViewport(): Viewport {
  if (cinema) {
    const layout = cinemaLayout({ w: window.innerWidth, h: window.innerHeight });
    if (cinemaBodyClass(cinema, layout) !== null) return { w: layout.rect.w, h: layout.rect.h };
  }
  return { w: window.innerWidth, h: window.innerHeight };
}

/** Calls `cb` with the new size on every resize. Returns an unsubscribe function. */
export function watchViewport(cb: (v: Viewport) => void): () => void {
  const onResize = () => {
    applyCinemaLayout();
    cb(readViewport());
  };
  window.addEventListener('resize', onResize);
  if (cinema) onResize(); // cinema mode set before the watcher existed: size the renderer to the rect now
  return () => window.removeEventListener('resize', onResize);
}
