/**
 * BLACKLINE — systems/audio.js
 *
 * Every sound in the game, synthesized (Section 14). No files, no fetches.
 *
 * Layering (Section 3.1): imports config only, and is driven by the emitter the
 * composition root hands it. It listens; nothing calls into it directly except
 * the frame loop and the unlock.
 *
 * Two constraints shape it:
 *
 *  - **Autoplay** (Section 15). An `AudioContext` created before a user gesture
 *    starts suspended and every sound is silently dropped. `unlock()` is
 *    therefore the only thing that builds the graph, and it is wired to the
 *    first real gesture rather than to boot.
 *  - **No leaks.** Web Audio nodes are garbage only once they have stopped and
 *    been disconnected. Every voice registers itself, releases on `onended`,
 *    and the count is asserted back to zero.
 */

import { CONFIG, SETTINGS, mulberry32 } from '../config.js';
import { openDeviceJournal } from './audiodevice.js';
import { SOUND_BUILDERS } from './audiosounds.js';
import { Ambience } from './ambience.js';
import { occlusionFor } from './occlusion.js';
import { Ear } from './ear.js';
import { RoomVerb } from './roomverb.js';
import { Mixer } from './mixer.js';

const A = CONFIG.audio;
/** Seed of the offline render's noise texture, so a rendered sound is the same samples every time. */
const RENDER_NOISE_SEED = 0x53414d50; // "SAMP"

/** Beyond this many simultaneous voices, new one-shots are dropped. */
const VOICE_CAP = 24;

/** Gives up the rest of this task and takes the next, as `AutoSuite.yieldTask()` does: a timer would be a second one in `src/` (F13). */
function nextTask() {
  return new Promise((resolve) => {
    const channel = new MessageChannel();
    channel.port1.onmessage = () => { channel.port1.close(); resolve(); };
    channel.port2.postMessage(0);
  });
}

/** What `renderBound` answers when the wall clock won the race, which no `AudioBuffer` can be. */
const GAVE_UP = Symbol('gave up');

/**
 * Resolves GAVE_UP once `ms` of wall clock have passed, checked a task at a time.
 * The loop is cancelled (`wait.over`) the moment the render settles, and that is
 * not a nicety: every healthy render would otherwise leave a task-queue spinner
 * behind it for the whole bound, and a suite renders hundreds of times in one
 * page, starving the very tasks (`yieldTask`, the watchdog's heartbeat) whose
 * silence this bound exists to explain.
 */
async function renderBound(ms, wait) {
  const start = performance.now();
  while (!wait.over && performance.now() - start < ms) await nextTask();
  return GAVE_UP;
}

export class AudioSystem {
  /**
   * @param {object} options
   * @param {object} options.emitter
   * @param {object} [options.listener] object with a `position` to spatialise from
   * @param {object} [options.map] the map the bed is for (I1): its id and its rooms; its collision is what a wall is (I5)
   * @param {object} [options.warden] the Warden's body, so its reload sounds where it stands (I5)
   * @param {object} [options.torch] the Warden's torch, or null on a map without one (I5)
   * @param {() => string} [options.role] which body the human is on; the Shade if not said
   */
  constructor({ emitter, listener, map, warden, torch, role }) {
    this.emitter = emitter;
    this.listener = listener || null;
    this.map = map || null;
    this.warden = warden || null;
    this.torch = torch || null;
    this.role = role || null;
    /** The human's ear (I5, I7): where a wall is asked from, and where the live listener stands. */
    this._hears = new Ear();
    /** The torch's beam, whose origin is where its click sounds. */
    this._beamAt = { x: 0, y: 0, z: 0, dx: 0, dy: 0, dz: 0 };
    /** Set while `renderOffline` runs: who is listening to the render, if anybody (I5). */
    this._rendering = null;
    /** Wall-clock bound on one offline render (I9). CONFIG is frozen, so a check that needs the bound to bite sets it here. */
    this.renderBoundMs = A.renderBoundMs;
    /** The map's looping bed (I1), started with the graph; not a voice, so `reset()` leaves it playing. */
    this.ambience = null;
    /** The room's tail off the sfx bus (I3): a parallel send, so `reset()` leaves it and the dry path never knows it is there. */
    this.roomverb = null;

    this.context = null;
    /** The device's own account of itself, opened with the context (H35). */
    this.device = null;
    this.master = null;
    this.buses = null;
    this.voices = new Set();
    this.played = 0;
    this.dropped = 0;
    this.enabled = true;

    this._noiseBuffer = null;
    this._tension = null;
    this._unsubscribe = [];
    this._subscribe();
    this.mixer = new Mixer(this);
  }

