// Optional first- and third-person cameras: the pure view maths (src/core/fpview.ts), the setting
// and its binds, the camera rig system (src/systems/camera-rig.ts), view-relative input, and
// headless runs with each opt-in mode on. Run:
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
const SETTINGS_KEY = 'pixel-knight-neon-settings-v1';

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

test('ThirdPerson::test_boom_sits_behind_and_stops_at_walls', () => {
  assert.deepEqual([...FPV.CAMERA_MODES], ['top', 'first', 'third']);
  assert.equal(FPV.nextCameraMode('top'), 'first');
  assert.equal(FPV.nextCameraMode('first'), 'third');
  assert.equal(FPV.nextCameraMode('third'), 'top', 'the view key cycles back to top-down');

  const open = FPV.tpEye(0, 0, NORTH, FPV.tpBoom(0, 0, NORTH, null));
  close(open.eye.z, FPV.TP.boom, 'facing north, the camera sits south of the knight', 1e-9);
  close(open.eye.x, 0, 'straight behind', 1e-9);
  assert.equal(open.eye.y, FPV.TP.height);
  assert.ok(open.look.z < 0 && open.look.y === FPV.TP.lookHeight, 'looks at a point ahead of the knight');

  const room = { minX: -6, maxX: 6, minZ: -6, maxZ: 6 };
  close(FPV.tpBoom(0, 0, NORTH, room), FPV.TP.boom, 'room centre: full boom');
  close(FPV.tpBoom(0, 5, NORTH, room), 1 + FPV.TP.wallMargin, 'back to the south wall: the boom shortens');
  const eye = FPV.tpEye(0, 5, NORTH, FPV.tpBoom(0, 5, NORTH, room)).eye;
  assert.ok(eye.z <= room.maxZ + FPV.TP.wallMargin + 1e-9, 'camera never ends up behind the wall');
  close(FPV.tpBoom(0, 6.4, NORTH, room), FPV.TP.minBoom, 'never shorter than minBoom');
  for (const z of [6, 6.2, 6.4]) {
    const tight = FPV.tpEye(0, z, NORTH, FPV.tpBoom(0, z, NORTH, room)).eye;
    assert.ok(tight.z <= room.maxZ + 0.8 + 1e-9, 'even pressed to the wall, the camera stays in front of it (walls sit 0.8 out): z ' + z);
  }
  assert.ok(eye.y > FPV.TP.height, 'a shortened boom raises the camera to look over the shoulder');
  const corner = FPV.tpBoom(5.5, 5.5, Math.PI * 0.75, room);
  assert.ok(corner >= FPV.TP.minBoom && corner < FPV.TP.boom, 'a corner limits the boom on both axes');
});

test('FirstPerson::test_setting_defaults_off_and_round_trips', () => {
  const d = ST.defaultSettings();
  assert.equal(d.cameraMode, 'top', 'top-down stays the default view');
  assert.equal(ST.parseSettings(JSON.stringify({ v: 1 })).cameraMode, 'top', 'old saves load top-down');
  assert.equal(ST.parseSettings(JSON.stringify({ v: 1, firstPerson: true })).cameraMode, 'first', 'the first-person-only build\'s setting still loads');
  assert.equal(ST.parseSettings(JSON.stringify({ v: 1, firstPerson: 'yes' })).cameraMode, 'top', 'malformed legacy value is ignored');
  assert.equal(ST.parseSettings(JSON.stringify({ v: 1, cameraMode: 'drone' })).cameraMode, 'top', 'unknown mode is ignored');
  for (const mode of ['first', 'third']) {
    const on = { ...d, cameraMode: mode };
    assert.deepEqual(ST.parseSettings(ST.serializeSettings(on)), on, mode + ' round-trips');
  }
  for (const [a, code] of [['turnLeft', 'KeyU'], ['turnRight', 'KeyO'], ['view', 'KeyT']]) {
    assert.ok(ST.ACTIONS.includes(a), 'rebindable action ' + a);
    assert.deepEqual(d.binds[a], [code], a + ' defaults to ' + code);
    const clash = ST.ACTIONS.filter((o) => o !== a && d.binds[o].includes(code));
    assert.deepEqual(clash, [], code + ' is not already bound');
  }
  const ui = readFileSync(new URL('../src/settingsui.ts', import.meta.url), 'utf8');
  assert.match(ui, /addSelectRow\(this\.panels\.get\('display'\)!, 'Camera', this\.cameraSelect\)/, 'Display tab has the Camera select');
  for (const label of ["['top', 'Top-down (default)']", "['first', 'First person']", "['third', 'Third person (behind the knight)']"]) {
    assert.ok(ui.includes(label), 'Camera option ' + label);
  }
});

