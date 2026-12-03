/**
 * BLACKLINE - tests/settingsstore.js
 *
 * AUTO suite (Section 13, H7): settings that survive a reload.
 *
 * A page cannot reload itself inside a check, so what is driven instead is the
 * thing a reload actually does: write the store, throw the live values away
 * (`resetSettings`), and load from the store again. That is the same two
 * functions the boot calls, in the same order, against a real `localStorage`.
 *
 * Every store here is a **scratch one**, not the page's: a `Storage`-shaped
 * object the check owns. The page's own record belongs to whoever is playing,
 * and a check that wrote into it would hand the next run whatever this one
 * happened to leave. It also means the blocked-store case can be driven -
 * `localStorage` throws rather than returning null when site data is blocked,
 * and a game that will not start over a volume slider is a worse game than one
 * that forgets.
 *
 * Registered from tests/index.js. Nothing here imports main.js (Section 3.1).
 */

import { CONFIG, SETTINGS, resetSettings } from '../config.js';
import {
  STORE_KEY, STORE_VERSION, NOT_PERSISTED, persistedKeys,
  loadSettings, saveSettings, clearSettings, readStore,
} from '../settingsstore.js';

/** A `Storage`-shaped object backed by a Map, so a check owns its own store. */
function scratchStore() {
  const map = new Map();
  return {
    getItem: (key) => (map.has(key) ? map.get(key) : null),
    setItem: (key, value) => { map.set(key, String(value)); },
    removeItem: (key) => { map.delete(key); },
    get size() { return map.size; },
  };
}

/** One that throws on everything, the way a blocked store does. */
function blockedStore(why = 'access is denied for this document') {
  const bang = () => { throw new DOMException(why, 'SecurityError'); };
  return { getItem: bang, setItem: bang, removeItem: bang };
}

/** A value for every persisted key that is not its default, for a round trip. */
function changedValues() {
  const defaults = CONFIG.settings.defaults;
  const lengths = Object.keys(CONFIG.match.lengths).map(Number);
  const difficulties = Object.keys(CONFIG.ai.difficulty);
  const picks = {
    mouseSensitivity: defaults.mouseSensitivity + 0.0008,
    // H9's four. The two sensitivities move by different amounts and the two
    // FOVs to different degrees on purpose: a round trip that wrote the same
    // value into both halves of a pair would pass with the pair swapped.
    mouseSensitivityY: defaults.mouseSensitivityY + 0.0004,
    // L4's: off 1, and by a different amount than either mouse axis.
    padLookScale: defaults.padLookScale + 0.5,
    fovShade: defaults.fovShade + 12,
    fovWarden: defaults.fovWarden - 8,
    headBob: !defaults.headBob,
    // D90's: flipped, so a round trip that dropped it would come back as the default.
    sprintFovKick: !defaults.sprintFovKick,
    // J2's two (D89), both flipped for the same reason, and both owed since J2
    // landed: they joined `persistedKeys()` by existing and this table was
    // never told what a changed value of either looks like, so this check
    // refused at the first of them rather than round-tripping anything.
    hitStop: !defaults.hitStop,
    screenShake: !defaults.screenShake,
    masterVolume: 0.25,
    // I4's four, each off its default and each from a different value, so a
    // round trip that swapped two of the buses would come back wrong.
    effectsVolume: 0.4,
    ambienceVolume: 0.15,
    interfaceVolume: 0.65,
    muteUnfocused: !defaults.muteUnfocused,
    // N3's, flipped: the words are the only part of a bark a setting touches,
    // so a round trip that lost it would take the subtitle off a player's
    // screen and come back reading as the default that put it there.
    subtitles: !defaults.subtitles,
    matchLength: lengths.find((n) => n !== defaults.matchLength),
    difficulty: difficulties.find((name) => name !== defaults.difficulty),
    invertY: !defaults.invertY,
    briefing: !defaults.briefing,
    post: !defaults.post,
    // H10's two. `quality` takes a named level rather than `auto`, because
    // `auto` is what it ships as and a round trip that wrote the default in
    // would pass with the store doing nothing; `qualityAuto` takes a different
    // level again, so neither can be the other coming back.
    quality: 'high',
    qualityAuto: 'low',
    role: 'warden',
    lastMap: 'yard',
    tutorialSeen: !defaults.tutorialSeen,
  };
  const values = {};
  for (const key of persistedKeys()) {
    if (!Object.prototype.hasOwnProperty.call(picks, key)) return { values: null, missing: key };
    values[key] = picks[key];
  }
  return { values, missing: null };
}

