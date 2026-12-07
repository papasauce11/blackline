/**
 * BLACKLINE - tests/lookfont.js
 *
 * AUTO suite (R7, D139, D142 point 3, spec 20.37): the real look sets the
 * HUD and the menus in Big Shoulders Stencil, and `classic` takes it off.
 *
 * The listed elements are read in classic first, and what each computes is
 * the baseline the restore is held to: the family *and* the weight, since a
 * look layer that left the weight behind would still have changed the page.
 * Then `real` is set and `fontReady()` awaited - the class goes on only after
 * the face has loaded - and every element must compute the stencil as the
 * first name in its stack, at the weight its role is given in config
 * (headings and the big numerals `heading`, everything else `body`).
 *
 * Overflow is read where it can be: an element with no box of its own (an
 * inline span, a `display:none` panel) has a `clientWidth` of 0 and says
 * nothing, so it is skipped, and the check demands a floor of boxes measured
 * so that "none overflowed" cannot be true of an empty list. The face is
 * condensed, so it is narrower than the monospace it replaces and the
 * clause holds a rule that ever widened a label (tracking, size) to account.
 *
 * Nothing here draws a frame. The menu and the HUD are put back as found:
 * the menu on the page it was on (or hidden), the HUD visible or not.
 *
 * The breaks: delete the `classList.remove` line in `apply` (ui/lookfont.js)
 * and (c) reds on every element; name `"${F.family} Black"` in STACK and (b)
 * reds, as the rule then names a family nothing ever loaded.
 *
 * Registered from tests/index.js. Nothing here imports main.js (Section 3.1).
 */

import { CONFIG } from '../config.js';
import { look, setLook } from '../look.js';
import { fontReady, FONT_CLASS } from '../ui/lookfont.js';

const F = CONFIG.look.font;

/** Where each element is looked for. `big` marks the ones that take the heading weight. */
const HUD = [
  { sel: '#bl-timer', what: 'the round timer', big: true },
  { sel: '#bl-centre .big', what: 'the reinsert countdown', big: true },
  { sel: '#bl-w-ammo', what: 'the Warden\'s ammo', big: true },
  { sel: '#bl-score', what: 'the score' },
  { sel: '#bl-vis-label', what: 'the visibility bar\'s label' },
  { sel: '#bl-g-smoke', what: 'the smoke count' },
  { sel: '#bl-charge', what: 'the charge line' },
  { sel: '#bl-prompt .text', what: 'the plant prompt' },
];
const MENU = [
  { sel: '#bl-title', what: 'the menu heading (h1)', big: true },
  { sel: 'button[data-action="play"]', what: 'the Play button' },
  { sel: 'button[data-action="credits"]', what: 'the Credits button' },
  { sel: '.card > .tag', what: 'the map tag line' },
  { sel: '.card > .row', what: 'the map row (body text)' },
  { sel: '#bl-version', what: 'the version footer' },
];

