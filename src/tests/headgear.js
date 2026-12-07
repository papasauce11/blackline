/**
 * BLACKLINE - tests/headgear.js
 *
 * AUTO suite (R1c, D139, D142, P27): the Shade's hood and the Warden's helmet
 * on the real figures' `Head` bones. The mannequins are bald; the procedural
 * figures carry their identity on the head (Section 4), and in the real look
 * it is drawn in each figure's own shared body material and hull
 * (`entities/headgear.js`), so Section 4.2's tint and rim reach it as they
 * reach the body. The check sets `real` per figure, awaits the attach the
 * switch starts, poses the figure the way a player does (the keys held,
 * `h.stepFrames`) and reads that:
 *
 * (a) the headgear is ONE mesh and ONE hull, both descendants of the figure's
 *     `Head` bone, the mesh in the very material `mesh.userData.materials.body`
 *     names (the object detection writes) and the hull in `.outline`;
 * (b) in two poses - idle and a crouch for the Shade, idle and the sights for
 *     the Warden - the headgear's world position is within 3cm of the head
 *     bone's world position plus the seat's offset in the bone's space, and in
 *     the Shade's crouch the head has moved at least 10cm (so the clause is not
 *     read on a head that never left the bind pose);
 * (c) at idle the top of the headgear's world bounds is above the highest
 *     skinned vertex of the figure, which standing is the head's;
 * (c2) it is the size of a head, not a bucket: its world-bounds width is at most
 *     `WIDTH` (2.0) times the skinned head's width (the horizontal extent of the
 *     vertices the Head bone owns, neck and all), and its top at most `topMax`
 *     (8cm the hood, 12cm the helmet) over the skull's top;
 * (d) `classic` puts the procedural figure back: no headgear anywhere under
 *     the actor's mesh, and every object under it with the child count and the
 *     material it had before the real look first ran, and its
 *     `userData.materials` the procedural pair again.
 *
 * It drives the rig through its own `tick` after each fixed step - the call
 * `updateVisual` makes first - so it poses the figure without calling
 * `updateVisual`, which keeps it out of the breath census (`breathcensus.js`
 * is at its 600-line wall, H145); the capsule is stepped by the keys held.
 *
 * **The breaks to make:** `bone.add(gear);` in headgear.js with
 * `root.add(gear);` reds (a) and (b) on both figures, (b) by the metres the
 * crouched head has dropped; `wearHeadgear(figure, buildHelmet, R.headgear);`
 * in wardenrig.js with `wearHeadgear(figure, (body, outline) =>
 * buildHelmet(body.clone(), outline), R.headgear);` reds (a) on the Warden.
 *
 * Registered from tests/index.js. Nothing here imports main.js (Section 3.1).
 */

import * as THREE from 'three';
import { CONFIG } from '../config.js';
import { look, setLook } from '../look.js';

const DT = 1 / 60;
/** Frames a pose is held before it is read: the clip's crossfade is 12. */
const SETTLE = 40;
/** (b): metres the headgear may stand off the head bone's seat. */
const FOLLOW = 0.03;
/** (c2): the most a gear's width may be of the skinned head's. */
const WIDTH = 2.0;
/** (b): metres a crouched Shade's head must have dropped from idle. */
const MOVED = 0.10;

const descends = (node, ancestor) => { for (let n = node; n; n = n.parent) if (n === ancestor) return true; return false; };
const cm = (metres) => `${(metres * 100).toFixed(1)}cm`;

/** Every object under `mesh` with its child count and material, in traversal order. */
function snapshot(mesh) {
  const out = [];
  mesh.traverse((o) => out.push({ o, children: o.children.length, material: o.material ?? null }));
  return out;
}

/** The highest vertex of the figure's skinned bodies (not their hulls), in the world. */
function highest(figure) {
  figure.root.updateMatrixWorld(true);
  const v = new THREE.Vector3();
  let top = -Infinity;
  figure.model.traverse((m) => {
    if (!m.isSkinnedMesh || m.userData.isOutline) return;
    m.skeleton.update();
    const count = m.geometry.attributes.position.count;
    for (let i = 0; i < count; i++) top = Math.max(top, m.getVertexPosition(i, v).applyMatrix4(m.matrixWorld).y);
  });
  return top;
}

