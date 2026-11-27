/**
 * BLACKLINE - systems/occlusion.js
 *
 * Is a sound heard through a wall? (I5)
 *
 * One question, asked once when a voice starts: does the world's own sight
 * test, `lineOfSight`, break between the listener's ear and the source? If it
 * does, the voice is heard muffled - a lowpass and a drop in level - and
 * `audio.js` builds that into the voice's chain. A one-shot is over in well
 * under a second, so the answer taken at its start is the answer it keeps; the
 * plant beep asks again on every beep, which is how it clears as a player walks
 * out from behind the wall.
 *
 * It is the *sight* test and not a sound-specific one on purpose. The Warden's
 * hearing is `detection.js`'s noise field and is not touched: this is what the
 * player hears, not what the Warden does about it. A sight test also lets a
 * sound through glass, which blocks nothing to a line of sight, and that is
 * the right way round for a window.
 *
 * The two answers are built once and shared, so asking costs the ray and
 * nothing else: no frame allocates here.
 *
 * Layering (Section 3.1): config only. The collision world is handed in by the
 * caller, as `ai.js` is handed its map.
 */

import { CONFIG } from '../config.js';

const O = CONFIG.audio.occlusion;

/** Heard in the clear: `audio.js` builds exactly the chain it always did. */
const CLEAR = Object.freeze({ blocked: false, cutoff: 0, gain: 1 });
/** Heard through a wall. */
const MUFFLED = Object.freeze({ blocked: true, cutoff: O.cutoff, gain: O.gain });

/** The lifted source, reused: a ray's endpoint is not worth an object per voice. */
const lifted = { x: 0, y: 0, z: 0 };

/**
 * @param {{lineOfSight: Function}|null} collision the map's collision world; none means nothing to be behind
 * @param {{x:number,y:number,z:number}|null} ear where the listener hears from; none means no listener to be muffled for
 * @param {{x:number,y:number,z:number}} source where the sound is
 * @returns {{blocked: boolean, cutoff: number, gain: number}} shared and frozen: read it, never write it
 */
export function occlusionFor(collision, ear, source) {
  if (!collision || !ear || !source) return CLEAR;
  lifted.x = source.x || 0;
  lifted.y = (source.y || 0) + O.sourceLift;
  lifted.z = source.z || 0;
  return collision.lineOfSight(ear, lifted) ? CLEAR : MUFFLED;
}
