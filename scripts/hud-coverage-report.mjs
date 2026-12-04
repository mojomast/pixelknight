#!/usr/bin/env node
// Card #135 slice 1: measure the Pixel Knight HUD at four viewports and four
// gameplay states. This is a CSS-derived estimate: the built game needs the
// Vite toolchain (node_modules), which is not present in the offline slice, so
// the script reads the layout rules in index.html and the panel styles in
// src/dialogue.ts and src/shopui.ts and applies them to fixed content. It is
// deliberately measurement-only: no caps, tiers or style changes are chosen.
//
// Run: node scripts/hud-coverage-report.mjs
//      node scripts/hud-coverage-report.mjs --json
import { pathToFileURL } from 'node:url';
import {
  TIER_PHONE_MAX_W,
  TIER_TABLET_MAX_W,
  TEXT_PANEL_MAX_VH,
  SHOP_MAX_VH_PHONE,
} from '../src/content/hudlayout.ts';

export const SIZES = [
  { id: '360x640', w: 360, h: 640 },
  { id: '390x844', w: 390, h: 844 },
  { id: '768x1024', w: 768, h: 1024 },
  { id: '1280x800', w: 1280, h: 800 },
];

export const STATES = ['courtyard', 'fight', 'dialogue', 'shop'];

const QUEST_HEIGHT = { 360: 131.6, 390: 111.4, 768: 95.2, 1280: 76.3 };

const round = (n) => Math.round(n * 10) / 10;

function clampRect(rect, W, H) {
  const x = Math.max(0, rect.x);
  const y = Math.max(0, rect.y);
  const right = Math.min(W, rect.x + rect.w);
  const bottom = Math.min(H, rect.y + rect.h);
  return { x, y, w: Math.max(0, right - x), h: Math.max(0, bottom - y) };
}

/** Exact union area of rectangles clipped to the viewport. */
export function unionArea(rects, W, H) {
  const clipped = rects.map((r) => clampRect(r, W, H)).filter((r) => r.w > 0 && r.h > 0);
  if (clipped.length === 0) return 0;
  const xs = [...new Set([0, W, ...clipped.flatMap((r) => [r.x, r.x + r.w])])].sort((a, b) => a - b);
  let area = 0;
  for (let i = 0; i < xs.length - 1; i += 1) {
    const x1 = xs[i];
    const x2 = xs[i + 1];
    if (x2 <= x1) continue;
    const spans = clipped
      .filter((r) => r.x <= x1 && r.x + r.w >= x2)
      .map((r) => [r.y, r.y + r.h])
      .sort((a, b) => a[0] - b[0]);
    let covered = 0;
    let from = null;
    let to = null;
    for (const [y1, y2] of spans) {
      if (from === null) {
        from = y1;
        to = y2;
      } else if (y1 <= to) {
        to = Math.max(to, y2);
      } else {
        covered += to - from;
        from = y1;
        to = y2;
      }
    }
    if (from !== null) covered += to - from;
    area += (x2 - x1) * covered;
  }
  return area;
}

/** Pairwise intersections between elements, largest first. */
export function overlapPairs(elements) {
  const pairs = [];
  for (let i = 0; i < elements.length; i += 1) {
    for (let j = i + 1; j < elements.length; j += 1) {
      const a = elements[i];
      const b = elements[j];
      const x1 = Math.max(a.x, b.x);
      const y1 = Math.max(a.y, b.y);
      const x2 = Math.min(a.x + a.w, b.x + b.w);
      const y2 = Math.min(a.y + a.h, b.y + b.h);
      const area = Math.max(0, x2 - x1) * Math.max(0, y2 - y1);
      if (area > 0) pairs.push({ a: a.id, b: b.id, area });
    }
  }
  return pairs.sort((p, q) => q.area - p.area || p.a.localeCompare(q.a) || p.b.localeCompare(q.b));
}