/** A real key press at the window, the way a player's arrives. */
function press(code) {
  window.dispatchEvent(new KeyboardEvent('keydown', { code, bubbles: true, cancelable: true }));
  window.dispatchEvent(new KeyboardEvent('keyup', { code, bubbles: true, cancelable: true }));
}

export function register(debugTools) {
  debugTools.registerAutoTest({
    id: 'a-setting-changed-now-is-the-setting-a-reload-reads',
    spec: 'Section 13, H7',
    name: 'Every persisted setting written, thrown away and loaded back from the store comes out the value it went in as, and the defaults come back when nothing is stored',
    run: () => {
      const problems = [];
      const before = { ...SETTINGS };
      const store = scratchStore();
      try {
        const { values, missing } = changedValues();
        if (missing) {
          // A new setting joins `persistedKeys()` by existing, so this check
          // has to be told what a changed value of it looks like. Failing
          // here is the reminder.
          return { pass: false, detail: `this check has no changed value for the setting "${missing}"` };
        }

        // 1. Set them live, the way a settings row does, and save.
        Object.assign(SETTINGS, values);
        const saved = saveSettings(store);
        if (!saved.saved) problems.push(`the save failed: ${saved.why}`);

        // 2. Throw the live values away - which is what a reload does - and
        //    load from the store.
        resetSettings();
        for (const key of persistedKeys()) {
          if (SETTINGS[key] !== CONFIG.settings.defaults[key]) {
            problems.push(`resetSettings left ${key} at ${SETTINGS[key]}`);
          }
        }
        const loaded = loadSettings(store);
        if (loaded.ignored.length) problems.push(`the load ignored ${loaded.ignored.join(', ')}`);
        for (const key of persistedKeys()) {
          if (SETTINGS[key] !== values[key]) {
            problems.push(`${key} came back ${JSON.stringify(SETTINGS[key])}, went in ${JSON.stringify(values[key])}`);
          }
        }
        if (loaded.applied.length !== persistedKeys().length) {
          problems.push(`${loaded.applied.length} of ${persistedKeys().length} settings were applied`);
        }

        // 3. Nothing stored is the shipped defaults, not a blank.
        const empty = scratchStore();
        resetSettings();
        const none = loadSettings(empty);
        if (none.applied.length) problems.push(`an empty store applied ${none.applied.join(', ')}`);
        for (const key of persistedKeys()) {
          if (SETTINGS[key] !== CONFIG.settings.defaults[key]) {
            problems.push(`with nothing stored ${key} is ${SETTINGS[key]}, the default is ${CONFIG.settings.defaults[key]}`);
          }
        }

        // 4. The record says which version wrote it, and a version this build
        //    does not know is ignored rather than half-applied.
        const raw = JSON.parse(store.getItem(STORE_KEY));
        if (raw.v !== STORE_VERSION) problems.push(`the record is stamped v${raw.v}, this build writes v${STORE_VERSION}`);
        const stale = scratchStore();
        stale.setItem(STORE_KEY, JSON.stringify({ v: STORE_VERSION + 1, values }));
        resetSettings();
        const old = loadSettings(stale);
        if (old.applied.length) problems.push(`a record from v${STORE_VERSION + 1} applied ${old.applied.join(', ')}`);
        for (const key of persistedKeys()) {
          if (SETTINGS[key] !== CONFIG.settings.defaults[key]) problems.push(`a newer record moved ${key}`);
        }

        // 5. A record edited by hand cannot put a string where a number is
        //    read, and cannot invent a setting.
        const junk = scratchStore();
        junk.setItem(STORE_KEY, JSON.stringify({
          v: STORE_VERSION,
          values: { masterVolume: 'loud', difficulty: 7, invertY: 'yes', role: 'shade', nonsense: 1 },
        }));
        resetSettings();
        const dirty = loadSettings(junk);
        if (dirty.applied.join(',') !== 'role') {
          problems.push(`a hand-edited record applied ${dirty.applied.join(', ') || 'nothing'}, want role alone`);
        }
        if (typeof SETTINGS.masterVolume !== 'number' || typeof SETTINGS.difficulty !== 'string' || typeof SETTINGS.invertY !== 'boolean') {
          problems.push('a hand-edited record changed the type of a live setting');
        }
        if (!dirty.ignored.some((line) => line.indexOf('nonsense') === 0)) {
          problems.push('a setting this build does not have was not reported as ignored');
        }

        // 6. Reset clears the record rather than filling it with defaults, so
        //    a build that later changes one gives it to whoever reset.
        Object.assign(SETTINGS, values);
        saveSettings(store);
        const cleared = clearSettings(store);
        if (!cleared.cleared) problems.push(`the reset did not clear the store: ${cleared.why}`);
        if (store.getItem(STORE_KEY) !== null) problems.push('the reset left a record behind');
        if (readStore(store).values !== null) problems.push('the reset left readable values behind');
        for (const key of persistedKeys()) {
          if (SETTINGS[key] !== CONFIG.settings.defaults[key]) problems.push(`the reset left ${key} at ${SETTINGS[key]}`);
        }
      } finally {
        Object.assign(SETTINGS, before);
      }

      return {
        pass: problems.length === 0,
        detail: problems.length === 0
          ? `${persistedKeys().length} settings round-trip through a v${STORE_VERSION} record; an empty store, `
            + 'a newer version and a hand-edited one all leave the defaults standing; reset clears the record'
          : problems.join('; '),
      };
    },
  });

  debugTools.registerAutoTest({
    id: 'a-blocked-store-degrades-to-defaults-and-never-throws',
    spec: 'Section 13, H7',
    name: 'Reading, writing and clearing a store that throws all report why and leave the game on its defaults',
    run: (h) => {
      const problems = [];
      const before = { ...SETTINGS };
      try {
        const blocked = blockedStore();
        // Every entry point, because the one that throws is the one nobody
        // wrapped. A browser with site data blocked throws on access, it does
        // not return null, which is the whole reason this is a check.
        resetSettings();
        let read = null;
        try {
          read = readStore(blocked);
        } catch (error) {
          problems.push(`readStore threw: ${error && error.message}`);
        }
        if (read && read.values !== null) problems.push('a blocked store returned values');
        if (read && !/unreadable/.test(read.why)) problems.push(`a blocked read said "${read.why}"`);

        let loaded = null;
        try {
          loaded = loadSettings(blocked);
        } catch (error) {
          problems.push(`loadSettings threw: ${error && error.message}`);
        }
        if (loaded && loaded.applied.length) problems.push('a blocked store applied settings');

        let saved = null;
        try {
          saved = saveSettings(blocked);
        } catch (error) {
          problems.push(`saveSettings threw: ${error && error.message}`);
        }
        if (saved && saved.saved) problems.push('a blocked store reported a successful save');
        if (saved && !/unwritable/.test(saved.why)) problems.push(`a blocked save said "${saved.why}"`);

        SETTINGS.masterVolume = 0.33;
        let cleared = null;
        try {
          cleared = clearSettings(blocked);
        } catch (error) {
          problems.push(`clearSettings threw: ${error && error.message}`);
        }
        if (cleared && cleared.cleared) problems.push('a blocked store reported a successful clear');
        // And the live settings are still put back, because that half does
        // not need the store at all.
        if (SETTINGS.masterVolume !== CONFIG.settings.defaults.masterVolume) {
          problems.push('a blocked clear did not reset the live settings');
        }

        // With no store at all - `localStorage` undefined, which is what a
        // sandboxed frame looks like - the same, and it says so.
        resetSettings();
        const none = loadSettings(null);
        if (none.why !== 'no store' || none.applied.length) problems.push(`no store at all: "${none.why}"`);
        if (saveSettings(null).saved) problems.push('saving with no store reported success');

        // The real boot did this, and recorded what happened: a page that
        // could not read its store is a page whose settings are defaults, and
        // H12's report will want to say so.
        const boot = h.debugState.settingsStore;
        if (!boot || !Array.isArray(boot.applied) || typeof boot.why !== 'string') {
          problems.push(`the boot did not record what the store did (${JSON.stringify(boot)})`);
        }
      } finally {
        Object.assign(SETTINGS, before);
      }

      return {
        pass: problems.length === 0,
        detail: problems.length === 0
          ? 'a store that throws on read, write and clear reports why and leaves the defaults standing; '
            + `no store at all is the same; the boot recorded "${h.debugState.settingsStore.why}"`
          : problems.join('; '),
      };
    },
  });

  debugTools.registerAutoTest({
    id: 'the-persisted-settings-are-a-census-and-name-what-they-leave-out',
    spec: 'Section 13, H7',
    name: 'Every setting is either persisted or listed as deliberately not, the settings page has a reset row, and the debug gate is not kept',
    run: (h) => {
      // F15's shape: a list that is a census and not a lever. A setting added
      // to the defaults joins `persistedKeys()` by existing, so the only way
      // to leave one out is to name it in `NOT_PERSISTED` - and naming one
      // there is a change somebody reads, not a quiet omission.
      const problems = [];
      const defaults = Object.keys(CONFIG.settings.defaults);
      const kept = persistedKeys();
      const union = [...kept, ...NOT_PERSISTED].sort();
      if (union.join(',') !== [...defaults].sort().join(',')) {
        problems.push(`persisted + not-persisted is ${union.join(',')}, the defaults are ${[...defaults].sort().join(',')}`);
      }
      for (const key of NOT_PERSISTED) {
        if (defaults.indexOf(key) === -1) problems.push(`"${key}" is named as not persisted and is not a setting`);
        if (kept.indexOf(key) !== -1) problems.push(`"${key}" is both persisted and not`);
      }
      // The one the list exists for: C1 made the debug gate off by default and
      // the URL owns it for a page load. Persisting it would turn a friend's
      // playtest build into a debug build for good.
      if (NOT_PERSISTED.indexOf('debug') === -1) problems.push('the debug gate is persisted');
      // And the three settings H5 and H6 added, which are the reason H7 exists.
      for (const key of ['role', 'lastMap', 'tutorialSeen']) {
        if (kept.indexOf(key) === -1) problems.push(`"${key}" is not kept, and H5/H6 need it to be`);
      }

      // The reset row a player can reach, on the page it belongs to.
      try {
        h.menu.show('settings');
        const row = h.menu.root.querySelector('#bl-reset');
        if (!row) problems.push('the settings page has no reset row');
        else {
          if (!row.onclick) problems.push('the reset row does nothing');
          const box = row.getBoundingClientRect();
          if (box.width < 1 || box.height < 1) problems.push(`the reset row is ${box.width}x${box.height}`);
          // And it is reachable from the keyboard, like every other row (H5).
          if (!h.menu.rows.some((entry) => entry.el === row)) problems.push('the reset row is not reachable from the keyboard');
        }
      } finally {
        h.menu.hide();
      }

      return {
        pass: problems.length === 0,
        detail: problems.length === 0
          ? `${kept.length} settings kept, ${NOT_PERSISTED.length} named as deliberately not (${NOT_PERSISTED.join(', ')}); `
            + 'the settings page has a reset row and the keyboard reaches it'
          : problems.join('; '),
      };
    },
  });
  debugTools.registerAutoTest({
    id: 'every-settings-row-that-moves-a-setting-reports-it-for-saving',
    spec: 'Section 13, H7',
    name: 'Driving each settings row from the keyboard: any row that changes a persisted setting calls the save handler, and the one that changes an unpersisted one need not',
    run: (h) => {
      // Found by H8, which was rewriting `_rows()` on the settings page: the
      // two sliders applied their value on the left and right keys and never
      // called `_changed()`, so a keyboard-only player's sensitivity and
      // volume were the two settings a reload forgot. A census rather than
      // two more lines of assertion, because the same omission is available
      // to every row added after this one: drive each row, see whether a
      // setting moved, and require the save when it did.
      const problems = [];
      const menu = h.menu;
      const wasHandlers = menu.handlers;
      const before = { ...SETTINGS };
      const moved = [];
      let saves = 0;
      let resets = 0;
      try {
        // The real handlers write the player's own record (TRAPS.md: a
        // setting outlives the page now), so this counts calls instead.
        menu.handlers = {
          ...wasHandlers,
          onSettingChanged: () => { saves += 1; },
          onResetSettings: () => { resets += 1; },
          onVolume: () => {},
          // The mixer rows end in the live graph the same way (I4).
          onMixer: () => {},
        };
        menu.show('settings');
        const count = menu.rows.length;
        for (let i = 0; i < count; i++) {
          menu.show('settings');
          const row = menu.rows[i];
          const name = row.el.id || row.el.textContent.trim().slice(0, 16) || `row ${i}`;
          const was = { ...SETTINGS };
          saves = 0;
          menu.focus = i;
          // A slider answers the sideways keys; everything else answers Enter.
          const sideways = Boolean(row.more);
          press(sideways ? 'ArrowRight' : 'Enter');
          // A slider already at its maximum does not move, and a row that
          // does not move is a row this check cannot judge - so try the
          // other way rather than passing it silently.
          if (sideways && Object.keys(CONFIG.settings.defaults).every((key) => SETTINGS[key] === was[key])) {
            saves = 0;
            press('ArrowLeft');
          }
          const changed = Object.keys(CONFIG.settings.defaults).filter((key) => SETTINGS[key] !== was[key]);
          const kept = changed.filter((key) => NOT_PERSISTED.indexOf(key) === -1);
          if (kept.length) {
            moved.push(`${name} -> ${kept.join(', ')}`);
            if (saves === 0) problems.push(`"${name}" changed ${kept.join(', ')} and reported no save`);
          }
          Object.assign(SETTINGS, was);
        }
        if (!moved.length) problems.push('no settings row changed a persisted setting at all');
        // And the reset row, which clears the record rather than saving one.
        menu.show('settings');
        const reset = menu.root.querySelector('#bl-reset');
        resets = 0;
        if (!reset) problems.push('the settings page has no reset row');
        else {
          reset.click();
          if (resets !== 1) problems.push(`the reset row called the clear handler ${resets} times`);
        }
      } finally {
        menu.handlers = wasHandlers;
        Object.assign(SETTINGS, before);
        menu.hide();
      }
      return {
        pass: problems.length === 0,
        detail: problems.length === 0
          ? `${moved.length} rows move a persisted setting and every one reports it (${moved.join('; ')})`
          : problems.join('; '),
      };
    },
  });

  // H21: a stored number outside its ends is clamped and the rest kept.
  debugTools.registerAutoTest({
    id: 'bounded-settings-load-clamped-and-keep-the-rest',
    spec: 'H7 / H21',
    name: 'A stored record with every bounded setting out of range loads each at its nearer end, and every other setting it carries still applies',
    run: () => {
      const problems = [];
      const before = { ...SETTINGS };
      const bounds = CONFIG.settings.bounds;
      const keys = Object.keys(bounds);
      const readings = [];
      let kept = 0;
      try {
        // The table first: every bounded key is a setting, and its ends are numbers in order.
        for (const key of keys) {
          const [loName, hiName] = bounds[key];
          const lo = CONFIG.settings[loName];
          const hi = CONFIG.settings[hiName];
          if (!(key in CONFIG.settings.defaults)) problems.push(`${key} has ends and is not a setting`);
          if (!(typeof lo === 'number' && typeof hi === 'number' && lo < hi)) problems.push(`${key}'s ends ${loName}=${lo} and ${hiName}=${hi} are not two numbers in order`);
          const d = CONFIG.settings.defaults[key];
          if (!(d >= lo && d <= hi)) problems.push(`${key}'s default ${d} is outside its own ends`);
        }
        // Over the top, then under the bottom: each lands on the nearer end.
        for (const [side, pick] of [['over', (lo, hi) => hi * 5 + 1], ['under', (lo) => lo - 10]]) {
          resetSettings();
          const store = scratchStore();
          // Every other setting the store keeps, at its default, and two of
          // them moved off it so a reset could not pass for keeping them.
          const values = {};
          for (const key of persistedKeys()) if (!(key in bounds)) values[key] = CONFIG.settings.defaults[key];
          values.difficulty = 'hard';
          values.invertY = true;
          for (const key of keys) {
            const [loName, hiName] = bounds[key];
            values[key] = pick(CONFIG.settings[loName], CONFIG.settings[hiName]);
          }
          store.setItem(STORE_KEY, JSON.stringify({ v: STORE_VERSION, values }));
          const loaded = loadSettings(store);
          for (const key of keys) {
            const [loName, hiName] = bounds[key];
            const want = side === 'over' ? CONFIG.settings[hiName] : CONFIG.settings[loName];
            if (SETTINGS[key] !== want) problems.push(`${key} stored ${side} its range loaded as ${SETTINGS[key]}, want ${want}`);
          }
          const dropped = Object.keys(values).filter((key) => !(key in bounds) && SETTINGS[key] !== values[key]);
          if (dropped.length) problems.push(`clamping ${side} dropped the rest of the record: ${dropped.map((key) => `${key} ${SETTINGS[key]}, stored ${values[key]}`).join(', ')}`);
          kept = Object.keys(values).length - keys.length;
          if (loaded.clamped.length !== keys.length) problems.push(`${side}: the store reports ${loaded.clamped.length} clamped of ${keys.length}`);
          readings.push(`${side}: ${loaded.clamped.length} clamped`);
        }
      } finally {
        resetSettings();
        Object.assign(SETTINGS, before);
      }
      return {
        pass: problems.length === 0,
        detail: problems.length === 0
          ? `${keys.length} bounded settings (${keys.join(', ')}), each stored over and under its ends: ${readings.join(', ')}, each at its nearer end, and the other ${kept} settings in the record kept both times`
          : problems.join('; '),
      };
    },
  });
}
