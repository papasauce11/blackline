/**
 * BLACKLINE — gamepad.js
 *
 * The pad, read once per rendered frame and turned into the same shapes the
 * keyboard gives `Input`: held / pressed / released codes, a move vector, and
 * a look delta. Layering (Section 3.1): may import from config only.
 *
 * Why it polls and does not listen. The Gamepad API has no per-button events,
 * only a snapshot of the pad as it is now, so an edge is the difference between
 * this poll and the last one. `main.js` takes that snapshot at the top of the
 * frame, beside the debug keys, so a pad edge reaches the fixed steps exactly
 * as a DOM key event does and Start can pause.
 *
 * **No aim assist** (Section 20.34). The right stick turns the camera and does
 * nothing else; nothing here knows where anything is.
 *
 * The suite swaps `source` for a synthetic pad - a plain object with the
 * standard layout - so a check drives the pad through the same poll the
 * browser's does, and not by writing the fields this class owns.
 */

import { CONFIG, SETTINGS } from './config.js';

/** Standard-mapping button index -> pad code. Index 16 (Home) is the browser's. */
export const PAD_CODES = [
  'PadA', 'PadB', 'PadX', 'PadY', 'PadLB', 'PadRB', 'PadLT', 'PadRT',
  'PadBack', 'PadStart', 'PadLS', 'PadRS', 'PadUp', 'PadDown', 'PadLeft', 'PadRight',
];

/** The triggers are analog: they are held past a threshold and not when "pressed". */
const TRIGGER_FIRST = 6;
const TRIGGER_LAST = 7;

/** The browser's pads. Guarded: a permissions policy can make the call throw. */
function browserPads() {
  try {
    if (typeof navigator === 'undefined' || typeof navigator.getGamepads !== 'function') return [];
    return navigator.getGamepads() || [];
  } catch (e) {
    return [];
  }
}

/**
 * A radial deadzone, rescaled so the stick leaves it at zero and not at the
 * deadzone's edge, with a curve on the rescaled magnitude. Radial and not per
 * axis, so a diagonal is not a different size of dead spot to a straight push.
 * Writes into `out`; allocates nothing.
 */
function shape(x, y, curve, out) {
  const m = Math.hypot(x, y);
  const dz = CONFIG.pad.deadzone;
  if (!(m >= dz)) {
    out.x = 0;
    out.y = 0;
    return out;
  }
  const scaled = Math.min(1, (m - dz) / (1 - dz));
  const k = (curve === 1 ? scaled : Math.pow(scaled, curve)) / m;
  out.x = x * k;
  out.y = y * k;
  return out;
}

export class Pad {
  /** @param {() => ArrayLike<object|null>} [source] the pads, as navigator.getGamepads() gives them */
  constructor(source = browserPads) {
    this.source = source;

    /** Pad codes held, went down, went up - the keyboard's three sets, for the pad. */
    this.held = new Set();
    this.pressed = new Set();
    this.released = new Set();

    /** Left stick after the deadzone and curve; `y` is up-positive, so forward. */
    this.move = { x: 0, y: 0 };
    /** This frame's turn in radians, from the right stick's rate: set, not accumulated. */
    this.look = { yaw: 0, pitch: 0 };
    /** Is a standard pad being read right now? */
    this.connected = false;

    /** Each button as the last poll saw it, whatever clearAll() has since done to the sets. */
    this._was = new Array(PAD_CODES.length).fill(false);
    this._stick = { x: 0, y: 0 };
  }

  /** The first connected pad with the standard layout, or null. */
  _find() {
    const list = this.source();
    if (!list) return null;
    for (let i = 0; i < list.length; i++) {
      const p = list[i];
      if (p && p.connected && p.mapping === 'standard') return p;
    }
    return null;
  }

  /**
   * Read the pad. Once per rendered frame.
   * @param {number} wallDelta unscaled seconds since the last frame
   */
  poll(wallDelta) {
    const p = this._find();
    this.connected = !!p;
    for (let i = 0; i < PAD_CODES.length; i++) {
      let now = false;
      if (p) {
        const b = p.buttons[i];
        if (b) now = i >= TRIGGER_FIRST && i <= TRIGGER_LAST ? b.value > CONFIG.pad.triggerThreshold : !!b.pressed;
      }
      // A pad that vanishes reads as every button let go, with the edge, so
      // nothing it held can stay down.
      if (now === this._was[i]) continue;
      this._was[i] = now;
      if (now) {
        this.held.add(PAD_CODES[i]);
        this.pressed.add(PAD_CODES[i]);
      } else {
        this.held.delete(PAD_CODES[i]);
        this.released.add(PAD_CODES[i]);
      }
    }

    if (!p) {
      this.move.x = 0;
      this.move.y = 0;
      this.look.yaw = 0;
      this.look.pitch = 0;
      return;
    }
    const a = p.axes;
    shape(a[0] || 0, -(a[1] || 0), CONFIG.pad.moveCurve, this.move);
    shape(a[2] || 0, -(a[3] || 0), CONFIG.pad.lookCurve, this._stick);
    // Capped, so a tab that slept a minute does not turn the camera when it wakes.
    const dt = Math.min(wallDelta, CONFIG.pad.lookMaxDelta);
    // The sign of the mouse: a push right turns right, which is a negative yaw.
    // L4: the player's dial, read live so the settings page moves it mid-turn.
    const scale = SETTINGS.padLookScale;
    this.look.yaw = -this._stick.x * CONFIG.pad.lookYawRate * scale * dt;
    this.look.pitch = (SETTINGS.invertY ? -this._stick.y : this._stick.y) * CONFIG.pad.lookPitchRate * scale * dt;
  }

  /** The left stick for an `Input.axis(negative, positive)` pair, or 0 for a pair it does not drive. */
  axis(negativeAction, positiveAction) {
    if (positiveAction === 'forward' && negativeAction === 'back') return this.move.y;
    if (positiveAction === 'right' && negativeAction === 'left') return this.move.x;
    return 0;
  }

  clearEdges() {
    if (this.pressed.size) this.pressed.clear();
    if (this.released.size) this.released.clear();
  }

  /**
   * Blur and lock loss: forget what is held, but not what the pad is doing.
   * `_was` stays, so a button still physically down does not fire a press edge
   * the next poll as though it had just been struck.
   */
  clearAll() {
    this.held.clear();
    this.pressed.clear();
    this.released.clear();
    this.look.yaw = 0;
    this.look.pitch = 0;
  }
}
