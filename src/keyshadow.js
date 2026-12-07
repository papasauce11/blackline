/**
 * BLACKLINE - keyshadow.js
 *
 * The key light's shadow map, and the one owner of its size (Section 4.1, R3b).
 * It left quality.js when R10 needed room there: the size is the quality
 * preset's, times the real look's scale while that look is on, and a check's
 * `cheapPicture` folds the scale back out (R10), so three callers decide it
 * and none may decide it alone.
 *
 * The preset's size is passed in, never read: this module cannot import
 * `quality.js`, which imports it. The look is read live unless a caller hands
 * it in (a switch that is mid-flight must not disagree with itself).
 *
 * Layering: imports config and look only.
 */

import { CONFIG } from './config.js';
import { lookIsReal } from './look.js';

/**
 * True while a check holds `cheapPicture` (R10): the real look's finer map is
 * for a picture somebody reads, and a 320x180 one with the post off is not it,
 * so the scale is folded out and the key's map is the preset's own. Set only
 * by `harness.cheapPicture`, which puts it back in a `finally`.
 */
let cheap = false;

/**
 * Fold the real look's scale out (or back in) and resize the map to match.
 * Returns what it was, so a scope inside a scope puts back the outer one's.
 */
export function setKeyShadowCheap(on, light, base) {
  const was = cheap;
  cheap = !!on;
  if (light) applyKeyShadowMap(light, undefined, base);
  return was;
}

/**
 * The one shadow caster's map (Section 4.1). three sizes the depth target from
 * `mapSize` the first time it draws the light and never looks again, so the old
 * target has to be disposed and dropped for a new size to take.
 */
function setShadowMap(light, size) {
  if (light.shadow.mapSize.x === size && light.shadow.mapSize.y === size) return;
  light.shadow.mapSize.set(size, size);
  if (light.shadow.map) {
    light.shadow.map.dispose();
    light.shadow.map = null;
  }
}

/**
 * The one owner of the key's map size, so the quality level and the look cannot
 * disagree: the preset's size, times the real look's scale (capped) while it is
 * on. `applyQuality` and lookatmos.js both come through here (R3b). The look is
 * passed in when a switch is mid-flight.
 */
export function applyKeyShadowMap(light, real = lookIsReal(), base) {
  setShadowMap(light, keyShadowMapSize(real, base));
}

/**
 * The size `applyKeyShadowMap` asks for, as a number, so a check can read what
 * the game asks for from the same owner rather than re-deriving the product
 * (R10c). Under `cheapPicture` it answers the preset's own size in either look.
 */
export function keyShadowMapSize(real = lookIsReal(), base) {
  const N = CONFIG.lookAtmosphere;
  return real && !cheap ? Math.min(base * N.shadowMapScale, N.shadowMapMax) : base;
}