/**
 * One figure's pass: a fresh match, the switch to real, the four clauses.
 * `who` is 'shade' or 'warden'; `second` is the pose after idle.
 */
async function pass(h, { who, match, gearName, second, clipOf, topMax }) {
  const problems = [];
  h.initMatch({ objective: false, ai: false, ...match });
  h.menu.hide();
  h.input.clearAll();
  const actor = h[who];
  const label = who === 'shade' ? 'the hood' : 'the helmet';
  setLook('classic');
  const before = snapshot(actor.mesh);
  const handles = actor.mesh.userData.materials;

  setLook('real');
  if (actor._rigPending) {
    try { await actor._rigPending; } catch (error) { problems.push(`${label}: the attach threw: ${error?.message ?? error}`); }
  }
  const rig = actor._rig;
  if (!rig) return { problems: [...problems, `${label}: the ${who} has no rig after the switch to real`], note: '' };
  const figure = rig.figure;
  const bone = figure.bone('Head');
  const gear = figure.gear.find((g) => g.name === gearName);
  if (!bone || !gear) return { problems: [...problems, `${label}: ${!bone ? 'the figure has no Head bone' : `the figure wears no "${gearName}" (it wears ${figure.gear.length} pieces)`}`], note: '' };

  // (a) On the head bone, in the figure's own materials, one mesh and one hull.
  const hull = gear.children[0];
  const meshes = [];
  gear.traverse((o) => { if (o.isMesh) meshes.push(o); });
  if (!descends(gear, bone) || gear.parent !== bone) problems.push(`(a) ${label} is not a child of the Head bone`);
  if (meshes.length !== 2 || !hull || !hull.userData.isOutline || !descends(hull, bone)) problems.push(`(a) ${label} is ${meshes.length} meshes under the Head bone, want one and its hull`);
  if (gear.material !== actor.mesh.userData.materials.body) problems.push(`(a) ${label} is not in the figure's body material (the object userData.materials.body names)`);
  if (hull && hull.material !== actor.mesh.userData.materials.outline) problems.push(`(a) ${label}'s hull is not in the figure's outline material`);

  // (b) It follows the head through two poses of the body.
  const world = new THREE.Vector3();
  const head = new THREE.Vector3();
  const seat = new THREE.Vector3();
  const reads = [];
  const hold = (codes) => {
    h.input.clearAll();
    for (const code of codes) h.input.heldCodes.add(code);
    for (let i = 0; i < SETTLE; i++) { h.stepFrames(1); h.input.clearEdges(); rig.tick(DT, actor); }
  };
  const read = (name, codes) => {
    hold(codes);
    actor.mesh.updateMatrixWorld(true);
    bone.getWorldPosition(head);
    seat.copy(gear.position);
    bone.localToWorld(seat);
    gear.getWorldPosition(world);
    const gap = world.distanceTo(seat);
    if (gap > FOLLOW) problems.push(`(b) ${name}: ${label} is ${cm(gap)} from the head bone's seat, want within ${cm(FOLLOW)}`);
    reads.push({ name, head: head.clone(), gap, clip: figure.activeClip() });
  };
  read('idle', []);
  const top = highest(figure);
  // The mesh's own bounds, not the hull's 4-6mm skin on them.
  gear.geometry.computeBoundingBox();
  const box = gear.geometry.boundingBox.clone().applyMatrix4(gear.matrixWorld);
  read(second.name, second.codes);
  if (figure.activeClip() !== clipOf(second.state)) problems.push(`(b) ${second.name}: the figure plays "${figure.activeClip()}", the clip map names "${clipOf(second.state)}"`);
  const moved = reads[0].head.distanceTo(reads[1].head);
  if (second.mustMove && moved < MOVED) problems.push(`(b) ${second.name}: the head bone moved ${cm(moved)} from idle, want at least ${cm(MOVED)}`);
  h.input.clearAll();

  // (c) It covers the top of the head.
  if (!(box.max.y > top)) problems.push(`(c) ${label}'s top is ${box.max.y.toFixed(3)}m, not above the highest skinned vertex ${top.toFixed(3)}m`);

  // (c2) The size of a head.
  const width = Math.max(box.max.x - box.min.x, box.max.z - box.min.z);
  const headWidth = gear.userData.fit.head;
  // The limits are set from the fitted frame, not from a model of a head: the box includes the
  // brim and the hood's back, and measures 1.78x (hood) and 1.50-1.88x (helmet), tops +6.1cm
  // and +9.1cm. The first fit (scaled by the bone's height, neck and all) was +17.5cm and
  // +29.9cm over the skull, which these still catch.
  if (width > WIDTH * headWidth) problems.push(`(c2) ${label} is ${cm(width)} wide on a ${cm(headWidth)} head (${(width / headWidth).toFixed(2)}x), want at most ${WIDTH}x`);
  if (box.max.y - top > topMax) problems.push(`(c2) ${label}'s top is ${cm(box.max.y - top)} over the skull, want at most ${cm(topMax)}`);

  // (d) Classic is the procedural figure, exactly.
  setLook('classic');
  const worn = [];
  actor.mesh.traverse((o) => { if (o.userData.isHeadgear) worn.push(o.name); });
  if (worn.length) problems.push(`(d) classic: ${worn.join(', ')} still under the ${who}'s mesh`);
  if (figure.root.parent) problems.push(`(d) classic: the rig's root is still under the ${who}'s mesh`);
  const after = snapshot(actor.mesh);
  const changed = after.length !== before.length || after.some((entry, i) => entry.o !== before[i].o || entry.children !== before[i].children || entry.material !== before[i].material);
  if (changed) problems.push(`(d) classic: the ${who}'s graph is not what it was (${after.length} objects against ${before.length}, or a child count or material moved)`);
  if (actor.mesh.userData.materials !== handles) problems.push(`(d) classic: userData.materials is not the procedural pair again`);

  const note = `${label}: ${figure.gear.length} piece of ${meshes.length} meshes on the Head bone, scale ${gear.userData.fit.scale.toFixed(3)} for a ${cm(gear.userData.fit.head)} head, ${reads.map((r) => `${r.name} (${r.clip}) ${cm(r.gap)} off its seat`).join(', ')} (${cm(FOLLOW)}), head moved ${cm(moved)}, top ${box.max.y.toFixed(3)}m over the skinned ${top.toFixed(3)}m (+${cm(box.max.y - top)} of ${cm(topMax)}), ${cm(width)} wide on a ${cm(headWidth)} head (${(width / headWidth).toFixed(2)}x of ${WIDTH}x), classic ${after.length} objects as before`;
  return { problems, note };
}

