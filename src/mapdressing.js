/**
 * BLACKLINE - mapdressing.js
 *
 * The real look's set dressing (R15, D139, D146, spec 20.37): pipes and cables
 * along the walls, trays under the ceilings, a rose and a cord at every lamp,
 * sign and hazard plates, paper and grime on the floors. D146 asks for
 * "believable and immersive, a mix of real and fiction, not a simulation",
 * dark and gritty, so it is a few flat dark things in the map's own palette's
 * mood, drawn procedurally - no file, no fetch - and nothing that can be seen
 * to be a body.
 *
 * It collides with nothing and a body walks through where it hangs, because
 * a model is a picture of a body and this is a picture of nothing: where it
 * may stand is `mapdressingplan.js`'s, a function of the collision boxes that
 * keeps it on a face or a floor and off every route, site, vent mouth and
 * read the checks take. Here it is only drawn: one `InstancedMesh` for each
 * of seven kinds, so the whole costs seven draw calls, none of which casts or
 * receives a shadow (the one key light's casters, and the shadow edges the
 * checks read across them, are the ones they were).
 *
 * Nothing is built in `classic`: the plan is made the first time `real` is on
 * and kept (the map's boxes do not change), the geometries and the materials
 * are made once, and `classic` takes the group out and frees only the instance
 * buffers, so a page that never asks for the real look is byte-identical.
 * Subscribes with `onLook`, as every Block R module does (P27).
 *
 * Layering (Section 3.1): three, look.js and the plan; a view-layer module.
 */

import * as THREE from 'three';
import { lookIsReal, onLook } from './look.js';
import { planDressing } from './mapdressingplan.js';

const NAME = 'look-dressing';

/** Each kind's two colours (a placement's `tone` picks between them): dark greys, rust, faded yellow and black. */
const KINDS = {
  pipe: { shape: 'cyl', colours: [0x3a3c3e, 0x5a3b2a] },
  cable: { shape: 'cyl', colours: [0x161616, 0x2a2a28] },
  tray: { shape: 'box', colours: [0x2c2e30, 0x45423c] },
  sign: { shape: 'box', colours: [0x34414a, 0x4f5a58] },
  hazard: { shape: 'box', colours: [0xb8a860, 0xd0c070], hazard: true },
  litter: { shape: 'box', colours: [0x4e4c44, 0x66625a] },
  grime: { shape: 'box', colours: [0x141414, 0x242220] },
};

/** A faded diagonal hazard stripe, drawn here: yellow and black bands, 16 texels square, no file. */
function hazardTexture() {
  const size = 16;
  const data = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const yellow = ((x + y) % 8) < 4;
      const at = (y * size + x) * 4;
      data[at] = yellow ? 255 : 38;
      data[at + 1] = yellow ? 232 : 36;
      data[at + 2] = yellow ? 140 : 32;
      data[at + 3] = 255;
    }
  }
  const texture = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.magFilter = THREE.NearestFilter;
  texture.minFilter = THREE.NearestFilter;
  texture.needsUpdate = true;
  return texture;
}

/** A placement's instance matrix: the unit box or cylinder, scaled, turned to its axis and yaw, then put at its centre. */
function matrixOf(placement, target) {
  const [cx, cy, cz] = placement.centre;
  const [sx, sy, sz] = placement.size;
  const at = new THREE.Matrix4().makeTranslation(cx, cy, cz);
  if (placement.shape === 'cyl') {
    // The unit cylinder stands on y with radius 1 and length 1; scale in its own frame, then lay it down.
    const lay = new THREE.Matrix4();
    if (placement.axis === 'x') lay.makeRotationZ(Math.PI / 2);
    else if (placement.axis === 'z') lay.makeRotationX(Math.PI / 2);
    return target.copy(at).multiply(lay).multiply(new THREE.Matrix4().makeScale(sx, sy, sz));
  }
  const turn = new THREE.Matrix4().makeRotationY(placement.yaw || 0);
  return target.copy(at).multiply(turn).multiply(new THREE.Matrix4().makeScale(sx, sy, sz));
}

