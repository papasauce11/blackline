/**
 * BLACKLINE - tests/syntheticrig.js
 *
 * A small skinned humanoid built in code (R1a, D139): no model file exists
 * until Josh approves the CC0 downloads, and the rigged-figure driver has to
 * be proved before one does. Eight bones named as a humanoid rig names them
 * (hips, spine, head, upperarm_l/r, hand_r, thigh_l/r), a box for each part
 * as ONE SkinnedMesh with every vertex weighted rigidly to its bone, and one
 * `AnimationClip` per distinct clip name the config's clip map holds.
 *
 * Every clip holds `hand_r` at its own angle about x - `clipAngle(i)` - so
 * the clip that is playing can be read off a bone's pose as well as off the
 * mixer, and a crossfade reads as an angle between two clips'. A clip that
 * moves nothing could not tell a state from its neighbour.
 *
 * Test-only: nothing in src/ outside tests/ imports it.
 */

import * as THREE from 'three';

/** Radians the i-th clip turns `hand_r` about x. Spaced wider than any wobble a blend adds. */
export const clipAngle = (index) => 0.25 * (index + 1);

/** [bone, parent, local position] and the boxes ([bone, centre, size]) in the bind pose, metres, feet at y 0. */
const BONES = [
  ['hips', null, [0, 0.9, 0]],
  ['spine', 'hips', [0, 0.1, 0]],
  ['head', 'spine', [0, 0.5, 0]],
  ['upperarm_l', 'spine', [-0.3, 0.4, 0]],
  ['upperarm_r', 'spine', [0.3, 0.4, 0]],
  ['hand_r', 'upperarm_r', [0, -0.5, 0]],
  ['thigh_l', 'hips', [-0.1, 0, 0]],
  ['thigh_r', 'hips', [0.1, 0, 0]],
];
const BOXES = [
  ['spine', [0, 1.25, 0], [0.4, 0.5, 0.25]],
  ['head', [0, 1.7, 0], [0.3, 0.4, 0.3]],
  ['upperarm_l', [-0.3, 1.15, 0], [0.1, 0.5, 0.1]],
  ['upperarm_r', [0.3, 1.15, 0], [0.1, 0.5, 0.1]],
  ['hand_r', [0.3, 0.8, 0], [0.12, 0.2, 0.12]],
  ['thigh_l', [-0.1, 0.45, 0], [0.14, 0.9, 0.14]],
  ['thigh_r', [0.1, 0.45, 0], [0.14, 0.9, 0.14]],
];

function skinnedGeometry(boneIndex) {
  const positions = [];
  const normals = [];
  const indices = [];
  const skinIndex = [];
  for (const [bone, [cx, cy, cz], [sx, sy, sz]] of BOXES) {
    const box = new THREE.BoxGeometry(sx, sy, sz);
    const base = positions.length / 3;
    const p = box.attributes.position;
    for (let i = 0; i < p.count; i++) {
      positions.push(p.getX(i) + cx, p.getY(i) + cy, p.getZ(i) + cz);
      skinIndex.push(boneIndex.get(bone), 0, 0, 0);
    }
    normals.push(...box.attributes.normal.array);
    for (const i of box.index.array) indices.push(i + base);
    box.dispose();
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geometry.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(skinIndex, 4));
  geometry.setAttribute('skinWeight', new THREE.Float32BufferAttribute(skinIndex.map((_, i) => (i % 4 === 0 ? 1 : 0)), 4));
  geometry.setIndex(indices);
  return geometry;
}

/**
 * The figure and its clips.
 * @param {string[]} clipNames the distinct clip names, in order: clip i holds the hand at `clipAngle(i)`
 * @returns {{ scene: THREE.Group, animations: THREE.AnimationClip[], geometry: THREE.BufferGeometry, material: THREE.Material }}
 */
export function buildSyntheticFigure(clipNames) {
  const scene = new THREE.Group();
  const bones = BONES.map(([name, , position]) => {
    const bone = new THREE.Bone();
    bone.name = name;
    bone.position.set(...position);
    return bone;
  });
  const byName = new Map(bones.map((b) => [b.name, b]));
  BONES.forEach(([name, parent]) => { if (parent) byName.get(parent).add(byName.get(name)); });
  scene.add(bones[0]);
  scene.updateMatrixWorld(true);

  const geometry = skinnedGeometry(new Map(bones.map((b, i) => [b.name, i])));
  const material = new THREE.MeshStandardMaterial({ color: 0x888888 });
  const mesh = new THREE.SkinnedMesh(geometry, material);
  mesh.name = 'synthetic-body';
  scene.add(mesh);
  mesh.bind(new THREE.Skeleton(bones));

  const animations = clipNames.map((name, index) => {
    const q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), clipAngle(index));
    const track = new THREE.QuaternionKeyframeTrack('hand_r.quaternion', [0, 1], [q.x, q.y, q.z, q.w, q.x, q.y, q.z, q.w]);
    return new THREE.AnimationClip(name, 1, [track]);
  });
  return { scene, animations, geometry, material };
}

/** The angle about x a quaternion turns, in radians: what a clip's pose reads as. */
export function angleOf(q) {
  return 2 * Math.atan2(q.x, q.w);
}
