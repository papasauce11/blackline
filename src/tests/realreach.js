/**
 * BLACKLINE - tests/realreach.js
 *
 * AUTO suite (R12, D139, P27): in the real look the Shade's hands are on the
 * lip. The free clip pack has no climbing (`grab` and `hang` play a standing
 * idle and `pullup` the 1m stand-in), so without `rigreach.js` her hands are
 * wherever those clips leave them, a metre from the edge her capsule hangs from. The check finds a
 * hangable ground-level lip (the same search `hang.js` and `climbpress.js`
 * make), tap-climbs it the way a player does - forward held, Space tapped for
 * the grab, Space pressed again for the pull-up - one fixed step at a time with
 * `updateVisual` after each (the call a rendered frame makes: it ticks the rig,
 * places the mesh and then solves the arms), and reads:
 *
 * (a) at the last frame of the grab, in the hang (`SETTLE` frames on) and at
 *     the last frame of the pull-up the arms can still reach (the shoulders
 *     rise past the lip, and the hands let go there; the frame is the last with
 *     `SLACK` of arm to spare, and the hands must hold to `HELD_INTO` of the
 *     pull-up), each palm -
 *     the hand bone moved `CONFIG.look.realShade.reach.palm` of the way to the
 *     middle knuckle - is within `PALM_WITHIN` of the lip point plus `inset`
 *     onto the top and `spread` along the edge, the left hand on the body's left
 *     as it faces the wall; and the mannequin's `_l` shoulder is on that side;
 * (b) neither elbow is inside the wall: one below the lip is no further along
 *     the wall's direction than the face's plane (`ELBOW_SLACK` of play);
 * (c) back on the ground after the climb the IK weight is 0, and the arm bones
 *     are the clip's pose: each is within `ARM_SAME` radians of the clip's own
 *     track evaluated at the action's time;
 * (d) the look the check found is the look it leaves, and the capsule ends the
 *     climb where classic leaves it (the IK is presentation: no body number moves);
 * (e) every frame of the grab, the hang and the pull-up, no vertex of the drawn
 *     body - the skinned figure as the GPU draws it, and the hood - is more than
 *     `BODY_INSIDE` inside the solid it climbs (that box's own bounds), the
 *     forearms, hands and fingers aside, which hold the lip by design. Josh, on
 *     the first frames of this job: "the body is inside the crate". The deepest
 *     vertex, its bone and the hold-off at the hang are printed.
 *
 * (f) at the full hang each arm is nearly straight: the elbow's interior angle (upper arm
 *     to forearm) is at least `ELBOW_STRAIGHT` degrees on both arms, the palms still on the
 *     lip (a). Josh, on R12's climb frames: "Arms should be straighter in full hang" (D146).
 *     Grab and pull-up keep their bent arms; only the hang is read.
 *
 * The distances are printed, not only judged. If the mannequin's arms cannot
 * reach the lip at a full hang, (a) reports the residual: moving the body to
 * meet it is a feel call (R12), not this check's. On a map with no hangable
 * lip it says so and proves what it can: the weight is 0 and the arms are the
 * clip's at rest.
 *
 * `PALM_WITHIN` is 0.15m, `hang.js`'s `GLOVE_ON_LIP`, and the hand is 0.13m
 * long. The arm lengths, the pole and the ease are all in the config's `reach`
 * block; nothing here copies them.
 *
 * **The break to make:** `if (weight <= 0 || !ledge) return;` in
 * `rigreach.js` with `if (true) return;` reds (a) (the hands stay where the
 * stand-in clip puts them); (c) and (d) cannot move, since nothing is written
 * and the capsule is untouched. (b) then reads the clip's own elbows, which
 * nobody has measured: it is the clause to watch when the break is made.
 * **(f)'s break is the old seat:** `const pick = pulling ? Math.max : Math.min;` in `rigreach.js`
 * to `const pick = Math.max;` (the lift for the arm that needs most) reds (f) alone: the probe read
 * the right elbow at 157 degrees against the fixed seat's 168.5 on both.
 * **(e)'s break is the old lean:** `clipMap.grab` and `clipMap.hang` back to
 * `{ clip: 'ClimbUp_1m', loop: false, clamp: true }` and `reach.hold.most` 0 (no
 * hold-off) red (e) at the hang: the probe read the head 0.126m and the hood
 * 0.139m inside the face as the hang begins (classic reads 0).
 *
 * It drives `updateVisual`, so the censuses name it: `breathcensus.js` (the
 * `root` proof, as `rigfigure.js`: the breath and the gait are written on the
 * procedural limb groups, which the real look hides, and never on a bone of the
 * rig) and `positionreads.js` (`sameframe`: the palms are solved in the world
 * against the lip, so the chase's lag is in both sides of every clause).
 * Registered from tests/index.js. Nothing here imports main.js (Section 3.1).
 */

