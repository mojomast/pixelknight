// Showcase for the room-mechanic proofs of concept (card #148). Loaded by showcase.html only; it never
// touches src/game.ts. It reuses the registry's MechDescriptor/MechInstance and the pure cores, so there is
// no second implementation of any element: this file only dresses a room around them and sequences them.
//   showcase.html?el=<id>        one element in a dressed room, autopilot loops it like a demo GIF
//   showcase.html?level=demo     five elements in three adjacent rooms, one continuous space
// Both take &auto=0|1 (single mode defaults to 1, level mode to 0) and &ff=<s> to pre-play for screenshots.
import * as THREE from 'three';
import { NO_INPUT, type MechInput } from '../../core/mechanics/common.ts';
import { CAPTIONS, DEMO_LEVEL, ROOM_BOX } from '../../core/mechanics/showcase-data.ts';
import { box, mat } from './kit.ts';
import { MECHANICS, findMechanic } from './index.ts';
import type { ActorProxy, MechDescriptor, MechInstance } from './types.ts';

const params = new URLSearchParams(location.search);
const levelMode = params.get('level') === 'demo';
let auto = params.get('auto') ? params.get('auto') === '1' : !levelMode;
const single = findMechanic(params.get('el')) ?? MECHANICS[0];

const HOLD = 2; // seconds to hold on the result
const WALK_SPEED = 5;
const CELL = 26; // distance between cell centres in the level; each cell is one element's floor
const HALF_Z = 10.5;
const DOOR = 3.2; // doorway gap width
const WALL_H = 2.2;
const WALL_T = 0.6;

const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
document.getElementById('stage')!.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0b0e16);
scene.add(new THREE.HemisphereLight(0x8fa8d8, 0x1a1f2e, 0.7));
const moon = new THREE.DirectionalLight(0xbfd0ff, 0.9);
moon.position.set(-6, 14, 8);
scene.add(moon);
const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 120);

// --- dressed room -------------------------------------------------------------------------------------
const wallMat = mat(0x2a3246);
const floorMat = mat(0x171d2b);
const dressing = new THREE.Group();
scene.add(dressing);
const torches:{ light: THREE.PointLight; base: number; phase: number }[] = [];

function torch(x: number, z: number): void {
  const post = box(dressing, x, z, 0.25, 1.4, 0.25, mat(0x3a2f35), 0.7);
  post.castShadow = false;
  const flame = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffb060 }));
  flame.position.set(x, 1.6, z);
  dressing.add(flame);
  const light = new THREE.PointLight(0xffa24a, 150, 0, 2); // the game's warm torch colour
  light.position.set(x, 2.2, z + (z < 0 ? 0.8 : -0.8));
  dressing.add(light);
  torches.push({ light, base: 150, phase: x * 1.7 });
}

/** Floor slab plus four walls; the west and/or east end wall gets a doorway gap centred on z = zc. */
function dress(x0: number, x1: number, z0: number, z1: number, zc: number, doorWest: boolean, doorEast: boolean): void {
  const cx = (x0 + x1) / 2;
  const cz = (z0 + z1) / 2;
  box(dressing, cx, cz, x1 - x0, 0.2, z1 - z0, floorMat, -0.18).castShadow = false;
  box(dressing, cx, z0 - WALL_T / 2, x1 - x0 + WALL_T * 2, WALL_H, WALL_T, wallMat);
  box(dressing, cx, z1 + WALL_T / 2, x1 - x0 + WALL_T * 2, WALL_H, WALL_T, wallMat);
  const endWall = (x: number, door: boolean): void => {
    if (!door) { box(dressing, x, cz, WALL_T, WALL_H, z1 - z0, wallMat); return; }
    const a = z0, b = zc - DOOR / 2, c = zc + DOOR / 2, d = z1;
    box(dressing, x, (a + b) / 2, WALL_T, WALL_H, b - a, wallMat);
    box(dressing, x, (c + d) / 2, WALL_T, WALL_H, d - c, wallMat);
  };
  endWall(x0 - WALL_T / 2, doorWest);
  endWall(x1 + WALL_T / 2, doorEast);
}

// --- stages -------------------------------------------------------------------------------------------
interface Stage {
  desc: MechDescriptor;
  inst: MechInstance;
  cx: number;
  proxy: ActorProxy;
  start: { x: number; z: number };
}

const newProxy = (): ActorProxy => ({ input: { ...NO_INPUT }, x: 0, z: 0, fx: 1, fz: 0, dashing: false, hits: 0 });

function addStage(desc: MechDescriptor, cx: number): Stage {
  const group = new THREE.Group();
  group.position.x = cx;
  scene.add(group);
  const inst = desc.build({ group, solids: [], hazards: [] });
  const proxy = newProxy();
  inst.update(0, proxy); // sync the meshes to the initial state and read the start pose
  return { desc, inst, cx, proxy, start: { x: proxy.x, z: proxy.z } };
}

