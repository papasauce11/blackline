/**
 * BLACKLINE - tests/barks.js
 *
 * AUTO suite (N2): each of the Warden's five radio lines is said once, on the
 * event that means it, where her body is, and shown as a subtitle.
 *
 * **What is read, and why it is the log.** `systems/barks.js` decides, writes
 * the decision to `log`, and only then asks the device. So every clause that
 * is about *which line, when, how often and where* reads the log: a page with
 * no audio device still decides to bark, and a clause that asked the voice
 * book would pass or fail on the machine rather than on the system. What the
 * voice sounds like is N1's (`tests/radiovoice.js`) and where it is panned is
 * N3's; clause g is only that the samples this module would hand over are
 * a voice and not silence.
 *
 * Every state is staged with `wardenAI._enter`, as `tests/ai.js` stages them,
 * in a match with the AI off: the AI is not stepped, so nothing it would do on
 * its own next frame (an ENGAGE with no one in sight falls to SEARCH) can add
 * an entry the clause did not ask for. `_enter` emits the real `ai:state` the
 * system listens to. A staged state starts from STUNNED, which says nothing,
 * so the entry under test is a real entry and not a no-op.
 *
 *   a. **The table is whole.** Every line the states and the site latch name
 *      is a recipe, every recipe is reachable from an event (a line nothing
 *      says is a recipe nobody wrote the event for), and every line has the
 *      text a subtitle needs, `site`'s with the `%s` the name goes in.
 *   b. **Each entry says its line once.** ENGAGE, SEARCH, SUSPICIOUS and a
 *      PATROL *return* (entered from ENGAGE) each add exactly one entry and it
 *      is the table's line. "Exactly one" is the clause: a bark that fires on
 *      the entry and again on every frame spent in the state, or twice from
 *      two listeners, is the failure it is for.
 *   c. **What says nothing is silent.** INVESTIGATE and DEFEND add nothing
 *      (one disturbance is one "heard something"), and neither does a PATROL
 *      whose `from` is undefined or PATROL - the round beginning is not a
 *      body going back on duty.
 *   d. **A re-entry is not a second bark and a second entry is.** ENGAGE
 *      twice in a row is one `contact`; ENGAGE, SEARCH, ENGAGE is two, and
 *      their takes differ, so the second is another reading of the line.
 *   e. **The site is named, on the beep, once.** A plant and three beeps give
 *      one `site` entry, with the site's id in its text and no `%s` left; the
 *      second and third beeps add nothing, and a beep with no plant before it
 *      adds nothing.
 *   f. **Where the body is.** The entry's position is within 1cm of the
 *      Warden's at the moment it spoke, and is a plain object that does not
 *      follow her after: held by reference it would be the same number twice.
 *   g. **A voice, not silence.** Each line's samples at the context's rate
 *      peak above `minPeak` and last over 0.2s.
 *   h. **The subtitle shows and clears.** The `bark` event carries
 *      `CONFIG.radio.barks.subtitleSeconds`, the HUD shows the bark's text
 *      after it, and has nothing on screen once that long (and a little more)
 *      has been counted down in `update`.
 *   i. **A round ending disarms the latch.** On a system of its own (the real
 *      emitter's round-end and intermission also raise the scoreboard): a plant,
 *      then `objective:round-end`, then a beep says nothing.
 *
 * **The break to make** (it must go red): in `systems/barks.js`, delete the
 * `AI_STATE.SEARCH` row from `BARK_FOR_STATE`. Clause b is red naming `lost`
 * (the SEARCH entry adds no entry) and clause a is red naming `lost` as a
 * recipe no event says.
 *
 * Registered from tests/index.js. Nothing here imports main.js (Section 3.1).
 */

import { CONFIG } from '../config.js';
import { AI_STATE } from '../systems/aistate.js';
import { BARK_FOR_STATE, SITE_LINE, createBarks } from '../systems/barks.js';
import { RADIO_LINES, synthesiseLine } from '../systems/radiovoice.js';
import { Emitter } from '../emitter.js';
import { gatherHudState } from '../hudstate.js';

const R = CONFIG.radio;
const FALLBACK_RATE = 44100;
const MIN_SECONDS = 0.2;
/** What each state is meant to say, written out here and not read from the table the clause is holding to account. */
const MEANT = {
  [AI_STATE.ENGAGE]: 'contact', [AI_STATE.SEARCH]: 'lost', [AI_STATE.SUSPICIOUS]: 'heard', [AI_STATE.PATROL]: 'onDuty',
};