  // -------------------------------------------------------------------------
  // Lifecycle
  // -------------------------------------------------------------------------

  /**
   * Build the graph. Called from the first user gesture (Section 15: "Audio
   * blocked by autoplay policy — initialise AudioContext on the menu Play
   * click"), and safe to call again.
   */
  unlock() {
    if (this.context) {
      if (this.context.state === 'suspended') this.context.resume();
      return this.context;
    }
    const Ctor = typeof AudioContext !== 'undefined'
      ? AudioContext
      : (typeof webkitAudioContext !== 'undefined' ? webkitAudioContext : null);
    if (!Ctor) return null;

    const context = new Ctor();
    this.context = context;
    this.device = openDeviceJournal(context);

    // One master, three buses (Section 14).
    this.master = context.createGain();
    this.master.gain.value = A.masterGain;
    this.master.connect(context.destination);

    this.buses = {};
    for (const name of ['sfx', 'ambience', 'ui']) {
      const gain = context.createGain();
      // The design gain times the player's mixer (I4).
      gain.gain.value = A.busGain[name] * SETTINGS[A.busSetting[name]];
      gain.connect(this.master);
      this.buses[name] = gain;
    }

    // One second of white noise, shared by every noise-based voice.
    const frames = Math.floor(context.sampleRate);
    const buffer = context.createBuffer(1, frames, context.sampleRate);
    const data = buffer.getChannelData(0);
    // Deliberately Math.random: this is a one-off audio texture with no
    // gameplay meaning, and Section 2's ban exists so gameplay is reproducible
    // from a seed. Drawing it from the seeded stream would burn 44100 values
    // and change every downstream draw.
    for (let i = 0; i < frames; i++) data[i] = Math.random() * 2 - 1;
    this._noiseBuffer = buffer;

    if (this.map) {
      // The room a bed swells in is the human's, as the ear is (I7): a human Warden hears his own room, not the Shade's.
      const audio = this;
      this.ambience = new Ambience({ audio: this, mapId: this.map.id, rooms: this.map.rooms, listener: { get position() { const body = audio._human(); return body ? body.position : null; } } });
      this.ambience.start();
      this.roomverb = new RoomVerb({ audio: this, rooms: this.map.rooms });
      this.roomverb.start();
    }

    if (this.context.state === 'suspended') this.context.resume();
    return context;
  }

  /**
   * What the one device context says about itself, or null before the unlock:
   * the page's half of the stamp `scripts/suite.mjs` puts on a console error
   * (H35). `tests/audiodevice.js` is what reads it.
   */
  deviceReport() {
    return this.device ? this.device.report() : null;
  }

  setMasterVolume(value) {
    this.mixer.setMaster(value);
  }

  /** One bus's slider (I4): `value` multiplies the bus's design gain, so 1 is the mix the game was tuned at. */
  setBusVolume(name, value) {
    if (this.buses && this.buses[name]) this.buses[name].gain.value = A.busGain[name] * value;
  }

