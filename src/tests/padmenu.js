/**
 * BLACKLINE - tests/padmenu.js
 *
 * AUTO suite (L3): the pad walks the menu the way the keyboard does, through
 * the real poll. A synthetic standard-mapping pad (padinput.js's shape) is
 * swapped into `pad.source`, a button or a stick is moved by writing that
 * object, and the check does what the frame does - `pollPad`, `clearEdges` -
 * so what it proves is `Input`'s hook, `PadMenu` and `Menu.nav`, and never a
 * field the menu owns being set from outside.
 *
 *   (a) PadDown moves the focus one row, PadUp moves it back, PadUp from row 0
 *       wraps to the last
 *   (b) the left stick is a d-pad with hysteresis and no repeat: pushed to 0.9
 *       it moves once, held it does not move again, eased to a reading above
 *       the release line and pushed again it still does not, let go to zero and
 *       pushed it moves once more
 *   (c) PadA on Settings opens the settings page, and A is no longer in
 *       `pad.pressed` afterwards, so the fixed step cannot also jump on it
 *   (d) on the settings page, PadDown reaches the master volume slider, PadRight
 *       raises it by one step and PadLeft puts it back to the start
 *   (e) PadB from settings goes back to the page it came from; on the main
 *       page, which has no way back, B does nothing and is left for the game
 *   (f) while a rebind capture is waiting, PadDown does not move the focus and
 *       the capture stands
 *   (g) with the menu hidden, PadA is still in `pad.pressed`: the game's
 *
 * **The break.** In `padmenu.js`, drop the release hysteresis - replace
 * `if (reach < M.release) this._latched = false;` with
 * `if (reach < M.press) this._latched = false;` - and (b) reds: the stick eased
 * to 0.5 re-arms and moves the ring a second time. Remove the
 * `pad.pressed.delete(code)` loop and (c) reds on A still being pressed.
 *
 * Registered from tests/index.js. Nothing here imports main.js (Section 3.1).
 */

import { SETTINGS } from '../config.js';

const FRAME = 1 / 60;
/** Standard-mapping button indices, the ones this check presses. */
const BTN = { A: 0, B: 1, UP: 12, DOWN: 13, LEFT: 14, RIGHT: 15 };

function syntheticPad() {
  return {
    connected: true,
    mapping: 'standard',
    index: 0,
    id: 'synthetic',
    axes: [0, 0, 0, 0],
    buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })),
  };
}

function setButton(pad, index, down) {
  pad.buttons[index].pressed = down;
  pad.buttons[index].value = down ? 1 : 0;
}

function letGo(pad) {
  pad.axes.fill(0);
  for (let i = 0; i < pad.buttons.length; i++) setButton(pad, i, false);
}

