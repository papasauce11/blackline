/**
 * BLACKLINE - tests/occlusion.js
 *
 * AUTO suite (I5): what a sound is heard through, and where it is heard from.
 *
 *   - **A wall muffles.** The same sound at the same distance from the same ear,
 *     once across a wall and once down a clear line, rendered offline through
 *     the `_destination` the live path uses. The one across the wall carries at
 *     most half the other's energy above 1.5kHz.
 *   - **A clear line is today's chain.** No filter is built for it.
 *   - **The Warden's reload sounds where he stands**, not in the listener's hands;
 *     and a human Warden's own reload still does.
 *   - **A human Warden's torch key clicks at the torch**, on the map that has one
 *     and nowhere else.
 *   - **The alarm is where the camera is.** Already true; held.
 *
 * Nothing here has been run in a browser yet. The numbers that need one are
 * derived floors and say so: the lead tightens them after the first green run,
 * as I3 did. Driven through the emitter the way `tests/audio.js` raises its
 * events and through the Input's own key; nothing writes an intent field.
 *
 * Registered from tests/index.js. Nothing here imports main.js (Section 3.1).
 */

import { CONFIG, DEFAULT_BINDINGS } from '../config.js';

const A = CONFIG.audio;
const RATE = 44100;

/** The recipe both renders play: noise through a 2.6kHz highpass, so its energy is all above the band read. */
const SOUND = 'lightBreak';
/** Seconds rendered: the recipe is 0.18s long. */
const SECONDS = 0.3;
/** The band the muffling is read in, Hz: a little over twice the lowpass's cutoff, so a 2-pole filter is well down. */
const BAND = 1500;
/**
 * The occluded render may carry at most this share of the control's energy in
 * the band. A derived floor, not a measurement: a 700Hz 2-pole lowpass is
 * about 16dB down at 1.5kHz and 23dB at 2.6kHz, and the gain halves the
 * amplitude, so about 0.03 of the energy is expected and half was the first floor.
 * **Measured 2026-11-29, first green run:** 1.39e-4 on the plant (8.66e-6 of
 * 6.24e-2) and 1.31e-4 on the yard (3.77e-7 of 2.87e-3), the renders being
 * seeded and so the same every run. The ceiling is 0.002, about fifteen times
 * the reading: it still passes a filter retuned within reason and reds one whose
 * cutoff drifts up past the recipe's own 2.6kHz, which half would not have.
 */
const MAX_SHARE = 0.002;
/** The control must carry at least this much in the band, or "at most half of nothing" is a pass for a silent render. Derived: a 0.3-gain burst at 3m is some 0.05 in amplitude over 8000 samples. */
const MIN_CONTROL_ENERGY = 1e-4;

/** The ear's height above a room's floor when a pair is derived, metres. */
const EAR_HEIGHT = 1.5;
/** A pair is at least this far apart (a source beside the ear is not across a wall) and at most this (past the panner's reach it is silence). */
const PAIR_MIN = 3;
const PAIR_MAX = 40;
/** The size of the box a point must be clear in to be somewhere a body or a camera could be. */
const POINT_HALF = { x: 0.2, y: 0.2, z: 0.2 };
/** Bearings tried for the control, spread round the full circle. */
const BEARINGS = 64;
/** A wall, for the fallback pair: thin, and tall enough to stand behind. */
const WALL_THIN = 1.5;
const WALL_TALL = 2.5;
const WALL_LONG = 3;

const TORCH_KEY = DEFAULT_BINDINGS.torch[0];

/** Energy above `hz`: the samples through a 4th-order Butterworth highpass, squared and summed. */
function energyAbove(samples, hz) {
  const w = (2 * Math.PI * hz) / RATE;
  const cos = Math.cos(w);
  const alpha = Math.sin(w) / (2 * Math.SQRT1_2);
  const a0 = 1 + alpha;
  const b0 = (1 + cos) / 2 / a0;
  const b1 = -(1 + cos) / a0;
  const a1 = (-2 * cos) / a0;
  const a2 = (1 - alpha) / a0;
  let data = samples;
  for (let pass = 0; pass < 2; pass++) {
    const out = new Float64Array(data.length);
    for (let i = 0; i < data.length; i++) {
      const x1 = i > 0 ? data[i - 1] : 0;
      const x2 = i > 1 ? data[i - 2] : 0;
      const y1 = i > 0 ? out[i - 1] : 0;
      const y2 = i > 1 ? out[i - 2] : 0;
      out[i] = b0 * data[i] + b1 * x1 + b0 * x2 - a1 * y1 - a2 * y2;
    }
    data = out;
  }
  let energy = 0;
  for (let i = 0; i < data.length; i++) energy += data[i] * data[i];
  return energy;
}

