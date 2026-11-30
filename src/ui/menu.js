/**
 * BLACKLINE — ui/menu.js
 *
 * The main menu (Section 13). Flat, high contrast, faction accents. Every page
 * but this one is `menupages.js`, or `menupause.js` for a match's own, and the
 * stylesheet is `menucss.js`; all three are installed here, so `h.menu` is one
 * object with every page on it.
 *
 * Layering (Section 3.1): ui may import from config. The menu never starts a
 * match itself — it calls back into the composition root, so `initMatch` stays
 * the single entry point Section 12 requires and free-roam remains a
 * configuration rather than a second path. The same rule is why the build
 * stamp (H3) and the map thumbnails (H5) arrive as getters the root hands
 * down rather than as modules this reaches up for.
 *
 * **Audio gate.** Section 13 and the risk register: the Play button is the
 * first user gesture, and the AudioContext is created there. Nothing attempts
 * to create or resume audio before that click.
 *
 * **The keyboard drives it** (H5). `Tab` is in `SUPPRESSED_KEYS`, so the
 * browser's own focus traversal is turned off inside this game on purpose and
 * the menu has to do its own: every page declares its focusable rows through
 * `_rows()`, the arrow keys move and change, Enter and Space activate. A page
 * that draws a control and forgets to declare it is caught by
 * `every-main-menu-row-is-reachable-and-actionable-from-the-keyboard`, which
 * counts the controls in the DOM and requires as many to be reachable.
 */

import { SETTINGS } from '../config.js';
import { MENU_CSS } from './menucss.js';
import { MENU_PAGES } from './menupages.js';
import { MENU_PAUSE } from './menupause.js';

/** The two roles a player can pick, and what Play does with each. */
export const ROLES = [
  { id: 'shade', note: 'competitive - plant the charge' },
  { id: 'warden', note: 'free roam - no opponent, no clock' },
];

/** Keys the menu acts on. Everything else falls through to the game. */
const NAV = {
  prev: ['ArrowUp', 'KeyW'],
  next: ['ArrowDown', 'KeyS'],
  less: ['ArrowLeft', 'KeyA'],
  more: ['ArrowRight', 'KeyD'],
  // Enter and not Space: Space is the jump key, and a menu that swallowed it
  // would still leave it held for the first step after the menu closes.
  go: ['Enter', 'NumpadEnter'],
};

export class Menu {
  /**
   * @param {object} handlers
   * @param {(config:object)=>void} handlers.onPlay
   * @param {()=>void} handlers.onFreeRoam
   * @param {()=>void} [handlers.onFirstGesture] the audio gate
   * @param {{id:string,name:string}[]} [handlers.maps] every map the registry offers (D1)
   * @param {()=>string} [handlers.mapId] the map this page is on
   * @param {(id:string)=>void} [handlers.onMap] a card's click: another page load
   * @param {()=>string} [handlers.version] the build this page is (H3), for the footer
   * @param {(id:string)=>string|null} [handlers.thumbnail] the picture for a map (H5),
   *   null until it has been rendered; the root re-renders the menu when they land
   * @param {()=>object} [handlers.bindings] the live key bindings, for How to play
   * @param {()=>Map<string,string[]>} [handlers.conflicts] codes bound to more than one
   *   action (H8), which the controls page shows rather than refuses
   * @param {(action:string, code:string)=>void} [handlers.onRebind] press-to-bind (H8)
   * @param {()=>object} [handlers.padBindings] the live pad buttons (L4)
   * @param {()=>Map<string,string[]>} [handlers.padConflicts] pad codes bound to more than one action
   * @param {(action:string, code:string)=>void} [handlers.onRebindPad] press-to-bind, on the pad (L4)
   * @param {(action:string)=>void} [handlers.onResetBinding] one row back to its shipped keys
   */
  constructor(handlers) {
    this.handlers = handlers || {};
    this.gestureFired = false;

    this.style = document.createElement('style');
    this.style.textContent = MENU_CSS;
    document.head.appendChild(this.style);

    this.root = document.createElement('div');
    this.root.id = 'bl-menu';
    document.body.appendChild(this.root);

    /** The focusable rows of the page on screen, in the order the keys walk them. */
    this.rows = [];
    /** Which of them the ring is on. */
    this.focus = 0;
    /**
     * The action the controls page is waiting for a key for (H8), or null.
     * Public, because press-to-bind is a mode the whole keyboard is in and a
     * check has to be able to see that it started and that it ended.
     */
    this.binding = null;
    /**
     * Whose capture it is (L4): `'keys'`, H8's own, or `'pad'`. Only meaningful
     * while `binding` is set, and anything but `'pad'` reads as the keyboard's,
     * so a capture started before this existed behaves as it always did.
     */
    this.bindingDevice = 'keys';

    this._onKeyDown = (event) => this._key(event);
    window.addEventListener('keydown', this._onKeyDown);

    this.page = 'main';
    this.render();
  }

