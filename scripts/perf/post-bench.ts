// Post-processing benchmark page (card #51). Served by `vite` in dev mode and driven by
// scripts/perf/measure-post.mjs. It renders ONE fixed synthetic scene through the real
// `createPost` chain and through isolated single-pass chains, and times each variant.
// Frame times come from whatever rasteriser the browser has; on a box without a GPU that is a
// software rasteriser, so the numbers are ratios, not hardware predictions.
import {
  AmbientLight, BoxGeometry, CapsuleGeometry, Color, DirectionalLight, Fog, Mesh,
  MeshStandardMaterial, PerspectiveCamera, PlaneGeometry, RenderPipeline, Scene, WebGPURenderer,
  ACESFilmicToneMapping,
} from 'three/webgpu';
import { float, pass, renderOutput, screenUV, texture3D, uniform, vec4, mix } from 'three/tsl';
import { bloom } from 'three/addons/tsl/display/BloomNode.js';
import { lut3D } from 'three/addons/tsl/display/Lut3DNode.js';
import { ao } from 'three/addons/tsl/display/GTAONode.js';
import { vignette } from 'three/addons/tsl/display/CRT.js';
import { buildHd2dLut, createPost, createTiltShiftDof } from '../../src/post.ts';
import { DOF_BASELINE, DOF_KERNEL } from '../../src/core/dofkernel.ts';
import type { QualityTier } from '../../src/core/types.ts';

const W = 1280;
const H = 720;
const FOCUS_Y = 0.5;
const BLUR = 0.0056; // the shipped `high` blur amount

function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const renderer = new WebGPURenderer({ antialias: false, forceWebGL: true });
renderer.setPixelRatio(1);
renderer.setSize(W, H);
renderer.toneMapping = ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.18;
document.body.appendChild(renderer.domElement);
await renderer.init();

// Fixed scene: seeded boxes (every ninth one emissive, so bloom has something to do), a floor, a hero.
const scene = new Scene();
scene.background = new Color(0x1a1530);
scene.fog = new Fog(0x1a1530, 18, 60);
const camera = new PerspectiveCamera(35, W / H, 0.1, 160);
camera.position.set(0, 9.4, 17.5);
camera.lookAt(0, 0, 10);
scene.add(new AmbientLight(0x6a6a9a, 0.9));
const sun = new DirectionalLight(0xffe6c0, 2.2);
sun.position.set(6, 12, 8);
scene.add(sun);
const floor = new Mesh(new PlaneGeometry(60, 60), new MeshStandardMaterial({ color: 0x4a4560, roughness: 0.9 }));
floor.rotation.x = -Math.PI / 2;
scene.add(floor);
const r = rng(51);
const boxGeo = new BoxGeometry(1, 1, 1);
for (let i = 0; i < 90; i++) {
  const glow = i % 9 === 0;
  const m = new MeshStandardMaterial({
    color: new Color().setHSL(r(), 0.45, 0.5),
    roughness: 0.7,
    emissive: glow ? new Color().setHSL(r(), 0.9, 0.6) : new Color(0x000000),
    emissiveIntensity: glow ? 3.2 : 0,
  });
  const b = new Mesh(boxGeo, m);
  const s = 0.6 + r() * 1.6;
  b.scale.set(s, s * (0.6 + r() * 2), s);
  b.position.set((r() - 0.5) * 26, b.scale.y / 2, 10 + (r() - 0.5) * 22);
  b.rotation.y = r() * 3;
  scene.add(b);
}
const hero = new Mesh(new CapsuleGeometry(0.4, 1.0, 4, 12), new MeshStandardMaterial({ color: 0xd8d8f0, roughness: 0.4 }));
hero.position.set(0, 0.9, 10);
scene.add(hero);

const gl = (renderer.backend as unknown as { gl: WebGL2RenderingContext }).gl;
const px = new Uint8Array(4);
const finish = () => gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);

type Variant = { id: string; render: () => void; activate?: () => void };
const variants: Variant[] = [];

/** One isolated chain: scene pass -> `build(sceneColor, scenePass)` -> renderOutput. */
function isolated(id: string, build: (sceneColor: any, scenePass: any) => any) {
  const scenePass = pass(scene, camera);
  const sceneColor = scenePass.getTextureNode('output');
  const pipeline = new RenderPipeline(renderer);
  pipeline.outputColorTransform = false;
  pipeline.outputNode = build(sceneColor, scenePass);
  variants.push({ id, render: () => pipeline.render() });
}

