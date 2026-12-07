/**
 * BLACKLINE - look.js
 *
 * Which look the game draws (D139, P27). `classic` is the procedural figures
 * and the E-block materials that every calibrated check was written against;
 * `real` is Block R's: the CC0 figures and their clips, the textures, the
 * fog and the hard shadows. The page opens in `classic` until R10 flips the
 * default, and `?look=real` opens it in `real`, so the live site shows a
 * Block R job the day it lands without moving a single calibrated check.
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

/** The look a query string asks for: `real` only when it says so. */
export function lookFromQuery(search) {
  try {
    return new URLSearchParams(search || '').get('look') === 'real' ? 'real' : 'classic';
  } catch {
    return 'classic';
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
