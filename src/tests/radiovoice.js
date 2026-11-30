/**
 * BLACKLINE - tests/radiovoice.js
 *
 * AUTO suite (N1; Block N): the radio voice's five lines are alive, sit
 * inside the channel's band, are keyed up and down by a squelch, are the same
 * samples for the same (line, take), are not the same samples take to take,
 * and are five different voices.
 *
 * **What it holds, and what it does not.** Nobody has heard these lines; that
 * is Josh's, on a sample the lead sends (D84). This reads only what a
 * listener would count: that the line is not silent or clipped, that it
 * begins and ends on a burst with a quiet before the words, that the band is
 * the radio's, that the words are as many syllables as the recipe says, and
 * that two lines (or two takes) are not each other. It renders no frame and
 * needs no audio device: the synthesis is plain JS, so it costs a fraction of
 * a second. Thresholds are in `CONFIG.radio.check`, derived and not yet
 * measured; the detail line prints the readings they are fitted from.
 *
 *   a. **Alive and bounded.** Peak over the floor, nothing past full scale,
 *      no NaN, on every take.
 *   b. **Squelch at both ends.** The first `inSeconds` and the last
 *      `outSeconds` carry energy, and the gap before the first syllable is
 *      under a share of the key-up's RMS.
 *   c. **In the band.** Energy under `band.low / 2` and over `band.high * 1.5`
 *      is a small share of the whole, by DFT over the key-up and the loudest voiced window.
 *   d. **Deterministic.** The same (line, take) twice is identical.
 *   e. **No take repeats, and it is still the line.** Takes 0, 1 and 2 are
 *      pairwise under `sameTakeCeiling` on the RMS envelope's cosine, and
 *      their lengths agree within `lengthShare`.
 *   f. **Five voices.** The syllables counted off the envelope equal the
 *      recipe's, and for every pair of lines the distance between their
 *      take-0 features (count, length, measured pitch, envelope shape) is over
 *      `minLineDistance`.
 *
 * To see it red: make the rng ignore `take` (seed from `seed ^ line.salt`
 * alone, radiovoice.js) and (e) fails with every line's takes identical;
 * give every line `contact`'s recipe in CONFIG.radio.lines and (f) fails with
 * a distance of 0.
 *
 * Registered from tests/index.js. Nothing here imports main.js (Section 3.1).
 */

import { CONFIG } from '../config.js';
import { synthesiseLine, RADIO_LINES } from '../systems/radiovoice.js';

const R = CONFIG.radio;
const K = R.check;
const TAU = Math.PI * 2;
const RATE = 44100;
const TAKES = [0, 1, 2];
/** Window of the DFT and the pitch reading, samples. */
const DFT_SIZE = 1024;
const PITCH_WINDOW = 1200;
const PITCH_FRAMES = 12;

const rms = (data, from, to) => {
  let sum = 0;
  for (let i = from; i < to; i++) sum += data[i] * data[i];
  return Math.sqrt(sum / Math.max(1, to - from));
};

/** RMS in `frameSeconds` frames. */
function envelope(data) {
  const frame = Math.round(K.frameSeconds * RATE);
  const out = [];
  for (let at = 0; at + frame <= data.length; at += frame) out.push(rms(data, at, at + frame));
  return out;
}

/** Cosine of two envelopes over their common length: 1 for the same shape. */
function cosine(a, b) {
  const n = Math.min(a.length, b.length);
  let dot = 0;
  let aa = 0;
  let bb = 0;
  for (let i = 0; i < n; i++) { dot += a[i] * b[i]; aa += a[i] * a[i]; bb += b[i] * b[i]; }
  return dot / (Math.sqrt(aa * bb) || 1);
}

/** The DFT's window and one turn of sine, built once: a bin's phase is `k * i` modulo the size. */
const HANN = Float64Array.from({ length: DFT_SIZE }, (_, i) => 0.5 - 0.5 * Math.cos((TAU * i) / DFT_SIZE));
const TURN = Float64Array.from({ length: DFT_SIZE }, (_, i) => Math.sin((TAU * i) / DFT_SIZE));

/** Share of a window's energy under `band.low / 2` and over `band.high * 1.5`, naive DFT with a Hann window. */
function outOfBand(data, from) {
  const windowed = new Float64Array(DFT_SIZE);
  for (let i = 0; i < DFT_SIZE; i++) windowed[i] = data[from + i] * HANN[i];
  let total = 0;
  let out = 0;
  for (let k = 1; k < DFT_SIZE / 2; k++) {
    let re = 0;
    let im = 0;
    for (let i = 0; i < DFT_SIZE; i++) {
      const at = (k * i) % DFT_SIZE;
      re += windowed[i] * TURN[(at + DFT_SIZE / 4) % DFT_SIZE];
      im -= windowed[i] * TURN[at];
    }
    const power = re * re + im * im;
    const hz = (k * RATE) / DFT_SIZE;
    total += power;
    if (hz < R.band.low / 2 || hz > R.band.high * 1.5) out += power;
  }
  return out / (total || 1);
}

