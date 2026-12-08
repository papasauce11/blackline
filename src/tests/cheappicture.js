/**
 * BLACKLINE - tests/cheappicture.js
 *
 * AUTO suite (J2d, P18): the scope that makes a picture cheap for a check that
 * reads no pixel, held on its own before the two checks that use it.
 *
 * `h.cheapPicture(body)` cuts the drawing buffer to `CONFIG.debug.cheapPicture`
 * with the post off for the length of `body`, because a rendered frame costs a
 * second on a software rasterizer and J2's shake half renders about 486 of
 * them. A scope that cuts and does not put back is worse than the cost it
 * saves: every check after it would read a 320x180 game. So the clauses are the
 * ones a bad scope fails: it did not cut (a), it did not restore (b), the
 * post's own targets stayed full-size behind a cut buffer (c), the per-frame
 * quality sync put the full picture back mid-scope (d), a throw left the cut in
 * place (e), or the cut changed the simulation (f).
 *
 * The geometry is read as one string - the renderer's pixel ratio and canvas,
 * `qualityReadings()`'s buffer, level, post, shadow map and outline counts, and
 * every render target on the post - so "put back exactly" is a character-for-
 * character comparison and not a list of fields somebody forgot one of.
 *
 * (g) is the key's shadow map (R10): in the real look it is the preset's size
 * times `shadowMapScale`, and the scope folds that scale out so a pixel-free
 * check does not draw the finer depth pass, then makes it again on the way out.
 * It is read from the light itself and not from `qualityReadings()`, and the
 * look is taken to `real` and handed back as found, so it holds on a page
 * opened in either. Break it by dropping the `setKeyShadowCheap(true, ...)` line
 * in `harness.cheapPicture`: the map inside the scope stays the finer one.
 *
 * Nothing here reads a pixel or a clock. The speedup itself (49.4x, J2c) is a
 * reading of this machine's software renderer, recorded and not asserted.
 *
 * **What it cannot see:** whether the cheap picture changes what a check that
 * reads a pixel would read. That is why no such check may take the scope - the
 * rule is in `harness.js`'s comment on `cheapPicture`, and nothing enforces it.
 *
 * Registered from tests/index.js. Nothing here imports main.js (Section 3.1).
 */

import { CONFIG, SETTINGS } from '../config.js';
import { QUALITY_LEVELS, pinQuality, qualityPreset, qualityReadings } from '../quality.js';
import { keyShadowMapSize } from '../keyshadow.js';
import { look, setLook } from '../look.js';

const FOUR_MS = 0.004;
const SIXTEEN_MS = 0.016;

/** The post's render targets, `name WxHsN`, in the post's own key order. */
function targetsOf(h) {
  const out = [];
  for (const [key, value] of Object.entries(h.post || {})) {
    if (value && value.isWebGLRenderTarget) out.push({ name: key, width: value.width, height: value.height, samples: value.samples || 0 });
  }
  return out;
}

const targetText = (targets) => targets.map((t) => `${t.name} ${t.width}x${t.height}s${t.samples}`).join(', ');

/** Everything the scope touches, as one comparable string. */
function geometry(h) {
  const r = qualityReadings();
  const canvas = h.renderer.domElement;
  return `pixelRatio ${h.renderer.getPixelRatio()} canvas ${canvas.width}x${canvas.height}`
    + ` buffer ${r.buffer} level ${r.level} post ${r.post}`
    + ` shadowMapSize ${r.shadowMapSize} outlines ${r.outlines.shown}/${r.outlines.hidden}`
    + ` targets: ${targetText(targetsOf(h))}`;
}

const bufferText = (h) => `${h.renderer.domElement.width}x${h.renderer.domElement.height}`;

