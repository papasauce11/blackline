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
    name: 'Each bus slider moves its own bus gain and no other, a blur mutes the master and a focus gives it back, with the mute off a blur does nothing, and an offline render ignores the mixer',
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
        const peakMixed = mixed ? peakOf(mixed) : -1;
        const peakPlain = plain ? peakOf(plain) : -1;
        // Relative, and not 1e-9: two offline renders of the HRTF-panned gunfire
        // agreed to four places and not to 1e-9 on the first run (2026-11-29,
        // 0.1940 both, both maps). A slider at 0.4 would move the effects bus by
        // 60%, so a thousandth is three orders inside what this must catch.
        if (!(peakPlain > 0) || Math.abs(peakMixed - peakPlain) > 1e-3 * peakPlain) {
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
        bits.push(`offline peak ${peakPlain.toFixed(3)} at every slider`);
      } finally {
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
