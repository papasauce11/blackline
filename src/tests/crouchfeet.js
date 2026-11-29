/**
 * BLACKLINE - tests/crouchfeet.js
 *
 * AUTO suite (Section 6.1, J17): the drawn body's feet on a crouch and a
 * stand-up.
 *
 * J16 cured the camera's pop: `_resize` drops `half.y` and `position.y` on one
 * frame while `_smoothPosition` lags through `positionSmoothing`, so
 * `_smoothPosition.y - half.y` read the new, smaller half against a position
 * that had not caught up and lifted the pivot 0.4m. The mesh's own feet line
 * (agentvisual.js, `const feet = ...`) was the same subtraction on the raw
 * half-height, and the body hangs from it: the drawn Shade's feet floated up
 * on the commit frame and eased back, and sank on the stand-up. J17 smooths it
 * with the same `_smoothHalfY`.
 *
 * **What is read as the feet:** `shade.mesh`, the root the feet line positions
 * (`this.mesh.position.set(x, feet, z)`), by `updateWorldMatrix(true, false)`
 * and `getWorldPosition`. Its origin is the soles - the body group, the limbs
 * and the ground blob all hang above and around it - so its world height is
 * the drawn feet's. The floor it is held against is the capsule's own,
 * `shade.feetY`, read at each rest.
 *
 * Asserted per frame, standing still: (a) crouching, no frame has the feet
 * above the standing rest by more than `TOL`; (b) standing, none below the
 * crouched rest by more than `TOL`; (c) both rests are the floor within `TOL`
 * - the feet are planted standing and crouched, so the two rests are one;
 * (d) the half-height really moved by `(standHeight - crouchHeight) / 2`, so
 * nothing passes on a Shade that never crouched; (e) crouched after the hold,
 * standing after the release. The check runs on the map the suite is on, and
 * the suite runs both.
 *
 * **The break to make:** the feet line's `this._smoothHalfY` back to
 * `this.half.y` reds (a) naming a frame with the feet above the standing rest,
 * and (b) naming one below the crouched rest, each about 0.4m.
 *
 * Registered from tests/index.js. Nothing here imports main.js (Section 3.1).
 */

import * as THREE from 'three';
import { CONFIG } from '../config.js';

const S = CONFIG.shade;
/** Metres of slack on a rest: float noise, not the 0.4m pop. */
const TOL = 0.005;
/** Frames driven per phase; the position ease alone is 45 to 99.9%, so this is well past it and a late creep shows. */
const FRAMES = 90;
const WORLD = new THREE.Vector3();

function feetY(shade) {
  shade.mesh.updateWorldMatrix(true, false);
  shade.mesh.getWorldPosition(WORLD);
  return WORLD.y;
}

/**
 * One fixed step and the visual update a rendered frame gives it. `stepFrames`
 * does not run `updateVisual`, and the mesh is placed only by it, so a check
 * that only stepped would read one height every frame and pass on any feet
 * line (the lesson crouchcam.js paid for, 2026-11-29). No draw.
 */
function step(h, shade) {
  h.stepFrames(1);
  h.input.clearEdges();
  shade.updateVisual(1 / 60);
}

/** Drive `FRAMES` single steps and read the drawn feet's height after each. */
function drive(h, shade) {
  const heights = [];
  for (let i = 0; i < FRAMES; i++) {
    step(h, shade);
    heights.push(feetY(shade));
  }
  return heights;
}

