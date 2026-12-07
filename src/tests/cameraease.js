/**
 * BLACKLINE - tests/cameraease.js
 *
 * AUTO suite (R8, D139): in the `real` look the third-person camera does not
 * jump where the body does not. Josh, 2026-12-06: it "feels janky". Two
 * snaps were measured (`measureRun`, `boomRecovery`) and each is a clause;
 * `classic` is read through the same driver and its number is in the detail,
 * because a bound `classic` also met would be a clause about nothing.
 *
 * (a) **The timed-move seed.** At a sprint the drawn body trails the capsule,
 * and the first frame of a vault or mantle seeded it onto the capsule (H48),
 * the camera's pivot with it. The measure is the most the camera moved in a
 * frame beyond what the capsule moved in that frame.
 * (b) **The boom's ease-out is a clock, not a frame.** The time the boom takes
 * to come back out from its closest should not depend on the machine's
 * refresh rate: 1/30, 1/60 and 1/120 frames agree within `RATE_TOLERANCE`.
 *
 * Driven the way the game is: held keys through `input`, one fixed step and
 * then the presentation's own `updateVisual` with the frame's wall delta (the
 * rig is placed by that, never by the step). No frame is rendered.
 *
 * **The breaks to make:** `takeoverSeconds: 0.0001` in config.js (the blend
 * instant again) reds clause (a) alone; `boomOutShare` returning `share60`
 * in cameraease.js reds clause (b) alone.
 *
 * Registered from tests/index.js. Nothing here imports main.js (Section 3.1).
 */

import * as THREE from 'three';
import { CONFIG } from '../config.js';
import { SHADE_STATE } from '../entities/agent.js';
import { look, setLook } from '../look.js';
import { findVaultRun, press, MOVE_STATES } from './feel.js';

const S = CONFIG.shade;
const WORLD = new THREE.Vector3();

/** Frames the presentation takes per fixed step: `sims` steps, then `visuals` updates of `dt` each. */
export const RATES = {
  hz60: { sims: 1, visuals: 1, dt: 1 / 60 },
  hz30: { sims: 2, visuals: 1, dt: 1 / 30 },
  hz120: { sims: 1, visuals: 2, dt: 1 / 120 }
};

/** The most a camera may move in one frame beyond the capsule, in metres. Measured 2026-12-06 on both maps: classic 0.56-0.65, real 0.08-0.17 (worst at 1/30, where the blend is a frame wide), so a bound between with room both ways. */
const SNAP_BOUND = 0.3;
/** Fractional spread allowed between the boom's recovery times at different refresh rates. */
const RATE_TOLERANCE = 0.15;

function cameraAt(shade) {
  shade.cameraRig.updateWorldMatrix(true, false);
  shade.cameraRig.getWorldPosition(WORLD);
  return { x: WORLD.x, y: WORLD.y, z: WORLD.z };
}

const gap = (a, b) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);

/** One frame of `rate`: the fixed steps, then the presentation's updates. Calls `each` after every update. */
export function frame(h, rate, each) {
  const shade = h.shade;
  h.stepFrames(rate.sims);
  h.input.clearEdges();
  for (let v = 0; v < rate.visuals; v++) {
    shade.updateVisual(rate.dt);
    if (each) each();
  }
}

/**
 * Sprint at a face of `kind` (`vault` or `mantle`) from `runway` metres back,
 * press Space as the probe reaches it, and read the camera, the drawn body
 * and the capsule after every frame until the move is over and `tail` more.
 * Returns the largest per-frame steps and where the camera's came.
 */
export function measureRun(h, run, rate, { tail = 40 } = {}) {
  const shade = h.shade;
  const ground = CONFIG.map.groundY;
  shade.reset({ position: { x: run.start.x, y: ground, z: run.start.z }, yaw: run.yaw });
  shade.pitch = 0;
  h.stepFrames(3);
  for (let i = 0; i < 90; i++) shade.updateVisual(1 / 60);
  h.input.clearAll();
  h.input.heldCodes.add('KeyW');
  h.input.heldCodes.add('ShiftLeft');
  const faceX = run.nx > 0 ? run.box.max.x : run.nx < 0 ? run.box.min.x : shade.position.x;
  const faceZ = run.nz > 0 ? run.box.max.z : run.nz < 0 ? run.box.min.z : shade.position.z;
  let prev = { cam: cameraAt(shade), body: shade.mesh.position.clone(), cap: shade.position.clone() };
  const out = { cam: 0, body: 0, cap: 0, excess: 0, at: -1, frames: 0, moved: false };
  let pressed = false;
  let after = -1;
  for (let i = 0; i < 400 && after < tail; i++) {
    const ahead = (shade.position.x - faceX) * run.nx + (shade.position.z - faceZ) * run.nz;
    if (!pressed && shade.state === SHADE_STATE.GROUND && ahead < S.vaultReach + S.radius - 0.1) {
      press(h, 'Space');
      pressed = true;
    }
    frame(h, rate, () => {
      const now = { cam: cameraAt(shade), body: shade.mesh.position.clone(), cap: shade.position.clone() };
      const cam = gap(now.cam, prev.cam);
      const cap = now.cap.distanceTo(prev.cap);
      out.cam = Math.max(out.cam, cam);
      out.body = Math.max(out.body, now.body.distanceTo(prev.body));
      out.cap = Math.max(out.cap, cap);
      if (cam - cap > out.excess) { out.excess = cam - cap; out.at = i; }
      out.frames++;
      prev = now;
    });
    if (MOVE_STATES.has(shade.state)) out.moved = true;
    if (out.moved && after < 0 && !MOVE_STATES.has(shade.state)) after = 0;
    if (after >= 0) after++;
  }
  h.input.clearAll();
  return out;
}

