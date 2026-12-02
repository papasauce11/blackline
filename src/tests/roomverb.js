/**
 * BLACKLINE - tests/roomverb.js
 *
 * AUTO suite (I3): a room holds its sound for as long as its volume lets it,
 * and the open air only slaps it back off the ring.
 *
 * **What is measured and what is not.** The tail is not read off the formula:
 * an impulse is rendered through a real `RoomVerb` on an `OfflineAudioContext`
 * (the precedent is `renderBedOffline`) and the tail is the time from the
 * render's peak to its last sample above -60 dB of it. The render is of the
 * wet alone for the indoor clauses (the send is not wired to the master, so
 * the peak is the line's first return and not the dry impulse), and of dry
 * plus wet for the outdoor clause, where the dry impulse is what the slap is
 * a second peak after. What nothing here says is that it sounds like a room -
 * that is Josh's, on the live site (D84).
 *
 *   a. **The curve.** `tailForVolume` is non-decreasing over a ladder of
 *      volumes, is exactly `shortTail` at `smallVolume` and `longTail` at
 *      `largeVolume`, is clamped either side, and outdoors (Infinity) is the
 *      open air's none, not the long tail.
 *   b. **Measured.** The map's smallest and its largest declared room each
 *      render a tail no longer than `ceilingFor` (I10: the feedback is sized to
 *      the loop's period, so no slack sits above; I11: the edge is the last tap
 *      the line's own loss lets survive, derived from the delay in samples, so
 *      a line with no loss is *expected* to run to the curve and not tolerated
 *      past it - a flat allowance above would have to be wider than the whole
 *      tap that a whole-sample delay gains, and would then pass a mis-sized
 *      feedback; and no declared room is asked to avoid a whole-sample delay,
 *      which would make a room's dimensions answerable to the renderer's grid)
 *      and within one delay
 *      line and `slackSeconds` below it (the last tap above -60 dB is a
 *      whole number of taps) less `shortfallFor`: the loss the line's own
 *      fractional-sample read takes on every pass, derived from `lossPerPass`
 *      over the passes in the tail. That allowance must be narrower than the
 *      flat `shortfallCeiling` of the tail it replaced, and is printed beside
 *      it. The largest is at least the smaller (and, where
 *      the map's rooms are far enough apart in volume, a floor over it). The
 *      yard's bays are within 3% of one another, so the floor that is held on
 *      every map is the one between the config's own two pins: a render at
 *      `smallVolume` and one at `largeVolume`, `minTailRatio` apart at least.
 *      And the case no declared room gives: a room at hall size whose delay is
 *      a whole 3722 samples, which takes no interpolation loss, must ring to
 *      its ceiling to the sample (the loss-free line is the one the edge says
 *      runs longest) and no further; it read 1.833s against 1.784s before the
 *      feedback was sized to the period.
 *   c. **Outdoors.** One discrete slap: a second peak within one render block
 *      of `outdoorSlapSeconds` after the dry impulse, and after twice that
 *      time nothing within `quietDb` of the slap. Dry with one slap, no tail.
 *   d. **Through the real graph.** With the game running, the Shade stood in
 *      the map's largest room and then outdoors, `audio.step` (the frame's
 *      own call) eases the live graph - send, delay, feedback and tap - to
 *      the room's values and then to the open air's, each read off the nodes
 *      after the context's own clock has run `easeSeconds` and half again,
 *      not off what the verb says it intends. A verb `audio.js` never updates
 *      stays at where it started and is red here.
 *   f. **The period, not the delay (I10).** On every rung of the ladder the
 *      feedback `valuesFor` sets is `10 ** (-3 * period / tail)` with the
 *      period `delay + renderQuantum / sampleRate`, written out here from the
 *      config's numbers: a DelayNode's read is quantised to the render block,
 *      so the Hall's 3721.7-sample line returns taps 3850 apart and a feedback
 *      sized to the bare delay rings every room up to 9.7% long. The delay
 *      field itself is the bare `delayTime`, and a finite volume asked with no
 *      sample rate is a thrown error and not a quiet 44100.
 *   e. **The map has rooms to tell apart.** At least two declared rooms of
 *      different volume, read from the map's own list, so the clauses above
 *      cannot pass on a map with nothing to size.
 *
 * **The break to make** (it must go red): in `systems/roomverb.js`, drop the
 * quantum back out of the period, so `valuesFor` returns
 * `feedback: 10 ** (-3 * delay / tail)`: clause f goes red on the feedback of
 * every rung, and clause b on the 500 and 800 m3 rooms and on the whole-sample
 * hall, whose tails then ring past their ceilings. Or in `config.js`, set `lossPerPass`
 * to 0: the derived shortfall is nothing, and the Hall's 1.659s is under the
 * 1.670s edge. (Set to 0.1 instead and the allowance is wider than the flat
 * share it replaced.) Or in `systems/roomverb.js`, make
 * `tailForVolume` return `CONFIG.acoustics.shortTail` for every volume.
 * Clause a goes red at `largeVolume` (and at Infinity, which is no longer the
 * open air's none) and clause b on the ratio between the two pins, each with
 * its numbers in the message.
 *
 * Registered from tests/index.js. Nothing here imports main.js (Section 3.1).
 */