export function register(debugTools) {
  debugTools.registerAutoTest({
    id: 'the-drawn-feet-stay-on-the-floor-through-a-crouch-and-a-stand',
    spec: 'Section 6.1 / J17',
    name: 'The drawn Shade\'s feet stay on the floor through a crouch and a stand-up, with no frame above the standing rest on the way down or below the crouched one on the way up',
    run: (h) => {
      h.initMatch({ mode: 'competitive', role: CONFIG.match.humanRole, ai: false, objective: false });
      h.menu.hide();
      h.input.clearAll();
      const shade = h.shade;
      const problems = [];
      try {
        for (let i = 0; i < FRAMES; i++) step(h, shade);
        const standY = feetY(shade);
        const standFloor = shade.feetY;
        const standHalf = shade.half.y;
        if (shade.crouching) problems.push('the Shade began crouched, so nothing was driven');

        h.input.heldCodes.add('ControlLeft');
        h.input.pressedCodes.add('ControlLeft');
        const down = drive(h, shade);
        const crouchY = down[down.length - 1];
        const crouchFloor = shade.feetY;
        const crouchHalf = shade.half.y;
        // (e) The hold really crouched the Shade.
        if (!shade.crouching) problems.push('holding ControlLeft did not crouch the Shade, so nothing was driven');

        let upMost = 0;
        let upFrame = 0;
        down.forEach((y, i) => { if (y - standY > upMost) { upMost = y - standY; upFrame = i; } });
        if (upMost > TOL) problems.push(`crouching: frame ${upFrame} put the drawn feet at ${down[upFrame].toFixed(3)}m, ${upMost.toFixed(3)}m above the standing rest ${standY.toFixed(3)}m (tolerance ${TOL})`);

        h.input.heldCodes.delete('ControlLeft');
        const up = drive(h, shade);
        const backY = up[up.length - 1];
        if (shade.crouching) problems.push('releasing ControlLeft did not stand the Shade up (blocked overhead?)');

        let lowMost = 0;
        let lowFrame = 0;
        up.forEach((y, i) => { if (crouchY - y > lowMost) { lowMost = crouchY - y; lowFrame = i; } });
        if (lowMost > TOL) problems.push(`standing: frame ${lowFrame} put the drawn feet at ${up[lowFrame].toFixed(3)}m, ${lowMost.toFixed(3)}m below the crouched rest ${crouchY.toFixed(3)}m (tolerance ${TOL})`);

        // (c) Both rests are the floor: the feet are planted through a resize.
        if (Math.abs(standY - standFloor) > TOL) problems.push(`standing: the drawn feet rest at ${standY.toFixed(3)}m, the floor under the capsule is ${standFloor.toFixed(3)}m (tolerance ${TOL})`);
        if (Math.abs(crouchY - crouchFloor) > TOL) problems.push(`crouched: the drawn feet rest at ${crouchY.toFixed(3)}m, the floor under the capsule is ${crouchFloor.toFixed(3)}m (tolerance ${TOL})`);
        if (Math.abs(backY - standY) > TOL) problems.push(`standing again: the drawn feet settled at ${backY.toFixed(3)}m, not back at the standing rest ${standY.toFixed(3)}m`);

        // (d) The capsule must have moved by what the two heights imply, or this is a Shade that never crouched.
        const implied = (S.standHeight - S.crouchHeight) / 2;
        if (Math.abs(standHalf - crouchHalf - implied) > 1e-3) problems.push(`the half-height moved ${(standHalf - crouchHalf).toFixed(3)}m, the two heights imply ${implied.toFixed(3)}m`);

        const peak = Math.max(upMost, lowMost);
        return {
          pass: problems.length === 0,
          detail: problems.length === 0
            ? `drawn feet rest at ${standY.toFixed(3)}m standing and ${crouchY.toFixed(3)}m crouched (floor ${standFloor.toFixed(3)}m / ${crouchFloor.toFixed(3)}m, half-height ${standHalf.toFixed(2)} to ${crouchHalf.toFixed(2)}); peak excursion ${peak.toFixed(4)}m (up ${upMost.toFixed(4)}, down ${lowMost.toFixed(4)}), tolerance ${TOL}`
            : `feet ${standY.toFixed(3)}m / ${crouchY.toFixed(3)}m, peak ${peak.toFixed(3)}m: ${problems.join('; ')}`,
        };
      } finally {
        h.input.clearAll();
        h.initMatch({ mode: 'competitive', role: 'shade', ai: false, objective: false });
      }
    },
  });
}
