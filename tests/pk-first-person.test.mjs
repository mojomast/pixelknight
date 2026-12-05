// Optional first-person camera: the pure view maths (src/core/fpview.ts), the setting and its
// binds, the camera rig system (src/systems/camera-rig.ts), view-relative input, and a headless
// run with the setting on. Run:
//   node --experimental-strip-types --test tests/pk-first-person.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DirectionalLight, PerspectiveCamera } from 'three';
import { bootGame, harnessImport } from './harness/game.mjs';

const FPV = await import('../src/core/fpview.ts');
const ST = await import('../src/settings.ts');
const { TUNE } = await harnessImport('../../src/tune.ts');
const { createCameraRig } = await harnessImport('../../src/systems/camera-rig.ts');

const close = (a, b, msg, eps = 1e-9) => assert.ok(Math.abs(a - b) <= eps, `${msg}: ${a} vs ${b}`);
const NORTH = Math.PI;
const EAST = Math.PI / 2;

test('FirstPerson::test_yaw_convention_matches_the_knight_facing', () => {
  close(FPV.yawFromFacing(0, -1), NORTH, 'facing north (the room-start facing) is π');
  close(FPV.yawFromFacing(1, 0), EAST, 'facing east is π/2');
  close(FPV.yawFromFacing(0, 0), NORTH, 'no facing falls back to north');
  const f = FPV.fpForward(EAST);
  close(f.x, 1, 'forward x'); close(f.z, 0, 'forward z', 1e-12);
  for (const y of [-7, -Math.PI, 0, 3.5, 12, Math.PI * 5]) {
    const w = FPV.wrapYaw(y);
    assert.ok(w > -Math.PI - 1e-12 && w <= Math.PI + 1e-12, 'wrapped into (-π, π]: ' + y);
    close(Math.sin(w), Math.sin(y), 'same direction sin ' + y, 1e-9);
    close(Math.cos(w), Math.cos(y), 'same direction cos ' + y, 1e-9);
  }
});

test('FirstPerson::test_movement_is_view_relative', () => {
  // up = forward, right = strafe right, for a view facing north and a view facing east.
  const cases = [
    [NORTH, 0, -1, 0, -1], [NORTH, 1, 0, 1, 0], [NORTH, 0, 1, 0, 1], [NORTH, -1, 0, -1, 0],
    [EAST, 0, -1, 1, 0], [EAST, 1, 0, 0, 1], [EAST, -1, 0, 0, -1],
  ];
  for (const [yaw, wx, wz, ex, ez] of cases) {
    const w = FPV.fpWishToWorld(yaw, wx, wz);
    close(w.x, ex, `yaw ${yaw.toFixed(2)} wish (${wx},${wz}) x`, 1e-12);
    close(w.z, ez, `yaw ${yaw.toFixed(2)} wish (${wx},${wz}) z`, 1e-12);
  }
  const d = FPV.fpWishToWorld(0.7, Math.SQRT1_2, -Math.SQRT1_2);
  close(Math.hypot(d.x, d.z), 1, 'length preserved, so the diagonal clamp still holds', 1e-12);
});

test('FirstPerson::test_turning_eye_and_aim', () => {
  assert.ok(FPV.fpTurn(NORTH, 0.1, 1, 0) < NORTH, 'a right turn from north swings toward east');
  close(FPV.fpTurn(NORTH, 0.5, 1, 0), NORTH - FPV.FP.turnSpeed * 0.5, 'turn keys/stick use turnSpeed');
  close(FPV.fpTurn(NORTH, 0, 0, 100), NORTH - 100 * FPV.FP.mouseSens, 'mouse right turns right');
  close(FPV.fpTurn(1, 0.1, 9, 0), FPV.fpTurn(1, 0.1, 1, 0), 'axis clamps to 1');
  close(FPV.fpTurn(1, 0.1, Number.NaN, Number.NaN), 1, 'bad input does not move the view');
  const { eye, look } = FPV.fpEye(2, 3, NORTH);
  assert.deepEqual([eye.x, eye.y, eye.z], [2, FPV.FP.eyeHeight, 3], 'eye sits on the knight at eye height');
  assert.ok(look.z < eye.z && look.y < eye.y, 'looks north and a little down');
  const aim = FPV.fpAim(2, 3, EAST);
  close(aim.x, 2 + FPV.FP.aimReach, 'aim is straight ahead'); close(aim.z, 3, 'aim z', 1e-12);
});

