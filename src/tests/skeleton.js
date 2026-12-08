/**
 * BLACKLINE - tests/skeleton.js
 *
 * AUTO suite (Section 6.1, O1a): both figures have a skeleton as data, it sits
 * on the joints the built figures already have, and nothing on screen moved.
 *
 * entities/skeleton.js lists fourteen-odd bones per figure, each a rest
 * position derived from the proportions tables. **A check that read the same
 * tables back could only agree with it** (HANDOFF.md, the lesson that keeps
 * repeating), so clause (a) reads the other side off the *built* figure and
 * never off a table: it builds a fresh Shade and Warden with the shipping
 * builders (a figure from the match is posed and breathing; this one is the
 * rest pose) and measures
 *   - the limb groups', torso's, chest's and head's own world positions, which
 *     are the shoulders, hips, spine and head;
 *   - each `limb-end` empty, which is the glove's, gauntlet's or boot's centre;
 *   - the merged parts' *vertices*, selected by the colour each primitive was
 *     merged with and, for the Warden's boot, by being the only thing that
 *     reaches furthest forward: the Shade's capsule centre is the middle of
 *     its charcoal vertices, the Warden's arm centre the middle of its
 *     gunmetal ones, the neck the Shade capsule's top pole or the Warden's
 *     orange box top, the knee half way down the leg the boot's face ends.
 * Move a primitive in the mesh and the bone stops agreeing; move a bone and it
 * stops agreeing the other way.
 *
 * Asserted: (a) every bone's world rest position is within 1mm of that, on
 * both figures; (b) the hierarchy walks - one root, no name twice, every
 * parent a bone, no cycle, every bone reachable from the root, every named
 * bone present; (c) nothing on screen moved.
 *
 * **What (c) is, and is not.** It is the structural instrument: the match's
 * two figures hold six body meshes and six hulls each (twelve draw calls, what
 * tests/figure.js counts, from the same scene), nothing in the scene graph the
 * renderer walks is a Bone or a SkinnedMesh, and no limb group holds anything
 * but its part and its `limb-end`. It does not render a pixel: a skeleton that
 * is plain data cannot move one, and the drawn pixel counts are
 * tests/figure.js's and tests/pixels.js's, which this job leaves untouched and
 * which stay green or the job is wrong. If O1b ever makes a bone real, this
 * clause is the one that has to be rewritten, deliberately.
 *
 * **The break to make:** `neckY` in `shadeSkeleton()` (entities/skeleton.js)
 * plus `0.005` reds (a) with `shade neck 5.0mm off` and leaves (b) green.
 *
 * Registered from tests/index.js. Nothing here imports main.js (Section 3.1).
 */

import * as THREE from 'three';
import { CONFIG } from '../config.js';
import { buildShadeMesh } from '../entities/agentmesh.js';
import { buildWardenMesh } from '../entities/wardenmesh.js';
import { BONE_NAMES, shadeSkeleton, wardenSkeleton } from '../entities/skeleton.js';
import { inClassic } from './classicpin.js';

const P = CONFIG.palette;
/** A millimetre: what the queue holds a bone to. */
const TOL = 0.001;
/** Two colours are one colour within this; vertex colours are float32. */
const COLOUR_TOL = 0.002;
/** Bones a figure must carry: the queue's "fourteen-ish". */
const MIN_BONES = 14;

const at = (x, y, z = 0) => new THREE.Vector3(x, y, z);

function world(object) {
  object.updateWorldMatrix(true, false);
  return new THREE.Vector3().setFromMatrixPosition(object.matrixWorld);
}

const mid = (a, b) => a.clone().add(b).multiplyScalar(0.5);

/** The part's own mesh: the child that is not its hull. */
function bodyOf(group) {
  return group.children.find((child) => child.isMesh && !child.userData.isOutline);
}

/** The part's vertices in the figure's frame, those `keep` accepts (given the vertex's colour and position). */
function vertices(group, keep) {
  const mesh = bodyOf(group);
  mesh.updateWorldMatrix(true, false);
  const position = mesh.geometry.attributes.position;
  const colour = mesh.geometry.attributes.color;
  const out = [];
  for (let i = 0; i < position.count; i++) {
    const v = new THREE.Vector3().fromBufferAttribute(position, i);
    const c = new THREE.Color(colour.getX(i), colour.getY(i), colour.getZ(i));
    if (keep(c, v)) out.push(v.applyMatrix4(mesh.matrixWorld));
  }
  return out;
}

function bounds(points) {
  const box = new THREE.Box3();
  for (const p of points) box.expandByPoint(p);
  return box;
}

