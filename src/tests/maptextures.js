/**
 * BLACKLINE - tests/maptextures.js
 *
 * AUTO suite (R4 plant, R5 yard, D139, D142, spec 20.37): under the real look
 * each finish the map uses wears the CC0 photograph this table gives it, laid
 * through the world-projected UVs at the metres a tile it names, and `classic`
 * takes every one of them off - the same grime, the same colours, the same
 * pixels.
 *
 * (a) **The map is the manifest's.** Every material the map's cache made is
 * read: a finish with a row wears the colour map and the normal map of the
 * file written out below (the same `Source` as the manifest's cached texture,
 * so it is that file and not a lookalike), repeating at `1 / tile`, the colour
 * map sRGB and the normal map data, its ramp and its emissive untouched; glass
 * has no row and keeps its grime. The table is this file's own and is not read
 * from `CONFIG.lookTextures`, so a retuned config is a red until the brief is.
 * (b) **The surface reads busier than the grime.** A patch of the map's ground,
 * looked down on from 2m where the key is not shadowed, is read in classic and
 * in real: the luma's spread about its own best-fit plane (a lamp's pool is a
 * plane over a patch, the texture is not) over its mean. The post's grain is
 * held at 0 for the real read - it is multiplicative noise the grade adds to
 * every pixel, and it would pass this clause with no texture at all.
 * (c) **Classic gives back what it was given.** Every touched value of every
 * material (`map`, `normalMap`, `normalScale`, `color`, and the ramp and
 * emissive it must not touch) is as it was, and the fixed view's every byte
 * of the buffer is - R3's 3,686,400 at 1280x720.
 *
 * Which texture each finish takes, and why, is in `CONFIG.lookTextures` and
 * maptextures.js; this table repeats it as the thing the check holds it to.
 *
 * The breaks: delete the `material.map = was.map;` line in `toClassic`
 * (maptextures.js) and (c) reds on the first material and on the pixels;
 * change the plant's `paint` row in `CONFIG.lookTextures.maps` to `set:
 * 'asphalt'` (or the yard's `wet` to `'corrugatedSteel'`) and (a) reds.
 *
 * Registered from tests/index.js. Nothing here imports main.js (Section 3.1).
 */

import * as THREE from 'three';
import { CONFIG } from '../config.js';
import { look, setLook } from '../look.js';
import { loadTexture } from '../assets.js';
import { lookTexturesSettled, pathsFor } from '../maptextures.js';
import { createLens, quiesce } from './pixels.js';
import { luma } from './lookatmos.js';

const P = CONFIG.palette;
const D = 'assets/textures/';

/** The five sets, as the manifest names them and the metres one repeat covers. */
const SETS = {
  damagedConcrete: { colour: `${D}damaged_concrete_floor/damaged_concrete_floor_diff_1k.jpg`, normal: `${D}damaged_concrete_floor/damaged_concrete_floor_nor_gl_1k.jpg`, tile: 4.5 },
  paintedConcrete: { colour: `${D}painted_concrete_02/painted_concrete_02_diff_1k.jpg`, normal: `${D}painted_concrete_02/painted_concrete_02_nor_gl_1k.jpg`, tile: 4 },
  rustyGrate: { colour: `${D}metal_grate_rusty/metal_grate_rusty_diff_1k.jpg`, normal: `${D}metal_grate_rusty/metal_grate_rusty_nor_gl_1k.jpg`, tile: 0.5 },
  corrugatedSteel: { colour: `${D}CorrugatedSteel005/CorrugatedSteel005_1K-JPG_Color.jpg`, normal: `${D}CorrugatedSteel005/CorrugatedSteel005_1K-JPG_NormalGL.jpg`, tile: 2 },
  asphalt: { colour: `${D}Asphalt015/Asphalt015_1K-JPG_Color.jpg`, normal: `${D}Asphalt015/Asphalt015_1K-JPG_NormalGL.jpg`, tile: 3 },
};

