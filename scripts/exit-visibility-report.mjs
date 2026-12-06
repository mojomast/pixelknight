// Exit visibility measurement (card #133 CAM-EXIT).
//
// For each area, supported viewport and entry direction, place the camera the way the
// game does on entry, project every door approach tile to screen space with a real
// three.js PerspectiveCamera, and report whether that exit is inside the viewport and,
// when it is not, whether the edge-indicator module gives it an in-viewport marker.
//
// Run: node --experimental-strip-types scripts/exit-visibility-report.mjs
// The measured camera, room and door behaviour stay unchanged; only the indicator is checked.
import { pathToFileURL } from 'node:url';
import { PerspectiveCamera, Vector3 } from 'three';
import { AREAS } from '../src/content/areas.ts';
import { TUNE } from '../src/content/tune.ts';
import { roomExtent } from '../src/roomsize.ts';
import { projectExitMarkers } from '../src/systems/exitindicator.ts';

export const EDGE_MARGIN = 24;

// The supported viewports are the owner's list (Kyle 2026-12-04 19:38 ET, card #133): 360x640,
// 1280x800 and 1920x1080. Wider and ultrawide ratios are card #155 (letterbox), not this card.
// See docs/pixel-knight/CAM-EXIT.md.
export const VIEWPORTS = [
  { id: '360x640', width: 360, height: 640 },
  { id: '1280x800', width: 1280, height: 800 },
  { id: '1920x1080', width: 1920, height: 1080 },
];

const DIR_ORDER = ['n', 'e', 's', 'w'];

/**
 * Measure every exit from every entry direction, for every area and viewport.
 * Pure and deterministic: same inputs produce the same rows in the same order.
 */
export function measureExitVisibility() {
  const rows = [];
  for (const area of AREAS) {
    // Room extent and bounds mirror game.ts:358-365 (roomExtent + AABB inset of 0.8).
    const { halfW, halfD } = roomExtent(area.size, area.kind);
    const bounds = { minX: -halfW + 0.8, maxX: halfW - 0.8, minZ: -halfD + 0.8, maxZ: halfD - 0.8 };
    const entryDirs = DIR_ORDER.filter((dir) => area.links.some((link) => link.dir === dir));
    for (const viewport of VIEWPORTS) {
      for (const enteredFrom of entryDirs) {
        // Spawn point mirrors game.ts:1854-1858.
        const spawn = enteredFrom === 'n' ? { x: 0, z: bounds.minZ + 2.2 }
          : enteredFrom === 's' ? { x: 0, z: bounds.maxZ - 2.2 }
            : enteredFrom === 'e' ? { x: bounds.maxX - 2.2, z: 0 }
              : { x: bounds.minX + 2.2, z: 0 };
        const camera = entryCamera(viewport, spawn);
        // Door approach tile mirrors rooms.ts:486-487 (addPortal) at floor height.
        const doors = area.links.map((link) => ({
          link,
          point: {
            id: `${link.dir}:${link.to}`,
            x: link.dir === 'e' ? halfW - 1.55 : link.dir === 'w' ? -halfW + 1.55 : 0,
            y: 0,
            z: link.dir === 'n' ? -halfD + 1.55 : link.dir === 's' ? halfD - 1.55 : 0,
          },
        }));
        const markers = projectExitMarkers(camera, { w: viewport.width, h: viewport.height }, doors.map((door) => door.point), EDGE_MARGIN);
        const markerById = new Map(markers.map((marker) => [marker.exitId, marker]));
        for (const { link, point } of doors) {
          const hit = projectPoint(camera, point.x, point.y, point.z);
          const marker = markerById.get(point.id) ?? null;
          const indicated = !hit.onScreen && marker !== null;
          rows.push({
            areaId: area.id,
            viewport: viewport.id,
            enteredFrom,
            exitDir: link.dir,
            exitTo: link.to,
            onScreen: hit.onScreen,
            offset: hit.offset,
            behind: hit.behind,
            indicated,
            markerX: marker?.x ?? null,
            markerY: marker?.y ?? null,
            markerInside: marker !== null
              && marker.x >= EDGE_MARGIN && marker.x <= viewport.width - EDGE_MARGIN
              && marker.y >= EDGE_MARGIN && marker.y <= viewport.height - EDGE_MARGIN,
          });
        }
      }
    }
  }
  return rows;
}