  /**
   * Render one sound to samples instead of to speakers.
   *
   * Nobody has ever heard this game. The suite could prove a voice started and
   * that it was released, which is the difference between a graph that exists
   * and a graph that makes the right noise — a builder with its envelope
   * inverted or its frequency an order of magnitude out passes every one of
   * those checks. Rendering it offline gives the samples themselves, so
   * duration, envelope shape, level and rough pitch can be held against what
   * Section 14 describes.
   *
   * It is not hearing it. It is a great deal more than counting voices.
   *
   * @param {string} name a Section 14 builder
   * @param {number} seconds how long to render
   * @param {string} [surface] the floor class a footstep recipe sounds (I2); none is concrete
   * @param {{at: object, ear: object}} [where] a source and the ear that hears it (I5). Without
   *   it a render is the recipe alone at the origin, and no wall is asked about: the origin is an
   *   instrument's place, not one on the map, and the live listener is wherever the Shade is, so
   *   an answer taken between them would change what a recipe measures from run to run.
   * @returns {Promise<AudioBuffer|null>} null for an unknown sound, no constructor, or a render
   *   that had not finished after `renderBoundMs` (I9): this machine's audio device has been
   *   measured leaving a context unfed while it reads `running`, and an unbounded await here holds
   *   the whole suite. The abandoned render may still settle afterwards, into nothing; that is
   *   the price of not waiting for it.
   */
  async renderOffline(name, seconds, surface, where) {
    const Ctor = typeof OfflineAudioContext !== 'undefined' ? OfflineAudioContext : null;
    if (!Ctor || !AudioSystem.BUILDERS[name]) return null;

    const rate = 44100;
    const offline = new Ctor(1, Math.ceil(rate * seconds), rate);

    // The second master and buses below are at the design gains and never read
    // the player's mixer (I4): every audio check measures a recipe through here,
    // and a slider must not be able to move a check's reading.
    //
    // Swap the whole graph onto the offline context for the duration. The
    // builders are untouched — the point is to render exactly what plays, not
    // a re-implementation of it.
    const live = {
      context: this.context, master: this.master, buses: this.buses,
      noise: this._noiseBuffer, voices: this.voices, enabled: this.enabled,
    };

    this.context = offline;
    this.master = offline.createGain();
    this.master.gain.value = A.masterGain;
    this.master.connect(offline.destination);
    this.buses = {};
    for (const bus of ['sfx', 'ambience', 'ui']) {
      const gain = offline.createGain();
      gain.gain.value = A.busGain[bus];
      gain.connect(this.master);
      this.buses[bus] = gain;
    }
    const frames = Math.floor(rate);
    const buffer = offline.createBuffer(1, frames, rate);
    const data = buffer.getChannelData(0);
    // The same texture every render, from a private generator that is not the
    // game's stream (unlock() draws its live texture from Math.random; see the
    // note there). This is an instrument: a check that compares two rendered
    // sounds must compare the sounds, not two draws of noise. The Warden's
    // footstep peaked at 0.049 against the Shade's 0.050 on one run and above
    // it on the next, with nothing changed but the noise.
    const next = mulberry32(RENDER_NOISE_SEED);
    for (let i = 0; i < frames; i++) data[i] = next() * 2 - 1;
    this._noiseBuffer = buffer;
    this.voices = new Set();
    this.enabled = true;
    this._rendering = { ear: where ? where.ear : null };
    if (where) {
      // The render's listener stands at the ear, so equal distances are equal levels.
      offline.listener.positionX.value = where.ear.x;
      offline.listener.positionY.value = where.ear.y;
      offline.listener.positionZ.value = where.ear.z;
    }

    let rendered = null;
    try {
      const at = where ? where.at : { x: 0, y: 0, z: 0 };
      AudioSystem.BUILDERS[name].call(this, { x: at.x, y: at.y, z: at.z, surface });
      const wait = { over: false };
      let raced;
      try {
        raced = await Promise.race([offline.startRendering(), renderBound(this.renderBoundMs, wait)]);
      } finally {
        wait.over = true;
      }
      rendered = raced === GAVE_UP ? null : raced;
    } finally {
      this.context = live.context;
      this.master = live.master;
      this.buses = live.buses;
      this._noiseBuffer = live.noise;
      this.voices = live.voices;
      this.enabled = live.enabled;
      this._rendering = null;
    }
    return rendered;
  }

  /** Stop everything and drop the graph. Used at teardown and between matches. */
  reset() {
    for (const voice of [...this.voices]) {
      try {
        voice.stop();
      } catch (error) {
        /* already stopped */
      }
    }
    this.voices.clear();
    this._stopTension();
  }

  dispose() {
    this.mixer.dispose();
    for (const off of this._unsubscribe) off();
    this._unsubscribe.length = 0;
    this.reset();
    if (this.ambience) this.ambience.stop();
    this.ambience = null;
    if (this.roomverb) this.roomverb.stop();
    this.roomverb = null;
    // Said before the close, so the journal can tell a `closed` state the game
    // asked for from one the device entered on its own (H35).
    if (this.device) this.device.closing();
    if (this.context) this.context.close();
    this.context = null;
  }

  // -------------------------------------------------------------------------
  // Event wiring — audio never reaches into another system (Section 3.1)
  // -------------------------------------------------------------------------