/**
 * @param {object} root
 * @param {import('./mapkit.js').GameMap} root.map the map whose boxes decide where it goes
 * @returns {{ kinds: Record<string, { mesh: THREE.InstancedMesh, count: number }>, count: number,
 *   plan: () => object[], dispose: () => void }}
 *   `kinds` is live: one record a kind with instances, empty in `classic`
 */
export function installLookDressing({ map }) {
  const handle = { kinds: {}, count: 0, plan: () => placements || [], dispose: () => {} };
  let placements = null;
  let group = null;
  let shared = null;

  /** Geometry and materials, made once and kept across looks. */
  const resources = () => {
    if (shared) return shared;
    const box = new THREE.BoxGeometry(1, 1, 1);
    const cylinder = new THREE.CylinderGeometry(1, 1, 1, 8, 1, false);
    const stripe = hazardTexture();
    const materials = {};
    for (const [kind, spec] of Object.entries(KINDS)) {
      materials[kind] = new THREE.MeshLambertMaterial({ color: 0xffffff, map: spec.hazard ? stripe : null });
      // A thing lying on a floor sits two millimetres up; the depth buffer would shimmer it without a nudge toward the camera.
      if (spec.shape === 'box' && (kind === 'litter' || kind === 'grime')) {
        materials[kind].polygonOffset = true;
        materials[kind].polygonOffsetFactor = -2;
        materials[kind].polygonOffsetUnits = -2;
      }
    }
    shared = { box, cylinder, materials };
    return shared;
  };

  const add = () => {
    if (group) return;
    if (!placements) placements = planDressing(map);
    const { box, cylinder, materials } = resources();
    group = new THREE.Group();
    group.name = NAME;
    group.userData.isLookDressing = true;
    const colour = new THREE.Color();
    const matrix = new THREE.Matrix4();
    for (const kind of Object.keys(KINDS)) {
      const of = placements.filter((p) => p.kind === kind);
      if (!of.length) continue;
      const mesh = new THREE.InstancedMesh(KINDS[kind].shape === 'cyl' ? cylinder : box, materials[kind], of.length);
      mesh.name = `${NAME}-${kind}`;
      mesh.userData.isLookDressing = true;
      mesh.castShadow = false;
      mesh.receiveShadow = false;
      // The instances span the map; a bounding sphere over all of them is in view from almost anywhere, so say so and draw the same count every frame.
      mesh.frustumCulled = false;
      const [dark, light] = KINDS[kind].colours;
      of.forEach((placement, i) => {
        mesh.setMatrixAt(i, matrixOf(placement, matrix));
        mesh.setColorAt(i, colour.setHex(dark).lerp(new THREE.Color(light), placement.tone));
      });
      mesh.instanceMatrix.needsUpdate = true;
      mesh.instanceColor.needsUpdate = true;
      group.add(mesh);
      handle.kinds[kind] = { mesh, count: of.length };
      handle.count += of.length;
    }
    map.root.add(group);
  };

  const remove = () => {
    if (!group) return;
    map.root.remove(group);
    // The geometry and the materials are kept for the next `real`; only the instance buffers are this group's.
    for (const mesh of group.children) mesh.dispose();
    group = null;
    for (const kind of Object.keys(handle.kinds)) delete handle.kinds[kind];
    handle.count = 0;
  };

  if (lookIsReal()) add();
  const off = onLook((name) => (name === 'real' ? add() : remove()));
  handle.dispose = () => {
    off();
    remove();
    if (shared) {
      shared.box.dispose();
      shared.cylinder.dispose();
      for (const material of Object.values(shared.materials)) material.dispose();
      shared.materials.hazard.map.dispose();
      shared = null;
    }
  };
  return handle;
}