import * as THREE from 'three';
import { CONFIG } from '../config.js';
import { look, setLook } from '../look.js';
import { SHADE_STATE } from '../entities/agent.js';
import { findGroundLedge } from './climbpress.js';

const S = CONFIG.shade;
const K = CONFIG.look.realShade.reach;
const DT = 1 / 60;
/** (a) metres a palm may stand off its target: `hang.js`'s `GLOVE_ON_LIP`, against a hand 0.13m long. */
const PALM_WITHIN = 0.15;
/** (b) metres an elbow below the lip may be past the face's plane. */
const ELBOW_SLACK = 0.02;
/** Frames a hang is held before it is read: past the position chase's 45 (the weight is up in 5, the pose blend in 12). */
const SETTLE = 60;
/** Frames on the ground after the climb before (c): the weight falls in 5. */
const LAND = 30;
/** (a) metres of arm left over at the pull-up frame read: a palm is only judged where the arm can reach it. */
const SLACK = 0.1;
/** (a) the share of the pull-up the hands must hold into, so they are not let go at its first frame. */
const HELD_INTO = 0.05;
/**
 * (c) radians an arm bone may differ from the clip's track. The floor is the reading's and not
 * the IK's: the idle baseline, standing with no climb behind it and the IK never run, reads
 * 6.2e-4 rad on `upperarm_r` and the landing trace blips 2-8e-4 after it has settled. The IK's
 * own state is held exactly below (weight, held bones, lift); this catches an arm still drawn
 * where the lip put it, which is whole radians.
 */
const ARM_SAME = 1e-2;
/** (d) the most a capsule number may differ from classic's. */
const SAME = 1e-9;

/** (f) degrees: the least an elbow's interior angle may be at the full hang (a locked arm is 180; `reach.stretch` stops one at 168). */
const ELBOW_STRAIGHT = 165;

/** (e) metres a vertex of the drawn body may be inside the solid it climbs. */
const BODY_INSIDE = 0.01;
/** (e) the bones whose flesh is on the lip by design: the forearms, the hands and the fingers. */
const ON_THE_LIP = /^(lowerarm|hand|index|middle|pinky|ring|thumb)_/;

const LEFT = ['upperarm_l', 'lowerarm_l', 'hand_l'];
const ARMS = [...LEFT, 'upperarm_r', 'lowerarm_r', 'hand_r'];

/** One fixed step, then the frame a player would see. */
function frame(h, shade) {
  h.stepFrames(1);
  h.input.clearEdges();
  shade.updateVisual(DT);
}

const world = (bone) => bone.getWorldPosition(new THREE.Vector3());