const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
const fmt = (p) => `(${p.x.toFixed(1)}, ${p.y.toFixed(1)}, ${p.z.toFixed(1)})`;

/**
 * Run `body` with `audio._destination` recording what it was asked for and
 * what it built; given back whether it returns or throws. The system's own
 * method is on the prototype, so deleting the shadow is the restore.
 */
async function recording(audio, body) {
  const calls = [];
  const real = audio._destination;
  audio._destination = function destination(bus, position) {
    const node = real.call(this, bus, position);
    calls.push({ bus, at: position ? { x: position.x, y: position.y, z: position.z } : null, node });
    return node;
  };
  try {
    await body();
  } finally {
    delete audio._destination;
  }
  return calls;
}

/**
 * A blocked pair and a clear one at the same distance from the same ear, from
 * the map's own data. Every pair is chosen by the world's `lineOfSight` to the
 * source lifted the way the live path lifts it, so the pick and the voice are
 * asked the same question.
 *
 * Candidates, nearest first: the centres of two rooms on the same floor
 * (`map.rooms`, the yard's three bays and the plant's halls and offices), then,
 * if no room pair is both blocked and has a clear twin, either side of a
 * standing wall (a thin, tall, sight-blocking box), which is how a yard of
 * containers is walled where its rooms are open to the sky.
 */
function findPair(h) {
  const world = h.map.collision;
  const lift = A.occlusion.sourceLift;
  const sees = (ear, at) => world.lineOfSight(ear, { x: at.x, y: at.y + lift, z: at.z });
  const free = (at) => world.isClear(at, POINT_HALF);

  const candidates = [];
  const rooms = h.map.rooms || [];
  for (const from of rooms) {
    for (const to of rooms) {
      if (from === to || Math.abs(from.floorY - to.floorY) > 0.5) continue;
      const y = from.floorY + EAR_HEIGHT;
      candidates.push({
        via: `rooms ${from.id} -> ${to.id}`,
        ear: { x: (from.min.x + from.max.x) / 2, y, z: (from.min.z + from.max.z) / 2 },
        source: { x: (to.min.x + to.max.x) / 2, y, z: (to.min.z + to.max.z) / 2 },
      });
    }
  }
  const walls = [];
  for (const box of world.boxes) {
    if (!box.blocksSight || box.max.y - box.min.y < WALL_TALL) continue;
    const sx = box.max.x - box.min.x;
    const sz = box.max.z - box.min.z;
    const y = box.min.y + EAR_HEIGHT;
    const cx = (box.min.x + box.max.x) / 2;
    const cz = (box.min.z + box.max.z) / 2;
    if (sx < WALL_THIN && sz >= WALL_LONG) {
      const off = sx / 2 + PAIR_MIN / 2;
      walls.push({ via: 'a wall', ear: { x: cx - off, y, z: cz }, source: { x: cx + off, y, z: cz } });
    } else if (sz < WALL_THIN && sx >= WALL_LONG) {
      const off = sz / 2 + PAIR_MIN / 2;
      walls.push({ via: 'a wall', ear: { x: cx, y, z: cz - off }, source: { x: cx, y, z: cz + off } });
    }
  }
  const byDistance = (a, b) => distance(a.ear, a.source) - distance(b.ear, b.source);
  const all = candidates.sort(byDistance).concat(walls.sort(byDistance));

  for (const c of all) {
    const d = distance(c.ear, c.source);
    if (d < PAIR_MIN || d > PAIR_MAX || !free(c.ear) || !free(c.source) || sees(c.ear, c.source)) continue;
    // The control, as near the blocked source's bearing as a clear line allows,
    // so the head-related filter has the least to say about the difference.
    const bearing = Math.atan2(c.source.z - c.ear.z, c.source.x - c.ear.x);
    for (let k = 0; k < BEARINGS; k++) {
      const turn = Math.ceil(k / 2) * ((2 * Math.PI) / BEARINGS) * (k % 2 ? 1 : -1);
      const control = { x: c.ear.x + d * Math.cos(bearing + turn), y: c.ear.y, z: c.ear.z + d * Math.sin(bearing + turn) };
      if (free(control) && sees(c.ear, control)) {
        return { via: c.via, ear: c.ear, blocked: c.source, clear: control, d };
      }
    }
  }
  return null;
}

