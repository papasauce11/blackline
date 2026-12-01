/**
 * BLACKLINE - systems/radiovoice.js
 *
 * The voice on the Warden's radio (N1; N2 wires the barks to events). Not
 * words: a handset's idea of a voice, built from what makes one recognisable
 * across a static-filled channel - a pitch that falls through the phrase, a
 * run of syllables whose vowels are formant triples, and a squelch at either
 * end. Josh's D84 puts the voice's character on his ground; every number is
 * in `CONFIG.radio`, and nothing here plays: `synthesiseLine` is samples out.
 *
 * **A line is a shape, a take is a reading of it.** The recipe fixes what a
 * listener would call the line - how many syllables, which vowels, the pitch
 * and its fall, the length - and the take only moves things inside that:
 * pitch a few percent, each syllable's length and each gap, which of a
 * declared set of vowels is said, which syllables have a noise head. So two
 * takes of `contact` are never the same samples and are never mistaken for
 * `lost`.
 *
 * **The generator is private.** `mulberry32` over the seed, the line's salt
 * and the take's index, never `rng` or `lookRng` (the simulation's stream is
 * counted by `tests/rngdraws.js`). Same (line, take, seed), same samples.
 *
 * **Clip, then band.** The soft clip comes before the high-pass and low-pass,
 * not after: clipping spreads energy upward, and a channel that is only 300 to
 * 3000 Hz would have taken it off again. This way the output is in band by
 * construction and the check reads that back.
 *
 * Layering (Section 3.1): imports config only.
 */

import { CONFIG, mulberry32 } from '../config.js';

const R = CONFIG.radio;
const TAU = Math.PI * 2;

/** The five lines N2 will bark; a recipe missing for any of them is a startup error, as the beds' is. */
const REQUIRED = ['contact', 'lost', 'heard', 'site', 'onDuty'];

for (const id of REQUIRED) {
  const line = R.lines[id];
  if (!line) throw new Error(`CONFIG.radio.lines has no recipe for '${id}'`);
}
for (const [id, line] of Object.entries(R.lines)) {
  if (!Number.isInteger(line.salt) || !(line.syllables >= 1) || !Array.isArray(line.vowels) || line.vowels.length !== line.syllables) {
    throw new Error(`CONFIG.radio.lines.${id}: needs a salt and one vowel entry per syllable`);
  }
  for (const entry of line.vowels) {
    for (const v of Array.isArray(entry) ? entry : [entry]) {
      if (!R.vowels[v]) throw new Error(`CONFIG.radio.lines.${id}: vowel '${v}' is not in CONFIG.radio.vowels`);
    }
  }
}

/** The ids the check walks. */
export const RADIO_LINES = Object.keys(R.lines);

/** An RBJ biquad, normalised, for the three shapes the channel needs. */
function biquad(type, hz, q, rate) {
  const w = (TAU * hz) / rate;
  const cos = Math.cos(w);
  const alpha = Math.sin(w) / (2 * q);
  let b0;
  let b1;
  let b2;
  if (type === 'lowpass') {
    b0 = (1 - cos) / 2; b1 = 1 - cos; b2 = b0;
  } else if (type === 'highpass') {
    b0 = (1 + cos) / 2; b1 = -(1 + cos); b2 = b0;
  } else { // bandpass, constant 0 dB peak
    b0 = alpha; b1 = 0; b2 = -alpha;
  }
  const a0 = 1 + alpha;
  return { b0: b0 / a0, b1: b1 / a0, b2: b2 / a0, a1: (-2 * cos) / a0, a2: (1 - alpha) / a0 };
}

/** `data` through one biquad from silence. */
function filter(data, c) {
  const out = new Float64Array(data.length);
  let x1 = 0;
  let x2 = 0;
  let y1 = 0;
  let y2 = 0;
  for (let i = 0; i < data.length; i++) {
    const x = data[i];
    const y = c.b0 * x + c.b1 * x1 + c.b2 * x2 - c.a1 * y1 - c.a2 * y2;
    out[i] = y;
    x2 = x1; x1 = x; y2 = y1; y1 = y;
  }
  return out;
}

/** A fraction either way: `1 + spread * (-1..1)`. */
const wobble = (next, spread) => 1 + spread * (next() * 2 - 1);

/** Unit-RMS noise through a band-pass, so a layer's level is its gain and nothing else. */
function bandNoise(next, n, hz, q, rate) {
  const white = new Float64Array(n);
  for (let i = 0; i < n; i++) white[i] = next() * 2 - 1;
  const shaped = filter(white, biquad('bandpass', hz, q, rate));
  let sum = 0;
  for (let i = 0; i < n; i++) sum += shaped[i] * shaped[i];
  const scale = 1 / Math.sqrt(sum / n || 1);
  for (let i = 0; i < n; i++) shaped[i] *= scale;
  return shaped;
}

/**
 * One syllable's samples: a saw at the pitch the phrase has fallen to,
 * through the vowel's three formants, shaped, with an optional noise head.
 * `at` is how far through the voiced span it starts (0..1), which is how the
 * fall runs across the line and not syllable by syllable.
 */