/** Palm points, elbows and the side evidence, from the bones as they stand. */
function read(rig, shade, ledge) {
  shade.mesh.updateMatrixWorld(true);
  const figure = rig.figure;
  const dir = new THREE.Vector3(ledge.dirX, 0, ledge.dirZ);
  // The body's left as it faces the wall: up x dir.
  const left = new THREE.Vector3(ledge.dirZ, 0, -ledge.dirX);
  const lip = new THREE.Vector3(ledge.hitX, ledge.topY, ledge.hitZ).addScaledVector(dir, K.inset);
  const out = { weight: rig.reach.weight(), hands: {}, elbows: {}, slack: Infinity, holdOff: rig.reach.holdOff() };
  for (const side of ['l', 'r']) {
    const hand = world(figure.bone(`hand_${side}`));
    const palm = hand.clone().add(world(figure.bone(`middle_01_${side}`)).sub(hand).multiplyScalar(K.palm));
    const target = lip.clone().addScaledVector(left, (side === 'l' ? 1 : -1) * K.spread);
    out.hands[side] = palm.distanceTo(target);
    // The arm's length less the shoulder's distance to the target: positive, the palm can be reached.
    const upper = world(figure.bone(`upperarm_${side}`));
    const span = upper.distanceTo(world(figure.bone(`lowerarm_${side}`))) + world(figure.bone(`lowerarm_${side}`)).distanceTo(hand);
    out.slack = Math.min(out.slack, span - upper.distanceTo(target));
    const elbow = world(figure.bone(`lowerarm_${side}`));
    out.elbows[side] = elbow.y < ledge.topY ? elbow.clone().sub(new THREE.Vector3(ledge.hitX, 0, ledge.hitZ)).dot(dir) : -Infinity;
  }
  // The elbow's interior angle, degrees: the upper arm's direction from the elbow against the forearm's.
  out.angles = {};
  for (const side of ['l', 'r']) {
    const elbow = world(figure.bone(`lowerarm_${side}`));
    out.angles[side] = THREE.MathUtils.radToDeg(world(figure.bone(`upperarm_${side}`)).sub(elbow).angleTo(world(figure.bone(`hand_${side}`)).sub(elbow)));
  }
  out.leftOnLeft = world(figure.bone('upperarm_l')).sub(world(figure.bone('upperarm_r'))).dot(left) > 0;
  return out;
}

/**
 * (e) The drawn body against the solid it climbs, vertex by vertex in the frame just drawn:
 * every vertex of the skinned figure (not its outline hull) and of the headgear, skinned on
 * the CPU the way the GPU draws it, tested against the solid's own box. A vertex inside is as
 * deep as its nearest way out of the box. The forearms, hands and fingers are left out - they
 * hold the lip by design, and (a) and (b) judge them.
 * @returns {{depth: number, bone: string, inside: number}} the deepest vertex, its bone, and how many are inside
 */
function bodyInside(rig, shade, box) {
  shade.mesh.updateMatrixWorld(true);
  const worst = { depth: 0, bone: '', inside: 0 };
  const v = new THREE.Vector3();
  const test = (bone) => {
    if (v.x <= box.min.x || v.x >= box.max.x || v.y <= box.min.y || v.y >= box.max.y || v.z <= box.min.z || v.z >= box.max.z) return;
    const depth = Math.min(v.x - box.min.x, box.max.x - v.x, v.y - box.min.y, box.max.y - v.y, v.z - box.min.z, box.max.z - v.z);
    worst.inside++;
    if (depth > worst.depth) { worst.depth = depth; worst.bone = bone; }
  };
  rig.figure.root.traverse((o) => {
    if (o.isSkinnedMesh && !o.userData.isOutline) {
      const { position, skinIndex, skinWeight } = o.geometry.attributes;
      for (let i = 0; i < position.count; i++) {
        let best = 0;
        for (let k = 1; k < 4; k++) if (skinWeight.getComponent(i, k) > skinWeight.getComponent(i, best)) best = k;
        const bone = o.skeleton.bones[skinIndex.getComponent(i, best)].name;
        if (ON_THE_LIP.test(bone)) continue;
        v.fromBufferAttribute(position, i);
        o.applyBoneTransform(i, v);
        v.applyMatrix4(o.matrixWorld);
        test(bone);
      }
    } else if (o.isMesh && o.userData.isHeadgear) {
      const { position } = o.geometry.attributes;
      for (let i = 0; i < position.count; i++) { v.fromBufferAttribute(position, i).applyMatrix4(o.matrixWorld); test('headgear'); }
    }
  });
  return worst;
}