const blurU = uniform(BLUR);
const focusU = uniform(FOCUS_Y);
isolated('pass:scene', (c) => renderOutput(c));
const afterFirst = new URLSearchParams(location.search).get('order') === 'after-first';
const dofChain = (kernel: typeof DOF_KERNEL) => (c: unknown) => renderOutput(createTiltShiftDof(c as never, blurU, focusU, kernel));
if (afterFirst) isolated('pass:dof:after', dofChain(DOF_KERNEL));
isolated('pass:dof:before', dofChain(DOF_BASELINE));
if (!afterFirst) isolated('pass:dof:after', dofChain(DOF_KERNEL));
isolated('pass:bloom', (c) => renderOutput(c.add(bloom(c, uniform(0.44), 0.48, 0.82))));
isolated('pass:lut', (c) => {
  const graded = lut3D(renderOutput(c), texture3D(buildHd2dLut(16)), 16, uniform(0.9)) as any;
  return vec4(vignette(graded.rgb, float(0.2), float(0.84), screenUV), float(1));
});
isolated('pass:gtao', (c, p) => {
  const gtao = ao(p.getTextureNode('depth'), null as any, camera);
  gtao.resolutionScale = 0.5;
  gtao.radius.value = 0.34;
  gtao.scale.value = 1.15;
  gtao.samples.value = 8;
  const factor = mix(float(1), gtao.getTextureNode().sample(screenUV).r.clamp(0.42, 1.0), float(0.72));
  return renderOutput(vec4(c.rgb.mul(factor), c.a));
});

// Real chains through the shipped quality switch, with the baseline and the shipped kernel.
const TIERS: QualityTier[] = ['low', 'medium', 'high', 'ultra'];
// `?order=after-first` builds the shipped chain first: the driver runs both orders and pools the
// samples so that creation order (a small, consistent bias on a shared box) cancels out.
const order = new URLSearchParams(location.search).get('order') === 'after-first'
  ? ([['after', DOF_KERNEL], ['before', DOF_BASELINE]] as const)
  : ([['before', DOF_BASELINE], ['after', DOF_KERNEL]] as const);
for (const [label, kernel] of order) {
  const post = createPost(renderer, scene, camera, { dofKernel: kernel });
  post.setFocusY(FOCUS_Y);
  for (const tier of TIERS) {
    // `apply` flags the pipeline for a rebuild, so it runs once on activation, never inside a timed frame.
    variants.push({ id: `tier:${tier}:${label}`, activate: () => post.apply('hd2d', tier), render: () => post.pipeline.render() });
  }
}

const byId = (id: string) => {
  const v = variants.find((x) => x.id === id);
  if (!v) throw new Error('unknown variant ' + id);
  return v;
};

/** Round-robin timing: every round visits every variant, so drift hits all of them alike. */
function measure(frames: number, rounds: number) {
  const samples: Record<string, number[]> = {};
  for (const v of variants) samples[v.id] = [];
  for (let round = 0; round < rounds; round++) {
    for (const v of variants) {
      v.activate?.();
      for (let i = 0; i < 3; i++) { v.render(); finish(); }
      for (let i = 0; i < frames; i++) {
        const t0 = performance.now();
        v.render();
        finish();
        samples[v.id].push(performance.now() - t0);
      }
    }
  }
  return samples;
}

function shot(id: string): string {
  const v = byId(id);
  v.activate?.();
  v.render();
  v.render();
  finish();
  return renderer.domElement.toDataURL('image/png');
}

async function load(url: string): Promise<ImageData> {
  const img = new Image();
  img.src = url;
  await img.decode();
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d')!;
  g.drawImage(img, 0, 0);
  return g.getImageData(0, 0, W, H);
}

/** PSNR in dB over RGB of two frames, plus a side-by-side PNG: before | after | |difference| x8. */
async function compare(beforeUrl: string, afterUrl: string) {
  const a = await load(beforeUrl);
  const b = await load(afterUrl);
  let se = 0;
  const diff = new ImageData(W, H);
  for (let i = 0; i < a.data.length; i += 4) {
    for (let k = 0; k < 3; k++) {
      const d = a.data[i + k] - b.data[i + k];
      se += d * d;
      diff.data[i + k] = Math.min(255, Math.abs(d) * 8);
    }
    diff.data[i + 3] = 255;
  }
  const mse = se / (W * H * 3);
  const psnr = mse === 0 ? 99 : 10 * Math.log10((255 * 255) / mse);
  const pw = W / 2, ph = H / 2;
  const out = document.createElement('canvas');
  out.width = pw * 3;
  out.height = ph;
  const g = out.getContext('2d')!;
  const panel = async (data: ImageData, i: number) => {
    const t = document.createElement('canvas');
    t.width = W;
    t.height = H;
    t.getContext('2d')!.putImageData(data, 0, 0);
    g.drawImage(t, i * pw, 0, pw, ph);
  };
  await panel(a, 0);
  await panel(b, 1);
  await panel(diff, 2);
  return { psnrDb: psnr, sideBySide: out.toDataURL('image/png') };
}

(window as unknown as { __bench: unknown }).__bench = {
  ready: true,
  backend: (renderer.backend as unknown as { constructor: { name: string } }).constructor.name,
  ids: variants.map((v) => v.id),
  resolution: [W, H],
  focusY: FOCUS_Y,
  blur: BLUR,
  measure,
  shot,
  compare,
};
