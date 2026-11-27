/**
 * BLACKLINE - tests/ear.js
 *
 * AUTO suite (I7): the ear is the player's own and turns with the camera.
 *
 * Every positioned one-shot is a panner placed in the world, and a panner is
 * only as right as the listener it is heard from. For twenty-odd phases nothing
 * placed the live `context.listener`, so it sat at the origin facing -z and the
 * whole game was panned and attenuated as if the player stood at the map's
 * centre looking north. This reads the listener off the context itself - the
 * AudioParams a panner is computed against - after the frames a player's input
 * makes:
 *
 *   - **It follows the body.** The Shade is walked with the movement key; the
 *     listener is at her position lifted by `earRise` and has moved with her.
 *   - **It turns with the camera.** A mouse delta on the locked input, the way
 *     a player's arrives; the listener faces where the camera's world matrix
 *     does, and is not where it started.
 *   - **It is the human's, not the Shade's.** With the human on the Warden the
 *     ear is on the Warden.
 *   - **The fallback writes the same numbers**, on a listener with only the
 *     older setters.
 *   - **The context is running**, or the check says so and fails: a listener
 *     written on a context nothing is heard from proves nothing.
 *
 * Nothing here has been run in a browser yet. Driven through `input` and the
 * harness's own frame; no body is posed and no intent field is written.
 *
 * Registered from tests/index.js. Nothing here imports main.js (Section 3.1).
 */

import * as THREE from 'three';
import { CONFIG, DEFAULT_BINDINGS } from '../config.js';
import { placeEar } from '../systems/ear.js';

const RISE = CONFIG.audio.earRise;
const TOLERANCE = 1e-3;
/** A mouse delta, pixels: a clear turn at any sensitivity the settings allow. */
const TURN_PIXELS = 300;
/** The least a body must have walked for "the listener followed" to mean something, metres. */
const MIN_WALK = 0.2;
/** The least a turn must be for "not where it started" to mean something, radians. */
const MIN_TURN = 0.05;
const WALK_FRAMES = 30;
const FORWARD_KEY = DEFAULT_BINDINGS.forward[0];

const AIM = new THREE.Vector3();
const fmt = (p) => `(${p.x.toFixed(2)}, ${p.y.toFixed(2)}, ${p.z.toFixed(2)})`;
const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);

/** What the live listener says now, read off its AudioParams. */
function heard(listener) {
  return {
    at: { x: listener.positionX.value, y: listener.positionY.value, z: listener.positionZ.value },
    forward: { x: listener.forwardX.value, y: listener.forwardY.value, z: listener.forwardZ.value },
    up: { x: listener.upX.value, y: listener.upY.value, z: listener.upZ.value },
  };
}

const yawOf = (f) => Math.atan2(-f.x, -f.z);