export function register(debugTools) {
  debugTools.registerAutoTest({
    id: 'the-real-figures-wear-their-hood-and-helmet-on-the-head-bone',
    spec: 'R1c / D139 / D142',
    name: 'The real Shade wears her hood and the real Warden his helmet on the Head bone, in the figure\'s own material and hull, following the head through two poses and covering its top, and classic puts the procedural figures back',
    run: async (h) => {
      const problems = [];
      const notes = [];
      const was = look();
      try {
        const S = CONFIG.look.realShade;
        const W = CONFIG.look.realWarden;
        const rowClip = (R) => (state) => { const row = R.clipMap[state] ?? R.clipMap.fallback; return typeof row === 'string' ? row : row.clip; };
        for (const spec of [
          { who: 'shade', match: { mode: 'competitive', role: CONFIG.match.humanRole }, gearName: 'shade-hood', topMax: 0.08, clipOf: rowClip(S), second: { name: 'crouch', codes: ['ControlLeft'], state: 'crouch', mustMove: true } },
          { who: 'warden', match: { mode: 'freeroam', role: 'warden' }, gearName: 'warden-helmet', topMax: 0.12, clipOf: rowClip(W), second: { name: 'aim', codes: ['Mouse2'], state: 'aim', mustMove: false } },
        ]) {
          const out = await pass(h, spec);
          problems.push(...out.problems);
          if (out.note) notes.push(out.note);
        }
      } finally {
        setLook('classic');
        h.input.clearAll();
        h.initMatch({ mode: 'competitive', role: CONFIG.match.humanRole, ai: false, objective: false });
        setLook(was);
      }
      return { pass: problems.length === 0, detail: problems.length ? problems.join('; ') : notes.join('; ') };
    },
  });
}
