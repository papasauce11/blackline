/**
 * BLACKLINE - tests/crouchcam.js
 *
 * AUTO suite (Section 6.1, J16): the third-person camera on a crouch and a
 * stand-up.
 *
 * The pivot is the drawn feet plus `camera.up`: `_smoothPosition.y` less the
 * half-height. `_resize` drops `half.y` and `position.y` on one frame, and the
 * drawn position lags behind through `positionSmoothing`, so with the raw
 * half-height in the pivot the new, smaller half was subtracted from a position
 * that had not caught up and the eye jumped 0.4m UP on the commit frame before
 * easing back (rig y 2.007 falling to 1.668 over about 30 frames); standing up
 * popped it down the same way. The fix holds a smoothed half-height on the rig
 * and eases it by the same factor as the position, so the lag cancels.
 *
 * **J18 (D107, Josh 2026-11-23): a crouch lowers the eye part way.** The feet
 * stay planted through a resize, so J16 alone left the two rests equal (and
 * J16's brief, which wanted them to differ, was wrong to ask for it then). The
 * pivot now also sinks `camera.crouchDrop` times how far the SMOOTHED
 * half-height has come down, so the drop rides the same ease and cannot pop.
 * Clause (c) is therefore: the crouched rest sits `crouchDrop` below the
 * standing rest within `TOL`, and the capsule's half-height really moved by
 * what the two heights imply, so the line is not a Shade that never crouched.
 *
 * Asserted per frame, on the rig's world height, standing still so head-bob is
 * out of it, pitch 0 so the boom is level and the rig's height is the pivot's:
 * (a) crouching: no frame is above the standing rest by more than `TOL`, and
 * the height settles at the crouched rest; (b) standing: no frame is below the
 * crouched rest by more than `TOL`, and it settles back at the standing rest;
 * (c) the rests differ by `crouchDrop` and the half-height moved by the implied amount;
 * (d) the settle happens inside `SETTLE_FRAMES`. The check runs on the map the
 * suite is on, and the suite runs both.
 *
 * **The breaks to make:** `crouchDrop: 0` in config.js reds clause (c) on
 * D107's range (Josh: 0.15-0.2m), since the rests clause reads the config
 * and would agree with any value; the drop term taken out of the pivot reds
 * the rests clause (the rests come out equal); the raw half-height back in the pivot
 * (agentvisual.js, `_updateCamera`: `this._smoothHalfY` becoming `this.half.y`
 * in the `- this._smoothHalfY + cam.up` term) reds clause (a) naming a camera
 * above its standing rest on the commit frame.
 *
 * Registered from tests/index.js. Nothing here imports main.js (Section 3.1).
 */

import * as THREE from 'three';
import { CONFIG } from '../config.js';

const S = CONFIG.shade;
/** Metres of slack on a rest: float noise, not the 0.4m pop. */
const TOL = 0.005;
/** D107's range for the crouch drop: Josh asked for part way, about 0.15-0.2m. */
const D107_MIN = 0.15;
const D107_MAX = 0.2;
/** Frames a settle may take; the position ease alone is 45 to 99.9%, and the fixed camera has no ease left to wait for. Unmeasured, declared (J16). */
const SETTLE_FRAMES = 60;
/** Frames driven per phase, past the declared settle so a late creep shows. */
const FRAMES = 90;
const WORLD = new THREE.Vector3();

function cameraY(shade) {
  shade.cameraRig.updateWorldMatrix(true, false);
  shade.cameraRig.getWorldPosition(WORLD);
  return WORLD.y;
}

/**
 * One fixed step and the visual update a rendered frame gives it. The rig is
 * placed by `updateVisual` (main.js's frame), never by the step, so a check that
 * only stepped read the same height every frame and passed on any pivot (found
 * on its first run, 2026-11-29: rests 1.683m / 1.683m, peak 0.000m). No draw.
 */
function step(h, shade) {
  h.stepFrames(1);
  h.input.clearEdges();
  shade.updateVisual(1 / 60);
}

/** Drive `FRAMES` single steps and read the camera's height after each. */
function drive(h, shade) {
  const heights = [];
  for (let i = 0; i < FRAMES; i++) {
    step(h, shade);
    heights.push(cameraY(shade));
  }
  return heights;
}

/** First frame from which every later frame is within `TOL` of `rest`, or -1 if the last is not. */
function settledAt(heights, rest) {
  let at = heights.length;
  while (at > 0 && Math.abs(heights[at - 1] - rest) <= TOL) at--;
  return at === heights.length ? -1 : at;
}

