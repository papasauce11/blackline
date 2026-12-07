/**
 * BLACKLINE - tests/realfeel.js
 *
 * AUTO suite (R9, D139): in the `real` look the Shade moves with weight, and
 * `classic` moves as it always did. Josh, 2026-12-06: the movement "feels too
 * stiff and fake" - at `groundAccel` 42 a sprint is reached in 0.155s and a
 * reversal in 0.31s. `real` takes `CONFIG.shade.realFeel`, whose numbers are
 * his to tune, so the bands below are on what he would feel (a start that
 * takes a breath, a turn that still bites, a release that slides) and not on
 * the numbers themselves.
 *
 * Three scripts, each driven by held keys through `input` on a clear straight
 * runway, one fixed step at a time, read from the capsule's velocity:
 *   (a) real, from standstill: sprint reaches 95% of `sprintSpeed` in
 *       0.36-0.46s, walk 95% of `walkSpeed` in 0.15-0.30s;
 *   (b) real, from a full sprint with the wish reversed: the velocity along
 *       the old direction is gone in under 0.25s - and quicker than (a)'s
 *       speed-up, which is the brake working;
 *   (c) real, from a full sprint with the keys released: under 0.1 m/s in
 *       0.4-1.0s, the slide's distance stated. The band's floor is 0.4 and
 *       not the 0.5 first written: at friction 8 the 60Hz step decays 13.3%,
 *       so 6.5 to 0.1 takes 29.2 steps, 0.49s, and a band edged on the
 *       number would be a coin toss on its own rounding;
 *   (d) classic, the same three scripts: today's numbers, each within one
 *       fixed step of what 42 and 11 compute.
 *
 * **The breaks to make:** `brakeOrAccel` returning `accel` always (the brake
 * never fires) in entities/realfeel.js reds clause (b); `groundFeel` taking
 * the real branch unconditionally reds clause (d).
 *
 * Registered from tests/index.js. Nothing here imports main.js (Section 3.1).
 */

import { CONFIG } from '../config.js';
import { look, setLook } from '../look.js';
import { findVaultRun } from './feel.js';

const S = CONFIG.shade;
const DT = CONFIG.time.fixedDt;
const REACHED = 0.95;
const STOPPED = 0.1;
const SPRINT_BAND = [0.36, 0.46];
const WALK_BAND = [0.15, 0.3];
const BRAKE_UNDER = 0.25;
const STOP_BAND = [0.4, 1.0];
/** Steps allowed either side of what the arithmetic says for the classic numbers. */
const ONE_STEP = 1;

/** Forward unit vector of a body at `yaw`, the way `_wishDirection` has W. */
const heading = (yaw) => ({ x: -Math.sin(yaw), z: -Math.cos(yaw) });

function launch(h, run) {
  const shade = h.shade;
  shade.reset({ position: { x: run.start.x, y: CONFIG.map.groundY, z: run.start.z }, yaw: run.yaw });
  shade.pitch = 0;
  h.stepFrames(3);
  h.input.clearAll();
  return heading(run.yaw);
}

function step(h) {
  h.stepFrames(1);
  h.input.clearEdges();
}

/** The velocity along `dir`, metres per second. */
const along = (shade, dir) => shade.velocity.x * dir.x + shade.velocity.z * dir.z;

/** Fixed steps until `done()` holds, or `limit`; returns the count, or -1. */
function stepsUntil(h, done, limit = 120) {
  for (let i = 1; i <= limit; i++) {
    step(h);
    if (done()) return i;
  }
  return -1;
}

/** Hold `keys` from standstill and count the steps to `fraction` of `speed`. */
function speedUp(h, run, keys, speed) {
  const dir = launch(h, run);
  for (const key of keys) h.input.heldCodes.add(key);
  const steps = stepsUntil(h, () => along(h.shade, dir) >= REACHED * speed);
  h.input.clearAll();
  return steps;
}

/** A full sprint along the runway, keys still held, ready to be reversed or released. */
function atFullSprint(h, run) {
  const dir = launch(h, run);
  h.input.heldCodes.add('KeyW');
  h.input.heldCodes.add('ShiftLeft');
  stepsUntil(h, () => along(h.shade, dir) >= S.sprintSpeed - 1e-6, 90);
  return dir;
}

/** Steps for the velocity along the old direction to reach zero once W is swapped for S. */
function reversal(h, run) {
  const dir = atFullSprint(h, run);
  h.input.heldCodes.delete('KeyW');
  h.input.heldCodes.add('KeyS');
  const steps = stepsUntil(h, () => along(h.shade, dir) <= 0);
  h.input.clearAll();
  return steps;
}

/** Steps for a released sprint to fall under `STOPPED`, and the metres it slid. */
function release(h, run) {
  const dir = atFullSprint(h, run);
  h.input.clearAll();
  const from = { x: h.shade.position.x, z: h.shade.position.z };
  const steps = stepsUntil(h, () => h.shade.speed < STOPPED);
  const slid = (h.shade.position.x - from.x) * dir.x + (h.shade.position.z - from.z) * dir.z;
  return { steps, slid };
}

