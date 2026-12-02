/**
 * BLACKLINE - systems/audiovoices.js
 *
 * The voice plumbing under `systems/audio.js`: where a one-shot sounds, how
 * many may sound at once, and the tear-down that keeps Web Audio nodes from
 * leaking. Section 14: everything is spatialised except UI and the pad.
 *
 * **Why it is its own module.** `audio.js` sat at the 600-line cap after
 * three splits and N2's voice lines had nowhere to go. This is the half that
 * needs no world: `audio.js` asks `occlusionFor` what the ear hears and hands
 * the answer in as `heard`, so nothing here knows a map, a collision grid or
 * a listener. `AudioSystem` keeps `voices`, `played` and `dropped` as plain
 * fields and passes itself as the `book` `trackVoice` writes to, so every
 * check that reads them reads them where it always did, and keeps
 * `_destination(bus, position)` as the one-line seam the occlusion checks
 * wrap. The recipes are in `audiosounds.js` and the device in `audio.js`: no
 * context is constructed here, which `one-module-owns-the-audio-device-...`
 * counts.
 *
 * Layering (Section 3.1): imports config only.
 */

import { CONFIG } from '../config.js';

const A = CONFIG.audio;

/** Beyond this many simultaneous voices, new one-shots are dropped. */
export const VOICE_CAP = 24;

/**
 * A destination for a one-shot: a panner on the sfx bus, or the bus itself
 * for UI. Section 14: everything is spatialised except UI and the pad.
 *
 * @param {AudioContext} context
 * @param {object} buses the mixer's named buses
 * @param {string} bus
 * @param {{x: number, y: number, z: number}|null} position
 * @param {{blocked: boolean, cutoff?: number, gain?: number}|null} heard what the ear makes of `position` (I5); read only when the sound is placed
 */
export function spatialDestination(context, buses, bus, position, heard) {
  if (bus === 'ui' || !position) return buses[bus];
  const panner = context.createPanner();
  panner.panningModel = 'HRTF';
  panner.distanceModel = 'inverse';
  panner.refDistance = A.panner.refDistance;
  panner.maxDistance = A.panner.maxDistance;
  panner.rolloffFactor = A.panner.rolloffFactor;
  panner.positionX.value = position.x || 0;
  panner.positionY.value = position.y || 0;
  panner.positionZ.value = position.z || 0;
  if (heard.blocked) {
    // Through a wall (I5): panner, lowpass, level, bus. Left on the panner so
    // `trackVoice` can tear it down with the voice and a check can see it.
    const filter = context.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = heard.cutoff;
    const level = context.createGain();
    level.gain.value = heard.gain;
    panner.connect(filter).connect(level).connect(buses[bus]);
    panner.occlusion = { filter, level };
  } else {
    panner.connect(buses[bus]);
  }
  return panner;
}

/**
 * Register a source so the voice count is honest and cleanup is guaranteed.
 *
 * @param {{voices: Set, played: number, dropped: number}} book whoever counts the voices
 * @param {AudioScheduledSourceNode} source
 * @param {AudioNode[]} chain what to disconnect with it
 */
export function trackVoice(book, source, chain) {
  if (book.voices.size >= VOICE_CAP) {
    book.dropped++;
    return false;
  }
  book.voices.add(source);
  book.played++;
  source.onended = () => {
    book.voices.delete(source);
    try {
      source.disconnect();
      for (const node of chain) {
        node.disconnect();
        if (node.occlusion) {
          node.occlusion.filter.disconnect();
          node.occlusion.level.disconnect();
        }
      }
    } catch (error) {
      /* already torn down */
    }
  };
  return true;
}

/** A looping source over the shared noise texture. */
export function noiseSource(context, buffer) {
  const source = context.createBufferSource();
  source.buffer = buffer;
  source.loop = true;
  return source;
}

/**
 * A line rendered offline, cut into a buffer and started at `destination`
 * (N2). The context is handed in, as everything here is handed in: `audio.js`
 * owns the device and this owns the voices. The book caps it like any other
 * one-shot, so a bark is subject to `VOICE_CAP` and cannot be the voice that
 * walks past it.
 */
export function playBuffer(book, context, samples, destination) {
  if (!samples || !samples.length) return false;
  const buffer = context.createBuffer(1, samples.length, context.sampleRate);
  buffer.copyToChannel(samples, 0);
  const source = context.createBufferSource();
  source.buffer = buffer;
  source.connect(destination);
  if (!trackVoice(book, source, [destination])) return false;
  source.start(context.currentTime);
  return true;
}