export function register(debugTools) {
  debugTools.registerAutoTest({
    id: 'a-sound-from-the-next-room-is-muffled-and-the-warden-reloads-where-he-stands',
    spec: 'Section 14 / I5',
    name: 'A sound across a wall carries at most half the high-band energy of the same sound at the same distance down a clear line, and the clear one is the chain it always was; the Warden\'s reload sounds at the Warden, a human Warden\'s own does not, his torch key clicks once at the torch, and the alarm sounds at the camera',
    run: async (h) => {
      const audio = h.audio;
      if (!audio.unlock()) return { pass: false, detail: 'no AudioContext available' };
      const problems = [];
      const readings = [];

      try {
        // ------------------------------------------------------------------
        // (a) and (b): a wall, measured in the samples.
        // ------------------------------------------------------------------
        const pair = findPair(h);
        if (!pair) {
          return { pass: false, detail: `no pair of points on ${h.map.id} with a wall between them and a clear twin at the same distance, from its ${(h.map.rooms || []).length} rooms or its walls` };
        }
        const render = async (at) => {
          let buffer = null;
          const calls = await recording(audio, async () => {
            buffer = await audio.renderOffline(SOUND, SECONDS, undefined, { at, ear: pair.ear });
          });
          return { buffer, calls };
        };
        const walled = await render(pair.blocked);
        const open = await render(pair.clear);
        if (!walled.buffer || !open.buffer) return { pass: false, detail: 'an offline render gave no buffer' };
        const heardThrough = energyAbove(walled.buffer.getChannelData(0), BAND);
        const heardClear = energyAbove(open.buffer.getChannelData(0), BAND);
        const share = heardThrough / heardClear;

        if (!(heardClear > MIN_CONTROL_ENERGY)) {
          problems.push(`the clear render carries ${heardClear.toExponential(2)} above ${BAND}Hz, under ${MIN_CONTROL_ENERGY}: the control is silent and the comparison means nothing`);
        } else if (!(share <= MAX_SHARE)) {
          problems.push(`across the wall the sound carries ${share.toExponential(2)} of the clear one's energy above ${BAND}Hz, over the ${MAX_SHARE} ceiling`);
        }
        readings.push(`${pair.via}: ear ${fmt(pair.ear)}, wall to ${fmt(pair.blocked)}, clear to ${fmt(pair.clear)}, both ${pair.d.toFixed(1)}m; above ${BAND}Hz ${heardThrough.toExponential(2)} through the wall, ${heardClear.toExponential(2)} clear (share ${share.toExponential(2)}, ceiling ${MAX_SHARE})`);

        const walledPanner = walled.calls.find((c) => c.at);
        const openPanner = open.calls.find((c) => c.at);
        if (!walledPanner || !openPanner) {
          problems.push('a render never asked for a panner');
        } else {
          const mine = walledPanner.node.occlusion;
          if (!mine) problems.push('the walled voice has no filter in its chain');
          else if (mine.filter.type !== 'lowpass' || Math.abs(mine.filter.frequency.value - A.occlusion.cutoff) > 1) {
            problems.push(`the walled voice's filter is a ${mine.filter.type} at ${mine.filter.frequency.value}Hz, not the ${A.occlusion.cutoff}Hz lowpass config names`);
          }
          if (openPanner.node.occlusion) problems.push('the clear voice has a filter in its chain: it is not the chain it always was');
        }

        // ------------------------------------------------------------------
        // (c): the Warden's reload, and the human Warden's own.
        // ------------------------------------------------------------------
        h.initMatch({ mode: 'competitive', role: 'shade', ai: false, objective: false });
        audio.reset();
        const apart = distance(h.shade.position, h.warden.position);
        if (apart <= 1) problems.push(`the bodies start ${apart.toFixed(2)}m apart: the reload below cannot tell the Warden's place from the listener's`);
        const reloaded = await recording(audio, async () => { h.emitter.emit('combat:reload', { actor: 'warden' }); });
        const placed = reloaded.filter((c) => c.at);
        if (placed.length !== 1) {
          problems.push(`the Warden's reload built ${placed.length} placed voices, not one`);
        } else {
          const off = distance(placed[0].at, h.warden.position);
          const away = distance(placed[0].at, h.shade.position);
          if (off > 0.01) problems.push(`the Warden's reload sounds ${off.toFixed(2)}m from the Warden`);
          if (apart > 1 && away <= 1) problems.push(`the Warden's reload sounds ${away.toFixed(2)}m from the listener, which is where it was before`);
          readings.push(`reload at the Warden ${off.toFixed(2)}m off, ${away.toFixed(1)}m from the Shade`);
        }
        audio.reset();

        h.initMatch({ mode: 'freeroam', role: 'warden', ai: false, objective: false });
        audio.reset();
        const inHand = await recording(audio, async () => { h.emitter.emit('combat:reload', { actor: 'warden' }); });
        if (inHand.some((c) => c.at) || !inHand.some((c) => c.bus === 'ui')) {
          problems.push('a human Warden\'s own reload is not the unplaced click it was');
        }
        audio.reset();

        // ------------------------------------------------------------------
        // (d): the torch key, as the player presses it.
        // ------------------------------------------------------------------
        h.input.clearAll();
        const torch = h.detection.torch;
        // Where the torch is when the key goes down: the Warden's step emits the toggle before it moves him, so the click
        // sounds at this point, and a beam read after the step is off by whatever that step moved him (the yard, 11-29).
        const beam = { x: 0, y: 0, z: 0, dx: 0, dy: 0, dz: 0 };
        if (torch) torch.beam(beam);
        const clicked = await recording(audio, async () => {
          h.input.pressedCodes.add(TORCH_KEY);
          h.stepFrames(1);
          h.input.pressedCodes.delete(TORCH_KEY);
        });
        if (torch) {
          const at = clicked.filter((c) => c.at && distance(c.at, beam) <= 0.01);
          const nearest = clicked.filter((c) => c.at).reduce((m, c) => Math.min(m, distance(c.at, beam)), Infinity);
          if (at.length !== 1) problems.push(`${TORCH_KEY} made ${at.length} voices at the torch (${clicked.length} placed in all, nearest ${nearest.toFixed(3)}m), not one`);
          readings.push(`${TORCH_KEY} clicked ${at.length}x at the torch`);
          torch.setOn(true);
        } else {
          if (clicked.length !== 0) problems.push(`${h.map.id} has no torch and ${TORCH_KEY} still made ${clicked.length} voice(s)`);
          readings.push(`no torch here, ${TORCH_KEY} silent`);
        }
        h.input.clearAll();
        audio.reset();

        // ------------------------------------------------------------------
        // (e): the alarm, at the camera. `playing at event.at` is the whole of it.
        // ------------------------------------------------------------------
        const cam = h.gadgets && h.gadgets.alarm;
        const camera = cam ? { x: cam.x, y: cam.y, z: cam.z } : { x: pair.blocked.x, y: pair.blocked.y, z: pair.blocked.z };
        const rang = await recording(audio, async () => { h.emitter.emit('gadget:alarm', { at: camera }); });
        const wrong = rang.filter((c) => !c.at || distance(c.at, camera) > 0.01);
        if (rang.length === 0 || wrong.length) problems.push(`the alarm made ${rang.length} voices, ${wrong.length} not at the camera`);
        readings.push(`alarm ${rang.length} voices at ${cam ? 'the camera' : 'a stand-in point'}`);
      } finally {
        delete audio._destination;
        audio.reset();
        h.input.clearAll();
        h.initMatch({ mode: 'competitive', role: CONFIG.match.humanRole, ai: true, objective: true });
      }

      return {
        pass: problems.length === 0,
        detail: `${problems.length ? `${problems.join('; ')} [` : ''}${readings.join('; ')}${problems.length ? ']' : ''}`,
      };
    },
  });
}