function layout(size, state) {
  const { w: W, h: H } = size;
  const phone = W <= 560;
  const compact = W <= 860;
  const touch = W < 860;
  const elements = [];

  const add = (id, label, x, y, w, h) => {
    elements.push({ id, label, x: round(x), y: round(y), w: round(w), h: round(h) });
  };

  // #top-left: health pips, room badge, and (in a fight) an oath tag and relics.
  const pipsW = phone ? 111 : 147;
  const pipsH = phone ? 12 : 16;
  add('health', 'Health pips', 16, 14, pipsW, pipsH);
  const badgeW = phone ? 74.9 : 84.5;
  const badgeH = phone ? 21 : 24;
  const badgeY = 14 + pipsH + 6;
  add('room', 'Room badge', 16, badgeY, badgeW, badgeH);
  let leftY = badgeY + badgeH + 6;
  if (state === 'fight') {
    const tagW = phone ? 128 : 157;
    const tagH = phone ? 21 : 24;
    add('run-tag', 'Oath tag', 16, leftY, tagW, tagH);
    leftY += tagH + 6;
    add('relics', 'Relic tray', 16, leftY, 106, 32);
  }

  // #top-center score bar.
  const scoreY = phone ? 8 : 12;
  const scoreW = phone ? 103.6 : 130.5;
  const scoreH = phone ? 24 : 28;
  add('score', 'Score bar', phone ? W - 8 - scoreW : W / 2 - scoreW / 2, scoreY, scoreW, scoreH);

  // #top-right .hud-btn row, right aligned.
  const btnTop = phone ? 46 : 14;
  const btnWidths = phone
    ? [56.2, 86.2, 71.3, 68.2]
    : compact
      ? [56.2, 86.2, 71.3, 101.9, 101.9, 68.2]
      : [60.2, 90.2, 75.3, 105.9, 105.9, 72.2];
  const btnNames = phone
    ? ['pause', 'journal', 'settings', 'options']
    : ['pause', 'journal', 'settings', 'style', 'quality', 'options'];
  const btnLabels = {
    pause: 'Pause button',
    journal: 'Journal button',
    settings: 'Settings button',
    style: 'Style button',
    quality: 'Quality button',
    options: 'Options button',
  };
  const gap = 6;
  const rowW = btnWidths.reduce((sum, w) => sum + w, 0) + gap * (btnWidths.length - 1);
  let bx = W - 16 - rowW;
  for (let i = 0; i < btnWidths.length; i += 1) {
    add(`btn-${btnNames[i]}`, btnLabels[btnNames[i]], bx, btnTop, btnWidths[i], 44);
    bx += btnWidths[i] + gap;
  }

  // #quest tracker, below the buttons (and the zero-height #backend on desktop).
  const questW = phone ? Math.min(240, 0.44 * W) : compact ? Math.min(240, 0.44 * W) : Math.min(300, 0.34 * W);
  const questH = QUEST_HEIGHT[W] ?? 90;
  const questY = phone ? 96 : 70;
  add('quest', 'Quest tracker', W - 16 - questW, questY, questW, questH);

  // Combo and boss bars are the fight-only additions.
  const comboY = scoreY + scoreH + 6;
  if (state === 'fight') {
    add('combo', 'Combo meter', W / 2 - 90, comboY, 180, 23);
    const bossW = Math.min(440, 0.68 * W);
    const topCenterW = phone ? bossW : Math.min(compact ? 0.92 * W : 0.54 * W, 520);
    const bossX = phone ? W - 8 - bossW : (W - topCenterW) / 2 + (topCenterW - bossW) / 2;
    add('boss', 'Boss bar', bossX, comboY + 23 + 6, bossW, 34);
  }

  // #weapon-box.
  let wx;
  let wy;
  let ww;
  let wh;
  if (touch && phone) {
    wx = 8;
    ww = W - 16;
    wh = 40;
    wy = H - 172 - wh;
  } else if (touch) {
    wx = 16;
    ww = 236;
    wh = 87;
    wy = H - 176 - wh;
  } else {
    wx = 16;
    ww = 236;
    wh = 87;
    wy = H - 52 - wh;
  }
  add('weapon', 'Weapon box', wx, wy, ww, wh);

  // #objective: stacked above the touch controls on narrow viewports.
  if (touch && phone) {
    const ow = W - 16;
    const oh = 31.5;
    add('objective', 'Objective', 8, H - 228 - oh, ow, oh);
  } else {
    const ow = 204.6;
    const oh = 36.9;
    add('objective', 'Objective', W / 2 - ow / 2, touch ? H - 176 - oh : H - 52 - oh, ow, oh);
  }

  // #coach hint.
  const coachW = phone ? W - 16 : touch ? Math.min(560, 0.7 * W) : 560;
  const coachH = phone ? 50.4 : 57.2;
  const coachBottom = phone ? 276 : touch ? 230 : 108;
  add('coach', 'Coach hint', phone ? 8 : W / 2 - coachW / 2, H - coachBottom - coachH, coachW, coachH);

  // #help is hidden by the max-width:860 media query.
  if (!touch) add('help', 'Control help', 16, H - 24, W - 32, 14);

  // #touch: a stick and a 3x2 pad. The container itself is transparent.
  if (touch) {
    const stick = phone ? 112 : 128;
    add('stick', 'Touch stick', 12, H - 8 - stick, stick, stick);
    const padW = phone ? 180 : 208;
    const padH = phone ? 166 : 172;
    add('touch-pad', 'Touch action pad', W - 12 - padW, H - 8 - padH, padW, padH);
  }

  // Dialogue panel from src/dialogue.ts.
  if (state === 'dialogue') {
    const dw = phone ? 0.92 * W : Math.min(560, 0.92 * W);
    const dh = phone ? 368 : 242;
    add('dialogue', 'Dialogue panel', W / 2 - dw / 2, H - 64 - dh, dw, dh);
  }

  // Shop dialog from src/shopui.ts. The full-screen scrim is not counted as a
  // HUD surface; it is a dimmer, not a readable panel.
  if (state === 'shop') {
    if (phone) {
      add('shop', 'Shop dialog', 8, 8, W - 16, H - 16);
    } else {
      const sw = Math.min(980, 0.96 * W);
      const sh = Math.min(540.1, 0.92 * H);
      add('shop', 'Shop dialog', W / 2 - sw / 2, H / 2 - sh / 2, sw, sh);
    }
  }

  return elements;
}