import { CONFIG } from '../config.js';
import { tailForVolume, shortfallFor, ceilingFor, valuesFor, RoomVerb } from '../systems/roomverb.js';

const C = CONFIG.acoustics;
const K = C.check;
const RATE = 44100;
const FLOOR_DB = -60;
/**
 * How far past a tap's centre a tail is read, in samples, and so the resolution of the ceiling. The last sample
 * above -60 dB is on the skirt of the last tap's lowpassed pulse, not on its centre, and the peak it is measured
 * from is the first tap's top: measured 2026-12-02 on both maps, a tail reads 0.5 to 1.9 samples past
 * the derived ceiling (Bay C the most, 1.89). Four is that with margin, 0.09 ms against a 87 ms tap, so it cannot
 * hide a tap. It lives here and not in `config.js`'s `check` because that file was another builder's this run.
 */
const SKIRT_SAMPLES = 4;

/** The delay line's length in samples at `volume`, and the fractional part of it, for a failure line to say which kind of room it is. */
function samplesAt(volume) {
  const samples = valuesFor(volume, RATE).delay * RATE;
  const frac = samples - Math.floor(samples);
  return `${samples.toFixed(2)} samples (fraction ${frac < 5e-3 || frac > 0.995 ? 'whole' : frac.toFixed(2)})`;
}

const volumeOf = (room) => (room.max.x - room.min.x) * (room.max.z - room.min.z) * (room.ceilingY - room.floorY);

/** Is the point in a declared room? Written out here and not borrowed, so the check is not the code it checks. */
function inRoom(room, at) {
  return at.x >= room.min.x && at.x <= room.max.x && at.z >= room.min.z && at.z <= room.max.z
    && at.y >= room.floorY - 0.5 && at.y <= room.ceilingY;
}

/** What the graph should read for a volume, written out from the config's numbers and not taken from `valuesFor`. */
function expected(volume, rate) {
  if (volume === Infinity) return { send: C.outdoorWet, delay: C.outdoorSlapSeconds, feedback: 0, tap: C.outdoorSlapGain };
  const t = volume > C.smallVolume ? Math.min(1, Math.log(volume / C.smallVolume) / Math.log(C.largeVolume / C.smallVolume)) : 0;
  const tail = C.shortTail + (C.longTail - C.shortTail) * t;
  const delay = C.shortDelay + (C.longDelay - C.shortDelay) * t;
  const period = delay + C.renderQuantum / rate;
  return { send: C.wet, delay, period, feedback: 10 ** (-3 * period / tail), tap: 1 };
}

/**
 * An impulse through a verb built for `volume`, on an offline context and the
 * same graph shape as the game's: a master, and an sfx bus into it when `dry`.
 */