/**
 * What each map's finishes wear. The plant's `concrete` finish is two
 * surfaces by palette colour (the finishes cannot tell floor from wall):
 * `concreteDark` is the ground, the roof and the floors, `concrete` the walls.
 */
const EXPECT = {
  plant: (finish, hex) => {
    if (finish === 'concrete') return hex === P.concreteDark ? 'damagedConcrete' : 'paintedConcrete';
    if (finish === 'paint') return 'rustyGrate';
    return null;
  },
  yard: (finish) => ({ corrugated: 'corrugatedSteel', wet: 'asphalt', paint: 'rustyGrate' })[finish] || null,
};
/** The ground each map's variance is read on: a `concreteDark` slab, tagged `ground-plane`, in `damagedConcrete` and `asphalt`. */
const GROUND = 'ground-plane';

/** The patch is the middle of the frame, this fraction of each side. */
const PATCH = 0.2;
const EYE_UP = 2.2;
const EYE_BACK = 0.5;
const GRID = 3;
/** Metres either side of the centre the key must reach the ground, so no shadow edge is in the patch. */
const CLEAR = 1.0;

/** Spread about the best-fit plane over the mean, over the middle `PATCH` of `frame`. */
export function patchSpread(frame, width, height) {
  const w = Math.round(width * PATCH);
  const hh = Math.round(height * PATCH);
  const x0 = Math.floor((width - w) / 2);
  const y0 = Math.floor((height - hh) / 2);
  const n = w * hh;
  let mean = 0;
  for (let y = 0; y < hh; y++) for (let x = 0; x < w; x++) mean += luma(frame, ((y0 + y) * width + x0 + x) * 4) / n;
  // The grid is centred, so the plane's slopes are independent.
  let sx = 0;
  let sy = 0;
  let sxx = 0;
  let syy = 0;
  for (let y = 0; y < hh; y++) {
    for (let x = 0; x < w; x++) {
      const l = luma(frame, ((y0 + y) * width + x0 + x) * 4) - mean;
      const cx = x - (w - 1) / 2;
      const cy = y - (hh - 1) / 2;
      sx += cx * l; sxx += cx * cx; sy += cy * l; syy += cy * cy;
    }
  }
  const bx = sx / sxx;
  const by = sy / syy;
  let residual = 0;
  for (let y = 0; y < hh; y++) {
    for (let x = 0; x < w; x++) {
      const l = luma(frame, ((y0 + y) * width + x0 + x) * 4) - mean - bx * (x - (w - 1) / 2) - by * (y - (hh - 1) / 2);
      residual += l * l / n;
    }
  }
  return { cv: mean > 0 ? Math.sqrt(residual) / mean : 0, mean };
}

/** A spot on the map's ground with the sky over it and the key reaching it, and where to look from. */
function groundStand(h) {
  const key = h.map.keyLight;
  const toLight = new THREE.Vector3(...key.userData.direction).normalize().negate();
  const caster = new THREE.Raycaster();
  const first = (from, dir, far) => {
    caster.set(from, dir);
    caster.far = far;
    return caster.intersectObject(h.map.root, true)[0] || null;
  };
  const cells = [];
  for (let x = -48; x <= 48; x += GRID) for (let z = -42; z <= 42; z += GRID) cells.push([x, z]);
  cells.sort((a, b) => Math.hypot(a[0], a[1]) - Math.hypot(b[0], b[1]));
  for (const [x, z] of cells) {
    const down = first(new THREE.Vector3(x, 60, z), new THREE.Vector3(0, -1, 0), 120);
    if (!down || down.object.name !== GROUND) continue;
    const at = down.point;
    const lit = [[0, 0], [CLEAR, 0], [-CLEAR, 0], [0, CLEAR], [0, -CLEAR]].every(([dx, dz]) => {
      const p = new THREE.Vector3(at.x + dx, at.y + 0.2, at.z + dz);
      const hit = first(p, toLight, 80);
      return !(hit && hit.object.castShadow);
    });
    if (lit) return { at, eye: new THREE.Vector3(at.x, at.y + EYE_UP, at.z + EYE_BACK) };
  }
  return null;
}

