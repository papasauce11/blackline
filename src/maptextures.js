/**
 * BLACKLINE - maptextures.js
 *
 * The real look's surfaces (R4 plant, R5 yard, D139, D142, spec 20.37): the
 * finishes' procedural grime swapped for CC0 photographs. Josh's note on the
 * maps was that they need significant assets and styling; this is the half of
 * it that is the walls, the floors and the steel.
 *
 * A finish (mapmaterials.js) is a toon ramp and a grime `map`, projected in
 * world metres. Under `real` this puts a colour map and a normal map on each
 * material in the place of the grime, by finish and, where one finish is two
 * surfaces (the plant's concrete is floors and walls), by palette colour -
 * `CONFIG.lookTextures`. The repeat is `1 / tile`, so the same world-projected
 * UVs lay a 4.5m sheet of concrete on a 38m slab and a 1.5m crate alike, and
 * two boxes that meet still share the grain across the seam.
 *
 * **What a toon material takes.** `map` and `normalMap`; nothing else of a
 * PBR set. There is no roughness input on `MeshToonMaterial`, so the roughness
 * files are preloaded (assets.js, the manifest) and not read, and the ramp is
 * untouched: the Section 4 read is the ramp's, and the normal map only moves
 * the n.L the ramp is read at, by `normalScale`.
 *
 * **Multiply, don't brighten.** A photograph's mean is not the grime's: a wet
 * asphalt is a fifth of it, a rusty plate a quarter. Left alone the colour map
 * would darken the lit floor to a fifth (the route strips and the vent mouths
 * are read against it, 20.37) or, for a pale duct, would need lifting. So each
 * material's colour is scaled by the ratio of the grime's mean to the
 * photograph's, in linear light: the surface is no darker and no brighter on
 * average than classic's and the detail is the photograph's. Channels are
 * scaled alone, so the palette's hue holds - a cool galvanised
 * duct with rust in it, not an orange one (`tint` is how much of the hue
 * the photograph keeps) - and the gain is held where the
 * albedo would pass 1 at the photograph's brightest cell. Emissive is not
 * multiplied by a map in three, so a route-lit surface still steps up by
 * exactly `routeLighting.emissive` (B7).
 *
 * Subscribed to `onLook` (look.js), as lookatmos.js is: `real` puts it on,
 * `classic` takes it off. What it touches - `map`, `normalMap`, `normalScale`
 * and `color`, per material - is saved before the first switch and `classic`
 * writes the very objects and values back, the grime texture included, so the
 * page that asserts the real look hands back the page it was given (F2).
 *
 * The files load behind the manifest (assets.js), preloaded when the page
 * opens in `real`. A switch to `real` on a page that did not ask for them
 * loads them and then dresses the map: `lookTexturesSettled()` is that wait.
 * `cheapPicture` (harness.js) only cuts the buffer and the finishes have no
 * path of their own that it takes, so the textures stay on under it.
 *
 * **The stains (R10e).** A grime decal multiplies the floor it lies on, and the
 * real floor is dark and lifted by the grade: classic's atlas took under a tenth
 * off it, and a stain that does not darken is not drawn (D146). Under `real` the
 * grime decals' one material is given an atlas redrawn at `T.decals.gamma` and
 * `classic` gives the first one back; still one mesh, so still two draw calls.
 *
 * Layering (Section 3.1): three, config, assets.js, look.js and mapdecals.js - a view-layer
 * module. No system is touched; the map's material cache is handed in.
 */

import * as THREE from 'three';
import { CONFIG } from './config.js';
import { loadTexture } from './assets.js';
import { lookIsReal, onLook } from './look.js';
import { createDecalAtlas } from './mapdecals.js';

const T = CONFIG.lookTextures;
const P = CONFIG.palette;

/** A photograph is read at this many cells a side: enough for a mean and the brightest region. */
const CELLS = 16;

const toLinear = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);

/**
 * The surface a material is drawn in under `real`, or null where it keeps its
 * grime. Pure: the check reads the same table with its own expectations beside it.
 * @param {string} mapId
 * @param {string} finish `material.userData.finish`
 * @param {number} hex the palette colour the material was made for
 * @returns {{ set: string, tile: number, colour: string, normal: string } | null}
 */
export function surfaceFor(mapId, finish, hex) {
  const row = T.maps[mapId] && T.maps[mapId][finish];
  if (!row) return null;
  let pick = row;
  for (const [name, other] of Object.entries(row.byPalette || {})) if (P[name] === hex) pick = other;
  const set = T.sets[pick.set];
  return { set: pick.set, tile: pick.tile, colour: set.colour, normal: set.normal };
}

