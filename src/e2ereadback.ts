import type { Camera, Scene, WebGPURenderer } from 'three/webgpu';
import type { PostController } from './post';

export type ReadbackFrame = { w: number; h: number; data: ArrayLike<number> };

export type ReadbackDeps = {
  renderer: WebGPURenderer;
  scene: Scene;
  camera: Camera;
  post?: Pick<PostController, 'pipeline'> | null;
  width: number;
  height: number;
};

export function gradeDiff(a: ReadbackFrame, b: ReadbackFrame, threshold: number): number {
  if (a.w !== b.w || a.h !== b.h) throw new Error('readback size mismatch');
  const total = a.w * a.h;
  if (total === 0) return 0;
  let changed = 0;
  for (let i = 0; i < total; i++) {
    const o = i * 4;
    if (
      Math.abs(Number(a.data[o]) - Number(b.data[o])) > threshold ||
      Math.abs(Number(a.data[o + 1]) - Number(b.data[o + 1])) > threshold ||
      Math.abs(Number(a.data[o + 2]) - Number(b.data[o + 2])) > threshold
    ) {
      changed += 1;
    }
  }
  return changed / total;
}

type PipelineTarget = { render: () => void; renderTarget?: unknown };

export function createReadback(deps: ReadbackDeps): () => Promise<ReadbackFrame> {
  return async () => {
    const { RGBAFormat, RenderTarget, UnsignedByteType } = await import('three/webgpu');
    const w = Math.max(1, Math.floor(deps.width));
    const h = Math.max(1, Math.floor(deps.height));
    const target = new RenderTarget(w, h, {
      format: RGBAFormat,
      type: UnsignedByteType,
      depthBuffer: true,
    });
    const pipeline = deps.post?.pipeline as unknown as PipelineTarget | undefined;
    const usesPipelineTarget = !!pipeline && 'renderTarget' in pipeline;
    const previousPipelineTarget = usesPipelineTarget ? pipeline!.renderTarget : undefined;
    const previousTarget = deps.renderer.getRenderTarget();
    try {
      deps.renderer.setRenderTarget(target);
      if (pipeline) {
        if (usesPipelineTarget) pipeline.renderTarget = target;
        pipeline.render();
      } else {
        deps.renderer.render(deps.scene, deps.camera);
      }
      const pixels = await deps.renderer.readRenderTargetPixelsAsync(target, 0, 0, w, h);
      const data = pixels instanceof Uint8Array
        ? pixels
        : new Uint8Array(pixels.buffer.slice(pixels.byteOffset, pixels.byteOffset + pixels.byteLength));
      return { w, h, data };
    } finally {
      if (usesPipelineTarget) pipeline!.renderTarget = previousPipelineTarget;
      deps.renderer.setRenderTarget(previousTarget);
      target.dispose();
    }
  };
}

/** E2E hook entry: one readback as plain numbers, or null when the renderer cannot read back. */
export async function readbackForHook(read: () => Promise<ReadbackFrame>): Promise<{ w: number; h: number; data: number[] } | null> {
  try {
    const frame = await read();
    return { w: frame.w, h: frame.h, data: Array.from(frame.data) };
  } catch {
    return null;
  }
}
