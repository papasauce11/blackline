/**
 * BLACKLINE - tests/padrebind.js
 *
 * AUTO suite (L4): a pad button is rebound from the controls page with the pad
 * itself, the game obeys it, it survives a reload, and the stick's sensitivity
 * is a row the pad can set. A synthetic standard-mapping pad is swapped into
 * `pad.source` (padmenu.js's way) and every press goes through the real poll,
 * so what is proved is `PadMenu`, `Menu.bindPad`, the panels handler, the
 * store and `gamepad.js` - never a field written from outside.
 *
 *   (a) PadA on crouch's pad cell starts a capture with device `pad`
 *   (b) striking PadRS ends it: crouch's pad binding is PadRS, the cell reads
 *       "R stick", and the code is spent so the game cannot also act on it
 *   (c) the game obeys: menu hidden, holding PadRS is `input.down('crouch')`
 *       and holding the old PadB is not
 *   (d) it survives a reload: thrown away to the shipped buttons and read back
 *       through `loadBindings`, crouch is PadRS again; a record with no `pad`
 *       in it (one from before L4) loads the shipped buttons and keeps its keys
 *   (e) during a pad capture a keyboard key binds nothing, anywhere; PadStart
 *       cancels, binds nothing and is spent, so it does not also pause
 *   (f) the settings page's pad look row: PadRight raises `padLookScale`, and
 *       a full right push turns that many times what it turned at 1
 *
 * **The break.** In `menu.js`'s `bindPad`, bind nothing - delete the
 * `onRebindPad(action, code)` call - and (b) reds on crouch still being PadB.
 * Second: in `gamepad.js`, drop the `* scale` from `this.look.yaw` and (f) reds
 * on the push turning the same at 3 as at 1.
 *
 * Registered from tests/index.js. Nothing here imports main.js (Section 3.1).
 */

import { SETTINGS } from '../config.js';
import { BINDINGS_KEY, BINDINGS_VERSION, loadBindings } from '../bindingstore.js';

const FRAME = 1 / 60;
/** Standard-mapping button indices this check presses. */
const BTN = { A: 0, B: 1, START: 9, RS: 11, DOWN: 13, RIGHT: 15 };
/** The action under test: one shipped pad code (PadB), and the button it is moved to, which nothing is bound to. */
const ACTION = 'crouch';
const OLD = 'PadB';
const NEW = 'PadRS';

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

/** A `Storage` over a Map, for the record this check hand-writes. */
function memoryStore() {
  const map = new Map();
  return {
    getItem: (key) => (map.has(key) ? map.get(key) : null),
    setItem: (key, value) => { map.set(key, String(value)); },
    removeItem: (key) => { map.delete(key); },
  };
}

