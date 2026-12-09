/**
 * BLACKLINE - tests/mapdressing.js
 *
 * AUTO suite (R15, D139, D146, spec 20.37): the real look dresses both maps -
 * pipes, cables, trays, plates, paper, grime - and a model is a picture of a
 * body, so this is a picture of nothing: it collides with nothing and reads
 * as nothing a check measures. Set `real`, and on the current map, from the
 * instance matrices (what is drawn, not what the plan meant):
 *
 * (a) every instance is flush to a solid or flat on a floor: a wall piece is
 *     within the stand-off of a solid's face and sunk into no box by more
 *     than the stated depth, a floor piece is under 1cm thick with its
 *     underside on a floor's top, and none is inside a vent or any box that
 *     is not solid;
 * (b) every instance is clear of every route (the stages and landing edges
 *     and the spots the climb rule names, read off `map.routes`,
 *     `map.routeLighting` and `_supportApproaches`), of every site's centre
 *     and the spot the lit-pool reads sample, of every vent mouth, of the
 *     literal eyes and targets other checks take their pictures at, and of
 *     every decal;
 * (c) no dressing mesh casts or receives a shadow;
 * (d) the dressing costs exactly one draw call a kind, never more than ten,
 *     measured by the renderer's own count with it shown and hidden;
 * (e) the map is dressed in earnest: at least a stated number of instances
 *     and kinds, and the plan is the same on a second reading;
 * (f) `classic` leaves no dressing object in the scene, and the look this
 *     check found is the look it hands back.
 *
 * It moves no body and reads no pixel. It ends in the look it found whatever
 * threw.
 *
 * **The breaks to make:** in mapdressingplan.js, the line
 * `for (const s of spots) if (planGapToSegment(b, s.a, s.b) < s.r) return false;`
 * deleted from `clear` puts paper and pipes on the sites' sample spots and
 * reds (b); in mapdressing.js, `map.root.remove(group);` deleted from `remove`
 * leaves the dressing standing in classic and reds (f).
 *
 * Registered from tests/index.js. Nothing here imports main.js (Section 3.1).
 */

import * as THREE from 'three';
import { look, setLook } from '../look.js';
import {
  STANDOFF, DEPTH, FLOOR_THICKNESS, FLOOR_LIFT, SAMPLE_OFFSET, SPOT_CLEAR, PIXEL_SPOTS,
  planDressing, routeZones, planGapToSegment,
} from '../mapdressingplan.js';
import { createLens, SITE_SAMPLE_OFFSET } from './pixels.js';

/** Kinds that lie on a floor; the rest hang on a face. */
const FLOOR_KINDS = ['litter', 'grime'];
/** The most draw calls the dressing may add to a map. */
const MAX_DRAWS = 10;
/** A map is dressed in earnest above these: instances (343 plant, 262 yard when written), kinds (7 and 6). */
const MIN_INSTANCES = { plant: 250, yard: 180 };
const MIN_KINDS = 6;
/** Overlap tolerance, metres. */
const EPS = 1e-3;
/** Literal spots in other checks (their eyes and targets) a piece may not be within `READ_CLEAR` of, in plan. */
const READ_LITERALS = {
  plant: [[0, -18], [-7, 4.55], [18, -10], [28, -12], [28.5, -8], [30, -16]],
  yard: [[-8.6, -9], [-3, -10], [-4, -12], [-12, -10]],
};
const READ_CLEAR = 2.5;

const overlapOf = (a, b) => ({
  x: Math.min(a.max.x, b.max.x) - Math.max(a.min.x, b.min.x),
  y: Math.min(a.max.y, b.max.y) - Math.max(a.min.y, b.min.y),
  z: Math.min(a.max.z, b.max.z) - Math.max(a.min.z, b.min.z),
});

/** How deep two boxes overlap: the smallest overlap over the axes, or 0 when they only touch or part. */
function depthOf(a, b) {
  const o = overlapOf(a, b);
  return Math.min(o.x, o.y, o.z) > EPS ? Math.min(o.x, o.y, o.z) : 0;
}

/** The plan distance from a box to a point. */
const gapTo = (box, x, z) => Math.hypot(Math.max(box.min.x - x, 0, x - box.max.x), Math.max(box.min.z - z, 0, z - box.max.z));