const stages: Stage[] = [];
/** Room index for each stage, for the HUD strip. */
const roomOf: number[] = [];
if (levelMode) {
  let k = 0;
  DEMO_LEVEL.forEach((room, ri) => {
    const first = k;
    for (const id of room.elements) {
      const d = findMechanic(id);
      if (!d) throw new Error(`level names unbuilt element ${id}`);
      stages.push(addStage(d, k * CELL));
      roomOf.push(ri);
      k++;
    }
    const x0 = first * CELL - CELL / 2;
    const x1 = (k - 1) * CELL + CELL / 2;
    dress(x0, x1, -HALF_Z, HALF_Z, 0, ri > 0, ri < DEMO_LEVEL.length - 1);
    for (let c = first; c < k; c++) { torch(c * CELL - 8, -HALF_Z + 0.5); torch(c * CELL + 8, -HALF_Z + 0.5); }
  });
} else {
  stages.push(addStage(single, 0));
  roomOf.push(0);
  const b = ROOM_BOX[single.id] ?? { cz: 0, w: 22, d: 14 };
  const hx = b.w / 2 + 1;
  dress(-hx, hx, b.cz - b.d / 2 - 1, b.cz + b.d / 2 + 1, b.cz, false, true);
  torch(-hx + 3, b.cz - b.d / 2 - 0.5);
  torch(hx - 3, b.cz - b.d / 2 - 0.5);
}

// --- hero ---------------------------------------------------------------------------------------------
const hero = new THREE.Mesh(new THREE.CapsuleGeometry(0.28, 0.6, 4, 12), new THREE.MeshStandardMaterial({ color: 0x7ce8ff, emissive: 0x7ce8ff, emissiveIntensity: 0.15 }));
hero.castShadow = true;
hero.add(new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 0.3), new THREE.MeshBasicMaterial({ color: 0xf4e6c8 })));
scene.add(hero);

// --- input --------------------------------------------------------------------------------------------
const keys = new Set<string>();
function readKeys(): MechInput {
  const mx = (keys.has('KeyD') || keys.has('ArrowRight') ? 1 : 0) - (keys.has('ArrowLeft') ? 1 : 0); // A is the autopilot toggle here, so left is the arrow key
  const mz = (keys.has('KeyS') || keys.has('ArrowDown') ? 1 : 0) - (keys.has('KeyW') || keys.has('ArrowUp') ? 1 : 0);
  return { mx, mz, dash: keys.has('Space'), attack: keys.has('KeyJ'), throwing: keys.has('KeyK'), ax: 0, az: 0, climb: keys.has('KeyC') || keys.has('Space'), grapple: keys.has('KeyK'), parry: keys.has('KeyL'), interact: keys.has('KeyE') };
}

// --- sequencing ---------------------------------------------------------------------------------------
type Phase = 'play' | 'hold' | 'walk' | 'clear';
let phase: Phase = 'play';
let idx = 0;
let timer = 0;
let waypoints: { x: number; z: number }[] = [];
const heroPos = { x: stages[0].start.x + stages[0].cx, z: stages[0].start.z, fx: 1, fz: 0 };

function resetStage(i: number): void {
  const s = stages[i];
  s.inst.reset();
  s.inst.update(0, s.proxy);
  heroPos.x = s.cx + s.proxy.x;
  heroPos.z = s.proxy.z;
  phase = 'play';
  timer = 0;
}

function restartAll(): void {
  for (let i = stages.length - 1; i >= 0; i--) resetStage(i);
  idx = 0;
}

function startWalk(): void {
  const s = stages[idx];
  const n = stages[idx + 1];
  // Out through the east doorway (cell edge, z = 0), then to the next element's start. The cores are idle
  // during the walk, so this is a scripted carry, not gameplay.
  waypoints = [{ x: s.cx + CELL / 2, z: 0 }, { x: n.cx + n.start.x, z: n.start.z }];
  phase = 'walk';
}

function tick(dt: number): void {
  const s = stages[idx];
  if (phase === 'play') {
    s.proxy.input = auto ? s.inst.autopilot() : readKeys();
    s.inst.update(dt, s.proxy);
    heroPos.x = s.cx + s.proxy.x;
    heroPos.z = s.proxy.z;
    heroPos.fx = s.proxy.fx;
    heroPos.fz = s.proxy.fz;
    if (s.inst.status() !== 'running') { phase = 'hold'; timer = 0; }
  } else if (phase === 'hold') {
    s.inst.update(dt, s.proxy); // keep effects easing
    timer += dt;
    const ok = s.inst.status() === 'done';
    if (ok && levelMode) {
      if (timer >= 0.8) { if (idx + 1 < stages.length) startWalk(); else { phase = 'clear'; timer = 0; } }
    } else if (auto && timer >= HOLD) {
      if (levelMode) resetStage(idx); else resetStage(0);
    }
  } else if (phase === 'walk') {
    const w = waypoints[0];
    const dx = w.x - heroPos.x;
    const dz = w.z - heroPos.z;
    const dist = Math.hypot(dx, dz);
    const step = WALK_SPEED * dt;
    if (dist <= step) {
      heroPos.x = w.x;
      heroPos.z = w.z;
      waypoints.shift();
      if (waypoints.length === 0) { idx++; phase = 'play'; }
    } else {
      heroPos.fx = dx / dist;
      heroPos.fz = dz / dist;
      heroPos.x += heroPos.fx * step;
      heroPos.z += heroPos.fz * step;
    }
  } else {
    timer += dt;
    if (auto && timer >= HOLD) restartAll();
  }
}