export function register(debugTools) {
  debugTools.registerAutoTest({
    id: 'the-cheap-picture-scope-cuts-the-buffer-for-one-check-and-puts-it-back-exactly',
    spec: 'J2d, P18',
    name: 'The cheap-picture scope cuts the drawing buffer and the post to the configured size for the length of one check, holds the quality level against the frame sync, puts every reading back exactly even when the body throws, and leaves the fixed steps alone',
    run: (h) => {
      const problems = [];
      const want = `${CONFIG.debug.cheapPicture.width}x${CONFIG.debug.cheapPicture.height}`;
      const was = { quality: SETTINGS.quality, post: SETTINGS.post };
      // The suite pins the page to a level, and a pin outranks `SETTINGS.quality`
      // in `activeQuality()`, so the pin is what clause (d) has to move.
      const wasPin = qualityReadings().pin;
      const repin = () => pinQuality(wasPin ? `?quality=${wasPin}` : '');
      let detail = '';
      const foundLook = look();
      try {
        h.input.clearAll();
        h.menu.hide();
        h.setPaused(false);
        h.renderFrame(FOUR_MS);

        const before = geometry(h);
        const full = bufferText(h);
        const inside = {};
        h.cheapPicture(() => {
          // A frame drawn first, so the reading is one a frame actually used.
          h.renderFrame(FOUR_MS);
          inside.buffer = bufferText(h);
          inside.post = qualityReadings().post;
          inside.targets = targetsOf(h);

          // (d) A level the frame's own sync would apply, were it not held.
          inside.level0 = qualityReadings().level;
          inside.other = QUALITY_LEVELS.find((name) => name !== inside.level0);
          SETTINGS.quality = inside.other;
          pinQuality(`?quality=${inside.other}`);
          h.renderFrame(FOUR_MS);
          inside.afterSync = bufferText(h);
          inside.level = qualityReadings().level;
          repin();
          SETTINGS.quality = was.quality;

          // (f) A frame longer than a step still runs one.
          h.renderFrame(SIXTEEN_MS);
          inside.steps = h.debugState.stepsPerFrame;
        });
        const after = geometry(h);

        // (a) It cuts.
        if (inside.buffer !== want) problems.push(`inside the scope the drawing buffer read ${inside.buffer}, not the configured ${want}`);
        if (inside.post !== false) problems.push(`inside the scope the post still read ${inside.post}`);

        // (b) It puts it back exactly.
        if (after !== before) problems.push(`the scope did not put the picture back: before [${before}] after [${after}]`);

        // (c) The post's targets follow it.
        const stray = inside.targets.filter((t) => `${t.width}x${t.height}` !== want);
        if (!inside.targets.length) problems.push('the post has no render targets to read, so clause (c) proves nothing');
        else if (stray.length) problems.push(`inside the scope the post's targets stayed at ${targetText(stray)}, not ${want}`);

        // (d) The level is held for the scope's length.
        if (inside.afterSync !== want) problems.push(`a frame that synced a changed quality level inside the scope left the buffer at ${inside.afterSync}, not ${want}: the hold did not stop it`);

        if (inside.other === undefined || inside.other === inside.level0) {
          problems.push(`the pin could not be moved off ${inside.level0}, so the hold clause proves nothing`);
        }
        if (inside.level !== inside.level0) {
          problems.push(`the level read ${inside.level} mid-scope where the hold should have kept it at ${inside.level0}`);
        }

        // (e) A throw still restores, and comes through unchanged.
        const sentinel = new Error('j2d sentinel');
        let caught = null;
        try {
          h.cheapPicture(() => {
            h.renderFrame(FOUR_MS);
            throw sentinel;
          });
        } catch (err) {
          caught = err;
        }
        if (caught !== sentinel) problems.push(`a body that threw did not surface its own error: ${caught ? caught.message : 'nothing was thrown'}`);
        const thrown = geometry(h);
        if (thrown !== before) problems.push(`a body that threw left the picture changed: before [${before}] after [${thrown}]`);

        // (f) The simulation is untouched.
        if (!(inside.steps >= 1)) problems.push(`a 16ms frame inside the scope ran ${inside.steps} fixed steps; the cheap picture must not change the simulation`);

        // (g) The key's map is the preset's inside the scope in the real look, and the real look's after.
        setLook('real');
        const presetMap = qualityPreset().shadowMapSize;
        const realMap = keyShadowMapSize(true, presetMap);
        const mapOf = () => h.map.keyLight.shadow.mapSize.x;
        const realFound = mapOf();
        let mapInside = null;
        h.cheapPicture(() => { mapInside = mapOf(); });
        const mapAfter = mapOf();
        if (realMap === presetMap) problems.push(`the real look's map is the preset's ${presetMap}, so the fold clause proves nothing`);
        if (realFound !== realMap) problems.push(`the real look read a ${realFound} key map before the scope, not ${realMap}`);
        if (mapInside !== presetMap) problems.push(`inside the scope the real look's key map read ${mapInside}, not the preset's ${presetMap}: the scope did not fold the scale out`);
        if (mapAfter !== realMap) problems.push(`after the scope the real look's key map read ${mapAfter}, not ${realMap}: the scope did not put it back`);

        detail = `key map ${realFound} in real, ${mapInside} inside the scope, ${mapAfter} after; pin ${wasPin ?? 'none'}, level moved to ${inside.other} and held at ${inside.level}; buffer ${full} before, ${inside.buffer} inside, ${bufferText(h)} after; post targets inside: ${targetText(inside.targets)}; a 16ms frame inside ran ${inside.steps} step(s)`;
        if (detail.length > CONFIG.debug.detailBudget) detail = detail.slice(0, CONFIG.debug.detailBudget - 3) + '...';
      } finally {
        setLook(foundLook);
        SETTINGS.quality = was.quality;
        SETTINGS.post = was.post;
        repin();
        h.input.clearAll();
        h.initMatch({ mode: 'competitive', role: CONFIG.match.humanRole, ai: true, objective: true });
        h.menu.hide();
        h.setPaused(false);
      }
      return { pass: problems.length === 0, detail: problems.length === 0 ? detail : problems.join('; ') };
    },
  });
}