/**
 * Tap-climb the lip at `spot`: reach, hang for `SETTLE` frames, pull up, land.
 * With a `rig` the three poses are read as they pass; without one (classic) only
 * the capsule is followed.
 */
function climb(h, rig, spot) {
  const shade = h.shade;
  const result = { reads: {}, ledge: null, states: new Set(), feet: NaN, inside: {} };
  // (e) every frame of each phase: the deepest the drawn body went into the solid.
  const watch = (phase) => {
    if (!rig || !result.ledge?.box) return;
    const got = bodyInside(rig, shade, result.ledge.box);
    const was = result.inside[phase];
    if (!was || got.depth > was.depth) result.inside[phase] = { ...got, frame: i };
  };
  let i = 0;
  shade.reset({ position: { x: spot.x, y: CONFIG.map.groundY, z: spot.z }, yaw: spot.yaw });
  h.stepFrames(2);
  h.input.clearAll();
  h.input.heldCodes.add('KeyW');
  let hung = 0;
  let pressed = false;
  let tapping = false;
  let landed = 0;
  for (i = 0; i < 400; i++) {
    if (i === 5) { h.input.heldCodes.add('Space'); h.input.pressedCodes.add('Space'); tapping = true; }
    frame(h, shade);
    // A tap: down for the one step, up after it.
    if (tapping) { h.input.heldCodes.delete('Space'); tapping = false; }
    result.states.add(shade.state);
    if (shade.state === SHADE_STATE.GRAB) {
      result.ledge ??= { ...shade._hangLedge };
      // Overwritten every frame of the grab: what is left is its last.
      if (rig) result.reads.grab = read(rig, shade, result.ledge);
      watch('grab');
    } else if (shade.state === SHADE_STATE.HANG) {
      if (hung === 0) h.input.clearAll();
      hung++;
      watch('hang');
      if (hung === SETTLE) {
        if (rig) result.reads.hang = read(rig, shade, result.ledge);
        result.feet = shade.feetY;
        h.input.heldCodes.add('Space');
        h.input.pressedCodes.add('Space');
        pressed = true;
        tapping = true;
      }
    } else if (shade.state === SHADE_STATE.PULLUP) {
      // A pull-up carries the shoulders up past the lip, further than any arm reaches, and the
      // hands let go there; so the pull-up is read at the LAST frame the arms can reach (`SLACK`
      // to spare), and that frame's progress is reported and must be past `HELD_INTO`.
      const move = shade._move;
      watch('pullup');
      if (rig && move) {
        const got = read(rig, shade, result.ledge);
        if (got.slack >= SLACK) { result.reads.pullup = got; result.pullProgress = move.timer / move.duration; }
      }
    } else if (pressed && shade.state === SHADE_STATE.GROUND && ++landed >= LAND) break;
  }
  h.input.clearAll();
  result.end = { x: shade.position.x, y: shade.position.y, z: shade.position.z };
  return result;
}

/**
 * (c): the arm bones against the clip that plays, evaluated straight off its tracks at the
 * action's own time. Not by stepping the mixer by nothing: it writes a bone only when the
 * clip's value has changed, so a zero step rewrites none and would compare a bone to itself.
 * Read once the crossfade is over, when the one action carries the whole weight.
 * @returns {{worst: number, found: number}} the worst angle in radians, over `found` bones
 */