addEventListener('keydown', (e) => {
  keys.add(e.code);
  if (e.code === 'KeyR') { if (phase === 'clear') restartAll(); else if (phase !== 'walk') resetStage(idx); }
  if (e.code === 'KeyA') { auto = !auto; renderCard(); }
  if (!levelMode && /^Digit[1-9]$/.test(e.code)) {
    const target = MECHANICS[Number(e.code.slice(5)) - 1];
    if (target) location.search = `?el=${target.id}${params.get('auto') ? `&auto=${auto ? 1 : 0}` : ''}`;
  }
  if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
});
addEventListener('keyup', (e) => keys.delete(e.code));

// --- overlay ------------------------------------------------------------------------------------------
const card = document.getElementById('card')!;
const strip = document.getElementById('strip')!;
const nav = document.getElementById('nav')!;
let cardFor = '';
function renderCard(): void {
  const d = stages[idx].desc;
  const cap = CAPTIONS[d.id] ?? { does: d.blurb, reference: '' };
  cardFor = `${d.id}|${auto}`;
  card.innerHTML = `<h1>${d.name}</h1><p class="meta">Ability: ${d.ability} &middot; adds ~${d.secondsAdded} s</p><p>${cap.does}</p>${cap.reference ? `<p class="ref">Reference: ${cap.reference}</p>` : ''}<p class="keys">${d.controls}. R reset, A toggles autopilot (${auto ? 'on' : 'off'}; left is the arrow key while it is off)${levelMode ? '' : `, 1-${MECHANICS.length} switch`}.</p><p class="status" id="status"></p>`;
}
nav.innerHTML = levelMode
  ? '<a href="showcase.html">Showcase each element</a> <a href="mechanics.html">Gallery</a>'
  : '<a href="showcase.html?level=demo">Combined level preview</a> <a href="mechanics.html">Gallery</a>';
if (!levelMode) {
  strip.textContent = single.name;
}

function updateOverlay(): void {
  if (cardFor !== `${stages[idx].desc.id}|${auto}`) renderCard();
  const st = stages[idx].inst;
  const el = document.getElementById('status')!;
  const text = phase === 'clear' ? 'LEVEL CLEAR' : phase === 'walk' ? 'ONWARD...' : `${st.status().toUpperCase()}: ${st.hud()}`;
  if (el.textContent !== text) { el.textContent = text; el.className = `status ${phase === 'clear' ? 'done' : phase === 'walk' ? '' : st.status()}`; }
  if (levelMode) {
    const r = roomOf[idx];
    const names = DEMO_LEVEL[r].elements.map((id) => findMechanic(id)?.name ?? id).join(' + ');
    const line = `ROOM ${r + 1}/${DEMO_LEVEL.length} — ${names}`;
    if (strip.textContent !== line) strip.textContent = line;
  }
}

// --- loop ---------------------------------------------------------------------------------------------
function resize(): void {
  const stageEl = renderer.domElement.parentElement!;
  const w = stageEl.clientWidth;
  const h = stageEl.clientHeight;
  renderer.setSize(w, h);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
}
addEventListener('resize', resize);
resize();

const cam = { x: 0 };
function camTarget(): number {
  if (levelMode) return heroPos.x;
  return 0;
}
cam.x = camTarget();
const camZ = !levelMode ? (ROOM_BOX[single.id]?.cz ?? 0) : 0;

const fastForward = auto ? Math.max(0, Number(params.get('ff')) || 0) : 0;
for (let n = 0; n < Math.round(fastForward * 60); n++) tick(1 / 60);
cam.x = camTarget();

let last = -1;
function frame(now: number): void {
  const dt = last < 0 ? 0 : Math.min((now - last) / 1000, 0.1);
  last = now;
  tick(dt);
  hero.position.set(heroPos.x, 0.6, heroPos.z);
  hero.rotation.y = Math.atan2(heroPos.fx, heroPos.fz);
  const dashing = phase === 'play' && stages[idx].proxy.dashing;
  (hero.material as THREE.MeshStandardMaterial).emissiveIntensity = dashing ? 1.4 : 0.15;
  cam.x += (camTarget() - cam.x) * Math.min(1, dt * 4);
  camera.position.set(cam.x, 15, camZ + 9);
  camera.lookAt(cam.x, 0, camZ);
  const t = now / 1000;
  for (const f of torches) f.light.intensity = f.base * (0.88 + 0.08 * Math.sin(t * 11 + f.phase) + 0.04 * Math.sin(t * 23 + f.phase * 2));
  updateOverlay();
  renderer.render(scene, camera);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// For the check script and screenshots: read-only view.
(window as unknown as Record<string, unknown>).__showcase = {
  mode: levelMode ? 'level' : 'single',
  phase: () => phase,
  stage: () => idx,
  ids: stages.map((s) => s.desc.id),
  status: () => stages[idx].inst.status(),
};