  dispose() {
    window.removeEventListener('keydown', this._onKeyDown);
    this.root.remove();
    this.style.remove();
  }

  get open() {
    return !this.root.classList.contains('hidden');
  }

  show(page) {
    this.page = page || 'main';
    // A capture belongs to the page that started it (H8): leaving the
    // controls page with a row still waiting would swallow the first key
    // pressed anywhere else in the menu. And whose capture it was goes with
    // it (L4): a device left at 'pad' would make the next capture that sets
    // `binding` without a cell a pad capture, and the keyboard would be deaf.
    this.binding = null;
    this.bindingDevice = 'keys';
    this.root.classList.remove('hidden');
    this.render();
  }

  hide() {
    this.root.classList.add('hidden');
  }

  /**
   * Every route out of the menu passes through here, so the audio gate cannot
   * be bypassed by adding a new button later.
   */
  _gesture() {
    if (this.gestureFired) return;
    this.gestureFired = true;
    if (this.handlers.onFirstGesture) this.handlers.onFirstGesture();
  }

  render() {
    if (this.page === 'settings') return this._renderSettings();
    if (this.page === 'controls') return this._renderControls();
    if (this.page === 'pause') return this._renderPause();
    if (this.page === 'crash') return this._renderCrash();
    if (this.page === 'confirm') return this._renderConfirm();
    if (this.page === 'howto') return this._renderHowTo();
    if (this.page === 'credits') return this._renderCredits();
    this._renderMain();
  }

  // -------------------------------------------------------------------------
  // The keyboard (H5)
  // -------------------------------------------------------------------------

  /**
   * Declare the page's focusable rows. An element is a row that activates on
   * its own `click`; `_slider` wraps one that answers left and right instead.
   *
   * The ring is kept where it was across a re-render when the page has not
   * changed, so re-drawing the menu to show a thumbnail that has just landed
   * does not throw the player back to the top of the list.
   *
   * @param {(HTMLElement|object)[]} rows
   */
  _rows(rows) {
    const same = this._focusPage === this.page;
    this.rows = rows.filter(Boolean).map((row) => (row.el ? row : { el: row, activate: () => row.click() }));
    this.focus = same ? Math.min(this.focus, Math.max(0, this.rows.length - 1)) : 0;
    this._focusPage = this.page;
    this._paint();
  }

  /**
   * A range input as a row: left and right step it and fire its `oninput`
   * work, because a slider that only answers a drag is a setting a keyboard
   * cannot reach.
   *
   * @param {HTMLInputElement} el
   * @param {() => void} apply what the mouse path does with the new value
   */
  _slider(el, apply) {
    const nudge = (direction) => {
      const step = Number(el.step) || 1;
      const min = Number(el.min);
      const max = Number(el.max);
      el.value = String(Math.min(max, Math.max(min, Number(el.value) + direction * step)));
      apply();
    };
    return { el, activate: () => {}, less: () => nudge(-1), more: () => nudge(1) };
  }

  /**
   * A decision was made (H7). Every row that changes a setting ends here, so
   * a row added later cannot forget to persist - and it is one call site
   * rather than a dozen, which is what makes that true.
   */
  _changed() {
    if (this.handlers.onSettingChanged) this.handlers.onSettingChanged();
  }

  /**
   * The key (or mouse button) a waiting row was given (H8). Escape cancels
   * and binds nothing, which is why Escape is the one code no action can be
   * moved onto - a capture you cannot leave is worse than a pause key nobody
   * rebinds. Everything else goes to the root, which owns the input map.
   *
   * @param {string} code `KeyboardEvent.code`, or `Mouse0`/`Mouse1`/`Mouse2`
   */
  _bindCaptured(code) {
    const action = this.binding;
    this.binding = null;
    if (code !== 'Escape' && this.handlers.onRebind) this.handlers.onRebind(action, code);
    this.render();
  }

