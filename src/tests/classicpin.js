/**
 * BLACKLINE - tests/classicpin.js
 *
 * The pin the procedural figure's checks measure under (R10f, D143, D146, P27).
 * In the real look the Shade and the Warden are rigged mannequins and the
 * procedural figure - its parts, hulls, outlines, the breath on its limb
 * groups, `skeleton.js` - is hidden, so a check that asserts that figure reads
 * a body that is not drawn and reds on a page opened in `real`. R11 deletes the
 * figure, and with it these checks' subject; until then each of them takes the
 * classic look for its measurement and hands the page back in the look it found.
 *
 * Handing back is the whole of the care here, in both directions. A page
 * opened in `real` and put to classic and back has to be *dressed* again
 * before the next check reads it: the figures' rigs attach through
 * `_rigPending`, the map's textures only once they load
 * (`lookTexturesSettled`, so a switched page's floor reads `3d4247` where a
 * booted one reads `d3f0ff`), and the props through `lookProps.ready()`. The
 * pin awaits all three after each switch, so the check after this one finds the
 * real page it would have found had this one not run.
 *
 * Layering: tests may import look.js and maptextures.js; nothing imports this
 * but the checks that name it.
 */

import { look, setLook } from '../look.js';
import { lookTexturesSettled } from '../maptextures.js';

/** Everything a look switch dresses asynchronously, settled. */
async function settled(h) {
  for (const actor of ['shade', 'warden']) if (h[actor] && h[actor]._rigPending) await h[actor]._rigPending;
  await lookTexturesSettled();
  if (h.map && h.map.lookProps) await h.map.lookProps.ready();
}

/**
 * A pin for one check: `on()` puts classic on and waits for it, `off()` gives
 * back the look the page was found in and waits for that too. `off` is safe
 * to call when `on` never ran, which is what a `finally` needs.
 */
export function classicPin(h) {
  const was = look();
  return {
    async on() {
      if (was === 'classic') return;
      await settled(h);
      setLook('classic');
      await settled(h);
    },
    async off() {
      if (look() === was) return;
      setLook(was);
      await settled(h);
    },
  };
}

/** `measure` run under the classic look, the look found restored in a `finally`. */
export async function inClassic(h, measure) {
  const pin = classicPin(h);
  try {
    await pin.on();
    return await measure();
  } finally {
    await pin.off();
  }
}

/** A check's `run` wrapped so the whole of it measures under classic. */
export function procedural(run) {
  return (h, ...rest) => inClassic(h, () => run(h, ...rest));
}
