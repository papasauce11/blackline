/**
 * BLACKLINE - lightshafts.js
 *
 * The real look's light in the fog (R17, D146, spec 20.37): a faint cone of lit
 * air under each lamp the map has. The fog is there (lookatmos.js); a lamp
 * standing in it with no light in the air around it is a bulb and a pool, and a
 * lamp in haze is a shaft. A styling detail - believable, a mix of real and
 * fiction - and no more: it draws, it casts no shadow, it is no collision and
 * no light, so nothing a body, a sightline or the meter reads moves with it.
 *
 * One `InstancedMesh` a map, one draw call. Each shaft is an open cone, its
 * apex at the lamp and its base on the floor under it (a downward probe against
 * the collision boxes; the lamp's own height over the ground where nothing is
 * under it), its base radius `RADIUS_FRACTION` of the lamp's real reach and
 * never over `RADIUS_CAP`: a lamp's pool is metres wide, a shaft is not meant to
 * be, and on a software rasteriser a wide additive cone is overdraw by the
 * pixel (P18). Additive, transparent, depth-tested and not depth-written, so a
 * body in front of it is not painted over and a shaft never hides one; fog on,
 * so the far ones thin as everything does. The fade is a vertex colour,
 * brightest at the lamp and nothing at the floor, so no hard edge stands where
 * the cone meets a floor.
 *
 * **Brightness follows the live light, not the record.** Each frame (the frame
 * clock - a shot-out lamp is dark the moment the frame draws, not on the next
 * fixed step) a shaft's strength is the lamp's `light.intensity` over what the
 * real look draws that lamp at (`record.intensity` times lookatmos.js's scale),
 * clamped 0..1. A broken lamp is 0 and so is its shaft; a check that zeroes a
 * light to read the floors by their ambient alone sees no shaft either. A shaft
 * at 0 is also scaled to nothing, not left to blend to black at some cost.
 *
 * `classic` creates nothing and changes nothing: the mesh is made when `real`
 * comes and taken out of the scene when it goes, and nothing here is read from
 * a map until then.
 *
 * Layering (Section 3.1): three, look.js and lookatmos.js's two scale rules; a
 * view-layer module. The emitter's `frame:begin` is how it keeps time.
 */

import * as THREE from 'three';
import { lookIsReal, onLook } from './look.js';
import { lampScaleOf, reachScaleOf } from './lookatmos.js';

/** A shaft's base radius is this fraction of the lamp's real reach, metres per metre... */
export const RADIUS_FRACTION = 0.12;
/** ...and never over this, metres: narrow is the point, and the overdraw is what costs. */
export const RADIUS_CAP = 1.6;
/** The apex's own radius, metres: the fixture's glass is 0.19, so the cone starts about as wide as it. */
const APEX_RADIUS = 0.12;
/** Where the shaft is brightest, as the material's opacity. Measured against the pool checks' margins (R17). */
export const PEAK_OPACITY = 0.06;
/** A shaft under this long is not drawn: a lamp on the floor has no air under it. */
const MIN_LENGTH = 0.5;
/** How far a box's top may stand above the lamp and still be the floor under it, metres: a rail at the fixture's own height is not a roof. */
const ABOVE_LAMP = 0.05;

const NAME = 'look-shafts';

/** The unit cone: apex at y = 0 pointing up, base at y = -1, with a vertex colour of 1 at the apex and 0 at the base. */
function coneGeometry() {
  const geometry = new THREE.CylinderGeometry(APEX_RADIUS, 1, 1, 14, 1, true);
  geometry.translate(0, -0.5, 0);
  const position = geometry.getAttribute('position');
  const colors = new Float32Array(position.count * 3);
  for (let i = 0; i < position.count; i++) {
    const fade = 1 + position.getY(i); // y is 0 at the apex, -1 at the base
    colors.fill(fade, i * 3, i * 3 + 3);
  }
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  return geometry;
}

/** The highest top face under (x, z) that is not above `y`: the floor a lamp's light reaches, or null where nothing stands. */
function floorUnder(collision, x, y, z) {
  let floor = null;
  const hits = collision.query({ x, y: y - 60, z }, { x, y, z });
  for (const box of hits) {
    if (!box.solid || box.vent) continue;
    if (x < box.min.x || x > box.max.x || z < box.min.z || z > box.max.z) continue;
    if (box.max.y > y + ABOVE_LAMP) continue;
    if (floor === null || box.max.y > floor) floor = box.max.y;
  }
  return floor;
}