const sameColour = (a, hex) => {
  const b = new THREE.Color(hex);
  return Math.abs(a.r - b.r) + Math.abs(a.g - b.g) + Math.abs(a.b - b.b) < COLOUR_TOL;
};

/** The centre of the box round the vertices of one colour in one part: a primitive's own middle. */
function centreOfColour(group, hex) {
  const box = bounds(vertices(group, (c) => sameColour(c, hex)));
  return box.isEmpty() ? null : box.getCenter(new THREE.Vector3());
}

/**
 * Where each bone should be, read off the built Shade. Null for a reading the
 * figure could not give (a part with none of that colour): reported, not skipped.
 */
function shadeReadings(root) {
  const { torso, head, armL, armR, legL, legR } = root.userData.parts;
  const shoulderMid = mid(world(armL), world(armR));
  // The torso capsule's top pole is the only vertex on the axis between the
  // torso's origin and the head's: the hood's and its lining's poles are above
  // the head, the capsule's other pole is below the origin.
  const poles = vertices(torso, (c, v) => Math.abs(v.x) < 1e-4 && Math.abs(v.z) < 1e-4 && v.y > 0 && v.y < head.position.y);
  const neck = poles.length ? at(0, Math.max(...poles.map((p) => p.y))) : null;
  const read = { pelvis: mid(world(legL), world(legR)), spine: world(torso), chest: shoulderMid, neck, head: world(head) };
  for (const [tag, arm, leg] of [['L', armL, legL], ['R', armR, legR]]) {
    read[`upperArm${tag}`] = world(arm);
    read[`thigh${tag}`] = world(leg);
    read[`forearm${tag}`] = centreOfColour(arm, P.shadeCharcoal);
    read[`shin${tag}`] = centreOfColour(leg, P.shadeCharcoal);
    read[`hand${tag}`] = world(arm.getObjectByName('limb-end'));
    read[`foot${tag}`] = world(leg.getObjectByName('limb-end'));
  }
  return read;
}

/**
 * Where each bone should be, read off the built Warden. The leg is one tilted
 * box and a boot, both gunmetal, so the leg's far end is read off the boot: its
 * front face is the part's furthest-forward vertices, and the box that tilts
 * ends at that face's centre in x and its bottom in y.
 */
function wardenReadings(root) {
  const { chest, head, armL, armR, legL, legR } = root.userData.parts;
  const read = { pelvis: mid(world(legL), world(legR)), spine: world(chest), chest: mid(world(armL), world(armR)), head: world(head) };
  const orange = vertices(chest, (c) => sameColour(c, P.wardenOrange));
  if (orange.length) {
    const box = bounds(orange);
    read.neck = at(box.getCenter(new THREE.Vector3()).x, box.max.y, box.getCenter(new THREE.Vector3()).z);
  } else read.neck = null;
  for (const [tag, arm, leg] of [['L', armL, legL], ['R', armR, legR]]) {
    read[`upperArm${tag}`] = world(arm);
    read[`thigh${tag}`] = world(leg);
    read[`forearm${tag}`] = centreOfColour(arm, P.wardenGunmetal);
    read[`hand${tag}`] = world(arm.getObjectByName('limb-end'));
    const hip = world(leg);
    const all = vertices(leg, () => true);
    const front = bounds(all).min.z;
    const face = bounds(all.filter((v) => v.z < front + 1e-3));
    const end = world(leg.getObjectByName('limb-end'));
    read[`shin${tag}`] = at((hip.x + face.getCenter(new THREE.Vector3()).x) / 2, (hip.y + face.min.y) / 2);
    read[`foot${tag}`] = at(face.getCenter(new THREE.Vector3()).x, end.y);
  }
  return read;
}

/** Clause (b) for one skeleton: the problems, and the bone count. */
function walk(label, bones) {
  const problems = [];
  const byName = new Map();
  for (const b of bones) {
    if (byName.has(b.name)) problems.push(`${label}: bone ${b.name} appears twice`);
    byName.set(b.name, b);
  }
  const roots = bones.filter((b) => b.parent === null);
  if (roots.length !== 1) problems.push(`${label}: ${roots.length} roots (${roots.map((b) => b.name).join(',')}), want one`);
  for (const name of BONE_NAMES) if (!byName.has(name)) problems.push(`${label}: no bone named ${name}`);
  if (bones.length < MIN_BONES) problems.push(`${label}: ${bones.length} bones, want at least ${MIN_BONES}`);
  const reached = new Set();
  for (const b of bones) {
    const trail = new Set();
    let cursor = b;
    while (cursor && !trail.has(cursor.name)) {
      trail.add(cursor.name);
      if (cursor.parent !== null && !byName.has(cursor.parent)) {
        problems.push(`${label}: ${cursor.name}'s parent ${cursor.parent} is not a bone`);
        cursor = null;
        break;
      }
      cursor = cursor.parent === null ? null : byName.get(cursor.parent);
    }
    if (cursor) problems.push(`${label}: ${b.name} is in a cycle through ${cursor.name}`);
    else if (roots.length === 1 && [...trail].pop() === roots[0].name) reached.add(b.name);
  }
  if (roots.length === 1 && reached.size !== bones.length) {
    problems.push(`${label}: ${bones.length - reached.size} bone(s) not reachable from ${roots[0].name}`);
  }
  return problems;
}