async function render(volume, seconds, dry) {
  const offline = new OfflineAudioContext(1, Math.ceil(RATE * seconds), RATE);
  const master = offline.createGain();
  master.connect(offline.destination);
  const sfx = offline.createGain();
  if (dry) sfx.connect(master);
  const audio = { context: offline, master, buses: { sfx } };
  const verb = new RoomVerb({ audio, rooms: [] });
  verb.start(volume);
  const impulse = offline.createBuffer(1, 64, RATE);
  impulse.getChannelData(0)[0] = 1;
  const source = offline.createBufferSource();
  source.buffer = impulse;
  source.connect(sfx);
  source.start();
  const rendered = await offline.startRendering();
  return { data: rendered.getChannelData(0), delay: verb.target.delay };
}

/** Seconds from the render's peak to its last sample above -60 dB of the peak, and the peak. */
function measureTail(data) {
  let peakAt = 0;
  for (let i = 0; i < data.length; i++) if (Math.abs(data[i]) > Math.abs(data[peakAt])) peakAt = i;
  const peak = Math.abs(data[peakAt]);
  const floor = peak * 10 ** (FLOOR_DB / 20);
  let last = peakAt;
  for (let i = peakAt; i < data.length; i++) if (Math.abs(data[i]) >= floor) last = i;
  return { seconds: (last - peakAt) / RATE, peak };
}