function tierOf(width) {
  if (width <= TIER_PHONE_MAX_W) return 'phone';
  if (width <= TIER_TABLET_MAX_W) return 'tablet';
  return 'desktop';
}

/**
 * Card #135 slice 2 layout: the chosen tiers and caps applied. Text panels are
 * clipped to TEXT_PANEL_MAX_VH, the coach docks to the top on phone/tablet, the
 * touch pad and coach leave while a dialogue is open, and the shop is a modal
 * whose dialog is the only measured surface. Desktop keeps its slice-1 shapes.
 */
function layoutAfter(size, state) {
  const { w: W, h: H } = size;
  const tier = tierOf(W);
  const phone = tier === 'phone';
  const tablet = tier === 'tablet';
  const touch = W < 860;
  const dialogueOpen = state === 'dialogue';

  const elements = [];
  const add = (id, label, x, y, w, h) => {
    elements.push({ id, label, x: round(x), y: round(y), w: round(w), h: round(h) });
  };

  // The shop scrim dims the play HUD; the dialog is the only visible HUD surface.
  if (state === 'shop') {
    const sw = phone ? W - 16 : Math.min(980, 0.96 * W);
    const sh = phone ? (SHOP_MAX_VH_PHONE / 100) * H : Math.min(540.1, 0.92 * H);
    add('shop', 'Shop dialog', W / 2 - sw / 2, H / 2 - sh / 2, sw, sh);
    return elements;
  }

  // #top-left: health, room badge, and fight-only tags/relics. On the phone the
  // tags move below the top-right button row so the two columns never meet.
  const pipsW = phone ? 111 : 147;
  const pipsH = phone ? 12 : 16;
  add('health', 'Health pips', 16, 14, pipsW, pipsH);
  const badgeW = phone ? 74.9 : 84.5;
  const badgeH = phone ? 21 : 24;
  const badgeY = 14 + pipsH + 6;
  add('room', 'Room badge', 16, badgeY, badgeW, badgeH);
  let leftY = phone ? 112 : badgeY + badgeH + 6;
  if (state === 'fight') {
    const tagW = phone ? 128 : 157;
    const tagH = phone ? 21 : 24;
    add('run-tag', 'Oath tag', 16, leftY, tagW, tagH);
    leftY += tagH + 6;
    add('relics', 'Relic tray', 16, leftY, 106, 32);
  }

  // Score bar: top-right on phone, below the button row on tablet, top-center on desktop.
  let scoreX;
  let scoreY;
  let scoreW;
  let scoreH;
  if (phone) {
    scoreW = 103.6;
    scoreH = 24;
    scoreY = 8;
    scoreX = W - 8 - scoreW;
  } else if (tablet) {
    scoreW = 130.5;
    scoreH = 28;
    scoreY = 64;
    scoreX = W / 2 - scoreW / 2;
  } else {
    scoreW = 130.5;
    scoreH = 28;
    scoreY = 12;
    scoreX = W / 2 - scoreW / 2;
  }
  add('score', 'Score bar', scoreX, scoreY, scoreW, scoreH);

  // #top-right .hud-btn row, right aligned. Phone drops Style and Quality.
  const btnTop = phone ? 56 : 14;
  const btnWidths = phone
    ? [56.2, 86.2, 71.3, 68.2]
    : tablet
      ? [56.2, 86.2, 71.3, 101.9, 101.9, 68.2]
      : [60.2, 90.2, 75.3, 105.9, 105.9, 72.2];
  const btnNames = phone
    ? ['pause', 'journal', 'settings', 'options']
    : ['pause', 'journal', 'settings', 'style', 'quality', 'options'];
  const btnLabels = {
    pause: 'Pause button',
    journal: 'Journal button',
    settings: 'Settings button',
    style: 'Style button',
    quality: 'Quality button',
    options: 'Options button',
  };
  const gap = 6;
  const rowW = btnWidths.reduce((sum, w) => sum + w, 0) + gap * (btnWidths.length - 1);
  let bx = W - 16 - rowW;
  for (let i = 0; i < btnWidths.length; i += 1) {
    add(`btn-${btnNames[i]}`, btnLabels[btnNames[i]], bx, btnTop, btnWidths[i], 44);
    bx += btnWidths[i] + gap;
  }

  // Quest tracker: one collapsed title line on phone, full on tablet and desktop.
  let questW;
  let questH;
  let questY;
  let questX;
  if (phone) {
    questW = Math.min(240, 0.44 * W);
    questH = 36;
    questY = 106;
    questX = W - 16 - questW;
  } else if (tablet) {
    questW = Math.min(210, 0.36 * W);
    questH = 95.2;
    questY = 64;
    questX = W - 16 - questW;
  } else {
    questW = Math.min(300, 0.34 * W);
    questH = 76.3;
    questY = 70;
    questX = W - 16 - questW;
  }
  add('quest', 'Quest tracker', questX, questY, questW, questH);

  // Fight-only bars, kept clear of the top columns and the docked coach.
  if (state === 'fight') {
    const comboY = phone ? 180 : tablet ? 98 : 64;
    const bossY = phone ? 209 : tablet ? 170 : 93;
    const bossW = Math.min(440, 0.68 * W);
    add('combo', 'Combo meter', W / 2 - 90, comboY, 180, 23);
    add('boss', 'Boss bar', W / 2 - bossW / 2, bossY, bossW, 34);
  }

  // #weapon-box: above the touch pad on phone, unchanged on tablet and desktop.
  let wx;
  let wy;
  let ww;
  let wh;
  if (touch && phone) {
    wx = 8;
    ww = W - 16;
    wh = 40;
    wy = H - 222;
  } else if (touch) {
    wx = 16;
    ww = 236;
    wh = 87;
    wy = H - 263;
  } else {
    wx = 16;
    ww = 236;
    wh = 87;
    wy = H - 139;
  }
  add('weapon', 'Weapon box', wx, wy, ww, wh);

  // #objective: stacked above the touch controls on phone, centered elsewhere.
  if (phone) {
    add('objective', 'Objective', 8, H - 259.5, W - 16, 31.5);
  } else if (touch) {
    add('objective', 'Objective', W / 2 - 102.3, H - 212.9, 204.6, 36.9);
  } else {
    add('objective', 'Objective', W / 2 - 102.3, H - 88.9, 204.6, 36.9);
  }

  // #coach hint docks to the top on phone/tablet, else stays above the bottom row.
  if (!dialogueOpen) {
    let cx;
    let cy;
    let cw;
    let ch;
    if (phone) {
      cw = W - 16;
      ch = 50.4;
      cx = 8;
      cy = state === 'fight' ? 251 : 200;
    } else if (tablet) {
      cw = Math.min(560, 0.7 * W);
      ch = 57.2;
      cx = W / 2 - cw / 2;
      cy = 210;
    } else {
      cw = 560;
      ch = 57.2;
      cx = W / 2 - cw / 2;
      cy = H - 108 - ch;
    }
    add('coach', 'Coach hint', cx, cy, cw, ch);
  }

  // #help is hidden by the max-width:860 media query.
  if (!touch) add('help', 'Control help', 16, H - 24, W - 32, 14);

  // #touch: hidden while a dialogue is open, so it cannot cover the panel.
  if (touch && !dialogueOpen) {
    const stick = phone ? 112 : 128;
    add('stick', 'Touch stick', 12, H - 8 - stick, stick, stick);
    const padW = phone ? 180 : 208;
    const padH = phone ? 166 : 172;
    const padX = W - 12 - padW;
    const padY = H - 8 - padH;
    if (phone) {
      const colW = 56;
      const row1 = 53;
      const row2 = 53;
      const row3 = 48;
      add('touch-primary', 'Touch light', padX + 2 * (colW + gap), padY, colW, row1 + gap + row2);
      add('touch-riposte', 'Touch riposte', padX, padY, colW, row1);
      add('touch-javelin', 'Touch javelin', padX + colW + gap, padY, colW, row1);
      add('touch-heavy', 'Touch heavy', padX, padY + row1 + gap, colW, row2);
      add('touch-spin', 'Touch spin', padX + colW + gap, padY + row1 + gap, colW, row2);
      add('touch-dodge', 'Touch dodge', padX, padY + row1 + gap + row2 + gap, colW, row3);
    } else {
      add('touch-pad', 'Touch action pad', padX, padY, padW, padH);
    }
  }

  // Dialogue panel: capped at TEXT_PANEL_MAX_VH and kept above the bottom row.
  if (dialogueOpen) {
    const dw = phone ? 0.92 * W : Math.min(560, 0.92 * W);
    const dh = (TEXT_PANEL_MAX_VH / 100) * H;
    const bottom = touch ? 268 : 147;
    add('dialogue', 'Dialogue panel', W / 2 - dw / 2, H - bottom - dh, dw, dh);
  }

  return elements;
}

