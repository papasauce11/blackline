/**
 * BLACKLINE - entities/wardenrifle.js
 *
 * The real look's rifle (R2b, D142, P27): Quaternius's AssaultRifle_1, the
 * manifest's `quaternius-rifle.glb`, dressed as the Warden's own - the same
 * toon gradient and a hull - and set in `buildRifle`'s frame, so the rig
 * (wardenrig.js) carries it on the hand bone exactly as it carries the
 * procedural one: the origin in the grip and z along the barrel.
 *
 * **The file's frame is not that frame.** The barrel runs along the model's
 * +x, so the model is turned a quarter about y, scaled so its length is
 * `length` metres and slid so `grip` (model units, the pistol grip's middle)
 * lands on the origin. **The muzzle is found in the geometry, not guessed**:
 * the vertices at the barrel's far end (every one within `TIP_BAND` of the
 * largest x, any mesh) have their y and z centred, and that point is an
 * `Object3D` on the model - so it follows the hand, the turn and the scale
 * with nothing else to say.
 *
 * The geometry is the loader's own and is SHARED with the cached model:
 * `dispose` frees the materials this module made and never a geometry.
 *
 * Layering (Section 3.1): three alone.
 */

import * as THREE from 'three';
import { CONFIG } from '../config.js';

/** Model units from the barrel's end a vertex still counts as the muzzle (the file's end face is flat). */
const TIP_BAND = 0.01;

/**
 * @param {THREE.Object3D} scene a clone of the rifle model's scene (assets.js `cloneModel`)
 * @param {object} o
 * @param {number} o.length metres from butt to muzzle
 * @param {{x: number, y: number, z: number}} o.grip model units: where the hand holds it
 * @param {number} o.outlineWidth metres the hull stands off
 * @param {THREE.Texture} o.gradientMap
 * @returns {THREE.Group} the rifle; `userData.muzzle` the barrel's end, `userData.dispose()` its materials
 */
export function buildModelRifle(scene, { length, grip, outlineWidth, gradientMap }) {
  scene.updateMatrixWorld(true);
  const toScene = scene.matrixWorld.clone().invert();
  const meshes = [];
  scene.traverse((o) => { if (o.isMesh) meshes.push(o); });
  const point = new THREE.Vector3();
  const each = (visit) => {
    for (const mesh of meshes) {
      const matrix = toScene.clone().multiply(mesh.matrixWorld);
      const position = mesh.geometry.attributes.position;
      for (let i = 0; i < position.count; i++) visit(point.fromBufferAttribute(position, i).applyMatrix4(matrix));
    }
  };
  let minX = Infinity;
  let maxX = -Infinity;
  each((v) => { minX = Math.min(minX, v.x); maxX = Math.max(maxX, v.x); });
  const tip = new THREE.Box3();
  each((v) => { if (v.x >= maxX - TIP_BAND) tip.expandByPoint(v); });
  const scale = length / (maxX - minX);

  // The model's +x onto the group's +z, its grip onto the origin.
  scene.scale.multiplyScalar(scale);
  scene.quaternion.setFromAxisAngle(new THREE.Vector3(0, 1, 0), -Math.PI / 2);
  scene.position.set(grip.x, grip.y, grip.z).multiplyScalar(-scale).applyQuaternion(scene.quaternion);

  const muzzle = new THREE.Object3D();
  muzzle.name = 'rifle-muzzle';
  muzzle.position.set(maxX, (tip.min.y + tip.max.y) / 2, (tip.min.z + tip.max.z) / 2);
  scene.add(muzzle);

  const outline = new THREE.MeshBasicMaterial({ color: CONFIG.palette.outline, side: THREE.BackSide, fog: true });
  // The hull's width is metres, and the model is drawn at `scale`.
  const width = outlineWidth / scale;
  outline.onBeforeCompile = (shader) => {
    shader.uniforms.uBlHullWidth = { value: width };
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nuniform float uBlHullWidth;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n\ttransformed += normalize( normal ) * uBlHullWidth;');
  };
  outline.customProgramCacheKey = () => 'bl-rifle-hull';
  const toons = new Map();
  const toonFor = (source) => {
    if (!toons.has(source)) toons.set(source, new THREE.MeshToonMaterial({ color: source.color ? source.color.clone() : 0x888888, gradientMap }));
    return toons.get(source);
  };
  for (const mesh of meshes) {
    mesh.material = toonFor(mesh.material);
    const hull = new THREE.Mesh(mesh.geometry, outline);
    hull.name = `${mesh.name}-hull`;
    hull.position.copy(mesh.position);
    hull.quaternion.copy(mesh.quaternion);
    hull.scale.copy(mesh.scale);
    hull.userData.isOutline = true;
    mesh.parent.add(hull);
  }

  const group = new THREE.Group();
  group.name = 'warden-rig-rifle';
  group.add(scene);
  group.userData.muzzle = muzzle;
  group.userData.dispose = () => {
    outline.dispose();
    for (const material of toons.values()) material.dispose();
  };
  return group;
}