/** Syllables as rises through 35% of the voiced peak after a fall under 15%, in the span between the squelches. */
function syllables(env) {
  const from = Math.round((R.squelch.inSeconds + R.squelch.gapInSeconds / 2) / K.frameSeconds);
  const to = env.length - Math.round((R.squelch.outSeconds + R.squelch.gapOutSeconds / 2) / K.frameSeconds);
  const body = env.slice(from, to);
  const top = Math.max(...body);
  let armed = true;
  let count = 0;
  for (const e of body) {
    if (armed && e > 0.35 * top) { count++; armed = false; } else if (e < 0.15 * top) armed = true;
  }
  return { count, from, to, top };
}

/** Pitch in Hz: the shortest lag within 90% of the best normalised autocorrelation, median over the loudest frames. */
function pitchOf(data, env, from, to, top) {
  const lo = Math.floor(RATE / 400);
  const hi = Math.floor(RATE / 70);
  const frame = Math.round(K.frameSeconds * RATE);
  const loud = [];
  for (let f = from; f < to; f++) if (env[f] > 0.5 * top) loud.push(f);
  const step = Math.max(1, Math.floor(loud.length / PITCH_FRAMES));
  const found = [];
  for (let l = 0; l < loud.length; l += step) {
    const start = Math.min(loud[l] * frame, data.length - PITCH_WINDOW - hi);
    const score = new Float64Array(hi + 1);
    let best = 0;
    for (let lag = lo; lag <= hi; lag++) {
      let dot = 0;
      let a = 0;
      let b = 0;
      for (let i = 0; i < PITCH_WINDOW; i++) {
        const x = data[start + i];
        const y = data[start + i + lag];
        dot += x * y; a += x * x; b += y * y;
      }
      score[lag] = dot / (Math.sqrt(a * b) || 1);
      best = Math.max(best, score[lag]);
    }
    let lag = lo;
    while (lag < hi && score[lag] < 0.9 * best) lag++;
    found.push(RATE / lag);
  }
  found.sort((a, b) => a - b);
  return found.length ? found[Math.floor(found.length / 2)] : 0;
}

/** What a listener would tell lines apart by. */
function features(data) {
  const env = envelope(data);
  const s = syllables(env);
  const body = env.slice(s.from, s.to);
  const shape = [];
  for (let b = 0; b < 32; b++) shape.push(body[Math.min(body.length - 1, Math.floor((b / 32) * body.length))] / s.top);
  return { count: s.count, seconds: data.length / RATE, pitch: pitchOf(data, env, s.from, s.to, s.top), shape };
}

/** One number for how far apart two lines are; each term is scaled so 1 is a difference a listener hears. */
function distance(a, b) {
  let shapeSq = 0;
  for (let i = 0; i < a.shape.length; i++) shapeSq += (a.shape[i] - b.shape[i]) ** 2;
  const terms = [
    (a.count - b.count) / 2,
    (a.seconds - b.seconds) / 0.25,
    Math.log2(a.pitch / b.pitch) / 0.25,
    Math.sqrt(shapeSq / a.shape.length) / 0.25,
  ];
  return Math.sqrt(terms.reduce((sum, t) => sum + t * t, 0));
}