  /**
   * The button a waiting pad cell was given (L4), handed up by `PadMenu`, which
   * is the only thing that can see one. Start cancels and binds nothing: it is
   * pause's, as Escape is the keyboard's, and so the one button nothing can be
   * moved onto. Returns whether a pad capture was waiting to take it.
   *
   * @param {string} code a pad code, `PadA` and so on
   */
  bindPad(code) {
    if (!this.binding || this.bindingDevice !== 'pad') return false;
    const action = this.binding;
    this.binding = null;
    this.bindingDevice = 'keys';
    if (code !== 'PadStart' && this.handlers.onRebindPad) this.handlers.onRebindPad(action, code);
    this.render();
    return true;
  }

  /** Put the ring where `this.focus` says. */
  _paint() {
    for (let i = 0; i < this.rows.length; i++) {
      this.rows[i].el.classList.toggle('focused', i === this.focus);
    }
  }

  /** Move the ring, wrapping, so the list has no dead end. */
  _move(by) {
    if (!this.rows.length) return;
    this.focus = (this.focus + by + this.rows.length) % this.rows.length;
    this._paint();
  }

  _key(event) {
    if (!this.open) return;
    // H8: a row is waiting for the key it should carry, and every key is
    // bindable - including the arrows this menu walks on and the modifiers
    // the guard below drops. So a capture is read before any of that, and
    // the only key it spends on itself is Escape, the way out.
    if (this.binding) {
      event.preventDefault();
      // L4: a pad capture is the pad's. The keyboard has one way in, which is
      // out - Escape - and every other key is spent on nothing, so a key can
      // never end up in the pad column.
      if (this.bindingDevice === 'pad') {
        if (event.code === 'Escape') { this.binding = null; this.bindingDevice = 'keys'; this.render(); }
        return;
      }
      this._bindCaptured(event.code);
      return;
    }
    if (!this.rows.length) return;
    if (event.ctrlKey || event.altKey || event.metaKey) return;
    const code = event.code;
    const name = Object.keys(NAV).find((key) => NAV[key].indexOf(code) !== -1);
    if (!name || !this.nav(name)) return;
    // Only the keys the menu acted on: everything else is still the game's,
    // and Input has already suppressed the browser default for the arrows.
    event.preventDefault();
  }

  /**
   * One menu verb, whoever asked for it (L3): the keyboard's `_key` maps a code
   * to a name and the pad's `PadMenu` maps a button to one, so the two cannot
   * drift apart on what Left does to a slider. Returns whether it acted.
   *
   * `back` is the pad's alone (B has no key; Escape is the pause key's). It
   * presses the page's own Back - the row every page but three already draws -
   * rather than keeping a second table of where each page returns to, so a page
   * that changes where Back goes changes B with it. Main, pause and crash have
   * none, and B does nothing there: pause is Start's to close.
   *
   * @param {'prev'|'next'|'less'|'more'|'go'|'back'} name
   */
  nav(name) {
    if (!this.open || this.binding || !this.rows.length) return false;
    const row = this.rows[this.focus];
    if (name === 'prev') this._move(-1);
    else if (name === 'next') this._move(1);
    else if (name === 'less') (row.less || row.activate)();
    else if (name === 'more') (row.more || row.activate)();
    else if (name === 'go') row.activate();
    else if (name === 'back') {
      // `no` is the confirm's way out; `back` is every other page's.
      const way = this.root.querySelector('[data-action=back],[data-action=no]');
      if (!way) return false;
      way.click();
    } else return false;
    return true;
  }

  // -------------------------------------------------------------------------
  // The main page
  // -------------------------------------------------------------------------

  /** The registry's maps, and the one this page is on. */
  _maps() {
    const maps = this.handlers.maps || [];
    const id = this.handlers.mapId ? this.handlers.mapId() : null;
    const current = maps.find((entry) => entry.id === id) || maps[0] || { id, name: id || '' };
    return { maps, current };
  }

  /** The role Play will start, defaulted to the one the settings hold. */
  _role() {
    return ROLES.find((entry) => entry.id === SETTINGS.role) || ROLES[0];
  }

  /**
   * The build stamp for the footer (H3). A string the root hands down rather
   * than a module this imports, so `ui/` keeps its one import (Section 3.1),
   * and a getter rather than a value because the stamp arrives over the network
   * after the menu is first drawn — `panels.js` re-renders when it lands.
   */
  _version() {
    if (!this.handlers.version) return '';
    return String(this.handlers.version() || '');
  }