/** The first family of a computed `font-family` list, unquoted. */
function firstFamily(value) {
  return value.split(',')[0].trim().replace(/^["']|["']$/g, '');
}

export function register(debugTools) {
  debugTools.registerAutoTest({
    id: 'the-real-look-sets-the-hud-and-menus-in-the-stencil-and-classic-takes-it-off',
    spec: 'Section 20.37 (R7, D139, D142)',
    name: 'Under the real look the HUD and the menu compute Big Shoulders Stencil (loaded from its manifest path alone, no listed element overflowing) and classic gives back every element\'s family and weight',
    run: async (h) => {
      const problems = [];
      const was = look();
      const hud = h.hud;
      const menu = h.menu;
      const hudWasVisible = hud.visible;
      const menuWasOpen = menu.open;
      const menuPage = menu.page;
      const root = document.documentElement;

      try {
        if (was !== 'classic') setLook('classic');
        hud.setVisible(true);
        menu.show('main');

        const listed = [
          ...HUD.map((e) => ({ ...e, host: hud.root, surface: 'HUD' })),
          ...MENU.map((e) => ({ ...e, host: menu.root, surface: 'menu' })),
        ];
        for (const e of listed) {
          e.el = e.host.querySelector(e.sel);
          e.name = `${e.surface} ${e.what} (${e.sel})`;
          if (!e.el) problems.push(`${e.name} is not in the page`);
        }
        const present = listed.filter((e) => e.el);
        const read = () => present.map((e) => {
          const s = getComputedStyle(e.el);
          return { family: s.fontFamily, weight: s.fontWeight };
        });

        const classic = read();
        if (root.classList.contains(FONT_CLASS)) problems.push(`(c) classic starts with <html class="${FONT_CLASS}"> on`);
        present.forEach((e, i) => {
          if (firstFamily(classic[i].family) === F.family) problems.push(`(b) ${e.name} computes "${F.family}" in classic before the real look is set`);
        });

        // The real look: the face in, then the class.
        setLook('real');
        await fontReady();

        // (a)
        if (!document.fonts.check(`16px "${F.family}"`)) problems.push(`(a) document.fonts.check says "${F.family}" is not loaded`);
        const faces = [...document.fonts].filter((f) => f.family.replace(/^["']|["']$/g, '') === F.family);
        if (!faces.length) problems.push(`(a) document.fonts holds no FontFace named "${F.family}"`);
        else if (!faces.some((f) => f.status === 'loaded')) problems.push(`(a) the FontFace "${F.family}" is ${faces[0].status}, not loaded`);
        const origin = location.origin;
        const fontRequests = performance.getEntriesByType('resource')
          .map((e) => e.name)
          .filter((n) => /\.(ttf|otf|woff2?)([?#]|$)/i.test(n));
        if (!fontRequests.length) problems.push('(a) the page made no font request the resource timing buffer holds');
        for (const name of fontRequests) {
          const rel = name.startsWith(`${origin}/`) ? name.slice(origin.length + 1).split(/[?#]/)[0] : name;
          if (rel !== F.path) problems.push(`(a) the page requested the font ${rel}, which is not the manifest path ${F.path}`);
        }
        if (!root.classList.contains(FONT_CLASS)) problems.push(`(a) the real look is set and the font loaded, and <html> has no class "${FONT_CLASS}"`);

        // (b)
        const real = read();
        present.forEach((e, i) => {
          const fam = firstFamily(real[i].family);
          if (fam !== F.family) problems.push(`(b) ${e.name} computes font-family "${real[i].family}", not "${F.family}" first`);
          const want = e.big ? F.heading : F.body;
          if (Number(real[i].weight) !== want) problems.push(`(b) ${e.name} computes font-weight ${real[i].weight}, not ${want} (${e.big ? 'heading' : 'body'})`);
        });

        // (d)
        let measured = 0;
        for (const e of present) {
          const el = e.el;
          if (el.clientWidth <= 0) continue;
          measured++;
          if (el.scrollWidth > el.clientWidth + 1) {
            problems.push(`(d) ${e.name} overflows in real: scrollWidth ${el.scrollWidth} over clientWidth ${el.clientWidth}`);
          }
        }
        if (measured < 6) problems.push(`(d) only ${measured} of ${present.length} listed elements have a box to measure, under the floor of 6`);

        // (c)
        setLook('classic');
        if (root.classList.contains(FONT_CLASS)) problems.push(`(c) classic is set and <html> still has class "${FONT_CLASS}"`);
        const back = read();
        present.forEach((e, i) => {
          if (back[i].family !== classic[i].family) problems.push(`(c) ${e.name} computes font-family "${back[i].family}" after classic, was "${classic[i].family}"`);
          if (back[i].weight !== classic[i].weight) problems.push(`(c) ${e.name} computes font-weight ${back[i].weight} after classic, was ${classic[i].weight}`);
        });

        const listedNames = present.map((e) => e.name).join('; ');
        return {
          pass: problems.length === 0,
          detail: problems.length
            ? problems.join(' | ')
            : `family "${F.family}" (fallback ${F.fallback.split(',')[0]}); ${present.length} elements first-family stencil in real, ${F.heading} on the big ones and ${F.body} on the rest, ${measured} boxes none overflowing, all back to classic's own family and weight; the only font request was ${F.path}: ${listedNames}`,
        };
      } finally {
        // F2: leave nothing but a clean presentation: the look, the menu and the HUD as found.
        setLook(was);
        if (menuWasOpen) menu.show(menuPage); else menu.hide();
        hud.setVisible(hudWasVisible);
      }
    },
  });
}
