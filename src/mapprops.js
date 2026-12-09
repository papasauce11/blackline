/**
 * BLACKLINE - mapprops.js
 *
 * The real look's props (R6, D139, spec 20.37): a crate, a pallet stack and an
 * office cabinet are drawn as the CC0 models, where a collision box already
 * stands. A model is a picture of a body, not a body - so this adds no
 * collision, moves no box and reads none of the map's numbers a route, a
 * reach, a sightline or the Warden's ground is made of. The solid that stands
 * there keeps standing; its procedural visual (and its inverted-hull outline,
 * which would ring the old box and not the new picture) is hidden for as long
 * as the model is drawn, and shown again, as it was, when `classic` returns.
 *
 * Which solids: by the tag the map gave them (`RULES`), because the maps name
 * what a thing is - `crate-N`, `stack-*`, `fire-escape-base` and the yard's
 * `pallets-*` are the crate-height hazard-orange boxes, `office-cover-N` the
 * office's low cabinets - except any solid a route names as a stage or an
 * edge, which stays procedural: the route's light is on its own mesh, and the
 * way up has to read (`every-route-reads-lit-from-its-foot`). No map has a drum today, and no rule is written for
 * one: a barrel model drawn over a box nobody can point at would be a guess
 * the check could not hold. The plant's server racks (a 4m run of one box)
 * are a row of the cabinet model: one 0.9m utility box stretched four metres
 * is not a picture of a rack, but four side by side along its long axis, each
 * filling its slot, is. A `row` rule cuts the solid into `ROW_PITCH` slots and
 * fits each as a box of its own; the rack is still one prop, one solid hidden.
 * No face of a rack is the open one, so each box takes whichever quarter turn
 * stretches it least, which puts its longer face to the aisle.
 *
 * Fit: the model is turned to the box's long axis (the better of two quarter
 * turns), then scaled per axis to fill the box less `INSET` on every side, so
 * its bounds sit inside the solid's and the picture still reads as the box a
 * body vaults. A box the model would have to be stretched past
 * `MAX_STRETCH` to fill is left procedural.
 *
 * Draw calls: one `InstancedMesh` per (kind, model mesh, caster) - the crate
 * model is two meshes, so the plant's 15 crates are two draws and not thirty.
 * Each instance's matrix is kept on its prop record, which is what the check
 * measures the bounds from. The map's solids cast shadow when they stand over
 * half a metre; a prop casts exactly as the solid it replaces does.
 *
 * Models arrive asynchronously (a page opened in `classic` has not loaded
 * them): `ready()` resolves when the look asked for is drawn. `classic` drops
 * a build still in flight, so a switch back never leaves a prop behind.
 *
 * Layering (Section 3.1): three, look.js and assets.js; a view-layer module.
 */

import * as THREE from 'three';
import { loadModel } from './assets.js';
import { lookIsReal, onLook } from './look.js';

const CRATE = 'assets/models/wooden_crate_02/wooden_crate_02_1k.gltf';
const CABINET = 'assets/models/utility_box_02/utility_box_02_1k.gltf';

/** The solids a model replaces, by the tag the map gave them. */
const RULES = [
  { kind: 'crate', model: CRATE, tag: /^(crate-\d+|stack-[a-z-]+|fire-escape-base|pallets-[a-z0-9-]+)$/ },
  { kind: 'cabinet', model: CABINET, tag: /^office-cover-\d+$/ },
  { kind: 'cabinet', model: CABINET, tag: /^server-rack-\d+$/, row: true },
];

/** The model sits this far inside its box on every face, metres: inside it, with room under the check's 2cm. */
const INSET = 0.005;
/** A box needing more than this ratio between its largest and smallest axis scale is left as it is. */
const MAX_STRETCH = 3.5;
/** A row's boxes stand about this far apart along the solid's long axis, metres. */
const ROW_PITCH = 1.0;

/** The slots a `row` solid is cut into, end to end along its long axis: plain `{ min, max }` boxes. */
function rowSlots(box) {
  const alongX = box.max.x - box.min.x >= box.max.z - box.min.z;
  const axis = alongX ? 'x' : 'z';
  const long = box.max[axis] - box.min[axis];
  const n = Math.max(1, Math.round(long / ROW_PITCH));
  const pitch = long / n;
  const slots = [];
  for (let i = 0; i < n; i++) {
    const min = { x: box.min.x, y: box.min.y, z: box.min.z };
    const max = { x: box.max.x, y: box.max.y, z: box.max.z };
    min[axis] = box.min[axis] + i * pitch;
    max[axis] = box.min[axis] + (i + 1) * pitch;
    slots.push({ min, max });
  }
  return slots;
}

