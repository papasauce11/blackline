/**
 * BLACKLINE - ui/resourcecount.js
 *
 * What a long run is holding, read after every check (R10-hold). A real-look
 * plant page dies at check ~298 of 320 with the main thread held, yet the same
 * check passes in a 22-check run: something grows across the run, and the
 * only readings taken so far were across warm-up frames, flat. This reads at
 * depth, so one run's details file names what grows and which check grew it.
 *
 * `renderer.info` sees only what three.js made; the counts wrapped around the
 * context see what anyone made, a check's own scratch renderer included, and
 * the canvas and context counts see what never reached `info` at all.
 *
 * Installed by the AUTO suite only (never on a player's page), and read-only:
 * nothing here changes what a check can do.
 */

const PAIRS = [
  ['Texture', 'tex'], ['Framebuffer', 'fbo'], ['Renderbuffer', 'rbo'], ['Buffer', 'buf'],
  ['Program', 'prog'], ['Shader', 'shd'], ['VertexArray', 'vao'], ['Query', 'qry'], ['Sampler', 'smp'],
];

const live = {};
const contexts = {};
let seenContexts = null;

/**
 * Count creations less deletions on one context, and context creations by
 * type. Idempotent: a marker on the context, and the prototype wrapped once.
 * A delete of null or undefined frees nothing and does not count.
 */
export function installGlCounters(gl) {
  try {
    if (typeof HTMLCanvasElement !== 'undefined' && !seenContexts) {
      seenContexts = new WeakSet();
      const was = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (type, ...rest) {
        const made = was.call(this, type, ...rest);
        // The same canvas asked again returns the same context: count it once.
        if (made && !seenContexts.has(made)) {
          seenContexts.add(made);
          const key = type === 'webgl' || type === 'webgl2' || type === '2d' ? type : 'other';
          contexts[key] = (contexts[key] || 0) + 1;
        }
        return made;
      };
    }
    if (!gl || gl.__blacklineCounted) return;
    Object.defineProperty(gl, '__blacklineCounted', { value: true });
    const wrap = (make, free, key) => {
      if (typeof gl[make] !== 'function' || typeof gl[free] !== 'function') return;
      live[key] = live[key] || 0;
      const m = gl[make];
      const f = gl[free];
      gl[make] = function (...a) { const o = m.apply(this, a); if (o) live[key]++; return o; };
      gl[free] = function (o, ...a) { if (o) live[key]--; return f.call(this, o, ...a); };
    };
    for (const [name, key] of PAIRS) wrap('create' + name, 'delete' + name, key);
    wrap('fenceSync', 'deleteSync', 'sync');
  } catch { /* an instrument never costs a check */ }
}

const mb = (n) => (typeof n === 'number' ? Math.round(n / 104857.6) / 10 : null);

/** A compact reading of the harness's renderer and scene; null where unreadable, never a throw. */
export function readResources(harness) {
  const out = {
    prog: null, tex: null, geo: null, gl: { ...live }, ctx: { ...contexts },
    heapMB: null, heapTotalMB: null, objs: null, canvases: null, dom: null, calls: null, tris: null,
  };
  const attempt = (fn) => { try { fn(); } catch { /* left null */ } };
  attempt(() => {
    const info = harness.renderer.info;
    out.prog = info.programs ? info.programs.length : null;
    out.tex = info.memory.textures;
    out.geo = info.memory.geometries;
    out.calls = info.render.calls;
    out.tris = info.render.triangles;
  });
  attempt(() => {
    const m = performance.memory;
    out.heapMB = mb(m.usedJSHeapSize);
    out.heapTotalMB = mb(m.totalJSHeapSize);
  });
  attempt(() => { let n = 0; harness.scene.traverse(() => { n++; }); out.objs = n; });
  attempt(() => {
    out.canvases = document.getElementsByTagName('canvas').length;
    out.dom = document.getElementsByTagName('*').length;
  });
  return out;
}