/** Every manifest path a map's surfaces read. */
export function pathsFor(mapId) {
  const out = new Set();
  const take = (row) => { out.add(T.sets[row.set].colour); out.add(T.sets[row.set].normal); };
  for (const row of Object.values(T.maps[mapId] || {})) {
    take(row);
    for (const other of Object.values(row.byPalette || {})) take(other);
  }
  return [...out];
}

/**
 * A photograph's linear mean per channel and the brightest of its cells, read
 * off a halving chain of small canvases (the browser averages each step).
 */
function measure(texture) {
  let source = texture.image;
  let size = source.naturalWidth || source.width;
  do {
    size = Math.max(CELLS, size >> 1);
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    canvas.getContext('2d').drawImage(source, 0, 0, size, size);
    source = canvas;
  } while (size > CELLS);
  const data = source.getContext('2d').getImageData(0, 0, CELLS, CELLS).data;
  const mean = [0, 0, 0];
  const top = [0, 0, 0];
  for (let i = 0; i < CELLS * CELLS; i++) {
    for (let c = 0; c < 3; c++) {
      const v = toLinear(data[i * 4 + c] / 255);
      mean[c] += v / (CELLS * CELLS);
      if (v > top[c]) top[c] = v;
    }
  }
  return { mean, top };
}

/** The mean of a finish's grime in linear light: the brightness the photograph is held to. */
function grimeMean(finish) {
  const data = finish.grime.image.data;
  let total = 0;
  for (let i = 0; i < data.length; i += 4) total += toLinear(data[i] / 255);
  return total / (data.length / 4);
}

let installed = null;

/**
 * What the installed module has put on a material, or null where it is not
 * dressed (classic, glass, or a material the module did not make): the surface
 * it wears, the palette colour it was given, and the colour the gain made of it.
 * The checks that hold a map's materials (tests/materials.js) read the gain
 * here and not from a literal, so a retuned `tint` or `maxGain` moves the
 * module and the check together and only a change of what is *on* the material reds.
 */
export function dressingOf(material) {
  return installed ? installed.dressingOf(material) : null;
}

/** Resolves when the installed module has put the look it was last asked for on. */
export function lookTexturesSettled() {
  return installed ? installed.pending : Promise.resolve();
}

/**
 * @param {object} root
 * @param {THREE.WebGLRenderer} root.renderer for the anisotropy the GPU allows
 * @param {string} root.mapId which map's rows (`CONFIG.lookTextures.maps[mapId]`)
 * @param {object} root.materials the map's material cache (mapbake.js `entries()`)
 * @param {object} root.finishes the map's finish set (`map.finishes`), or null
 * @param {THREE.Object3D} [root.root] the map's group, for the boxes `CONFIG.lookTextures.dim` names
 * @returns {{ apply: (real: boolean) => void, dispose: () => void, pending: Promise<void> }}
 */
