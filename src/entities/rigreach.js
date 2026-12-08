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
 * **The hold-off.** The clip's body is not the body the capsule hangs as: the 1m
 * climb stand-in, held on its first frame, leaned the head 0.13m into the face,
 * and on the pull-up the chase lags the capsule over the top, so the drawn body
 * went into the solid it climbs (Josh, on R12's first frames: "the body is inside
 * the crate. The head and half the body"). Now `grab` and `hang` play a straight
 * body (`Idle_Loop`), and each body bone's flesh is measured off the skinned mesh
 * at creation as a capsule in the bone's frame (`measureBody`, the hood too).
 * Before the arms are solved, a hanging rig is seated against the face by its
 * trunk (pelvis, spine, neck, head: their front `hold.margin` off it, brought in
 * or held back, so the shoulders are under the hands), and a leg that would then
 * reach the face swings back from the hip (`swingLegs`; the idle stands with a
 * foot forward). On the pull-up the rig comes out of the solid the shorter way,
 * back from the face or up over the top. All by the weight; the face is the
 * solid's box side nearest the hit (`faceOf`), not the facing.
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
const inert = { weight: () => 0, held: () => 0, holdOff: () => ({ back: 0, up: 0 }), tick() {}, apply() {} };

/**
 * The face a lip is on, from the solid's own box: the vertical side nearest the point the
 * probe met, and the way into the solid through it. The facing is not used for this, since a
 * body that came at the wall on a slant faces across it. Without a box (none is known to
 * lack one) the facing stands in.
 */
export function faceOf(ledge, dir) {
  const face = new THREE.Vector3(ledge.hitX, 0, ledge.hitZ);
  const box = ledge.box;
  if (!box?.min || !box?.max) return { into: dir.clone(), face };
  const sides = [
    { gap: Math.abs(ledge.hitX - box.min.x), into: new THREE.Vector3(1, 0, 0) },
    { gap: Math.abs(ledge.hitX - box.max.x), into: new THREE.Vector3(-1, 0, 0) },
    { gap: Math.abs(ledge.hitZ - box.min.z), into: new THREE.Vector3(0, 0, 1) },
    { gap: Math.abs(ledge.hitZ - box.max.z), into: new THREE.Vector3(0, 0, -1) },
  ];
  sides.sort((p, q) => p.gap - q.gap);
  return { into: sides[0].into, face };
}

/**
 * The bones the hold-off keeps out of the solid, each with the next bone down its chain
 * (null: a ball about the bone's own flesh). The arms are not here: the IK puts them on the
 * lip, and `tests/realreach.js` (b) keeps the elbows out of the wall.
 */
const BODY = [
  ['pelvis', 'spine_01'], ['spine_01', 'spine_02'], ['spine_02', 'spine_03'], ['spine_03', 'neck_01'],
  ['neck_01', 'Head'], ['Head', null],
  ...SIDES.flatMap((s) => [[`thigh_${s}`, `calf_${s}`], [`calf_${s}`, `foot_${s}`], [`foot_${s}`, `ball_${s}`], [`ball_${s}`, null]]),
];

/**
 * Each BODY bone as a capsule in its own frame - a segment and a radius that hold every
 * vertex the bone carries most of (its largest skin weight), read off the skinned mesh as the
 * file loads - so the flesh is measured from the model and never guessed. A ball bone's
 * segment is a point at its vertices' middle. The headgear (R1c) is a ball on its bone, from
 * its own bounding sphere. Everything is in the bone's own frame and units, so it is carried
 * into the world by the bone however the figure is posed and scaled.
 */
export function measureBody(figure) {
  figure.root.updateMatrixWorld(true);
  const meshes = [];
  figure.root.traverse((o) => { if (o.isSkinnedMesh && !o.userData.isOutline) meshes.push(o); });
  const wanted = new Map();
  for (const [name, next] of BODY) {
    const bone = figure.bone(name);
    if (bone) wanted.set(bone, { bone, next: next ? figure.bone(next) : null, points: [] });
  }
  const v = new THREE.Vector3();
  for (const mesh of meshes) {
    const pos = mesh.geometry.attributes.position;
    const index = mesh.geometry.attributes.skinIndex;
    const weight = mesh.geometry.attributes.skinWeight;
    if (!pos || !index || !weight) continue;
    const bones = mesh.skeleton.bones;
    for (let i = 0; i < pos.count; i++) {
      let best = 0;
      for (let k = 1; k < 4; k++) if (weight.getComponent(i, k) > weight.getComponent(i, best)) best = k;
      const entry = wanted.get(bones[index.getComponent(i, best)]);
      if (!entry) continue;
      v.fromBufferAttribute(pos, i);
      mesh.applyBoneTransform(i, v);
      entry.points.push(v.applyMatrix4(mesh.matrixWorld).clone());
    }
  }
  const capsules = [];
  for (const { bone, next, points } of wanted.values()) {
    if (!points.length) continue;
    const toBone = new THREE.Matrix4().copy(bone.matrixWorld).invert();
    const local = points.map((p) => p.clone().applyMatrix4(toBone));
    const a = new THREE.Vector3();
    const b = next ? next.getWorldPosition(new THREE.Vector3()).applyMatrix4(toBone) : null;
    if (!b) a.copy(local.reduce((sum, p) => sum.add(p), new THREE.Vector3()).divideScalar(local.length));
    const end = b ?? a;
    const line = new THREE.Line3(a, end);
    const on = new THREE.Vector3();
    const radius = Math.max(...local.map((p) => (a.equals(end) ? p.distanceTo(a) : line.closestPointToPoint(p, true, on).distanceTo(p))));
    capsules.push({ bone, a, b: end, radius });
  }
  for (const gear of figure.gear ?? []) {
    const bone = gear.parent;
    if (!bone?.isBone || !gear.geometry) continue;
    gear.geometry.computeBoundingSphere();
    const sphere = gear.geometry.boundingSphere.clone().applyMatrix4(gear.matrix);
    capsules.push({ bone, a: sphere.center.clone(), b: sphere.center.clone(), radius: sphere.radius });
  }
  return capsules;
}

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

  const body = measureBody(figure);
  let weight = 0;
  let ledge = null;
  // What the hold-off did on the last solved frame (read by `tests/realreach.js`).
  let held = { back: 0, up: 0 };
  // Whether the climb is in its pull-up (the body is going over the top) or still hanging.
  let pulling = false;
  // The turn the hang added to the rig's yaw (squaring the shoulders to the wall), and the yaw
  // it left: shaderig writes the facing afresh every tick, so a yaw still as left is ours to undo.
  let squared = 0;
  let squaredYaw = NaN;

  /**
   * How far the drawn body is inside the solid it climbs: each BODY capsule (both ends,
   * with its radius) against the face it hangs from and the solid's top. A ball is inside
   * where it is past the face's plane AND below the top; it comes out by going back from the
   * face or up over the top, and the body takes the shorter way for all of it at once.
   * Returns metres back (along -into) or up, one of them 0.
   */
  function clearance(into, face, topY, only = body) {
    let back = 0;
    let up = 0;
    // The front of the body below the top: how far past the face it reaches (negative: short of it).
    let front = -Infinity;
    const p = new THREE.Vector3();
    for (const { bone, a, b, radius } of only) {
      const r = radius * new THREE.Vector3().setFromMatrixScale(bone.matrixWorld).y;
      for (const end of a === b || a.equals(b) ? [a] : [a, b]) {
        p.copy(end).applyMatrix4(bone.matrixWorld);
        const past = p.clone().sub(face).setY(0).dot(into) + r + cfg.hold.margin;
        const below = topY - (p.y - r) + cfg.hold.margin;
        if (below > 0) front = Math.max(front, past);
        if (past > 0 && below > 0) { back = Math.max(back, past); up = Math.max(up, below); }
      }
    }
    return back <= up ? { back, up: 0, front, upAll: up } : { back: 0, up, front, upAll: up };
  }
  // The mixer writes a bone only when the clip's value for it has changed (PropertyMixer.apply
  // skips an unchanged one), so on a held clip the solved pose would stay on the bone and the
  // next solve and the blend would start from it. What was written, and the clip's pose it
  // replaced, are kept: a bone still holding what was written gets its clip's pose back first.
  const written = new Map();
  // The legs: a hanging body is seated by its trunk, and a leg that would then reach the face
  // swings back from the hip (the stand-in stands with a foot forward; a hanging one does not).
  const LEG = /^(thigh|calf|foot|ball)_/;
  const trunk = body.filter((c) => !LEG.test(c.bone.name));
  const legs = SIDES.map((side) => ({
    thigh: figure.bone(`thigh_${side}`),
    calf: figure.bone(`calf_${side}`),
    caps: body.filter((c) => LEG.test(c.bone.name) && c.bone.name.endsWith(`_${side}`)),
  })).filter((leg) => leg.thigh && leg.caps.length);
  const bones = [
    ...SIDES.flatMap((side) => ['upper', 'lower', 'hand'].map((key) => arms[side][key])),
    ...legs.map((leg) => leg.thigh),
    ...legs.map((leg) => leg.calf).filter(Boolean),
  ];

  /** Swing each leg back from the hip, a step at a time up to `hold.swing`, until it is clear of the face. */
  function swingLegs(into, face, topY) {
    const axis = new THREE.Vector3(0, -1, 0).cross(into.clone().negate()).normalize();
    const turn = new THREE.Quaternion();
    // The hip first, then the knee: a leg the pull-up clip has raised, knee forward, is still in
    // the face after the thigh has swung back, and its calf folds back from the knee the same way.
    for (const { thigh, calf, caps } of legs) {
      if (clearance(into, face, topY, caps).front <= 0) continue;
      for (const bone of [thigh, calf]) {
        if (!bone) continue;
        const from = bone.getWorldQuaternion(new THREE.Quaternion());
        const toLocal = bone.parent.getWorldQuaternion(new THREE.Quaternion()).invert();
        for (let step = 1; step <= cfg.hold.steps; step++) {
          turn.setFromAxisAngle(axis, (cfg.hold.swing * (pulling ? 2 : 1) * step) / cfg.hold.steps);
          bone.quaternion.copy(toLocal).multiply(turn.clone().multiply(from));
          bone.updateMatrixWorld(true);
          if (clearance(into, face, topY, caps).front <= 0) break;
        }
        if (clearance(into, face, topY, caps).front <= 0) break;
      }
    }
  }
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
    /** The hold-off on the last frame solved: metres the rig was moved back from the face, or up over the top. */
    holdOff: () => ({ ...held }),
    /** Each frame. `grip` is the ledge the hands are on, or null. */
    tick(wallDt, grip, pullingUp = false) {
      ledge = grip;
      pulling = pullingUp;
      const step = wallDt / cfg.ease;
      weight = weight < (ledge ? 1 : 0) ? Math.min(1, weight + step) : Math.max(ledge ? 1 : 0, weight - step);
    },
    /** After the mesh is placed: solve both arms onto the lip and blend toward the clip's pose by what is left of the weight. */
    apply() {
      restore();
      if (squared !== 0 && figure.root.rotation.y === squaredYaw) figure.root.rotation.y -= squared;
      squared = 0;
      figure.root.position.set(0, 0, 0);
      held = { back: 0, up: 0 };
      if (weight <= 0 || !ledge) return;
      figure.root.updateWorldMatrix(true, true);
      // The clip's pose of every bone this frame may write, before anything is written.
      const clip = bones.map((bone) => [bone, bone.quaternion.clone()]);
      const scale = new THREE.Vector3().setFromMatrixScale(figure.root.matrixWorld).y;
      const dir = new THREE.Vector3(ledge.dirX, 0, ledge.dirZ);
      const edge = new THREE.Vector3(-ledge.dirZ, 0, ledge.dirX);
      const lip = new THREE.Vector3(ledge.hitX, ledge.topY, ledge.hitZ).addScaledVector(dir, cfg.inset);
      // The parent's frame: a world move of the rig is turned and scaled into it.
      const parent = figure.root.parent;
      const toParent = (world) => world.clone().applyQuaternion(parent.getWorldQuaternion(new THREE.Quaternion()).invert())
        .divide(new THREE.Vector3().setFromMatrixScale(parent.matrixWorld));
      // The hold-off (the header's paragraph): the drawn rig is placed against or out of the
      // solid it climbs before the arms are solved. Like the lift, presentation only: the
      // capsule is where it was.
      // Hanging, the shoulders are squared to the wall first, about the middle of them: the idle's
      // chest is turned a little, so one arm's shoulder stands nearer the lip than the other's and
      // the lift that straightens the far arm leaves the near one bent (123 degrees on the plant's
      // lip, the far arm at 168). Turned square, both are the same distance from their palms.
      if (!pulling) {
        const across = at(arms.l.upper).sub(at(arms.r.upper)).setY(0);
        const want = edge.clone().multiplyScalar(Math.sign(across.dot(edge)) || 1);
        const turn = Math.atan2(want.x, want.z) - Math.atan2(across.x, across.z);
        const a = Math.max(-Math.PI / 3, Math.min(Math.PI / 3, Math.atan2(Math.sin(turn), Math.cos(turn)))) * weight;
        const mid = at(arms.l.upper).add(at(arms.r.upper)).multiplyScalar(0.5).setY(0);
        const root0 = figure.root.getWorldPosition(new THREE.Vector3()).setY(0);
        const moved = mid.clone().add(root0.clone().sub(mid).applyAxisAngle(new THREE.Vector3(0, 1, 0), a)).sub(root0);
        figure.root.rotation.y += a;
        squared = a;
        squaredYaw = figure.root.rotation.y;
        figure.root.position.add(toParent(moved));
        figure.root.updateWorldMatrix(true, true);
      }
      const { into, face } = faceOf(ledge, dir);
      // Pulling up, the trunk alone decides back or over (the legs are folded clear below, not
      // allowed to push the body, and with it the hands, off the lip).
      const out = clearance(into, face, ledge.topY, pulling ? trunk : body);
      // Hanging, the body is seated against the face by its trunk: the front of the pelvis,
      // chest and head `margin` off it, brought in or held back (a hanging body is under its
      // hands), and the legs swing back clear of it. Pulling up, it comes out the shorter way.
      const front = clearance(into, face, ledge.topY, trunk).front;
      const seat = !pulling && Number.isFinite(front) ? Math.max(-cfg.hold.most, Math.min(cfg.hold.most, front)) : Math.min(out.back, cfg.hold.most);
      held = { back: seat * weight, up: pulling ? Math.min(out.up, cfg.hold.most) * weight : 0 };
      if (held.back !== 0) figure.root.position.add(toParent(into.clone().multiplyScalar(-held.back)));
      figure.root.updateWorldMatrix(true, true);
      swingLegs(into, face, ledge.topY);
      figure.root.updateWorldMatrix(true, true);
      // The shoulder on the +edge side takes the +edge target.
      const leftSign = at(arms.l.upper).sub(at(arms.r.upper)).dot(edge) >= 0 ? 1 : -1;
      const palms = {};
      for (const side of SIDES) palms[side] = lip.clone().addScaledVector(edge, (side === 'l' ? leftSign : -leftSign) * cfg.spread);
      // Hanging, the body hangs under its hands: slid along the edge, parallel to the face and so
      // clear of the wall, until each shoulder is as far from its palm along the lip as the other.
      // The lift below is the larger need of the two arms, so a body hung off-centre of its hands
      // lifts to the far arm's reach and leaves the near arm short of straight (a 1.5% slack is
      // a 160 degree elbow); centred, one lift straightens both. Josh, 2026-12-07 (D146): "Arms
      // should be straighter in full hang".
      if (!pulling) {
        const off = SIDES.reduce((sum, side) => sum + palms[side].clone().sub(at(arms[side].upper)).dot(edge), 0) / SIDES.length;
        figure.root.position.add(toParent(edge.clone().multiplyScalar(off * weight)));
        figure.root.updateWorldMatrix(true, true);
      }
      // A hanging body is stretched: where the arms fall short of the lip at full reach the
      // drawn rig rises to meet it, by the shortfall (at most `lift`) and by the weight, as the
      // hands take hold. The capsule and `hangDrop` are untouched; this is only where the
      // skeleton is drawn.
      // Hanging, the rig is seated by the arm that needs least, so that one is at full stretch
      // and the other, a centimetre short of its palm, is clamped straight at it: the lift for
      // the arm that needs most would leave the near one bent. Pulling up, the farther arm rules.
      const pick = pulling ? Math.max : Math.min;
      const need = pick(...SIDES.map((side) => stretchFor(arms[side], aim(arms[side], palms[side], scale, dir).wrist, scale)));
      // The hold-off's way up over the top is a rise too: the rig takes the larger.
      const lift = Math.max(Math.max(0, Math.min(cfg.lift, need)) * weight, held.up);
      figure.root.position.y = lift / (new THREE.Vector3().setFromMatrixScale(parent.matrixWorld).y || 1);
      figure.root.updateWorldMatrix(true, true);
      // The hands hold while the arms can reach: a pull-up carries the shoulders up past the
      // lip, further than any arm, and the hands let go over `letGo` metres of overreach (the
      // body clears the edge on its own) rather than drag the arms down the clip.
      const over = Math.max(...SIDES.map((side) => overreach(arms[side], aim(arms[side], palms[side], scale, dir).wrist, scale)));
      const hold = weight * (pulling ? Math.max(0, Math.min(1, 1 - over / cfg.letGo)) : 1);
      // Over the top the trunk is clear of the face and the legs trail behind it, still below the
      // lip and so in the solid: the rig rises by what they need, whole, the moment the trunk is
      // over. The arms are solved after this, so the hands follow the body up rather than hold it
      // down; whether they can still reach is already `over` and `letGo` above.
      if (pulling && out.back === 0 && hold < weight) {
        const legUp = clearance(into, face, ledge.topY, body.filter((c) => LEG.test(c.bone.name))).upAll;
        figure.root.position.y += Math.min(legUp, cfg.hold.most) / (new THREE.Vector3().setFromMatrixScale(parent.matrixWorld).y || 1);
        figure.root.updateWorldMatrix(true, true);
      }
      for (const side of SIDES) solve(arms[side], palms[side], side === 'l' ? leftSign : -leftSign, scale, dir, edge);
      if (hold < 1) {
        // The hands let go: the arms go back toward the clip, the legs stay where they were folded
        // clear of the solid (theirs is the weight's, not the hands').
        const armBones = new Set(SIDES.flatMap((side) => ['upper', 'lower', 'hand'].map((key) => arms[side][key])));
        for (const [bone, was] of clip) bone.quaternion.slerp(was, 1 - (armBones.has(bone) ? hold : weight));
        for (const side of SIDES) arms[side].upper.updateMatrixWorld(true);
        for (const leg of legs) leg.thigh.updateMatrixWorld(true);
      }
      for (const [bone, was] of clip) written.set(bone, { clip: was, solved: bone.quaternion.clone() });
    },
  };
}
