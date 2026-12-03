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
 * N3's (the second check below); clause g is only that the samples this module would hand over are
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
 * **N3's check: a bark is a positional cue, and the words are a setting.** The
 * second check reads the panner the bark's buffer was really connected to. It
 * wraps `audio._destination` on the live instance for the length of the check,
 * calls the real one through and keeps what it returned, and puts it back in a
 * `finally`: the node it reads is the one `spatialDestination` built, not a
 * second one made here. (The audio module is held under its own ceiling, so no
 * method was added there for the check's sake.) Its clauses, lettered afresh:
 *
 *   a. **A panner, and the real one.** The node has `positionX` (it is a
 *      `PannerNode` and not the bare bus), HRTF, inverse, and the refDistance,
 *      maxDistance and rolloffFactor `CONFIG.audio.panner` names. No
 *      `AudioContext` on the machine returns the audio checks' own failure.
 *   b. **At the body, not at the ear.** The panner is within 1cm of where the
 *      Warden stood when she spoke, and not at the listener.
 *   c. **It moves with her.** She is walked 4m and barks again: the second
 *      panner is 4m from the first. A position fixed when the system was built
 *      would be the same twice.
 *   d. **The bus the config names.** `_destination` was handed
 *      `CONFIG.radio.barks.bus`, which is not `ui`, and what it returned is
 *      not a bus: it returns the bare bus for `ui` and for no position, so
 *      either is a bark that is not placed at all.
 *   e. **Subtitles off and she is still heard.** With `SETTINGS.subtitles`
 *      false a bark still logs, still asks the device, still raises `bark`
 *      with its text and `subtitleSeconds`, still builds a panner at her body,
 *      and the HUD's subtitle is empty; with it true the HUD shows the text.
 *      The setting is put back and saved in a `finally`: it is written to
 *      localStorage whenever a decision is made, so a flipped one would reach
 *      the next page load in this browser context.
 *
 * **The break to make for N3's check** (the one to run): in `systems/barks.js`
 * `_play`, pass `null` instead of `position` to `audio.playSamples`.
 * `_destination` then returns the bare bus and there is no panner at all:
 * clauses a, b and d are red. The alternate: in `wiring.js`, drop the
 * `SETTINGS.subtitles` guard on `hud.say`; clause e is red on the HUD showing
 * a subtitle with the setting off.
 *
 * **Why the stagings move the clock (N4).** The game gained a rate rule: no
 * line twice inside its cooldown, and inside the gap only a louder one. A
 * staging that fires five utterances in one frame is staging something the
 * game does not permit, so each staging that says a line again, or says two in
 * quick succession, adds `SKIP` seconds to `barks.seconds` first. Every
 * clause's assertion is as it was; only the time between the stagings is new.
 * (The rule itself is held by `tests/barkrate.js`.)
 *
 * Registered from tests/index.js. Nothing here imports main.js (Section 3.1).
 */

import { CONFIG, SETTINGS } from '../config.js';
import { AI_STATE } from '../systems/aistate.js';
import { BARK_FOR_STATE, SITE_LINE, createBarks } from '../systems/barks.js';
import { RADIO_LINES, synthesiseLine } from '../systems/radiovoice.js';
import { Emitter } from '../emitter.js';
import { gatherHudState } from '../hudstate.js';
import { saveSettings } from '../settingsstore.js';

const R = CONFIG.radio;
/** N4: seconds added so a line is past every cooldown and the gap; the clock is a public field and adding to it moves no body. */
const SKIP = 20;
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
        barks.seconds += SKIP; // N4: past every cooldown and the gap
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
      barks.seconds += SKIP; // N4: the return to duty is a lower rank than the contact before it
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
      barks.seconds += SKIP; // N4
      clear();
      ai._enter(AI_STATE.ENGAGE);
      ai._enter(AI_STATE.ENGAGE);
      h.stepFrames(1);
      if (log.length !== 1) problems.push(`d: entering ${AI_STATE.ENGAGE} twice running logged ${named(log)}, want one 'contact'`);
      barks.seconds += SKIP; // N4: the SEARCH is a lower rank, the second ENGAGE is a line inside its own cooldown
      ai._enter(AI_STATE.SEARCH);
      barks.seconds += SKIP; // N4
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
      barks.seconds += SKIP; // N4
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

  debugTools.registerAutoTest({
    id: 'a-bark-is-a-positional-cue-at-the-body-and-the-subtitle-is-a-setting',
    spec: 'N3; Section 14',
    name: 'A bark goes out through a real HRTF panner on the bus the config names, placed at the Warden\'s body and not at the ear, and a second bark after she has walked is placed where she then is; with subtitles off it is still logged, still sent to the device and still placed, and only the words are gone from the HUD',
    run: (h) => {
      const problems = [];
      h.initMatch({ mode: 'competitive', role: CONFIG.match.humanRole, ai: false, objective: false });
      const { wardenAI: ai, warden, barks, emitter, audio } = h;
      if (!barks) return { pass: false, detail: 'the harness has no barks system' };
      const context = audio.unlock();
      if (!context) return { pass: false, detail: 'no AudioContext available' };

      const spawns = h.map.wardenSpawns;
      const was = SETTINGS.subtitles;
      const real = audio._destination;
      const ownedBefore = Object.prototype.hasOwnProperty.call(audio, '_destination');
      /** Every destination the device was asked for, with the bus and position it was asked with. */
      const asked = [];
      audio._destination = function wrapped(bus, position) {
        const node = real.call(this, bus, position);
        asked.push({ bus, position, node });
        return node;
      };
      const at = (node) => ({ x: node.positionX.value, y: node.positionY.value, z: node.positionZ.value });
      const apart = (a, b) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
      const hudTick = (dt) => {
        h.hud.setVisible(true);
        h.hud.update(dt, gatherHudState({
          match: h.match, shade: h.shade, warden: h.warden, gadgets: h.gadgets, detection: h.detection,
          combat: h.combat, objective: h.objective, post: h.post,
        }));
      };
      /** One bark from nothing: the log and the device's asks are emptied first, and nothing is stepped, so only this bark is in them. */
      const speak = () => {
        ai._enter(AI_STATE.STUNNED);
        // N4: past the cooldown and the gap. No frames: clause c's 4m walk is measured off her position and physics would move her.
        barks.seconds += SKIP;
        barks.log.length = 0;
        asked.length = 0;
        let said = null;
        const unlisten = emitter.on('bark', (event) => { said = event; });
        ai._enter(AI_STATE.ENGAGE);
        unlisten();
        return { entry: barks.log[0], said, asks: asked.slice() };
      };
      const summary = {};

      try {
        warden.reset(spawns[0]);
        h.stepFrames(1);
        const ear = { x: context.listener.positionX.value, y: context.listener.positionY.value, z: context.listener.positionZ.value };
        SETTINGS.subtitles = true;
        const first = speak();
        if (!first.entry || first.asks.length !== 1) {
          problems.push(`a: a bark logged ${first.entry ? 1 : 0} entries and asked the device for ${first.asks.length} destinations, want one of each`);
        } else {
          const { bus, node } = first.asks[0];
          const panner = CONFIG.audio.panner;

          // a. A panner, and the real one.
          if (!node || !node.positionX) {
            problems.push(`a: the bark went to ${node === audio.buses[bus] ? `the bare '${bus}' bus` : 'a node with no positionX'}, not a PannerNode`);
          } else {
            if (node.panningModel !== 'HRTF') problems.push(`a: panningModel is '${node.panningModel}', want 'HRTF'`);
            if (node.distanceModel !== 'inverse') problems.push(`a: distanceModel is '${node.distanceModel}', want 'inverse'`);
            for (const key of ['refDistance', 'maxDistance', 'rolloffFactor']) {
              if (!(Math.abs(node[key] - panner[key]) < 1e-6)) problems.push(`a: ${key} is ${node[key]}, want CONFIG.audio.panner's ${panner[key]}`);
            }

            // b. At the body, not at the ear.
            const placed = at(node);
            const off = apart(placed, first.entry.position);
            if (!(off <= 0.01)) problems.push(`b: the panner is ${off.toFixed(3)}m from where the Warden spoke, want within 0.01m`);
            const fromEar = apart(placed, ear);
            if (!(fromEar > 0.01)) problems.push(`b: the panner is ${fromEar.toFixed(3)}m from the listener: a cue at the ear has no direction`);
            summary.placed = placed;
            summary.fromEar = fromEar;

            // c. It moves with her.
            const walked = 4;
            warden.position.x += walked;
            const second = speak();
            if (second.asks.length !== 1 || !second.asks[0].node || !second.asks[0].node.positionX) {
              problems.push(`c: the second bark asked the device for ${second.asks.length} destinations and the first was not a panner`);
            } else {
              const moved = apart(at(second.asks[0].node), placed);
              const there = apart(at(second.asks[0].node), second.entry.position);
              if (!(Math.abs(moved - walked) <= 0.01)) problems.push(`c: the Warden walked ${walked}m and the second panner is ${moved.toFixed(3)}m from the first`);
              if (!(there <= 0.01)) problems.push(`c: the second panner is ${there.toFixed(3)}m from where she then stood`);
              summary.moved = moved;
            }
            warden.reset(spawns[0]);
          }

          // d. The bus the config names.
          if (bus !== R.barks.bus) problems.push(`d: the bark asked for the '${bus}' bus, want CONFIG.radio.barks.bus '${R.barks.bus}'`);
          if (bus === 'ui') problems.push('d: the bark asked for the ui bus, which is never placed');
          if (node === audio.buses.ui || node === audio.buses[bus]) problems.push(`d: what the bark went to is the bare '${bus}' bus`);
          summary.bus = bus;
        }

        // e. Subtitles off and she is still heard.
        hudTick(R.barks.subtitleSeconds + 1);
        const subtitle = h.hud.root.querySelector('#bl-subtitle');
        const shown = () => (subtitle && subtitle.style.display !== 'none' ? subtitle.textContent : '');
        SETTINGS.subtitles = true;
        const withWords = speak();
        hudTick(0);
        if (!withWords.said || shown() !== withWords.said.text) {
          problems.push(`e: with subtitles on the HUD reads '${shown()}', want '${withWords.said && withWords.said.text}'`);
        }
        hudTick(R.barks.subtitleSeconds + 1);
        SETTINGS.subtitles = false;
        const without = speak();
        hudTick(0);
        if (!without.entry) problems.push('e: with subtitles off the bark was not logged');
        if (without.asks.length !== 1 || !without.asks[0].node || !without.asks[0].node.positionX) {
          problems.push(`e: with subtitles off the device was asked for ${without.asks.length} destinations, want one panner`);
        } else if (without.entry && !(apart(at(without.asks[0].node), without.entry.position) <= 0.01)) {
          problems.push('e: with subtitles off the panner is not at her body');
        }
        if (!without.said) {
          problems.push('e: with subtitles off no `bark` event was raised');
        } else {
          if (without.entry && without.said.text !== without.entry.text) problems.push(`e: with subtitles off the event says '${without.said.text}', want '${without.entry.text}'`);
          if (without.said.seconds !== R.barks.subtitleSeconds) problems.push(`e: with subtitles off the event says ${without.said.seconds}s, want ${R.barks.subtitleSeconds}s`);
        }
        if (shown() !== '') problems.push(`e: with subtitles off the HUD still reads '${shown()}'`);
      } finally {
        if (ownedBefore) audio._destination = real; else delete audio._destination;
        SETTINGS.subtitles = was;
        saveSettings();
        warden.reset(spawns[0]);
        hudTick(R.barks.subtitleSeconds + 1);
      }

      const fix = (p) => (p ? `(${p.x.toFixed(2)}, ${p.y.toFixed(2)}, ${p.z.toFixed(2)})` : 'none');
      return {
        pass: problems.length === 0,
        detail: problems.length === 0
          ? `a bark on the '${summary.bus}' bus is an HRTF inverse panner at her body ${fix(summary.placed)}, ${summary.fromEar.toFixed(2)}m from the listener, ${summary.moved.toFixed(2)}m further on after she walked 4m; with subtitles off it is still logged, raised and placed and the HUD is empty`
          : problems.join('; '),
      };
    },
  });
}
