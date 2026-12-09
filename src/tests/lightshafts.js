/**
 * BLACKLINE - tests/lightshafts.js
 *
 * AUTO suite (R17, D146, spec 20.37): the real look draws a faint shaft of lit
 * fog under each lamp, and a lamp that is not shining has none. Read on the
 * current map, from the module's own records and the instance buffers it draws
 * from (not from what it meant to write):
 *
 * (a) in `classic` there is no shaft mesh in the scene at all, and the module
 *     holds no shaft;
 * (b) under `real` there is one shaft for each lamp on the map, the mesh is in
 *     the scene, each shaft stands at its lamp's position with its base on a
 *     floor below it, its base radius is the stated fraction of the lamp's
 *     real reach (the classic distance, read here before the look moved, times
 *     lookatmos.js's reach scale) and no more than the cap, and each reads
 *     strength 1 at the intensity the look drew the lamp at;
 * (c) a lamp's light zeroed reads strength 0 and its instance scaled to
 *     nothing, and the drawn intensity put back reads 1 again - the shaft
 *     follows the live light, not the record (what `lit-pools...` does to read
 *     a floor by its ambient alone);
 * (d) a lamp broken through the game's own path has no shaft, and put back the
 *     way `light-break-is-permanent` does, with the intensity it was drawn at,
 *     has it again;
 * (e) the mesh is one draw call (the count with it shown, less the count with it
 *     hidden, through one frame each at the preset's ratio), casts no shadow
 *     and receives none, and is additive, transparent and not depth-written;
 * (f) `classic` again leaves no shaft mesh in the scene.
 *
 * It ends in the look it found, whatever threw, with every lamp as it found it.
 *
 * **The breaks to make:** in lightshafts.js, `const strength = strengthOf(shaft.record);`
 * as `const strength = 1;` leaves a shot-out lamp's shaft lit and reds (c) and
 * (d); `map.root.remove(handle.mesh);` deleted from `remove` leaves the mesh in
 * the scene in classic and reds (a) and (f).
 *
 * Registered from tests/index.js. Nothing here imports main.js (Section 3.1).
 */

import * as THREE from 'three';
import { CONFIG } from '../config.js';
import { look, setLook } from '../look.js';
import { reachScaleOf } from '../lookatmos.js';
import { RADIUS_CAP, RADIUS_FRACTION } from '../lightshafts.js';
import { QUALITY_FALLBACK, pixelRatioNow } from '../quality.js';
import { createLens } from './pixels.js';

const READ_AT = () => pixelRatioNow(undefined, QUALITY_FALLBACK);
/** A radius or a position agrees within a millimetre. */
const EPSILON = 0.001;

/** Every shaft mesh in the scene: what `classic` must leave none of. */
function shaftMeshes(scene) {
  const found = [];
  scene.traverse((node) => { if (node.userData && node.userData.isLookShaft) found.push(node); });
  return found;
}

/** The scale an instance is drawn at, read from its matrix. */
function drawnScale(mesh, index) {
  const matrix = new THREE.Matrix4();
  mesh.getMatrixAt(index, matrix);
  return new THREE.Vector3().setFromMatrixScale(matrix);
}

/** The draw calls the shaft mesh adds to one frame seen from beside its first shaft. */
function drawCalls(h, mesh, shaft) {
  const lens = createLens(h, { pixelRatio: READ_AT() });
  try {
    const at = shaft.position;
    lens.look({ x: at.x + 3, y: at.y - shaft.height / 2, z: at.z }, { x: at.x, y: at.y - shaft.height / 2, z: at.z });
    mesh.visible = false;
    lens.renderOnly();
    const hidden = h.renderer.info.render.calls;
    mesh.visible = true;
    lens.renderOnly();
    return h.renderer.info.render.calls - hidden;
  } finally {
    mesh.visible = true;
    lens.restore();
  }
}

