/**
 * BLACKLINE - entities/rigreach.js
 *
 * Climb IK for the real look's Shade (R12, D139, P27): her hands on the lip
 * through the grab, the hang and the pull-up. The free clip pack has no
 * climbing, so `grab`, `hang` and `pullup` all play a stand-in
 * (`realShade.clipMap`) and the hands are nowhere near the edge the capsule is
 * hanging from. The classic figure hangs at full stretch with its gloves on
 * the lip (`agentvisual.js` `HANG_ARM_ANGLE`); this is the rigged body's
 * counterpart.
 *
 * **What it does.** Analytic two-bone IK (the law of cosines) on each arm,
 * `upperarm_X` -> `lowerarm_X` -> `hand_X`. It runs AFTER the mixer has written
 * the clip's pose and writes only those three bones' local quaternions, then
 * blends from the clip's pose to the solved one by a weight that eases in on
 * the grab and out as the pull-up ends. At weight 0 it writes nothing, so every
 * other state is the clip's pose to the bit.
 *
 * **In the world, not in a bone's axes.** Each bone is turned by the shortest
 * rotation from where its child is to where it should be, so the solve needs
 * no knowledge of which way the file's bones point; and it targets the world
 * lip, so however far the drawn body lags the capsule the palm is still on it.
 * Bone lengths are measured once, from the pose the file loads in (the bind
 * pose), in the rig root's frame, which has the model's own scale and the fit
 * inside it, and are brought back to the world by the root's scale. The
 * elbows bend away from the wall and outward (a pole hint, projected off the
 * shoulder-to-target line); a target out of reach is clamped to just under full
 * stretch, so the arm points straight at it. The hand is turned so its
 * fingers lie over the lip, and the wrist target is set back along them so the
 * PALM, not the wrist, is what sits on it.
 *
 * **Sides.** A hand takes the edge side its SHOULDER is on, read off the bones
 * as the figure stands and never off a name: the mannequin faces +Z and its
 * `_l` bones sit on +X, which is its left (R12 read that off the file), but
 * the code asks the skeleton.
 *
 * **Reach.** The mannequin's arms are short of the lip at the capsule's `hangDrop`
 * (R12's first run read 0.19-0.25m of palm miss, the arms straight). The body's
 * numbers are not the answer, so the drawn rig is stretched: it rises by the
 * shortfall, at most `reach.lift`, by the IK weight - presentation only, as the
 * rest of this module is.
 *
 * **The mixer skips an unchanged bone.** `PropertyMixer.apply` writes a bone only when
 * the clip's value for it has changed, so on a held clip (the climb's last pose) a
 * solved pose would stay on the bone and the next solve would start from it. The
 * module keeps what it wrote and the clip's pose it replaced, and gives the clip's
 * pose back before every solve and when the weight is spent.
 *
 * **Out of scope.** The feet on the treads (O4's second half). And the body is
 * not moved to meet the lip: the capsule, `hangDrop` and the traversal are
 * untouched, and a lip the arms cannot reach is a residual `tests/realreach.js`
 * reports - a feel call for a person, not this module's to fix by moving the body.
 *
 * The caller (`shaderig.js`) says what the hands hold: `tick` each frame with
 * the ledge (or null), `apply` once the mesh has been placed, because the
 * world the arms solve in is the mesh's world.
 *
 * Layering (Section 3.1): three and config only.
 */

import * as THREE from 'three';
import { CONFIG } from '../config.js';

const SIDES = ['l', 'r'];
const _q = new THREE.Quaternion();
const _p = new THREE.Quaternion();

/** Where a bone's origin is in the world. */
const at = (bone) => bone.getWorldPosition(new THREE.Vector3());

/**
 * Turn `bone` by the shortest rotation that takes the world direction `from`
 * to `to`, and write it as the bone's local quaternion. Descendants follow.
 */
function swing(bone, from, to) {
  bone.getWorldQuaternion(_q).premultiply(_p.setFromUnitVectors(from, to));
  bone.parent.getWorldQuaternion(_p).invert();
  bone.quaternion.copy(_p.multiply(_q));
  bone.updateMatrixWorld(true);
}

/** What a figure with no complete arms gets: the same hands, never holding. */
const inert = { weight: () => 0, tick() {}, apply() {} };

/**
 * @param {{root: THREE.Object3D, bone: (name: string) => (THREE.Bone|null)}} figure a `rigfigure.js` figure
 * @param {object} [cfg] `CONFIG.look.realShade.reach`
 */
