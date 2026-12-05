/**
 * BLACKLINE - entities/skeleton.js
 *
 * The bones of both figures, as data (O1a). Nothing here is drawn, skinned or
 * added to a scene: each function returns a plain list of
 * `{ name, parent, position }`, the rest position in the figure's own frame
 * (the root group's origin is the soles, +y up, the figure faces -z), parents
 * before children. It is a list and not a tree of THREE.Bone because a Bone is
 * an Object3D, and the one place an Object3D does no harm is the place nothing
 * walks it - O1b is the job that has to build real bones for a SkinnedMesh,
 * and it can do so from this list in a dozen lines. Until then the figures
 * draw exactly what they drew, with twelve draw calls (tests/figure.js).
 *
 * Every number comes off the proportions tables the meshes are built from
 * (FIGURE, WARDEN_FIGURE) and the standing heights, by the same arithmetic the
 * meshes use to place their primitives - no number is written down here.
 * `tests/skeleton.js` reads the built figures back and holds the two to a
 * millimetre, which is what stops this file drifting from them.
 *
 *   - The shoulder and the hip are the limb groups' own origins; the spine is
 *     the torso (chest on the Warden) group's; the head is the head group's;
 *     the chest bone is the shoulder line; the pelvis is the hip line.
 *   - The elbow and the knee are the middle of the limb: the Shade's capsule
 *     centre, the Warden's arm box centre and the middle of its splayed leg.
 *   - The hand and the foot are the glove's, gauntlet's or boot's centre - the
 *     point the limb group's `limb-end` empty already marks.
 *   - The neck is the top of what the head sits on: the Shade's torso capsule
 *     and the Warden's orange chest box.
 *
 * Layering (Section 3.1): imports config and the two proportions tables.
 */

import { CONFIG } from '../config.js';
import { FIGURE } from './agentmesh.js';
import { WARDEN_FIGURE } from './wardenmesh.js';

/** Every bone both figures carry, in an order that puts parents first. */
export const BONE_NAMES = [
  'pelvis', 'spine', 'chest', 'neck', 'head',
  'upperArmL', 'forearmL', 'handL', 'upperArmR', 'forearmR', 'handR',
  'thighL', 'shinL', 'footL', 'thighR', 'shinR', 'footR',
];

const bone = (name, parent, x, y, z = 0) => ({ name, parent, position: { x, y, z } });

/**
 * The shared skeleton of both figures: the same bones and parents, the numbers
 * the figure brings. `arm(side)` and `leg(side)` take -1 for the left (the
 * groups' -x) and +1 for the right, and give the limb's own x and the offsets
 * of its elbow or knee and hand or foot from its shoulder or hip.
 */
function assemble(f) {
  const bones = [
    bone('pelvis', null, 0, f.hipY),
    bone('spine', 'pelvis', 0, f.spineY),
    bone('chest', 'spine', 0, f.shoulderY),
    bone('neck', 'chest', 0, f.neckY),
    bone('head', 'neck', 0, f.headY),
  ];
  for (const [side, tag] of [[-1, 'L'], [1, 'R']]) {
    const arm = f.arm(side);
    const leg = f.leg(side);
    bones.push(
      bone(`upperArm${tag}`, 'chest', arm.x, f.shoulderY),
      bone(`forearm${tag}`, `upperArm${tag}`, arm.x + arm.elbow.x, f.shoulderY + arm.elbow.y),
      bone(`hand${tag}`, `forearm${tag}`, arm.x + arm.hand.x, f.shoulderY + arm.hand.y),
    );
    bones.push(
      bone(`thigh${tag}`, 'pelvis', leg.x, f.hipY),
      bone(`shin${tag}`, `thigh${tag}`, leg.x + leg.knee.x, f.hipY + leg.knee.y),
      bone(`foot${tag}`, `shin${tag}`, leg.x + leg.foot.x, f.hipY + leg.foot.y),
    );
  }
  // The listed order above is by limb; the exported order is by name.
  return BONE_NAMES.map((name) => bones.find((b) => b.name === name));
}

/**
 * The Shade's skeleton. Its limbs are a capsule of `length` hung from the
 * pivot with a glove or boot at `-length - reach` (`makeLimb`, agentmesh.js),
 * so the capsule's middle is `length / 2 + radius` down and the glove's centre
 * is where `capY` puts it.
 */
export function shadeSkeleton() {
  const G = FIGURE;
  const H = CONFIG.shade.standHeight;
  const torsoY = H * G.torso.pivot;
  const limb = (spec) => ({
    elbow: { x: 0, y: -(spec.length * H / 2 + spec.radius) },
    hand: { x: 0, y: -spec.length * H - spec.reach },
  });
  return assemble({
    hipY: H * G.leg.pivot,
    spineY: torsoY,
    shoulderY: torsoY + H * G.arm.pivot,
    // The torso capsule is `H * length` between its caps and a radius over each.
    neckY: torsoY + H * G.torso.length / 2 + G.torso.radius,
    headY: torsoY + H * G.head.pivot,
    arm: (side) => { const l = limb(G.arm); return { x: side * G.arm.x, elbow: l.elbow, hand: l.hand }; },
    leg: (side) => { const l = limb(G.leg); return { x: side * G.leg.x, knee: l.elbow, foot: l.hand }; },
  });
}

/**
 * The Warden's skeleton. Its arms are a box of `length` hung from the pivot
 * with a gauntlet under it; its legs are a box of `length` tilted about the
 * hip by `splay`, with a boot where the tilted leg ends (`wardenmesh.js`).
 */
export function wardenSkeleton() {
  const G = WARDEN_FIGURE;
  const H = CONFIG.warden.standHeight;
  const chestY = H * G.torso.pivot;
  const A = G.arm;
  const L = G.leg;
  const sin = Math.sin(L.splay);
  const cos = Math.cos(L.splay);
  return assemble({
    hipY: H * L.pivot,
    spineY: chestY,
    shoulderY: chestY + H * A.pivot,
    // The chest box's top: its centre is `lift` up and it stands `H * height` tall.
    neckY: chestY + G.chest.lift + H * G.chest.height / 2,
    headY: chestY + H * G.head.pivot,
    arm: (side) => ({
      x: side * A.x,
      elbow: { x: 0, y: -A.length / 2 },
      hand: { x: 0, y: -(A.length + A.gauntlet / 2) },
    }),
    leg: (side) => ({
      x: side * L.x,
      knee: { x: side * sin * L.length / 2, y: -cos * L.length / 2 },
      foot: { x: side * sin * L.length, y: -cos * L.length + L.boot.height / 2 },
    }),
  });
}