const NAME = 'look-props';

/** The union of a model's meshes' bounds, in the model's own frame (its scene's matrix included). */
function modelBounds(root) {
  root.updateMatrixWorld(true);
  const bounds = new THREE.Box3();
  root.traverse((node) => {
    if (!node.isMesh) return;
    if (!node.geometry.boundingBox) node.geometry.computeBoundingBox();
    bounds.union(node.geometry.boundingBox.clone().applyMatrix4(node.matrixWorld));
  });
  return bounds;
}

/**
 * Where a model of `size` (x, y, z) stands to fill `box`: the quarter turn of
 * the two that stretches it least, and the per-axis scale for it.
 * @returns {{ yaw: number, scale: THREE.Vector3, stretch: number }}
 */
function fitInto(box, size) {
  const target = new THREE.Vector3(
    box.max.x - box.min.x - 2 * INSET,
    box.max.y - box.min.y - 2 * INSET,
    box.max.z - box.min.z - 2 * INSET
  );
  let best = null;
  for (const yaw of [0, Math.PI / 2]) {
    const extentX = yaw === 0 ? size.x : size.z;
    const extentZ = yaw === 0 ? size.z : size.x;
    const scale = new THREE.Vector3(target.x / extentX, target.y / size.y, target.z / extentZ);
    const stretch = Math.max(scale.x, scale.y, scale.z) / Math.min(scale.x, scale.y, scale.z);
    if (!best || stretch < best.stretch) best = { yaw, scale, stretch };
  }
  return best;
}

/**
 * The world bounds of a prop, from its instances' matrices: what is drawn, not
 * what was intended. Written into `target`.
 * @param {{ parts: { mesh: THREE.InstancedMesh, index: number }[] }} prop
 * @param {THREE.Box3} target
 */
export function propBounds(prop, target) {
  const matrix = new THREE.Matrix4();
  const world = new THREE.Matrix4();
  target.makeEmpty();
  for (const { mesh, index } of prop.parts) {
    if (!mesh.geometry.boundingBox) mesh.geometry.computeBoundingBox();
    mesh.updateMatrixWorld(true);
    mesh.getMatrixAt(index, matrix);
    world.multiplyMatrices(mesh.matrixWorld, matrix);
    target.union(mesh.geometry.boundingBox.clone().applyMatrix4(world));
  }
  return target;
}

/** Every box that is a prop's on `map`, with the rule (and so the model) that draws it. */
function qualifyingBoxes(map) {
  // A route's stage is a picture the player reads to find the way up, and its
  // lighting (maproutelight.js) lives on that solid's own mesh: it stays procedural.
  const routeBoxes = new Set();
  for (const route of map.routes) for (const box of route.stages.flat()) if (typeof box !== 'string') routeBoxes.add(box);
  if (map.routeLighting) for (const edge of map.routeLighting.edges) routeBoxes.add(edge.box);
  const found = [];
  for (const box of map.collision.boxes) {
    const rule = box.tag && box.mesh && !routeBoxes.has(box) ? RULES.find((r) => r.tag.test(box.tag)) : null;
    if (rule) found.push({ box, rule });
  }
  return found;
}

/** The model files a map's props are drawn from: what a real page of that map fetches, and nothing else (R20). */
export function propModelsFor(map) {
  return [...new Set(qualifyingBoxes(map).map((w) => w.rule.model))];
}

/**
 * @param {object} root
 * @param {import('./mapkit.js').GameMap} root.map the map whose solids are drawn over
 * @returns {{ props: object[], error: Error|null, ready: () => Promise<void>, dispose: () => void }}
 *   `props` is live: one `{ kind, tag, solid, instances, parts }` per solid drawn over, empty in `classic`
 */