export function register(debugTools) {
  debugTools.registerAutoTest({
    id: 'a-rebound-pad-button-is-the-button-and-survives-a-reload',
    spec: 'L4, Section 13, H8',
    name: 'Crouch rebound from PadB to PadRS with the pad on the controls page is what the game holds, survives a reload, is not bound by a key, is cancelled by Start, and the pad look row scales a full right push',
    run: (h) => {
      const problems = [];
      const bits = [];
      const input = h.input;
      const pad = input.pad;
      const menu = h.menu;
      if (!pad || !input.onPadPoll) return { pass: false, detail: 'the game has no pad wired into its poll (boot.js)' };

      const was = {
        source: pad.source,
        // L2: the poll flips the device to the pad; this check puts it back.
        device: input.lastDevice,
        open: menu.open,
        page: menu.page,
        back: menu._settingsReturn,
        handlers: menu.handlers,
        scale: SETTINGS.padLookScale,
        pads: {},
        keys: {},
        stored: null,
      };
      for (const action of Object.keys(input.bindings)) was.keys[action] = input.bindings[action].slice();
      for (const action of Object.keys(input.padBindings)) was.pads[action] = input.padBindings[action].slice();
      try { was.stored = localStorage.getItem(BINDINGS_KEY); } catch { was.stored = null; }

      const synthetic = syntheticPad();
      pad.source = () => [synthetic];
      const poll = () => { input.pollPad(FRAME); };
      /** Strike a button and let it go, polling both ways, the way a frame does. */
      const pressPad = (index) => {
        setButton(synthetic, index, true);
        poll();
        input.clearEdges();
        setButton(synthetic, index, false);
        poll();
        input.clearEdges();
      };
      const cell = () => menu.root.querySelector(`#bl-pad-${ACTION}`);
      /** Put the ring on crouch's pad cell and activate it with A. */
      const startCapture = () => {
        const at = menu.rows.findIndex((row) => row.el.id === `bl-pad-${ACTION}`);
        if (at === -1) return false;
        menu.focus = at;
        pressPad(BTN.A);
        return true;
      };
      const held = (index) => {
        setButton(synthetic, index, true);
        poll();
        const down = input.down(ACTION);
        setButton(synthetic, index, false);
        poll();
        input.clearAll();
        return down;
      };

      try {
        letGo(synthetic);
        poll();
        input.clearEdges();
        pad.clearAll();
        input.resetPadBindings();

        // ---- (a) a capture, with the device recorded ------------------------
        menu.show('controls');
        if (!startCapture()) problems.push(`(a) the controls page has no pad cell for ${ACTION}`);
        else if (menu.binding !== ACTION || menu.bindingDevice !== 'pad') {
          problems.push(`(a) PadA on the pad cell left binding ${menu.binding} on device ${menu.bindingDevice}, not ${ACTION} on pad`);
        } else {
          bits.push(`PadA on ${ACTION}'s pad cell waits (${cell().textContent})`);

          // ---- (e) keys bind nothing; Start cancels ---------------------------
          const keysBefore = input.getBinding(ACTION).join();
          window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyK', bubbles: true, cancelable: true }));
          window.dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyK', bubbles: true, cancelable: true }));
          input.clearAll();
          if (menu.binding !== ACTION) problems.push('(e) a keyboard key ended a pad capture');
          if (input.padBindings[ACTION].join() !== OLD) problems.push(`(e) a keyboard key moved ${ACTION}'s pad binding to ${input.padBindings[ACTION].join()}`);
          if (input.getBinding(ACTION).join() !== keysBefore) problems.push(`(e) a keyboard key during a pad capture rebound the keys to ${input.getBinding(ACTION).join()}`);
          setButton(synthetic, BTN.START, true);
          poll();
          const spent = !pad.pressed.has('PadStart');
          input.clearEdges();
          setButton(synthetic, BTN.START, false);
          poll();
          input.clearEdges();
          if (menu.binding) problems.push(`(e) PadStart did not cancel the capture (still ${menu.binding})`);
          if (input.padBindings[ACTION].join() !== OLD) problems.push(`(e) PadStart bound ${input.padBindings[ACTION].join()}`);
          if (!spent) problems.push('(e) PadStart is still in pad.pressed after it cancelled, so it would also pause');
          bits.push('a key binds nothing, Start cancels and is spent');

          // ---- (b) the first button struck is the binding ---------------------
          if (!startCapture() || menu.bindingDevice !== 'pad') problems.push('(b) the capture could not be started a second time');
          else {
            setButton(synthetic, BTN.RS, true);
            poll();
            const kept = pad.pressed.has(NEW);
            input.clearEdges();
            setButton(synthetic, BTN.RS, false);
            poll();
            input.clearEdges();
            if (menu.binding) problems.push(`(b) striking ${NEW} left the capture waiting for ${menu.binding}`);
            if (input.padBindings[ACTION][0] !== NEW) problems.push(`(b) ${ACTION} is on ${input.padBindings[ACTION].join()} after striking ${NEW}, want ${NEW}`);
            if (kept) problems.push(`(b) ${NEW} is still in pad.pressed after it was taken as the binding`);
            const label = cell() ? cell().textContent.trim() : '(no cell)';
            if (label !== 'R stick') problems.push(`(b) the page reads "${label}" for ${NEW}, want "R stick"`);
            bits.push(`${NEW} taken: ${ACTION} reads "${label}"`);
          }
        }

        // ---- (c) the game obeys ------------------------------------------------
        menu.hide();
        input.clearAll();
        if (!held(BTN.RS)) problems.push(`(c) holding ${NEW} did not hold ${ACTION}`);
        if (held(BTN.B)) problems.push(`(c) holding the old ${OLD} still holds ${ACTION}`);
        bits.push(`holding ${NEW} is ${ACTION}, ${OLD} is not`);

        // ---- (d) a reload ------------------------------------------------------
        const taken = input.padBindings[ACTION][0];
        input.resetPadBindings();
        if (input.padBindings[ACTION][0] !== OLD) problems.push('(d) throwing the pad map away left the rebind in place, so the load proves nothing');
        const loaded = loadBindings(input);
        if (input.padBindings[ACTION][0] !== taken) problems.push(`(d) after a load ${ACTION} is on ${input.padBindings[ACTION].join()}, want ${taken} (${loaded.why})`);
        const old = memoryStore();
        old.setItem(BINDINGS_KEY, JSON.stringify({ v: BINDINGS_VERSION, bindings: { jump: ['KeyJ'] } }));
        input.resetBindings();
        const before = loadBindings(input, old);
        if (input.padBindings[ACTION][0] !== OLD) problems.push(`(d) a record with no pad map left ${ACTION} on ${input.padBindings[ACTION].join()}, not the shipped ${OLD}`);
        if (input.getBinding('jump')[0] !== 'KeyJ') problems.push(`(d) a record with no pad map dropped its keys (${before.why})`);
        bits.push(`loaded back as ${taken}; a record from before L4 loads ${OLD}`);

        // ---- (f) the stick's sensitivity ---------------------------------------
        // The row persists through the real store and sets nothing else; neither
        // may outlive this check.
        menu.handlers = { ...was.handlers, onSettingChanged: null };
        SETTINGS.padLookScale = 1;
        menu.show('settings');
        menu.focus = 0;
        let steps = 0;
        const idOf = () => (menu.rows[menu.focus] && menu.rows[menu.focus].el.id) || '?';
        while (idOf() !== 'bl-pad-look' && steps < menu.rows.length) {
          pressPad(BTN.DOWN);
          steps++;
        }
        if (idOf() !== 'bl-pad-look') problems.push(`(f) PadDown ${steps} times never reached the pad look row (on ${idOf()})`);
        else {
          const push = () => {
            synthetic.axes[2] = 1;
            poll();
            const yaw = pad.look.yaw;
            synthetic.axes[2] = 0;
            poll();
            input.clearAll();
            return yaw;
          };
          const base = push();
          for (let i = 0; i < 20; i++) pressPad(BTN.RIGHT);
          const scaled = push();
          const scale = SETTINGS.padLookScale;
          if (!(scale > 1)) problems.push(`(f) twenty PadRight left padLookScale at ${scale}`);
          if (!(base < 0) || !(Math.abs(scaled - base * scale) < 1e-9)) {
            problems.push(`(f) a full right push turned ${scaled} at scale ${scale} and ${base} at 1, want ${base * scale}`);
          }
          bits.push(`pad look row after ${steps} PadDown: x${scale.toFixed(2)} turns ${scaled.toFixed(5)} against ${base.toFixed(5)}`);
        }
      } finally {
        menu.binding = null;
        menu.handlers = was.handlers;
        letGo(synthetic);
        poll();
        input.clearEdges();
        pad.source = was.source;
        input.lastDevice = was.device;
        pad.clearAll();
        input.resetBindings();
        for (const action of Object.keys(was.keys)) input.setBinding(action, was.keys[action]);
        for (const action of Object.keys(was.pads)) input.setPadBinding(action, was.pads[action]);
        try {
          if (was.stored === null) localStorage.removeItem(BINDINGS_KEY);
          else localStorage.setItem(BINDINGS_KEY, was.stored);
        } catch { /* a blocked store kept nothing to put back */ }
        SETTINGS.padLookScale = was.scale;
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
