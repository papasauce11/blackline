/**
 * BLACKLINE - entities/rigclothes.js
 *
 * Clothes for the real figures (R16, D146, P27): paint, and nothing else. The
 * mannequins are bare and untextured; the Shade's jacket and the Warden's vest
 * are colours written into a per-vertex `color` attribute on the figure's own
 * skinned geometry, so the silhouette, the skinning and every pose are exactly
 * what they were and no clip, ragdoll or hull has anything new to carry.
 *
 * **A vertex is dressed by the bone that owns it**: the bone with the greatest
 * skin weight (the rule `headgear.js` fits the head by), named through the
 * mesh's own skeleton, and the bone's name picks a zone by pattern (`ZONES`).
 * Quaternius's rig names the same in both files, so one table serves both
 * figures and the config says only which colour each zone is.
 *
 * **Once per file.** `cloneModel` shares the loaded file's geometry between its
 * clones, so the attribute is written once and a second figure from the same
 * file finds it done (`userData.rigClothes` is the colours it was painted
 * with). The procedural figures never come here: a figure with no `clothing`
 * is not touched.
 *
 * **The body's tint is white once it is dressed** (rigfigure.js): the colour on
 * the vertex is the colour on the screen, and the tint the bare body took
 * (the Shade's teal, the Warden's orange) is the `bare` zone - the neck and the
 * head, which the hood and the helmet cover - and is handed to the headgear so it
 * looks as it always did.
 *
 * Layering (Section 3.1): three only.
 */

import * as THREE from 'three';

/** Bone-name pattern to zone, first match wins; a bone no row names (root, the neck, the head) is `bare`. */
export const ZONES = [
  [/^(hand|index|middle|pinky|ring|thumb)_/, 'glove'],
  [/^(calf|foot|ball)_/, 'boot'],
  [/^(thigh_|pelvis$)/, 'hip'],
  [/^(spine|clavicle)/, 'torso'],
  [/^(upperarm|lowerarm)_/, 'arm'],
];

/** The zone a bone's name falls in. */
export function zoneOfBone(name) {
  for (const [pattern, zone] of ZONES) if (pattern.test(name)) return zone;
  return 'bare';
}

const _colour = new THREE.Color();

/**
 * Paint every skinned mesh's geometry from its bones. `clothing` is zone -> hex;
 * `bare` is the hex the unclothed zones keep. Returns nothing; a geometry already
 * painted in these colours is left alone.
 * @param {THREE.SkinnedMesh[]} meshes
 * @param {Object<string, number>} clothing
 * @param {number} bare
 */
export function paintFromBones(meshes, clothing, bare) {
  const colours = { ...clothing, bare };
  const key = JSON.stringify(colours);
  const linear = {};
  for (const [zone, hex] of Object.entries(colours)) linear[zone] = _colour.setHex(hex).toArray();
  for (const mesh of meshes) {
    const geometry = mesh.geometry;
    if (geometry.userData.rigClothes === key) continue;
    const { skinIndex, skinWeight } = geometry.attributes;
    const zoneOfSlot = mesh.skeleton.bones.map((bone) => zoneOfBone(bone.name));
    const paint = new Float32Array(skinIndex.count * 3);
    for (let i = 0; i < skinIndex.count; i++) {
      let top = 0;
      for (let k = 1; k < 4; k++) if (skinWeight.getComponent(i, k) > skinWeight.getComponent(i, top)) top = k;
      const rgb = linear[zoneOfSlot[skinIndex.getComponent(i, top)]] ?? linear.bare;
      paint.set(rgb, i * 3);
    }
    geometry.setAttribute('color', new THREE.BufferAttribute(paint, 3));
    geometry.userData.rigClothes = key;
  }
}
