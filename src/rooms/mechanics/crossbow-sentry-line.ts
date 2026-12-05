// View for crossbow-sentry-line. The rule lives in src/core/mechanics/crossbow-sentry-line.ts.
import * as THREE from 'three';
import { EXIT_Z, LANES, LANE_HALF, WALL_X, core, laneTelling, type SentryState } from '../../core/mechanics/crossbow-sentry-line.ts';
import { box, makeInstance, mat } from './kit.ts';
import type { MechCtx, MechDescriptor } from './types.ts';

const FLASH_FRAMES = 8;

function build(ctx: MechCtx) {
  box(ctx.group, 0, -1, 22, 0.1, 15, mat(0x1d2433), -0.05);
  box(ctx.group, WALL_X - 0.5, -1, 1.0, 1.6, 14, mat(0x2a3246));
  box(ctx.group, 0, EXIT_Z - 0.4, 6, 0.06, 0.8, mat(0x7ce8ff, 0x7ce8ff, 0.5), 0.03);
  const lanes = LANES.map((z) => {
    box(ctx.group, WALL_X, z, 0.8, 0.8, 0.8, mat(0x6b5a4a, 0xff7a4a, 0.2));
    const m = new THREE.Mesh(new THREE.BoxGeometry(1, 0.03, LANE_HALF * 2), new THREE.MeshBasicMaterial({ color: 0xff4a3a, transparent: true, opacity: 0.1 }));
    m.position.set(0, 0.05, z);
    m.scale.x = 20;
    m.position.x = WALL_X + 10;
    ctx.group.add(m);
    ctx.hazards.push({ id: `lane-${z}`, shape: 'box', x: WALL_X + 10, z, hx: 10, hz: LANE_HALF, active: () => false });
    return m;
  });
  const bar = new THREE.MeshBasicMaterial({ color: 0xfff2b0 });
  const flashes = LANES.map((z) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(1, 0.12, 0.12), bar);
    m.position.set(0, 0.6, z);
    m.visible = false;
    ctx.group.add(m);
    return m;
  });
  const foe = new THREE.Mesh(new THREE.ConeGeometry(0.4, 1.1, 8), mat(0xc2453a, 0x401010, 0.4));
  foe.castShadow = true;
  ctx.group.add(foe);
  return makeInstance<SentryState>({
    core,
    sync(s) {
      lanes.forEach((m, k) => {
        const tell = laneTelling(k, s.frame);
        (m.material as THREE.MeshBasicMaterial).opacity = tell ? 0.45 + (s.frame % 6 < 3 ? 0.25 : 0) : 0.1;
        const shot = s.shots[k];
        const age = s.frame - shot.frame;
        const f = flashes[k];
        f.visible = shot.frame >= 0 && age < FLASH_FRAMES;
        if (f.visible) {
          const len = shot.toX - WALL_X;
          f.scale.x = Math.max(0.1, len);
          f.position.x = WALL_X + len / 2;
        }
      });
      foe.visible = !s.foe.dead;
      foe.position.set(s.foe.x, 0.55, s.foe.z);
    },
    hud(s) {
      if (s.done) return 'CLEARED - the foe took a bolt and you crossed on the reload';
      if (s.failed) return 'FAILED - hit (press R)';
      const next = LANES.map((_, k) => (laneTelling(k, s.frame) ? 'FIRE' : 'ok')).join(' ');
      return `lanes ${next}  | foe ${s.foe.dead ? 'down' : 'alive (put it between the wall and you, in a lane)'}`;
    },
  });
}

export const descriptor: MechDescriptor = {
  id: 'crossbow-sentry-line',
  name: 'Crossbow Sentry Line',
  ability: 'combat-none',
  secondsAdded: 5,
  blurb: 'Three wall crossbows fire down fixed lanes on a metronome, laser tell first. Stand in the top lane so the chasing foe is west of you and takes the bolt, then cross each lane right after it fires.',
  controls: 'WASD move (red lane = about to fire)',
  build,
};