export function register(debugTools) {
  debugTools.registerAutoTest({
    id: 'the-real-look-dresses-the-maps-without-touching-a-route-or-a-read',
    spec: 'Section 20.37 (R15, D139, D146)',
    name: 'Under the real look every piece of set dressing is flush to a solid or flat on a floor, clear of every route, site, vent mouth, read and decal, casts and receives no shadow, and costs a draw call a kind; classic leaves none in the scene',
    run: async (h) => {
      const problems = [];
      const handle = h.map.lookDressing;
      if (!handle) return { pass: false, detail: `${h.map.id}: the map has no lookDressing (boot did not install mapdressing.js)` };
      const was = look();
      const boxes = h.map.collision.boxes;
      const dressingMeshes = () => {
        const found = [];
        h.scene.traverse((node) => { if (node.userData && node.userData.isLookDressing && node.isMesh) found.push(node); });
        return found;
      };
      const tally = {};
      let total = 0;
      let draws = null;
      let planAgain = null;
      let lens = null;
      try {
        if (was !== 'classic') setLook('classic');
        const before = dressingMeshes().length;
        if (before) problems.push(`classic carried ${before} dressing meshes before the real look was asked for`);

        setLook('real');
        const meshes = dressingMeshes();
        const kinds = Object.entries(handle.kinds);
        if (kinds.length !== meshes.length) problems.push(`${kinds.length} kinds on the handle and ${meshes.length} meshes in the scene`);

        // (c) no shadow.
        for (const mesh of meshes) {
          if (mesh.castShadow) problems.push(`${mesh.name} casts a shadow`);
          if (mesh.receiveShadow) problems.push(`${mesh.name} receives a shadow`);
        }

        // The spaces every instance is held against, read off the map by this check.
        const zones = routeZones(h.map);
        if (!zones.length) problems.push('the map has no route zones to hold the dressing against');
        const spots = [];
        for (const site of h.map.sites) {
          spots.push({ a: [site.position.x, site.position.z], b: [site.position.x, site.position.z], what: `site ${site.id}'s centre` });
          spots.push({ a: [site.position.x + SITE_SAMPLE_OFFSET, site.position.z], b: [site.position.x + SITE_SAMPLE_OFFSET, site.position.z], what: `site ${site.id}'s sample spot` });
        }
        for (const vent of h.map.vents) {
          const alongX = vent.axis === 'x';
          const cross = alongX ? (vent.min.z + vent.max.z) / 2 : (vent.min.x + vent.max.x) / 2;
          for (const end of [alongX ? vent.min.x : vent.min.z, alongX ? vent.max.x : vent.max.z]) {
            const at = alongX ? [end, cross] : [cross, end];
            spots.push({ a: at, b: at, what: `the mouth of ${vent.tag}` });
          }
        }
        if (SAMPLE_OFFSET !== SITE_SAMPLE_OFFSET) problems.push(`the plan samples ${SAMPLE_OFFSET}m off a site and the reads ${SITE_SAMPLE_OFFSET}m`);
        if (!(PIXEL_SPOTS[h.map.id] || []).length) problems.push(`the plan names no reads for ${h.map.id}`);
        const decals = (h.map.decals || []).map((d) => ({ p: d.position, r: Math.max(d.w, d.h) / 2 }));
        const walkable = boxes.filter((b) => b.vent || !b.solid);
        const solids = boxes.filter((b) => b.solid && !b.vent);

        // (a) and (b), instance by instance, from the matrices.
        const local = new THREE.Matrix4();
        const world = new THREE.Matrix4();
        const bounds = new THREE.Box3();
        let worstDepth = 0;
        for (const [kind, { mesh, count }] of kinds) {
          if (mesh.count !== count) problems.push(`${kind}: the handle says ${count} and the mesh draws ${mesh.count}`);
          if (!mesh.geometry.boundingBox) mesh.geometry.computeBoundingBox();
          mesh.updateMatrixWorld(true);
          tally[kind] = mesh.count;
          total += mesh.count;
          let said = 0;
          const say = (text) => { if (said++ < 3) problems.push(`${kind} #${said}: ${text}`); };
          const floor = FLOOR_KINDS.includes(kind);
          for (let i = 0; i < mesh.count; i++) {
            mesh.getMatrixAt(i, local);
            world.multiplyMatrices(mesh.matrixWorld, local);
            bounds.copy(mesh.geometry.boundingBox).applyMatrix4(world);
            const at = `at ${bounds.min.x.toFixed(1)},${bounds.min.y.toFixed(2)},${bounds.min.z.toFixed(1)}`;

            // (a) on a solid, and into nothing.
            let touches = false;
            let supported = false;
            for (const solid of solids) {
              const grown = { min: { x: bounds.min.x - STANDOFF, y: bounds.min.y - STANDOFF, z: bounds.min.z - STANDOFF }, max: { x: bounds.max.x + STANDOFF, y: bounds.max.y + STANDOFF, z: bounds.max.z + STANDOFF } };
              if (depthOf(grown, solid) > 0) touches = true;
              if (Math.abs(bounds.min.y - solid.max.y) <= FLOOR_LIFT && bounds.min.x >= solid.min.x - EPS && bounds.max.x <= solid.max.x + EPS && bounds.min.z >= solid.min.z - EPS && bounds.max.z <= solid.max.z + EPS) supported = true;
            }
            for (const box of boxes) {
              const depth = depthOf(bounds, box);
              worstDepth = Math.max(worstDepth, depth);
              if (depth > DEPTH) say(`${depth.toFixed(3)}m into ${box.tag || 'a box'} ${at}`);
            }
            for (const box of walkable) if (depthOf(bounds, box) > 0) say(`inside ${box.tag || 'a box'}, which a body can be in ${at}`);
            if (floor) {
              if (bounds.max.y - bounds.min.y > FLOOR_THICKNESS) say(`${((bounds.max.y - bounds.min.y) * 1000).toFixed(1)}mm thick, a floor piece is under ${FLOOR_THICKNESS * 1000}mm ${at}`);
              if (!supported) say(`lies on no floor ${at}`);
            } else if (!touches) say(`is on no solid's face, within ${STANDOFF}m ${at}`);

            // (b) clear.
            const box = { x0: bounds.min.x, x1: bounds.max.x, y0: bounds.min.y, y1: bounds.max.y, z0: bounds.min.z, z1: bounds.max.z };
            for (const zone of zones) {
              if (box.x0 < zone.x1 - EPS && box.x1 > zone.x0 + EPS && box.y0 < zone.y1 - EPS && box.y1 > zone.y0 + EPS && box.z0 < zone.z1 - EPS && box.z1 > zone.z0 + EPS) say(`in the space of ${zone.what} ${at}`);
            }
            for (const spot of spots) {
              const gap = planGapToSegment({ x0: box.x0, x1: box.x1, z0: box.z0, z1: box.z1 }, spot.a, spot.b);
              if (gap < SPOT_CLEAR - EPS) say(`${gap.toFixed(2)}m from ${spot.what}, clear is ${SPOT_CLEAR}m ${at}`);
            }
            for (const [x, z] of READ_LITERALS[h.map.id] || []) {
              const gap = gapTo(bounds, x, z);
              if (gap < READ_CLEAR) say(`${gap.toFixed(2)}m from a read at ${x},${z} ${at}`);
            }
            for (const decal of decals) {
              if (Math.abs(bounds.min.x - decal.p.x) < decal.r + 0.1 && Math.abs(bounds.min.z - decal.p.z) < decal.r + 0.1 && Math.abs(bounds.min.y - decal.p.y) < decal.r + 0.1) say(`on a decal ${at}`);
            }
          }
        }

        // (d) the draw calls: the same view, shown against hidden.
        lens = createLens(h);
        const spawn = h.map.shadeSpawns[0].position;
        lens.look({ x: spawn.x, y: spawn.y + 1.6, z: spawn.z + 0.01 }, { x: spawn.x + 4, y: spawn.y + 1.2, z: spawn.z });
        const group = meshes.length ? meshes[0].parent : null;
        if (!group) problems.push('the dressing has no group in the scene');
        else {
          lens.renderOnly();
          const shown = h.renderer.info.render.calls;
          group.visible = false;
          lens.renderOnly();
          const hidden = h.renderer.info.render.calls;
          group.visible = true;
          draws = shown - hidden;
          if (draws !== kinds.length) problems.push(`the dressing costs ${draws} draw calls for ${kinds.length} kinds (${hidden} -> ${shown})`);
          if (draws > MAX_DRAWS) problems.push(`the dressing costs ${draws} draw calls, over ${MAX_DRAWS}`);
        }

        // (e) in earnest, and the same on a second reading.
        const wantInstances = MIN_INSTANCES[h.map.id] || 0;
        if (total < wantInstances) problems.push(`only ${total} instances on ${h.map.id}, want ${wantInstances}`);
        if (kinds.length < MIN_KINDS) problems.push(`only ${kinds.length} kinds on ${h.map.id}, want ${MIN_KINDS}`);
        planAgain = planDressing(h.map);
        const key = (list) => JSON.stringify(list.map((p) => [p.kind, p.centre.map((n) => +n.toFixed(4)), p.size.map((n) => +n.toFixed(4))]));
        if (key(planAgain) !== key(handle.plan())) problems.push('a second reading of the plan differs from the first, so it is not a function of the map');
        if (worstDepth > DEPTH) problems.push(`the deepest piece is ${worstDepth.toFixed(3)}m into a box`);
      } catch (error) {
        problems.push(`threw: ${error && error.message ? error.message : error}`);
      } finally {
        if (lens) lens.restore();
        setLook('classic');
      }

      // (f) classic leaves none, and the look found is the look handed back.
      const left = dressingMeshes();
      if (left.length) problems.push(`classic left ${left.length} dressing mesh${left.length === 1 ? '' : 'es'} in the scene`);
      if (handle.count || Object.keys(handle.kinds).length) problems.push(`classic left ${handle.count} instances on the handle`);
      if (was !== 'classic') setLook(was);
      if (look() !== was) problems.push(`the look was ${was} and is ${look()}`);

      const kindList = Object.entries(tally).map(([kind, n]) => `${n} ${kind}`).join(', ');
      return {
        pass: problems.length === 0,
        detail: problems.length === 0
          ? `${h.map.id}: ${total} instances (${kindList}) in ${Object.keys(tally).length} draw calls (${draws} measured), every one on a face or a floor and clear of ${routeZones(h.map).length} route spaces, the sites, the vent mouths and the reads, none casting or receiving a shadow, and none left in the scene after classic`
          : problems.join('; '),
      };
    },
  });
}