/** Every value a texture could have moved, and the two it must not, per material. */
function snapshot(h) {
  return h.map.materials.entries().map(([key, m]) => ({
    key: String(key),
    material: m,
    finish: m.userData.finish,
    map: m.map,
    normalMap: m.normalMap,
    scale: [m.normalScale.x, m.normalScale.y],
    rgb: [m.color.r, m.color.g, m.color.b],
    ramp: m.gradientMap,
    emissive: [m.emissive.r, m.emissive.g, m.emissive.b, m.emissiveIntensity],
  }));
}

export function register(debugTools) {
  debugTools.registerAutoTest({
    id: 'the-real-look-dresses-each-map-in-its-textures-and-classic-takes-them-off',
    spec: 'Section 20.37 (R4, R5, D139, D142)',
    name: 'Under the real look each finish the map uses wears its CC0 colour and normal map at the metres a tile it names, a patch of the ground reads busier than the procedural grime, and classic gives back every material value and the same pixels',
    run: async (h) => {
      const problems = [];
      const expect = EXPECT[h.map.id];
      if (!expect) return { pass: false, detail: `no expectation for ${h.map.id}` };
      const restore = quiesce(h);
      const was = look();
      if (was !== 'classic') setLook('classic');
      const finishes = h.map.finishes;
      const before = snapshot(h);
      const grain = h.post.uniforms.composite.gradeGrain;
      const grainWas = grain.value;
      const lens = createLens(h);
      const shown = [h.shade.mesh, h.warden.mesh, h.shade.groundBlob, h.warden.groundBlob].map((o) => [o, o.visible]);
      for (const [o] of shown) o.visible = false;

      let stand = null;
      let classicFrame = null;
      let classicSpread = null;
      let realSpread = null;
      const worn = new Map();
      const usedByFinish = new Set();
      try {
        stand = groundStand(h);
        if (!stand) problems.push('no lit open ground tile in the map to read a patch on');
        else {
          lens.look(stand.eye, stand.at);
          lens.grab(); // the first draw of a view compiles
          classicFrame = lens.grab();
          classicSpread = patchSpread(classicFrame, lens.width, lens.height);
        }

        // The files are in the manifest's cache before the switch; the module's own wait is then the dressing.
        await Promise.all(pathsFor(h.map.id).map((p) => loadTexture(p)));
        setLook('real');
        await lookTexturesSettled();

        // (a) each finish wears its file.
        const bases = {};
        for (const set of Object.values(SETS)) {
          bases[set.colour] = await loadTexture(set.colour);
          bases[set.normal] = await loadTexture(set.normal);
        }
        const now = snapshot(h);
        for (let i = 0; i < now.length; i++) {
          const m = now[i];
          const prior = before[i];
          const hex = parseInt(m.key, 10);
          const name = expect(m.finish, hex);
          const label = `${m.finish}/${m.key}`;
          if (m.ramp !== prior.ramp) problems.push(`${label}: the real look moved the ramp`);
          if (m.emissive.some((v, k) => v !== prior.emissive[k])) problems.push(`${label}: the real look moved the emissive`);
          if (!name) {
            if (m.map !== prior.map || m.normalMap !== prior.normalMap) problems.push(`${label}: has no row and its grime was touched`);
            continue;
          }
          const set = SETS[name];
          const tag = `${m.finish} ${hex === P.concreteDark ? 'concreteDark' : hex === P.concrete ? 'concrete' : '#' + hex.toString(16)} -> ${name}`;
          usedByFinish.add(m.finish);
          worn.set(tag, `${set.colour.split('/').pop()} @ ${set.tile}m`);
          const colour = m.map;
          const normal = m.normalMap;
          if (!colour || colour.source !== bases[set.colour].source) problems.push(`${label}: map is not ${set.colour}`);
          else {
            if (colour.repeat.x !== 1 / set.tile || colour.repeat.y !== 1 / set.tile) problems.push(`${label}: colour repeat ${colour.repeat.x}, want ${1 / set.tile} (${set.tile}m a tile)`);
            if (colour.wrapS !== THREE.RepeatWrapping || colour.wrapT !== THREE.RepeatWrapping) problems.push(`${label}: colour map does not repeat`);
            if (colour.colorSpace !== THREE.SRGBColorSpace) problems.push(`${label}: colour map is not sRGB`);
          }
          if (!normal || normal.source !== bases[set.normal].source) problems.push(`${label}: normalMap is not ${set.normal}`);
          else {
            if (normal.repeat.x !== 1 / set.tile || normal.repeat.y !== 1 / set.tile) problems.push(`${label}: normal repeat ${normal.repeat.x}, want ${1 / set.tile}`);
            if (normal.colorSpace === THREE.SRGBColorSpace) problems.push(`${label}: the normal map is sRGB`);
          }
        }
        // A finish the table dresses must have a material to dress, or the loop above read nothing of it.
        for (const finish of finishes ? finishes.names : []) {
          if (before.some((b) => b.finish === finish && expect(finish, parseInt(b.key, 10))) && !usedByFinish.has(finish)) problems.push(`no material wore the ${finish} finish's file`);
        }

        // (b) the ground reads busier than the grime.
        if (stand) {
          grain.value = 0;
          lens.grab();
          realSpread = patchSpread(lens.grab(), lens.width, lens.height);
          if (!(realSpread.cv > classicSpread.cv)) problems.push(`the ground's spread is ${realSpread.cv.toFixed(4)} in real, not above classic's ${classicSpread.cv.toFixed(4)}`);
        }
      } finally {
        grain.value = grainWas;
        // (c) classic comes back, and it comes back whatever threw above.
        setLook('classic');
      }

      const after = snapshot(h);
      if (after.length !== before.length) problems.push(`${after.length} materials after, ${before.length} before`);
      for (let i = 0; i < Math.min(after.length, before.length); i++) {
        const a = after[i];
        const b = before[i];
        const label = `${b.finish}/${b.key}`;
        if (a.map !== b.map) problems.push(`classic did not give back ${label}'s map`);
        if (a.normalMap !== b.normalMap) problems.push(`classic did not give back ${label}'s normalMap`);
        if (a.scale[0] !== b.scale[0] || a.scale[1] !== b.scale[1]) problems.push(`classic left ${label}'s normalScale at ${a.scale}, was ${b.scale}`);
        if (a.rgb.some((v, k) => v !== b.rgb[k])) problems.push(`classic left ${label}'s colour at ${a.rgb}, was ${b.rgb}`);
        if (a.ramp !== b.ramp) problems.push(`classic changed ${label}'s ramp`);
        if (a.emissive.some((v, k) => v !== b.emissive[k])) problems.push(`classic changed ${label}'s emissive`);
      }
      let differing = 0;
      if (classicFrame) {
        const again = lens.grab();
        for (let i = 0; i < again.length; i++) if (again[i] !== classicFrame[i]) differing++;
        if (differing) problems.push(`${differing} bytes of the fixed view differ after classic came back`);
      }
      if (lens.glError() !== 0) problems.push('GL error during the reads');

      for (const [o, visible] of shown) o.visible = visible;
      lens.restore();
      restore();
      if (was !== 'classic') setLook(was);
      return {
        pass: problems.length === 0,
        detail: problems.length === 0
          ? `${h.map.id}: ${[...worn].map(([k, v]) => `${k} (${v})`).join('; ')}; glass keeps its grime; `
            + `the ground's spread over mean is ${realSpread.cv.toFixed(4)} in real against ${classicSpread.cv.toFixed(4)} in classic (grain held at 0, a ${Math.round(lens.width * PATCH)}x${Math.round(lens.height * PATCH)} patch at ${stand.at.x.toFixed(1)}, ${stand.at.z.toFixed(1)}); `
            + `classic back: ${before.length} materials' map, normalMap, normalScale, colour, ramp and emissive and ${classicFrame ? classicFrame.length : 0} bytes of pixels identical`
          : problems.join('; '),
      };
    },
  });
}
