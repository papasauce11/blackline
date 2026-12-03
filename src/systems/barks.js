/**
 * BLACKLINE - systems/barks.js
 *
 * What the Warden says on her radio, and on which event (N2). `radiovoice.js`
 * makes the samples and `audio.js` owns the device; this is the only place
 * that knows which thing happening means which line, and it does nothing else.
 *
 * **A bark is what the body just did, not what the AI is doing.** It is read
 * off `ai:state` (the entry, with where it came from) and off the objective's
 * own events, never off the AI's fields: the AI is a system that imports more
 * than this does, and the event is the whole of the contract. SUSPICIOUS is
 * the first notice and INVESTIGATE is the walk to it, so one disturbance is
 * one "heard something" and not two; DEFEND and STUNNED say nothing. PATROL
 * speaks only on a *return* - an entry whose `from` is a state - because a
 * round beginning in PATROL is not a body going back on duty.
 *
 * **The site is named on the first beep, because that is when she hears it.**
 * The plant says which site; the beep is the Warden hearing the charge. So the
 * name is latched at the plant and spent by the first beep after it, and the
 * beeps behind that one are silent: a charge ticking is not a line a second
 * time. A round ending disarms it.
 *
 * **The log is the record, and it is written before the device is asked.** A
 * page with no audio device still decides to bark, so the check reads what was
 * decided (`played` is what the device said). A take advances with every
 * utterance of a line and starts again with the round, so a round replays its
 * own readings, which is also what lets the rendered buffer be kept: the same
 * (line, take) comes round again next round and costs nothing. **The log is
 * the round's**, so `match:init` empties it along with the takes and the rate
 * state (N4): nothing in the game reads it, but a reader that opened a new
 * round on the last one's words would be reading a record of nothing.
 *
 * **She is never a chatterbox, and the clock is the simulation's.** Two rules
 * hold her to a rate (`CONFIG.radio.barks.rate`): a line waits out its own
 * cooldown, and inside the minimum gap only a line that outranks the last one
 * is said. The seconds are summed off `sim:step`, never read from a wall
 * clock, so a replay and a check read the same seconds and a slow machine does
 * not make her chattier. A suppressed bark is dropped and not queued (it is
 * what the body just did, and late it is a lie), and the drop is recorded in
 * `drops` because a bark nobody can see suppressed is a bark nobody can hold
 * to a rate.
 *
 * Layering (Section 3.1): imports config, aistate and radiovoice.
 */

import { CONFIG } from '../config.js';
import { AI_STATE } from './aistate.js';
import { synthesiseLine } from './radiovoice.js';

const B = CONFIG.radio.barks;

/** Which state a body has just entered, and what it says about it. A state with no line says nothing. */
export const BARK_FOR_STATE = {
  [AI_STATE.ENGAGE]: 'contact',
  [AI_STATE.SEARCH]: 'lost',
  [AI_STATE.SUSPICIOUS]: 'heard',
  [AI_STATE.PATROL]: 'onDuty',
};

/** The line the charge's first beep says, with the site's name where its `%s` is. */
export const SITE_LINE = 'site';

/** The last this many utterances are kept; a long round does not grow it forever. */
export const LOG_CAP = 32;

export class Barks {
  /**
   * @param {object} options
   * @param {import('../emitter.js').Emitter} options.emitter
   * @param {import('./audio.js').AudioSystem} options.audio
   * @param {object} options.warden whoever speaks; its `position` is where
   */
  constructor({ emitter, audio, warden }) {
    this.emitter = emitter;
    this.audio = audio;
    this.warden = warden;
    /** @type {{line:string, take:number, at:number, text:string, position:{x:number,y:number,z:number}, played:boolean}[]} */
    this.log = [];
    /** Simulated seconds since the round began, summed off `sim:step`. */
    this.seconds = 0;
    /** @type {{line:string, at:number, reason:'cooldown'|'gap'}[]} Every bark the rate rules held back. */
    this.drops = [];
    this._saidAt = new Map();
    this._lastAt = -Infinity;
    this._lastPriority = -Infinity;
    this._takes = new Map();
    this._rendered = new Map();
    /** The site the charge is on until its first beep has been heard; null when nothing is armed. */
    this._site = null;
    this._unsubscribe = [];
    const on = (event, handler) => this._unsubscribe.push(emitter.on(event, handler));

    on('sim:step', (dt) => { this.seconds += dt; });
    on('ai:state', (event) => {
      const line = BARK_FOR_STATE[event.to];
      if (!line) return;
      if (event.to === AI_STATE.PATROL && (event.from === undefined || event.from === AI_STATE.PATROL)) return;
      this._say(line, CONFIG.radio.lines[line].text);
    });
    on('objective:planted', (event) => { this._site = event.site; });
    on('objective:beep', () => {
      if (this._site === null) return;
      const site = this._site;
      this._site = null;
      this._say(SITE_LINE, CONFIG.radio.lines[SITE_LINE].text.replace('%s', site));
    });
    const disarm = () => { this._site = null; };
    on('objective:round-end', disarm);
    on('objective:intermission', disarm);
    on('match:init', () => {
      disarm();
      this._takes.clear();
      this.log.length = 0;
      this.seconds = 0;
      this._saidAt.clear();
      this._lastAt = -Infinity;
      this._lastPriority = -Infinity;
      this.drops.length = 0;
    });
  }

  dispose() {
    for (const off of this._unsubscribe) off();
    this._unsubscribe.length = 0;
  }

  /** The rank and the wait this line is held to; a line with no row is unranked and unheld. */
  _rateFor(line) {
    return B.rate.lines[line] || { priority: 0, cooldownSeconds: 0 };
  }

  /** Why this line may not be said now, or null. Order matters: its own wait first, then the gap. */
  _suppress(line) {
    const spec = this._rateFor(line);
    const said = this._saidAt.get(line);
    if (said !== undefined && this.seconds - said < spec.cooldownSeconds) return 'cooldown';
    if (this.seconds - this._lastAt < B.rate.minGapSeconds && spec.priority <= this._lastPriority) return 'gap';
    return null;
  }

  /** Decide, log, then ask the device: the log does not depend on there being one. */
  _say(line, text) {
    const reason = this._suppress(line);
    if (reason) {
      this.drops.push({ line, at: this.seconds, reason });
      if (this.drops.length > LOG_CAP) this.drops.shift();
      return;
    }
    this._saidAt.set(line, this.seconds);
    this._lastAt = this.seconds;
    this._lastPriority = this._rateFor(line).priority;
    const take = this._takes.get(line) || 0;
    this._takes.set(line, take + 1);
    const at = this.warden.position;
    const entry = { line, take, at: this.seconds, text, position: { x: at.x, y: at.y, z: at.z }, played: false };
    this.log.push(entry);
    if (this.log.length > LOG_CAP) this.log.shift();
    entry.played = this._play(line, take, entry.position);
    this.emitter.emit('bark', { line, text, position: { ...entry.position }, seconds: B.subtitleSeconds });
  }

  _play(line, take, position) {
    const audio = this.audio;
    if (!audio || !audio.enabled || !audio.context) return false;
    const rate = audio.context.sampleRate;
    const key = `${line}:${take}:${rate}`;
    let samples = this._rendered.get(key);
    if (!samples) {
      samples = synthesiseLine(line, rate, take);
      this._rendered.set(key, samples);
    }
    return audio.playSamples(samples, position, B.bus);
  }
}

export function createBarks(options) {
  return new Barks(options);
}
