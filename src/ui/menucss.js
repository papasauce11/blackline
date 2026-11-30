/**
 * BLACKLINE — ui/menucss.js
 *
 * The main menu's stylesheet (Section 13). Split out of `menu.js` when H5 gave
 * the menu cards, a keyboard focus ring and three more pages: the rules were
 * about to be half the module, and a stylesheet is the part of a menu that
 * never needs reading to follow the logic.
 *
 * Layering (Section 3.1): imports config only, as `menu.js` does.
 */

import { CONFIG } from '../config.js';

const P = CONFIG.palette;
const T = CONFIG.menu.thumbnail;
const hex = (value) => `#${value.toString(16).padStart(6, '0')}`;

/**
 * One rule for the focus ring, used by every focusable row. The menu is driven
 * by arrow keys as well as the mouse (H5) and `Tab` is one of the suppressed
 * keys (config.js), so the browser's own focus outline never appears here and
 * the ring has to be drawn by the menu itself.
 */
const FOCUS = `
#bl-menu .focused { outline: none; }
#bl-menu button.focused, #bl-menu .mapcard.focused {
  background: rgba(47,214,195,0.14); border-color: ${hex(P.shadeTeal)};
}
#bl-menu .row.focused { border-bottom-color: ${hex(P.shadeTeal)}; }
#bl-menu .row.focused span { opacity: 1; }
#bl-menu .row.focused .value::after { content: ' ‹›'; opacity: 0.6; }
/* A row that *is* a value - which is every settings row, because _rows()
   is handed the .value span and not the .row around it - so the two
   rules above never matched one and the ring was invisible on all of them.
   Found while H8 was walking the controls page's thirty-five. */
#bl-menu .value.focused::after { content: ' ‹›'; opacity: 0.6; }
`;

