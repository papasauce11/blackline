/**
 * BLACKLINE - tests/plantprompt.js
 *
 * AUTO suite (L5): the hold prompt names the key the player bound.
 *
 * The prompt in the middle of the screen was the one label in the game that
 * did not read the live bindings: it said `hold E to plant` whatever
 * `interact` was bound to, and whatever was in the player's hand. It now says
 * what `hudstate.js` composes (the first interact code, or the pad's glyph
 * when the pad was the last device - L2's rule), so a check has to move the
 * binding and the device and read the HUD back, through the real frame.
 *
 *   (a) default bindings, as the Shade in a site: `hold <default key> to plant`
 *   (b) interact rebound to a second key from the controls page (the path
 *       H8's checks use): the prompt names that key, and no longer `E`
 *   (c) the pad was the last thing touched: the prompt shows the glyph of
 *       the pad's interact button and not either key
 *   (d) the Warden at a planted charge reads `defusing` and never a plant
 *       prompt - her defuse is standing at the charge, so it names no key
 *
 * **The break.** Put the literal `'hold E to plant'` back in `src/ui/hud.js`'s
 * `promptText.textContent` assignment and (b) and (c) red - (b) because the
 * rebound key is not what it reads, (c) because the glyph is not - while (a)
 * and (d) stay green on the default `E`.
 *
 * Registered from tests/index.js. Nothing here imports main.js (Section 3.1).
 */

import { CONFIG, DEFAULT_BINDINGS, DEFAULT_PAD_BINDINGS, SETTINGS } from '../config.js';
import { padGlyph, keyLabel } from '../ui/briefing.js';
import { spotOffTheRing, plantAt } from './plantspots.js';
import { keepBindings, rebindFromTheKeyboard } from './bindings.js';

const R = CONFIG.round;
const FRAME = 1 / 60;
const SPARE = 'KeyQ';
const BTN_LS = 10;

/** A standard pad at rest, the shape padinput.js hands `pad.source`. */
function syntheticPad() {
  return {
    connected: true, mapping: 'standard', index: 0, id: 'synthetic', axes: [0, 0, 0, 0],
    buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })),
  };
}

