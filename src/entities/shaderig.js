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
 * R1b: the figure paces its locomotion clip to the ground speed, turns to face
 * where she moves (the capsule's yaw untouched), and `fit` undoes the mesh's
 * crouch squash on its own root, so the crouch clip is the whole lowering.
 * While the file loads `shade._rigPending` is the promise a check awaits.
 *
 * R1d: the plant is a kneel (`shade.rigCues.planting`, wired by rigcues.js; the Shade plants,
 * the Warden defuses), a hit is a flinch, and at rest the body keeps its world facing when
 * the camera turns and then eases round to follow it. The mesh's yaw is the camera's, so
 * without this every mouse flick spins the body instantly.
 *
 * R1c: the hood goes on the figure's `Head` bone as the file attaches
 * (`wearHeadgear`), under the rig's root, so it comes and goes with the rig.
 *
 * R12: through the grab, the hang and the pull-up her hands go on the lip (`rigreach.js`).
 * The arms are solved after the mixer's pose is written, but in `fit`, once the mesh is
 * placed: `tick` runs before `updateVisual` moves the mesh, and a solve against last
 * frame's body would be a frame behind a body that is climbing.
 *
 * Layering (Section 3.1): config, look, assets, rigfigure, rigreach.
 */

import { CONFIG } from '../config.js';
import { look, lookIsReal, onLook } from '../look.js';
import { REAL_LOOK_ASSETS, cloneModel, loadModel } from '../assets.js';
import { createRigFigure } from './rigfigure.js';
import { createReach } from './rigreach.js';
import { wearHeadgear } from './headgear.js';
import { buildHood } from './agentmesh.js';
import { SHADE_STATE } from './agentstate.js';

const R = CONFIG.look.realShade;
const TAU = Math.PI * 2;
/** An angle taken the short way round, into [-pi, pi). */
const wrap = (angle) => angle - TAU * Math.round(angle / TAU);

// The real look preloads its model with the rest of its files (assetsReady).
if (R.model && !REAL_LOOK_ASSETS.includes(R.model)) REAL_LOOK_ASSETS.push(R.model);

/** The clip-map key for what the Shade is doing: the states the player sees. */
export function shadeClipState(shade, landing) {
  if (shade.ragdolled) return 'death';
  switch (shade.state) {
    case SHADE_STATE.AIR: return shade.velocity.y > 0 ? 'jump' : 'fall';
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
  // On her knees at the charge: while the plant's hold runs and she is not travelling.
  if (!moving && shade.rigCues && shade.rigCues.planting()) return 'interact';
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
  // The rig's yaw on the mesh's facing: 0 at rest, the travel heading's
  // difference from the camera's while it runs (R1b).
  let turn = 0;
  // The yaw the mesh had last frame, so a change is the camera's, and whether a small
  // flick at rest is being held (R1d).
  let lastYaw = shade.yaw;
  let lastX = shade.position.x;
  let lastZ = shade.position.z;
  let holding = false;
  // The hands' ledge. A pull-up clears `_hangLedge` the moment it commits, so the one
  // the hang held is kept until the climb is over.
  const reach = createReach(figure);
  let gripped = null;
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
    mesh.userData.rim = real ? figure.rim : procedural.rim;
  };
  apply(look());
  const unsubscribe = onLook(apply);

  const handle = {
    figure,
    reach,
    tick(wallDt, who) {
      if (!lookIsReal()) { lastYaw = who.yaw; lastX = who.position.x; lastZ = who.position.z; return; }
      const air = who.state === SHADE_STATE.AIR;
      if (wasAir && !air) landing = R.landSeconds;
      wasAir = air;
      if (air || who.state !== SHADE_STATE.GROUND) landing = 0;
      else landing = Math.max(0, landing - wallDt);
      figure.play(shadeClipState(who, landing));
      figure.setGroundSpeed(who.speed);

      // Face where she goes. A timed move faces its wall, so only the free
      // states follow the velocity; the shortest way round, rate-limited and
      // eased, and never written to the capsule's yaw.
      const free = !who.ragdolled && (who.state === SHADE_STATE.GROUND || air || who.state === SHADE_STATE.SLIDE);
      const want = free && who.speed > R.turn.minSpeed ? wrap(Math.atan2(-who.velocity.x, -who.velocity.z) - who.yaw) : 0;
      // At rest the mesh's yaw is the camera's, and the rig is a child of it: hold the
      // world facing by turning against the camera's change, then ease on as below. A
      // flick that leaves the body within `restDead` is held where it stands.
      // A respawn is not the camera turning: a body put somewhere else keeps what it did.
      const teleported = Math.hypot(who.position.x - lastX, who.position.z - lastZ) > R.turn.teleport;
      const dy = wrap(who.yaw - lastYaw);
      lastYaw = who.yaw;
      lastX = who.position.x;
      lastZ = who.position.z;
      const resting = free && who.speed <= R.turn.minSpeed;
      if (resting && dy !== 0 && !teleported) {
        turn = wrap(turn - dy);
        holding = Math.abs(turn) <= R.turn.restDead;
      }
      if (!resting || Math.abs(turn) > R.turn.restDead) holding = false;
      const gap = holding ? 0 : wrap(want - turn);
      const rate = Math.max(-R.turn.rate, Math.min(R.turn.rate, gap * R.turn.rate)) * wallDt;
      turn = wrap(turn + (Math.abs(rate) > Math.abs(gap) ? gap : rate));
      figure.root.rotation.y = R.turn.facing + turn;
      figure.update(wallDt);
      const climbing = who.state === SHADE_STATE.GRAB || who.state === SHADE_STATE.HANG || who.state === SHADE_STATE.PULLUP;
      gripped = climbing ? (who._hangLedge ?? gripped) : null;
      reach.tick(wallDt, gripped, who.state === SHADE_STATE.PULLUP);
    },
    /** A hit lands on her: the flinch clip, once, over whatever plays. */
    flinch() {
      if (lookIsReal()) figure.flinch('hit');
    },
    /**
     * Called by updateVisual once the mesh's squash is written: the rig is
     * drawn at scale 1 and its crouch clip does the lowering, so the squash
     * is undone on the rig's root (presentation, real look only).
     */
    fit(who) {
      if (!lookIsReal()) return;
      figure.root.scale.y = 1 / (who.mesh.scale.y || 1);
      reach.apply();
    },
    detach() {
      unsubscribe();
      apply('classic');
      handle.detached = true;
      figure.root.scale.y = 1;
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
  let mine = null;
  const attach = () => {
    // A check's synthetic rig overwrites `shade._rig` and nulls it on detach, with the boot
    // rig still subscribed and hiding the procedural children: a second attach then
    // records them hidden and its classic "restore" hides them for good. Put ours back.
    if (mine && !mine.detached) { shade._rig ??= mine; return pending; }
    if (shade._rig || pending) return pending;
    // The body and its clips are two files: the clips are bound by bone name.
    pending = Promise.all([cloneModel(R.model), R.clips ? loadModel(R.clips) : null]).then(([body, clips]) => {
      const figure = createRigFigure({
        scene: body.scene, animations: (clips ?? body).animations, height: R.height,
        clipMap: R.clipMap, fadeSeconds: R.fadeSeconds, flinchFade: R.flinchFade, gradientMap, locomotion: R.locomotion,
        clothing: R.clothing,
      });
      wearHeadgear(figure, buildHood, R.headgear);
      mine = attachShadeRig(shade, figure);
    }).finally(() => { pending = null; shade._rigPending = null; });
    shade._rigPending = pending;
    return pending;
  };
  onLook((name) => { if (name === 'real') attach()?.catch((error) => console.error('shaderig: the real figure did not attach', error)); });
  if (lookIsReal()) await attach();
}
