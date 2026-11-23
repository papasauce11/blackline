/**
 * BLACKLINE - entities/boomgeometry.js
 *
 * The third-person boom's geometry (Section 6.1): where along the camera's
 * line behind the Shade a ray, a box or a shoulder may sit. Five pure
 * functions of the collision world - they read `collision` and the numbers
 * they are handed and keep nothing between frames but two scratch vectors.
 *
 * Split out of agentvisual.js (H121) because the next job to touch the boom
 * would have met its 600-line ceiling rather than chosen a seam. What stays
 * behind is the figure's visual state: the smoothed position, the pivot, the
 * eased distance and the probe the checks read. agentvisual.js re-exports
 * every name here, so no caller and no check import moved.
 *
 * Layering (Section 3.1): imports config only.
 */

import { CONFIG } from '../config.js';


/** Rays in one `boomSweep`: the centre and four offsets. */
export const BOOM_RAYS = 5;
/** Two sweeps a frame (axis, then shoulder): what the camera costs the box set. */
export const BOOM_CASTS_PER_FRAME = 2 * BOOM_RAYS;
const BOOM_ORIGIN = { x: 0, y: 0, z: 0 };
/**
 * Most `isClear` tests `boomClear` may spend a frame: a quarter radius a step
 * from the longest boom (2.2m) is 40, and eight to spare. Past the cap the
 * answer is 0 - the pivot, which is the body's own centre in clear air.
 */
export const BOOM_CLEAR_STEPS = 48;
const CAMERA_AT = { x: 0, y: 0, z: 0 };
const CAMERA_HALF = { x: 0, y: 0, z: 0 };

/**
 * The boom's second axis: the cross of its direction and the horizontal right
 * vector, normalised. At full pitch the two are still perpendicular (the right
 * vector is horizontal and the boom is not along it), but the length is not
 * assumed to be one.
 */
export function boomUp(direction, rightX, rightZ, out = { x: 0, y: 0, z: 0 }) {
  const x = direction.y * rightZ;
  const y = direction.z * rightX - direction.x * rightZ;
  const z = -direction.y * rightX;
  const length = Math.hypot(x, y, z) || 1;
  out.x = x / length;
  out.y = y / length;
  out.z = z / length;
  return out;
}

/**
 * Section 6.1 asks for a sphere-cast; `physicsquery.js` has no sphere-cast and
 * a real one is not worth a new solver. A camera 0.22m wide clips a corner, a
 * pipe or a door frame the single centre ray clears, and on a boom that
 * points down at the floor the centre ray reaches it a hand later than the
 * camera's own lower edge does. So: the centre ray plus four offset by `radius`
 * perpendicular to the boom (right, left, up, down in its own frame), all the
 * same `length`, and the nearest hit wins. Ties go to the centre ray, so a
 * hit that carries `ray > 0` is one the centre ray would have missed or
 * reached later.
 *
 * @returns {object|null} the nearest raycast hit with `ray` (0 centre, 1-4
 *   offset) added; `distance` is along the boom from `pivot`
 */
export function boomSweep(collision, pivot, direction, rightX, rightZ, up, radius, length) {
  let best = collision.raycast(pivot, direction, length);
  if (best) best.ray = 0;
  for (let i = 1; i < BOOM_RAYS; i++) {
    const sign = i % 2 === 1 ? 1 : -1;
    const sideways = i <= 2;
    BOOM_ORIGIN.x = pivot.x + (sideways ? rightX : up.x) * radius * sign;
    BOOM_ORIGIN.y = pivot.y + (sideways ? 0 : up.y) * radius * sign;
    BOOM_ORIGIN.z = pivot.z + (sideways ? rightZ : up.z) * radius * sign;
    const hit = collision.raycast(BOOM_ORIGIN, direction, length);
    if (hit && (!best || hit.distance < best.distance - 1e-9)) {
      best = hit;
      best.ray = i;
    }
  }
  return best;
}

/**
 * Where the boom may sit given what the sweep hit. `minDistance` is the floor
 * except where it would put the camera at or behind the surface: pressed flat
 * to a wall the body's own radius (0.34) is nearer than the floor, and the
 * floor alone would have the camera 0.2m inside it. There it sits
 * `CONFIG.render.near` short of the hit, because the near plane is what the
 * picture cares about - no world surface may be inside it - and that is why
 * the bound is that number and not a literal of its own.
 */
export function boomDistance(hit, cam) {
  if (!hit) return cam.back;
  const clear = hit.distance - cam.collisionRadius;
  const front = hit.distance - CONFIG.render.near;
  return Math.min(Math.max(cam.minDistance, clear), Math.max(0, front));
}

/**
 * The sphere-cast's terminal test (Section 6.1): from where the rays left the
 * boom, pull in until the camera's own volume is clear. The rays only look
 * along the boom, so a surface that is beside where the camera ends up - the
 * thin fence the floor of `minDistance` lets the camera sit 0.16m off - is
 * invisible to all of them; a box test at the real rig position is not. That
 * position carries the shoulder (`side * d / back`), because the shoulder is
 * where the camera is, and it is stepped a quarter radius at a time from
 * `desired` toward the pivot: the first clear distance wins.
 *
 * @returns {number} the boom distance; `probe.clearTests` is the tests spent
 */
export function boomClear(collision, pivot, back, rightX, rightZ, cam, desired, probe) {
  const r = cam.collisionRadius;
  CAMERA_HALF.x = r;
  CAMERA_HALF.y = r;
  CAMERA_HALF.z = r;
  const step = r / 4;
  let tests = 0;
  let d = desired;
  let found = false;
  while (d > 0 && tests < BOOM_CLEAR_STEPS) {
    const shoulder = cam.side * (d / cam.back);
    CAMERA_AT.x = pivot.x + back.x * d + rightX * shoulder;
    CAMERA_AT.y = pivot.y + back.y * d;
    CAMERA_AT.z = pivot.z + back.z * d + rightZ * shoulder;
    tests++;
    if (collision.isClear(CAMERA_AT, CAMERA_HALF)) {
      found = true;
      break;
    }
    d -= step;
  }
  probe.clearTests = tests;
  return found ? d : 0;
}

/**
 * Where the second sweep may start. `raycast` on a box from inside it returns
 * no hit at all, so a shoulder origin that has run into a wall beside the
 * body (parallel to it within about `side`) is a sweep that cannot see. The
 * rays' own cluster is a `collisionRadius` across, so that is the volume that
 * must be clear, not the point. Walks the shoulder back toward the axis a
 * quarter radius at a time, the way `boomClear` steps the boom, and the
 * pivot - the body's own centre, where the first sweep already starts - is
 * the last resort.
 *
 * @returns {number} the shoulder offset to cast from, metres to the right
 */
export function boomOrigin(collision, pivot, rightX, rightZ, cam, shoulderAt, probe) {
  CAMERA_HALF.x = cam.collisionRadius;
  CAMERA_HALF.y = cam.collisionRadius;
  CAMERA_HALF.z = cam.collisionRadius;
  const step = cam.collisionRadius / 4;
  const sign = shoulderAt < 0 ? -1 : 1;
  probe.originInside = false;
  for (let s = Math.abs(shoulderAt); s > 0; s -= step) {
    CAMERA_AT.x = pivot.x + rightX * s * sign;
    CAMERA_AT.y = pivot.y;
    CAMERA_AT.z = pivot.z + rightZ * s * sign;
    if (collision.isClear(CAMERA_AT, CAMERA_HALF)) return s * sign;
    probe.originInside = true;
  }
  return 0;
}