export function installMapTextures({ renderer, mapId, materials, finishes, root }) {
  const paths = pathsFor(mapId);
  const loaded = new Map();
  const dressed = new Map();
  const clones = new Map();
  const means = new Map();
  const grimes = new Map();
  const anisotropy = Math.min(T.anisotropy, renderer.capabilities.getMaxAnisotropy());

  // The key is a palette hex, or `hex:lit` / `hex:glass`: parseInt reads the hex.
  const targets = () => materials.entries()
    .map(([key, material]) => ({ material, surface: finishes ? surfaceFor(mapId, material.userData.finish, parseInt(String(key), 10)) : null }))
    .filter((t) => t.surface);

  const cloneOf = (path, tile) => {
    const key = `${path}@${tile}`;
    let texture = clones.get(key);
    if (!texture) {
      texture = loaded.get(path).clone();
      texture.wrapS = THREE.RepeatWrapping;
      texture.wrapT = THREE.RepeatWrapping;
      texture.repeat.set(1 / tile, 1 / tile);
      texture.anisotropy = anisotropy;
      texture.needsUpdate = true;
      clones.set(key, texture);
    }
    return texture;
  };

  /** The material's colour scaled to the grime's mean, hue held `1 - tint` of the way. */
  const gainedColour = (base, path, finishName) => {
    if (!means.has(path)) means.set(path, measure(loaded.get(path)));
    if (!grimes.has(finishName)) grimes.set(finishName, grimeMean(finishes.get(finishName)));
    const { mean, top } = means.get(path);
    const target = grimes.get(finishName);
    const luma = 0.2126 * mean[0] + 0.7152 * mean[1] + 0.0722 * mean[2];
    const channels = [base.r, base.g, base.b];
    return channels.map((b, c) => {
      const gain = (target / mean[c]) * (1 - T.tint) + (target / luma) * T.tint;
      const room = b * top[c] > 0 ? 1 / (b * top[c]) : T.maxGain;
      return b * Math.min(gain, T.maxGain, room);
    });
  };

  // R14: the boxes `T.dim` darkens, each on a clone of its own materials (the
  // cache's are shared by every box of the colour), the originals kept to give back.
  const dimmed = new Map();
  const dim = (on) => {
    for (const [tag, scale] of Object.entries((T.dim && T.dim[mapId]) || {})) {
      const mesh = root && root.getObjectByName(tag);
      if (!mesh) continue;
      if (!on) {
        if (dimmed.has(mesh)) mesh.material = dimmed.get(mesh).was;
        continue;
      }
      if (!dimmed.has(mesh)) dimmed.set(mesh, { was: mesh.material, made: null });
      const entry = dimmed.get(mesh);
      // Cloned after the dressing, so the clone wears the photograph and the gained colour.
      const one = (m) => { const clone = m.clone(); clone.color.multiplyScalar(scale); return clone; };
      if (!entry.made) entry.made = Array.isArray(entry.was) ? entry.was.map(one) : one(entry.was);
      mesh.material = entry.made;
    }
  };

  // R10e: the grime decals' atlas, the real one made on first use and the
  // classic one kept to give back. The mesh is looked up each time: `bakeDecals` owns it.
  let decalAtlas = null;
  const decalWas = new Map();
  const stains = (real) => {
    const mesh = root && root.getObjectByName('decals-grime');
    if (!mesh) return;
    if (real) {
      if (!decalAtlas) decalAtlas = createDecalAtlas(T.decals.gamma);
      if (!decalWas.has(mesh)) decalWas.set(mesh, mesh.material.map);
      mesh.material.map = decalAtlas;
    } else if (decalWas.has(mesh)) mesh.material.map = decalWas.get(mesh);
  };

  let on = false;
  let want = lookIsReal();

  const toReal = () => {
    if (on) return;
    on = true;
    for (const { material, surface } of targets()) {
      if (!dressed.has(material)) {
        dressed.set(material, {
          map: material.map,
          normalMap: material.normalMap,
          normalScale: material.normalScale.clone(),
          color: material.color.clone(),
        });
      }
      const base = dressed.get(material).color;
      const [r, g, b] = gainedColour(base, surface.colour, material.userData.finish);
      material.map = cloneOf(surface.colour, surface.tile);
      material.normalMap = cloneOf(surface.normal, surface.tile);
      material.normalScale.set(T.normalScale, T.normalScale);
      material.color.setRGB(r, g, b);
      material.needsUpdate = true;
    }
    dim(true);
    stains(true);
  };

  const toClassic = () => {
    if (!on) return;
    on = false;
    dim(false);
    stains(false);
    for (const [material, was] of dressed) {
      material.map = was.map;
      material.normalMap = was.normalMap;
      material.normalScale.copy(was.normalScale);
      material.color.copy(was.color);
      material.needsUpdate = true;
    }
  };

  const api = {
    pending: Promise.resolve(),
    dressingOf(material) {
      const was = dressed.get(material);
      const target = on && was ? targets().find((t) => t.material === material) : null;
      if (!target) return null;
      const { surface } = target;
      return { surface, base: was.color.clone(), gained: gainedColour(was.color, surface.colour, material.userData.finish) };
    },
    apply(real) {
      want = real;
      if (!real) {
        toClassic();
        return;
      }
      if (paths.every((p) => loaded.has(p))) {
        toReal();
        return;
      }
      // Not here yet: dress the map when they are, if the look is still real.
      api.pending = Promise.all(paths.map((p) => loadTexture(p).then((t) => loaded.set(p, t))))
        .then(() => { if (want) toReal(); });
    },
    dispose() {
      off();
      api.apply(false);
      for (const texture of clones.values()) texture.dispose();
      if (decalAtlas) decalAtlas.dispose();
      clones.clear();
      if (installed === api) installed = null;
    },
  };
  installed = api;

  api.apply(lookIsReal());
  const off = onLook((name) => api.apply(name === 'real'));
  return api;
}
