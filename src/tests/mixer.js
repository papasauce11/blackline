/**
 * BLACKLINE - tests/mixer.js
 *
 * AUTO suite (I4): the player's mixer, read through the live audio graph.
 *
 * A slider that moves a number in SETTINGS and nothing in the graph is
 * indistinguishable from one that works, so nothing here reads SETTINGS back:
 * each bus's gain is read off the node, and the master is read while a blur
 * is pulling it down. The sliders are driven the way a player does, by
 * setting the element's value and dispatching its `input`.
 *
 * The blur is a real `blur` event on the real window. The mixer is driven by
 * events and never asks the page whether it has focus (see systems/mixer.js),
 * so the check can raise one without the headless page's focus mattering.
 *
 * Registered from tests/index.js. Nothing here imports main.js (Section 3.1).
 */

import { CONFIG, SETTINGS } from '../config.js';
import { moduleText } from './moduletexts.js';

const A = CONFIG.audio;
const SLIDER = { sfx: 'bl-vol-fx', ambience: 'bl-vol-amb', ui: 'bl-vol-ui' };
const NAMES = Object.keys(SLIDER);
const SETTING_KEYS = ['masterVolume', 'effectsVolume', 'ambienceVolume', 'interfaceVolume', 'muteUnfocused'];

/** One yield to the page without a timer: a message to ourselves. */
const yieldOnce = () => new Promise((resolve) => {
  const channel = new MessageChannel();
  channel.port1.onmessage = () => { channel.port1.close(); resolve(); };
  channel.port2.postMessage(0);
});

/**
 * Let `seconds` of the context's own clock go by. Yielding rather than
 * sleeping, and bounded by the wall clock so a context that is not running
 * ends this with a reading instead of never.
 */
async function audioSeconds(context, seconds) {
  const until = context.currentTime + seconds;
  const give = performance.now() + 4000;
  while (context.currentTime < until && performance.now() < give) await yieldOnce();
  return context.currentTime >= until;
}

const peakOf = (buffer) => {
  const data = buffer.getChannelData(0);
  let peak = 0;
  for (let i = 0; i < data.length; i++) peak = Math.max(peak, Math.abs(data[i]));
  return peak;
};

