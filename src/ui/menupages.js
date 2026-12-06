/**
 * BLACKLINE — ui/menupages.js
 *
 * Every menu page that is not the main one or a match's own: settings,
 * controls, how to play and credits (H5); pause is `menupause.js` (H12). Installed on `Menu.prototype` at the bottom of `menu.js`, the
 * prototype-mixin idiom F3 split the big classes with - `this` is the same
 * object, every private field keeps its name, and a check reaching
 * `menu._renderSettings` still finds it.
 *
 * Each `_render*` ends by declaring its focusable rows through `this._rows()`,
 * so a page cannot be added with a row the keyboard cannot reach: the check
 * `every-main-menu-row-is-reachable-and-actionable-from-the-keyboard` counts
 * the controls the page drew and requires the same number to be reachable.
 *
 * Layering (Section 3.1): config and its sibling in `ui/`. Nothing here
 * imports main.js.
 */

import { BINDING_GROUPS, CONFIG, DEFAULT_BINDINGS, DEFAULT_PAD_BINDINGS, SETTINGS, SETTINGS_GROUPS } from '../config.js';
import { activeQuality, postEnabled, QUALITY_CHOICES } from '../quality.js';
import { controlRows, keyLabel, lensLine, objectiveLine } from './briefing.js';
import { renderAssetCredits } from './creditslist.js';

/** What the how-to-play page describes: the two roles, as the game has them. */
const HOW_TO_ROLES = [
  { role: 'shade', mode: 'competitive', objectiveEnabled: true, title: 'As the Shade' },
  { role: 'warden', mode: 'freeroam', objectiveEnabled: false, title: 'As the Warden' },
];

/** What a row calls an action where its id does not read: the rest show the id itself (M4). */
const ACTION_LABELS = { nightVision: 'night vision', xray: 'x-ray' };

/**
 * What a pad code is called on the controls page (L4): the face buttons by their
 * letters, the rest by what is printed on a standard pad. Plain words and no
 * glyphs - the glyphs are the HUD's (L2). A code not here shows as itself.
 */
const PAD_LABELS = {
  PadA: 'A', PadB: 'B', PadX: 'X', PadY: 'Y', PadLB: 'LB', PadRB: 'RB', PadLT: 'LT', PadRT: 'RT',
  PadBack: 'Back', PadStart: 'Start', PadLS: 'L stick', PadRS: 'R stick',
  PadUp: 'D-pad up', PadDown: 'D-pad down', PadLeft: 'D-pad left', PadRight: 'D-pad right',
};
export const padLabel = (code) => PAD_LABELS[code] || code;