export function createReach(figure, cfg = CONFIG.look.realShade.reach) {
  const arms = {};
  figure.root.updateWorldMatrix(true, true);
  const toRoot = new THREE.Matrix4().copy(figure.root.matrixWorld).invert();
  const inRoot = (bone) => at(bone).applyMatrix4(toRoot);
  for (const side of SIDES) {
    const upper = figure.bone(`upperarm_${side}`);
    const lower = figure.bone(`lowerarm_${side}`);
    const hand = figure.bone(`hand_${side}`);
    const knuckle = figure.bone(`middle_01_${side}`);
    // A figure with no arms to speak of (the synthetic one the rig checks build) has
    // nothing to reach with: the reach is inert, weight 0 and writing nothing.
    if (!upper || !lower || !hand || !knuckle) return inert;
    arms[side] = {
      upper, lower, hand,
      // The way the fingers point, in the hand bone's own frame.
      fingers: hand.worldToLocal(at(knuckle)).normalize(),
      upperLength: inRoot(upper).distanceTo(inRoot(lower)),
      lowerLength: inRoot(lower).distanceTo(inRoot(hand)),
      handLength: inRoot(hand).distanceTo(inRoot(knuckle)),
    };
  }

  let weight = 0;
  let ledge = null;
  // The mixer writes a bone only when the clip's value for it has changed (PropertyMixer.apply
  // skips an unchanged one), so on a held clip the solved pose would stay on the bone and the
  // next solve and the blend would start from it. What was written, and the clip's pose it
  // replaced, are kept: a bone still holding what was written gets its clip's pose back first.
  const written = new Map();
  const bones = SIDES.flatMap((side) => ['upper', 'lower', 'hand'].map((key) => arms[side][key]));
  const restore = () => {
    for (const bone of bones) {
      const was = written.get(bone);
      if (was && bone.quaternion.equals(was.solved)) bone.quaternion.copy(was.clip);
    }
    written.clear();
  };

  /** The fingers lie over the lip, so the wrist sits back along them from the palm. */
  function aim(arm, palm, scale, dir) {
    const fingers = new THREE.Vector3(dir.x * cfg.finger.over, cfg.finger.up, dir.z * cfg.finger.over).normalize();
    return { fingers, wrist: palm.clone().addScaledVector(fingers, -cfg.palm * arm.handLength * scale) };
  }

  /** How far past full stretch the wrist target is from the shoulder, metres (negative: within reach). */
  function overreach(arm, wrist, scale) {
    return at(arm.upper).distanceTo(wrist) - (arm.upperLength + arm.lowerLength) * scale * cfg.stretch;
  }

  /**
   * How far the drawn body has to stretch up for this arm to reach its wrist target: the
   * height the shoulder must gain, when the arm at full stretch (a cone about the shoulder)
   * is to meet the wrist. Past the cone's width no lift helps, so it asks for the most.
   */
  function stretchFor(arm, wrist, scale) {
    const R = (arm.upperLength + arm.lowerLength) * scale * cfg.stretch;
    const shoulder = at(arm.upper);
    const across = Math.hypot(wrist.x - shoulder.x, wrist.z - shoulder.z);
    return across >= R ? cfg.lift : (wrist.y - shoulder.y) - Math.sqrt(R * R - across * across);
  }

  /** One arm onto its palm point: the solved quaternions are left on the bones, at full weight. */
  function solve(arm, palm, sign, scale, dir, edge) {
    const { upper, lower, hand } = arm;
    const L1 = arm.upperLength * scale;
    const L2 = arm.lowerLength * scale;
    const { fingers, wrist } = aim(arm, palm, scale, dir);
    const shoulder = at(upper);
    const gap = wrist.distanceTo(shoulder) || 1e-6;
    const along = wrist.clone().sub(shoulder).divideScalar(gap);
    const d = Math.max(Math.min(gap, (L1 + L2) * cfg.stretch), Math.abs(L1 - L2) + 1e-3);
    // The elbow: on the shoulder-to-wrist line by the cosine rule, then off it toward the pole.
    const cosA = Math.max(-1, Math.min(1, (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d)));
    const pole = new THREE.Vector3(0, -cfg.pole.down, 0).addScaledVector(dir, -cfg.pole.back).addScaledVector(edge, sign * cfg.pole.out);
    pole.addScaledVector(along, -pole.dot(along));
    if (pole.lengthSq() < 1e-8) pole.set(0, 1, 0).addScaledVector(along, -along.y);
    pole.normalize();
    const elbow = shoulder.clone().addScaledVector(along, L1 * cosA).addScaledVector(pole, L1 * Math.sqrt(1 - cosA * cosA));
    // Short of reach the wrist lands on its target; past it, on the line toward it.
    const reached = gap <= (L1 + L2) * cfg.stretch ? wrist : shoulder.clone().addScaledVector(along, d);

    swing(upper, at(lower).sub(shoulder).normalize(), elbow.clone().sub(shoulder).normalize());
    const bent = at(lower);
    swing(lower, at(hand).sub(bent).normalize(), reached.sub(bent).normalize());
    // Palm to the lip: the fingers turn to lie along `fingers`.
    const now = arm.fingers.clone().applyQuaternion(hand.getWorldQuaternion(new THREE.Quaternion()));
    swing(hand, now, fingers);
  }

  return {
    /** The IK's eased weight: 0 is the clip's pose, 1 the solved one (the hands' let-go below is on top of it). */
    weight: () => weight,
    /** Bones still carrying a write of this module's; 0 once the clip's pose is back. */
    held: () => written.size,
    /** Each frame. `grip` is the ledge the hands are on, or null. */
    tick(wallDt, grip) {
      ledge = grip;
      const step = wallDt / cfg.ease;
      weight = weight < (ledge ? 1 : 0) ? Math.min(1, weight + step) : Math.max(ledge ? 1 : 0, weight - step);
    },
    /** After the mesh is placed: solve both arms onto the lip and blend toward the clip's pose by what is left of the weight. */
    apply() {
      restore();
      figure.root.position.y = 0;
      if (weight <= 0 || !ledge) return;
      figure.root.updateWorldMatrix(true, true);
      const scale = new THREE.Vector3().setFromMatrixScale(figure.root.matrixWorld).y;
      const dir = new THREE.Vector3(ledge.dirX, 0, ledge.dirZ);
      const edge = new THREE.Vector3(-ledge.dirZ, 0, ledge.dirX);
      const lip = new THREE.Vector3(ledge.hitX, ledge.topY, ledge.hitZ).addScaledVector(dir, cfg.inset);
      // The shoulder on the +edge side takes the +edge target.
      const leftSign = at(arms.l.upper).sub(at(arms.r.upper)).dot(edge) >= 0 ? 1 : -1;
      const palms = {};
      for (const side of SIDES) palms[side] = lip.clone().addScaledVector(edge, (side === 'l' ? leftSign : -leftSign) * cfg.spread);
      // A hanging body is stretched: where the arms fall short of the lip at full reach the
      // drawn rig rises to meet it, by the shortfall (at most `lift`) and by the weight, as the
      // hands take hold. The capsule and `hangDrop` are untouched; this is only where the
      // skeleton is drawn.
      const need = Math.max(...SIDES.map((side) => stretchFor(arms[side], aim(arms[side], palms[side], scale, dir).wrist, scale)));
      const lift = Math.max(0, Math.min(cfg.lift, need)) * weight;
      figure.root.position.y = lift / (new THREE.Vector3().setFromMatrixScale(figure.root.parent.matrixWorld).y || 1);
      figure.root.updateWorldMatrix(true, true);
      // The hands hold while the arms can reach: a pull-up carries the shoulders up past the
      // lip, further than any arm, and the hands let go over `letGo` metres of overreach (the
      // body clears the edge on its own) rather than drag the arms down the clip.
      const over = Math.max(...SIDES.map((side) => overreach(arms[side], aim(arms[side], palms[side], scale, dir).wrist, scale)));
      const hold = weight * Math.max(0, Math.min(1, 1 - over / cfg.letGo));
      const clip = bones.map((bone) => [bone, bone.quaternion.clone()]);
      for (const side of SIDES) solve(arms[side], palms[side], side === 'l' ? leftSign : -leftSign, scale, dir, edge);
      if (hold < 1) {
        for (const [bone, was] of clip) bone.quaternion.slerp(was, 1 - hold);
        for (const side of SIDES) arms[side].upper.updateMatrixWorld(true);
      }
      for (const [bone, was] of clip) written.set(bone, { clip: was, solved: bone.quaternion.clone() });
    },
  };
}