export function register(debugTools) {
  debugTools.registerAutoTest({
    id: 'the-camera-settles-onto-a-crouch-without-popping-up-first',
    spec: 'Section 6.1 / J16 / J18',
    name: 'A crouch lowers the camera by crouchDrop and a stand-up raises it back, each monotonic, with no frame above the standing rest or below the crouched one',
    run: (h) => {
      h.initMatch({ mode: 'competitive', role: CONFIG.match.humanRole, ai: false, objective: false });
      h.menu.hide();
      h.input.clearAll();
      const shade = h.shade;
      const problems = [];
      try {
        shade.pitch = 0;
        for (let i = 0; i < FRAMES; i++) step(h, shade);
        const standY = cameraY(shade);
        const standHalf = shade.half.y;

        h.input.heldCodes.add('ControlLeft');
        h.input.pressedCodes.add('ControlLeft');
        const down = drive(h, shade);
        const crouchHalf = shade.half.y;
        const crouchY = down[down.length - 1];
        if (!shade.crouching) problems.push('holding ControlLeft did not crouch the Shade, so nothing was driven');

        let upMost = 0;
        let upFrame = 0;
        down.forEach((y, i) => { if (y - standY > upMost) { upMost = y - standY; upFrame = i; } });
        if (upMost > TOL) problems.push(`crouching: frame ${upFrame} put the camera at ${down[upFrame].toFixed(3)}m, ${upMost.toFixed(3)}m above the standing rest ${standY.toFixed(3)}m (tolerance ${TOL})`);
        const downAt = settledAt(down, crouchY);
        if (downAt < 0 || downAt > SETTLE_FRAMES) problems.push(`crouching: the camera settled at frame ${downAt}, want inside ${SETTLE_FRAMES}`);

        h.input.heldCodes.delete('ControlLeft');
        const up = drive(h, shade);
        const backY = up[up.length - 1];
        if (shade.crouching) problems.push('releasing ControlLeft did not stand the Shade up (blocked overhead?)');

        let lowMost = 0;
        let lowFrame = 0;
        up.forEach((y, i) => { if (crouchY - y > lowMost) { lowMost = crouchY - y; lowFrame = i; } });
        if (lowMost > TOL) problems.push(`standing: frame ${lowFrame} put the camera at ${up[lowFrame].toFixed(3)}m, ${lowMost.toFixed(3)}m below the crouched rest ${crouchY.toFixed(3)}m (tolerance ${TOL})`);
        if (Math.abs(backY - standY) > TOL) problems.push(`standing: the camera settled at ${backY.toFixed(3)}m, not back at the standing rest ${standY.toFixed(3)}m`);
        const upAt = settledAt(up, backY);
        if (upAt < 0 || upAt > SETTLE_FRAMES) problems.push(`standing: the camera settled at frame ${upAt}, want inside ${SETTLE_FRAMES}`);

        // (c) The rests differ by the configured drop; the capsule must have moved by what the two heights imply.
        const implied = (S.standHeight - S.crouchHeight) / 2;
        if (Math.abs(standHalf - crouchHalf - implied) > 1e-3) problems.push(`the half-height moved ${(standHalf - crouchHalf).toFixed(3)}m, the two heights imply ${implied.toFixed(3)}m`);
        const drop = S.camera.crouchDrop;
        // D107 (Josh, 2026-11-23): part way, 0.15-0.2m. The clause below reads the config, so it would agree with any drop; this is what holds the value.
        if (!(drop >= D107_MIN && drop <= D107_MAX)) problems.push(`crouchDrop is ${drop}m, outside D107's ${D107_MIN}-${D107_MAX}m (Josh: lower it part way)`);
        if (Math.abs(standY - crouchY - drop) > TOL) problems.push(`the crouched rest ${crouchY.toFixed(3)}m is ${(standY - crouchY).toFixed(3)}m below the standing rest ${standY.toFixed(3)}m, want crouchDrop ${drop} (tolerance ${TOL})`);

        const peak = Math.max(upMost, lowMost);
        return {
          pass: problems.length === 0,
          detail: problems.length === 0
            ? `rests: standing ${standY.toFixed(3)}m, crouched ${crouchY.toFixed(3)}m (half-height ${standHalf.toFixed(2)} to ${crouchHalf.toFixed(2)}); peak excursion ${peak.toFixed(4)}m (up ${upMost.toFixed(4)}, down ${lowMost.toFixed(4)}); settled by frame ${downAt} down and ${upAt} up, budget ${SETTLE_FRAMES}`
            : `rests ${standY.toFixed(3)}m / ${crouchY.toFixed(3)}m, peak ${peak.toFixed(3)}m: ${problems.join('; ')}`,
        };
      } finally {
        h.input.clearAll();
        h.initMatch({ mode: 'competitive', role: 'shade', ai: false, objective: false });
      }
    },
  });
}