export function register(debugTools) {
  debugTools.registerAutoTest({
    id: 'a-room-holds-its-sound-and-outdoors-only-slaps-it-back',
    spec: 'I3; Section 14',
    name: 'A room keeps a sound for as long as its volume allows less the shortfall its own line derives and that is tighter than the flat tenth it replaced (measured off an offline render), outdoors is dry with one slap off the ring, and the live graph eases between them as the Shade changes room',
    run: async (h) => {
      const problems = [];
      const notes = [];
      if (typeof OfflineAudioContext === 'undefined') return { pass: false, detail: 'no OfflineAudioContext in this browser' };

      // a. The curve.
      const ladder = [1, 100, 499, 500, 501, 800, 1500, 2800, 4499, 4500, 4501, 9000, 1e5, 1e9];
      let last = -Infinity;
      for (const volume of ladder) {
        const tail = tailForVolume(volume);
        if (!(tail >= last)) problems.push(`a: ${volume} m3 has a tail of ${tail.toFixed(3)}s, shorter than the ${last.toFixed(3)}s of a smaller room`);
        last = tail;
      }
      const atSmall = tailForVolume(C.smallVolume);
      const atLarge = tailForVolume(C.largeVolume);
      if (Math.abs(atSmall - C.shortTail) > 1e-9) problems.push(`a: ${C.smallVolume} m3 has a tail of ${atSmall.toFixed(4)}s, want shortTail ${C.shortTail}s`);
      if (Math.abs(atLarge - C.longTail) > 1e-9) problems.push(`a: ${C.largeVolume} m3 has a tail of ${atLarge.toFixed(4)}s, want longTail ${C.longTail}s`);
      if (tailForVolume(1) !== C.shortTail) problems.push(`a: 1 m3 has a tail of ${tailForVolume(1)}s, want it clamped at shortTail ${C.shortTail}s`);
      if (Math.abs(tailForVolume(1e9) - C.longTail) > 1e-9) problems.push(`a: 1e9 m3 has a tail of ${tailForVolume(1e9)}s, want it clamped at longTail ${C.longTail}s`);
      const open = tailForVolume(Infinity);
      if (!(open < C.shortTail)) problems.push(`a: outdoors (Infinity) has a tail of ${open}s, want the open air's none (below shortTail ${C.shortTail}s)`);

      // f. The feedback is sized to the loop's period, which is the delay plus a render block.
      {
        const fed = [];
        for (const volume of ladder) {
          const want = expected(volume, RATE);
          const got = valuesFor(volume, RATE);
          if (!(Math.abs(got.feedback - want.feedback) <= 1e-12 * want.feedback)) {
            problems.push(`f: ${volume} m3 sets a feedback of ${got.feedback.toFixed(6)}, want ${want.feedback.toFixed(6)} = 10^(-3 * (${want.delay.toFixed(5)}s + ${C.renderQuantum}/${RATE}) / ${tailForVolume(volume).toFixed(4)}s)`);
          }
          if (!(Math.abs(got.delay - want.delay) <= 1e-12)) {
            problems.push(`f: ${volume} m3 sets a delay of ${got.delay}s, want the bare delayTime ${want.delay}s`);
          }
        }
        for (const volume of [C.smallVolume, C.largeVolume]) {
          const want = expected(volume, RATE);
          fed.push(`${volume} m3 period ${(want.period * RATE).toFixed(1)} samples (${(want.delay * RATE).toFixed(1)} + quantum ${C.renderQuantum}) feedback ${want.feedback.toFixed(4)}`);
        }
        let threw = false;
        try { valuesFor(C.smallVolume); } catch (error) { threw = true; }
        if (!threw) problems.push(`f: valuesFor(${C.smallVolume}) with no sample rate returned instead of throwing: a finite room's rate is the context's, never assumed`);
        notes.push(`f: ${fed.join(', ')}`);
      }

      // b. Measured: the config's two pins, then the map's two extremes.
      const render3 = async (volume) => {
        const { data, delay } = await render(volume, tailForVolume(volume) + 1.5, false);
        return { ...measureTail(data), delay };
      };
      const pinSmall = await render3(C.smallVolume);
      const pinLarge = await render3(C.largeVolume);
      const pinRatio = pinLarge.seconds / (pinSmall.seconds || Infinity);
      if (!(pinRatio >= K.minTailRatio)) {
        problems.push(`b: a render at ${C.largeVolume} m3 holds ${pinLarge.seconds.toFixed(3)}s and at ${C.smallVolume} m3 ${pinSmall.seconds.toFixed(3)}s, ${pinRatio.toFixed(2)}x; want at least ${K.minTailRatio}x`);
      }
      notes.push(`pins ${pinSmall.seconds.toFixed(3)}s -> ${pinLarge.seconds.toFixed(3)}s (${pinRatio.toFixed(2)}x, floor ${K.minTailRatio}x)`);

      h.initMatch({ mode: 'competitive', role: CONFIG.match.humanRole, ai: false, objective: false });
      const map = h.map;
      const rooms = [...map.rooms].sort((a, b) => volumeOf(a) - volumeOf(b));

      // e. Something to tell apart.
      const smallest = rooms[0];
      const largest = rooms[rooms.length - 1];
      const different = rooms.length >= 2 && volumeOf(largest) - volumeOf(smallest) > 1e-6 * volumeOf(largest);
      if (!different) problems.push(`e: ${map.id} declares ${rooms.length} room(s) and no two of different volume, so there is nothing for a tail to be sized by`);

      if (rooms.length) {
        const measured = [];
        for (const room of different ? [smallest, largest] : [smallest]) {
          const volume = volumeOf(room);
          const m = await render3(volume);
          const want = tailForVolume(volume);
          const short = shortfallFor(volume, RATE);
          const flat = K.shortfallCeiling * want;
          const low = want - short - m.delay - K.slackSeconds;
          const high = ceilingFor(volume, RATE);
          // A few samples over the edge is where the last tap's skirt is read (SKIRT_SAMPLES), not slack: a tap is some 3,800 samples long.
          if (!(m.seconds <= high + SKIRT_SAMPLES / RATE && m.seconds >= low)) {
            problems.push(`b: ${room.name} (${volume.toFixed(0)} m3, delay ${samplesAt(volume)}) holds a sound ${m.seconds.toFixed(3)}s, tailForVolume says ${want.toFixed(3)}s (allowed ${low.toFixed(3)}s to the derived ${high.toFixed(3)}s, shortfall derived ${short.toFixed(3)}s)`);
          }
          // The derived allowance has to be tighter than the flat guess it replaced, and a line that loses nothing is not what the render shows.
          // I11 left this at `> 0` on purpose: `shortfallFor` takes its loss from a flat `lossPerPass` and never from the
          // delay's fractional sample, so this asks nothing of a room's dimensions and a whole-sample room is no exception.
          // It is also what gives the `lossPerPass = 0` break below its bite.
          if (!(short > 0 && short < flat)) {
            problems.push(`b: ${room.name} (${volume.toFixed(0)} m3, delay ${samplesAt(volume)}) derives a shortfall of ${short.toFixed(3)}s, want more than nothing and under the flat ${flat.toFixed(3)}s (${K.shortfallCeiling} of ${want.toFixed(3)}s) it replaced`);
          }
          measured.push(m);
          notes.push(`${room.name} ${volume.toFixed(0)} m3: ${m.seconds.toFixed(3)}s of ${want.toFixed(3)}s (ceiling ${high.toFixed(3)}s, shortfall derived ${short.toFixed(3)}s, flat was ${flat.toFixed(3)}s)`);
        }
        if (different) {
          // The floor between a map's own rooms is the pins' floor, or 90% of what the curve itself puts between them where they are closer than that.
          const curve = tailForVolume(volumeOf(largest)) / tailForVolume(volumeOf(smallest));
          const floor = Math.min(K.minTailRatio, 0.9 * curve);
          const ratio = measured[1].seconds / (measured[0].seconds || Infinity);
          if (!(ratio >= floor)) {
            problems.push(`b: ${largest.name} holds ${measured[1].seconds.toFixed(3)}s and ${smallest.name} ${measured[0].seconds.toFixed(3)}s, ${ratio.toFixed(2)}x; want at least ${floor.toFixed(2)}x`);
          }
        }
      }

      // b, the whole-sample case. No declared room gives a delay on a whole number of samples at hall size, so one is made: the volume whose line is exactly 3722 samples, which takes no interpolation loss and rings every tap the feedback was sized for.
      {
        const wholeSamples = 3722;
        const at = (wholeSamples / RATE - C.shortDelay) / (C.longDelay - C.shortDelay);
        const volume = C.smallVolume * (C.largeVolume / C.smallVolume) ** at;
        const m = await render3(volume);
        const want = tailForVolume(volume);
        const high = ceilingFor(volume, RATE);
        const detail = `whole-sample hall (${volume.toFixed(0)} m3, delay ${samplesAt(volume)}) holds a sound ${m.seconds.toFixed(3)}s, tailForVolume says ${want.toFixed(3)}s, derived ceiling ${high.toFixed(3)}s`;
        if (!(at > 0 && at < 1)) {
          problems.push(`b: the config puts no ${wholeSamples}-sample line between shortDelay and longDelay (position ${at.toFixed(3)}), so the whole-sample case could not be built`);
        } else if (!(m.seconds <= high + SKIRT_SAMPLES / RATE)) {
          problems.push(`b: ${detail}, ${(m.seconds - high).toFixed(3)}s over it`);
        } else if (!(m.seconds >= high - SKIRT_SAMPLES / RATE)) {
          problems.push(`b: ${detail}: a line with no loss is expected to ring to its ceiling, ${(high - m.seconds).toFixed(3)}s short of it`);
        }
        notes.push(detail);
      }

      // c. Outdoors: dry, one slap, no tail.
      {
        const slapAt = Math.round(C.outdoorSlapSeconds * RATE);
        const { data } = await render(Infinity, C.outdoorSlapSeconds * 2 + 0.6, true);
        let dryAt = 0;
        for (let i = 0; i < slapAt / 2; i++) if (Math.abs(data[i]) > Math.abs(data[dryAt])) dryAt = i;
        let slapPeakAt = Math.floor(slapAt / 2);
        for (let i = slapPeakAt; i < data.length; i++) if (Math.abs(data[i]) > Math.abs(data[slapPeakAt])) slapPeakAt = i;
        const dry = Math.abs(data[dryAt]);
        const slap = Math.abs(data[slapPeakAt]);
        const off = slapPeakAt - dryAt - slapAt;
        if (!(slap >= K.slapFloor * C.outdoorSlapGain * C.outdoorWet * dry)) {
          problems.push(`c: outdoors the second peak is ${slap.toFixed(4)} against a dry ${dry.toFixed(3)}, want at least ${(K.slapFloor * C.outdoorSlapGain * C.outdoorWet).toFixed(4)} of it: no slap`);
        } else if (Math.abs(off) > K.slapBlock) {
          problems.push(`c: outdoors the second peak is ${(slapPeakAt - dryAt)} samples after the dry one, want ${slapAt} within ${K.slapBlock} (one render block)`);
        }
        let after = 0;
        for (let i = dryAt + 2 * slapAt; i < data.length; i++) after = Math.max(after, Math.abs(data[i]));
        const quiet = slap * 10 ** (K.quietDb / 20);
        if (!(after <= quiet)) {
          problems.push(`c: outdoors there is ${after.toFixed(5)} after ${(C.outdoorSlapSeconds * 2).toFixed(2)}s, want at most ${quiet.toFixed(5)} (${K.quietDb} dB of the slap): a tail`);
        }
        notes.push(`outdoors slap ${slap.toFixed(3)} at ${((slapPeakAt - dryAt) / RATE).toFixed(4)}s (want ${C.outdoorSlapSeconds}s), after ${after.toExponential(1)}`);
      }

      // d. The live graph, through the frame's own call.
      const audio = h.audio;
      if (!audio.unlock()) {
        problems.push('d: no AudioContext available, so the live verb could not be read');
      } else if (!audio.roomverb || !audio.roomverb.nodes) {
        problems.push('d: a started audio graph has no room verb');
      } else if (!different) {
        notes.push('d: skipped for want of two rooms (see e)');
      } else {
        const verb = audio.roomverb;
        const context = audio.context;
        // The send is fed by the effects bus and by nothing else, and Chrome stops
        // pulling a node once every input it has has gone idle: with no effect
        // playing, the send's gain is not processed, its automation is not
        // computed, and `.value` reads where it was however long the clock runs.
        // The loop behind it (delay, feedback, tap) feeds itself and keeps moving.
        // That was 2026-11-30's red on the yard - send 1.000 against 0.280 with
        // feedback and tap within 1% of theirs, after `settle()` had seen the
        // context's clock run - so the clause rested on whether some earlier
        // check's sound was still on the bus. A tone at `keepAliveGain` (-80 dB)
        // on the bus for the length of the clause is the player's own case: a
        // room heard while something sounds in it. The game needs none of this:
        // with the next sound the send is processed again and eases on, and
        // whether Chrome resumes the ramp at its own time or from that moment is
        // unmeasured - at worst one ease late, on a sound that was not there.
        const hum = context.createOscillator();
        const hush = context.createGain();
        hush.gain.value = K.keepAliveGain;
        hum.connect(hush);
        hush.connect(audio.buses.sfx);
        hum.start();
        try {
          const live = () => ({
            send: verb.nodes.send.gain.value,
            delay: verb.nodes.delay.delayTime.value,
            feedback: verb.nodes.feedback.gain.value,
            tap: verb.nodes.tap.gain.value,
          });
          const stand = (spot) => {
            h.shade.position.set(spot.x, spot.y + CONFIG.shade.standHeight / 2 + 0.05, spot.z);
            audio.step(1 / 60);
          };
          /** Hold the clock open for the ease and half again, in real seconds; false if the device never ran it. */
          const settle = () => {
            const from = context.currentTime;
            const began = performance.now();
            while (context.currentTime < from + C.easeSeconds * 1.5 && performance.now() - began < K.waitSeconds * 1000) { /* the audio thread runs on */ }
            return context.currentTime >= from + C.easeSeconds * 1.5;
          };
          const worst = (a, b) => {
            // The largest share of the whole move any one of the four is still short by.
            let share = 0;
            for (const key of ['send', 'delay', 'feedback', 'tap']) {
              const move = Math.abs(b[key] - a[key]);
              if (move > 1e-9) share = Math.max(share, Math.abs(live()[key] - b[key]) / move);
            }
            return share;
          };

          const inside = { x: (largest.min.x + largest.max.x) / 2, y: largest.floorY, z: (largest.min.z + largest.max.z) / 2 };
          const indoor = expected(volumeOf(largest), context.sampleRate);
          const outdoor = expected(Infinity, context.sampleRate);
          // Out of every declared room: a spawn that is in none, else just over the largest room's ceiling.
          const spawn = [...map.shadeSpawns, ...map.wardenSpawns].map((s) => s.position)
            .find((p) => !map.rooms.some((room) => inRoom(room, { x: p.x, y: p.y + CONFIG.shade.standHeight / 2 + 0.05, z: p.z })));
          const outside = spawn ? { x: spawn.x, y: spawn.y, z: spawn.z } : { x: inside.x, y: largest.ceilingY + 3, z: inside.z };

          h.input.clearAll();
          stand(inside);
          if (!settle()) {
            problems.push(`d: the context's clock ran under ${C.easeSeconds * 1.5}s in ${K.waitSeconds}s (state ${context.state}), so no ease could be read`);
          } else {
            const there = worst(outdoor, indoor);
            if (!(there <= K.settledShare)) {
              const now = live();
              problems.push(`d: ${C.easeSeconds * 1.5}s after the Shade stood in ${largest.name} the live verb reads send ${now.send.toFixed(3)} delay ${now.delay.toFixed(4)} feedback ${now.feedback.toFixed(3)} tap ${now.tap.toFixed(3)}, want ${indoor.send.toFixed(3)} / ${indoor.delay.toFixed(4)} / ${indoor.feedback.toFixed(3)} / ${indoor.tap.toFixed(3)} (still ${(100 * there).toFixed(0)}% of the move short)`);
            }
            // Out of the room, walking: the held key moves the Shade, and each frame's own step runs the ease.
            stand(outside);
            h.input.heldCodes.add('KeyW');
            const soon = worst(indoor, outdoor);
            for (let i = 0; i < 6; i++) { h.stepFrames(1); audio.step(CONFIG.time.fixedDt); }
            h.input.clearAll();
            if (!(soon >= 1 - K.settledShare)) {
              problems.push(`d: the verb had already moved ${(100 * (1 - soon)).toFixed(0)}% of the way out the instant the Shade left ${largest.name}; it eases over ${C.easeSeconds}s`);
            }
            if (!settle()) {
              problems.push(`d: the context's clock stopped before the ease out could be read (state ${context.state})`);
            } else {
              const here = worst(indoor, outdoor);
              if (!(here <= K.settledShare)) {
                const now = live();
                problems.push(`d: ${C.easeSeconds * 1.5}s after the Shade left ${largest.name} the live verb reads send ${now.send.toFixed(3)} delay ${now.delay.toFixed(4)} feedback ${now.feedback.toFixed(3)} tap ${now.tap.toFixed(3)}, want ${outdoor.send.toFixed(3)} / ${outdoor.delay.toFixed(4)} / ${outdoor.feedback.toFixed(3)} / ${outdoor.tap.toFixed(3)} (still ${(100 * here).toFixed(0)}% of the move short)`);
              }
              notes.push(`d: ${largest.name} ${indoor.delay.toFixed(3)}s/${indoor.feedback.toFixed(2)} -> outdoors ${outdoor.delay}s/${outdoor.feedback}`);
            }
          }
          h.input.clearAll();
        } finally {
          hum.stop();
          hum.disconnect();
          hush.disconnect();
        }
      }

      return {
        pass: problems.length === 0,
        detail: problems.length === 0 ? notes.join('; ') : problems.join('; '),
      };
    },
  });
}