function buildCell(size, state) {
  const elements = layout(size, state);
  const viewportArea = size.w * size.h;
  for (const el of elements) {
    el.area = el.w * el.h;
    el.percent = (el.area / viewportArea) * 100;
  }
  const coverageArea = unionArea(elements, size.w, size.h);
  const overlaps = overlapPairs(elements).map((pair) => ({
    ...pair,
    percent: (pair.area / viewportArea) * 100,
  }));
  return {
    viewport: size.id,
    w: size.w,
    h: size.h,
    state,
    elements,
    coverageArea,
    coveragePercent: (coverageArea / viewportArea) * 100,
    overlaps,
  };
}

/** The full 4 x 4 report. */
export function buildReport() {
  return SIZES.flatMap((size) => STATES.map((state) => buildCell(size, state)));
}

function buildCellAfter(size, state) {
  const elements = layoutAfter(size, state);
  const viewportArea = size.w * size.h;
  for (const el of elements) {
    el.area = el.w * el.h;
    el.percent = (el.area / viewportArea) * 100;
  }
  const coverageArea = unionArea(elements, size.w, size.h);
  const overlaps = overlapPairs(elements).map((pair) => ({
    ...pair,
    percent: (pair.area / viewportArea) * 100,
  }));
  return {
    viewport: size.id,
    w: size.w,
    h: size.h,
    state,
    elements,
    coverageArea,
    coveragePercent: (coverageArea / viewportArea) * 100,
    overlaps,
  };
}

