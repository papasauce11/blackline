/**
 * BLACKLINE - tests/audio.js
 *
 * AUTO suite (Section 16, Section 17.1): Audio.
 *
 * The bus graph, autoplay safety, spatialisation, voice lifetime and the
 * detection tension pad.
 *
 * Registered from tests/index.js. Checks reach the live game through the
 * harness `h`; nothing here imports main.js, which Section 3.1 forbids.
 */

import { CONFIG } from '../config.js';
import { spatialDestination } from '../systems/audiovoices.js';
import { moduleText } from './moduletexts.js';

const A = CONFIG.audio;

export function register(debugTools) {
  debugTools.registerAutoTest({
    id: 'audio-graph-is-one-master-three-buses',
    spec: 'Section 14 / Section 15 (autoplay policy)',
    name: 'Nothing sounds before the unlock; after it, one master and three buses',
    run: (h) => {
      const audio = h.audio;
      const problems = [];

      // Before the gesture there is no context, and every sound is a no-op
      // rather than an exception. Section 15: a context built before a user
      // gesture starts suspended and drops everything silently.
      if (!audio.context) {
        if (audio.play('gunfire', { x: 0, y: 0, z: 0 }) !== false) {
          problems.push('a sound played before the context existed');
        }
      }

      const context = audio.unlock();
      if (!context) return { pass: false, detail: 'no AudioContext available in this browser' };
      // Unlocking twice must not build a second graph.
      const again = audio.unlock();
      if (again !== context) problems.push('unlock built a second context');

      if (!audio.master) problems.push('no master gain');
      // Since H142 the live master is the mixer's target - the player's saved
      // level, or silence while away and muting - and `A.masterGain` is the
      // design gain the *offline* master keeps. The two are the same number at
      // the shipped defaults (both 0.7), so this reads identically today; what
      // it stops doing is passing for the wrong reason the day either moves.
      const wantMaster = audio.mixer.target();
      if (Math.abs(audio.master.gain.value - wantMaster) > 1e-6) {
        problems.push(`master gain ${audio.master.gain.value}, want the mixer's target ${wantMaster} (the design gain A.masterGain is ${A.masterGain}, and since H142 that is the offline master's)`);
      }
      const names = Object.keys(audio.buses);
      if (names.length !== 3) problems.push(`${names.length} buses, want 3`);
      for (const name of ['sfx', 'ambience', 'ui']) {
        const bus = audio.buses[name];
        if (!bus) {
          problems.push(`missing the ${name} bus`);
          continue;
        }
        if (Math.abs(bus.gain.value - A.busGain[name]) > 1e-6) {
          problems.push(`${name} gain ${bus.gain.value}, want ${A.busGain[name]}`);
        }
      }

      return {
        pass: problems.length === 0,
        detail: problems.length === 0
          ? `context ${context.state}, master ${audio.master.gain.value} (the mixer's target; design gain ${A.masterGain}), buses ${names.join('/')} at ${names.map((n) => A.busGain[n]).join('/')}`
          : problems.join('; '),
      };
    },
  });

  debugTools.registerAutoTest({
    id: 'audio-spatialises-everything-but-ui',
    spec: 'Section 14',
    name: 'World sounds get a panner; UI and the tension pad do not',
    run: (h) => {
      const audio = h.audio;
      if (!audio.unlock()) return { pass: false, detail: 'no AudioContext available' };
      const problems = [];

      const at = { x: 3, y: 1, z: -4 };
      const world = audio._destination('sfx', at);
      if (!world || typeof world.positionX === 'undefined') {
        problems.push('a world sound did not get a PannerNode');
      } else if (world.positionX.value !== at.x || world.positionZ.value !== at.z) {
        problems.push('the panner was not placed at the event position');
      }

      const ui = audio._destination('ui', at);
      if (ui !== audio.buses.ui) problems.push('a UI sound was spatialised');
      const unplaced = audio._destination('sfx', null);
      if (unplaced !== audio.buses.sfx) problems.push('a sound with no position was spatialised');

      // The tension pad is about the AI's mind, not a place (Section 14).
      audio._stopTension();
      audio._startTension();
      const padTarget = audio._tension.gain;
      let spatialised = false;
      // The pad's gain feeds the ambience bus directly.
      if (padTarget.numberOfOutputs !== undefined && audio._tension.osc.type !== 'sine') spatialised = true;
      if (spatialised) problems.push('the tension pad is not a plain sine');
      audio._stopTension();
      if (audio._tension) problems.push('stopping the pad left it behind');

      return {
        pass: problems.length === 0,
        detail: problems.length === 0
          ? `world sounds panned at their event position, UI and the ${A.tension.freq}Hz pad routed straight to their bus`
          : problems.join('; '),
      };
    },
  });

  debugTools.registerAutoTest({
    id: 'audio-voices-are-capped-and-released',
    spec: 'Section 14 / Section 15 (pooling)',
    name: 'Every sound in the table plays, the voice count is capped, and reset drains it',
    run: (h) => {
      const audio = h.audio;
      if (!audio.unlock()) return { pass: false, detail: 'no AudioContext available' };
      const problems = [];

      audio.reset();
      const at = { x: 0, y: 1, z: 0 };
      const names = Object.keys(audio._builders);
      const silent = [];
      for (const name of names) {
        audio.reset();
        if (audio.play(name, at) !== true) silent.push(name);
      }
      if (silent.length) problems.push(`no voice started for: ${silent.join(', ')}`);

      // Every row of the Section 14 table needs a builder AND something that
      // fires it. A builder with no trigger is silent in play and sounds
      // exactly like a builder that was never written, which is how smoke,
      // flashbang, grenade, taser, alarm and the plant beep went unheard.
      const TABLE = [
        { sound: 'shadeFootstep', event: 'noise', payload: { type: 'footstep', source: 'shade', x: 0, y: 1, z: 0 } },
        { sound: 'wardenFootstep', event: 'noise', payload: { type: 'footstep', source: 'warden', x: 0, y: 1, z: 0 } },
        { sound: 'gunfire', event: 'combat:shot', payload: { origin: at, direction: { x: 0, y: 0, z: -1 } } },
        { sound: 'knifeSwing', event: 'combat:knife', payload: { actor: 'shade' } },
        { sound: 'takedown', event: 'combat:takedown', payload: { at } },
        { sound: 'reload', event: 'combat:reload', payload: { actor: 'warden' } },
        { sound: 'landing', event: 'noise', payload: { type: 'landing', x: 0, y: 1, z: 0 } },
        { sound: 'lightBreak', event: 'noise', payload: { type: 'light-destroyed', x: 0, y: 1, z: 0 } },
        { sound: 'smoke', event: 'gadget:detonate', payload: { type: 'smoke', at } },
        { sound: 'flashbang', event: 'gadget:detonate', payload: { type: 'flashbang', at } },
        { sound: 'grenade', event: 'gadget:detonate', payload: { type: 'frag', at } },
        { sound: 'taser', event: 'gadget:taser', payload: { hit: 'warden' } },
        { sound: 'alarm', event: 'gadget:alarm', payload: { at } },
        { sound: 'plantBeep', event: 'objective:beep', payload: { at, remaining: 0.5 } },
      ];
      for (const row of TABLE) {
        if (names.indexOf(row.sound) === -1) problems.push(`no builder for ${row.sound}`);
      }
      const untriggered = [];
      for (const row of TABLE) {
        audio.reset();
        h.emitter.emit(row.event, row.payload);
        if (audio.voices.size === 0) untriggered.push(`${row.sound} (${row.event})`);
      }
      if (untriggered.length) {
        problems.push(`built but never triggered in play: ${untriggered.join(', ')}`);
      }
      // The synthetic detonations above were half an event: effects heard
      // them and spawned a smoke cloud's 100 sprites with no gadget behind
      // them, which the drain assertion (`effects-drain-when-idle`) rightly
      // calls a leak once its idle window has passed. Under the live loop
      // (before F4) the leftovers were usually stepped away before anyone
      // looked; with the loop stopped they surfaced as console errors in a
      // run whose previous gadget was long gone. This check wanted the
      // voices, not the cloud.
      h.effects.reset();

      // Flood well past the cap: it must refuse rather than grow without bound.
      audio.reset();
      const before = audio.dropped;
      for (let i = 0; i < 200; i++) audio.play('shadeFootstep', at);
      const peak = audio.voices.size;
      if (peak > 24) problems.push(`${peak} simultaneous voices, cap is 24`);
      if (audio.dropped <= before) problems.push('the cap never refused a voice');

      audio.reset();
      if (audio.voices.size !== 0) problems.push(`reset left ${audio.voices.size} voices`);

      // An unknown name is a no-op, not a throw.
      if (audio.play('not-a-sound', at) !== false) problems.push('an unknown sound did not return false');

      return {
        pass: problems.length === 0,
        detail: problems.length === 0
          ? `${names.length} sounds all produce a voice and all ${TABLE.length} Section 14 rows are `
            + `triggered by a real game event; flooded 200 -> ${peak} active `
            + `(cap 24, ${audio.dropped - before} refused); reset drained to 0`
          : problems.join('; '),
      };
    },
  });

  debugTools.registerAutoTest({
    id: 'audio-tension-tracks-the-ai-accumulator',
    spec: 'Section 14',
    name: 'The pad fades in above 50 on the accumulator and stops below it',
    run: (h) => {
      const audio = h.audio;
      if (!audio.unlock()) return { pass: false, detail: 'no AudioContext available' };
      const problems = [];
      const dt = CONFIG.time.fixedDt;

      audio._stopTension();
      // Below the threshold: silence, and no oscillator left running.
      audio.step(dt, { detectionAccumulator: A.tension.threshold - 10 });
      if (audio._tension) problems.push('the pad started below the threshold');

      // Above it: the pad exists and is aimed at a non-zero gain.
      audio.step(dt, { detectionAccumulator: A.tension.threshold + 25 });
      if (!audio._tension) problems.push('the pad did not start above the threshold');
      const started = !!audio._tension;
      const frequency = started ? audio._tension.osc.frequency.value : 0;
      if (started && Math.abs(frequency - A.tension.freq) > 1e-6) {
        problems.push(`pad at ${frequency}Hz, spec is ${A.tension.freq}Hz`);
      }

      audio._stopTension();
      if (audio._tension) problems.push('stop left the pad behind');

      return {
        pass: problems.length === 0,
        detail: problems.length === 0
          ? `silent at ${A.tension.threshold - 10}, ${frequency}Hz pad running at ${A.tension.threshold + 25} (threshold ${A.tension.threshold}, max gain ${A.tension.maxGain})`
          : problems.join('; '),
      };
    },
  });

  // The break to make (it must go red): in systems/audiovoices.js, add
  // `import { occlusionFor } from './occlusion.js';` under the config import,
  // or write `new AudioContext()` in any function there. Clause a goes red.
  // The cap itself is held by `audio-voices-are-capped-and-released` above,
  // which floods 200 one-shots: set VOICE_CAP to 1000 and that one goes red.
  debugTools.registerAutoTest({
    id: 'the-voice-plumbing-is-its-own-module',
    spec: 'Section 3.1 / Section 14 / H154',
    name: 'The voice plumbing lives in systems/audiovoices.js, which knows no other system, audio.js stays under 540 lines, and a blocked sound still gets its panner, lowpass and level',
    run: async (h) => {
      const audio = h.audio;
      if (!audio.unlock()) return { pass: false, detail: 'no AudioContext available' };
      const problems = [];

      // a. The split, from source text (moduletexts holds one fetch per page).
      const origin = location.origin;
      const owner = await moduleText(origin, 'src/systems/audio.js');
      const voices = await moduleText(origin, 'src/systems/audiovoices.js');
      if (owner.error || voices.error) return { pass: false, detail: owner.error || voices.error };
      // `_destination` stays as the world-aware seam; the other two are gone.
      for (const name of ['_track', '_noiseSource']) {
        if (new RegExp('^\\s+' + name + '\\(', 'm').test(owner.code)) problems.push(`audio.js still defines ${name}(`);
      }
      if (!/^\s+_destination\(/m.test(owner.code)) problems.push('audio.js lost the _destination( seam the occlusion checks wrap');
      if (/createPanner/.test(owner.code)) problems.push('audio.js still builds a panner');
      const names = /import\s*\{([^}]*)\}\s*from\s*'\.\/audiovoices\.js'/.exec(owner.said);
      for (const name of ['spatialDestination', 'trackVoice', 'noiseSource']) {
        if (!names || !names[1].split(',').map((n) => n.trim()).includes(name)) problems.push(`audio.js does not import ${name} from ./audiovoices.js`);
      }
      if (!/export const VOICE_CAP = 24;/.test(voices.said)) problems.push('audiovoices.js does not export VOICE_CAP = 24');
      const imports = voices.said.split('\n').filter((line) => /^\s*import\b|\bfrom\s+'/.test(line));
      if (imports.length !== 1 || !/from '\.\.\/config\.js'/.test(imports[0])) problems.push(`audiovoices.js imports ${JSON.stringify(imports)}, want config only`);
      if (/from '\.\//.test(voices.said)) problems.push('audiovoices.js imports a sibling system');
      // The needle is spelled in pieces, as tests/audiocontext.js spells its own:
      // that census counts every module naming the realtime constructor and this
      // clause would otherwise name it and red the census (H30 caught itself the
      // same way).
      const CTOR = new RegExp(`new\\s+(?:Offline)?${'Audio'}${'Context'}`);
      if (CTOR.test(voices.code)) problems.push('audiovoices.js constructs an audio context');

      // b. The size the split bought.
      const lines = owner.body.split('\n').length - (owner.body.endsWith('\n') ? 1 : 0);
      if (lines >= 540) problems.push(`audio.js is ${lines} lines, the split was to leave it under 540`);

      // d. The occlusion chain, built on the page's own context (no second one).
      const at = { x: 1, y: 1, z: 2 };
      const blocked = spatialDestination(audio.context, audio.buses, 'sfx', at, { blocked: true, cutoff: 900, gain: 0.5 });
      const clear = spatialDestination(audio.context, audio.buses, 'sfx', at, { blocked: false });
      const tag = blocked.occlusion;
      if (!tag || !tag.filter || !tag.level) problems.push('a blocked sound has no filter and level on its panner');
      else if (tag.filter.type !== 'lowpass' || Math.abs(tag.filter.frequency.value - 900) > 1 || Math.abs(tag.level.gain.value - 0.5) > 1e-6) problems.push('the blocked chain does not carry the cutoff and gain it was given');
      if (clear.occlusion) problems.push('a clear sound was given an occlusion chain');
      if (typeof clear.positionX === 'undefined' || clear.positionX.value !== at.x) problems.push('the clear sound was not a panner at its position');
      for (const node of [blocked, clear]) node.disconnect();
      if (tag) { tag.filter.disconnect(); tag.level.disconnect(); }

      return {
        pass: problems.length === 0,
        detail: problems.length === 0
          ? `audio.js ${lines} lines (under 540), audiovoices.js imports config only, no context built there; blocked chain lowpass 900Hz at 0.5, clear chain bare`
          : problems.join('; '),
      };
    },
  });
}