function armsAgainstClip(rig) {
  const rest = { weight: rig.reach.weight(), held: rig.reach.held(), lift: rig.figure.root.position.length() };
  const action = rig.figure.action(rig.figure.activeClip());
  const tracks = action.getClip().tracks;
  let worst = 0;
  let found = 0;
  for (const name of ARMS) {
    const track = tracks.find((entry) => entry.name === `${name}.quaternion`);
    if (!track) continue;
    const clip = new THREE.Quaternion().fromArray(track.createInterpolant().evaluate(action.time));
    worst = Math.max(worst, clip.angleTo(rig.figure.bone(name).quaternion));
    found++;
  }
  return { worst, found, ...rest };
}

export function register(debugTools) {
  debugTools.registerAutoTest({
    id: 'the-real-shades-hands-are-on-the-lip-through-grab-hang-and-pull-up',
    spec: 'R12 / D139',
    name: 'In the real look the Shade\'s palms are on the lip at the end of the grab, in the hang and at the pull-up\'s midpoint, her elbows are not in the wall, and back on the ground the IK has let go and the arms are the clip\'s',
    run: async (h) => {
      const was = look();
      const problems = [];
      const notes = [];
      try {
        h.initMatch({ mode: 'competitive', role: CONFIG.match.humanRole, ai: false, objective: false });
        h.menu.hide();
        const shade = h.shade;
        setLook('classic');
        const spot = findGroundLedge(h, S.standHeight * S.hangMinHeightRatio, S.reach.standing + S.reach.jumpBonus, { hangable: true });
        const classic = spot ? climb(h, null, spot) : null;
        setLook('real');
        if (shade._rigPending) await shade._rigPending;
        const rig = shade._rig;
        if (!rig) return { pass: false, detail: 'the Shade has no rig after the switch to real' };

        if (!spot) {
          // Nothing to hang from on this map: the ground state is all there is to read.
          for (let i = 0; i < LAND; i++) frame(h, shade);
          const { worst, found, held, lift } = armsAgainstClip(rig);
          if (held !== 0 || lift !== 0) problems.push(`standing, the IK holds ${held} bones and moves the rig ${lift}m off its seat, want 0 and 0`);
          if (found < ARMS.length) problems.push(`standing, the clip holds a quaternion track for ${found} of the ${ARMS.length} arm bones, so the arms were not all read`);
          if (rig.reach.weight() !== 0) problems.push(`standing, the IK weight is ${rig.reach.weight()}, want 0`);
          if (worst > ARM_SAME) problems.push(`standing, an arm bone is ${worst.toExponential(1)}rad off the clip's pose, want under ${ARM_SAME}`);
          return { pass: problems.length === 0, detail: problems.length ? problems.join('; ') : 'this map has no hangable ground-level lip, so only the ground is proved: weight 0 and the arms the clip\'s' };
        }

        const real = climb(h, rig, spot);
        const { ledge } = real;
        if (!ledge) return { pass: false, detail: `the tap never grabbed (states ${[...real.states]})` };
        if (!(real.pullProgress >= HELD_INTO)) problems.push(`(a) the hands were let go by ${((real.pullProgress ?? 0) * 100).toFixed(0)}% of the pull-up (want held to ${HELD_INTO * 100}%): the arms could not reach the lip with ${SLACK}m to spare after that`);
        for (const phase of ['grab', 'hang', 'pullup']) {
          const got = real.reads[phase];
          if (!got) { problems.push(`(a) the climb never reached its ${phase} (states ${[...real.states]}), so nothing was read there`); continue; }
          const words = `${phase}: palms ${got.hands.l.toFixed(3)}m (l) / ${got.hands.r.toFixed(3)}m (r) off, weight ${got.weight.toFixed(2)}`;
          for (const side of ['l', 'r']) {
            if (got.hands[side] > PALM_WITHIN) problems.push(`(a) at the ${phase} the ${side} palm is ${got.hands[side].toFixed(3)}m off its target, want within ${PALM_WITHIN}`);
            // (b) one below the lip is no further along the wall's direction than its face.
            if (got.elbows[side] > ELBOW_SLACK) problems.push(`(b) at the ${phase} the ${side} elbow is ${got.elbows[side].toFixed(3)}m into the wall`);
          }
          if (!got.leftOnLeft) problems.push(`(a) at the ${phase} the mannequin's _l shoulder is not on the body's left as it faces the wall`);
          notes.push(phase === 'pullup' ? `${words} (last reachable frame, at ${(real.pullProgress * 100).toFixed(0)}% of the pull-up)` : words);
        }

        // (f) At the full hang both arms are nearly straight.
        const stretched = real.reads.hang?.angles;
        if (stretched) {
          for (const side of ['l', 'r']) if (!(stretched[side] >= ELBOW_STRAIGHT)) problems.push(`(f) at the full hang the ${side} elbow is bent to ${stretched[side].toFixed(1)} degrees, want at least ${ELBOW_STRAIGHT}`);
          notes.push(`(f) hang elbows ${stretched.l.toFixed(1)} (l) / ${stretched.r.toFixed(1)} (r) degrees`);
        }

        // (e) The drawn body is out of the solid it climbs, every frame of each phase.
        for (const phase of ['grab', 'hang', 'pullup']) {
          const got = real.inside[phase];
          if (!got) { problems.push(`(e) the climb never reached its ${phase}, so the body was not read there`); continue; }
          if (got.depth > BODY_INSIDE) problems.push(`(e) at the ${phase} the drawn body is ${got.depth.toFixed(3)}m inside the solid it climbs (${got.inside} vertices in, the deepest on ${got.bone}, climb frame ${got.frame}), want within ${BODY_INSIDE}`);
        }
        const off = real.reads.hang?.holdOff;
        notes.push(`(e) deepest into the solid: ${['grab', 'hang', 'pullup'].map((phase) => `${phase} ${real.inside[phase] ? real.inside[phase].depth.toFixed(3) : '-'}m`).join(', ')}; the hang held ${off ? off.back.toFixed(3) : '-'}m back, ${off ? off.up.toFixed(3) : '-'}m up`);

        // (c) Back on the ground: the weight is spent and the arms are the clip's.
        const { worst, found, held, lift } = armsAgainstClip(rig);
        if (held !== 0 || lift !== 0) problems.push(`(c) ${LAND} frames after the climb the IK still holds ${held} bones and moves the rig ${lift}m off its seat, want 0 and 0 (every bone it wrote given back)`);
        if (found < ARMS.length) problems.push(`(c) the clip holds a quaternion track for ${found} of the ${ARMS.length} arm bones, so the arms were not all read`);
        if (rig.reach.weight() !== 0) problems.push(`(c) ${LAND} frames after the climb the IK weight is ${rig.reach.weight()}, want 0`);
        if (worst > ARM_SAME) problems.push(`(c) after the climb an arm bone is ${worst.toExponential(1)}rad off the clip's pose, want under ${ARM_SAME}`);
        notes.push(`on the ground the weight is ${rig.reach.weight()} and the arms are ${worst.toExponential(1)}rad off the clip`);

        // (d) No body number moved: the capsule ends the climb where classic leaves it.
        for (const key of ['x', 'y', 'z']) if (Math.abs(classic.end[key] - real.end[key]) > SAME) problems.push(`(d) the climb ends at ${key} ${real.end[key]} in real and ${classic.end[key]} in classic`);
        if (Math.abs(classic.feet - real.feet) > SAME) problems.push(`(d) the hang is at feet ${real.feet} in real and ${classic.feet} in classic`);
        notes.push(`capsule within ${SAME} of classic's at the hang and the top`);
      } finally {
        setLook(was);
        h.input.clearAll();
        h.shade.reset(h.map.shadeSpawns[0]);
      }
      return { pass: problems.length === 0, detail: problems.length ? problems.join('; ') : notes.join('; ') };
    },
  });
}
