/**
 * BLACKLINE - entities/wardenrig.js
 *
 * The Warden's side of the rigged figure (R2a, D139, D140, P27), the twin of
 * `shaderig.js`: `attachWardenRig` puts a `rigfigure.js` figure under
 * `warden.mesh` and lets the look decide which body is drawn. In `real` the
 * procedural children are hidden, the rig shown and `userData.materials`
 * points at the figure's; on `classic` every handle goes back to the
 * procedural one it was, exactly, because the look switches at runtime
 * (look.js: nothing reads the look once at build time).
 *
 * **The rig carries a rifle of its own.** The classic Warden's rifle is
 * merged into her right arm and is never touched (P27: nothing in Block R
 * moves a calibrated check, so the procedural body is built and left exactly
 * as it was). `buildRifle` (wardenmesh.js, from the same shape) makes the
 * rig's, on the figure's hand bone at `CONFIG.look.realWarden`'s offset and
 * rotation, its metres kept by dividing out the bone's world scale, and it
 * is drawn only with the rig. It has materials of its own - a toon and a
 * hull - and is in no `userData.materials`, so Section 4.2's handles are
 * the figure's alone. Its muzzle is an `Object3D` at the barrel's end in the
 * rifle's own frame, so `muzzleWorld` follows the hand without knowing
 * anything of the rig.
 *
 * **The flash is drawn there and nothing else moves.** `dust.js` asks
 * `muzzleWorld` (through boot's `muzzleOf`) where to put the lamp; the ray,
 * the hit, the noise and every number of the shot still start at the eye.
 *
 * Each frame, while real and attached, `tick` (the first line of the Warden's
 * `updateVisual`, on the wall clock, never from the fixed step) names the
 * Warden's state as a clip-map key, plays it and steps the mixer. It reads the
 * state and writes nothing of the simulation's.
 *
 * `watchWardenRig` is boot's one call: with `realWarden.model` null it does
 * nothing, and with a path it attaches at boot in the real look and on the
 * first switch to real otherwise.
 *
 * Layering (Section 3.1): config, look, assets, rigfigure, enforcer's state names.
 */

import * as THREE from 'three';
import { CONFIG } from '../config.js';
import { look, lookIsReal, onLook } from '../look.js';
import { REAL_LOOK_ASSETS, cloneModel } from '../assets.js';
import { createRigFigure } from './rigfigure.js';
import { WARDEN_STATE } from './enforcer.js';
import { buildRifle } from './wardenmesh.js';

const R = CONFIG.look.realWarden;

// The real look preloads its model with the rest of its files (assetsReady).
if (R.model && !REAL_LOOK_ASSETS.includes(R.model)) REAL_LOOK_ASSETS.push(R.model);

/** The clip-map key for what the Warden is doing: the states a player sees her in. */
export function wardenClipState(warden) {
  if (warden.ragdolled || warden.state === WARDEN_STATE.DEAD) return 'death';
  if (warden.state === WARDEN_STATE.STUNNED) return 'stunned';
  if (warden.state === WARDEN_STATE.AIR) return 'fall';
  if (warden.ads) return 'aim';
  const band = warden.movementBand;
  if (band === 'sprint') return 'sprint';
  return band === 'walk' ? 'walk' : 'idle';
}

const SCALE = new THREE.Vector3();
const EULER = new THREE.Euler();

/**
 * Attach `figure` to the Warden. Returns the handle `detach` undoes it with.
 * @param {object} warden the Warden (its `mesh` carries `userData.materials`)
 * @param {ReturnType<typeof createRigFigure>} figure
 */
export function attachWardenRig(warden, figure) {
  const mesh = warden.mesh;
  const procedural = { materials: mesh.userData.materials };
  const children = mesh.children.filter((child) => child !== figure.root).map((child) => ({ child, visible: child.visible }));
  const bone = figure.bone(R.handBone);
  if (!bone) throw new Error(`wardenrig: the figure has no bone "${R.handBone}" to carry the rifle on`);
  // The rig's own rifle: its own materials, shown and hidden with the rig.
  const rifleMaterials = {
    body: new THREE.MeshToonMaterial({ color: 0xffffff, vertexColors: true, gradientMap: figure.materials.body.gradientMap }),
    outline: new THREE.MeshBasicMaterial({ color: CONFIG.palette.outline, side: THREE.BackSide, fog: true }),
  };
  const rifle = buildRifle(rifleMaterials.body, rifleMaterials.outline);
  const muzzle = rifle.userData.muzzle;
  bone.add(rifle);
  figure.root.name = 'warden-rig';
  mesh.add(figure.root);

  const apply = (name) => {
    const real = name === 'real';
    for (const { child, visible } of children) child.visible = real ? false : visible;
    figure.root.visible = real;
    mesh.userData.materials = real ? figure.materials : procedural.materials;
    if (real) {
      rifle.position.set(R.rifleOffset.x, R.rifleOffset.y, R.rifleOffset.z);
      rifle.quaternion.setFromEuler(EULER.set(R.rifleRotation.x, R.rifleRotation.y, R.rifleRotation.z));
      // The rifle keeps its metres under a bone scaled by the fit and by the file.
      rifle.scale.setScalar(1);
      mesh.updateWorldMatrix(true, false);
      figure.root.updateMatrixWorld(true);
      SCALE.setFromMatrixScale(bone.matrixWorld);
      rifle.scale.set(1 / (SCALE.x || 1), 1 / (SCALE.y || 1), 1 / (SCALE.z || 1));
    }
  };
  apply(look());
  const unsubscribe = onLook(apply);

  const handle = {
    figure,
    rifle,
    /**
     * Write the rifle's muzzle, in the world, into `target`. False (and
     * `target` untouched) while the procedural Warden is drawn: the flash is
     * then drawn from the eye, as it always was.
     */
    muzzleWorld(target) {
      if (!lookIsReal()) return false;
      muzzle.getWorldPosition(target);
      return true;
    },
    tick(wallDt, who) {
      if (!lookIsReal()) return;
      figure.play(wardenClipState(who));
      figure.update(wallDt);
    },
    detach() {
      unsubscribe();
      apply('classic');
      bone.remove(rifle);
      for (const material of Object.values(rifleMaterials)) material.dispose();
      for (const child of rifle.children) if (child.geometry) { child.geometry.dispose(); for (const hull of child.children) if (hull.geometry) hull.geometry.dispose(); }
      if (warden._rig === handle) warden._rig = null;
      figure.dispose();
    },
  };
  warden._rig = handle;
  return handle;
}

/** Boot's call: build and attach the figure when the config names a model. Never attaches twice. */
export async function watchWardenRig(warden, gradientMap) {
  if (!R.model) return;
  let pending = null;
  const attach = () => {
    if (warden._rig || pending) return pending;
    pending = cloneModel(R.model).then((gltf) => {
      const figure = createRigFigure({
        scene: gltf.scene, animations: gltf.animations, height: R.height,
        clipMap: R.clipMap, fadeSeconds: R.fadeSeconds, gradientMap,
        palette: { tint: CONFIG.palette.wardenOrange, outlineWidth: R.outlineWidth },
      });
      attachWardenRig(warden, figure);
    }).finally(() => { pending = null; });
    return pending;
  };
  onLook((name) => { if (name === 'real') attach(); });
  if (lookIsReal()) await attach();
}