// Entry camera mirrors game.ts:1860-1861 (focus = spawn on entry) and
// game.ts:3410-3411 (camera position and lookAt with zero shake). The per-frame
// look-ahead easing at game.ts:3395-3399 is not applied at the entry instant.
function entryCamera(viewport, focus) {
  const camera = new PerspectiveCamera(TUNE.camFov, viewport.width / viewport.height, 0.1, 160);
  camera.position.set(focus.x, TUNE.camHeight, focus.z + TUNE.camBack);
  camera.lookAt(focus.x, TUNE.camPitchLook, focus.z);
  camera.updateMatrixWorld();
  camera.updateProjectionMatrix();
  return camera;
}

// Screen fractions: (0,0) is the top-left of the viewport, (1,1) the bottom-right.
// A point in front of the camera is inside when both fractions lie in [0, 1].
// A point behind the camera cannot project; it is reported as outside with
// `behind: true` and no finite offset.
function projectPoint(camera, x, y, z) {
  const view = new Vector3(x, y, z).applyMatrix4(camera.matrixWorldInverse);
  const behind = view.z >= 0;
  const ndc = new Vector3(x, y, z).project(camera);
  if (!Number.isFinite(ndc.x) || !Number.isFinite(ndc.y)) {
    return { onScreen: false, offset: null, behind: true };
  }
  const sx = (ndc.x + 1) / 2;
  const sy = (1 - ndc.y) / 2;
  const onScreen = !behind && sx >= 0 && sx <= 1 && sy >= 0 && sy <= 1;
  const offset = onScreen ? 0 : Math.max(-sx, sx - 1, -sy, sy - 1, 0);
  return { onScreen, offset: behind ? null : offset, behind };
}

function fmtOffset(row) {
  if (row.onScreen) return '0.000';
  if (row.behind || row.offset === null) return 'behind';
  return row.offset.toFixed(3);
}

/** Render the committed markdown block (table plus summary) from measured rows. */
export function renderReport(rows = measureExitVisibility()) {
  const lines = [];
  lines.push('| area id | viewport | entered from | exit | on screen? | indicated? | offset |');
  lines.push('|---|---|---|---|---|---|---|');
  for (const row of rows) {
    lines.push(`| ${row.areaId} | ${row.viewport} | ${row.enteredFrom} | ${row.exitDir}→${row.exitTo} | ${row.onScreen ? 'yes' : 'no'} | ${row.indicated ? 'yes' : 'no'} | ${fmtOffset(row)} |`);
  }

  const hiddenByViewport = new Map(VIEWPORTS.map((vp) => [vp.id, 0]));
  const byArea = new Map(AREAS.map((area) => [area.id, { hidden: 0, behind: 0, worst: 0 }]));
  for (const row of rows) {
    if (row.onScreen) continue;
    hiddenByViewport.set(row.viewport, (hiddenByViewport.get(row.viewport) ?? 0) + 1);
    const slot = byArea.get(row.areaId);
    if (!slot) continue;
    slot.hidden += 1;
    if (row.behind) slot.behind += 1;
    else if (row.offset !== null) slot.worst = Math.max(slot.worst, row.offset);
  }

  lines.push('');
  lines.push('### Summary');
  lines.push('');
  lines.push(`Viewports measured: ${VIEWPORTS.map((vp) => vp.id).join(', ')}. ` +
    'These are the supported viewports Kyle set on 2026-12-04 (card #133); ultrawide is card #155.');
  lines.push('');
  lines.push('| viewport | hidden exits |');
  lines.push('|---|---:|');
  for (const vp of VIEWPORTS) lines.push(`| ${vp.id} | ${hiddenByViewport.get(vp.id) ?? 0} |`);

  const worst = [...byArea.entries()]
    .filter(([, slot]) => slot.hidden > 0)
    .sort((a, b) => b[1].hidden - a[1].hidden
      || b[1].behind - a[1].behind
      || b[1].worst - a[1].worst
      || a[0].localeCompare(b[0]))
    .slice(0, 8);

  lines.push('');
  lines.push('Worst areas by hidden exit checks across entry points and viewports:');
  lines.push('');
  lines.push('| area id | hidden exits | behind camera | worst in-front offset |');
  lines.push('|---|---:|---:|---:|');
  if (worst.length === 0) {
    lines.push('| none | 0 | 0 | 0.000 |');
  } else {
    for (const [id, slot] of worst) {
      lines.push(`| ${id} | ${slot.hidden} | ${slot.behind} | ${slot.worst.toFixed(3)} |`);
    }
  }
  return lines.join('\n');
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  console.log(renderReport());
}
