/**
 * BLACKLINE - entities/shaderig.js
 *
 * The Shade's side of the rigged figure (R1a, D139, P27): `attachShadeRig`
 * puts a `rigfigure.js` figure under `shade.mesh` and makes the look decide
 * which body is drawn. In `real` the procedural children are hidden, the rig
 * shown, and `userData.materials` and `.rim` point at the figure's - so
 * `detection._applyFeedback` (Section 4.2) writes the rigged body's colour,
 * outline and rim and knows nothing of the swap. On `classic` every handle
 * goes back to the procedural one it was, exactly, because the look is
 * switched at runtime by checks and by the page (look.js: nothing reads the
 * look once at build time).
 *
 * Each frame, while real and attached, `tick` (called from `updateVisual`,
 * on the wall clock, never from the fixed step) names the Shade's state as a
 * clip-map key, plays it and steps the mixer. It reads the state and writes
 * nothing of the simulation's.
 *
 * `watchShadeRig` is boot's one call: with `CONFIG.look.realShade.model`
 * null it does nothing, so today the real look still draws the procedural
 * Shade; with a manifest path it attaches at boot in the real look and on the
 * first switch to real otherwise, loading the file then.
 *
 * Layering (Section 3.1): config, look, assets, rigfigure.
 */

import { CONFIG } from '../config.js';
import { look, lookIsReal, onLook } from '../look.js';
import { REAL_LOOK_ASSETS, cloneModel } from '../assets.js';
import { createRigFigure } from './rigfigure.js';
import { SHADE_STATE } from './agentstate.js';

const R = CONFIG.look.realShade;

// The real look preloads its model with the rest of its files (assetsReady).
if (R.model && !REAL_LOOK_ASSETS.includes(R.model)) REAL_LOOK_ASSETS.push(R.model);

/** The clip-map key for what the Shade is doing: the states the player sees. */
export function shadeClipState(shade, landing) {
  if (shade.ragdolled) return 'death';
  switch (shade.state) {
    case SHADE_STATE.AIR: return 'fall';
    case SHADE_STATE.SLIDE: return 'slide';
    case SHADE_STATE.VAULT: return 'vault';
    case SHADE_STATE.MANTLE: return 'mantle';
    case SHADE_STATE.GRAB: return 'grab';
    case SHADE_STATE.HANG: return 'hang';
    case SHADE_STATE.PULLUP: return 'pullup';
    default: break;
  }
  if (landing > 0) return 'land';
  const moving = shade.speed > 0.2;
  if (shade.crouching) return moving ? 'crouchWalk' : 'crouch';
  const band = shade.movementBand;
  if (band === 'sprint') return 'sprint';
  return band === 'walk' ? 'walk' : 'idle';
}

/**
 * Attach `figure` to the Shade. Returns the handle `detach` undoes it with.
 * @param {object} shade the Shade (its `mesh` is a Group with `userData.materials`)
 * @param {ReturnType<typeof createRigFigure>} figure
 */
export function attachShadeRig(shade, figure) {
  const mesh = shade.mesh;
  const procedural = { materials: mesh.userData.materials, rim: mesh.userData.rim };
  const children = mesh.children.filter((child) => child !== figure.root).map((child) => ({ child, visible: child.visible }));
  mesh.add(figure.root);

  let landing = 0;
  let wasAir = false;
  const apply = (name) => {
    const real = name === 'real';
    for (const { child, visible } of children) child.visible = real ? false : visible;
    figure.root.visible = real;
    mesh.userData.materials = real ? figure.materials : procedural.materials;
    mesh.userData.rim = real ? figure.rim : procedural.rim;
  };
  apply(look());
  const unsubscribe = onLook(apply);

  const handle = {
    figure,
    tick(wallDt, who) {
      if (!lookIsReal()) return;
      const air = who.state === SHADE_STATE.AIR;
      if (wasAir && !air) landing = R.landSeconds;
      wasAir = air;
      if (air || who.state !== SHADE_STATE.GROUND) landing = 0;
      else landing = Math.max(0, landing - wallDt);
      figure.play(shadeClipState(who, landing));
      figure.update(wallDt);
    },
    detach() {
      unsubscribe();
      apply('classic');
      if (shade._rig === handle) shade._rig = null;
      figure.dispose();
    },
  };
  shade._rig = handle;
  return handle;
}

/**
 * Boot's call: build and attach the figure when the config names a model.
 * Resolves once the first attach is done (at boot in the real look); in
 * `classic` it resolves at once and the file is loaded when the look first
 * becomes real. Never attaches twice.
 */
export async function watchShadeRig(shade, gradientMap) {
  if (!R.model) return;
  let pending = null;
  const attach = () => {
    if (shade._rig || pending) return pending;
    pending = cloneModel(R.model).then((gltf) => {
      const figure = createRigFigure({
        scene: gltf.scene, animations: gltf.animations, height: R.height,
        clipMap: R.clipMap, fadeSeconds: R.fadeSeconds, gradientMap,
      });
      attachShadeRig(shade, figure);
    }).finally(() => { pending = null; });
    return pending;
  };
  onLook((name) => { if (name === 'real') attach(); });
  if (lookIsReal()) await attach();
}
