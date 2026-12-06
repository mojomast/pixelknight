// Test-only: the post-processing graph needs a GPU, so the grade pipeline is a recorder.
import { record } from '../spy.mjs';
export { GRADE_LABEL, QUALITY_LABEL } from '../../../src/post.ts';
export function createPost(renderer) {
  return {
    pipeline: { render: () => { renderer.renders += 1; }, renderAsync: async () => { renderer.renders += 1; }, outputNode: null, needsUpdate: false },
    apply: (grade, quality) => record('post', 'apply', [grade, quality]),
    setFocusY: () => {},
    setTiltShift: (on) => record('post', 'setTiltShift', [on]),
  };
}