function rig({ want = 'top', facing = [0, -1], bounds = null } = {}) {
  const calls = [];
  const rec = (name) => (...args) => { calls.push([name, ...args]); return name === 'takeLook' ? look : undefined; };
  let look = { axis: 0, mouseDx: 0 };
  const state = { want, setting: want, bounds };
  const camera = new PerspectiveCamera(TUNE.camFov, 1, 0.1, 160);
  const sun = new DirectionalLight(0xffffff, 1);
  const player = { x: 1, z: 2, facingX: facing[0], facingZ: facing[1] };
  const r = createCameraRig({
    camera, sun, player,
    post: { setFocusY: rec('setFocusY'), setTiltShift: rec('setTiltShift') },
    input: { setViewYaw: rec('setViewYaw'), takeLook: rec('takeLook'), setPointerLock: rec('setPointerLock') },
    projectToScreen: () => ({ y: 300 }),
    getViewportH: () => 600,
    getBounds: () => state.bounds,
    wantMode: () => state.want,
    getModeSetting: () => state.setting,
    setModeSetting: (mode) => { state.setting = mode; calls.push(['setModeSetting', mode]); },
  });
  return { r, calls, camera, sun, player, state, setLook: (l) => { look = l; } };
}

test('FirstPerson::test_top_down_camera_is_unchanged', () => {
  const { r, calls, camera, sun } = rig();
  r.look(1 / 60);
  r.place({ x: 1.5, z: -2 }, 0, 0);
  assert.equal(r.mode(), 'top');
  assert.equal(r.hidesKnight(), false);
  assert.deepEqual(camera.position.toArray(), [1.5, TUNE.camHeight, -2 + TUNE.camBack], 'same pose game.ts used');
  assert.equal(camera.fov, TUNE.camFov);
  assert.deepEqual(sun.position.toArray(), [1.5 + 8.5, 17, -2 + 5.5], 'sun shadow follows focus');
  assert.deepEqual(calls.find((c) => c[0] === 'setFocusY'), ['setFocusY', 0.5], 'tilt band on the hero');
  assert.equal(r.aim(), null, 'top-down keeps mouse, stick and soft aim');
  assert.ok(!calls.some((c) => c[0] === 'setTiltShift' || c[0] === 'setViewYaw' || c[0] === 'takeLook'), 'no opt-in side effects');
});

test('FirstPerson::test_first_person_pose_turn_aim_and_lock', () => {
  const { r, calls, camera, player, state, setLook } = rig({ want: 'first', facing: [1, 0] });
  r.look(1 / 60);
  r.place({ x: 0, z: 0 }, 0, 0);
  assert.equal(r.mode(), 'first');
  assert.equal(r.hidesKnight(), true, 'first person hides the knight sprite');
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

  state.want = 'top'; // death, results or the setting turned off
  calls.length = 0;
  r.place({ x: 0, z: 0 }, 0, 0);
  assert.equal(r.mode(), 'top');
  assert.equal(camera.fov, TUNE.camFov);
  assert.ok(calls.some((c) => c[0] === 'setTiltShift' && c[1] === true), 'tilt-shift back on');
  assert.ok(calls.some((c) => c[0] === 'setViewYaw' && c[1] === null), 'movement back to screen-relative');

  state.setting = 'top';
  r.toggle();
  assert.equal(state.setting, 'first', 'the view key steps top-down → first');
  r.toggle();
  assert.equal(state.setting, 'third', 'first → third');
  r.toggle();
  assert.equal(state.setting, 'top', 'third → top-down');
});

