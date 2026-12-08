// BLACKLINE - scripts/warm.mjs
//
// A warm page (H177, P34 (3)): one booted page per map and look, kept for as
// many probe scripts as are asked of it, with the state put back between them.
// A cold Chrome and a booted page are most of a short proof's minutes and all
// of its memory risk on this 12 GB machine; a script is a question, and the
// page it asks it of is the same page every time.
//
// What "put back" is, and where it comes from, because a reset invented here
// would be a different page from the one the suite's checks run on:
//
//   - the presentation and the grain: `h.resetPresentation()` and
//     `h.beginCheck()`, the two brackets `_runOne` (src/ui/autosuite.js) puts
//     round every check. `beginCheck`'s release answers the look the script
//     left behind, which is the harness's own guard against a page handed on
//     wrong, and a script that does so is reported, not forgiven.
//   - the round: `h.initMatch()`, which is what every check calls first and
//     the only round reset the suite has (it reseeds from the page's query,
//     so the stream starts where a fresh page's does).
//   - the look: put back to the one the page booted in, since a script that
//     switches it (as the Block R checks do) hands every later one the wrong
//     page. Restoring `real` after a switch is a *switched* page, not a
//     real-booted one (maptextures dresses it once its textures load), which
//     is the kind of difference `scripts/h177-parity.mjs` exists to measure.
//   - time, input, the camera owner and the loop: scale 1, every key up, no
//     owner, the loop stopped (the suite stops it for its run, F4).
//
// What it cannot put back is anything a script leaves in module scope or on
// the DOM outside the harness; the parity probe is the evidence of how far
// that matters, not a promise it does not.

import { loadMap } from './headless.mjs';

/** `look=real` in front of a query, unless it already says which look. */
export function withLook(query, look) {
  if (/(^|&)look=/.test(query || '')) return query;
  return look === 'real' ? [query, 'look=real'].filter(Boolean).join('&') : query || '';
}

/**
 * Boot one page on `mapId` in `look`, stop its loop and draw the 60 warm-up
 * frames the suite draws, and remember the look it booted in.
 */
export async function bootWarm(page, port, mapId, look, query = '') {
  await loadMap(page, port, mapId, withLook(query, look));
  await page.evaluate(async () => {
    const h = window.BLACKLINE;
    h.loop.stop();
    const { look: now } = await import('/src/look.js');
    window.__probeBootLook = now();
    for (let k = 0; k < 60; k++) h.renderFrame(1 / 60);
  });
  return page.evaluate(() => window.__probeBootLook);
}

/**
 * Run the source of one probe script as the body of an async function with
 * `h` and `THREE` in scope (probe.mjs's contract). `warm` brackets it with the
 * reset above; the answer carries the look it was left in when that was wrong.
 * @returns {Promise<{result?: any, error?: string, leftLook?: string|null}>}
 */
export function runScript(page, code, warm) {
  return page.evaluate(async ([src, bracket]) => {
    const h = window.BLACKLINE;
    const THREE = await import('three');
    let end = null;
    if (bracket) {
      const { look, setLook } = await import('/src/look.js');
      h.loop.stop();
      h.resetPresentation();
      if (look() !== window.__probeBootLook) setLook(window.__probeBootLook);
      h.setTimeScale(1);
      h.input.clearAll();
      h.setCameraOwner(null);
      h.initMatch();
      end = h.beginCheck();
    }
    const fn = new Function('h', 'THREE', `return (async () => { ${src} })();`);
    let out;
    try {
      out = { result: await fn(h, THREE) };
    } catch (e) {
      out = { error: (e && e.stack) || String(e) };
    }
    if (end) out.leftLook = end();
    return out;
  }, [code, !!warm]);
}

/**
 * The page-side body that runs one registered check by id through the
 * suite's own runner and answers its verdict, for the parity probe. The
 * runner brackets it exactly as in a run, so the warm and cold readings differ
 * by the page and by nothing else.
 */
export const CHECK_SRC = (id) => `
  const tool = h.debugTools;
  const subset = tool._autoTests.filter(t => t.id === ${JSON.stringify(id)});
  if (!subset.length) return { id: ${JSON.stringify(id)}, missing: true };
  const res = await tool.runAutoTests({ subset, label: 'parity' });
  const r = res.results[0];
  return r ? { id: r.id, pass: r.pass, detail: String(r.detail) } : { id: ${JSON.stringify(id)}, notForMap: res.notForMap.length };
`;