function script(h, run, which) {
  setLook(which);
  return {
    sprint: speedUp(h, run, ['KeyW', 'ShiftLeft'], S.sprintSpeed),
    walk: speedUp(h, run, ['KeyW'], S.walkSpeed),
    reverse: reversal(h, run),
    stop: release(h, run)
  };
}

const secs = (steps) => (steps * DT).toFixed(3);

export function register(debugTools) {
  debugTools.registerAutoTest({
    id: 'the-real-look-moves-with-weight-and-classic-moves-as-it-did',
    spec: 'R9 / D139',
    name: 'In the real look the Shade takes a breath to sprint, brakes hard on a reversal and slides on release; classic does what 42 and 11 compute',
    run: (h) => {
      h.initMatch({ mode: 'competitive', role: CONFIG.match.humanRole, ai: false, objective: false });
      h.menu.hide();
      h.input.clearAll();
      const problems = [];
      const notes = [];
      const was = look();
      try {
        // Each script covers up to ~3m; a 6m straight run at a ledge face is the clear floor the other movement checks use.
        const run = findVaultRun(h, 6, 'vault');
        if (!run) return { pass: false, detail: 'no vault-band ground ledge with a 6m straight run on this map, so no clear runway' };

        const real = script(h, run, 'real');
        const sprintReal = real.sprint * DT;
        const walkReal = real.walk * DT;
        const reverseReal = real.reverse * DT;
        const stopReal = real.stop.steps * DT;
        notes.push(`real: sprint 95% in ${secs(real.sprint)}s, walk 95% in ${secs(real.walk)}s, reversal ${secs(real.reverse)}s, released sprint under ${STOPPED} m/s in ${secs(real.stop.steps)}s over ${real.stop.slid.toFixed(2)}m`);
        if (real.sprint < 0 || sprintReal < SPRINT_BAND[0] || sprintReal > SPRINT_BAND[1]) problems.push(`(a) real sprint reached 95% in ${secs(real.sprint)}s, want ${SPRINT_BAND[0]}-${SPRINT_BAND[1]}s`);
        if (real.walk < 0 || walkReal < WALK_BAND[0] || walkReal > WALK_BAND[1]) problems.push(`(a) real walk reached 95% in ${secs(real.walk)}s, want ${WALK_BAND[0]}-${WALK_BAND[1]}s`);
        if (real.reverse < 0 || reverseReal >= BRAKE_UNDER) problems.push(`(b) real reversal took ${secs(real.reverse)}s, want under ${BRAKE_UNDER}s`);
        if (real.reverse >= 0 && real.sprint >= 0 && real.reverse >= real.sprint) problems.push(`(b) real reversal (${secs(real.reverse)}s) is no quicker than its speed-up (${secs(real.sprint)}s), so nothing brakes`);
        if (real.stop.steps < 0 || stopReal < STOP_BAND[0] || stopReal > STOP_BAND[1]) problems.push(`(c) real released sprint fell under ${STOPPED} m/s in ${secs(real.stop.steps)}s, want ${STOP_BAND[0]}-${STOP_BAND[1]}s (slid ${real.stop.slid.toFixed(2)}m)`);

        const classic = script(h, run, 'classic');
        // What the arithmetic computes: a step of accel*dt a step, a decay of 1 - friction*dt a step.
        const accelStep = S.groundAccel * DT;
        const wantSprint = Math.ceil((REACHED * S.sprintSpeed) / accelStep);
        const wantWalk = Math.ceil((REACHED * S.walkSpeed) / accelStep);
        const wantReverse = Math.ceil(S.sprintSpeed / accelStep);
        const wantStop = Math.ceil(Math.log(STOPPED / S.sprintSpeed) / Math.log(1 - S.groundFriction * DT));
        notes.push(`classic: sprint 95% in ${secs(classic.sprint)}s (computed ${secs(wantSprint)}), walk ${secs(classic.walk)}s (${secs(wantWalk)}), reversal ${secs(classic.reverse)}s (${secs(wantReverse)}), stop ${secs(classic.stop.steps)}s (${secs(wantStop)}) over ${classic.stop.slid.toFixed(2)}m`);
        for (const [name, got, want] of [
          ['sprint', classic.sprint, wantSprint],
          ['walk', classic.walk, wantWalk],
          ['reversal', classic.reverse, wantReverse],
          ['stop', classic.stop.steps, wantStop]
        ]) {
          if (got < 0 || Math.abs(got - want) > ONE_STEP) problems.push(`(d) classic ${name} took ${secs(got)}s, the groundAccel ${S.groundAccel} / groundFriction ${S.groundFriction} arithmetic says ${secs(want)}s`);
        }
      } finally {
        setLook(was);
        h.input.clearAll();
      }
      return { pass: problems.length === 0, detail: problems.length ? problems.join('; ') : notes.join('; ') };
    }
  });
}
