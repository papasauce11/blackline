/**
 * BLACKLINE - assets.js
 *
 * The one door Block R's files come through (R0, D139, spec 20.37). Every
 * model, texture and the one font is a committed file under `assets/`, listed
 * in `assets/manifest.json` with its author, source and licence, so the
 * loader refuses any path that is not a manifest row: nothing unlisted is
 * ever fetched, which is the half of the asset check that the disk listing
 * cannot see (a request the page made for a file the manifest forgot).
 *
 * One cache keyed by path, so a texture two finishes share is one request
 * and one GPU upload. The glTF loader is an add-on and not part of the core
 * build, so it is imported **dynamically on the first model asked for**:
 * the classic page, which asks for none, fetches no add-on at all, and the
 * network census (`no-network-beyond-the-three-cdn`) names exactly which
 * add-on files a page may ever draw from the pinned release.
 *
 * Paths are relative to the page (`assets/...`), never rooted, so the live
 * site's sub-path (papasauce11.github.io/blackline) resolves them as it does
 * the modules.
 *
 * Layering (Section 3.1): three and nothing else - not entities/, not maps/.
 * The callers hand it paths; it does not know what they are for.
 */

import * as THREE from 'three';

const MANIFEST_PATH = 'assets/manifest.json';

/**
 * What the real look preloads before the bake (boot.js). Empty until a Block
 * R job lands a file: each job appends its own manifest paths here, so the
 * boot's one awaited step grows without boot.js being touched again.
 * @type {string[]}
 */
export const REAL_LOOK_ASSETS = [];

/** One cache for the lot: each texture and each model, by path. */
const cache = new Map();
let manifestPromise = null;
let textureLoader = null;
let gltfLoaderPromise = null;
let skeletonUtilsPromise = null;

/**
 * The manifest, fetched once from the page's own origin.
 * @returns {Promise<{capBytes: number, files: Array<{path: string, what: string, author: string, source: string, licence: string, bytes: number}>}>}
 */
export function loadManifest() {
  if (!manifestPromise) {
    manifestPromise = fetch(MANIFEST_PATH, { cache: 'no-store' }).then((res) => {
      if (!res.ok) throw new Error(`assets: ${MANIFEST_PATH} answered ${res.status}`);
      return res.json();
    });
  }
  return manifestPromise;
}

/** The manifest row for `path`, or a rejection: the rule that nothing unlisted is fetched. */
async function rowFor(path) {
  const manifest = await loadManifest();
  const row = manifest.files.find((f) => f.path === path);
  if (!row) throw new Error(`assets: "${path}" is not a row of ${MANIFEST_PATH}; refusing to fetch it`);
  return row;
}

/** Cache `make(row)` under `path`, so asking twice is one request. */
function cached(path, make) {
  if (!cache.has(path)) {
    const promise = rowFor(path).then(make);
    cache.set(path, promise);
    // A refusal is not remembered as an answer: a later load may list the file.
    promise.catch(() => { if (cache.get(path) === promise) cache.delete(path); });
  }
  return cache.get(path);
}

/**
 * A texture. Colour maps (a filename with `_diff`) are sRGB; everything
 * else - normal, roughness, grime masks - is data and stays linear.
 * @param {string} path a manifest path
 * @returns {Promise<THREE.Texture>}
 */
export function loadTexture(path) {
  return cached(path, () => {
    textureLoader ??= new THREE.TextureLoader();
    return textureLoader.loadAsync(path).then((texture) => {
      texture.colorSpace = path.includes('_diff') ? THREE.SRGBColorSpace : THREE.NoColorSpace;
      return texture;
    });
  });
}

/**
 * A glTF (`.glb`), through the pinned add-on loader imported on first use.
 * @param {string} path a manifest path
 * @returns {Promise<object>} the gltf: scene, animations, ...
 */
export function loadModel(path) {
  return cached(path, async () => {
    gltfLoaderPromise ??= import('three/addons/loaders/GLTFLoader.js').then((m) => new m.GLTFLoader());
    const loader = await gltfLoaderPromise;
    return loader.loadAsync(path);
  });
}

/**
 * A model of its own: `loadModel`'s scene cloned with its skeleton rebuilt
 * (a plain `Object3D.clone` would leave every skinned mesh bound to the
 * original's bones, R1a), and the clips shared. SkeletonUtils is an add-on,
 * imported on the first clone asked for as the glTF loader is, so the Shade
 * and the Warden may each take a figure from the one file.
 * @param {string} path a manifest path
 * @returns {Promise<{scene: THREE.Object3D, animations: THREE.AnimationClip[]}>}
 */
export async function cloneModel(path) {
  const gltf = await loadModel(path);
  skeletonUtilsPromise ??= import('three/addons/utils/SkeletonUtils.js');
  const utils = await skeletonUtilsPromise;
  return { scene: utils.clone(gltf.scene), animations: gltf.animations };
}

/**
 * Load a list of manifest paths: `.glb`/`.gltf` as models, anything else as
 * a texture.
 * @param {string[]} paths
 */
export function preloadAssets(paths) {
  return Promise.all(paths.map((p) => (/\.(glb|gltf)$/i.test(p) ? loadModel(p) : loadTexture(p))));
}

/**
 * Resolves when the manifest is read and, in the real look, everything it
 * needs is loaded: what boot awaits. `real` is the caller's to pass because
 * this module does not know the look (look.js is a sibling, not a dependency).
 * @param {boolean} [real]
 */
export async function assetsReady(real = false) {
  await loadManifest();
  if (real) await preloadAssets(REAL_LOOK_ASSETS);
}