test('FirstPerson::test_setting_defaults_off_and_round_trips', () => {
  const d = ST.defaultSettings();
  assert.equal(d.firstPerson, false, 'top-down stays the default view');
  assert.equal(ST.parseSettings(JSON.stringify({ v: 1 })).firstPerson, false, 'old saves load with it off');
  assert.equal(ST.parseSettings(JSON.stringify({ v: 1, firstPerson: 'yes' })).firstPerson, false, 'malformed value is ignored');
  const on = { ...d, firstPerson: true };
  assert.deepEqual(ST.parseSettings(ST.serializeSettings(on)), on);
  for (const [a, code] of [['turnLeft', 'KeyU'], ['turnRight', 'KeyO'], ['view', 'KeyT']]) {
    assert.ok(ST.ACTIONS.includes(a), 'rebindable action ' + a);
    assert.deepEqual(d.binds[a], [code], a + ' defaults to ' + code);
    const clash = ST.ACTIONS.filter((o) => o !== a && d.binds[o].includes(code));
    assert.deepEqual(clash, [], code + ' is not already bound');
  }
  const ui = readFileSync(new URL('../src/settingsui.ts', import.meta.url), 'utf8');
  assert.match(ui, /addToggle\(panel, 'firstPerson', 'First-person camera'\)/, 'Display tab has the toggle');
});

function rig({ want = false, facing = [0, -1] } = {}) {
  const calls = [];
  const rec = (name) => (...args) => { calls.push([name, ...args]); return name === 'takeLook' ? look : undefined; };
  let look = { axis: 0, mouseDx: 0 };
  const state = { want, setting: want };
  const camera = new PerspectiveCamera(TUNE.camFov, 1, 0.1, 160);
  const sun = new DirectionalLight(0xffffff, 1);
  const player = { x: 1, z: 2, facingX: facing[0], facingZ: facing[1] };
  const r = createCameraRig({
    camera, sun, player,
    post: { setFocusY: rec('setFocusY'), setTiltShift: rec('setTiltShift') },
    input: { setViewYaw: rec('setViewYaw'), takeLook: rec('takeLook'), setPointerLock: rec('setPointerLock') },
    projectToScreen: () => ({ y: 300 }),
    getViewportH: () => 600,
    wantFirstPerson: () => state.want,
    isFirstPersonSetting: () => state.setting,
    setFirstPerson: (on) => { state.setting = on; calls.push(['setFirstPerson', on]); },
  });
  return { r, calls, camera, sun, player, state, setLook: (l) => { look = l; } };
}

test('FirstPerson::test_top_down_camera_is_unchanged', () => {
  const { r, calls, camera, sun } = rig();
  r.look(1 / 60);
  r.place({ x: 1.5, z: -2 }, 0, 0);
  assert.equal(r.isFirstPerson(), false);
  assert.deepEqual(camera.position.toArray(), [1.5, TUNE.camHeight, -2 + TUNE.camBack], 'same pose game.ts used');
  assert.equal(camera.fov, TUNE.camFov);
  assert.deepEqual(sun.position.toArray(), [1.5 + 8.5, 17, -2 + 5.5], 'sun shadow follows focus');
  assert.deepEqual(calls.find((c) => c[0] === 'setFocusY'), ['setFocusY', 0.5], 'tilt band on the hero');
  assert.equal(r.aim(), null, 'top-down keeps mouse, stick and soft aim');
  assert.ok(!calls.some((c) => c[0] === 'setTiltShift' || c[0] === 'setViewYaw' || c[0] === 'takeLook'), 'no first-person side effects');
});