export const MENU_PAGES = {
  _renderSettings() {
    const lengths = Object.keys(CONFIG.match.lengths);
    // H10: what the row says. `auto` names what it settled on, and a page
    // pinned by `?quality=` names the level it is actually drawing beside the
    // one the row asks for - a row that silently did nothing would be worse
    // than one that admits the URL is in charge.
    const qualityLabel = () => {
      const active = activeQuality();
      return SETTINGS.quality === active ? active : `${SETTINGS.quality} (${active})`;
    };
    // And what the post row says, which is now the player's half of an AND
    // (D60): `low` turns the bloom off whatever this row asks for, and the row
    // still remembers what they chose for when they come back up. Saying so is
    // the alternative to a row that quietly does nothing.
    const postLabel = () => {
      if (!SETTINGS.post) return 'off';
      return postEnabled() ? 'on' : `on, off at ${activeQuality()} quality`;
    };
    // What each row *is*, by the id it answers to. H22 took the fourteen out
    // of one flat list and into this table so `SETTINGS_GROUPS` can say only
    // which heading a row sits under and in what order, and say it once for
    // both the layout below and the ring at the bottom of this function.
    const slider = (id, min, max, step, value) =>
      `<input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${value}">`;
    const value = (id, text) => `<span class="value" id="${id}">${text}</span>`;
    const ROWS = {
      'bl-sens': ['look sensitivity, turn', slider('bl-sens', CONFIG.settings.mouseSensitivityMin,
        CONFIG.settings.mouseSensitivityMax, 0.0002, SETTINGS.mouseSensitivity)],
      'bl-sensy': ['look sensitivity, pitch', slider('bl-sensy', CONFIG.settings.mouseSensitivityMin,
        CONFIG.settings.mouseSensitivityMax, 0.0002, SETTINGS.mouseSensitivityY)],
      'bl-pad-look': ['look sensitivity, pad', slider('bl-pad-look', CONFIG.settings.padLookScaleMin,
        CONFIG.settings.padLookScaleMax, 0.05, SETTINGS.padLookScale)],
      'bl-fov-shade': ['field of view, shade', slider('bl-fov-shade', CONFIG.settings.fovMin,
        CONFIG.settings.fovMax, 1, SETTINGS.fovShade)],
      'bl-fov-warden': ['field of view, warden', slider('bl-fov-warden', CONFIG.settings.fovMin,
        CONFIG.settings.fovMax, 1, SETTINGS.fovWarden)],
      'bl-bob': ['head-bob', value('bl-bob', SETTINGS.headBob ? 'on' : 'off')],
      'bl-sprint-fov': ['sprint fov kick', value('bl-sprint-fov', SETTINGS.sprintFovKick ? 'on' : 'off')],
      'bl-stop': ['hit-stop', value('bl-stop', SETTINGS.hitStop ? 'on' : 'off')],
      'bl-shake': ['screen shake', value('bl-shake', SETTINGS.screenShake ? 'on' : 'off')],
      'bl-inv': ['invert Y', value('bl-inv', SETTINGS.invertY ? 'on' : 'off')],
      'bl-post': ['post-processing', value('bl-post', postLabel())],
      'bl-quality': ['quality', value('bl-quality', qualityLabel())],
      'bl-vol': ['master volume', slider('bl-vol', 0, 1, 0.05, SETTINGS.masterVolume)],
      'bl-vol-fx': ['effects volume', slider('bl-vol-fx', 0, 1, 0.05, SETTINGS.effectsVolume)],
      'bl-vol-amb': ['ambience volume', slider('bl-vol-amb', 0, 1, 0.05, SETTINGS.ambienceVolume)],
      'bl-vol-ui': ['interface volume', slider('bl-vol-ui', 0, 1, 0.05, SETTINGS.interfaceVolume)],
      'bl-mute': ['mute when unfocused', value('bl-mute', SETTINGS.muteUnfocused ? 'on' : 'off')],
      'bl-subs': ['subtitles', value('bl-subs', SETTINGS.subtitles ? 'on' : 'off')],
      'bl-len': ['match length', value('bl-len', `best of ${SETTINGS.matchLength}`)],
      'bl-diff': ['difficulty', value('bl-diff', SETTINGS.difficulty)],
      'bl-brief': ['round briefing', value('bl-brief', SETTINGS.briefing ? 'on' : 'off')],
      'bl-dbg': ['debug tooling', value('bl-dbg', SETTINGS.debug ? 'on' : 'off')],
      'bl-reset': ['settings', value('bl-reset', 'reset to defaults')],
    };
    // H22: the same four headings H20 gave the controls page, drawn the same
    // way - a `.grouphead` is never handed to `_rows()`, so the ring passes
    // over it, and the groups share `.groups`, which balances them across two
    // columns so fourteen rows and four headings fit a 720p window.
    //
    // Neither half of a disagreement between the table above and the headings
    // takes the page down: a heading naming a row this page has not got draws
    // nothing (which is the guard `_renderControls` has had since H20) and a
    // row no heading names is drawn under the groups rather than dropped, so
    // it is still there and still reachable. What says the two have come
    // apart is the check, by name, and not a thrown settings page - which is
    // what the first draft of this did, and it would have taken the pause
    // menu with it.
    const headed = SETTINGS_GROUPS.map(([group, ids]) => [group, ids.filter((id) => ROWS[id])]);
    const loose = Object.keys(ROWS).filter((id) => !headed.some(([, ids]) => ids.indexOf(id) !== -1));
    const drawRow = (id) => `<div class="row"><span>${ROWS[id][0]}</span>${ROWS[id][1]}</div>`;
    const groups = headed.map(([group, ids]) => `<div class="group">
        <div class="grouphead">${group}</div>
        ${ids.map(drawRow).join('')}
      </div>`).join('') + (loose.length ? `<div class="group">${loose.map(drawRow).join('')}</div>` : '');

    this.root.innerHTML = `
      <div class="card wide">
        <h1 style="font-size:20px">Settings</h1>
        <div class="tag"></div>
        <div class="groups">${groups}</div>
        <button data-action="controls">Controls</button>
        <button class="back" data-action="back">Back</button>
      </div>`;

    // H9: look and camera. Sensitivity is per axis, the field of view is per
    // role because the two are different pictures, and the head-bob is a
    // switch. Every one of them takes effect on the next frame the camera is
    // drawn - `cameraOwner.applyFov()` asserts the FOV every frame and
    // `lookDelta` reads the live sensitivity - so a player adjusting these
    // from the pause menu sees the result the moment they resume.
    const sens = this.root.querySelector('#bl-sens');
    sens.oninput = () => { SETTINGS.mouseSensitivity = parseFloat(sens.value); this._changed(); };
    const sensY = this.root.querySelector('#bl-sensy');
    sensY.oninput = () => { SETTINGS.mouseSensitivityY = parseFloat(sensY.value); this._changed(); };
    // L4: the pad's turn, a multiplier `gamepad.js` reads on every poll.
    const padLook = this.root.querySelector('#bl-pad-look');
    padLook.oninput = () => { SETTINGS.padLookScale = parseFloat(padLook.value); this._changed(); };
    const fovShade = this.root.querySelector('#bl-fov-shade');
    fovShade.oninput = () => { SETTINGS.fovShade = parseFloat(fovShade.value); this._changed(); };
    const fovWarden = this.root.querySelector('#bl-fov-warden');
    fovWarden.oninput = () => { SETTINGS.fovWarden = parseFloat(fovWarden.value); this._changed(); };
    const bob = this.root.querySelector('#bl-bob');
    bob.onclick = () => {
      SETTINGS.headBob = !SETTINGS.headBob;
      bob.textContent = SETTINGS.headBob ? 'on' : 'off';
      this._changed();
    };
    // J9 (D90): the sprint's lens kick, a switch like the bob.
    const sprintFov = this.root.querySelector('#bl-sprint-fov');
    sprintFov.onclick = () => {
      SETTINGS.sprintFovKick = !SETTINGS.sprintFovKick;
      sprintFov.textContent = SETTINGS.sprintFovKick ? 'on' : 'off';
      this._changed();
    };
    // J2 (D89): the two beats of impact, each a switch like the bob.
    const stop = this.root.querySelector('#bl-stop');
    stop.onclick = () => {
      SETTINGS.hitStop = !SETTINGS.hitStop;
      stop.textContent = SETTINGS.hitStop ? 'on' : 'off';
      this._changed();
    };
    const shake = this.root.querySelector('#bl-shake');
    shake.onclick = () => {
      SETTINGS.screenShake = !SETTINGS.screenShake;
      shake.textContent = SETTINGS.screenShake ? 'on' : 'off';
      this._changed();
    };
    const vol = this.root.querySelector('#bl-vol');
    vol.oninput = () => {
      SETTINGS.masterVolume = parseFloat(vol.value);
      if (this.handlers.onVolume) this.handlers.onVolume(SETTINGS.masterVolume);
      this._changed();
    };
    // I4: the mixer under the master, one multiplier per bus. The audio system
    // reads the focus switch itself when the window changes, so it needs no handler.
    const mixed = (el, key) => {
      SETTINGS[key] = parseFloat(el.value);
      if (this.handlers.onMixer) this.handlers.onMixer();
      this._changed();
    };
    const fx = this.root.querySelector('#bl-vol-fx');
    fx.oninput = () => mixed(fx, 'effectsVolume');
    const amb = this.root.querySelector('#bl-vol-amb');
    amb.oninput = () => mixed(amb, 'ambienceVolume');
    const ui = this.root.querySelector('#bl-vol-ui');
    ui.oninput = () => mixed(ui, 'interfaceVolume');
    const mute = this.root.querySelector('#bl-mute');
    mute.onclick = () => {
      SETTINGS.muteUnfocused = !SETTINGS.muteUnfocused;
      mute.textContent = SETTINGS.muteUnfocused ? 'on' : 'off';
      this._changed();
    };
    const subs = this.root.querySelector('#bl-subs');
    subs.onclick = () => {
      SETTINGS.subtitles = !SETTINGS.subtitles;
      subs.textContent = SETTINGS.subtitles ? 'on' : 'off';
      this._changed();
    };
    const len = this.root.querySelector('#bl-len');
    len.onclick = () => {
      const index = lengths.indexOf(String(SETTINGS.matchLength));
      SETTINGS.matchLength = Number(lengths[(index + 1) % lengths.length]);
      len.textContent = `best of ${SETTINGS.matchLength}`;
      this._changed();
    };
    const diff = this.root.querySelector('#bl-diff');
    // The AI re-reads SETTINGS.difficulty on every reset(), so a change here
    // takes effect at the next match rather than mid-round.
    const names = Object.keys(CONFIG.ai.difficulty);
    diff.onclick = () => {
      SETTINGS.difficulty = names[(names.indexOf(SETTINGS.difficulty) + 1) % names.length];
      diff.textContent = SETTINGS.difficulty;
      this._changed();
    };
    const inv = this.root.querySelector('#bl-inv');
    inv.onclick = () => {
      SETTINGS.invertY = !SETTINGS.invertY;
      inv.textContent = SETTINGS.invertY ? 'on' : 'off';
      this._changed();
    };
    // C2: the round-start briefing and controls card. Off, Play and Next
    // round start the round on the click.
    const brief = this.root.querySelector('#bl-brief');
    brief.onclick = () => {
      SETTINGS.briefing = !SETTINGS.briefing;
      brief.textContent = SETTINGS.briefing ? 'on' : 'off';
      this._changed();
    };
    // E6: the bloom and the vignette, live; off is the scene as drawn.
    const postRow = this.root.querySelector('#bl-post');
    postRow.onclick = () => {
      SETTINGS.post = !SETTINGS.post;
      postRow.textContent = postLabel();
      this._changed();
    };
    // H10: low / medium / high / auto over the shadow map, the resolution, the
    // post, the particle counts and the outlines. The level is asserted by
    // `renderFrame` on the next frame rather than applied here, which is the
    // one place it can be decided (`syncQuality`, quality.js) - and it is why
    // a `?quality=` pin cannot be talked out of by this row. It writes no
    // other setting: the post row above is the player's half of an AND with
    // the preset (D60), so a level is chosen without rewriting anything they
    // chose and this row's own label is right the moment it is drawn.
    const quality = this.root.querySelector('#bl-quality');
    quality.onclick = () => {
      const at = QUALITY_CHOICES.indexOf(SETTINGS.quality);
      SETTINGS.quality = QUALITY_CHOICES[(at + 1) % QUALITY_CHOICES.length];
      this._changed();
      // The whole page, because the preset moves the post row's value too.
      this.render();
    };
    // Section 17.1, amended (C1): the debug gate, off by default. On, F3
    // and F4 work; off, they and every test key are inert, and a frame
    // takes any open panel down.
    const dbg = this.root.querySelector('#bl-dbg');
    dbg.onclick = () => {
      SETTINGS.debug = !SETTINGS.debug;
      dbg.textContent = SETTINGS.debug ? 'on' : 'off';
      // Deliberately no `_changed()`: the debug gate is the one setting H7
      // does not keep across a reload (`NOT_PERSISTED`, settingsstore.js).
    };
    // H7: back to what the game shipped with, and forget what was stored -
    // the record is cleared rather than written full of defaults, so a build
    // that later changes one gives it to whoever asked for the defaults.
    const reset = this.root.querySelector('#bl-reset');
    reset.onclick = () => {
      const wasDebug = SETTINGS.debug;
      if (this.handlers.onResetSettings) this.handlers.onResetSettings();
      // The debug gate belongs to this page load, not to the store, so a
      // reset of the *stored* settings does not close the tooling under a
      // session that opened it with `?debug=1`.
      SETTINGS.debug = wasDebug;
      if (this.handlers.onVolume) this.handlers.onVolume(SETTINGS.masterVolume);
      if (this.handlers.onMixer) this.handlers.onMixer();
      this.render();
    };

    // H8: rebinding is a page of its own - seventeen actions do not fit
    // beside eight settings - and it returns here rather than to the main
    // menu, so a rebind mid-match does not abandon the match either.
    const controls = this.root.querySelector('[data-action=controls]');
    controls.onclick = () => this.show('controls');
    const back = this.root.querySelector('[data-action=back]');
    back.onclick = () => this.show(this._settingsReturn || 'main');
    // Every slider answers the left and right keys with a step of its own, so
    // a keyboard can set sensitivity, the field of view and volume without a
    // mouse (H5). Both paths end at `_changed()`, or a keyboard-only player's
    // slider is the one setting a reload forgets (H7) - which is exactly the
    // gap `every-settings-row-that-moves-a-setting-reports-it-for-saving`
    // found in the two H5 shipped with, and it holds these four too.
    //
    // H22: declared through `SETTINGS_GROUPS` rather than by hand, so the ring
    // walks the page in the order the page drew it by construction - a row
    // moved between headings moves in both at once, and a row added to the
    // table without a heading is reachable by neither and red.
    const declared = {
      'bl-sens': this._slider(sens, () => { SETTINGS.mouseSensitivity = parseFloat(sens.value); this._changed(); }),
      'bl-sensy': this._slider(sensY, () => { SETTINGS.mouseSensitivityY = parseFloat(sensY.value); this._changed(); }),
      'bl-pad-look': this._slider(padLook, () => { SETTINGS.padLookScale = parseFloat(padLook.value); this._changed(); }),
      'bl-fov-shade': this._slider(fovShade, () => { SETTINGS.fovShade = parseFloat(fovShade.value); this._changed(); }),
      'bl-fov-warden': this._slider(fovWarden, () => { SETTINGS.fovWarden = parseFloat(fovWarden.value); this._changed(); }),
      'bl-bob': bob,
      'bl-sprint-fov': sprintFov,
      'bl-stop': stop,
      'bl-shake': shake,
      'bl-inv': inv,
      'bl-post': postRow,
      'bl-quality': quality,
      'bl-vol': this._slider(vol, () => {
        SETTINGS.masterVolume = parseFloat(vol.value);
        if (this.handlers.onVolume) this.handlers.onVolume(SETTINGS.masterVolume);
        this._changed();
      }),
      'bl-vol-fx': this._slider(fx, () => mixed(fx, 'effectsVolume')),
      'bl-vol-amb': this._slider(amb, () => mixed(amb, 'ambienceVolume')),
      'bl-vol-ui': this._slider(ui, () => mixed(ui, 'interfaceVolume')),
      'bl-mute': mute,
      'bl-subs': subs,
      'bl-len': len,
      'bl-diff': diff,
      'bl-brief': brief,
      'bl-dbg': dbg,
      'bl-reset': reset,
    };
    this._rows([
      ...headed.flatMap(([, ids]) => ids).concat(loose).map((id) => declared[id]),
      controls, back,
    ]);
  },

  /**
   * Controls (H8). One row per action in the order `DEFAULT_BINDINGS`
   * declares them, showing every key bound to it; activating the row waits
   * for a key and the key you press becomes that action's **first** binding,
   * leaving any alternate alone - so rebinding forward to T reads `T / Up`
   * and the arrow keys a player never touched are still there. A second cell
   * restores that one row's shipped keys, which is what makes the alternate
   * you did replace recoverable without resetting the lot.
   *
   * **A key bound to two actions is shown, not refused.** The game will fire
   * both, and a player who wants crouch and slide on one key is entitled to
   * it; what the page owes them is knowing, so both rows say whose key they
   * are sharing. The rule is `bindingConflicts()` in `input.js`, handed down
   * like every other live reading, so it is a fact about the input map rather
   * than about this page.
   *
   * **Escape is the way out of a capture**, and so the one key nothing can be
   * bound to: a page you can walk into and not out of is worse than a pause
   * key nobody rebinds. A mouse button is bound by clicking the waiting cell
   * with it, which is also why `fire` can be put back on Mouse0 by hand and
   * not only by the row's reset.
   *
   * **The pad's column (L4).** A row with a pad button has a second cell, its
   * own ring row, that waits for the next button struck and not the next key:
   * `binding` is the action either way and `bindingDevice` says whose capture
   * it is, so neither device can bind into the other's column. The pad cell's
   * reach is `PadMenu`'s and its way out is Start (`bindPad`). A shared
   * button is shown by the cell's colour and a tooltip rather than by the
   * clash text, which would crowd a row already four cells wide - and only a
   * share the player made: the three the shipped map makes on purpose are not
   * clashes (`panels.js`, `SHIPPED_PAD_SHARES`).
   */
  _renderControls() {
    // The live map when the root has wired one, the defaults otherwise: this
    // page, like How to play, is reachable before a match exists.
    const bindings = (this.handlers.bindings && this.handlers.bindings()) || DEFAULT_BINDINGS;
    const clashes = (this.handlers.conflicts && this.handlers.conflicts()) || new Map();
    const padMap = (this.handlers.padBindings && this.handlers.padBindings()) || DEFAULT_PAD_BINDINGS;
    const padClashes = (this.handlers.padConflicts && this.handlers.padConflicts()) || new Map();
    const actions = Object.keys(DEFAULT_BINDINGS);
    const padCell = (action) => {
      if (!DEFAULT_PAD_BINDINGS[action]) return '<span class="value pad"></span>';
      const codes = padMap[action] || [];
      const shared = [];
      for (const code of codes) {
        for (const other of padClashes.get(code) || []) {
          if (other !== action && shared.indexOf(other) === -1) shared.push(other);
        }
      }
      const waiting = this.binding === action && this.bindingDevice === 'pad';
      const text = waiting ? 'press a button' : (codes.length ? codes.map(padLabel).join(' / ') : 'unbound');
      return `<span class="value pad${waiting ? ' waiting' : ''}${shared.length ? ' shared' : ''}" id="bl-pad-${action}"`
        + `${shared.length ? ` title="also ${shared.join(', ')}"` : ''}>${text}</span>`;
    };
    const row = (action) => {
      const codes = bindings[action] || [];
      const also = [];
      for (const code of codes) {
        for (const other of clashes.get(code) || []) {
          if (other !== action && also.indexOf(other) === -1) also.push(other);
        }
      }
      const waiting = this.binding === action && this.bindingDevice !== 'pad';
      const keys = codes.length ? codes.map(keyLabel).join(' / ') : 'unbound';
      return `<div class="row bindrow">
        <span class="what">${ACTION_LABELS[action] || action}</span>
        <span class="clash" id="bl-clash-${action}">${also.length ? `also ${also.join(', ')}` : ''}</span>
        <span class="value${waiting ? ' waiting' : ''}" id="bl-bind-${action}">${waiting ? 'press a key' : keys}</span>
        ${padCell(action)}
        <span class="value small" id="bl-bindreset-${action}">reset</span>
      </div>`;
    };
    // H20: the groups as headings. A heading is not a control, so it is never
    // handed to `_rows()` and the ring passes over it; the rows are declared
    // below in the map's own order, which is the groups' order too.
    // `.group` and `.groups` are shared with the settings page since H22; the
    // stylesheet balances whatever a page puts in them.
    const rows = BINDING_GROUPS.map(([group, members]) => `<div class="group">
        <div class="grouphead">${group}</div>
        ${members.filter((action) => actions.indexOf(action) !== -1).map(row).join('')}
      </div>`).join('');

    this.root.innerHTML = `
      <div class="card wide">
        <h1 style="font-size:20px">Controls</h1>
        <div class="tag">${this.binding
          ? (this.bindingDevice === 'pad' ? 'press a button, or start to cancel' : 'press a key, or esc to cancel')
          : 'pick a row, then press the key or the button'}</div>
        <div class="groups">${rows}</div>
        <button class="back" data-action="back">Back</button>
      </div>`;

    const declared = [];
    for (const action of actions) {
      const key = this.root.querySelector(`#bl-bind-${action}`);
      key.onclick = () => {
        // The click that ended a mouse capture is not also the click that
        // starts the next one (input.js plays the same trick with pointer
        // lock): mousedown, mouseup and click all arrive from one press.
        if (this._swallowBindClick) { this._swallowBindClick = false; return; }
        this.binding = action;
        this.bindingDevice = 'keys';
        this.render();
      };
      // A mouse button is bound by pressing it on the cell that is waiting.
      // A press anywhere else is that row's click and cancels this one, so
      // there is no way to bind a button by accident.
      key.onmousedown = (event) => {
        if (this.binding !== action) return;
        event.preventDefault();
        this._swallowBindClick = true;
        this._bindCaptured(`Mouse${event.button}`);
      };
      key.oncontextmenu = (event) => { if (this.binding === action) event.preventDefault(); };
      const reset = this.root.querySelector(`#bl-bindreset-${action}`);
      reset.onclick = () => {
        this.binding = null;
        if (this.handlers.onResetBinding) this.handlers.onResetBinding(action);
        this.render();
      };
      // Start is pause's and the capture's way out, so the pause row's pad cell
      // is a reading and not a control: it could never be bound away from it.
      const padKey = this.root.querySelector(`#bl-pad-${action}`);
      if (padKey && action !== 'pause') {
        padKey.onclick = () => {
          this.binding = action;
          this.bindingDevice = 'pad';
          this.render();
        };
        declared.push(key, padKey, reset);
      } else declared.push(key, reset);
    }
    const back = this.root.querySelector('[data-action=back]');
    back.onclick = () => {
      this.binding = null;
      this.show('settings');
    };
    this._rows([...declared, back]);
  },

  /**
   * How to play (H5). The objective and the controls are read from
   * `ui/briefing.js` and the live bindings, never retyped: the briefing card
   * C2 puts up at round start and this page are the same sentences, so a
   * rebind (H8) moves both and neither can go stale against the other.
   */
  _renderHowTo() {
    // The live bindings when the root has wired them, the defaults otherwise:
    // this page is reachable before a match exists.
    const bindings = (this.handlers.bindings && this.handlers.bindings()) || DEFAULT_BINDINGS;
    // L2: the pad's buttons when the pad was the last thing touched, as the card's.
    const padBindings = this.handlers.padBindings && this.handlers.padBindings();
    const pad = padBindings && this.handlers.lastDevice && this.handlers.lastDevice() === 'pad'
      ? { bindings: padBindings } : null;
    const sections = HOW_TO_ROLES.map((role) => {
      const rows = controlRows(role, bindings, pad).map(
        ([key, does]) => `<tr><td class="key">${key}</td><td class="does">${does}</td></tr>`
      ).join('');
      return `<h2 style="font-size:13px;letter-spacing:0.24em;margin:18px 0 6px">${role.title}</h2>
        <div class="prose"><p>${objectiveLine(role, bindings, pad)}</p>${role.role === 'shade' ? `<p>${lensLine(role, bindings, pad)}</p>` : ''}</div>
        <table>${rows}</table>`;
    }).join('');

    this.root.innerHTML = `
      <div class="card">
        <h1 style="font-size:20px">How to play</h1>
        <div class="tag">one hides, one hunts</div>
        <div class="prose">
          <p>Blackline is an asymmetric round: the Shade has to plant a charge in one of
          the site rooms and keep the Warden off it; the Warden has to find the Shade, or
          get to the charge and defuse it. The Shade climbs anything within reach of a
          standing jump and the Warden never leaves the ground. That asymmetry is the game.</p>
          <p>There are no markings telling you what can be climbed. A ledge you could
          reasonably pull yourself onto is one you can: tap jump at a high one to hang from
          it, hold jump to go straight over.</p>
        </div>
        ${sections}
        <button class="back" data-action="back">Back</button>
      </div>`;
    const back = this.root.querySelector('[data-action=back]');
    back.onclick = () => this.show('main');
    this._rows([back]);
  },

  /**
   * Credits (H5, D139). Short and true: the levels, the figures and every
   * sound are still largely made in code, and from Block R some models,
   * textures and one font are CC0 (OFL for the font) files committed under
   * `assets/`; the list below is the manifest, drawn by `creditslist.js`.
   */
  _renderCredits() {
    this.root.innerHTML = `
      <div class="card">
        <h1 style="font-size:20px">Credits</h1>
        <div class="tag">blackline</div>
        <div class="prose">
          <p>An original game. The levels, the figures and every sound are still largely
          made in code at load time. From the new look, some models, textures and one font
          are CC0 or OFL files, committed with the game and listed below; the cards on the
          main menu are still rendered from the maps themselves.</p>
          <p>Drawn with three.js, pinned to exactly one release in <code>index.html</code>.
          Nothing else is fetched: <code>no-network-beyond-the-three-cdn</code> holds that.</p>
          <div id="bl-credits-assets"></div>
        </div>
        <div class="row"><span>build</span><span class="value" id="bl-credits-version">${this._version()}</span></div>
        <button class="back" data-action="back">Back</button>
      </div>`;
    renderAssetCredits(this.root.querySelector('#bl-credits-assets'));
    const back = this.root.querySelector('[data-action=back]');
    back.onclick = () => this.show('main');
    this._rows([back]);
  },
};