function syllable(next, line, vowel, seconds, at, span, rate) {
  const V = R.voice;
  const n = Math.max(1, Math.round(seconds * rate));
  const pitchWobble = wobble(next, R.take.pitch);
  const saw = new Float64Array(n);
  let phase = next();
  for (let i = 0; i < n; i++) {
    const progress = Math.min(1, at + (i / rate) / span);
    phase += (line.pitch * (1 - line.fall * progress) * pitchWobble) / rate;
    phase -= Math.floor(phase);
    saw[i] = 2 * phase - 1 + 0.05 * (next() * 2 - 1);
  }
  const out = new Float64Array(n);
  for (let f = 0; f < 3; f++) {
    const hz = R.vowels[vowel][f] * wobble(next, R.take.formant);
    const band = filter(saw, biquad('bandpass', hz, V.formantQ[f], rate));
    for (let i = 0; i < n; i++) out[i] += band[i] * V.formantWeight[f];
  }
  const stress = V.stressFloor + (1 - V.stressFloor) * next();
  const attack = V.attackSeconds * rate;
  for (let i = 0; i < n; i++) {
    out[i] *= stress * Math.min(1, i / attack) * Math.pow(1 - i / n, V.decay);
  }
  // The roll is always drawn, so a recipe that raises `consonant` does not move what the rest of the take draws.
  const head = next() < line.consonant;
  const headN = Math.min(n, Math.round(V.consonantSeconds * rate));
  const noise = new Float64Array(headN);
  for (let i = 0; i < headN; i++) noise[i] = next() * 2 - 1;
  if (head) {
    const peak = Math.max(...out.map(Math.abs)) || 1;
    for (let i = 0; i < headN; i++) out[i] += noise[i] * V.consonantLevel * peak * (1 - i / headN);
  }
  return out;
}

/**
 * One utterance of a line, as mono samples at `rate`; null for an id that is
 * not a line. A pure function of (lineId, rate, take, seed).
 */
export function synthesiseLine(lineId, rate, take = 0, seed = R.seed) {
  const line = R.lines[lineId];
  if (!line) return null;
  const next = mulberry32((seed ^ line.salt ^ Math.imul(take + 1, 0x9e3779b1)) >>> 0);
  const Q = R.squelch;

  // The take's readings, drawn first and in a fixed order so the layout is set before any sample is made.
  const lengths = [];
  const vowels = [];
  for (let s = 0; s < line.syllables; s++) {
    lengths.push(line.syllableSeconds * wobble(next, R.take.length));
    const entry = line.vowels[s];
    vowels.push(Array.isArray(entry) ? entry[Math.floor(next() * entry.length)] : entry);
  }
  const gaps = [];
  for (let s = 0; s < line.syllables - 1; s++) gaps.push(line.gapSeconds * wobble(next, R.take.gap));
  const span = lengths.reduce((a, b) => a + b, 0) + gaps.reduce((a, b) => a + b, 0);

  const inN = Math.round(Q.inSeconds * rate);
  const outN = Math.round(Q.outSeconds * rate);
  const voiceStart = inN + Math.round(Q.gapInSeconds * rate);
  const voiceN = Math.round(span * rate);
  const total = voiceStart + voiceN + Math.round(Q.gapOutSeconds * rate) + outN;

  const voice = new Float64Array(total);
  let cursor = 0;
  for (let s = 0; s < line.syllables; s++) {
    const body = syllable(next, line, vowels[s], lengths[s], cursor / span, span, rate);
    const start = voiceStart + Math.round(cursor * rate);
    for (let i = 0; i < body.length && start + i < total; i++) voice[start + i] += body[i];
    cursor += lengths[s] + (gaps[s] || 0);
  }
  let peak = 0;
  for (let i = 0; i < total; i++) peak = Math.max(peak, Math.abs(voice[i]));
  for (let i = 0; i < total; i++) voice[i] /= peak || 1;

  // Key-up: full level on the first sample, then down, so the edge is the click. Key-down: a tail that
  // fades but is cut at its end, so the release is a click too.
  const keyUp = bandNoise(next, inN, Q.centre, Q.q, rate);
  for (let i = 0; i < inN; i++) voice[i] += keyUp[i] * Q.level * (1 - i / inN);
  const keyDown = bandNoise(next, outN, Q.centre, Q.q, rate);
  for (let i = 0; i < outN; i++) voice[total - outN + i] += keyDown[i] * Q.level * (1 - 0.8 * (i / outN));

  const driven = new Float64Array(total);
  for (let i = 0; i < total; i++) driven[i] = Math.tanh(R.drive * voice[i]);
  const banded = filter(filter(driven, biquad('highpass', R.band.low, Math.SQRT1_2, rate)), biquad('lowpass', R.band.high, Math.SQRT1_2, rate));
  const out = new Float32Array(total);
  for (let i = 0; i < total; i++) out[i] = banded[i] * R.gain;
  return out;
}