export function register(debugTools) {
  debugTools.registerAutoTest({
    id: 'the-ear-is-the-players-own-and-turns-with-the-camera',
    spec: 'Section 14 / I7',
    name: 'The live Web Audio listener stands at the human\'s body lifted by the ear height and follows it as it walks, on the Shade and on the Warden; a mouse turn turns its forward to where the camera faces, up stays up; a listener with only the older setters is written the same numbers; and a context that is not running fails the check rather than passing it',
    run: async (h) => {
      const audio = h.audio;
      const context = audio.unlock();
      if (!context) return { pass: false, detail: 'no AudioContext available' };
      if (context.state !== 'running') {
        return { pass: false, detail: `the audio context is ${context.state}, not running: nothing is heard from it, so a listener placed on it proves nothing` };
      }
      const listener = context.listener;
      const problems = [];
      const readings = [];

      /** Walk the body the human drives, then one more frame with the key up so the read is of a settled frame. */
      const walk = (body) => {
        const from = { x: body.position.x, y: body.position.y, z: body.position.z };
        h.input.heldCodes.add(FORWARD_KEY);
        for (let i = 0; i < WALK_FRAMES; i++) h.renderFrame(1 / 60);
        h.input.heldCodes.delete(FORWARD_KEY);
        h.renderFrame(1 / 60);
        return distance(from, body.position);
      };
      const earOn = (body) => ({ x: body.position.x, y: body.position.y + RISE, z: body.position.z });

      try {
        h.input.clearAll();
        // ------------------------------------------------------------------
        // (a): the Shade, and the ear moves with her.
        // ------------------------------------------------------------------
        h.initMatch({ mode: 'competitive', role: 'shade', ai: false, objective: false });
        h.renderFrame(1 / 60);
        const before = heard(listener).at;
        const walked = walk(h.shade);
        const shadeEar = heard(listener).at;
        const offShade = distance(shadeEar, earOn(h.shade));
        if (walked < MIN_WALK) problems.push(`${FORWARD_KEY} walked the Shade ${walked.toFixed(2)}m, under ${MIN_WALK}m: the ear following her cannot be told from the ear standing still`);
        if (offShade > TOLERANCE) problems.push(`the listener is ${offShade.toFixed(3)}m from the Shade's ear ${fmt(earOn(h.shade))}, at ${fmt(shadeEar)}`);
        if (distance(before, shadeEar) < MIN_WALK) problems.push(`the listener stayed at ${fmt(before)} while the Shade walked ${walked.toFixed(2)}m`);
        readings.push(`the Shade walked ${walked.toFixed(2)}m, listener ${offShade.toFixed(4)}m from her ear at ${fmt(shadeEar)}`);

        // ------------------------------------------------------------------
        // (b): the camera turns, the listener turns.
        // ------------------------------------------------------------------
        h.input.locked = true;
        h.input.mouse.dx = 0;
        h.input.mouse.dy = 0;
        h.renderFrame(1 / 60);
        const start = heard(listener).forward;
        h.input.mouse.dx = TURN_PIXELS;
        h.renderFrame(1 / 60);
        const turned = heard(listener);
        h.camera.getWorldDirection(AIM);
        const off = Math.hypot(turned.forward.x - AIM.x, turned.forward.y - AIM.y, turned.forward.z - AIM.z);
        const yawTurned = yawOf(AIM) - yawOf(start);
        const wrapped = Math.atan2(Math.sin(yawTurned), Math.cos(yawTurned));
        if (off > TOLERANCE) problems.push(`the listener faces ${fmt(turned.forward)}, the camera ${fmt(AIM)}`);
        if (Math.abs(wrapped) < MIN_TURN) problems.push(`${TURN_PIXELS}px of mouse turned the camera ${wrapped.toFixed(3)}rad, under ${MIN_TURN}: the turn proves nothing`);
        if (Math.hypot(turned.forward.x - start.x, turned.forward.z - start.z) < TOLERANCE) problems.push(`the listener still faces ${fmt(start)} after the turn`);
        if (Math.hypot(turned.up.x, turned.up.z) > TOLERANCE || Math.abs(turned.up.y - 1) > TOLERANCE) problems.push(`up is ${fmt(turned.up)}, not world up`);
        readings.push(`yaw turned ${wrapped.toFixed(3)}rad by ${TURN_PIXELS}px, listener ${off.toFixed(5)} from the camera's forward`);
        h.input.locked = false;
        h.input.mouse.dx = 0;

        // ------------------------------------------------------------------
        // (c): the human on the Warden, and the ear is his.
        // ------------------------------------------------------------------
        h.initMatch({ mode: 'freeroam', role: 'warden', ai: false, objective: false });
        h.renderFrame(1 / 60);
        const wardenFrom = heard(listener).at;
        const wardenWalked = walk(h.warden);
        const wardenEar = heard(listener).at;
        const offWarden = distance(wardenEar, earOn(h.warden));
        const apart = distance(wardenEar, earOn(h.shade));
        if (wardenWalked < MIN_WALK) problems.push(`${FORWARD_KEY} walked the Warden ${wardenWalked.toFixed(2)}m, under ${MIN_WALK}m`);
        if (offWarden > TOLERANCE) problems.push(`with the human on the Warden the listener is ${offWarden.toFixed(3)}m from his ear ${fmt(earOn(h.warden))}, at ${fmt(wardenEar)}`);
        if (apart <= 1) problems.push(`the bodies are ${apart.toFixed(2)}m apart: the Warden's ear cannot be told from the Shade's`);
        if (distance(wardenFrom, wardenEar) < MIN_WALK) problems.push(`the listener stayed at ${fmt(wardenFrom)} while the Warden walked ${wardenWalked.toFixed(2)}m`);
        readings.push(`the Warden walked ${wardenWalked.toFixed(2)}m, listener ${offWarden.toFixed(4)}m from his ear, ${apart.toFixed(1)}m from the Shade's`);

        // ------------------------------------------------------------------
        // (d): the older setters get the same numbers.
        // ------------------------------------------------------------------
        const calls = [];
        const stub = {
          setPosition: (...args) => calls.push(['position', args]),
          setOrientation: (...args) => calls.push(['orientation', args]),
        };
        const point = { x: 1.5, y: 2.25, z: -3 };
        const facing = { x: 0.6, y: 0, z: -0.8 };
        placeEar(stub, point, facing);
        const want = [['position', [1.5, 2.25, -3]], ['orientation', [0.6, 0, -0.8, 0, 1, 0]]];
        if (JSON.stringify(calls) !== JSON.stringify(want)) problems.push(`a listener with only setPosition/setOrientation was written ${JSON.stringify(calls)}, not ${JSON.stringify(want)}`);
        calls.length = 0;
        placeEar(stub, point, null);
        if (calls.length !== 1 || calls[0][0] !== 'position') problems.push('with no forward the fallback wrote an orientation');
        readings.push(`the setter fallback wrote ${JSON.stringify(want)}`);

        // (e) is the guard above: a context that is not running returned before here.
        readings.push(`context ${context.state}`);
      } finally {
        h.input.clearAll();
        h.input.locked = false;
        h.input.mouse.dx = 0;
        h.input.mouse.dy = 0;
        h.initMatch({ mode: 'competitive', role: CONFIG.match.humanRole, ai: true, objective: true });
      }

      return {
        pass: problems.length === 0,
        detail: `${problems.length ? `${problems.join('; ')} [` : ''}${readings.join('; ')}${problems.length ? ']' : ''}`,
      };
    },
  });
}
