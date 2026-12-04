/**
 * BLACKLINE - tests/padinput.js
 *
 * AUTO suite (L1): the pad reaches the game through the one input path the
 * keyboard does, and does what the keyboard does.
 *
 * **A synthetic pad is a plain object**, the shape the Gamepad API hands back
 * (`connected`, `mapping: 'standard'`, `axes`, 17 `buttons`), swapped in as
 * `pad.source`. The check moves a stick or a button by writing that object and
 * then does what the frame does - `pollPad`, one fixed step, `clearEdges` - so
 * what it proves is the real poll, the real `Input` and the real controller. It
 * never writes an intent field and, in the climb and the plant, touches no key
 * code at all.
 *
 *   (a) a climb driven from the left stick and A, ending on the ledge
 *   (b) a plant driven from X, at a spot the plant rule allows
 *   (c) the deadzone and the curve, to the formula: 0.10 reads zero, a full
 *       push reads one, and 0.5 reads (0.5 - 0.15) / 0.85
 *   (d) a pad that vanishes lets go of everything it held, with the edges, and
 *       one that comes back is read again
 *   (e) the right stick turns the camera by its rate over the frame, on the
 *       mouse's sign, with the invert setting, the ADS scale and the mouse
 *   (f) a key and a pad button are the same action, either one enough
 *   (g) `main.js` actually polls the pad: Start, through one rendered frame
 *       and nothing else, pauses the game
 *
 * **The break.** Make the deadzone rescale return the raw stick value (in
 * `gamepad.js`, `shape()`: replace the `const k = ...` line with `const k = 1;`)
 * and (c) reds on all three readings: 0.10 now reads 0.10 and 0.5 reads 0.5.
 * Comment out `input.pollPad(wallDelta);` in `main.js`'s `renderFrame` and (g)
 * reds - and only (g), because every other clause calls `pollPad` itself and
 * this is the one that leaves it to the frame.
 *
 * (g) draws one frame and reads no pixel, so it takes the cheap picture (P18).
 * It does not poll by hand first: a Start edge the check had already polled
 * would pause the game with the line gone.
 *
 * Registered from tests/index.js. Nothing here imports main.js (Section 3.1).
 */

import { CONFIG, SETTINGS } from '../config.js';
import { SHADE_STATE, createIntent } from '../entities/agent.js';
import { readShadeIntent } from '../intents.js';
import { CHARGE } from '../systems/objective.js';
import { findGroundLedge } from './climbpress.js';
import { spotOffTheRing } from './plantspots.js';

const S = CONFIG.shade;
const P = CONFIG.pad;
const FRAME = 1 / 60;
/** The plant's hold, in seconds, off the round's own config. */
const HOLD = CONFIG.round.plantHoldTime;

/** Standard-mapping button indices, the ones this check presses. */
const BTN = { A: 0, X: 2, START: 9, LS: 10 };

/** The object navigator.getGamepads() returns for a standard pad, at rest. */
function syntheticPad() {
  return {
    connected: true,
    mapping: 'standard',
    index: 0,
    id: 'synthetic',
    axes: [0, 0, 0, 0],
    buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })),
  };
}

function setButton(pad, index, down) {
  pad.buttons[index].pressed = down;
  pad.buttons[index].value = down ? 1 : 0;
}

function letGo(pad) {
  pad.axes.fill(0);
  for (let i = 0; i < pad.buttons.length; i++) setButton(pad, i, false);
}

/** One frame's worth, in the loop's own order: poll, a fixed step, clear the edges. */
function tick(h, count = 1) {
  for (let i = 0; i < count; i++) {
    h.input.pollPad(FRAME);
    h.stepFrames(1);
    h.input.clearEdges();
  }
}

/** A fresh round with nothing in the way: no briefing, no AI, the charge in hand. */
function freshRound(h) {
  h.input.clearAll();
  h.initMatch({ mode: 'competitive', role: 'shade', ai: false, objective: true });
  h.menu.hide();
  h.setPaused(false);
  h.stepFrames(5);
}