/** The 4 x 4 report with card #135 tiers and caps applied. */
export function buildReportAfter() {
  return SIZES.flatMap((size) => STATES.map((state) => buildCellAfter(size, state)));
}

/** The 4 sizes x 4 states coverage table used in MOBILE-HUD.md. */
export function coverageTable(cells = buildReport()) {
  const lines = [];
  lines.push('| viewport | ' + STATES.join(' | ') + ' |');
  lines.push('|---|' + STATES.map(() => '---:').join('|') + '|');
  for (const size of SIZES) {
    const row = STATES.map((state) => {
      const cell = cells.find((item) => item.viewport === size.id && item.state === state);
      return `${cell.coveragePercent.toFixed(1)}%`;
    });
    lines.push(`| ${size.id} | ${row.join(' | ')} |`);
  }
  return lines.join('\n');
}

function formatRect(el) {
  return `${el.x},${el.y} ${el.w}x${el.h}`;
}

function tableSection(cell) {
  const lines = [];
  lines.push(`### ${cell.viewport} · ${cell.state}`);
  lines.push('');
  lines.push(`Total HUD coverage: **${cell.coveragePercent.toFixed(1)}%** (${Math.round(cell.coverageArea)} px² of ${cell.w * cell.h} px²).`);
  lines.push('');
  lines.push('| element | rect (x,y w×h) | % of viewport |');
  lines.push('|---|---:|---:|');
  for (const el of cell.elements) {
    lines.push(`| ${el.label} | ${formatRect(el)} | ${el.percent.toFixed(2)}% |`);
  }
  if (cell.overlaps.length > 0) {
    lines.push('');
    lines.push('| overlapping pair | overlap area | % of viewport |');
    lines.push('|---|---:|---:|');
    for (const pair of cell.overlaps) {
      lines.push(`| ${pair.a} × ${pair.b} | ${Math.round(pair.area)} px² | ${pair.percent.toFixed(2)}% |`);
    }
  }
  return lines.join('\n');
}

