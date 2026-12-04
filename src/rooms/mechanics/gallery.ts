// Standalone gallery for the room-mechanic proofs of concept (card #148). Loaded by mechanics.html only;
// it builds its own scene, camera and a player proxy and never touches src/game.ts.
//   mechanics.html?el=<id>          play one element by hand
//   mechanics.html?el=<id>&auto=1   the core's autopilot plays it (same function the tests drive)
import * as THREE from 'three';
import { NO_INPUT } from '../../core/mechanics/common.ts';
import { MECHANICS, PLANNED, findMechanic } from './index.ts';
import type { ActorProxy, MechCtx, MechInstance } from './types.ts';

const params = new URLSearchParams(location.search);
const wanted = params.get('el');
const auto = params.get('auto') === '1';
const current = findMechanic(wanted) ?? MECHANICS[0];

const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
document.getElementById('stage')!.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x121722);
scene.add(new THREE.HemisphereLight(0xbfd8ff, 0x1a1f2e, 1.1));
const sun = new THREE.DirectionalLight(0xffe2b0, 2.2);
sun.position.set(-6, 14, 6);
sun.castShadow = true;
sun.shadow.camera.left = -14;
sun.shadow.camera.right = 14;
sun.shadow.camera.top = 14;
sun.shadow.camera.bottom = -14;
scene.add(sun);
const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
camera.position.set(0, 15, 9);
camera.lookAt(0, 0, 0);

const world = new THREE.Group();
scene.add(world);
const ctx: MechCtx = { group: world, solids: [], hazards: [] };
const instance: MechInstance = current.build(ctx);

const hero = new THREE.Mesh(new THREE.CapsuleGeometry(0.28, 0.6, 4, 12), new THREE.MeshStandardMaterial({ color: 0x7ce8ff, emissive: 0x7ce8ff, emissiveIntensity: 0.15 }));
hero.castShadow = true;
const nose = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 0.3), new THREE.MeshBasicMaterial({ color: 0xf4e6c8 }));
hero.add(nose);
scene.add(hero);

const actor: ActorProxy = { input: { ...NO_INPUT }, x: 0, z: 0, fx: 1, fz: 0, dashing: false, hits: 0 };

const keys = new Set<string>();
addEventListener('keydown', (e) => {
  keys.add(e.code);
  if (e.code === 'KeyR') instance.reset();
  if (/^Digit[1-9]$/.test(e.code)) {
    const target = MECHANICS[Number(e.code.slice(5)) - 1];
    if (target) location.search = `?el=${target.id}${auto ? '&auto=1' : ''}`;
  }
  if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
});
addEventListener('keyup', (e) => keys.delete(e.code));

function readKeys() {
  const mx = (keys.has('KeyD') || keys.has('ArrowRight') ? 1 : 0) - (keys.has('KeyA') || keys.has('ArrowLeft') ? 1 : 0);
  const mz = (keys.has('KeyS') || keys.has('ArrowDown') ? 1 : 0) - (keys.has('KeyW') || keys.has('ArrowUp') ? 1 : 0);
  return { mx, mz, dash: keys.has('Space'), attack: keys.has('KeyJ'), throwing: keys.has('KeyK'), ax: 0, az: 0, climb: keys.has('KeyC') || keys.has('Space'), grapple: keys.has('KeyK'), parry: keys.has('KeyL'), interact: keys.has('KeyE') };
}

// Dark text panel in the project palette: background #121722, text #f4e6c8, accent #7ce8ff.
const panel = document.getElementById('panel')!;
const hudLine = document.createElement('p');
function renderPanel(): void {
  const list = MECHANICS.map((m, i) => `<li${m.id === current.id ? ' class="on"' : ''}><a href="?el=${m.id}${auto ? '&auto=1' : ''}">${i + 1}. ${m.name}</a> <span>${m.ability}, ~${m.secondsAdded} s</span></li>`).join('');
  const planned = PLANNED.map((id) => `<li class="todo">${id}</li>`).join('');
  panel.innerHTML = `<h1>Room mechanics gallery</h1><p class="sub">${current.name}${auto ? ' (autopilot)' : ''}</p><p>${current.blurb}</p><p class="keys">${current.controls}. R resets, 1-${MECHANICS.length} switch.</p>`;
  panel.appendChild(hudLine);
  panel.insertAdjacentHTML('beforeend', `<ul>${list}</ul><details><summary>${PLANNED.length} more planned</summary><ul>${planned}</ul></details>`);
}
renderPanel();

function resize(): void {
  const stage = renderer.domElement.parentElement!;
  const w = stage.clientWidth;
  const h = stage.clientHeight;
  renderer.setSize(w, h);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
}
addEventListener('resize', resize);
resize();

// `&ff=<seconds>` (with auto=1) pre-plays that much autopilot at fixed 1/60 s, for screenshots and checks.
const fastForward = auto ? Math.max(0, Number(params.get('ff')) || 0) : 0;
for (let n = 0; n < Math.round(fastForward * 60); n++) {
  actor.input = instance.autopilot();
  instance.update(1 / 60, actor);
}

let last = -1;
let shown = '';
function frame(now: number): void {
  const dt = last < 0 ? 0 : (now - last) / 1000;
  last = now;
  actor.input = auto ? instance.autopilot() : readKeys();
  instance.update(dt, actor);
  hero.position.set(actor.x, 0.6, actor.z);
  hero.rotation.y = Math.atan2(actor.fx, actor.fz);
  (hero.material as THREE.MeshStandardMaterial).emissiveIntensity = actor.dashing ? 1.4 : 0.15;
  const line = `${instance.status().toUpperCase()}: ${instance.hud()}`;
  if (line !== shown) { hudLine.textContent = line; hudLine.className = `status ${instance.status()}`; shown = line; }
  renderer.render(scene, camera);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// For the check script and screenshots: read-only view of the core.
(window as unknown as Record<string, unknown>).__mech = {
  id: current.id,
  status: () => instance.status(),
  frame: () => instance.frame(),
  events: () => instance.events().slice(),
};
