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
 * **The feedback is derived.** A loop whose pass takes `period` seconds and
 * returns `g` of its signal each time is down 60 dB after `tail / period`
 * passes, so `g^(tail / period) = 10^-3` and
 *
 *     g = 10 ^ (-3 * period / tail)
 *
 * which is the whole of how a tail in seconds becomes a number on a gain node.
 * The period is not `delay`: the DelayNode reads in 128-sample render blocks,
 * so a pass takes `delay + renderQuantum / sampleRate` (I10, measured by I8's
 * probe: the Hall's taps come 3850 samples apart, not 3721.7). Sized to
 * `delay` alone, every room rang up to 9.7% longer than its curve. The rate is
 * the context's own, read by whoever builds the values, never assumed.
 * The tail is the RT60 (the time to fall 60 dB), which is also what the check
 * measures off a render. `delay` itself is straight in log of volume between
 * two configured ends, so a bigger room is a longer line as well as a longer
 * tail.
 *
 * **What the derivation leaves out.** The line is not lossless. `delayTime` is
 * rarely a whole number of samples, so each pass the DelayNode reads between
 * two of them, linear interpolation is a lowpass, and the peak the check reads
 * a tail from falls a little faster than `g` alone. The 3500 Hz `damping`
 * lowpass is **not** the reason, whatever `dampingShortfall` used to say: it is
 * on the output tap, outside the loop, so the decay never passes through it.
 * It does move the measured number, because a heavier lowpass lowers each tap's
 * peak and raises its skirt and the tail is read from the peak to 60 dB under
 * it - which is why `lossPerPass` is fitted at one damping and not at any.
 * `shortfallFor` is that loss, from `lossPerPass` over the passes in the tail.
 *
 * **The same loss gives the tail's upper edge, and a line with none runs long
 * on purpose (I11).** A tail is read at its last tap above -60 dB, so it is a
 * whole number of periods: `floor(passes)` of them, where the line's loss
 * shortens the count. `lossPerPass` is the worst case, at a half-sample read;
 * the interpolation's loss goes as `f * (1 - f)` of the delay's fractional
 * sample `f`, so a line on a whole number of samples loses nothing and rings
 * exactly the `floor(tail / period)` taps the feedback was sized for, which is
 * as long as any room can ring. That is a tail *expected* to run to its
 * ceiling (measured: 347 of 347 whole-sample delays across the range, to the
 * tap), not one a flat slack tolerates, and a fractional line comes down
 * from it by what it loses. `ceilingFor` is that edge. It is not a figure
 * the lower edge can use: the shaped loss never over-counts the taps (0 of
 * 1388 renders ran past it) but under-counts them on one render in twelve,
 * which is the wrong way round for a floor, so `shortfallFor` keeps the worst
 * case.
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
 * Seconds a rendered tail is short of `tailForVolume` for want of the line's
 * own loss. `passes = tail / delay` trips round the loop each lose
 * `lossPerPass` of their amplitude, `lost` nepers in all, on top of the 3 ln 10
 * the feedback was sized to drop; the line then reaches -60 dB in
 * `3 ln 10 / (3 ln 10 + lost)` of the time, so the shortfall is the rest of
 * it. A longer tail is more passes and so more short, which is the shape the
 * Hall (7.0%) and the yard's bays (2.7%, 3.0%) were read at. Outdoors has no
 * tail and so no shortfall.
 */
export function shortfallFor(volume, sampleRate) {
  const tail = tailForVolume(volume);
  if (!(tail > 0)) return 0;
  // A pass is a period of the loop, not a `delayTime`.
  const lost = -Math.log(1 - C.lossPerPass) * (tail / periodFor(valuesFor(volume, sampleRate).delay, sampleRate));
  return tail * lost / (3 * Math.LN10 + lost);
}

/**
 * The most a rendered tail can run, in seconds: the taps that survive the
 * line's own loss, times the period. A delay on a whole number of samples
 * loses nothing and gets every tap the feedback was sized for. The `1e-9`
 * keeps a tail that is exactly a whole number of taps (the feedback lands the
 * last one on -60 dB by construction) from being floored to one tap short by
 * rounding. Outdoors has no tail and so no ceiling.
 */
export function ceilingFor(volume, sampleRate) {
  const tail = tailForVolume(volume);
  if (!(tail > 0)) return 0;
  const delay = valuesFor(volume, sampleRate).delay;
  const period = periodFor(delay, sampleRate);
  const samples = delay * sampleRate;
  const f = samples - Math.floor(samples);
  const dropped = 3 * Math.LN10 * period / tail;
  const lost = -Math.log(1 - C.lossPerPass * 4 * f * (1 - f));
  return Math.floor(3 * Math.LN10 / (dropped + lost) + 1e-9) * period;
}

/** Seconds one pass round the loop takes: the line plus the render block its read is quantised to. */
function periodFor(delay, sampleRate) {
  return delay + C.renderQuantum / sampleRate;
}

/**
 * What the graph is set to for a volume: the send into the line, the line's
 * length, its feedback and the gain it comes out at. `sampleRate` is the
 * context's, and a finite volume without one throws: the quantum is a count of
 * samples, so a guess at the rate would size every room wrong, quietly.
 */
export function valuesFor(volume, sampleRate) {
  if (volume === Infinity) {
    return { send: C.outdoorWet, delay: C.outdoorSlapSeconds, feedback: 0, tap: C.outdoorSlapGain };
  }
  if (!(sampleRate > 0)) throw new Error(`roomverb: valuesFor(${volume}) needs the context's sample rate, got ${sampleRate}`);
  const tail = tailForVolume(volume);
  const delay = C.shortDelay + (C.longDelay - C.shortDelay) * position(volume);
  return { send: C.wet, delay, feedback: 10 ** (-3 * periodFor(delay, sampleRate) / tail), tap: 1 };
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
    const v = valuesFor(volume, context.sampleRate);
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
    const context = this.context || this.audio.context;
    const v = valuesFor(listenerPosition ? volumeAt(this.rooms, listenerPosition) : Infinity, context && context.sampleRate);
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