export function register(debugTools) {
  debugTools.registerAutoTest({
    id: 'every-radio-line-is-its-own-voice-and-no-take-repeats',
    spec: 'N1; Block N; D84',
    name: 'Every radio line is alive, bounded, squelched at both ends, in the radio band, the same samples for the same take, a different reading each take, and a different voice from every other line',
    run: async () => {
      const problems = [];
      const notes = [];
      const lines = {};
      for (const id of RADIO_LINES) {
        const takes = TAKES.map((t) => synthesiseLine(id, RATE, t));
        lines[id] = takes;
        if (takes.some((t) => !t || !t.length)) { problems.push(`${id}: synthesised nothing`); continue; }

        // a. alive and bounded
        takes.forEach((data, t) => {
          let peak = 0;
          let bad = 0;
          for (const v of data) { if (!Number.isFinite(v)) bad++; else peak = Math.max(peak, Math.abs(v)); }
          if (bad) problems.push(`${id} take ${t}: ${bad} samples are not finite`);
          if (!(peak > K.minPeak)) problems.push(`${id} take ${t}: peak ${peak.toFixed(3)}, want over ${K.minPeak}`);
          if (peak > 1) problems.push(`${id} take ${t}: peak ${peak.toFixed(3)} is past full scale`);
        });

        // b. squelch at both ends, a gap before the words
        takes.forEach((data, t) => {
          const inN = Math.round(R.squelch.inSeconds * RATE);
          const outN = Math.round(R.squelch.outSeconds * RATE);
          const up = rms(data, 0, inN);
          const down = rms(data, data.length - outN, data.length);
          // The gap window sits inside the quiet, a millisecond clear of each edge (the filters' ring).
          const gap = rms(data, inN + Math.round(0.01 * RATE), inN + Math.round((R.squelch.gapInSeconds - 0.01) * RATE));
          if (!(up > K.squelchRms)) problems.push(`${id} take ${t}: key-up RMS ${up.toFixed(4)}, want over ${K.squelchRms}`);
          if (!(down > K.squelchRms)) problems.push(`${id} take ${t}: key-down RMS ${down.toFixed(4)}, want over ${K.squelchRms}`);
          if (!(gap < K.gapShare * up)) problems.push(`${id} take ${t}: the gap is ${gap.toFixed(4)} against a key-up of ${up.toFixed(4)}, want under ${K.gapShare}x`);
        });

        // c. in the radio band: the key-up, and the loudest voiced window (a window in a gap reads the filters' tails, not the channel)
        const data0 = takes[0];
        const env0 = envelope(data0);
        const loudest = env0.indexOf(Math.max(...env0)) * Math.round(K.frameSeconds * RATE);
        const spots = [0, Math.min(loudest, data0.length - DFT_SIZE)];
        const shares = spots.map((at) => outOfBand(data0, at));
        shares.forEach((share, w) => {
          if (!(share < K.outOfBandShare)) problems.push(`${id}: ${(share * 100).toFixed(1)}% of window ${w}'s energy is outside ${R.band.low / 2}-${R.band.high * 1.5} Hz, want under ${K.outOfBandShare * 100}%`);
        });

        // d. deterministic
        const again = synthesiseLine(id, RATE, 0);
        let differs = 0;
        for (let i = 0; i < data0.length; i++) if (data0[i] !== again[i]) differs++;
        if (again.length !== data0.length || differs) problems.push(`${id}: the same take twice differs at ${differs} samples`);

        // e. no take repeats, still the line
        const envs = takes.map(envelope);
        let worst = 0;
        for (let a = 0; a < takes.length; a++) {
          for (let b = a + 1; b < takes.length; b++) {
            const c = cosine(envs[a], envs[b]);
            worst = Math.max(worst, c);
            if (!(c < K.sameTakeCeiling)) problems.push(`${id}: takes ${a} and ${b} have envelope cosine ${c.toFixed(4)}, want under ${K.sameTakeCeiling}`);
            const gapLen = Math.abs(takes[a].length - takes[b].length) / Math.max(takes[a].length, takes[b].length);
            if (!(gapLen < K.lengthShare)) problems.push(`${id}: takes ${a} and ${b} differ in length by ${(gapLen * 100).toFixed(0)}%, want under ${K.lengthShare * 100}%`);
          }
        }
        notes.push(`${id} ${(data0.length / RATE).toFixed(2)}s, worst take cosine ${worst.toFixed(3)}`);
      }

      // f. five voices
      const feats = {};
      for (const id of RADIO_LINES) {
        if (!lines[id] || !lines[id][0]) continue;
        feats[id] = features(lines[id][0]);
        if (feats[id].count !== R.lines[id].syllables) problems.push(`${id}: ${feats[id].count} syllables heard in the envelope, the recipe says ${R.lines[id].syllables}`);
      }
      let closest = null;
      const ids = Object.keys(feats);
      for (let a = 0; a < ids.length; a++) {
        for (let b = a + 1; b < ids.length; b++) {
          const d = distance(feats[ids[a]], feats[ids[b]]);
          if (!closest || d < closest.d) closest = { a: ids[a], b: ids[b], d };
          if (!(d > K.minLineDistance)) problems.push(`${ids[a]} and ${ids[b]} are ${d.toFixed(2)} apart, want over ${K.minLineDistance}`);
        }
      }
      if (closest) notes.push(`closest pair ${closest.a}/${closest.b} ${closest.d.toFixed(2)}`);
      notes.push(ids.map((id) => `${id} ${feats[id].count}syl ${feats[id].pitch.toFixed(0)}Hz`).join(', '));

      return {
        pass: problems.length === 0,
        detail: problems.length === 0 ? notes.join('; ') : `${problems.join('; ')} [${notes.join('; ')}]`,
      };
    },
  });
}
