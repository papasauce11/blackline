/**
 * BLACKLINE - tests/padglyphs.js
 *
 * AUTO suite (L2): the text the player reads names the pad's buttons after
 * they last touched the pad, and names keys again after they last touched one.
 *
 * Like padinput.js it swaps a plain object in as `pad.source` and goes through
 * the real `input.pollPad`, and the key is a real `keydown` on the window; it
 * never writes `lastDevice`, a binding's device or an intent. The suite's other
 * checks drive `heldCodes` / `pressedCodes`, which deliberately flips nothing,
 * and padinput.js leaves the device at `'pad'` behind it - so (a) starts from a
 * real key press and says what it found before.
 *
 *   (a) after a key, the device is `'keys'` and `controlRows` with no pad
 *       reads the keyboard (jump is Space) with no pad glyph in it
 *   (b) the pad's jump button, through `pollPad`, makes the device `'pad'`
 *   (c) with the pad last, the card's own rows give jump the glyph of the
 *       pad's bound jump code and not the key
 *   (d) the tutorial prompt - the panel's own handler, driven by the emitter's
 *       `tutorial:step` for the plant step - holds the interact glyph and not
 *       `hold E to plant`
 *   (e) a key through `keydown` makes the device `'keys'` and the rows read
 *       keys again
 *   (f) a resting pad polled after (e) leaves it `'keys'`: what makes (b) mean
 *       something
 *   (g) an action the pad has no button for shows its key and not
 *       `unbound`: every shipped action has one, so melee's is emptied
 *       (staged) and put back, and the restore is asserted; the move row
 *       reads `L stick` with the pad and `W A S D` without
 *
 * **The break.** Remove the `this.lastDevice = 'pad';` assignment from
 * `pollPad` in `input.js` and (b), (c) and (d) red - (c) because it reads the
 * device before it trusts the glyph, which is the point - while (a), (e), (f)
 * and (g) stay green.
 *
 * The teardown ends on a key as belt and braces: padinput.js, padmenu.js and
 * padrebind.js each put the device back themselves now, so this check does
 * not rest on being registered last.
 *
 * Registered from tests/index.js. Nothing here imports main.js (Section 3.1).
 */

import { PAD_CODES } from '../gamepad.js';
import { controlRows, keyLabel, padGlyph } from '../ui/briefing.js';

const FRAME = 1 / 60;
/** What `controlRows` reads of a match: its role and whether there is a round. */
const SHADE = { role: 'shade', objectiveEnabled: true };
/** A key nothing binds: a real keydown that moves no action. */
const SPARE_KEY = 'F13';

/** The object navigator.getGamepads() returns for a standard pad, at rest. */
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

function pressKey(code) {
  window.dispatchEvent(new KeyboardEvent('keydown', { code, bubbles: true, cancelable: true }));
  window.dispatchEvent(new KeyboardEvent('keyup', { code, bubbles: true, cancelable: true }));
}

const rowFor = (rows, does) => rows.find((row) => row[1].startsWith(does));

