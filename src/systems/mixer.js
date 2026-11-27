/**
 * BLACKLINE - systems/mixer.js
 *
 * The master end of the player's mixer (I4): the master volume, and the
 * mute that follows the window's focus. The three bus sliders are one line
 * each in `audio.js` and need nothing from here.
 *
 * Layering (Section 3.1): imports config only. The audio system builds one
 * and hands it itself, and `dispose()` takes the listeners back off.
 *
 * Driven by the `blur`, `focus` and `visibilitychange` events and never by
 * asking `document.hasFocus()`: the suite's headless page may report no focus
 * at all, and polling would mute every live audio check on the machine.
 */

import { CONFIG, SETTINGS } from '../config.js';

const A = CONFIG.audio;

export class Mixer {
  /** @param {{ master: GainNode|null, context: BaseAudioContext|null }} audio the system whose master this rides */
  constructor(audio) {
    this.audio = audio;
    /** Whether the window has said it lost focus; kept even with the mute off, so turning it on mid-blur is honest. */
    this.away = false;
    this._off = [];
    if (typeof window === 'undefined' || typeof document === 'undefined') return;
    const on = (target, type, fn) => {
      target.addEventListener(type, fn);
      this._off.push(() => target.removeEventListener(type, fn));
    };
    on(window, 'blur', () => this._focus(false));
    on(window, 'focus', () => this._focus(true));
    on(document, 'visibilitychange', () => this._focus(document.visibilityState !== 'hidden'));
  }

  dispose() {
    for (const off of this._off) off();
    this._off.length = 0;
  }

  /** The master level that should be sounding now: silence while away and muting, else the slider. */
  target() {
    return this.away && SETTINGS.muteUnfocused ? 0 : SETTINGS.masterVolume;
  }

  _focus(here) {
    this.away = !here;
    // With the setting off a focus change does nothing at all - not even a
    // ramp to where the master already is, which would undo a level set from
    // outside the slider.
    if (!SETTINGS.muteUnfocused) return;
    const { master, context } = this.audio;
    if (!master || !context) return;
    // No cancel first: a ramp cut off mid-way would restart from the param's
    // intrinsic value (the old level) instead of from where it had got to.
    master.gain.setTargetAtTime(this.target(), context.currentTime, A.blurTimeConstant);
  }

  /**
   * The master slider. While the window is away and muting, the new level is
   * only remembered (`SETTINGS.masterVolume`, which the menu has already
   * written) and takes effect on refocus, rather than jumping to full volume
   * in a window nobody is listening to.
   */
  setMaster(value) {
    const { master, context } = this.audio;
    if (!master || !context) return;
    if (this.away && SETTINGS.muteUnfocused) return;
    // A ramp still approaching its target would otherwise carry on past a
    // value set under it.
    master.gain.cancelScheduledValues(context.currentTime);
    master.gain.value = value;
  }
}
