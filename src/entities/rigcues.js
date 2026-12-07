/**
 * BLACKLINE - entities/rigcues.js
 *
 * What the real figures act out that is not locomotion (R1d, D142, P27), wired
 * by boot because it needs two things the figures cannot reach: the objective's
 * plant clock and combat's reload clock. They are handed in as functions, so
 * this module imports no system (Section 3.1) and reads, never writes.
 *
 * - `shade.rigCues.planting()` and `warden.rigCues.reloading()` are what the
 *   clip-state functions (`shadeClipState`, `wardenClipState`) ask each frame.
 *   The Shade plants and the Warden defuses (R1e): both kneel, `Fixing_Kneeling`.
 * - A `combat:damage` event flinches the figure of whoever took it. A stun
 *   flinches from `Warden.stun` itself, which every stun source goes through.
 *
 * The flinch is a no-op in `classic` (the handle checks the look), so a
 * subscription made at boot costs the procedural figures nothing.
 *
 * Layering (Section 3.1): nothing; the Emitter is passed in.
 */

/**
 * @param {object} o
 * @param {{on: Function}} o.emitter
 * @param {object} o.shade
 * @param {object} o.warden
 * @param {() => boolean} o.planting whether the plant's hold is running
 * @param {() => boolean} o.reloading whether the Warden's reload clock is running
 * @param {() => boolean} o.defusing whether the Warden's defuse is gaining progress this step
 * @returns {() => void} unsubscribe
 */
export function wireRigCues({ emitter, shade, warden, planting, reloading, defusing }) {
  shade.rigCues = { planting };
  warden.rigCues = { reloading, defusing };
  return emitter.on('combat:damage', (event) => {
    const who = event.target === 'shade' ? shade : event.target === 'warden' ? warden : null;
    if (who && who._rig) who._rig.flinch();
  });
}