test('ThirdPerson::test_pose_behind_the_knight_and_controls', () => {
  const bounds = { minX: -8, maxX: 8, minZ: -8, maxZ: 8 };
  const { r, calls, camera, player, state, setLook } = rig({ want: 'third', facing: [0, -1], bounds });
  r.look(1 / 60);
  r.place({ x: 0, z: 0 }, 0, 0);
  assert.equal(r.mode(), 'third');
  assert.equal(r.hidesKnight(), false, 'the knight stays visible');
  assert.equal(camera.fov, FPV.TP.fov);
  close(camera.position.x, player.x, 'straight behind the knight', 1e-9);
  close(camera.position.z, player.z + FPV.TP.boom, 'facing north, the boom reaches south', 1e-9);
  close(camera.position.y, FPV.TP.height, 'boom height', 1e-9);
  const dir = camera.getWorldDirection(camera.position.clone());
  assert.ok(dir.z < -0.8, 'looks north, over the knight');
  assert.ok(calls.some((c) => c[0] === 'setTiltShift' && c[1] === false), 'tilt-shift off');
  assert.ok(calls.some((c) => c[0] === 'setPointerLock' && c[1] === true), 'mouse look wanted while live');
  close(r.aim().z, player.z - FPV.FP.aimReach, 'swings aim straight ahead', 1e-9);

  player.z = 7.5; // backed up against the south wall
  r.look(1 / 60);
  r.place({ x: 0, z: 0 }, 0, 0);
  assert.ok(camera.position.z <= bounds.maxZ + FPV.TP.wallMargin + 1e-9, 'the boom stops at the wall');

  setLook({ axis: -1, mouseDx: 0 });
  r.look(0.25);
  r.place({ x: 0, z: 0 }, 0, 0);
  const yaws = calls.filter((c) => c[0] === 'setViewYaw').map((c) => c[1]);
  close(yaws.at(-1), FPV.fpTurn(FPV.fpTurn(NORTH, 1 / 60, 0, 0), 0.25, -1, 0), 'turning works the same as first person', 1e-9);

  calls.length = 0;
  state.want = 'first'; // third → first keeps the view direction
  r.look(1 / 60);
  r.place({ x: 0, z: 0 }, 0, 0);
  assert.equal(r.mode(), 'first');
  assert.equal(r.hidesKnight(), true);
  close(calls.find((c) => c[0] === 'setViewYaw')[1], yaws.at(-1), 'switching between the opt-in modes keeps the yaw', 1e-9);
});

test('FirstPerson::test_headless_run_uses_view_relative_input', async () => {
  // The first-person-only build's stored setting must still turn first person on.
  const h = await bootGame({ storage: { [SETTINGS_KEY]: JSON.stringify({ v: 1, firstPerson: true }) } });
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

test('ThirdPerson::test_headless_run_with_third_person', async () => {
  const h = await bootGame({ storage: { [SETTINGS_KEY]: JSON.stringify({ v: 1, cameraMode: 'third' }) } });
  h.step(5);
  assert.equal(h.called('setTiltShift', 'post').length, 0, 'title screen stays top-down');
  h.game.startRun('THIRD-PERSON');
  await h.clearScreens();
  h.step(20);
  assert.equal(h.mode(), 'playing');
  const tilt = h.called('setTiltShift', 'post');
  assert.ok(tilt.length >= 1 && tilt.at(-1).args[0] === false, 'a live run switches to third person');
  h.stick(0, -1, 30);
  h.stick(1, 0, 30);
  assert.equal(h.mode(), 'playing', 'walking and strafing in third person keeps the run going');
});
