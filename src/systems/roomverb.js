/**
 * BLACKLINE - systems/roomverb.js
 *
 * Room acoustics (I3). A room keeps a sound for as long as its volume lets it,
 * and the open air keeps none: a footstep in the Turbine Hall hangs, the same
 * footstep in an office is gone, and on the yard it is dry with one slap off
 * the ring. The size of the room is `ambience.js`'s own `volumeAt`, so a room
 * is sized one way in this game, not two.
 *
 * **A parallel send, not an insert.** The sfx bus keeps its own connection to
 * the master and is not touched: a send gain hangs off it into a delay line
 * whose output is fed back into itself and, through a lowpass, on to the
 * master. The dry sound is therefore bit for bit what it was before this
 * module existed, and a verb that failed to start would cost the wet and
 * nothing else.
 *
 * **The feedback is derived.** A line of `delay` seconds that returns `g` of
 * its signal each pass is down 60 dB after `tail / delay` passes, so
 * `g^(tail / delay) = 10^-3` and
 *
 *     g = 10 ^ (-3 * delay / tail)
 *
 * which is the whole of how a tail in seconds becomes a number on a gain node.
 * The tail is the RT60 (the time to fall 60 dB), which is also what the check
 * measures off a render. `delay` itself is straight in log of volume between
 * two configured ends, so a bigger room is a longer line as well as a longer
 * tail.
 *
 * **Outdoors** the feedback is 0 and the line is one tap at
 * `outdoorSlapSeconds`: the single reflection off the ring's far wall, and
 * nothing after it.
 *
 * Layering (Section 3.1): imports config and ambience (the room's size). The
 * context and the buses are `audio.js`'s; this never makes a context of its
 * own, which `one-module-owns-the-audio-device` counts.
 */

import { CONFIG } from '../config.js';
import { volumeAt } from './ambience.js';

const C = CONFIG.acoustics;

/** Where a volume sits between the two pinned ones, 0 at `smallVolume` and 1 at `largeVolume`, straight in log, clamped. */
function position(volume) {
  if (!(volume > C.smallVolume)) return 0;
  return Math.min(1, Math.log(volume / C.smallVolume) / Math.log(C.largeVolume / C.smallVolume));
}

/**
 * The reverb tail, in seconds, of a room of `volume` m^3: `shortTail` at or
 * below `smallVolume`, `longTail` at `largeVolume`, straight in log between,
 * clamped. Outdoors (Infinity) is the open air, which has none: 0, not the
 * long tail.
 */
export function tailForVolume(volume) {
  if (volume === Infinity) return 0;
  return C.shortTail + (C.longTail - C.shortTail) * position(volume);
}

/**
 * What the graph is set to for a volume: the send into the line, the line's
 * length, its feedback and the gain it comes out at.
 */
export function valuesFor(volume) {
  if (volume === Infinity) {
    return { send: C.outdoorWet, delay: C.outdoorSlapSeconds, feedback: 0, tap: C.outdoorSlapGain };
  }
  const tail = tailForVolume(volume);
  const delay = C.shortDelay + (C.longDelay - C.shortDelay) * position(volume);
  return { send: C.wet, delay, feedback: 10 ** (-3 * delay / tail), tap: 1 };
}

export class RoomVerb {
  /**
   * @param {object} options
   * @param {object} options.audio the AudioSystem (or what stands in for it): its `context`, `master` and `buses.sfx`
   * @param {object[]} [options.rooms] the map's declared rooms
   */
  constructor({ audio, rooms }) {
    this.audio = audio;
    this.rooms = rooms || [];
    /** The context the line was built on, kept so an offline render swapping the audio system's own cannot redirect the ease. */
    this.context = null;
    this.nodes = null;
    /** Where the graph is easing to; read by the checks. */
    this.target = valuesFor(Infinity);
  }

  /** Build the line off the sfx bus, set at once for `volume` (outdoors until told). Safe to call twice. */
  start(volume = Infinity) {
    const context = this.audio.context;
    if (this.nodes || !context) return false;
    this.context = context;
    const v = valuesFor(volume);
    this.target = v;
    const send = context.createGain();
    send.gain.value = v.send;
    // The longest line is the config's longer end or the slap, whichever is more.
    const delay = context.createDelay(Math.max(C.longDelay, C.outdoorSlapSeconds) + 0.05);
    delay.delayTime.value = v.delay;
    const feedback = context.createGain();
    feedback.gain.value = v.feedback;
    const damping = context.createBiquadFilter();
    damping.type = 'lowpass';
    damping.frequency.value = C.damping;
    const tap = context.createGain();
    tap.gain.value = v.tap;

    this.audio.buses.sfx.connect(send);
    send.connect(delay);
    delay.connect(feedback);
    feedback.connect(delay);
    delay.connect(damping);
    damping.connect(tap);
    tap.connect(this.audio.master);
    this.nodes = { send, delay, feedback, damping, tap };
    return true;
  }

  /** Ease toward the values of the room `listenerPosition` is in; no position is the open air. */
  update(listenerPosition) {
    const v = valuesFor(listenerPosition ? volumeAt(this.rooms, listenerPosition) : Infinity);
    this.target = v;
    if (!this.nodes) return;
    const now = this.context.currentTime;
    const tau = C.easeSeconds / 3;
    this.nodes.send.gain.setTargetAtTime(v.send, now, tau);
    this.nodes.delay.delayTime.setTargetAtTime(v.delay, now, tau);
    this.nodes.feedback.gain.setTargetAtTime(v.feedback, now, tau);
    this.nodes.tap.gain.setTargetAtTime(v.tap, now, tau);
  }

  stop() {
    if (!this.nodes) return;
    try {
      this.audio.buses.sfx.disconnect(this.nodes.send);
    } catch (error) {
      /* the bus was swapped or already gone */
    }
    for (const node of Object.values(this.nodes)) node.disconnect();
    this.nodes = null;
  }
}