export function renderReport(cells = buildReport()) {
  const lines = [];
  lines.push('# Pixel Knight HUD coverage (CSS-derived estimate)');
  lines.push('');
  lines.push('Content is fixed: 6 health pips, one oath tag, 3 relics, a 6-button desktop row,');
  lines.push('a representative quest title, one boss bar and combo meter in a fight, the');
  lines.push('dialogue panel with a 192 px portrait, and the shop dialog with six stock cards.');
  lines.push('Safe-area insets are 0 and HUD text scale is 1. The full-screen shop scrim is');
  lines.push('not counted; only the shop dialog surface is measured.');
  lines.push('');
  lines.push('## Coverage');
  lines.push('');
  lines.push(coverageTable(cells));
  lines.push('');
  for (const cell of cells) {
    lines.push(tableSection(cell));
    lines.push('');
  }
  return lines.join('\n').trimEnd() + '\n';
}

export function worstOffenders(cells = buildReport(), count = 5) {
  return [...cells]
    .sort((a, b) => b.coveragePercent - a.coveragePercent)
    .slice(0, count)
    .map((cell) => ({ viewport: cell.viewport, state: cell.state, coveragePercent: cell.coveragePercent }));
}

function main() {
  const cells = buildReport();
  const after = buildReportAfter();
  if (process.argv.includes('--json')) {
    console.log(JSON.stringify({
      sizes: SIZES,
      states: STATES,
      cells,
      worst: worstOffenders(cells),
      after,
      worstAfter: worstOffenders(after),
    }, null, 2));
    return;
  }
  console.log(renderReport(cells));
  console.log('');
  console.log('# AFTER (card #135 tiers and caps applied)');
  console.log('');
  console.log(renderReport(after));
}

const isCli = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isCli) main();
