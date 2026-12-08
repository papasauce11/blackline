/**
 * BLACKLINE — harness.js
 *
 * The object handed to the AUTO suite, the assertions and `window.BLACKLINE`
 * (Section 17.1). Nothing may import main.js (Section 3.1), so this is the
 * only way a check reaches the engine: main.js builds it once with a getter
 * for every live object and the handful of loop functions a check may drive.
 */

import { CONFIG, SETTINGS } from './config.js';
import { holdQuality, qualityPreset, releaseQuality } from './quality.js';
import { setKeyShadowCheap } from './keyshadow.js';
import { look } from './look.js';

/**
 * @param {Record<string, () => any>} live one getter per engine object, so
 *   tests always see the current instance rather than the one at boot
 * @param {object} root the composition root's own functions, not copies:
 *   `fixedStep`, `renderFrame`, `setPaused`, plus everything exposed as-is
 *   - including `loop`, the rAF scheduler, so the suite can stop it (F4)
 */
export function createHarness(live, root) {
  const { fixedStep, renderFrame, setPaused, debugState, ...exposed } = root;
  const harness = {
    ...exposed,
    debugState,
    setPaused,

    /**
     * Advance the simulation synchronously, without rendering. This is how the
     * AUTO suite drives scripted state transitions (Section 17.1).
     */
    stepFrames(count) {
      const n = Math.min(Math.max(0, Math.floor(count)), CONFIG.debug.autoTestMaxFrames);
      for (let i = 0; i < n; i++) fixedStep(CONFIG.time.fixedDt);
      return n;
    },

    /**
     * The runner's bracket round one check: holds the grade's grain still (a
     * byte-identity pixel read must not see the frame counter move) and notes
     * the look the check found. The function it returns releases the grain and
     * answers null, or a detail when the check left a different look behind -
     * a check that does so hands every later one the wrong page.
     */
    beginCheck() {
      const found = look();
      const post = live.post && live.post();
      if (post && post.holdGrain) post.holdGrain(0);
      return () => {
        const after = live.post && live.post();
        if (after && after.releaseGrain) after.releaseGrain();
        return look() === found ? null : `left the look "${look()}", found "${found}"`;
      };
    },

    /**
     * Put the presentation layer where a check expects to find it: no menu, no
     * intermission, no briefing, nothing paused, the HUD shown. The suite runner calls this
     * before every check (F2). The frame derives `hud.visible` from the menu
     * and `hud.update()` draws nothing while hidden, so a check that rendered
     * a frame behind a menu used to leave the next HUD-reading check reading a
     * stale DOM; and at boot the menu is up, so the first such check in any
     * subset read a HUD nothing had ever shown.
     */
    resetPresentation() {
      live.menu().hide();
      // H6: the tutorial's line is presentation like any other panel, and a
      // check that left it up would hand it to every check after it.
      if (live.tutorialPanel) live.tutorialPanel().hide();
      live.scoreboard().hide();
      live.briefing().hide();
      setPaused(false);
      live.hud().setVisible(true);
    },

    /**
     * Await the browser's next animation frame. Resolves whether or not the
     * game loop is running - it is the browser's tick, not the loop's - and
     * draws nothing itself: a check that needs a frame drawn calls
     * `renderFrame()`. Where frames never fire (a hidden document) it never
     * resolves, which is why a check awaiting it looks at `document.hidden`
     * first.
     */
    nextFrame() {
      return new Promise((resolve) => requestAnimationFrame(() => resolve()));
    },

    /**
     * Run one complete frame synchronously — the same function requestAnimationFrame
     * calls, not a copy of it. This is what lets the check-29 benchmark measure
     * the real cost of a frame in a tab the compositor is not driving.
     *
     * @param {number} [wallDelta] seconds to pretend elapsed; defaults to one
     *   frame at the target rate, so the fixed-step count is representative.
     */
    renderFrame(wallDelta) {
      const delta = Number.isFinite(wallDelta) ? wallDelta : 1 / CONFIG.performance.targetFps;
      // Counted, so a frame a check drove on purpose can be told from one
      // the loop ran underneath it (F4): `clock.frame` minus this is the loop.
      debugState.harnessFrames = (debugState.harnessFrames || 0) + 1;
      renderFrame(delta);
      return delta;
    },

    /**
     * Run `body` with the picture cut to `CONFIG.debug.cheapPicture` and the
     * post off, then put every number back exactly (J2d, P18). A rendered frame
     * costs a second here and the drawing buffer is nearly all of it, so a
     * check that reads no pixel and times no draw pays 1/49th of the picture
     * for its own length. Synchronous, because the suite's checks are; it
     * returns whatever `body` returns and a throw inside it restores first.
     *
     * **Who may not take it:** any check that reads a pixel or times a draw -
     * `visual.js`, `timedrenders.js`, `performance.js`, `quality*.js`,
     * `camerafeed.js`, `xraydraw.js`. A cheap picture is a different picture,
     * and a luma read off it is not the player's. Nothing enforces that; it is
     * opt-in per check and adds no branch to `main.js`'s frame path.
     *
     * The quality hold is part of it: `syncQuality()` runs before every draw and
     * `applyQuality` sizes the renderer back to the window, which would restore
     * the expensive picture on the first frame inside. A hold something else
     * already owns (the menu baking its cards) is not an error - it keeps the
     * level still on its own, and is not this call's to release. The size goes
     * in and out divided by the same pixel ratio, so the round trip is exact on
     * a display where the ratio is not 1.
     *
     * **The key's shadow map is cut with the buffer (R10).** In the real look
     * it is the preset's size times `shadowMapScale`, a finer edge for a picture
     * somebody reads; a cheap picture is read by nobody, and with `real` the
     * default every pixel-free check would draw that depth pass. So for the
     * scope's length the map is the preset's own size, and the finer one is
     * made again on the way out. It is the only cheap thing the look has: in
     * classic the two sizes are the same, `setShadowMap` returns early, and
     * nothing moves. A check that reads pixels does not take the scope and
     * keeps the real map.
     */
    cheapPicture(body) {
      const renderer = live.renderer && live.renderer();
      if (!renderer) return body();
      const post = live.post && live.post();
      // Read at each end: a body that rebuilds the map has a different light.
      const keyLight = () => live.map && live.map() && live.map().keyLight;
      const held = holdQuality('a check is drawing a cheap picture');
      const ratio = renderer.getPixelRatio();
      const was = { w: renderer.domElement.width, h: renderer.domElement.height, post: SETTINGS.post };
      let wasCheap = false;
      try {
        SETTINGS.post = false;
        wasCheap = setKeyShadowCheap(true, keyLight(), qualityPreset().shadowMapSize);
        renderer.setSize(CONFIG.debug.cheapPicture.width / ratio, CONFIG.debug.cheapPicture.height / ratio, false);
        if (post && post.setSize) post.setSize();
        return body();
      } finally {
        SETTINGS.post = was.post;
        setKeyShadowCheap(wasCheap, keyLight(), qualityPreset().shadowMapSize);
        renderer.setSize(was.w / ratio, was.h / ratio, false);
        if (post && post.setSize) post.setSize();
        if (held) releaseQuality();
      }
    },
  };

  /**
   * One frame through the loop's own guard (H14): what a throw inside a step
   * meets in a session, without the rAF. Counted as `renderFrame` is (F4).
   */
  harness.guardedFrame = (wallDelta) => {
    const delta = Number.isFinite(wallDelta) ? wallDelta : 1 / CONFIG.performance.targetFps;
    debugState.harnessFrames = (debugState.harnessFrames || 0) + 1;
    exposed.loop.run(delta);
    return delta;
  };

  // Getters, so tests always see live objects.
  for (const key of Object.keys(live)) {
    Object.defineProperty(harness, key, { get: live[key], enumerable: true });
  }
  return harness;
}
