/**
 * BLACKLINE - tests/realragdoll.js
 *
 * AUTO suite (R13, D139, P27): in the real look a ragdoll falls once. J3's
 * ragdoll tips the whole mesh along the hit and trails the procedural limb
 * groups, which the real look hides; the rig's state machine maps `ragdolled`
 * to its death clip at the same moment, so the body fell twice and the limb
 * trails landed on nothing anyone could see. Now the rig's pose freezes at the
 * hit and the mapped bones (`look.ragdollBones`) carry the trails. Driven as
 * `ragdollsettle.js` drives J3's (`effects.ragdoll()` and `effects.step()` along
 * a chosen line, with `ragdolled` set as `deathcam.js` and `wiring.js` set it),
 * with the rig's tick after every step, on both figures and two hit lines. It reads:
 *
 * (a) while the ragdoll runs the mixer's time does not move and the death clip's
 *     action is not running (or at weight 0);
 * (b) on step 1, step 6 and at the settle, each mapped bone's turn from its frozen
 *     base, in the mesh's frame, is its limb group's turn from rest, in the same
 *     frame, within `AGREE` radians - measured from world orientations, so it
 *     does not share the rig's own algebra. The arms' peak is printed;
 * (c) `HELD` steps after the settle every mapped bone's quaternion is exactly what
 *     it was;
 * (d) a reinsert (the Shade's, the way `deathcam.js` makes it; the Warden's, the
 *     way a new match does) takes the record off the mesh, the mixer runs again
 *     and the figure plays its idle row;
 * (e) the bones sit where their groups do: the mannequin's `_l` bones are at the
 *     mesh's -x with `armL` and `legL`, which the file's names would not tell
 *     you (the model faces +Z, the mesh -Z).
 *
 * The check restores the look it found and takes no snapshot of classic values.
 *
 * **The break to make:** `bone.quaternion.copy(Q_DELTA);` in rigfigure.js's
 * `trail` commented out reds (b) and nothing else (the bones stay at their
 * base: still, unchanged and back to idle, but not where the groups are).
 *
 * Registered from tests/index.js. Nothing here imports main.js (Section 3.1).
 */

import * as THREE from 'three';
import { CONFIG } from '../config.js';
import { look, setLook } from '../look.js';

const DT = CONFIG.time.fixedDt;
/** (b): radians a bone's turn may stand off its group's. */
const AGREE = 1e-4;
/** (b): the steps read before the settle. */
const READS = [1, 6];
/** (c): steps held after the settle. */
const HELD = 60;
/** The most steps a fall may take before the check calls it unsettled (J3's settles in 54). */
const LIMIT = 130;
/** (b): the arms must have turned this far (degrees) or the clause read nothing. */
const MOVED = 3;
/** (d): frames the figure has to be back on idle, and the weight it must carry then. */
const BACK_FRAMES = 90;
const BACK = 0.95;
const DIRECTIONS = [{ x: 1, z: 0 }, { x: -0.6, z: 0.8 }];
const DEG = 180 / Math.PI;

const worldQ = (o) => o.getWorldQuaternion(new THREE.Quaternion());
/** `q` (a world orientation) in the mesh's frame. */
const inMesh = (mesh, q) => worldQ(mesh).invert().multiply(q);

/** How far each mapped bone's turn from `base` is from its group's turn from `rest`, radians, and the group's turn. */
function read(mesh, parts) {
  mesh.updateMatrixWorld(true);
  const out = {};
  for (const part of parts) {
    const { bone, base, group, rest } = part;
    const turned = inMesh(mesh, worldQ(bone)).multiply(inMesh(mesh, worldQ(bone.parent).multiply(base)).invert());
    // The group's drawn rest is the matrix it would have at rest, decomposed - not the parent's decomposed
    // rotation times the rest: under the mesh's squash a tilt makes those differ by a few 1e-4 rad.
    const atRest = new THREE.Quaternion();
    new THREE.Matrix4().compose(group.position, rest, group.scale).premultiply(group.parent.matrixWorld).decompose(new THREE.Vector3(), atRest, new THREE.Vector3());
    const wanted = inMesh(mesh, worldQ(group)).multiply(inMesh(mesh, atRest).invert());
    // `angleTo` is 2*acos(dot): a product of world rotations is a few 1e-9 off unit length (the file's bones carry
    // scales 6e-8 off one), which acos reads near 1 as a few 1e-4 rad of turn that is not there. Unit first.
    out[part.name] = { off: turned.normalize().angleTo(wanted.normalize()), turn: wanted.angleTo(new THREE.Quaternion()) };
  }
  return out;
}