export const MENU_CSS = `
#bl-menu {
  position: fixed; inset: 0; z-index: 40; display: flex; align-items: center;
  justify-content: center; background: rgba(10,13,16,0.94);
  font: 13px/1.6 ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  color: ${hex(P.shadeTeal)}; letter-spacing: 0.1em; text-transform: uppercase;
  overflow: auto;
}
#bl-menu.hidden { display: none; }
#bl-menu .card { min-width: 340px; max-width: 560px; padding: 24px 0; }
#bl-menu h1 { font-size: 30px; letter-spacing: 0.42em; margin: 0 0 4px; }
#bl-menu .tag { opacity: 0.5; font-size: 11px; margin-bottom: 28px; letter-spacing: 0.2em; }
#bl-menu button {
  display: block; width: 100%; margin: 0 0 8px; padding: 12px 16px; cursor: pointer;
  background: transparent; color: inherit; font: inherit; letter-spacing: 0.14em;
  text-transform: uppercase; text-align: left;
  border: 1px solid rgba(47,214,195,0.35);
}
#bl-menu button:hover { background: rgba(47,214,195,0.12); border-color: ${hex(P.shadeTeal)}; }
#bl-menu .row { display: flex; justify-content: space-between; align-items: center;
  padding: 9px 0; border-bottom: 1px solid rgba(47,214,195,0.14); }
#bl-menu .row span { opacity: 0.7; }
#bl-menu .row .value { opacity: 1; color: ${hex(P.hazardOrange)}; cursor: pointer; }
#bl-menu .row .plain { opacity: 1; color: ${hex(P.shadeTeal)}; }
#bl-menu input[type=range] { width: 150px; accent-color: ${hex(P.shadeTeal)}; }
#bl-menu .back { margin-top: 20px; opacity: 0.6; }
/* H14: the crash page's lines are what the code said, so they are not shouted. */
#bl-menu .row .crashline {
  opacity: 1; max-width: 72%; text-align: right; text-transform: none;
  letter-spacing: 0.03em; overflow-wrap: anywhere; color: ${hex(P.hazardOrange)};
}
/* H12: the report box, plain text a player can select and copy by hand. */
#bl-menu textarea {
  width: 100%; box-sizing: border-box; margin-top: 8px; padding: 8px;
  font: 11px/1.4 ui-monospace, Consolas, monospace; letter-spacing: 0; text-transform: none;
  background: #05070a; color: inherit; border: 1px solid rgba(47,214,195,0.35); resize: vertical;
}
#bl-menu .footer { margin-top: 22px; font-size: 10px; letter-spacing: 0.18em; opacity: 0.4; }

/* H5: a card per registered map, its picture rendered at boot from the map's
   own geometry (thumbnails.js). The strip is a grid so a third map lands
   beside the two rather than stretching them. */
#bl-menu .maps {
  display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));
  gap: 10px; margin: 0 0 18px;
}
#bl-menu .mapcard {
  width: 100%; margin: 0; padding: 0; overflow: hidden; text-align: left;
  border: 1px solid rgba(47,214,195,0.35); background: transparent;
  color: inherit; font: inherit; cursor: pointer;
}
#bl-menu .mapcard[aria-current=true] { border-color: ${hex(P.shadeTeal)}; }
#bl-menu .mapcard .thumb {
  display: block; width: 100%; aspect-ratio: ${T.width} / ${T.height};
  background: #05070a; object-fit: cover;
}
#bl-menu .mapcard .label { display: block; padding: 8px 12px 10px; }
#bl-menu .mapcard .mapname { display: block; font-size: 12px; letter-spacing: 0.16em; }
#bl-menu .mapcard .mapnote {
  display: block; margin-top: 3px; font-size: 10px; letter-spacing: 0.18em; opacity: 0.5;
}
#bl-menu .mapcard[aria-current=true] .mapnote { color: ${hex(P.hazardOrange)}; opacity: 0.9; }

/* H8: the controls page. A binding row is four cells - the action, who else
   is on its key, the key itself and the row's own reset - so the keys and
   the reset get widths of their own rather than sharing the value slot with
   the label, and thirty-five rows still read as a list. */
#bl-menu .bindrow .what { flex: 0 0 34%; }
#bl-menu .bindrow .clash {
  flex: 1; text-align: right; padding-right: 14px; font-size: 10px;
  letter-spacing: 0.14em; color: ${hex(P.wardenOrange)}; opacity: 0.95;
}
#bl-menu .bindrow .value { min-width: 96px; text-align: right; }
#bl-menu .bindrow .value.waiting { color: ${hex(P.shadeTeal)}; }
/* L4: the pad's cell, narrower than the key's - the pad's labels are short -
   and orange when its button is on another action too. */
#bl-menu .bindrow .value.pad { min-width: 64px; margin-left: 10px; font-size: 11px; white-space: nowrap; }
#bl-menu .bindrow .value.pad.shared { color: ${hex(P.wardenOrange)}; }
#bl-menu .bindrow .value.pad.waiting { color: ${hex(P.shadeTeal)}; }
#bl-menu .bindrow .value.small {
  min-width: 0; margin-left: 18px; font-size: 10px; opacity: 0.4;
  color: ${hex(P.shadeTeal)};
}
/* H20: the groups two abreast, each under a heading the ring passes over,
   so seventeen actions fit a 720p window with no scrolling. H22 gave the
   settings page the same four headings and the same two columns, which is
   why these are .groups and not .bindgroups any more.

   Two columns by column-count rather than by grid, because the two pages
   have very differently sized groups and the browser's own balancing is the
   only thing that keeps either of them short: the settings page's look group
   is eight rows against audio's one, and a grid row is as tall as its
   tallest cell, so the grid that suited four even binding groups would leave
   half a column of air here. break-inside is what keeps a group whole. */
#bl-menu .card.wide { max-width: 900px; width: 900px; }
#bl-menu .groups { column-count: 2; column-gap: 44px; }
#bl-menu .group {
  margin-bottom: 14px; break-inside: avoid; page-break-inside: avoid;
}
#bl-menu .grouphead {
  font-size: 10px; letter-spacing: 0.3em; opacity: 0.45; padding-bottom: 2px;
  border-bottom: 1px solid rgba(47,214,195,0.35);
}
/* A grouped row is tighter than a lone one: the padding H20 measured the
   controls page at, which H22 brought the settings rows to as well. */
#bl-menu .groups .row { padding: 5px 0; }

/* The how-to-play and credits pages: running text, so the menu's uppercase
   tracking is turned off for the body of them. */
#bl-menu .prose { text-transform: none; letter-spacing: 0.03em; opacity: 0.8; font-size: 12px; line-height: 1.8; }
#bl-menu .prose p { margin: 0 0 12px; }
#bl-menu table { width: 100%; border-collapse: collapse; }
#bl-menu td { padding: 4px 0; border-top: 1px solid rgba(255,255,255,0.08); }
#bl-menu td.key { width: 34%; }
#bl-menu td.does { opacity: 0.7; text-transform: none; letter-spacing: 0.03em; }
${FOCUS}
`;
