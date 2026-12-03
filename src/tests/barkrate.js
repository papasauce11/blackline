/**
 * BLACKLINE - tests/barkrate.js
 *
 * AUTO suite (N4): the Warden is never a chatterbox. A line waits out its own
 * cooldown, and inside the minimum gap only a line that outranks the last one
 * is said.
 *
 * **What is read, and how time is moved.** The rate is held in simulated
 * seconds, summed by `systems/barks.js` off `sim:step`, and `barks.seconds` is
 * a public field. So a clause that needs eight seconds to pass adds eight to
 * it (`skip`), as `tests/barks.js` already writes `barks.log.length = 0` and
 * moves the Warden by hand: nothing steps hundreds of frames to wait, and no
 * body moves while the clock does. The states are staged with `wardenAI._enter`
 * in a match with the AI off, STUNNED between, so each entry is a real entry
 * and the AI never adds one of its own.
 *
 *   a. **The table is whole, and ranked.** Every line in `CONFIG.radio.lines`
 *      has a `rate.lines` row with a finite priority and a finite cooldown of
 *      0 or more; no two lines share a priority (a tie has no winner); `site`
 *      and `contact` are the two highest; the gap is positive.
 *   b. **The clock is the simulation's.** 120 stepped frames advance
 *      `barks.seconds` by 120 fixed steps and not by the wall: a slow machine
 *      does not make her chattier.
 *   c. **A line waits out its own cooldown.** ENGAGE says `contact`; again
 *      half a second inside its cooldown it says nothing and the drop is a
 *      `'cooldown'`; past it, it says it again, a cooldown on from the first,
 *      and its take is one on (a drop costs no take).
 *   d. **Inside the gap, only a louder line is heard - both ways.** `lost`
 *      then `heard` with no time between: `heard` ranks lower and is dropped
 *      as a `'gap'`. `heard` then `contact` with no time between: `contact`
 *      outranks it and is said.
 *   e. **A storm says little, and nothing is queued.** ENGAGE and SEARCH
 *      alternate once per 0.1s for ten simulated seconds. The log holds at
 *      most one line per gap (and one over), at least two (she is not mute),
 *      the `bark` events raised are exactly the log (a drop raises nothing and
 *      nothing arrives late), two entries of one line are a cooldown apart, and
 *      the drops are all `'cooldown'` or `'gap'`. The count is the maximum
 *      rate the done-when asks for, and is in the detail.
 *   f. **A round starts her talking again.** A new match clears the clock and
 *      the drops, and the first ENGAGE speaks at once.
 *
 * **The break to make** (it must go red): in `systems/barks.js` `_suppress`,
 * delete the cooldown test (the two lines that return `'cooldown'`). Clause c
 * is red (the second ENGAGE inside the cooldown says `contact` again) and
 * clause e is red (two `contact` entries closer than 6s). The alternate, for
 * the other half: `spec.priority <= this._lastPriority` becomes `true`, and
 * clause d is red on the louder line being dropped too.
 *
 * Registered from tests/index.js. Nothing here imports main.js (Section 3.1).
 */

import { CONFIG } from '../config.js';
import { AI_STATE } from '../systems/aistate.js';

const B = CONFIG.radio.barks;
const EPS = 1e-6;
const STORM_SECONDS = 10;
const STORM_STEP = 0.1;