const same = (a, b) => a.x === b.x && a.y === b.y && a.z === b.z && a.w === b.w;

/** One figure, every hit line; pushes what it finds. */
function trial(h, name, who, problems, notes) {
  const rig = who._rig;
  const figure = rig.figure;
  // Each figure's own file: the Warden's male mannequin hangs its `_l` bones at the other side.
  const BONES = name === 'Shade' ? CONFIG.look.ragdollBones : CONFIG.look.realWarden.ragdollBones;
  const mesh = who.mesh;
  const spawn = name === 'Shade' ? h.map.shadeSpawns[0] : h.map.wardenSpawns[0];
  const effects = h.effects;
  // `updateVisual` calls `fit` after the tick: the rig undoes the mesh's squash on its own root, which
  // keeps the bones' chain uniformly scaled. A check that ticks without it would read a skew the page never draws.
  const tick = () => { rig.tick(DT, who); if (rig.fit) rig.fit(who); };
  const frame = () => { h.stepFrames(1); h.input.clearEdges(); tick(); };
  const reinsert = () => {
    // The Shade's: deathcam.js clears the one body. The Warden's: a new match resets the lot.
    if (name === 'Shade') { who.reset(spawn); effects.clearRagdoll(mesh); } else { who.reset(spawn); effects.reset(); }
  };
  const deathClip = figure.action(figure.clipFor('death'));
  let armPeak = 0;

  for (const dir of DIRECTIONS) {
    const tag = `${name} hit along (${dir.x}, ${dir.z})`;
    h.initMatch(name === 'Shade'
      ? { mode: 'competitive', role: CONFIG.match.humanRole, ai: false, objective: false }
      : { mode: 'freeroam', role: 'warden', ai: false, objective: false });
    h.menu.hide();
    h.input.clearAll();
    for (let i = 0; i < 40; i++) frame();

    // (e) Where each bone hangs, against where its group does, before anything moves.
    mesh.updateMatrixWorld(true);
    const parts = [];
    for (const [limb, boneName] of Object.entries(BONES)) {
      const group = mesh.userData.parts[limb];
      const bone = figure.bone(boneName);
      if (!group || !bone) { problems.push(`${tag}: no ${group ? 'bone' : 'group'} for ${limb} (${boneName})`); continue; }
      const side = Math.sign(mesh.worldToLocal(bone.getWorldPosition(new THREE.Vector3())).x);
      const groupSide = Math.sign(mesh.worldToLocal(group.getWorldPosition(new THREE.Vector3())).x);
      if (dir === DIRECTIONS[0] && (limb === 'head' ? Math.abs(mesh.worldToLocal(bone.getWorldPosition(new THREE.Vector3())).x) > 0.05 : side !== groupSide)) problems.push(`(e) ${name}: ${limb} is on ${boneName}, which hangs at the mesh's ${side < 0 ? '-x' : '+x'}; the group hangs at ${groupSide < 0 ? '-x' : '+x'}`);
      parts.push({ name: limb, bone, group, rest: group.quaternion.clone(), base: null });
    }

    // The ragdoll starts: the pose it starts from is the base.
    who.ragdolled = true;
    effects.ragdoll(mesh, dir);
    // Unit length: the mixer's blend leaves a bone a few 1e-4 off it, and the rig makes the frozen pose exact
    // (rigfigure.js's freeze); an unnormalised base here would put its own length into the turn's angle.
    for (const part of parts) part.base = part.bone.quaternion.clone().normalize();
    const time = figure.mixer.time;
    const checkFrozen = (when) => {
      if (figure.mixer.time !== time) problems.push(`(a) ${tag}: the mixer's time moved from ${time} to ${figure.mixer.time} ${when}`);
      if (deathClip.isRunning() && deathClip.getEffectiveWeight() > 0) problems.push(`(a) ${tag}: the death clip is running at weight ${deathClip.getEffectiveWeight().toFixed(2)} ${when}`);
    };
    tick();
    checkFrozen('on the first frame');

    let settled = -1;
    const worst = {};
    const compare = (step) => {
      const reads = read(mesh, parts);
      for (const [limb, { off, turn }] of Object.entries(reads)) {
        worst[limb] = Math.max(worst[limb] ?? 0, off);
        if (off >= AGREE) problems.push(`(b) ${tag}: on step ${step} the ${BONES[limb]} is ${off.toExponential(2)} rad from where the ${limb} group turned to (${(turn * DEG).toFixed(1)} degrees), want under ${AGREE}`);
        if (limb === 'armL' || limb === 'armR') armPeak = Math.max(armPeak, turn * DEG);
      }
    };
    for (let step = 1; step <= LIMIT && settled < 0; step++) {
      effects.step(DT);
      tick();
      checkFrozen(`on step ${step}`);
      if (READS.includes(step)) compare(step);
      else if (effects.ragdolls.length === 0) { settled = step; compare(`${step} (the settle)`); }
      else if (step % 5 === 0) compare(step);
    }
    if (settled < 0) { problems.push(`${tag}: not at rest after ${LIMIT} steps`); reinsert(); continue; }

    // (c) Nothing after the settle.
    const held = parts.map((part) => part.bone.quaternion.clone());
    for (let i = 0; i < HELD; i++) { effects.step(DT); tick(); }
    parts.forEach((part, i) => { if (!same(part.bone.quaternion, held[i])) problems.push(`(c) ${tag}: the ${BONES[part.name]} moved in the ${HELD} steps after the settle`); });
    checkFrozen('after the settle');

    // (d) Back: the record is gone, the mixer runs, the figure idles.
    reinsert();
    if (mesh.userData.ragdoll) problems.push(`(d) ${tag}: the mesh still holds a ragdoll record after the reinsert`);
    const before = figure.mixer.time;
    for (let i = 0; i < BACK_FRAMES; i++) frame();
    const idle = figure.clipFor('idle');
    const weight = figure.action(figure.activeClip()).getEffectiveWeight();
    if (!(figure.mixer.time > before)) problems.push(`(d) ${tag}: the mixer did not run again after the reinsert (time ${before} to ${figure.mixer.time})`);
    if (figure.activeClip() !== idle || weight < BACK) problems.push(`(d) ${tag}: ${BACK_FRAMES} frames after the reinsert the figure plays "${figure.activeClip()}" at weight ${weight.toFixed(2)}, want ${idle} at ${BACK} or more`);
    if (dir === DIRECTIONS[0]) notes.push(`${name} at rest on step ${settled}, worst bone-to-group gap ${Math.max(...Object.values(worst)).toExponential(1)} rad`);
  }
  if (armPeak < MOVED) problems.push(`(b) ${name}: the arms' group turned ${armPeak.toFixed(1)} degrees at most, under ${MOVED}, so nothing was compared`);
  notes.push(`${name} arms peak ${armPeak.toFixed(1)} degrees`);
}

