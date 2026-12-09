/**
 * BLACKLINE - entities/headgear.js
 *
 * The Shade's hood and the Warden's helmet on the real figures' heads (R1c,
 * D139, D142, P27). The procedural figures carry their identity on the head;
 * the mannequins are bald, and Section 4.2's visibility read lives in ONE
 * material per figure, so the headgear is drawn in that material and hulled
 * with that outline: the tint and the rim reach it exactly as they reach the
 * body, and detection knows nothing of it.
 *
 * **It is fitted, not guessed.** `wearHeadgear` reads the head off the skinned
 * vertices the head bone owns (the bone with the greatest weight on a vertex
 * owns it), in the bind pose and the root's frame: their height is the head's
 * width is the skull's. **The fit is on width and the crown, not on height**:
 * the bone's vertices run down into the neck, so their height is a head and a
 * half (the first fit scaled by it and drew a fishbowl, 17-30cm over the
 * skull), and the procedural shapes are drawn wider than the head they cover.
 * So the mesh's own geometry is measured and scaled to `spec.fit` times the
 * head's width, and seated with its crown `spec.lift` above the skull's top
 * (the highest vertex the bone owns); `CONFIG.look.*.headgear` is the trim on
 * that. The seat is then written in the BONE's space (the inverse of the
 * bone's pose in the root, whatever scale and axes the file gave it), so the
 * mesh is a child of the bone and follows the head through every clip.
 *
 * One mesh and its hull per figure, so two draw calls. It lives under the
 * figure's root, which the rig's `apply` takes off the mesh in classic, so it
 * leaves the procedural figure's graph with the rig; `figure.gear` is what
 * `figure.dispose` frees (the geometry only - the materials are the figure's).
 *
 * Layering (Section 3.1): three only; the builders come from the callers.
 */

import * as THREE from 'three';

const _vertex = new THREE.Vector3();

/**
 * Build the headgear with `build(body, outline)` and put it on the bone
 * `spec.bone` of `figure`. Returns the mesh, or null (and builds nothing that
 * leaks) when the figure has no such bone or the bone owns no vertex.
 * @param {ReturnType<typeof import('./rigfigure.js').createRigFigure>} figure
 * @param {(body: THREE.Material, outline: THREE.Material) => THREE.Mesh} build
 * @param {{bone: string, offset: {x: number, y: number, z: number}, rotation: {x: number, y: number, z: number}, scale: number, fit: number, lift: number}} spec
 */
export function wearHeadgear(figure, build, spec) {
  const bone = figure.bone(spec.bone);
  if (!bone) return null;
  const root = figure.root;
  root.updateMatrixWorld(true);
  const toRoot = root.matrixWorld.clone().invert();

  const head = new THREE.Box3();
  figure.model.traverse((mesh) => {
    if (!mesh.isSkinnedMesh || mesh.userData.isOutline) return;
    const slot = mesh.skeleton.bones.indexOf(bone);
    const { skinIndex, skinWeight } = mesh.geometry.attributes;
    if (slot < 0 || !skinIndex) return;
    mesh.skeleton.update();
    for (let i = 0; i < skinIndex.count; i++) {
      let top = 0;
      for (let k = 1; k < 4; k++) if (skinWeight.getComponent(i, k) > skinWeight.getComponent(i, top)) top = k;
      if (skinIndex.getComponent(i, top) !== slot) continue;
      mesh.getVertexPosition(i, _vertex);
      head.expandByPoint(_vertex.applyMatrix4(mesh.matrixWorld).applyMatrix4(toRoot));
    }
  });
  if (head.isEmpty()) return null;

  const gear = build(figure.materials.body, figure.materials.outline);
  const size = head.getSize(new THREE.Vector3());
  const width = Math.max(size.x, size.z);
  // The shape's own extent: the mesh's geometry, not its hull, in its own frame (the seat's
  // rotation is about the vertical, so width and crown survive it).
  gear.geometry.computeBoundingBox();
  const own = gear.geometry.boundingBox;
  const ownWidth = Math.max(own.max.x - own.min.x, own.max.z - own.min.z);
  const scale = spec.scale * spec.fit * width / ownWidth;
  const centre = head.getCenter(new THREE.Vector3()).add(new THREE.Vector3(spec.offset.x, spec.offset.y, spec.offset.z).multiplyScalar(scale));
  centre.y = head.max.y + spec.lift - own.max.y * scale + spec.offset.y * scale;
  const seat = new THREE.Matrix4().compose(
    centre,
    new THREE.Quaternion().setFromEuler(new THREE.Euler(spec.rotation.x, spec.rotation.y, spec.rotation.z)),
    new THREE.Vector3(scale, scale, scale),
  );
  // Root space to bone space: the bone's pose in the root is undone, so the seat is what a child of the bone says.
  const boneInRoot = toRoot.clone().multiply(bone.matrixWorld);
  seat.premultiply(boneInRoot.invert());
  seat.decompose(gear.position, gear.quaternion, gear.scale);

  // A dressed body reads vertex colour and its tint is white (rigclothes.js): the gear is painted the one
  // flat colour the tint gave it, so it looks as it did on the bare body.
  if (figure.gearTint) {
    const count = gear.geometry.attributes.position.count;
    const flat = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) figure.gearTint.toArray(flat, i * 3);
    gear.geometry.setAttribute('color', new THREE.BufferAttribute(flat, 3));
  }
  gear.userData.isHeadgear = true;
  gear.userData.fit = { head: width, scale, skullTop: head.max.y };
  gear.castShadow = true;
  bone.add(gear);
  figure.gear.push(gear);
  return gear;
}