test('FirstPerson::test_first_person_pose_turn_aim_and_lock', () => {
  const { r, calls, camera, player, state, setLook } = rig({ want: true, facing: [1, 0] });
  r.look(1 / 60);
  r.place({ x: 0, z: 0 }, 0, 0);
  assert.equal(r.isFirstPerson(), true);
  assert.equal(camera.fov, FPV.FP.fov);
  assert.deepEqual(camera.position.toArray(), [player.x, FPV.FP.eyeHeight, player.z], 'camera at the knight\'s eyes');
  const dir = camera.getWorldDirection(camera.position.clone());
  assert.ok(dir.x > 0.9, 'starts looking the way the knight faced (east)');
  assert.ok(calls.some((c) => c[0] === 'setTiltShift' && c[1] === false), 'tilt-shift off');
  assert.ok(calls.some((c) => c[0] === 'setPointerLock' && c[1] === true), 'mouse look wanted while live');
  const a = r.aim();
  close(a.x, player.x + FPV.FP.aimReach, 'swings aim straight ahead', 1e-9);

  setLook({ axis: 1, mouseDx: 0 });
  r.look(0.5);
  r.place({ x: 0, z: 0 }, 0, 0);
  const yaws = calls.filter((c) => c[0] === 'setViewYaw').map((c) => c[1]);
  close(yaws.at(-1), FPV.fpTurn(EAST, 0.5, 1, 0), 'input gets the turned view yaw', 1e-9);

  calls.length = 0;
  r.place({ x: 0, z: 0 }, 0, 0); // no look() this frame: a menu or pause is up
  assert.ok(calls.some((c) => c[0] === 'setPointerLock' && c[1] === false), 'menus get the cursor back');

  state.want = false; // death, results or the setting turned off
  calls.length = 0;
  r.place({ x: 0, z: 0 }, 0, 0);
  assert.equal(r.isFirstPerson(), false);
  assert.equal(camera.fov, TUNE.camFov);
  assert.ok(calls.some((c) => c[0] === 'setTiltShift' && c[1] === true), 'tilt-shift back on');
  assert.ok(calls.some((c) => c[0] === 'setViewYaw' && c[1] === null), 'movement back to screen-relative');

  r.toggle();
  assert.equal(state.setting, false, 'toggle flips the stored setting');
  r.toggle();
  assert.equal(state.setting, true);
});

test('FirstPerson::test_headless_run_uses_view_relative_input', async () => {
  const h = await bootGame({ storage: { 'pixel-knight-neon-settings-v1': JSON.stringify({ v: 1, firstPerson: true }) } });
  h.step(5);
  assert.equal(h.called('setTiltShift', 'post').length, 0, 'title screen stays top-down');
  h.game.startRun('FIRST-PERSON');
  await h.clearScreens();
  h.step(20);
  assert.equal(h.mode(), 'playing');
  const tilt = h.called('setTiltShift', 'post');
  assert.ok(tilt.length >= 1 && tilt.at(-1).args[0] === false, 'a live run switches to first person');
  h.stick(0, -1, 30); // walk "forward" while in first person: the run keeps going
  assert.equal(h.mode(), 'playing');

  const { Input } = await harnessImport('../../src/input.ts');
  const input = new Input();
  const pad = (axes) => input.setInjected({ buttons: Array(17).fill(false), axes });
  pad([0, -1, 0, 0]);
  input.setViewYaw(EAST);
  const w = input.wish();
  close(w.x, 1, 'stick up walks east when looking east', 1e-9);
  close(w.z, 0, 'no drift', 1e-9);
  input.setViewYaw(null);
  const t = input.wish();
  close(t.z, -1, 'top-down: stick up is north again', 1e-9);
  pad([0, 0, 1, 0]);
  input.wish();
  assert.equal(input.takeLook().axis, 1, 'right stick turns');
  assert.deepEqual(input.edges().view, false, 'the view toggle is an edge in the Buttons record');
});