export function register(debugTools) {
  debugTools.registerAutoTest({
    id: 'every-bark-fires-once-on-the-event-that-means-it',
    spec: 'N2; Section 14',
    name: 'Each of the five radio lines is said once on its own event (a state entered, a return to patrol, the first beep after a plant), never on a state that means nothing or on a re-entry, at the Warden\'s body, with a subtitle that shows and clears',
    run: (h) => {
      const problems = [];
      const lines = Object.keys(R.lines);

      // a. The table is whole.
      const said = new Set([...Object.values(BARK_FOR_STATE), SITE_LINE]);
      for (const id of said) {
        if (!R.lines[id]) problems.push(`a: the table says '${id}' and CONFIG.radio.lines has no such recipe`);
      }
      for (const id of RADIO_LINES) {
        if (!said.has(id)) problems.push(`a: '${id}' is a recipe and no event says it`);
      }
      for (const id of lines) {
        const text = R.lines[id].text;
        if (typeof text !== 'string' || !text.trim()) problems.push(`a: '${id}' has no subtitle text`);
      }
      if (!String(R.lines[SITE_LINE] && R.lines[SITE_LINE].text).includes('%s')) {
        problems.push(`a: '${SITE_LINE}' text '${R.lines[SITE_LINE] && R.lines[SITE_LINE].text}' has no %s for the site's name`);
      }

      h.initMatch({ mode: 'competitive', role: CONFIG.match.humanRole, ai: false, objective: false });
      const { wardenAI: ai, warden, barks, emitter } = h;
      if (!barks) return { pass: false, detail: 'the harness has no barks system' };
      const log = barks.log;
      const clear = () => { log.length = 0; };
      /** A state's entry from one that says nothing, with the log empty before it. */
      const enterFresh = (state) => {
        ai._enter(AI_STATE.STUNNED);
        clear();
        ai._enter(state);
        h.stepFrames(1);
      };
      const named = (entries) => `[${entries.map((e) => e.line).join(', ') || 'nothing'}]`;

      // b. Each state entry says its line once.
      for (const state of [AI_STATE.ENGAGE, AI_STATE.SEARCH, AI_STATE.SUSPICIOUS]) {
        enterFresh(state);
        const want = MEANT[state];
        if (log.length !== 1 || log[0].line !== want) {
          problems.push(`b: entering ${state} logged ${named(log)}, want exactly one '${want}'`);
        }
      }
      ai._enter(AI_STATE.ENGAGE);
      clear();
      ai._enter(AI_STATE.PATROL);
      h.stepFrames(1);
      if (log.length !== 1 || log[0].line !== MEANT[AI_STATE.PATROL]) {
        problems.push(`b: returning to ${AI_STATE.PATROL} from ${AI_STATE.ENGAGE} logged ${named(log)}, want exactly one '${MEANT[AI_STATE.PATROL]}'`);
      }

      // c. A state nothing says anything about is silent.
      for (const state of [AI_STATE.INVESTIGATE, AI_STATE.DEFEND]) {
        enterFresh(state);
        if (log.length) problems.push(`c: entering ${state} logged ${named(log)}, want nothing`);
      }
      clear();
      emitter.emit('ai:state', { from: undefined, to: AI_STATE.PATROL });
      emitter.emit('ai:state', { from: AI_STATE.PATROL, to: AI_STATE.PATROL });
      if (log.length) problems.push(`c: a round beginning in ${AI_STATE.PATROL} logged ${named(log)}, want nothing: it is not a return`);

      // d. A re-entry is not a second bark, and a second entry is.
      ai._enter(AI_STATE.STUNNED);
      clear();
      ai._enter(AI_STATE.ENGAGE);
      ai._enter(AI_STATE.ENGAGE);
      h.stepFrames(1);
      if (log.length !== 1) problems.push(`d: entering ${AI_STATE.ENGAGE} twice running logged ${named(log)}, want one 'contact'`);
      ai._enter(AI_STATE.SEARCH);
      ai._enter(AI_STATE.ENGAGE);
      const contacts = log.filter((e) => e.line === 'contact');
      if (contacts.length !== 2) {
        problems.push(`d: ${AI_STATE.ENGAGE}, ${AI_STATE.SEARCH}, ${AI_STATE.ENGAGE} logged ${contacts.length} 'contact' of ${named(log)}, want 2`);
      } else if (contacts[0].take === contacts[1].take) {
        problems.push(`d: both 'contact' entries are take ${contacts[0].take}; a second utterance is another reading of the line`);
      }

      // e. The site is named, on the beep, once.
      const site = 'site-n2';
      const beep = () => emitter.emit('objective:beep', { at: { x: 0, y: 0, z: 0 }, remaining: 1 });
      ai._enter(AI_STATE.STUNNED);
      clear();
      beep();
      if (log.length) problems.push(`e: a beep with no plant before it logged ${named(log)}, want nothing`);
      emitter.emit('objective:planted', { site, at: 0 });
      beep();
      const sites = log.filter((e) => e.line === SITE_LINE);
      if (sites.length !== 1) {
        problems.push(`e: a plant and one beep logged ${sites.length} '${SITE_LINE}' of ${named(log)}, want 1`);
      } else {
        if (!sites[0].text.includes(site)) problems.push(`e: the site line says '${sites[0].text}', want the site's id '${site}' in it`);
        if (sites[0].text.includes('%s')) problems.push(`e: the site line says '${sites[0].text}', the %s was never replaced`);
      }
      beep();
      beep();
      if (log.length !== 1) problems.push(`e: three beeps after one plant logged ${named(log)}, want only the first to say the site`);

      // f. A bark is placed where the body is, and the place is a copy.
      const spawns = h.map.wardenSpawns;
      warden.reset(spawns[0]);
      const at = { x: warden.position.x, y: warden.position.y, z: warden.position.z };
      enterFresh(AI_STATE.ENGAGE);
      const spoke = log[0];
      if (!spoke) {
        problems.push('f: no bark to place');
      } else {
        const off = Math.hypot(spoke.position.x - at.x, spoke.position.y - at.y, spoke.position.z - at.z);
        if (!(off <= 0.01)) problems.push(`f: '${spoke.line}' is placed ${off.toFixed(3)}m from the Warden, want within 0.01m`);
        if (spoke.position === warden.position || Object.getPrototypeOf(spoke.position) !== Object.prototype) {
          problems.push('f: the logged position is the live vector and not a plain copy of it');
        }
        warden.reset(spawns[spawns.length - 1]);
        warden.position.x += 3;
        const kept = Math.hypot(spoke.position.x - at.x, spoke.position.y - at.y, spoke.position.z - at.z);
        if (!(kept <= 0.01)) problems.push(`f: the logged position moved ${kept.toFixed(3)}m when the Warden did`);
        // The displacement was the probe, not a state to leave behind: the next
        // check in the registry inherits this match (H84), so the body goes back.
        warden.reset(spawns[0]);
      }

      // g. The samples are a voice and not silence.
      const rate = h.audio.context ? h.audio.context.sampleRate : FALLBACK_RATE;
      for (const id of RADIO_LINES) {
        const samples = synthesiseLine(id, rate, 0);
        if (!(samples instanceof Float32Array)) {
          problems.push(`g: '${id}' is not a Float32Array`);
          continue;
        }
        let peak = 0;
        for (let i = 0; i < samples.length; i++) peak = Math.max(peak, Math.abs(samples[i]));
        if (!(peak > R.check.minPeak)) problems.push(`g: '${id}' peaks at ${peak.toFixed(4)}, want over ${R.check.minPeak}`);
        if (!(samples.length > MIN_SECONDS * rate)) problems.push(`g: '${id}' is ${(samples.length / rate).toFixed(3)}s, want over ${MIN_SECONDS}s`);
      }

      // h. The subtitle shows and clears.
      let heard = null;
      const unlisten = emitter.on('bark', (event) => { heard = event; });
      enterFresh(AI_STATE.SUSPICIOUS);
      unlisten();
      const subtitle = h.hud.root.querySelector('#bl-subtitle');
      // Not `frame`: the pose census's criterion is a call to `updateVisual` or to
      // any name a module under src/tests/ exports that reaches it, and
      // `strikedrive.js` exports one called `frame` (posecriterion.js). A local
      // helper by that name puts this module in the breath census, which poses no
      // body here - it reds the census rather than declaring something true.
      const hudTick = (dt) => {
        h.hud.setVisible(true);
        h.hud.update(dt, gatherHudState({
          match: h.match, shade: h.shade, warden: h.warden, gadgets: h.gadgets, detection: h.detection,
          combat: h.combat, objective: h.objective, post: h.post,
        }));
      };
      if (!heard) {
        problems.push('h: a bark raised no `bark` event');
      } else if (heard.seconds !== R.barks.subtitleSeconds) {
        problems.push(`h: the bark says ${heard.seconds}s, want CONFIG.radio.barks.subtitleSeconds ${R.barks.subtitleSeconds}s`);
      } else {
        hudTick(0);
        if (!subtitle || subtitle.textContent !== heard.text || subtitle.style.display === 'none') {
          problems.push(`h: after '${heard.line}' the subtitle reads '${subtitle && subtitle.textContent}', want '${heard.text}' showing`);
        }
        hudTick(heard.seconds + 0.1);
        if (subtitle.style.display !== 'none' || subtitle.textContent !== '') {
          problems.push(`h: ${(heard.seconds + 0.1).toFixed(1)}s later the subtitle still reads '${subtitle.textContent}'`);
        }
      }

      // i. A round ending disarms the latch (a system of its own: the real round-end raises the scoreboard).
      const own = new Emitter();
      const isolated = createBarks({ emitter: own, audio: null, warden });
      own.emit('objective:planted', { site, at: 0 });
      own.emit('objective:round-end', {});
      own.emit('objective:beep', { at: null, remaining: 1 });
      if (isolated.log.length) problems.push(`i: a beep after a round ended logged ${named(isolated.log)}, want nothing`);
      own.emit('objective:planted', { site, at: 0 });
      own.emit('objective:intermission', {});
      own.emit('objective:beep', { at: null, remaining: 1 });
      if (isolated.log.length) problems.push(`i: a beep after the intermission logged ${named(isolated.log)}, want nothing`);
      isolated.dispose();

      return {
        pass: problems.length === 0,
        detail: problems.length === 0
          ? `${lines.length} lines, ${said.size} said by an event: ${Object.entries(BARK_FOR_STATE).map(([s, l]) => `${s}->${l}`).join(', ')}, ${SITE_LINE} on the first beep; each entry once, silent where it should be, placed at the Warden, a ${R.barks.subtitleSeconds}s subtitle at ${rate}Hz`
          : problems.join('; '),
      };
    },
  });
}