/**
 * Seconds the boom takes to come back out from its closest to 90% of its
 * length, standing in the open at `rate`. The first frame's own re-clamp
 * is read first, so a spawn beside a wall reads as not-open rather than slow.
 */
export function boomRecovery(h, rate) {
  const shade = h.shade;
  shade.reset(h.map.shadeSpawns[0]);
  shade.pitch = 0;
  h.input.clearAll();
  h.stepFrames(3);
  for (let i = 0; i < 90; i++) shade.updateVisual(1 / 60);
  const open = shade._cameraDistance;
  shade._cameraDistance = S.camera.minDistance;
  const want = Math.min(open, S.camera.back) * 0.9;
  let seconds = 0;
  for (let i = 0; i < 2400 && shade._cameraDistance < want; i++) {
    shade.updateVisual(rate.dt);
    seconds += rate.dt;
  }
  return { seconds, open, reached: shade._cameraDistance >= want };
}

export function register(debugTools) {
  debugTools.registerAutoTest({
    id: 'the-real-look-camera-never-jumps-where-the-body-does-not',
    spec: 'R8 / D139',
    name: 'In the real look a sprinted vault and mantle do not snap the camera, and the boom comes back out on a clock, not a frame',
    run: (h) => {
      h.initMatch({ mode: 'competitive', role: CONFIG.match.humanRole, ai: false, objective: false });
      h.menu.hide();
      h.input.clearAll();
      const problems = [];
      const notes = [];
      const was = look();
      try {
        for (const kind of ['vault', 'mantle']) {
          const run = findVaultRun(h, 6, kind);
          if (!run) { problems.push(`no ${kind}-band ground ledge with a 6m straight run on this map`); continue; }
          for (const [name, rate] of [['60Hz', RATES.hz60], ['30Hz', RATES.hz30]]) {
            setLook('classic');
            const classic = measureRun(h, run, rate);
            setLook('real');
            const real = measureRun(h, run, rate);
            notes.push(`${kind}@${name} camera beyond capsule: real ${real.excess.toFixed(3)}m, classic ${classic.excess.toFixed(3)}m`);
            if (!real.moved) problems.push(`${kind}@${name}: the sprint never began a timed move, so nothing was driven`);
            if (real.excess > SNAP_BOUND) problems.push(`${kind}@${name}: the real camera moved ${real.excess.toFixed(3)}m beyond the capsule in one frame (frame ${real.at}), bound ${SNAP_BOUND}`);
            if (classic.excess <= SNAP_BOUND) problems.push(`${kind}@${name}: classic read ${classic.excess.toFixed(3)}m, inside the bound ${SNAP_BOUND}, so the clause proves nothing`);
          }
        }

        setLook('real');
        const times = Object.entries(RATES).map(([name, rate]) => [name, boomRecovery(h, rate)]);
        const lo = Math.min(...times.map(([, t]) => t.seconds));
        const hi = Math.max(...times.map(([, t]) => t.seconds));
        notes.push(`boom recovery real ${times.map(([n, t]) => `${n} ${t.seconds.toFixed(2)}s`).join(', ')}`);
        if (times.some(([, t]) => !t.reached)) problems.push('the boom never came back out in the open');
        if ((hi - lo) / hi > RATE_TOLERANCE) problems.push(`the real boom's recovery time depends on the frame rate: ${times.map(([n, t]) => `${n} ${t.seconds.toFixed(2)}s`).join(', ')}`);
        setLook('classic');
        const c = Object.entries(RATES).map(([name, rate]) => `${name} ${boomRecovery(h, rate).seconds.toFixed(2)}s`);
        notes.push(`classic ${c.join(', ')}`);
      } finally {
        setLook(was);
        h.input.clearAll();
      }
      return { pass: problems.length === 0, detail: problems.length ? problems.join('; ') : notes.join('; ') };
    }
  });
}