export function register(debugTools) {
  debugTools.registerAutoTest({
    id: 'the-pad-walks-the-menu-and-changes-a-settings-row',
    spec: 'L3, Section 13',
    name: 'The pad walks the menu: the d-pad moves the ring and wraps, the left stick moves it once per push with hysteresis and no repeat, A opens settings and is spent, a slider steps and returns, B goes back, a rebind capture is left alone, and a hidden menu leaves A to the game',
    run: (h) => {
      const problems = [];
      const bits = [];
      const input = h.input;
      const pad = input.pad;
      const menu = h.menu;
      if (!pad) return { pass: false, detail: 'input.pad is null: boot.js did not hand the game a pad' };
      if (!input.onPadPoll) return { pass: false, detail: 'input.onPadPoll is null: boot.js wired no PadMenu into the poll' };

      const was = {
        source: pad.source,
        // L2: the poll flips the device to the pad; this check puts it back.
        device: input.lastDevice,
        open: menu.open,
        page: menu.page,
        back: menu._settingsReturn,
        handlers: menu.handlers,
        volume: SETTINGS.masterVolume,
      };
      const synthetic = syntheticPad();
      pad.source = () => [synthetic];
      // The slider's work persists and sets the mixer; neither is under test, and
      // neither may outlive it.
      menu.handlers = { ...was.handlers, onSettingChanged: null, onVolume: null };

      const poll = () => { input.pollPad(FRAME); };
      /** Strike a button, poll, and report whether the code is still an edge afterwards. */
      const pressPad = (index, code) => {
        setButton(synthetic, index, true);
        poll();
        const left = pad.pressed.has(code);
        input.clearEdges();
        setButton(synthetic, index, false);
        poll();
        input.clearEdges();
        return left;
      };
      /** Move the left stick (axis 1 is down-positive), poll, clear the edges. */
      const stick = (y) => { synthetic.axes[1] = y; poll(); input.clearEdges(); };
      const idOf = (row) => (row && row.el && (row.el.id || row.el.dataset.action)) || '?';

      try {
        letGo(synthetic);
        poll();
        input.clearEdges();
        pad.clearAll();

        // ---- (a) the d-pad --------------------------------------------------
        menu.show('main');
        const rows = menu.rows.length;
        if (rows < 3) problems.push(`(a) the main menu has ${rows} rows: nothing to walk`);
        menu.focus = 1;
        pressPad(BTN.DOWN, 'PadDown');
        if (menu.focus !== 2) problems.push(`(a) PadDown from row 1 left the focus on ${menu.focus}, not 2`);
        pressPad(BTN.UP, 'PadUp');
        if (menu.focus !== 1) problems.push(`(a) PadUp left the focus on ${menu.focus}, not back on 1`);
        menu.focus = 0;
        pressPad(BTN.UP, 'PadUp');
        if (menu.focus !== rows - 1) problems.push(`(a) PadUp from row 0 left the focus on ${menu.focus}, not the last row ${rows - 1}`);
        bits.push(`d-pad walks ${rows} rows and wraps`);

        // ---- (b) the stick ---------------------------------------------------
        menu.focus = 0;
        stick(0.9);
        const first = menu.focus;
        if (first !== 1) problems.push(`(b) the stick pushed down moved the focus to ${first}, not 1`);
        for (let i = 0; i < 10; i++) stick(0.9);
        if (menu.focus !== first) problems.push(`(b) the stick held for 10 polls moved the focus ${menu.focus - first} more rows: it repeats`);
        // 0.5 raw is 0.41 after the deadzone: above the release line, under the press line.
        stick(0.5);
        stick(0.9);
        if (menu.focus !== first) problems.push(`(b) a stick eased to 0.5 and pushed again moved the focus ${menu.focus - first} more rows: no hysteresis`);
        stick(0);
        stick(0.9);
        if (menu.focus !== first + 1) problems.push(`(b) a stick let go and pushed again left the focus on ${menu.focus}, not ${first + 1}`);
        stick(0);
        // Up the stick is up-positive, so a push the other way is prev.
        const before = menu.focus;
        stick(-0.9);
        if (menu.focus !== before - 1) problems.push(`(b) the stick pushed up left the focus on ${menu.focus}, not ${before - 1}`);
        stick(0);
        bits.push('stick: once per push, none held, none on the wobble, once more after rest');

        // ---- (c) A opens settings ---------------------------------------------
        menu.show('main');
        const at = menu.rows.findIndex((row) => row.el.dataset && row.el.dataset.action === 'settings');
        if (at === -1) problems.push('(c) the main menu has no settings row');
        else {
          menu.focus = at;
          const kept = pressPad(BTN.A, 'PadA');
          if (menu.page !== 'settings') problems.push(`(c) PadA on the settings row left the page on ${menu.page}`);
          if (kept) problems.push('(c) PadA is still in pad.pressed after the menu used it: the game would read it too');
        }

        // ---- (d) a slider ------------------------------------------------------
        if (menu.page === 'settings') {
          SETTINGS.masterVolume = 0.5;
          menu.render();
          menu.focus = 0;
          let steps = 0;
          while (idOf(menu.rows[menu.focus]) !== 'bl-vol' && steps < menu.rows.length) {
            pressPad(BTN.DOWN, 'PadDown');
            steps++;
          }
          if (idOf(menu.rows[menu.focus]) !== 'bl-vol') problems.push(`(d) PadDown ${steps} times never reached the master volume row (on ${idOf(menu.rows[menu.focus])})`);
          else {
            const start = SETTINGS.masterVolume;
            pressPad(BTN.RIGHT, 'PadRight');
            const up = SETTINGS.masterVolume;
            if (!(up > start)) problems.push(`(d) PadRight left the master volume at ${up}, from ${start}`);
            pressPad(BTN.LEFT, 'PadLeft');
            if (SETTINGS.masterVolume !== start) problems.push(`(d) PadLeft left the master volume at ${SETTINGS.masterVolume}, not back on ${start}`);
            bits.push(`volume ${start} -> ${up} -> ${SETTINGS.masterVolume} after ${steps} PadDown`);
          }

          // ---- (e) B goes back ---------------------------------------------------
          const kept = pressPad(BTN.B, 'PadB');
          if (menu.page !== 'main') problems.push(`(e) PadB on settings left the page on ${menu.page}, not main`);
          if (kept) problems.push('(e) PadB is still in pad.pressed after the menu used it');
        }
        // The main page has no way back: a documented no-op, and B stays the game's.
        menu.show('main');
        const stays = pressPad(BTN.B, 'PadB');
        if (menu.page !== 'main') problems.push(`(e) PadB on the main page left the page on ${menu.page}`);
        if (!stays) problems.push('(e) PadB on the main page, where it does nothing, was taken out of pad.pressed anyway');

        // ---- (f) a capture is left alone ----------------------------------------
        menu.show('controls');
        const bindAt = menu.rows.findIndex((row) => row.el.id && row.el.id.indexOf('bl-bind-') === 0);
        if (bindAt === -1) problems.push('(f) the controls page has no binding row');
        else {
          menu.focus = bindAt;
          menu.rows[bindAt].activate();
          const waiting = menu.binding;
          if (!waiting) problems.push('(f) activating a binding row started no capture');
          else {
            pressPad(BTN.DOWN, 'PadDown');
            stick(0);
            stick(0.9);
            stick(0);
            if (menu.focus !== bindAt) problems.push(`(f) the pad moved the focus to ${menu.focus} during a capture, from ${bindAt}`);
            if (menu.binding !== waiting) problems.push(`(f) the capture for ${waiting} became ${menu.binding}`);
          }
          window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Escape', bubbles: true, cancelable: true }));
          if (menu.binding) problems.push(`(f) Escape did not end the capture (still ${menu.binding})`);
        }

        // ---- (g) a hidden menu leaves A to the game --------------------------------
        menu.hide();
        if (!pressPad(BTN.A, 'PadA')) problems.push('(g) PadA with the menu hidden was taken out of pad.pressed: the game would never see it');
      } finally {
        menu.binding = null;
        letGo(synthetic);
        poll();
        input.clearEdges();
        pad.source = was.source;
        input.lastDevice = was.device;
        pad.clearAll();
        menu.handlers = was.handlers;
        SETTINGS.masterVolume = was.volume;
        menu._settingsReturn = was.back;
        menu.show(was.page);
        if (!was.open) menu.hide();
      }
      return {
        pass: problems.length === 0,
        detail: problems.length === 0 ? bits.join('; ') : problems.join('; '),
      };
    },
  });
}
