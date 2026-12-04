// Card #133 CAM-EXIT, edge-indicator slice. Run:
//   node --experimental-strip-types --test tests/pk-133-exit-indicator.test.mjs
// Unit tests pin the projection/clamp maths, then the acceptance test reads the same
// report rows the visibility slice writes and requires every exit to be on screen or
// to have an edge marker inside the viewport. If projectExitMarkers returns [], every
// off-screen row loses its marker and the acceptance test fails on the first one.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PerspectiveCamera } from 'three';

const { projectExitMarkers, exitMarkersForRoom } = await import('../src/systems/exitindicator.ts');
const { measureExitVisibility, VIEWPORTS, EDGE_MARGIN } = await import('../scripts/exit-visibility-report.mjs');

const VIEW = { w: 200, h: 200 };
const MARGIN = 20;

function camera() {
  const cam = new PerspectiveCamera(45, VIEW.w / VIEW.h, 0.1, 100);
  cam.position.set(0, 0, 0);
  cam.lookAt(0, 0, -1);
  cam.updateMatrixWorld();
  return cam;
}

function oneMarker(x, y, z) {
  const markers = projectExitMarkers(camera(), VIEW, [{ id: 'exit', x, y, z }], MARGIN);
  assert.equal(markers.length, 1, `exit at (${x},${y},${z}) gets one marker`);
  return markers[0];
}

test('ExitIndicator::test_on_screen_exits_have_no_marker', () => {
  const cam = camera();
  const markers = projectExitMarkers(cam, VIEW, [
    { id: 'centre', x: 0, y: 0, z: -5 },
    { id: 'near-right', x: 1.5, y: 0, z: -5 },
  ], MARGIN);
  assert.deepEqual(markers, []);
});

test('ExitIndicator::test_marker_clamps_to_the_matching_edge', () => {
  const right = oneMarker(10, 0, -5);
  assert.ok(Math.abs(right.x - (VIEW.w - MARGIN)) < 0.5, 'right marker sits on the right margin');
  assert.ok(Math.abs(right.y - VIEW.h / 2) < 0.5, 'right marker is vertically centred');
  assert.ok(Math.abs(right.angle) < 1e-6, 'right marker points right');

  const left = oneMarker(-10, 0, -5);
  assert.ok(Math.abs(left.x - MARGIN) < 0.5, 'left marker sits on the left margin');
  assert.ok(Math.abs(Math.abs(left.angle) - Math.PI) < 1e-6, 'left marker points left');

  const top = oneMarker(0, 10, -5);
  assert.ok(Math.abs(top.y - MARGIN) < 0.5, 'top marker sits on the top margin');
  assert.ok(Math.abs(top.angle + Math.PI / 2) < 1e-6, 'top marker points up');

  const bottom = oneMarker(0, -10, -5);
  assert.ok(Math.abs(bottom.y - (VIEW.h - MARGIN)) < 0.5, 'bottom marker sits on the bottom margin');
  assert.ok(Math.abs(bottom.angle - Math.PI / 2) < 1e-6, 'bottom marker points down');
});

test('ExitIndicator::test_behind_camera_gets_a_marker', () => {
  const marker = oneMarker(0, 0, 5);
  assert.ok(marker.x >= MARGIN && marker.x <= VIEW.w - MARGIN, 'behind marker x is inside the viewport');
  assert.ok(marker.y >= MARGIN && marker.y <= VIEW.h - MARGIN, 'behind marker y is inside the viewport');
});

test('ExitIndicator::test_room_exits_map_to_markers', () => {
  const markers = exitMarkersForRoom(camera(), VIEW, [
    { x: 0, z: -5, dir: 'n', toId: 'on-screen' },
    { x: 10, z: -5, dir: 'e', toId: 'off-screen' },
  ], MARGIN);
  assert.deepEqual(markers.map((marker) => marker.exitId), ['e:off-screen']);
});

test('ExitIndicator::test_all_exits_visible_or_indicated', () => {
  const rows = measureExitVisibility();
  assert.ok(rows.length > 0, 'the report has exit rows');
  for (const row of rows) {
    const where = `${row.areaId} ${row.viewport} entered from ${row.enteredFrom} exit ${row.exitDir}→${row.exitTo}`;
    assert.ok(row.onScreen || row.indicated, `${where} is visible or indicated`);
    if (row.onScreen) continue;
    assert.equal(typeof row.markerX, 'number', `${where} has a marker x`);
    assert.equal(typeof row.markerY, 'number', `${where} has a marker y`);
    assert.ok(row.markerInside, `${where} marker is inside the viewport`);
    const viewport = VIEWPORTS.find((vp) => vp.id === row.viewport);
    assert.ok(viewport, `${where} names a measured viewport`);
    assert.ok(row.markerX >= EDGE_MARGIN && row.markerX <= viewport.width - EDGE_MARGIN, `${where} marker x keeps the edge margin`);
    assert.ok(row.markerY >= EDGE_MARGIN && row.markerY <= viewport.height - EDGE_MARGIN, `${where} marker y keeps the edge margin`);
  }
});