  _subscribe() {
    if (!this.emitter) return;
    const on = (event, handler) => this._unsubscribe.push(this.emitter.on(event, handler));

    on('noise', (event) => {
      switch (event.type) {
        case 'footstep':
          this.footstep(event.source, event);
          break;
        case 'landing':
          this.play('landing', event);
          break;
        case 'light-destroyed':
          this.play('lightBreak', event);
          break;
        default:
          break;
      }
    });
    on('combat:shot', (event) => this.play('gunfire', event.origin));
    on('combat:knife', () => this.play('knifeSwing', this._listenerPosition()));
    on('combat:takedown', (event) => this.play('takedown', event.at));
    // I5: the human's own reload is in their hands; the AI Warden's is wherever it stands.
    on('combat:reload', () => {
      if (!this.warden || (this.role && this.role() === 'warden')) this.play('reload', this._listenerPosition());
      else this.play('wardenReload', this.warden.position);
    });
    // I5: only a human Warden's key reaches here (the AI's torch is on all round), and
    // only a map with a torch has one to click.
    on('torch:toggle', () => {
      if (this.torch && this.warden) this.play('torchClick', this.torch.beam(this._beamAt));
    });
    // B2: a failed climb is never silent. The controller says where the hands hit.
    on('shade:scuff', (event) => this.play('scuff', event));

    // The rest of the Section 14 table. Each of these had a builder and no
    // trigger, which sounds exactly like a builder that does not exist.
    on('gadget:detonate', (event) => {
      if (event.type === 'smoke') this.play('smoke', event.at);
      else if (event.type === 'flashbang') this.play('flashbang', event.at);
      else this.play('grenade', event.at);
    });
    on('gadget:taser', () => this.play('taser', this._listenerPosition()));
    on('gadget:alarm', (event) => this.play('alarm', event.at));
    // Section 14: "interval shortening as the detonation timer runs down".
    // Objective owns the interval; this only sounds it.
    on('objective:beep', (event) => this.play('plantBeep', event.at));
  }

  _listenerPosition() {
    return this._ear() || { x: 0, y: 0, z: 0 };
  }

  /** The body the human drives (I7): the Warden when the role says so, the Shade otherwise. */
  _human() {
    return this.warden && this.role && this.role() === 'warden' ? this.warden : this.listener;
  }

  /** Where the listener hears from (I5, I7): the human's body lifted to the head, or whoever `renderOffline` was told; null if nobody. */
  _ear() {
    return this._rendering ? this._rendering.ear : this._hears.on(this._human());
  }

  // -------------------------------------------------------------------------
  // Per-frame
  // -------------------------------------------------------------------------

  /**
   * @param {number} dt wall delta
   * @param {object} state
   * @param {number} [state.detectionAccumulator] drives the tension pad
   * @param {object} [state.camera] the camera the frame is drawn with: the listener faces where it does (I7)
   */
  step(dt, state = {}) {
    if (!this.context) return;

    // The device journal's one mark (H54). The journal keeps no clock of its
    // own and the shape of what the device loses can only be seen by somebody
    // who looks repeatedly, so the frame that is already here does the looking
    // - `main.js` drives this on the wall delta. What a mark can prove, and
    // why a gap between two of them proves nothing, is systems/audiodevice.js.
    if (this.device) this.device.sample();
    if (this.ambience) this.ambience.step();
    this._hears.place(this.context.listener, this._human(), state.camera);
    if (this.roomverb) { const body = this._human(); this.roomverb.update(body && body.position); }

    // Section 14: a low sine pad that fades in as the accumulator rises above
    // 50. It is the one sound that is not spatialised, because it is telling
    // the player about the AI's mind, not about a place.
    const accumulator = state.detectionAccumulator || 0;
    const target = accumulator > A.tension.threshold
      ? Math.min(1, (accumulator - A.tension.threshold) / (CONFIG.ai.accumulatorMax - A.tension.threshold)) * A.tension.maxGain
      : 0;

    if (target > 0 && !this._tension) this._startTension();
    if (this._tension) {
      const gain = this._tension.gain.gain;
      gain.setTargetAtTime(target, this.context.currentTime, A.tension.fadeTime);
      if (target === 0 && gain.value < 0.001) this._stopTension();
    }
  }

  _startTension() {
    const context = this.context;
    const osc = context.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = A.tension.freq;
    const gain = context.createGain();
    gain.gain.value = 0;
    osc.connect(gain).connect(this.buses.ambience);
    osc.start();
    this._tension = { osc, gain };
  }

  _stopTension() {
    if (!this._tension) return;
    try {
      this._tension.osc.stop();
    } catch (error) {
      /* already stopped */
    }
    this._tension.osc.disconnect();
    this._tension.gain.disconnect();
    this._tension = null;
  }

  // -------------------------------------------------------------------------
  // Voice plumbing
  // -------------------------------------------------------------------------

