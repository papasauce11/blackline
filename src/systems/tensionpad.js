/**
 * BLACKLINE - systems/tensionpad.js
 *
 * Section 14's tension pad: a low sine on the ambience bus that fades in as
 * the AI's detection accumulator rises past `CONFIG.audio.tension.threshold`.
 * It is the one sound that is not spatialised, because it is telling the
 * player about the AI's mind, not about a place.
 *
 * **Why it is its own module.** `systems/audio.js` came to 602 of the 600
 * lines `no-source-file-outside-config-is-over-600-lines` allows when the
 * staged line (I3, I4, I7) was replayed onto I9a (2026-11-30), and H149 is to
 * work in that file's offline render next. The pad is the seam with the fewest
 * wires - three nodes, one number in, nothing out - and moves whole, its code
 * unchanged. `AudioSystem` keeps `_tension`, `_startTension` and `_stopTension`
 * as the names `tests/audio.js` reaches it by.
 *
 * Layering (Section 3.1): imports config only.
 */

import { CONFIG } from '../config.js';

const A = CONFIG.audio;

export class TensionPad {
  /** @param {{context: AudioContext, buses: object}} audio the live system, read when the pad starts and not before */
  constructor(audio) {
    this.audio = audio;
    /** `{ osc, gain }` while the pad sounds, else null. */
    this.nodes = null;
  }

  /** Ease toward the level the accumulator asks for: started when first wanted, stopped once it has faded out. */
  update(accumulator) {
    const target = accumulator > A.tension.threshold
      ? Math.min(1, (accumulator - A.tension.threshold) / (CONFIG.ai.accumulatorMax - A.tension.threshold)) * A.tension.maxGain
      : 0;

    if (target > 0 && !this.nodes) this.start();
    if (this.nodes) {
      const gain = this.nodes.gain.gain;
      gain.setTargetAtTime(target, this.audio.context.currentTime, A.tension.fadeTime);
      if (target === 0 && gain.value < 0.001) this.stop();
    }
  }

  start() {
    const context = this.audio.context;
    const osc = context.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = A.tension.freq;
    const gain = context.createGain();
    gain.gain.value = 0;
    osc.connect(gain).connect(this.audio.buses.ambience);
    osc.start();
    this.nodes = { osc, gain };
  }

  stop() {
    if (!this.nodes) return;
    try {
      this.nodes.osc.stop();
    } catch (error) {
      /* already stopped */
    }
    this.nodes.osc.disconnect();
    this.nodes.gain.disconnect();
    this.nodes = null;
  }
}
