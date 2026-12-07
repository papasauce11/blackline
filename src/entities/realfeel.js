/**
 * BLACKLINE - entities/realfeel.js
 *
 * The ground handling the `real` look changes (R9, D139): Josh, 2026-12-06,
 * the movement "feels too stiff and fake". At `groundAccel` 42 a sprint is
 * reached in 0.155s and a full reversal takes 0.31s, so speed-up and a change
 * of direction both read as instant. `real` takes a gentler speed-up, keeps a
 * hard brake so a reversal still bites rather than floats, and lets a released
 * body slide a little further. The numbers are `CONFIG.shade.realFeel`, and
 * they are Josh's to tune.
 *
 * **The brake is the point of having two accelerations.** A single soft one
 * would make a turn as lazy as a start and the body would feel on ice; so a
 * step that slows the body (the desired velocity is shorter than the current
 * one) or turns it against its travel (the two point opposite ways) takes
 * `brakeAccel` instead.
 *
 * **`classic` is today's path to the bit.** It is given `groundAccel` for
 * both, so the brake choice collapses to the same value and the arithmetic in
 * `_accelerate` is the one the calibrated checks and every shipped replay were
 * written against (P27). Air movement, the Warden, slides, vaults and every
 * timed move do not ask this module.
 *
 * Layering: imports config and look only.
 */

import { CONFIG } from '../config.js';
import { lookIsReal } from '../look.js';

const S = CONFIG.shade;
// One object, refilled: this is asked on every fixed step of every ground step.
const FEEL = { groundAccel: 0, brakeAccel: 0, groundFriction: 0 };

/** The three ground numbers for the look being drawn. The object is reused; read it, do not keep it. */
export function groundFeel() {
  if (lookIsReal()) {
    const real = S.realFeel;
    FEEL.groundAccel = real.groundAccel;
    FEEL.brakeAccel = real.brakeAccel;
    FEEL.groundFriction = real.groundFriction;
  } else {
    FEEL.groundAccel = S.groundAccel;
    FEEL.brakeAccel = S.groundAccel;
    FEEL.groundFriction = S.groundFriction;
  }
  return FEEL;
}

/**
 * The acceleration this step takes: `brake` when the desired velocity is
 * shorter than the current one or points against it, else `accel`.
 * @param {{x: number, z: number}} velocity the body's current ground velocity
 */
export function brakeOrAccel(accel, brake, desiredX, desiredZ, velocity) {
  if (brake === accel) return accel;
  const slowing = desiredX * desiredX + desiredZ * desiredZ < velocity.x * velocity.x + velocity.z * velocity.z;
  const against = desiredX * velocity.x + desiredZ * velocity.z < 0;
  return slowing || against ? brake : accel;
}