export function register(debugTools) {
  debugTools.registerAutoTest({
    id: 'the-plant-prompt-names-the-key-the-player-bound',
    spec: 'L5, Section 13',
    name: 'The HUD hold prompt reads the live interact binding: the default key, a rebound key and not E, the pad glyph when the pad was last, and defuse for the Warden at a planted charge',
    run: (h) => {
      const problems = [];
      const readings = [];
      const input = h.input;
      const hud = h.hud;
      const pad = input.pad;
      if (!hud) return { pass: false, detail: 'no HUD' };
      if (!pad) return { pass: false, detail: 'input.pad is null: boot.js did not hand the game a pad' };
      const restoreBindings = keepBindings(input);
      const was = { source: pad.source, device: input.lastDevice, briefing: SETTINGS.briefing };
      const synthetic = syntheticPad();
      pad.source = () => [synthetic];
      const defaultKey = keyLabel(DEFAULT_BINDINGS.interact[0]);
      const padKey = padGlyph(DEFAULT_PAD_BINDINGS.interact[0]);

      /** The prompt after a few rendered frames, on a cheap picture: the HUD is built in the frame. */
      const read = () => {
        h.cheapPicture(() => { for (let i = 0; i < 3; i++) h.renderFrame(FRAME); });
        return hud.el.promptText.style.display === 'none' ? '' : hud.el.promptText.textContent;
      };
      const round = (role) => {
        input.clearAll();
        h.initMatch({ mode: 'competitive', role, ai: false, objective: true });
        h.menu.hide();
        h.setPaused(false);
      };

      try {
        SETTINGS.briefing = false;
        input.lastDevice = 'keys';
        round('shade');
        const site = h.map.sites[0];
        const spot = spotOffTheRing(h, site, R.siteRadius * 3);
        const stand = () => {
          h.shade.reset(h.map.shadeSpawns[0]);
          h.shade.position.set(spot.x, spot.y + CONFIG.shade.standHeight / 2 + 0.05, spot.z);
          h.shade.velocity.set(0, 0, 0);
        };

        // ---- (a) the default key ------------------------------------------
        stand();
        const wantDefault = `hold ${defaultKey} to plant`;
        const a = read();
        if (a !== wantDefault) problems.push(`(a) default bindings: the prompt reads "${a}", want "${wantDefault}"`);
        else readings.push(`"${a}"`);

        // ---- (b) a rebind, from the controls page -------------------------
        h.menu.show('settings');
        const toControls = h.menu.root.querySelector('[data-action=controls]');
        if (toControls) toControls.click();
        problems.push(...rebindFromTheKeyboard(h.menu, 'interact', SPARE).map((p) => `(b) ${p}`));
        h.menu.binding = null;
        h.menu.hide();
        h.setPaused(false);
        input.clearAll();
        stand();
        const wantSpare = `hold ${keyLabel(SPARE)} to plant`;
        const b = read();
        if (b !== wantSpare) problems.push(`(b) interact on ${SPARE}: the prompt reads "${b}", want "${wantSpare}"`);
        else if (b.indexOf(` ${defaultKey} `) !== -1) problems.push(`(b) the prompt still names ${defaultKey}`);
        else readings.push(`"${b}" after the rebind`);

        // ---- (c) the pad was last -----------------------------------------
        // One poll with a button down is the pad being picked up; the button
        // is let go before the frames so nothing here presses a thing.
        synthetic.buttons[BTN_LS].pressed = true;
        synthetic.buttons[BTN_LS].value = 1;
        input.pollPad(FRAME);
        synthetic.buttons[BTN_LS].pressed = false;
        synthetic.buttons[BTN_LS].value = 0;
        input.pollPad(FRAME);
        input.clearAll();
        stand();
        const wantPad = `hold ${padKey} to plant`;
        const c = input.lastDevice === 'pad' ? read() : `(the device is ${input.lastDevice})`;
        if (c !== wantPad) problems.push(`(c) pad last: the prompt reads "${c}", want "${wantPad}"`);
        else readings.push(`"${c}" with the pad last`);

        // ---- (d) the Warden at a planted charge ---------------------------
        input.lastDevice = 'keys';
        restoreBindings();
        round('warden');
        plantAt(h, site.id);
        const at = h.objective.round.chargeAt;
        if (!at) {
          problems.push('(d) no charge was planted for the Warden to defuse');
        } else {
          h.warden.reset(h.map.wardenSpawns[0]);
          h.warden.position.set(at.x, at.y + CONFIG.warden.standHeight / 2 + 0.02, at.z);
          h.warden.velocity.set(0, 0, 0);
          // The defuse is the Warden's standing at the charge, not a key
          // (objective.js), so there is no hold prompt to name a key in: the
          // line is `defusing`, and it must never be the Shade's plant.
          const d = read();
          if (d !== 'defusing') problems.push(`(d) the Warden at the charge reads "${d}", want "defusing"`);
          else readings.push(`"${d}" for the Warden`);
        }
      } finally {
        // Bindings, the device, the briefing setting and the pad's source are
        // game state the runner will not put back (F2, TRAPS.md).
        restoreBindings();
        h.menu.binding = null;
        pad.source = was.source;
        input.pollPad(FRAME);
        input.lastDevice = was.device;
        SETTINGS.briefing = was.briefing;
        input.clearAll();
        h.initMatch({ mode: 'competitive', role: CONFIG.match.humanRole, ai: true, objective: true });
        h.menu.hide();
      }
      return { pass: problems.length === 0, detail: problems.length ? problems.join('; ') : readings.join('; ') };
    },
  });
}