export function installLookProps({ map }) {
  const handle = { props: [], error: null, ready: () => settled, dispose: () => {} };
  let group = null;
  let hidden = [];
  let generation = 0;
  let settled = Promise.resolve();

  const build = async (token) => {
    const wanted = qualifyingBoxes(map);
    const models = new Map();
    for (const path of new Set(wanted.map((w) => w.rule.model))) models.set(path, await loadModel(path));
    if (token !== generation) return; // classic came back while the files loaded

    // Each model once: its meshes (geometry, material, where the mesh sits in the model) and its bounds.
    const prepared = new Map();
    for (const [path, gltf] of models) {
      const parts = [];
      gltf.scene.updateMatrixWorld(true);
      gltf.scene.traverse((node) => { if (node.isMesh) parts.push({ geometry: node.geometry, material: node.material, local: node.matrixWorld.clone() }); });
      const bounds = modelBounds(gltf.scene);
      prepared.set(path, { parts, bounds, size: bounds.getSize(new THREE.Vector3()) });
    }

    // Every placement first, then one InstancedMesh per (kind, mesh, caster) sized to its placements.
    const placements = [];
    for (const { box, rule } of wanted) {
      const model = prepared.get(rule.model);
      // A row is one solid in several slots; one slot too stretched leaves the whole solid procedural.
      const slots = rule.row ? rowSlots(box) : [box];
      const fits = slots.map((slot) => fitInto(slot, model.size));
      if (fits.some((fit) => fit.stretch > MAX_STRETCH)) continue;
      const centre = model.bounds.getCenter(new THREE.Vector3());
      slots.forEach((slot, i) => {
        const fit = fits[i];
        // Model frame to slot: stand its base at the origin, turn it, scale in world axes, then to the slot's centre.
        const placed = new THREE.Matrix4()
          .makeTranslation((slot.min.x + slot.max.x) / 2, slot.min.y + INSET, (slot.min.z + slot.max.z) / 2)
          .multiply(new THREE.Matrix4().makeScale(fit.scale.x, fit.scale.y, fit.scale.z))
          .multiply(new THREE.Matrix4().makeRotationY(fit.yaw))
          .multiply(new THREE.Matrix4().makeTranslation(-centre.x, -model.bounds.min.y, -centre.z));
        placements.push({ box, rule, model, placed, cast: box.mesh.castShadow });
      });
    }

    group = new THREE.Group();
    group.name = NAME;
    group.userData.isLookProp = true;
    const batches = new Map();
    for (const placement of placements) {
      const key = `${placement.rule.kind}|${placement.cast}`;
      if (!batches.has(key)) batches.set(key, []);
      batches.get(key).push(placement);
    }
    const props = [];
    for (const [key, batch] of batches) {
      const [kind, cast] = key.split('|');
      const first = batch[0].model;
      // One record per solid: a row's boxes share it, so the solid is named, hidden and measured once.
      const records = [];
      const recordOf = batch.map((p) => {
        let at = records.findIndex((r) => r.solid === p.box);
        if (at < 0) { records.push({ kind, tag: p.box.tag, solid: p.box, instances: 0, parts: [] }); at = records.length - 1; }
        records[at].instances++;
        return at;
      });
      first.parts.forEach((part, partIndex) => {
        const mesh = new THREE.InstancedMesh(part.geometry, part.material, batch.length);
        mesh.name = `${NAME}-${kind}-${partIndex}`;
        mesh.userData.isLookProp = true;
        mesh.castShadow = cast === 'true';
        mesh.receiveShadow = true;
        const matrix = new THREE.Matrix4();
        batch.forEach((p, i) => {
          mesh.setMatrixAt(i, matrix.multiplyMatrices(p.placed, p.model.parts[partIndex].local));
          records[recordOf[i]].parts.push({ mesh, index: i });
        });
        mesh.instanceMatrix.needsUpdate = true;
        mesh.computeBoundingSphere();
        group.add(mesh);
      });
      props.push(...records);
    }

    // The procedural picture of each replaced solid, and its outline, steps aside.
    hidden = [];
    const outlines = map._outlineGroup ? map._outlineGroup.children : [];
    for (const { solid } of props) {
      hidden.push({ object: solid.mesh, visible: solid.mesh.visible });
      solid.mesh.visible = false;
      for (const outline of outlines) {
        if (outline.geometry !== solid.mesh.geometry) continue;
        hidden.push({ object: outline, visible: outline.visible });
        outline.visible = false;
      }
    }
    map.root.add(group);
    handle.props.push(...props);
  };

  const remove = () => {
    generation++;
    for (const { object, visible } of hidden) object.visible = visible;
    hidden = [];
    if (group) {
      map.root.remove(group);
      // The geometry and materials are the loader's cache's; only the instance buffers are ours.
      for (const mesh of group.children) mesh.dispose();
      group = null;
    }
    handle.props.length = 0;
  };

  const apply = (real) => {
    if (real) {
      if (group) return;
      const token = ++generation;
      // A model that will not load leaves the procedural map drawn, and says why.
      settled = build(token).catch((error) => { handle.error = error; });
    } else {
      remove();
      settled = Promise.resolve();
    }
  };

  if (lookIsReal()) apply(true);
  const off = onLook((name) => apply(name === 'real'));
  handle.dispose = () => { off(); remove(); };
  return handle;
}
