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
 * **The reload and the flinch** (R1d): `Pistol_Reload` while combat's reload clock runs, and
 * `Hit_Knockback` once over whatever plays when he is hit (rigcues.js) or stunned (`stun`).
 *
 * **The helmet** (R1c) goes on the figure's `Head` bone as the files attach
 * (`wearHeadgear`), in the figure's own materials, so it leaves with the rig.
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
import { REAL_LOOK_ASSETS, cloneModel, loadModel } from '../assets.js';
import { createRigFigure } from './rigfigure.js';
import { wearHeadgear } from './headgear.js';
import { WARDEN_STATE } from './enforcer.js';
import { buildHelmet, buildRifle } from './wardenmesh.js';
import { buildModelRifle } from './wardenrifle.js';

const R = CONFIG.look.realWarden;

// The real look preloads its files with the rest of its own (assetsReady).
for (const path of [R.model, R.clips, R.rifle && R.rifle.model]) if (path && !REAL_LOOK_ASSETS.includes(path)) REAL_LOOK_ASSETS.push(path);

/**
 * The playback rate a locomotion clip runs at for the ground speed the body
 * has (R2b): the clip's own pace is `R.naturalSpeed`, so a Warden at that
 * speed plays it at 1 and her feet do not skate. Clamped, because a clip
 * played far off its pace looks worse than a foot that slides a little; a
 * clip with no natural speed (an idle, an aim) plays at 1.
 */
export function locomotionScale(clip, speed) {
  const natural = R.naturalSpeed[clip];
  if (!natural) return 1;
  return Math.min(R.timeScaleClamp.max, Math.max(R.timeScaleClamp.min, speed / natural));
}

/**
 * The clip-map key for what the Warden is doing: the states a player sees her in.
 * The reload clock is `combat`'s, not hers: `warden.rigCues.reloading` (rigcues.js,
 * boot's wiring) reads it, and a run does not stop to reload (the sprint wins).
 * The defuse is a kneel (R1e, `warden.rigCues.defusing`): above aim, idle and walk, as
 * the Shade's plant is, and below the stun, the fall and the death; he does not
 * kneel while he moves.
 */
export function wardenClipState(warden) {
  if (warden.ragdolled || warden.state === WARDEN_STATE.DEAD) return 'death';
  if (warden.state === WARDEN_STATE.STUNNED) return 'stunned';
  if (warden.state === WARDEN_STATE.AIR) return 'fall';
  const band = warden.movementBand;
  if (band !== 'sprint' && warden.rigCues && warden.rigCues.reloading()) return 'reload';
  if (band === 'still' && warden.rigCues && warden.rigCues.defusing && warden.rigCues.defusing()) return 'defuse';
  if (warden.ads) return 'aim';
  if (band === 'sprint') return 'sprint';
  return band === 'walk' ? 'walk' : 'idle';
}

const SCALE = new THREE.Vector3();
const EULER = new THREE.Euler();

/**
 * Attach `figure` to the Warden. Returns the handle `detach` undoes it with.
 * @param {object} warden the Warden (its `mesh` carries `userData.materials`)
 * @param {ReturnType<typeof createRigFigure>} figure
 * @param {THREE.Object3D} [rifleModel] the rifle file's scene, cloned: the rig's rifle is then that (wardenrifle.js) and not the procedural one
 */
export function attachWardenRig(warden, figure, rifleModel = null) {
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
  const rifle = rifleModel
    ? buildModelRifle(rifleModel, { length: R.rifle.length, grip: R.rifle.grip, outlineWidth: R.rifle.outlineWidth, gradientMap: figure.materials.body.gradientMap })
    : buildRifle(rifleMaterials.body, rifleMaterials.outline);
  // Where it sits on the bone: the file's rifle has its own pose, the procedural one the first guess.
  const seat = rifleModel ? R.rifle : { offset: R.rifleOffset, rotation: R.rifleRotation };
  const muzzle = rifle.userData.muzzle;
  bone.add(rifle);
  figure.root.name = 'warden-rig';
  mesh.add(figure.root);

  const apply = (name) => {
    const real = name === 'real';
    for (const { child, visible } of children) child.visible = real ? false : visible;
    figure.root.visible = real;
    // Off the mesh in classic, not merely hidden: a check that walks the procedural
    // figure's meshes (the silhouette census, R2a's and R1a's restore clauses) must
    // find exactly what it found before the real look ever ran.
    if (real && figure.root.parent !== mesh) mesh.add(figure.root);
    else if (!real && figure.root.parent === mesh) mesh.remove(figure.root);
    mesh.userData.materials = real ? figure.materials : procedural.materials;
    if (real) {
      rifle.position.set(seat.offset.x, seat.offset.y, seat.offset.z);
      rifle.quaternion.setFromEuler(EULER.set(seat.rotation.x, seat.rotation.y, seat.rotation.z));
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
    /** A hit or a stun lands on him: the flinch clip, once, over whatever plays. */
    flinch() {
      if (lookIsReal()) figure.flinch('hit');
    },
    tick(wallDt, who) {
      if (!lookIsReal()) return;
      figure.play(wardenClipState(who));
      // Her feet follow the ground: the clip playing runs at her speed over its own.
      figure.action(figure.activeClip()).timeScale = locomotionScale(figure.activeClip(), who.speed);
      figure.update(wallDt);
    },
    detach() {
      unsubscribe();
      apply('classic');
      bone.remove(rifle);
      for (const material of Object.values(rifleMaterials)) material.dispose();
      // The file's rifle shares the cached model's geometry: only its materials are ours to free.
      if (rifle.userData.dispose) rifle.userData.dispose();
      else for (const child of rifle.children) if (child.geometry) { child.geometry.dispose(); for (const hull of child.children) if (hull.geometry) hull.geometry.dispose(); }
      if (warden._rig === handle) warden._rig = null;
      figure.dispose();
    },
  };
  warden._rig = handle;
  return handle;
}

/**
 * Boot's call: build and attach the figure when the config names a model.
 * Never attaches twice: the rig it made is kept (`mine`) and put back on
 * `warden._rig` if a check's synthetic one has been and gone, since `tick`
 * and the flash read the Warden's handle. The load in flight is
 * `warden._rigPending`, for a check to await.
 */
export async function watchWardenRig(warden, gradientMap) {
  if (!R.model) return;
  let pending = null;
  let mine = null;
  const attach = () => {
    if (mine) { warden._rig ??= mine; return pending; }
    if (pending) return pending;
    // The body, its clips (a file of their own, bound by bone name) and the rifle: three files, one attach.
    pending = Promise.all([
      cloneModel(R.model),
      R.clips ? loadModel(R.clips) : null,
      R.rifle && R.rifle.model ? cloneModel(R.rifle.model) : null,
    ]).then(([gltf, clips, rifle]) => {
      const figure = createRigFigure({
        scene: gltf.scene, animations: (clips || gltf).animations, height: R.height,
        clipMap: R.clipMap, fadeSeconds: R.fadeSeconds, flinchFade: R.flinchFade, gradientMap,
        palette: { tint: CONFIG.palette.wardenOrange, outlineWidth: R.outlineWidth },
        ragdollBones: R.ragdollBones, clothing: R.clothing,
      });
      wearHeadgear(figure, buildHelmet, R.headgear);
      mine = attachWardenRig(warden, figure, rifle && rifle.scene);
    }).finally(() => { pending = null; warden._rigPending = null; });
    warden._rigPending = pending;
    return pending;
  };
  onLook((name) => { if (name === 'real') attach(); });
  if (lookIsReal()) await attach();
}
