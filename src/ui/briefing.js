/**
 * BLACKLINE — ui/briefing.js
 *
 * The round-start briefing and controls card (C2). Per role: the objective
 * in one line, the three sites named, the controls. It goes up on the
 * player's routes into a round - Play, Free roam, Next round - never from
 * `initMatch` itself, which every AUTO check calls; and it holds the round
 * until any key or mouse button, which the frame reads through the Input
 * the way it reads Esc and spends, so the key that starts the round is not
 * also a jump. `SETTINGS.briefing` is the setting that skips it.
 *
 * Layering (Section 3.1): imports config only. It is handed the match, the
 * round number, the sites and the live bindings and renders them; the
 * controls are read from the bindings so a rebind shows the key you would
 * press, and the numbers are the round's own, so the card cannot disagree
 * with the rule it describes.
 */

import { CONFIG } from '../config.js';

const P = CONFIG.palette;
const R = CONFIG.round;
const hex = (value) => `#${value.toString(16).padStart(6, '0')}`;

const CSS = `
#bl-briefing {
  position: fixed; inset: 0; z-index: 30; display: none; align-items: center;
  justify-content: center; background: rgba(10,13,16,0.9);
  font: 12px/1.7 ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  color: ${hex(P.shadeTeal)}; letter-spacing: 0.1em; text-transform: uppercase;
}
#bl-briefing.open { display: flex; }
#bl-briefing.warden { color: ${hex(P.wardenOrange)}; }
#bl-briefing .card { min-width: 460px; max-width: 560px; }
#bl-briefing h1 { font-size: 22px; letter-spacing: 0.3em; margin: 0 0 2px; }
#bl-briefing .sub { opacity: 0.55; font-size: 11px; margin-bottom: 18px; }
#bl-briefing .objective { font-size: 13px; line-height: 1.6; margin-bottom: 14px; }
#bl-briefing .lens { margin-bottom: 14px; opacity: 0.7; }
#bl-briefing .sites { margin-bottom: 18px; opacity: 0.85; }
#bl-briefing .sites b { font-weight: normal; color: ${hex(P.hazardOrange)}; }
#bl-briefing table { width: 100%; border-collapse: collapse; }
#bl-briefing td { padding: 4px 0; border-top: 1px solid rgba(255,255,255,0.08); }
#bl-briefing td.key { width: 34%; opacity: 1; }
#bl-briefing td.does { opacity: 0.7; }
#bl-briefing .foot { margin-top: 22px; opacity: 0.55; font-size: 11px; }
`;

/** What a `KeyboardEvent.code` (or MouseN) reads as on the card. */
const KEY_LABELS = {
  Space: 'Space', Escape: 'Esc', Tab: 'Tab', Enter: 'Enter',
  ControlLeft: 'Ctrl', ControlRight: 'Ctrl', ShiftLeft: 'Shift', ShiftRight: 'Shift',
  AltLeft: 'Alt', AltRight: 'Alt',
  ArrowUp: 'Up', ArrowDown: 'Down', ArrowLeft: 'Left', ArrowRight: 'Right',
  Mouse0: 'LMB', Mouse1: 'MMB', Mouse2: 'RMB',
};

export function keyLabel(code) {
  if (KEY_LABELS[code]) return KEY_LABELS[code];
  return code.replace(/^(Key|Digit)/, '');
}

/**
 * What a pad code is drawn as where a key would be (L2): the face buttons as
 * the circled letters the pad prints, the shoulders and triggers as the two
 * letters printed on them, the d-pad as the arrow itself, a stick click as
 * its name. PROVISIONAL styling (D84, the lead's defensible default): one
 * `PAD_GLYPHS` line redirects any of them. The controls page keeps plain
 * words (`PAD_LABELS` in menupages.js) - a table of bindings reads better in
 * words, a prompt mid-round reads better as the shape on the pad.
 */
const PAD_GLYPHS = {
  PadA: '\u24B6', PadB: '\u24B7', PadX: '\u24CD', PadY: '\u24CE',
  PadLB: 'LB', PadRB: 'RB', PadLT: 'LT', PadRT: 'RT',
  PadBack: 'Back', PadStart: 'Start', PadLS: 'LS', PadRS: 'RS',
  PadUp: '\u2191', PadDown: '\u2193', PadLeft: '\u2190', PadRight: '\u2192',
};

/** A pad code as the prompt draws it; a code with no glyph shows as itself. */
export function padGlyph(code) {
  return PAD_GLYPHS[code] || code;
}

/**
 * Every key bound to an action, `W / Up`; the first alone for a cluster. With
 * a `pad` (L2: `{ bindings }`, given when the pad was the last device) the
 * pad's glyphs instead - and an action the pad has no button for still shows
 * the key that works, never `unbound`.
 */
function keys(bindings, action, firstOnly = false, pad = null) {
  const padCodes = pad && pad.bindings[action];
  if (padCodes && padCodes.length) return (firstOnly ? padCodes.slice(0, 1) : padCodes).map(padGlyph).join(' / ');
  const codes = bindings[action] || [];
  if (!codes.length) return 'unbound';
  return (firstOnly ? codes.slice(0, 1) : codes).map(keyLabel).join(' / ');
}

/** One action's label as a prompt draws it (L5): the HUD's `hold X to plant` reads the same keys the card does. */
export { keys as actionLabel };

/**
 * The one line that says what this round is for. Exported because the main
 * menu's *How to play* page says the same thing and must not say it twice in
 * two places (H5): the card and the page are one sentence, read from the same
 * live bindings.
 */