  /**
   * A destination for a one-shot: a panner on the sfx bus, or the bus itself
   * for UI. Section 14: everything is spatialised except UI and the pad.
   */
  _destination(bus, position) {
    if (bus === 'ui' || !position) return this.buses[bus];
    const panner = this.context.createPanner();
    panner.panningModel = 'HRTF';
    panner.distanceModel = 'inverse';
    panner.refDistance = A.panner.refDistance;
    panner.maxDistance = A.panner.maxDistance;
    panner.rolloffFactor = A.panner.rolloffFactor;
    panner.positionX.value = position.x || 0;
    panner.positionY.value = position.y || 0;
    panner.positionZ.value = position.z || 0;
    const heard = occlusionFor(this.map && this.map.collision, this._ear(), position);
    if (heard.blocked) {
      // Through a wall (I5): panner, lowpass, level, bus. Left on the panner so
      // `_track` can tear it down with the voice and a check can see it.
      const filter = this.context.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = heard.cutoff;
      const level = this.context.createGain();
      level.gain.value = heard.gain;
      panner.connect(filter).connect(level).connect(this.buses[bus]);
      panner.occlusion = { filter, level };
    } else {
      panner.connect(this.buses[bus]);
    }
    return panner;
  }

  /** Register a source so the voice count is honest and cleanup is guaranteed. */
  _track(source, chain) {
    if (this.voices.size >= VOICE_CAP) {
      this.dropped++;
      return false;
    }
    this.voices.add(source);
    this.played++;
    source.onended = () => {
      this.voices.delete(source);
      try {
        source.disconnect();
        for (const node of chain) {
          node.disconnect();
          if (node.occlusion) {
            node.occlusion.filter.disconnect();
            node.occlusion.level.disconnect();
          }
        }
      } catch (error) {
        /* already torn down */
      }
    };
    return true;
  }

  _noiseSource() {
    const source = this.context.createBufferSource();
    source.buffer = this._noiseBuffer;
    source.loop = true;
    return source;
  }

  // -------------------------------------------------------------------------
  // The sounds (Section 14)
  // -------------------------------------------------------------------------

  /** Shade footsteps are silent when crouched — the noise field says so too. */
  footstep(source, position) {
    if (source === 'warden') return this.play('wardenFootstep', position);
    return this.play('shadeFootstep', position);
  }

  /**
   * @param {string} name one of the entries below
   * @param {object} [position] world position, omitted for UI
   * @returns {boolean} whether a voice actually started
   */
  play(name, position) {
    if (!this.enabled || !this.context) return false;
    const builder = this._builders[name];
    if (!builder) return false;
    return builder.call(this, position) === true;
  }

  get _builders() {
    return AudioSystem.BUILDERS;
  }

  /** Shared shape: a noise burst through a filter with an envelope. */
  _noiseBurst(position, { bus = 'sfx', filterType, frequency, duration, gain, sweepTo, delay = 0 }) {
    const context = this.context;
    const at = context.currentTime + delay;
    const source = this._noiseSource();
    const filter = context.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.value = frequency;
    if (sweepTo !== undefined) {
      filter.frequency.setValueAtTime(frequency, at);
      filter.frequency.exponentialRampToValueAtTime(Math.max(20, sweepTo), at + duration);
    }
    const envelope = context.createGain();
    envelope.gain.setValueAtTime(gain, at);
    envelope.gain.exponentialRampToValueAtTime(0.0001, at + duration);

    const destination = this._destination(bus, position);
    source.connect(filter).connect(envelope).connect(destination);
    if (!this._track(source, [filter, envelope, destination])) return false;
    source.start(at);
    source.stop(at + duration);
    return true;
  }

  _tone(position, { bus = 'sfx', type = 'sine', frequency, duration, gain, sweepTo, delay = 0 }) {
    const context = this.context;
    const at = context.currentTime + delay;
    const osc = context.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(frequency, at);
    if (sweepTo !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, sweepTo), at + duration);
    }
    const envelope = context.createGain();
    envelope.gain.setValueAtTime(gain, at);
    envelope.gain.exponentialRampToValueAtTime(0.0001, at + duration);

    const destination = this._destination(bus, position);
    osc.connect(envelope).connect(destination);
    if (!this._track(osc, [envelope, destination])) return false;
    osc.start(at);
    osc.stop(at + duration);
    return true;
  }
}

/**
 * The Section 14 recipes, which live in their own module since H51 - this
 * file was at 589 of the 600 a module may be. `AudioSystem.BUILDERS` is still
 * the name they are reached through, so the three call sites above and
 * `tests/audio.js`'s enumeration are unchanged, and `audiocontext.js` holds a
 * clause that the table is there rather than back here.
 */
AudioSystem.BUILDERS = SOUND_BUILDERS;

export function createAudio(options) {
  return new AudioSystem(options);
}
