/**
 * BLACKLINE - look.js
 *
 * Which look the game draws (D139, P27). `classic` is the procedural figures
 * and the E-block materials that every calibrated check was written against;
 * `real` is Block R's: the CC0 figures and their clips, the textures, the
 * fog and the hard shadows. R10 flipped the default to `real` (D145);
 * `?look=classic` still opens `classic` until R11 deletes it.
 *
 * The look switches at runtime as well, through `setLook`, because a Block R
 * check has to assert the real look inside the one suite page and then hand
 * that page back in the look it found (F2: a check may leave anything behind
 * except presentation; the runner fails one that does not). So everything a Block R job draws subscribes with `onLook`
 * and puts itself on and takes itself off when called - nothing reads the
 * look once at build time and keeps it.
 *
 * R11 deletes this module with the procedural figure, within two runs of
 * R10's verify (P27): two looks are not maintained.
 *
 * Layering: imports nothing.
 */

const LOOKS = Object.freeze(['classic', 'real']);

/** The look a page opens in when its query string does not say (R10, D145). */
const DEFAULT_LOOK = 'real';

/** The look a query string asks for: `classic` or `real` when it says so, else the default. */
export function lookFromQuery(search) {
  try {
    const asked = new URLSearchParams(search || '').get('look');
    return LOOKS.includes(asked) ? asked : DEFAULT_LOOK;
  } catch {
    return DEFAULT_LOOK;
  }
}

let current = lookFromQuery(typeof location !== 'undefined' ? location.search : '');
const listeners = new Set();

/** The look being drawn now: `classic` or `real`. */
export function look() {
  return current;
}

/** True while Block R's look is the one drawn. */
export function lookIsReal() {
  return current === 'real';
}

/**
 * Switch the look and tell every subscriber, in the order they subscribed.
 * Returns false (and calls nobody) when the look is already `name`.
 * @param {'classic'|'real'} name
 */
export function setLook(name) {
  if (!LOOKS.includes(name)) throw new Error(`setLook: no look "${name}" (one of ${LOOKS.join(', ')})`);
  if (name === current) return false;
  current = name;
  for (const fn of [...listeners]) fn(name);
  return true;
}

/**
 * Subscribe to look changes. The subscriber is not called now - read `look()`
 * once when subscribing to put yourself in the current look - and the return
 * value unsubscribes.
 * @param {(name: 'classic'|'real') => void} fn
 */
export function onLook(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}