export function register(debugTools) {
  debugTools.registerAutoTest({
    id: 'a-synthetic-pad-climbs-and-plants-through-the-real-input-path',
    spec: 'L1, Section 20.34',
    name: 'A synthetic pad climbs a ledge and plants a charge through the real input path, the deadzone and curve read to the formula, a vanished pad lets go of everything with the edges, the right stick turns the camera by its rate, a key and a button are one action, and main.js polls the pad',
    run: (h) => {
      const problems = [];
      const readings = [];
      const input = h.input;
      const pad = input.pad;
      if (!pad) return { pass: false, detail: 'input.pad is null: boot.js did not hand the game a pad' };

      const was = {
        source: pad.source,
        // L2: the poll flips the device to the pad; this check puts it back.
        device: input.lastDevice,
        locked: input.locked,
        dx: input.mouse.dx,
        dy: input.mouse.dy,
        invertY: SETTINGS.invertY,
        briefing: SETTINGS.briefing,
      };
      const synthetic = syntheticPad();
      pad.source = () => [synthetic];
      try {
        SETTINGS.briefing = false;
        const ground = CONFIG.map.groundY;

        // ---- (a) climb ------------------------------------------------------
        freshRound(h);
        const low = findGroundLedge(h, S.reach.stepOver + 0.2, S.reach.standing);
        if (!low) problems.push('(a) no ground-level ledge within standing reach: the climb cannot be driven');
        else {
          const shade = h.shade;
          shade.reset({ position: { x: low.x, y: ground, z: low.z }, yaw: low.yaw });
          h.stepFrames(2);
          input.clearAll();
          letGo(synthetic);
          synthetic.axes[1] = -1; // left stick forward: the stick's y is down-positive
          const climbing = new Set([SHADE_STATE.VAULT, SHADE_STATE.MANTLE, SHADE_STATE.GRAB, SHADE_STATE.HANG, SHADE_STATE.PULLUP]);
          let sawClimb = false;
          let onTop = false;
          for (let i = 0; i < 120 && !onTop; i++) {
            if (i === 5) setButton(synthetic, BTN.A, true);
            tick(h);
            if (climbing.has(shade.state)) sawClimb = true;
            if (shade.feetY > low.box.max.y - 0.12 && shade.state !== SHADE_STATE.GRAB && shade.state !== SHADE_STATE.HANG) onTop = true;
          }
          letGo(synthetic);
          tick(h, 20);
          if (!onTop || !sawClimb) problems.push(`(a) the pad's stick and A did not climb ${low.box.tag || 'the ledge'}: onTop ${onTop}, a climb state seen ${sawClimb}, feet ${shade.feetY.toFixed(2)}`);
          else if (!(shade.feetY > ground + 0.1)) problems.push(`(a) the climb ended with the feet at ${shade.feetY.toFixed(2)}, no higher than the ground ${ground.toFixed(2)}`);
          else readings.push(`climbed ${(low.box.max.y - ground).toFixed(2)}m with the stick and A, feet ${shade.feetY.toFixed(2)}`);
        }

        // ---- (b) plant ------------------------------------------------------
        freshRound(h);
        {
          const site = h.map.sites[0];
          const spot = spotOffTheRing(h, site, CONFIG.round.siteRadius * 3);
          const shade = h.shade;
          shade.reset({ position: { x: spot.x, y: spot.y, z: spot.z }, yaw: 0 });
          h.stepFrames(2);
          input.clearAll();
          letGo(synthetic);
          if (h.objective.round.charge !== CHARGE.CARRIED) problems.push(`(b) the round did not start with the charge in hand (${h.objective.round.charge})`);
          setButton(synthetic, BTN.X, true);
          const budget = Math.ceil(HOLD / CONFIG.time.fixedDt) + 45;
          let steps = 0;
          while (steps < budget && h.objective.round.charge === CHARGE.CARRIED) { tick(h); steps++; }
          letGo(synthetic);
          tick(h);
          if (h.objective.round.charge === CHARGE.CARRIED) problems.push(`(b) holding X for ${budget} steps did not plant (progress ${h.objective.round.plantProgress})`);
          else readings.push(`planted after ${steps} steps of X (the hold is ${HOLD}s)`);
        }

        // ---- (c) deadzone and curve ----------------------------------------
        {
          freshRound(h);
          letGo(synthetic);
          const intent = createIntent();
          const read = (y, x = 0) => {
            synthetic.axes[0] = x;
            synthetic.axes[1] = -y;
            input.pollPad(FRAME);
            return readShadeIntent(input, intent);
          };
          const inside = read(0.10).forward;
          const full = read(1).forward;
          const half = { forward: read(0.5).forward };
          const want = (0.5 - P.deadzone) / (1 - P.deadzone);
          if (inside !== 0) problems.push(`(c) a stick at 0.10, inside the ${P.deadzone} deadzone, read forward ${inside}`);
          if (full !== 1) problems.push(`(c) a full push read forward ${full}, not 1`);
          if (!(Math.abs(half.forward - want) < 1e-9)) problems.push(`(c) a half push read forward ${half.forward}, the formula says ${want}`);
          const strafe = read(0, 0.5).strafe;
          if (!(Math.abs(strafe - want) < 1e-9)) problems.push(`(c) a half push to the right read strafe ${strafe}, the formula says ${want}`);
          readings.push(`0.10 -> ${inside}, 1 -> ${full}, 0.5 -> ${half.forward.toFixed(6)} (want ${want.toFixed(6)})`);
          letGo(synthetic);
          input.pollPad(FRAME);
        }

        // ---- (d) hot-plug ---------------------------------------------------
        {
          input.clearAll();
          letGo(synthetic);
          input.pollPad(FRAME);
          setButton(synthetic, BTN.LS, true);
          setButton(synthetic, BTN.X, true);
          input.pollPad(FRAME);
          if (!input.down('sprint') || !input.down('interact')) problems.push('(d) sprint and interact were not down with LS and X held on the pad');
          input.clearEdges();
          pad.source = () => [];
          input.pollPad(FRAME);
          if (input.down('sprint') || input.down('interact')) problems.push('(d) a pad that vanished left sprint or interact held down');
          if (!input.released('sprint') || !input.released('interact')) problems.push('(d) a pad that vanished gave no release edge for sprint and interact');
          input.clearEdges();
          pad.source = () => [synthetic];
          input.pollPad(FRAME);
          if (!input.down('sprint') || !input.down('interact')) problems.push('(d) the pad came back with LS and X still held and was not read again');
          readings.push('a vanished pad released both with edges and was read on return');
          letGo(synthetic);
          input.pollPad(FRAME);
          input.clearAll();
        }

        // ---- (e) look -------------------------------------------------------
        {
          input.clearAll();
          input.locked = true;
          input.mouse.dx = 0;
          input.mouse.dy = 0;
          letGo(synthetic);
          synthetic.axes[2] = 1;
          input.pollPad(FRAME);
          const right = input.lookDelta();
          const wantYaw = -P.lookYawRate / 60;
          if (!(Math.abs(right.yaw - wantYaw) < 1e-9)) problems.push(`(e) the right stick full right turned ${right.yaw} in a frame, want ${wantYaw}`);
          const slowed = input.lookDelta(CONFIG.settings.adsSensitivityMultiplier);
          if (!(Math.abs(slowed.yaw - wantYaw * CONFIG.settings.adsSensitivityMultiplier) < 1e-9)) problems.push(`(e) the ADS scale left the stick's turn at ${slowed.yaw}`);
          input.mouse.dx = 10;
          const both = input.lookDelta();
          const wantBoth = -10 * SETTINGS.mouseSensitivity + wantYaw;
          if (!(Math.abs(both.yaw - wantBoth) < 1e-9)) problems.push(`(e) a mouse delta and the stick gave yaw ${both.yaw}, want ${wantBoth}`);
          input.mouse.dx = 0;
          synthetic.axes[2] = 0.10;
          input.pollPad(FRAME);
          const dead = input.lookDelta();
          if (dead.yaw !== 0 || dead.pitch !== 0) problems.push(`(e) a right stick inside the deadzone turned (${dead.yaw}, ${dead.pitch})`);
          synthetic.axes[2] = 0;
          synthetic.axes[3] = 1;
          SETTINGS.invertY = false;
          input.pollPad(FRAME);
          const down = input.lookDelta().pitch;
          SETTINGS.invertY = true;
          input.pollPad(FRAME);
          const inverted = input.lookDelta().pitch;
          const wantPitch = -P.lookPitchRate / 60;
          if (!(Math.abs(down - wantPitch) < 1e-9) || !(Math.abs(inverted + wantPitch) < 1e-9)) problems.push(`(e) the stick full down pitched ${down} and ${inverted} inverted, want ${wantPitch} and ${-wantPitch}`);
          SETTINGS.invertY = was.invertY;
          readings.push(`a full right push turned ${right.yaw.toFixed(6)} rad in a frame`);
          letGo(synthetic);
          input.pollPad(FRAME);
          input.clearAll();
        }

        // ---- (f) a key or a button -----------------------------------------
        {
          input.clearAll();
          letGo(synthetic);
          input.pollPad(FRAME);
          input.heldCodes.add('KeyE');
          if (!input.down('interact')) problems.push('(f) a held key with the pad released did not read down');
          input.heldCodes.delete('KeyE');
          if (input.down('interact')) problems.push('(f) interact read down with neither key nor button');
          setButton(synthetic, BTN.X, true);
          input.pollPad(FRAME);
          if (!input.down('interact')) problems.push('(f) a held button with the key released did not read down');
          letGo(synthetic);
          input.pollPad(FRAME);
          input.clearAll();
        }

        // ---- (g) main.js polls the pad -------------------------------------
        {
          freshRound(h);
          letGo(synthetic);
          input.pollPad(FRAME);
          input.clearAll();
          if (h.paused) problems.push('(g) the game was paused before Start was pressed');
          setButton(synthetic, BTN.START, true);
          h.cheapPicture(() => h.renderFrame(FRAME));
          if (!h.paused) problems.push('(g) Start on the pad, through one rendered frame, did not pause: the frame is not polling the pad');
          else readings.push('Start paused through one rendered frame');
          letGo(synthetic);
          input.pollPad(FRAME);
          h.menu.hide();
          h.setPaused(false);
        }
      } finally {
        letGo(synthetic);
        input.pollPad(FRAME);
        pad.source = was.source;
        input.lastDevice = was.device;
        input.clearAll();
        input.locked = was.locked;
        input.mouse.dx = was.dx;
        input.mouse.dy = was.dy;
        SETTINGS.invertY = was.invertY;
        SETTINGS.briefing = was.briefing;
        h.menu.hide();
        h.setPaused(false);
        h.initMatch({ mode: 'competitive', role: CONFIG.match.humanRole, ai: true, objective: true });
      }

      return {
        pass: problems.length === 0,
        detail: `${problems.length ? `${problems.join('; ')} [` : ''}${readings.join('; ')}${problems.length ? ']' : ''}`,
      };
    },
  });
}