export function register(debugTools) {
  debugTools.registerAutoTest({
    id: 'the-real-figures-fall-once-with-their-limbs-on-the-bones',
    spec: 'R13 / D139 / J3',
    name: 'In the real look a ragdolled figure freezes its clip pose and its mapped bones turn exactly as the limb groups do, hold still once settled, and come back to idle when the body does',
    run: async (h) => {
      const was = look();
      const problems = [];
      const notes = [];
      const bodies = [['Shade', h.shade], ['Warden', h.warden]];
      const saved = bodies.map(([, who]) => who.mesh.position.clone());
      const fitted = bodies.map(([, who]) => (who._rig ? who._rig.figure.root.scale.y : 1));
      try {
        setLook('real');
        for (const [, who] of bodies) if (who._rigPending) await who._rigPending;
        for (const [name, who] of bodies) {
          if (!who._rig) { problems.push(`${name} has no rig after the switch to real`); continue; }
          trial(h, name, who, problems, notes);
        }
      } finally {
        h.effects.reset();
        h.input.clearAll();
        bodies.forEach(([, who], i) => { who.ragdolled = false; who.mesh.position.copy(saved[i]); if (who._rig) who._rig.figure.root.scale.y = fitted[i]; });
        h.initMatch({ mode: 'competitive', role: CONFIG.match.humanRole, ai: false, objective: false });
        setLook(was);
      }
      return {
        pass: problems.length === 0,
        detail: problems.length === 0
          ? `both figures, two hit lines each: the clip frozen, every mapped bone within ${AGREE} rad of its group's turn on steps ${READS.join(', ')} and at the settle, exactly still for ${HELD} steps after it, and idle again after the reinsert (${notes.join('; ')})`
          : problems.slice(0, 6).join('; ') + (problems.length > 6 ? `; and ${problems.length - 6} more` : ''),
      };
    },
  });
}
