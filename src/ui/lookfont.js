/**
 * BLACKLINE - ui/lookfont.js
 *
 * The real look's one font (R7, D139, D142 point 3): the HUD, the menus and
 * the briefing set in Big Shoulders Stencil. Subscribed to `onLook`
 * (look.js): `real` loads the face through `assets.js` and then puts a class
 * on the document root; `classic` takes the class off, and since every rule
 * below sits behind that class the page computes the families and weights it
 * always did. Nothing in hud.js, menucss.js or briefing.js is touched.
 *
 * The class goes on **after** the face is loaded, never before: a page that
 * named a family it had not got would draw the fallback for the length of the
 * fetch and then jump. A load that fails leaves the class off and the page in
 * classic's type, which is the honest fallback; `fontReady()` is what a check
 * awaits.
 *
 * The rules use `!important` on font-family and font-weight only, because the
 * existing ones are `font:` shorthands behind ids (`#bl-hud`, `#bl-menu
 * .bindrow .value.pad`) and a look layer that has to beat them without editing
 * classic's CSS has no other lever.
 *
 * Layering: config, look.js and assets.js; no system.
 */

import { CONFIG } from '../config.js';
import { lookIsReal, onLook } from '../look.js';
import { loadFont } from '../assets.js';

const F = CONFIG.look.font;

/** The class on the document root while the real look's type is on. */
export const FONT_CLASS = 'bl-look-real';

/** The surfaces the font takes: the HUD, the menu (and the controls it draws), the briefing. */
const SURFACES = '#bl-hud, #bl-menu, #bl-briefing';

/** Headings and the big numerals: the title, the briefing's title, the timer, the countdown, the ammo. */
const HEADINGS = '#bl-menu h1, #bl-briefing h1, #bl-timer, #bl-centre .big, #bl-w-ammo';

const R = `html.${FONT_CLASS}`;
const STACK = `"${F.family}", ${F.fallback}`;

const CSS = `
${SURFACES.split(', ').map((s) => `${R} ${s}, ${R} ${s} *`).join(',\n')} {
  font-family: ${STACK} !important; font-weight: ${F.body} !important; }
${HEADINGS.split(', ').map((s) => `${R} ${s}`).join(',\n')} {
  font-weight: ${F.heading} !important; }
`;

let style = null;
let ready = Promise.resolve();

/** Resolves when the font of the look now drawn is in and its class is on (or the load has failed). */
export function fontReady() {
  return ready;
}

function apply(real) {
  const root = document.documentElement;
  if (!real) {
    root.classList.remove(FONT_CLASS);
    return;
  }
  ready = loadFont(F.path, F.family).then(
    // The look may have gone back to classic while the file was coming.
    () => { if (lookIsReal()) root.classList.add(FONT_CLASS); },
    (err) => { console.warn(`lookfont: ${F.path} did not load; the real look keeps classic's type (${err.message})`); }
  );
}

/** Install once at boot, after the HUD and menu exist. Returns the uninstall. */
export function installLookFont() {
  if (!style) {
    style = document.createElement('style');
    style.textContent = CSS;
    document.head.appendChild(style);
  }
  apply(lookIsReal());
  const off = onLook((name) => apply(name === 'real'));
  return () => {
    off();
    document.documentElement.classList.remove(FONT_CLASS);
    style.remove();
    style = null;
  };
}