export function register(debugTools) {
  debugTools.registerAutoTest({
    id: 'the-mixer-sets-each-bus-through-the-graph-and-a-blur-mutes-the-master',
    spec: 'Section 14, Section 13 (I4)',
    name: 'Each bus slider moves its own bus gain and no other, a blur mutes the master and a focus gives it back, with the mute off a blur does nothing, a graph built from scratch comes up at the saved level (silent while away and muting), and an offline render ignores the mixer',
    run: async (h) => {
      const problems = [];
      const audio = h.audio;
      const menu = h.menu;
      const context = audio.unlock();
      if (!context) return { pass: false, detail: 'no AudioContext available in this browser' };

      const wasHandlers = menu.handlers;
      const wasSettings = {};
      for (const key of SETTING_KEYS) wasSettings[key] = SETTINGS[key];
      const wasMaster = audio.master.gain.value;
      const wasAway = audio.mixer.away;
      const readBuses = () => Object.fromEntries(NAMES.map((name) => [name, audio.buses[name].gain.value]));
      const drive = (id, value) => {
        const el = menu.root.querySelector(`#${id}`);
        el.value = String(value);
        el.dispatchEvent(new Event('input'));
      };
      const bits = [];
      try {
        // The real handlers save into the player's own record (TRAPS.md); the
        // rest - the master and the mixer - are the real ones, which is the point.
        menu.handlers = { ...wasHandlers, onSettingChanged: () => {} };
        menu.show('settings');

        // (a) Each bus slider at 0.4: its bus reads design x 0.4, the others and the master stand.
        drive('bl-vol', 0.7);
        for (const name of NAMES) {
          drive(SLIDER[name], 1);
        }
        for (const name of NAMES) {
          const before = readBuses();
          const masterBefore = audio.master.gain.value;
          drive(SLIDER[name], 0.4);
          const after = readBuses();
          const want = A.busGain[name] * 0.4;
          if (Math.abs(after[name] - want) > 1e-6) {
            problems.push(`the ${name} bus reads ${after[name].toFixed(4)} with its slider at 0.4, want ${A.busGain[name]} x 0.4 = ${want.toFixed(4)}`);
          }
          for (const other of NAMES) {
            if (other !== name && Math.abs(after[other] - before[other]) > 1e-6) {
              problems.push(`the ${name} slider moved the ${other} bus ${before[other].toFixed(4)} -> ${after[other].toFixed(4)}`);
            }
          }
          if (Math.abs(audio.master.gain.value - masterBefore) > 1e-6) {
            problems.push(`the ${name} slider moved the master ${masterBefore.toFixed(4)} -> ${audio.master.gain.value.toFixed(4)}`);
          }
          bits.push(`${name} ${after[name].toFixed(3)} = ${A.busGain[name]} x 0.4`);
        }

        // (b) The master slider still sets the master.
        drive('bl-vol', 0.55);
        if (Math.abs(audio.master.gain.value - 0.55) > 1e-6) {
          problems.push(`the master slider at 0.55 reads ${audio.master.gain.value.toFixed(4)}`);
        }
        drive('bl-vol', 0.7);
        const level = audio.master.gain.value;

        // (e) With every slider at 0.4 - which the loop above left them at - a
        // sound rendered offline peaks where it does at 1.
        const mixed = await audio.renderOffline('gunfire', 0.5);
        for (const name of NAMES) drive(SLIDER[name], 1);
        const plain = await audio.renderOffline('gunfire', 0.5);
        // An abandoned render (renderBoundMs) is no measurement: say which one
        // never came back, and report no peak at all.
        const missing = [!mixed && 'the sliders-at-0.4 render', !plain && 'the sliders-at-1 render'].filter(Boolean);
        if (missing.length) problems.push(`an offline render gave no buffer: ${missing.join(' and ')}`);
        const peakMixed = mixed ? peakOf(mixed) : -1;
        const peakPlain = plain ? peakOf(plain) : -1;
        // Relative, and not 1e-9: two offline renders of the HRTF-panned gunfire
        // agreed to four places and not to 1e-9 on the first run (2026-11-29,
        // 0.1940 both, both maps). A slider at 0.4 would move the effects bus by
        // 60%, so a thousandth is three orders inside what this must catch.
        if (!missing.length && (!(peakPlain > 0) || Math.abs(peakMixed - peakPlain) > 1e-3 * peakPlain)) {
          problems.push(`an offline gunfire peaked ${peakMixed.toFixed(4)} with the sliders at 0.4 and ${peakPlain.toFixed(4)} at 1 (apart by ${Math.abs(peakMixed - peakPlain).toExponential(2)}, over a thousandth)`);
        }
        if (audio.context !== context) problems.push('the offline render did not give the live context back');

        // (c) A blur, with the mute on, takes the master to nothing within 0.3s of audio time.
        const switchRow = menu.root.querySelector('#bl-mute');
        if (!SETTINGS.muteUnfocused) switchRow.click();
        let muted = -1;
        let back = -1;
        if (context.state !== 'running') {
          problems.push(`the audio context is ${context.state}, so its clock cannot be read`);
        } else {
          const t0 = context.currentTime;
          window.dispatchEvent(new Event('blur'));
          const ran = await audioSeconds(context, 0.3);
          muted = audio.master.gain.value;
          const took = context.currentTime - t0;
          if (!ran) problems.push('the audio clock did not advance 0.3s');
          if (!(muted < level * 0.01)) problems.push(`0.3s after a blur the master reads ${muted.toFixed(4)}, over 1% of ${level}`);
          // A level changed while away waits for the refocus.
          drive('bl-vol', 0.7);
          if (audio.master.gain.value > level * 0.01) problems.push(`the master slider moved the muted master to ${audio.master.gain.value.toFixed(4)}`);
          window.dispatchEvent(new Event('focus'));
          await audioSeconds(context, 0.3);
          back = audio.master.gain.value;
          if (Math.abs(back - level) > level * 0.01) problems.push(`0.3s after a focus the master reads ${back.toFixed(4)}, want ${level} within 1%`);
          bits.push(`blur took the master ${level.toFixed(3)} to ${muted.toFixed(3)} in ${took.toFixed(2)}s, focus back to ${back.toFixed(3)}`);
        }

        // (d) With the mute off, a blur leaves it.
        if (SETTINGS.muteUnfocused) switchRow.click();
        if (SETTINGS.muteUnfocused) problems.push('the mute row did not turn the setting off');
        window.dispatchEvent(new Event('blur'));
        await audioSeconds(context, 0.1);
        const left = audio.master.gain.value;
        if (Math.abs(left - level) > 1e-6) problems.push(`with the mute off a blur took the master ${level.toFixed(4)} to ${left.toFixed(4)}`);
        window.dispatchEvent(new Event('focus'));
        bits.push(`off, a blur left it ${left.toFixed(3)}`);
        bits.push(missing.length ? `offline peak not measured: ${missing.join(' and ')} gave no buffer` : `offline peak ${peakPlain.toFixed(3)} at every slider`);

        // (g) H142: a new session's master comes up at the saved level. The page's
        // own graph was built long ago and moved by sliders since, so each
        // reading writes the setting and then runs the line unlock() runs when
        // it builds a graph, and reads the node. It calls that method rather
        // than building a second graph: one realtime context per page is the
        // invariant the device diagnosis rests on (H32, TRAPS.md), so this
        // drives the exact line instead of running unlock() again (clause (h)
        // holds that unlock() does call it).
        const saved = 0.31;
        audio.master.gain.cancelScheduledValues(0);
        SETTINGS.masterVolume = saved;
        SETTINGS.muteUnfocused = true;
        audio.mixer.away = false;
        audio.applySavedMaster();
        const came = audio.master.gain.value;
        if (Math.abs(came - saved) > 1e-6) {
          problems.push(`a new graph's master came up at ${came.toFixed(3)} when the saved level was ${saved.toFixed(3)} (CONFIG.audio.masterGain is ${A.masterGain.toFixed(3)})`);
        }
        audio.mixer.away = true;
        audio.applySavedMaster();
        const silent = audio.master.gain.value;
        if (silent !== 0) problems.push(`a graph built while away and muting came up at ${silent.toFixed(3)}, want 0`);
        SETTINGS.muteUnfocused = false;
        audio.applySavedMaster();
        const open = audio.master.gain.value;
        if (Math.abs(open - saved) > 1e-6) problems.push(`with the mute off a graph built while away came up at ${open.toFixed(3)}, want the saved ${saved.toFixed(3)}`);
        bits.push(`a new graph's master came up at ${came.toFixed(3)} for a saved ${saved.toFixed(3)}, ${silent.toFixed(3)} away and muting, ${open.toFixed(3)} away with the mute off`);

        // (h) H142: unlock() really does call it. Read off the module's text on
        // code lines, on F8's model as tests/audiocontext.js does: the pattern
        // must find the offline master's design-gain line before its absence
        // from unlock() means anything. The two assignments are told apart by
        // which method's body the line sits in (a method opens at two spaces of
        // indent and closes at the next line that is two spaces and a brace).
        // The text comes from tests/moduletexts.js, which H96 made the one
        // reader of the tree: audiocontext.js's owner census has already read
        // this very file, so this costs no fetch and no entry of the Resource
        // Timing buffer that requestbuffer.js counts - and a fetch of a path
        // under src/ from a module under src/tests/ is that check's own red,
        // which is how this clause first shipped and what it cost (H96).
        const read = await moduleText(location.origin, 'src/systems/audio.js');
        if (read.error) {
          problems.push(`${read.error}, so unlock() could not be read`);
        } else {
          const lines = read.body.split(/\r?\n/);
          const bodyOf = (name) => {
            const from = lines.findIndex((line) => new RegExp(`^  (async )?${name}\(.*\) \{$`).test(line));
            if (from < 0) return null;
            let to = from + 1;
            while (to < lines.length && lines[to] !== '  }') to++;
            return lines.slice(from + 1, to).filter((line) => !/^\s*(\/\/|\*|\/\*)/.test(line));
          };
          const designGain = /\bmaster\.gain\.value\s*=\s*A\.masterGain\b/;
          const unlockBody = bodyOf('unlock');
          const offlineBody = bodyOf('renderOffline');
          if (!unlockBody || !offlineBody) {
            problems.push('unlock() or renderOffline() was not found in src/systems/audio.js by its two-space method header');
          } else if (!offlineBody.some((line) => designGain.test(line))) {
            problems.push("the pattern for the design-gain master did not find renderOffline()'s own line, so its absence from unlock() would mean nothing");
          } else {
            if (!unlockBody.some((line) => /\bthis\.applySavedMaster\(\)/.test(line))) {
              problems.push('unlock() does not call applySavedMaster(), so a new session starts at the design gain and not the saved level');
            }
            if (unlockBody.some((line) => designGain.test(line))) {
              problems.push('unlock() sets the live master from A.masterGain, the design gain, and not the saved level');
            }
            bits.push('unlock() calls applySavedMaster and leaves the design gain to the offline render');
          }
        }
      } finally {
        // Clause (g) moved the page's own master and its away flag; both back first.
        audio.mixer.away = wasAway;
        audio.master.gain.cancelScheduledValues(0);
        audio.master.gain.value = wasMaster;
        // Focus given back first, so no later check inherits a muted master,
        // then every setting and the graph put where they were.
        window.dispatchEvent(new Event('focus'));
        Object.assign(SETTINGS, wasSettings);
        menu.handlers = wasHandlers;
        if (wasHandlers.onMixer) wasHandlers.onMixer();
        audio.master.gain.cancelScheduledValues(0);
        audio.master.gain.value = wasMaster;
        menu.hide();
      }
      // (f) A round trip through the store is `a-setting-changed-now-is-the-setting-a-reload-reads`'s:
      // its table holds a non-default value for each of the four keys this one drives.
      return {
        pass: problems.length === 0,
        detail: problems.length === 0
          ? `${bits.join(', ')}; the four keys' store round trip is a-setting-changed-now-is-the-setting-a-reload-reads`
          : problems.join('; '),
      };
    },
  });
}