export function objectiveLine(match, bindings, pad = null) {
  const interact = keys(bindings, 'interact', true, pad);
  if (!match.objectiveEnabled) {
    return 'Free roam: no opponent, no clock, no score. Learn the map, feel the gun, try the gadgets.';
  }
  if (match.role === 'warden') {
    // A stand, not a hold: the defuse runs on reach alone (Section 10.1) and reads no key.
    return `Find the Shade before it plants. Once it has, stand at the charge `
      + `for ${R.defuseHoldTime} seconds to defuse it before the ${R.detonationTime}-second clock runs out.`;
  }
  return `Plant the charge anywhere in a site room - hold ${interact} for ${R.plantHoldTime} seconds - `
    + `and keep the Warden off it for ${R.detonationTime} seconds. ${CONFIG.shade.lives} lives; `
    + `${Math.round(R.duration / 60)} minutes to plant.`;
}

/**
 * The Shade's two vision modes in one sentence (M4), for the card and the
 * How to play page the way `objectiveLine` is: the keys are the live
 * bindings, the range is the rule's own number, and the Warden, who has
 * neither, gets nothing.
 */
export function lensLine(match, bindings, pad = null) {
  if (match.role === 'warden') return '';
  return `Night vision (${keys(bindings, 'nightVision', true, pad)}) lifts the dark; the x-ray (${keys(bindings, 'xray', true, pad)}) `
    + `draws the Warden through crates, ducts and other thin cover within ${CONFIG.shade.xray.range} metres, never through a wall. `
    + 'They share one lens: turning one on turns the other off.';
}

/** The rows of the controls table for a role: `[keys, what it does]`. Shared with the menu's How to play page (H5). */
export function controlRows(match, bindings, pad = null) {
  const b = bindings;
  const k = (action, firstOnly = false) => keys(b, action, firstOnly, pad);
  const move = ['forward', 'left', 'back', 'right'].map((a) => k(a, true)).join(' ');
  // A stick, not a fallback: the sticks are axes, and an axis has no code to glyph.
  const rows = [
    [pad ? 'L stick' : move, 'move'],
    [pad ? 'R stick' : 'Mouse', 'look'],
    [k('sprint'), 'sprint'],
  ];
  if (match.role === 'warden') {
    rows.push(
      [k('fire'), 'fire'],
      [k('ads'), 'aim down sights'],
      [k('reload'), 'reload'],
    );
    if (match.objectiveEnabled) rows.push(['no key', 'defuse - stand at the charge']);
    rows.push([k('torch'), 'torch - on and off, the night map only']);
    rows.push([[1, 2, 3].map((n) => k(`gadget${n}`, true)).join(' '), 'stun grenade, frag, alarm camera']);
  } else {
    rows.push(
      [k('crouch'), 'crouch - slide from a sprint'],
      [k('jump'), 'jump, climb - at a high ledge tap to hang, hold to go over'],
    );
    if (match.objectiveEnabled) rows.push([k('interact'), 'plant - hold in a site room']);
    rows.push(
      [k('melee'), 'knife'],
      [k('nightVision'), 'night vision - on and off'],
      [k('xray'), 'x-ray - on and off'],
      [[1, 2, 3].map((n) => k(`gadget${n}`, true)).join(' '), 'smoke, flashbang, taser'],
    );
  }
  rows.push([k('pause'), 'pause']);
  return rows;
}

export class Briefing {
  constructor() {
    this.style = document.createElement('style');
    this.style.textContent = CSS;
    document.head.appendChild(this.style);

    this.root = document.createElement('div');
    this.root.id = 'bl-briefing';
    document.body.appendChild(this.root);
  }

  dispose() {
    this.root.remove();
    this.style.remove();
  }

  get open() {
    return this.root.classList.contains('open');
  }

  /** Everything on the card, as one string a check can read. */
  get text() {
    return this.root.textContent;
  }

  hide() {
    this.root.classList.remove('open');
  }

  /**
   * The press that starts the round. Spent - held keys and edges dropped -
   * so a Space that dismissed the card is not also the round's first jump,
   * and an Esc is not also a pause.
   * @param {import('../input.js').Input} input
   */
  dismiss(input) {
    this.hide();
    input.clearAll();
  }

  /**
   * @param {object} state
   * @param {object} state.match the match record (`role`, `mode`, `objectiveEnabled`)
   * @param {number} state.round the round about to start
   * @param {{id:string,name:string}[]} state.sites the map's plant sites
   * @param {Record<string,string[]>} state.bindings the Input's live action map
   * @param {{bindings:Record<string,string[]>}} [state.pad] the Input's `padBindings`, given only when the pad was the last device (L2)
   * @param {string} [state.mapName] the map's name, after the sites (D1)
   */
  show({ match, round, sites, bindings, mapName, pad = null }) {
    const warden = match.role === 'warden';
    const heading = match.objectiveEnabled ? `Round ${round}` : 'Free roam';
    const where = mapName ? ` &middot; <i>${mapName}</i>` : '';
    this.root.classList.toggle('warden', warden);
    this.root.innerHTML = `
      <div class="card">
        <h1>${heading}</h1>
        <div class="sub">you are the ${warden ? 'Warden' : 'Shade'}</div>
        <div class="objective">${objectiveLine(match, bindings, pad)}</div>
        ${warden ? '' : `<div class="lens">${lensLine(match, bindings, pad)}</div>`}
        <div class="sites">${(sites || []).map((site) => `<span><b>${site.id}</b> ${site.name}</span>`).join(' &middot; ')}${where}</div>
        <table><tbody>
          ${controlRows(match, bindings, pad).map(([key, does]) => `
            <tr><td class="key">${key}</td><td class="does">${does}</td></tr>`).join('')}
        </tbody></table>
        <div class="foot">any key to start &middot; the briefing can be turned off in settings</div>
      </div>`;
    this.root.classList.add('open');
  }
}

export function createBriefing() {
  return new Briefing();
}