export function register(debugTools) {
  debugTools.registerAutoTest({
    id: 'the-real-look-draws-a-shaft-under-each-lamp-and-a-dead-lamp-has-none',
    spec: 'Section 20.37 (R17, D146)',
    name: 'Under the real look each lamp has one faint shaft under it at a stated fraction of its real reach, a lamp zeroed or shot out has none and has it back when restored, the shafts are one draw call that casts no shadow, and classic leaves none in the scene',
    run: (h) => {
      const problems = [];
      const readings = [];
      const shafts = h.map.lookShafts;
      if (!shafts) return { pass: false, detail: `${h.map.id}: the map has no lookShafts (boot did not install lightshafts.js)` };
      const was = look();
      if (was !== 'classic') setLook('classic');
      const lamps = h.map.lights;
      const classicReach = new Map(lamps.map((record) => [record, record.light.distance]));
      const foundBroken = lamps.map((record) => record.broken);

      // (a) classic.
      if (shaftMeshes(h.scene).length) problems.push('classic has a shaft mesh in the scene');
      if (shafts.shafts.length) problems.push(`classic holds ${shafts.shafts.length} shaft(s)`);

      let lamp = null;
      let drawn = 0;
      try {
        setLook('real');
        const meshes = shaftMeshes(h.scene);
        const mesh = shafts.mesh;
        if (!mesh || meshes.length !== 1 || meshes[0] !== mesh) problems.push(`the real look has ${meshes.length} shaft mesh(es) in the scene, want the module's one`);
        const unbroken = lamps.filter((record) => !record.broken);
        if (!mesh || !unbroken.length) {
          problems.push(unbroken.length ? 'no shaft mesh to read' : 'no unbroken lamp to test');
        } else {
          // (b) one at each lamp.
          const rows = shafts.shafts;
          if (rows.length !== unbroken.length) problems.push(`${rows.length} shaft(s) for ${unbroken.length} unbroken lamp(s)`);
          let worst = 0;
          for (const record of unbroken) {
            const at = rows.findIndex((s) => s.record === record);
            if (at < 0) { problems.push(`lamp ${record.tag} has no shaft`); continue; }
            const shaft = rows[at];
            if (shaft.position.distanceTo(record.position) > EPSILON) problems.push(`lamp ${record.tag}: the shaft stands ${shaft.position.distanceTo(record.position).toFixed(3)}m from it`);
            const want = Math.min(RADIUS_CAP, RADIUS_FRACTION * classicReach.get(record) * reachScaleOf(h.map.id, record));
            if (Math.abs(shaft.radius - want) > EPSILON) problems.push(`lamp ${record.tag}: base radius ${shaft.radius.toFixed(3)}m, the rule says ${want.toFixed(3)}m`);
            if (shaft.radius > RADIUS_CAP + EPSILON) problems.push(`lamp ${record.tag}: base radius ${shaft.radius.toFixed(2)}m is over the ${RADIUS_CAP}m cap`);
            if (!(shaft.height > 0) || shaft.floorY > record.position.y || Math.abs(record.position.y - shaft.height - shaft.floorY) > EPSILON) problems.push(`lamp ${record.tag}: base at ${shaft.floorY.toFixed(2)}m under a lamp at ${record.position.y.toFixed(2)}m, height ${shaft.height.toFixed(2)}m`);
            const scale = drawnScale(mesh, at);
            if (Math.abs(scale.x - shaft.radius) > EPSILON || Math.abs(scale.y - shaft.height) > EPSILON) problems.push(`lamp ${record.tag}: the instance is drawn ${scale.x.toFixed(2)} x ${scale.y.toFixed(2)}m, the record says ${shaft.radius.toFixed(2)} x ${shaft.height.toFixed(2)}m`);
            if (shaft.strength !== 1) problems.push(`lamp ${record.tag}: strength ${shaft.strength} at the intensity it is drawn at`);
            worst = Math.max(worst, shaft.radius);
          }
          readings.push(`${rows.length} shaft(s), widest base ${worst.toFixed(2)}m (cap ${RADIUS_CAP}m)`);

          // (c) the live light, not the record.
          const target = unbroken[0];
          const index = rows.findIndex((s) => s.record === target);
          const row = rows[index];
          drawn = target.light.intensity;
          lamp = target;
          lamp.light.intensity = 0;
          shafts.refresh();
          if (row.strength !== 0 || drawnScale(mesh, index).y !== 0) problems.push(`lamp ${lamp.tag} at intensity 0 still has a shaft (strength ${row.strength}, ${drawnScale(mesh, index).y.toFixed(2)}m tall)`);
          lamp.light.intensity = drawn;
          shafts.refresh();
          if (row.strength !== 1 || Math.abs(drawnScale(mesh, index).y - row.height) > EPSILON) problems.push(`lamp ${lamp.tag} put back at ${drawn.toFixed(2)} has no shaft again (strength ${row.strength})`);

          // (d) shot out, through the game's own path.
          h.map.breakLight(lamp.lightId);
          shafts.refresh();
          if (!lamp.broken) problems.push(`lamp ${lamp.tag} did not break`);
          if (row.strength !== 0 || drawnScale(mesh, index).y !== 0) problems.push(`broken lamp ${lamp.tag} still has a shaft (strength ${row.strength}, ${drawnScale(mesh, index).y.toFixed(2)}m tall)`);
          lamp.broken = false;
          lamp.light.intensity = drawn;
          lamp.glassMaterial.color.set(CONFIG.palette.lightWarm);
          shafts.refresh();
          if (row.strength !== 1) problems.push(`lamp ${lamp.tag} put back has strength ${row.strength}, want 1`);
          readings.push(`lamp ${lamp.tag}: strength 1 -> 0 at intensity 0 -> 1, 0 broken -> 1 put back`);

          // (e) one draw call, no shadow, additive and not written to depth.
          const calls = drawCalls(h, mesh, rows[0]);
          if (calls !== 1) problems.push(`the shafts add ${calls} draw call(s), want 1`);
          if (mesh.castShadow || mesh.receiveShadow) problems.push('the shaft mesh casts or receives shadow');
          const material = mesh.material;
          if (material.blending !== THREE.AdditiveBlending || !material.transparent || material.depthWrite || !material.depthTest) problems.push('the shaft material is not additive, transparent, depth-tested and not depth-written');
          readings.push(`${calls} draw call(s)`);
        }
      } catch (error) {
        problems.push(`threw: ${error && error.message ? error.message : error}`);
      } finally {
        // Every lamp as it was found, then the look.
        if (lamp) {
          lamp.broken = foundBroken[lamps.indexOf(lamp)];
          lamp.light.intensity = drawn;
        }
        setLook('classic');
        // (f) classic again.
        if (shaftMeshes(h.scene).length) problems.push('classic again has a shaft mesh in the scene');
        if (shafts.shafts.length) problems.push('classic again holds shafts');
        if (was !== 'classic') setLook(was);
      }

      return { pass: problems.length === 0, detail: problems.length ? problems.join('; ') : readings.join('; ') };
    },
  });
}
