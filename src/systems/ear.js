/**
 * BLACKLINE - systems/ear.js
 *
 * Where the Web Audio listener stands, and which way it faces (I7).
 *
 * Every positioned one-shot is an HRTF panner placed in world coordinates, and
 * a panner is only as right as the listener it is heard from. Nothing set the
 * context's listener for the first twenty-odd phases, so it sat at the origin
 * facing -z for the whole game: a footstep to the player's left was panned as
 * if the player stood at the map's centre looking north, and the player's own
 * knife swing, played at the body, was heard from across the map.
 *
 * The ear is the human's: the body they drive, lifted by `CONFIG.audio.earRise`
 * - the same lift the occlusion ray starts from, so the point a wall is asked
 * about and the point the sound is heard from are one point. It faces where the
 * camera faces, because the camera is what the player turns, and left on screen
 * has to be left in the ears. World up is up: the camera's roll is always zero.
 *
 * The Warden's hearing is `detection.js`'s noise field and is not this: this is
 * what the player hears, not what the AI does about it.
 *
 * One point and one direction are kept and rewritten in place, so a frame
 * allocates nothing.
 *
 * Layering (Section 3.1): config only. The audio system hands in the listener,
 * the body and the camera.
 */

import { CONFIG } from '../config.js';

const RISE = CONFIG.audio.earRise;

/**
 * Write a point and a facing to a Web Audio listener. The AudioParams where the
 * browser has them (`positionX`... and `forwardX`...), the older setters where
 * it does not, so the same numbers land either way.
 *
 * @param {object} listener an AudioListener
 * @param {{x:number,y:number,z:number}} ear where it hears from
 * @param {{x:number,y:number,z:number}|null} forward unit vector it faces; none leaves the orientation where it was
 */
export function placeEar(listener, ear, forward) {
  if (!listener) return;
  if (listener.positionX) {
    listener.positionX.value = ear.x;
    listener.positionY.value = ear.y;
    listener.positionZ.value = ear.z;
  } else if (listener.setPosition) {
    listener.setPosition(ear.x, ear.y, ear.z);
  }
  if (!forward) return;
  if (listener.forwardX) {
    listener.forwardX.value = forward.x;
    listener.forwardY.value = forward.y;
    listener.forwardZ.value = forward.z;
    listener.upX.value = 0;
    listener.upY.value = 1;
    listener.upZ.value = 0;
  } else if (listener.setOrientation) {
    listener.setOrientation(forward.x, forward.y, forward.z, 0, 1, 0);
  }
}

/**
 * The camera's world forward, into `out`: minus the third column of its world
 * matrix, normalised. The matrix is brought up to date first, because the frame
 * is drawn after the audio steps and the one on the camera is last frame's.
 *
 * @returns {{x:number,y:number,z:number}|null} `out`, or null if the camera has no matrix to read
 */
export function cameraForward(camera, out) {
  if (!camera || !camera.matrixWorld) return null;
  camera.updateWorldMatrix(true, false);
  const e = camera.matrixWorld.elements;
  const length = Math.hypot(e[8], e[9], e[10]);
  if (!(length > 0)) return null;
  out.x = -e[8] / length;
  out.y = -e[9] / length;
  out.z = -e[10] / length;
  return out;
}

export class Ear {
  constructor() {
    /** Where it hears from; rewritten in place, so a reader holds it for the call and no longer. */
    this.at = { x: 0, y: 0, z: 0 };
    /** Which way it faces: where the context started, -z, until a camera says otherwise. */
    this.forward = { x: 0, y: 0, z: -1 };
  }

  /**
   * The ear on a body: its position lifted by `earRise`.
   * @returns {{x:number,y:number,z:number}|null} `at`, or null if there is no body to hear from
   */
  on(body) {
    const at = body && body.position;
    if (!at) return null;
    this.at.x = at.x;
    this.at.y = at.y + RISE;
    this.at.z = at.z;
    return this.at;
  }

  /** Put the context's listener on the body and turn it with the camera; without a camera it stays as it was turned. */
  place(listener, body, camera) {
    if (!this.on(body)) return;
    cameraForward(camera, this.forward);
    placeEar(listener, this.at, camera ? this.forward : null);
  }
}