/** Clause (a) for one figure: the problems and the worst reading. */
function compare(label, bones, readings) {
  const problems = [];
  let worst = { name: '-', mm: 0 };
  for (const b of bones) {
    const read = readings[b.name];
    if (!read) { problems.push(`(a) ${label}: no reading for ${b.name}`); continue; }
    const mm = Math.hypot(b.position.x - read.x, b.position.y - read.y, b.position.z - read.z) * 1000;
    if (mm > worst.mm) worst = { name: b.name, mm };
    if (mm > TOL * 1000) problems.push(`(a) ${label} ${b.name} ${mm.toFixed(1)}mm off`);
  }
  return { problems, worst };
}

/** The topmost ancestor: the scene the renderer walks, whatever the match calls it. */
function top(object) {
  let o = object;
  while (o.parent) o = o.parent;
  return o;
}

/** Clause (c): the two match figures as drawn, structurally. */
function onScreen(label, mesh) {
  const problems = [];
  let meshes = 0;
  let hulls = 0;
  mesh.traverse((o) => {
    if (o.isMesh) { meshes++; if (o.userData.isOutline) hulls++; }
  });
  if (meshes !== 12 || hulls !== 6) problems.push(`(c) ${label}: ${meshes} meshes, ${hulls} hulls, want 12 and 6`);
  for (const limb of ['armL', 'armR', 'legL', 'legR']) {
    const group = mesh.userData.parts[limb];
    const strangers = group.children.filter((c) => !c.isMesh && c.name !== 'limb-end');
    if (strangers.length || group.children.length !== 2) problems.push(`(c) ${label} ${limb} holds ${group.children.map((c) => c.name || c.type).join(',')}`);
  }
  return problems;
}

export function register(debugTools) {
  debugTools.registerAutoTest({
    id: 'the-skeleton-sits-on-the-joints-the-figures-are-built-on',
    spec: 'Section 4 / O1a',
    name: 'Both figures carry a skeleton as data - one root, no cycle, every bone reachable - each bone within a millimetre of the joint read off the built figure, with nothing added to what is drawn',
    run: async (h) => {
      const shade = buildShadeMesh(null);
      const warden = buildWardenMesh(null);
      const problems = [];
      const shown = [];
      try {
        for (const [label, root, bones, readings] of [
          ['shade', shade, shadeSkeleton(), shadeReadings],
          ['warden', warden, wardenSkeleton(), wardenReadings],
        ]) {
          root.updateMatrixWorld(true);
          const { problems: a, worst } = compare(label, bones, readings(root));
          problems.push(...a, ...walk(label, bones));
          shown.push(`${label} ${bones.length} bones worst ${worst.mm.toFixed(2)}mm ${worst.name}`);
        }
        // (c) The match's own figures, and the scene they stand in.
        // the procedural figure's check: runs in classic until R11 deletes the figure (P27, R10's declared list)
        await inClassic(h, () => {
          const figures = { shade: h.shade && h.shade.mesh, warden: h.warden && h.warden.mesh };
          for (const [label, mesh] of Object.entries(figures)) {
            if (!mesh) { problems.push(`(c) no ${label} in the match`); continue; }
            problems.push(...onScreen(label, mesh));
            let bad = 0;
            top(mesh).traverse((o) => { if (o.isBone || o.isSkinnedMesh) bad++; });
            if (bad) problems.push(`(c) ${bad} Bone/SkinnedMesh in the scene graph above the ${label}`);
          }
        });
      } finally {
        for (const root of [shade, warden]) {
          root.traverse((o) => { if (o.geometry) o.geometry.dispose(); });
          const { body, outline } = root.userData.materials;
          body.dispose();
          outline.dispose();
        }
      }
      return {
        pass: problems.length === 0,
        detail: problems.length
          ? [...problems.slice(0, 5), ...shown].join('; ')
          : `${shown.join('; ')}; hierarchy and scene clean`,
      };
    },
  });
}