/**
 * @param {object} root
 * @param {import('./mapkit.js').GameMap} root.map the map whose lamps (`map.lights`) the shafts stand under
 * @param {string} root.mapId which map's numbers (lookatmos.js's scale rules)
 * @param {object} root.emitter the game's, for `frame:begin`
 * @returns {{ shafts: object[], mesh: THREE.InstancedMesh|null, refresh: () => void, dispose: () => void }}
 *   `shafts` is live: one `{ record, radius, height, floorY, strength }` per lamp, empty in `classic`;
 *   `refresh` is what each frame runs, for a check that wants the reading now
 */
export function installLookShafts({ map, mapId, emitter }) {
  const handle = { shafts: [], mesh: null, refresh: () => {}, dispose: () => {} };
  const colour = new THREE.Color();
  const matrix = new THREE.Matrix4();
  const place = new THREE.Vector3();
  const scale = new THREE.Vector3();
  const noTurn = new THREE.Quaternion();
  let material = null;
  let geometry = null;

  const drawnIntensity = (record) => record.intensity * lampScaleOf(mapId, record);
  const strengthOf = (record) => {
    const drawn = drawnIntensity(record);
    return drawn > 0 ? Math.min(1, Math.max(0, record.light.intensity / drawn)) : 0;
  };

  const refresh = () => {
    const mesh = handle.mesh;
    if (!mesh) return;
    let moved = false;
    handle.shafts.forEach((shaft, i) => {
      const strength = strengthOf(shaft.record);
      const tint = shaft.record.light.color;
      // A shaft in the air of a lamp that is not shining is scaled to nothing, not left a black cone.
      const key = strength > 0 ? strength : 0;
      if (shaft.strength === key && shaft.tint === tint.getHex()) return;
      shaft.strength = key;
      shaft.tint = tint.getHex();
      place.set(shaft.position.x, shaft.position.y - shaft.height / 2, shaft.position.z);
      if (key > 0) scale.set(shaft.radius, shaft.height, shaft.radius);
      else scale.set(0, 0, 0);
      mesh.setMatrixAt(i, matrix.compose(place, noTurn, scale));
      mesh.setColorAt(i, colour.copy(tint).multiplyScalar(key));
      moved = true;
    });
    if (moved) {
      mesh.instanceMatrix.needsUpdate = true;
      mesh.instanceColor.needsUpdate = true;
    }
  };

  const build = () => {
    if (handle.mesh) return;
    const shafts = [];
    for (const record of map.lights) {
      const lamp = record.position;
      const floor = floorUnder(map.collision, lamp.x, lamp.y, lamp.z);
      const floorY = floor === null ? 0 : floor;
      const height = lamp.y - floorY;
      if (height < MIN_LENGTH) continue;
      // The lamp's reach as the real look draws it, read off the live light.
      const radius = Math.min(RADIUS_CAP, RADIUS_FRACTION * record.light.distance);
      shafts.push({ record, position: lamp.clone(), radius, height, floorY, strength: -1, tint: -1 });
    }
    geometry = coneGeometry();
    material = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      vertexColors: true,
      transparent: true,
      opacity: PEAK_OPACITY,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      depthTest: true,
      side: THREE.DoubleSide,
      fog: true,
    });
    const mesh = new THREE.InstancedMesh(geometry, material, Math.max(1, shafts.length));
    mesh.name = NAME;
    mesh.userData.isLookShaft = true;
    mesh.castShadow = false;
    mesh.receiveShadow = false;
    mesh.count = shafts.length;
    // Every instance at full size once, for the culling sphere: a lamp shot out later still sits inside it.
    shafts.forEach((shaft, i) => {
      place.set(shaft.position.x, shaft.position.y - shaft.height / 2, shaft.position.z);
      mesh.setMatrixAt(i, matrix.compose(place, noTurn, scale.set(shaft.radius, shaft.height, shaft.radius)));
      mesh.setColorAt(i, colour.setRGB(0, 0, 0));
    });
    mesh.computeBoundingSphere();
    handle.shafts.push(...shafts);
    handle.mesh = mesh;
    map.root.add(mesh);
    refresh();
  };

  const remove = () => {
    if (!handle.mesh) return;
    map.root.remove(handle.mesh);
    handle.mesh.dispose();
    geometry.dispose();
    material.dispose();
    handle.mesh = null;
    handle.shafts.length = 0;
  };

  const apply = (real) => (real ? build() : remove());

  handle.refresh = refresh;
  const stopFrames = emitter.on('frame:begin', refresh);
  if (lookIsReal()) apply(true);
  const off = onLook((name) => apply(name === 'real'));
  handle.dispose = () => { off(); stopFrames(); remove(); };
  return handle;
}
