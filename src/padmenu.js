/**
 * BLACKLINE - padmenu.js
 *
 * The pad in the menus (L3): the d-pad and the left stick walk the ring, A
 * activates, B goes back. Layering (Section 3.1): may import from config only;
 * the menu is handed in, and it is `Menu.nav` that does the work, so the pad
 * can do nothing the keyboard cannot.
 *
 * Polled from `Input.pollPad`, so it reads the pad's edges the frame they are
 * struck and before any fixed step can. Every code it acts on is taken out of
 * `pad.pressed`: A that activated a row must not also be the jump or the
 * interact on the frame the menu closes, which is the reason a menu that merely
 * watched would be wrong. Start is not touched - `pause` is bound to it and
 * `main.js` toggles the pause menu from `input.pressed('pause')`.
 */

import { CONFIG } from './config.js';

/** Pad code -> menu verb. */
const VERBS = [
  ['PadUp', 'prev'], ['PadDown', 'next'], ['PadLeft', 'less'], ['PadRight', 'more'],
  ['PadA', 'go'], ['PadB', 'back'],
];

export class PadMenu {
  /** @param {{pad: object, menu: object}} parts */
  constructor({ pad, menu }) {
    this.pad = pad;
    this.menu = menu;
    /** The stick is past `press` and has not yet fallen under `release`. */
    this._latched = false;
  }

  poll() {
    const { pad, menu } = this;
    const verbs = [];

    // The latch follows the stick whether or not a menu is up, so a stick
    // already held over when the menu opens is not a step the player never made.
    const x = pad.move.x;
    const y = pad.move.y;
    const reach = Math.max(Math.abs(x), Math.abs(y));
    const M = CONFIG.pad.menuStick;
    let stick = null;
    if (reach < M.release) this._latched = false;
    else if (reach >= M.press && !this._latched) {
      this._latched = true;
      // y is up-positive, so up is the way back along the ring.
      if (Math.abs(y) >= Math.abs(x)) stick = y > 0 ? 'prev' : 'next';
      else stick = x > 0 ? 'more' : 'less';
    }

    if (!menu.open) return;
    if (menu.binding) {
      // A keyboard capture is the keyboard's whole attention (H8); the pad does
      // not end it, and does not move the ring under it. A pad capture (L4) is
      // the pad's: the first code struck - `pressed` is in the order they
      // arrived - is the answer, and is spent so the game cannot also act on
      // it. Start is spent too when it cancels, or `pause` would open the pause
      // menu on top of the page it was meant to leave.
      if (menu.bindingDevice !== 'pad') return;
      for (const code of pad.pressed) {
        if (menu.bindPad(code)) pad.pressed.delete(code);
        break;
      }
      return;
    }

    if (stick) menu.nav(stick);
    for (const [code, verb] of VERBS) {
      if (pad.pressed.has(code) && menu.nav(verb)) verbs.push(code);
    }
    for (const code of verbs) pad.pressed.delete(code);
  }
}