  /**
   * One card per registered map (H5). The picture is a data URL rendered from
   * the map's own geometry at boot (`thumbnails.js`); until it lands the card
   * is drawn with an empty frame at the same aspect, so nothing on the menu
   * moves when it arrives.
   */
  _cards(maps, current) {
    return maps.map((entry) => {
      const url = this.handlers.thumbnail ? this.handlers.thumbnail(entry.id) : null;
      const here = entry.id === current.id;
      return `<button class="mapcard" data-map="${entry.id}" aria-current="${here}">
        <img class="thumb" id="bl-thumb-${entry.id}" alt="${entry.name}"${url ? ` src="${url}"` : ''}>
        <span class="label"><span class="mapname">${entry.name}</span>
          <span class="mapnote">${here ? 'selected' : 'switch to'}</span></span>
      </button>`;
    }).join('');
  }

  _renderMain() {
    const { maps, current } = this._maps();
    const role = this._role();
    this.root.innerHTML = `
      <div class="card">
        <h1 id="bl-title">Blackline</h1>
        <div class="tag">${current.name.toLowerCase()}</div>
        <div class="maps" id="bl-cards">${this._cards(maps, current)}</div>
        <div class="row"><span>role</span>
          <span class="value" id="bl-role" title="${ROLES.map((entry) => entry.id).join(' / ')}">${role.id}</span></div>
        <div class="tag" id="bl-role-note" style="margin:6px 0 16px">${role.note}</div>
        <button data-action="play">Play</button>
        <button data-action="freeroam">Free Roam</button>
        <button data-action="settings">Settings</button>
        <button data-action="howto">How to play</button>
        <button data-action="credits">Credits</button>
        <div class="row"><span>map</span>
          <span class="plain" id="bl-map">${current.name}</span></div>
        <div class="footer" id="bl-version">${this._version()}</div>
      </div>`;

    // D1: another map is another page load (maps/index.js), so a card hands
    // its id up and the page goes. The card for the map already loaded does
    // nothing but say so.
    const cards = [...this.root.querySelectorAll('.mapcard')];
    for (const card of cards) {
      card.onclick = () => {
        const id = card.dataset.map;
        if (id === current.id) return;
        SETTINGS.lastMap = id;
        // Before the navigation, not after: `onMap` is a page load (H5) and
        // nothing after it runs.
        this._changed();
        if (this.handlers.onMap) this.handlers.onMap(id);
      };
    }

    // The map row is a label (H18, D55): the line that answers "which am I
    // on", with no click, no place in the ring and no cycling. The cards above
    // are the one way to pick a map, and they are in the ring.

    // H5: which role Play starts. Two, because those are the two the game has
    // — a competitive Warden would need a Shade AI and there is none (D56).
    const roleRow = this.root.querySelector('#bl-role');
    const note = this.root.querySelector('#bl-role-note');
    roleRow.onclick = () => {
      const index = ROLES.findIndex((entry) => entry.id === SETTINGS.role);
      const picked = ROLES[(index + 1) % ROLES.length];
      SETTINGS.role = picked.id;
      roleRow.textContent = picked.id;
      note.textContent = picked.note;
      this._changed();
    };

    const play = this.root.querySelector('[data-action=play]');
    play.onclick = () => {
      this._gesture();
      this.hide();
      // The role row decides which of the two this is. Both go through the
      // root's own handlers, so `initMatch` is still the one entry point.
      if (SETTINGS.role === 'warden') {
        if (this.handlers.onFreeRoam) this.handlers.onFreeRoam();
      } else if (this.handlers.onPlay) {
        this.handlers.onPlay();
      }
    };
    const freeroam = this.root.querySelector('[data-action=freeroam]');
    // The shortcut into free roam, unchanged since Section 12. It deliberately
    // does NOT move the role row: a check that clicks it would otherwise leave
    // the role behind for every check after it, which is the one thing a check
    // may not leave (F2, TRAPS.md).
    freeroam.onclick = () => {
      this._gesture();
      this.hide();
      if (this.handlers.onFreeRoam) this.handlers.onFreeRoam();
    };
    const settings = this.root.querySelector('[data-action=settings]');
    settings.onclick = () => {
      this._settingsReturn = 'main';
      this.show('settings');
    };
    const howto = this.root.querySelector('[data-action=howto]');
    howto.onclick = () => this.show('howto');
    const credits = this.root.querySelector('[data-action=credits]');
    credits.onclick = () => this.show('credits');

    this._rows([...cards, roleRow, play, freeroam, settings, howto, credits]);
  }
}

Object.assign(Menu.prototype, MENU_PAGES, MENU_PAUSE);

export function createMenu(handlers) {
  return new Menu(handlers);
}