export function register(debugTools) {
  debugTools.registerAutoTest({
    id: 'the-warden-never-chatters-and-the-louder-line-wins',
    spec: 'N4; Section 14',
    name: 'The Warden never says a line again inside its own cooldown, says nothing quieter than the last line inside the gap and a louder one at once, drops what it suppresses without queueing it, holds a ten-second storm of state changes to a handful of lines, and starts talking again with a new round',
    run: (h) => {
      const problems = [];
      const rate = B.rate;
      const lines = Object.keys(CONFIG.radio.lines);

      // a. The table is whole, and ranked.
      const seen = new Map();
      for (const id of lines) {
        const row = rate.lines[id];
        if (!row) { problems.push(`a: '${id}' has no row in CONFIG.radio.barks.rate.lines`); continue; }
        if (!Number.isFinite(row.priority)) problems.push(`a: '${id}' priority is ${row.priority}, want a finite number`);
        if (!(Number.isFinite(row.cooldownSeconds) && row.cooldownSeconds >= 0)) problems.push(`a: '${id}' cooldownSeconds is ${row.cooldownSeconds}, want a finite number of 0 or more`);
        if (seen.has(row.priority)) problems.push(`a: '${id}' and '${seen.get(row.priority)}' share priority ${row.priority}; a tie has no winner`);
        seen.set(row.priority, id);
      }
      const ranked = lines.filter((id) => rate.lines[id]).sort((x, y) => rate.lines[y].priority - rate.lines[x].priority);
      if (ranked.length >= 2 && !(ranked.slice(0, 2).includes('site') && ranked.slice(0, 2).includes('contact'))) {
        problems.push(`a: the two highest ranks are [${ranked.slice(0, 2).join(', ')}], want site and contact`);
      }
      if (!(rate.minGapSeconds > 0)) problems.push(`a: minGapSeconds is ${rate.minGapSeconds}, want over 0`);

      h.initMatch({ mode: 'competitive', role: CONFIG.match.humanRole, ai: false, objective: false });
      const { wardenAI: ai, barks } = h;
      if (!barks) return { pass: false, detail: 'the harness has no barks system' };
      const skip = (s) => { barks.seconds += s; };
      const enter = (state) => { ai._enter(AI_STATE.STUNNED); ai._enter(state); };
      const reset = () => { barks.log.length = 0; barks.drops.length = 0; };
      const named = () => `[${barks.log.map((e) => e.line).join(', ') || 'nothing'}]`;
      const last = (list) => list[list.length - 1];

      // b. The clock is the simulation's.
      const before = barks.seconds;
      h.stepFrames(120);
      const ran = barks.seconds - before;
      const want = 120 * CONFIG.time.fixedDt;
      if (!(Math.abs(ran - want) < EPS)) problems.push(`b: 120 frames advanced the clock ${ran.toFixed(6)}s, want ${want.toFixed(6)}s`);

      // c. A line waits out its own cooldown.
      const cool = rate.lines.contact.cooldownSeconds;
      reset();
      enter(AI_STATE.ENGAGE);
      skip(cool - 0.5);
      enter(AI_STATE.ENGAGE);
      const inside = barks.log.filter((e) => e.line === 'contact');
      if (inside.length !== 1) problems.push(`c: ENGAGE twice inside ${cool}s logged ${inside.length} 'contact' of ${named()}, want 1`);
      if (!barks.drops.some((d) => d.line === 'contact' && d.reason === 'cooldown')) {
        problems.push(`c: the second ENGAGE inside the cooldown dropped ${JSON.stringify(barks.drops)}, want a 'contact' dropped as 'cooldown'`);
      }
      skip(1);
      enter(AI_STATE.ENGAGE);
      const contacts = barks.log.filter((e) => e.line === 'contact');
      let apart = NaN;
      if (contacts.length !== 2) {
        problems.push(`c: ENGAGE past the cooldown logged ${contacts.length} 'contact' of ${named()}, want 2`);
      } else {
        apart = contacts[1].at - contacts[0].at;
        if (!(apart >= cool)) problems.push(`c: the two 'contact' entries are ${apart.toFixed(2)}s apart, want at least ${cool}s`);
        if (contacts[1].take !== contacts[0].take + 1) problems.push(`c: takes are ${contacts[0].take} then ${contacts[1].take}, want one on (a drop costs no take)`);
      }

      // d. Inside the gap, only a louder line is heard, both ways.
      const gapRead = [];
      skip(20);
      reset();
      enter(AI_STATE.SEARCH);
      enter(AI_STATE.SUSPICIOUS);
      const lowerDrop = last(barks.drops);
      gapRead.push(`${named()}`);
      if (barks.log.length !== 1 || barks.log[0].line !== 'lost') problems.push(`d: lost then heard with no time between logged ${named()}, want only [lost]`);
      if (!lowerDrop || lowerDrop.line !== 'heard' || lowerDrop.reason !== 'gap') problems.push(`d: the quieter 'heard' dropped ${JSON.stringify(lowerDrop)}, want 'heard' as 'gap'`);
      skip(20);
      reset();
      enter(AI_STATE.SUSPICIOUS);
      enter(AI_STATE.ENGAGE);
      gapRead.push(`${named()}`);
      if (barks.log.length !== 2 || barks.log[0].line !== 'heard' || barks.log[1].line !== 'contact') {
        problems.push(`d: heard then contact with no time between logged ${named()}, want [heard, contact]: the louder line is said inside the gap`);
      }
      if (barks.drops.length) problems.push(`d: the louder line was dropped as ${JSON.stringify(barks.drops)}, want no drops`);

      // e. A storm says little, and nothing is queued.
      h.initMatch({ mode: 'competitive', role: CONFIG.match.humanRole, ai: false, objective: false });
      const storm = h.barks;
      const raised = [];
      const unlisten = h.emitter.on('bark', (event) => raised.push(event.line));
      const events = Math.round(STORM_SECONDS / STORM_STEP);
      h.wardenAI._enter(AI_STATE.STUNNED);
      for (let i = 0; i < events; i++) {
        storm.seconds += STORM_STEP;
        h.wardenAI._enter(i % 2 === 0 ? AI_STATE.ENGAGE : AI_STATE.SEARCH);
      }
      unlisten();
      const most = Math.floor(STORM_SECONDS / rate.minGapSeconds) + 1;
      const said = storm.log.length;
      const seq = storm.log.map((e) => `${e.line}@${e.at.toFixed(1)}`).join(' ');
      if (said > most) problems.push(`e: ${events} events in ${STORM_SECONDS}s logged ${said} [${seq}], want at most ${most}`);
      if (said < 2) problems.push(`e: ${events} events logged ${said} [${seq}], want at least 2: she is not mute`);
      if (raised.length !== said) problems.push(`e: ${raised.length} 'bark' events for ${said} log entries; a drop raises nothing and nothing arrives late`);
      const lastOf = new Map();
      for (const entry of storm.log) {
        const prior = lastOf.get(entry.line);
        const wait = rate.lines[entry.line].cooldownSeconds;
        if (prior !== undefined && !(entry.at - prior >= wait - 1e-9)) problems.push(`e: '${entry.line}' said at ${prior.toFixed(1)}s and again at ${entry.at.toFixed(1)}s, want ${wait}s between`);
        lastOf.set(entry.line, entry.at);
      }
      // Read now: clause f re-inits the match, and match:init empties the drops on this same instance.
      const stormDrops = storm.drops.length;
      if (!storm.drops.length) problems.push('e: a storm dropped nothing');
      for (const d of storm.drops) {
        if (d.reason !== 'cooldown' && d.reason !== 'gap') { problems.push(`e: a drop of '${d.line}' has reason '${d.reason}', want 'cooldown' or 'gap'`); break; }
      }

      // f. A round starts her talking again.
      h.initMatch({ mode: 'competitive', role: CONFIG.match.humanRole, ai: false, objective: false });
      const fresh = h.barks;
      h.wardenAI._enter(AI_STATE.STUNNED);
      h.wardenAI._enter(AI_STATE.ENGAGE);
      if (fresh.log.length !== 1 || fresh.log[0].line !== 'contact') problems.push(`f: ENGAGE in a new round logged [${fresh.log.map((e) => e.line).join(', ')}], want [contact]`);
      if (!(fresh.seconds < CONFIG.time.fixedDt)) problems.push(`f: a new round's clock reads ${fresh.seconds}s, want under one frame`);
      if (fresh.drops.length) problems.push(`f: a new round holds ${fresh.drops.length} drops, want none`);

      return {
        pass: problems.length === 0,
        detail: problems.length === 0
          ? `a ${STORM_SECONDS}s storm of ${events} entries said ${said} (${seq}), ${events - said} suppressed (drops kept the last ${stormDrops}), none queued; inside the ${rate.minGapSeconds}s gap lost-then-heard said ${gapRead[0]} and heard-then-contact said ${gapRead[1]}; two contacts ${apart.toFixed(1)}s apart (cooldown ${cool}s)`
          : problems.join('; '),
      };
    },
  });
}
