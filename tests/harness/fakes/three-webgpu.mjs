// Test-only: real three/webgpu with the renderer swapped for a headless stand-in.
// Scene graph, geometry, materials and maths are the real three.js classes.
export * from 'three/webgpu';
import { record } from '../spy.mjs';

export class WebGPURenderer {
  constructor(params = {}) {
    this.params = params;
    this.domElement = globalThis.document.createElement('canvas');
    this.shadowMap = { enabled: false, type: 0 };
    this.backend = { isWebGPUBackend: false };
    this.info = { render: { calls: 0, triangles: 0 }, memory: { geometries: 0, textures: 0 } };
    this.loop = null;
    this.renders = 0;
    record('three/webgpu', 'new WebGPURenderer', [params]);
    globalThis.__harnessRenderer = this;
  }
  async init() { return this; }
  setPixelRatio(r) { this.pixelRatio = r; }
  getPixelRatio() { return this.pixelRatio ?? 1; }
  setSize(w, h) { this.size = { w, h }; }
  getSize(v) { if (v) { v.x = this.size?.w ?? 0; v.y = this.size?.h ?? 0; return v; } return { x: this.size?.w ?? 0, y: this.size?.h ?? 0 }; }
  getDrawingBufferSize(v) { return this.getSize(v); }
  setAnimationLoop(fn) { this.loop = fn; }
  render() { this.renders += 1; }
  async renderAsync() { this.renders += 1; }
  compute() {}
  async computeAsync() {}
  setClearColor() {}
  setRenderTarget() {}
  getRenderTarget() { return null; }
  clear() {}
  dispose() {}
  hasFeature() { return false; }
  compile() {}
  async compileAsync() {}
}