export function register(debugTools) {
  debugTools.registerAutoTest({
    id: 'the-prompts-turn-to-pad-glyphs-after-a-button-and-back-after-a-key',
    spec: 'L2',
    name: 'After the pad was last touched the controls rows and the tutorial prompt name its buttons, after a key they name keys again, a resting pad changes nothing, and an action the pad has no button for still shows its key',
    run: (h) => {
      const problems = [];
      const readings = [];
      const input = h.input;
      const pad = input.pad;
      if (!pad) return { pass: false, detail: 'input.pad is null: boot.js did not hand the game a pad' };

      const was = { source: pad.source, device: input.lastDevice, panelOpen: h.tutorialPanel.open };
      const synthetic = syntheticPad();
      pad.source = () => [synthetic];
      const jumpCode = input.padBindings.jump[0];
      const interactCode = input.padBindings.interact[0];
      const staged = {};
      try {
        // ---- (a) keys --------------------------------------------------------
        letGo(synthetic);
        input.pollPad(FRAME);
        pressKey(SPARE_KEY);
        input.clearAll();
        const keyRows = controlRows(SHADE, input.bindings);
        const keyJump = rowFor(keyRows, 'jump');
        // Every glyph that is a shape (the circled letters, the arrows) is beyond ASCII.
        const stray = keyRows.map((row) => row[0]).join(' ').match(/[^\u0000-\u007f]/g) || [];
        if (input.lastDevice !== 'keys') problems.push(`(a) after a key the device is ${input.lastDevice}`);
        if (!keyJump || keyJump[0] !== keyLabel(input.bindings.jump[0])) problems.push(`(a) the keyboard jump row reads ${keyJump && keyJump[0]}`);
        if (stray.length) problems.push(`(a) a pad glyph in the keyboard rows: ${stray.join('')}`);

        // ---- (b) the pad's jump button ---------------------------------------
        setButton(synthetic, PAD_CODES.indexOf(jumpCode), true);
        input.pollPad(FRAME);
        const afterPad = input.lastDevice;
        if (afterPad !== 'pad') problems.push(`(b) ${jumpCode} through pollPad left the device ${afterPad}`);

        // ---- (c) the card's own rows -----------------------------------------
        const padRows = controlRows(SHADE, input.bindings, { bindings: input.padBindings });
        const padJump = rowFor(padRows, 'jump');
        if (input.lastDevice !== 'pad') problems.push(`(c) with the pad last the device is ${input.lastDevice}`);
        if (!padJump || padJump[0] !== padGlyph(jumpCode)) problems.push(`(c) the pad jump row reads ${padJump && padJump[0]}, want ${padGlyph(jumpCode)}`);
        else if (padJump[0].indexOf(keyLabel(input.bindings.jump[0])) !== -1) problems.push('(c) the keyboard jump label is still in the row');

        // ---- (d) the tutorial prompt, through the panel's own handler -------
        const steps = h.tutorial.steps;
        const plant = steps.findIndex((step) => step.id === 'plant');
        h.emitter.emit('tutorial:step', { id: 'plant', index: plant, of: steps.length });
        const prompt = h.tutorialPanel.root.textContent;
        const wantPad = `hold ${padGlyph(interactCode)} to plant`;
        const notKey = `hold ${keyLabel(input.bindings.interact[0])} to plant`;
        if (plant < 0) problems.push('(d) the tutorial has no plant step');
        else if (prompt.indexOf(wantPad) === -1) problems.push(`(d) the prompt reads "${prompt.slice(0, 40)}", want "${wantPad}"`);
        else if (prompt.indexOf(notKey) !== -1) problems.push(`(d) the prompt still says "${notKey}"`);

        // ---- (e) a key puts it back ------------------------------------------
        letGo(synthetic);
        input.pollPad(FRAME);
        pressKey(SPARE_KEY);
        input.clearAll();
        const backJump = rowFor(controlRows(SHADE, input.bindings), 'jump');
        if (input.lastDevice !== 'keys') problems.push(`(e) a keydown left the device ${input.lastDevice}`);
        if (!backJump || backJump[0] !== keyLabel(input.bindings.jump[0])) problems.push(`(e) after a key the jump row reads ${backJump && backJump[0]}`);

        // ---- (f) a resting pad changes nothing ------------------------------
        input.pollPad(FRAME);
        input.pollPad(FRAME);
        if (input.lastDevice !== 'keys') problems.push(`(f) a resting pad took the device to ${input.lastDevice}`);

        // ---- (g) an action with no pad button (staged) ------------------------
        // Every shipped action has a button, so melee's is emptied for the read.
        const bare = 'melee';
        const kept = input.padBindings[bare];
        input.padBindings[bare] = [];
        staged.action = bare;
        staged.codes = kept;
        const bareRow = rowFor(controlRows(SHADE, input.bindings, { bindings: input.padBindings }), 'knife');
        const bareKey = keyLabel(input.bindings[bare][0]);
        input.padBindings[bare] = kept;
        staged.codes = null;
        if (!bareRow || bareRow[0] !== bareKey) problems.push(`(g) with no pad button for ${bare} the row reads "${bareRow && bareRow[0]}", want "${bareKey}"`);
        if (input.padBindings[bare] !== kept || input.padBindings[bare].length !== 1) problems.push(`(g) the staged ${bare} button was not put back`);
        // The sticks own the move row: axes, so there is no code to glyph.
        const padMove = controlRows(SHADE, input.bindings, { bindings: input.padBindings })[0][0];
        if (padMove !== 'L stick' || keyRows[0][0] === 'L stick') problems.push(`(g) the move row reads "${padMove}" with the pad, "${keyRows[0][0]}" without`);

        readings.push(`jump row ${padJump && padJump[0]} (key ${keyJump && keyJump[0]})`);
        readings.push(`device a:keys b:${afterPad} e:${input.lastDevice}`);
        // The window around the glyph, out of the panel's own text - not the
        // first 40 characters, which are the step counter and say nothing.
        const at = prompt.indexOf(wantPad);
        readings.push(`prompt "${at === -1 ? prompt.trim().slice(0, 40) : prompt.slice(at, at + wantPad.length)}"`);
        readings.push(`(staged) ${bare} falls back to "${bareRow && bareRow[0]}"; move "${padMove}" / "${keyRows[0][0]}"; was ${was.device}`);
      } finally {
        if (staged.codes) input.padBindings[staged.action] = staged.codes;
        letGo(synthetic);
        input.pollPad(FRAME);
        pad.source = was.source;
        input.clearAll();
        if (!was.panelOpen) h.tutorialPanel.hide();
        // Left as a key, belt and braces (see the header).
        pressKey(SPARE_KEY);
        input.clearAll();
      }

      return {
        pass: problems.length === 0,
        detail: `${problems.length ? `${problems.join('; ')} [` : ''}${readings.join('; ')}${problems.length ? ']' : ''}`,
      };
    },
  });
}
