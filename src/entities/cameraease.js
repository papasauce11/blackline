/**
 * BLACKLINE - entities/cameraease.js
 *
 * The third-person camera's two eases that the `real` look changes (R8, D139):
 * how the drawn body takes over from the lagging ease when a timed move
 * starts, and how fast the boom comes back out. Presentation only - nothing
 * here is read by the simulation, and `agentvisual.js` calls it only while
 * `lookIsReal()`, so `classic` stays bit-identical to what the calibrated
 * checks were written against.
 *
 * **The seed was a snap.** While a timed move owns the body (H48) the drawn
 * position is seeded from the capsule every frame, which closes the whole of
 * the ease's lag in one frame: at a sprint that is the 0.5m the 45-frame
 * ease was trailing by, and the camera's pivot rides the same position. The
 * capsule is the simulation's and stays where it is; what changes is where
 * the drawn body *starts*. The lag is taken as an offset the first frame of
 * the move and handed back along a smoothstep over `takeoverSeconds`, so the
 * body still arrives on the capsule - the gloves on the lip - by the time
 * the grip is drawn.
 *
 * **The boom's ease-out ran on a frame, not on a clock** (a fixed 1/60 per
 * frame: 2.4x quicker at 144Hz, half as quick at 30). The per-frame share a
 * 60Hz frame took is kept, so a 60Hz machine feels what it did, and is
 * compounded by elapsed time for every other frame length.
 *
 * Layering: imports config only.
 */

import { CONFIG } from '../config.js';

const E = CONFIG.shade.camera.realEase;

/**
 * Hand the drawn position over from its lag to the capsule across a timed
 * move. Returns true when it wrote `_smoothPosition` and `_smoothHalfY`
 * (the caller then skips the ordinary ease), false when no move owns the
 * body or this is a reset (`wallDt` 0: a respawn starts at rest, no blend).
 * @param {object} rig the Shade
 * @param {number} wallDt unscaled frame delta
 * @param {boolean} owned a timed move owns the body
 */
export function takeOver(rig, wallDt, owned) {
  if (!owned || !(wallDt > 0)) {
    rig._takeover = null;
    return false;
  }
  let seed = rig._takeover;
  if (!seed) {
    // The lag the ordinary ease left, taken before it is closed.
    seed = rig._takeover = {
      dx: rig._smoothPosition.x - rig.position.x,
      dy: rig._smoothPosition.y - rig.position.y,
      dz: rig._smoothPosition.z - rig.position.z,
      dHalf: rig._smoothHalfY - rig.half.y,
      t: 0
    };
  }
  seed.t += wallDt;
  const u = Math.min(1, seed.t / E.takeoverSeconds);
  const left = 1 - u * u * (3 - 2 * u);
  rig._smoothPosition.set(
    rig.position.x + seed.dx * left,
    rig.position.y + seed.dy * left,
    rig.position.z + seed.dz * left
  );
  rig._smoothHalfY = rig.half.y + seed.dHalf * left;
  return true;
}

/**
 * The boom's ease-out share for a frame of `wallDt` seconds, given the share
 * a 60Hz frame takes. `(1 - share60)^(60 dt)` is what that share compounds to
 * over `dt`, so two 1/120 frames close what one 1/60 frame does.
 * @param {number} share60 fraction of the gap one 1/60 frame closes
 * @param {number} wallDt
 */
export function boomOutShare(share60, wallDt) {
  const dt = wallDt > 0 ? wallDt : 1 / 60;
  return 1 - Math.pow(1 - Math.min(1, share60), dt * 60);
}
