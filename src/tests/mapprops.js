/**
 * BLACKLINE - tests/mapprops.js
 *
 * AUTO suite (R6, D139, spec 20.37): the real look draws crates and cabinets
 * as models, and every one is drawn inside a collision box that was already
 * there. A model is a picture of a body; the body is the box. Set `real`,
 * await the models, and on the current map:
 *
 * (a) every prop names the solid it replaces - one that is in the collision
 *     world, once - and its drawn bounds (read from its instance matrices, not
 *     from what the fit meant to do) sit inside that solid's bounds within
 *     2cm; at least one prop is drawn, so an empty room cannot pass. A server
 *     rack is one prop of several cabinet instances (R6b): a box poking out
 *     of the rack's end moves the union out and reds here, naming the rack;
 * (b) the collision world is the same before, during and after: the same
 *     count and, solid by solid, the same box and the same flags;
 * (c) each replaced solid's procedural mesh is hidden in `real` and visible
 *     again in `classic`, its outline the same, every solid that is not
 *     replaced is untouched both ways, and `classic` leaves no prop object
 *     in the scene.
 *
 * It draws no frame and moves no body. It ends in `classic` whatever threw.
 *
 * **The breaks to make:** in mapprops.js, `makeScale(scale.x, scale.y,
 * scale.z)` with `makeScale(scale.x * 1.2, scale.y * 1.2, scale.z * 1.2)` reds
 * (a); `map.root.remove(group);` deleted from `remove` reds (c). On the plant
 * (R6b), `for (let i = 0; i < n; i++)` in `rowSlots` as `i < n + 1` puts a box
 * past each rack's end and reds (a); `hidden.push({ object: solid.mesh,
 * visible: solid.mesh.visible });` deleted from `build` leaves every replaced
 * solid, racks included, hidden after classic, and reds (c).
 *
 * Registered from tests/index.js. Nothing here imports main.js (Section 3.1).
 */

import * as THREE from 'three';
import { look, setLook } from '../look.js';
import { propBounds } from '../mapprops.js';

/** A prop's bounds may poke out of its solid by this much, metres. */
const TOLERANCE = 0.02;

/** The collision world as plain text, a box a line: its bounds and every flag a system reads. */
function worldOf(map) {
  const q = (n) => n.toFixed(4);
  return map.collision.boxes.map((b) => [
    b.tag || '', q(b.min.x), q(b.min.y), q(b.min.z), q(b.max.x), q(b.max.y), q(b.max.z),
    b.solid, b.vent, b.blocksSight, b.glass, b.surface,
  ].join(' '));
}

/** The first line where two worlds differ, or null. */
function firstDifference(a, b) {
  if (a.length !== b.length) return `${a.length} solids against ${b.length}`;
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return `solid ${i}: "${a[i]}" against "${b[i]}"`;
  return null;
}

/** How far inside `outer` the box `inner` sits, metres: the smallest gap over the six faces, negative when it pokes out. */
function marginInside(inner, outer) {
  return Math.min(
    inner.min.x - outer.min.x, inner.min.y - outer.min.y, inner.min.z - outer.min.z,
    outer.max.x - inner.max.x, outer.max.y - inner.max.y, outer.max.z - inner.max.z
  );
}

export function register(debugTools) {
  debugTools.registerAutoTest({
    id: 'the-real-look-draws-each-prop-inside-a-box-that-was-already-there',
    spec: 'Section 20.37 (R6, D139)',
    name: 'Under the real look every prop is drawn inside the bounds of the collision box it replaces, the collision world is the same before, during and after, the replaced solids are hidden and come back, and classic leaves no prop in the scene',
    run: async (h) => {
      const problems = [];
      const lookProps = h.map.lookProps;
      if (!lookProps) return { pass: false, detail: `${h.map.id}: the map has no lookProps (boot did not install mapprops.js)` };
      const was = look();
      if (was !== 'classic') setLook('classic');

      const boxes = h.map.collision.boxes;
      const outlinesOf = (solid) => (h.map._outlineGroup ? h.map._outlineGroup.children : []).filter((o) => o.geometry === solid.mesh.geometry);
      const visibleBefore = boxes.map((b) => (b.mesh ? b.mesh.visible : null));
      const outlineBefore = new Map();
      for (const b of boxes) for (const o of b.mesh ? outlinesOf(b) : []) outlineBefore.set(o, o.visible);
      const worldBefore = worldOf(h.map);
      let worldDuring = null;
      let count = 0;
      let racks = 0;
      let rackBoxes = 0;
      let worst = { margin: Infinity, tag: '' };
      const byKind = {};
      try {
        setLook('real');
        await lookProps.ready();
        if (lookProps.error) problems.push(`the props did not build: ${lookProps.error.message || lookProps.error}`);
        const props = [...lookProps.props];
        count = props.length;
        if (count === 0) problems.push('the real look drew no prop on this map');

        // (a) inside the box it names.
        const seen = new Set();
        const bounds = new THREE.Box3();
        for (const prop of props) {
          byKind[prop.kind] = (byKind[prop.kind] || 0) + 1;
          if (/^server-rack-/.test(prop.tag || '')) { racks++; rackBoxes += prop.instances; }
          if (!prop.solid || !boxes.includes(prop.solid)) { problems.push(`a ${prop.kind} prop (${prop.tag}) names no solid in the collision world`); continue; }
          if (seen.has(prop.solid)) problems.push(`two props name ${prop.tag}`);
          seen.add(prop.solid);
          propBounds(prop, bounds);
          const margin = marginInside(bounds, prop.solid);
          if (margin < worst.margin) worst = { margin, tag: prop.tag };
          if (margin < -TOLERANCE) problems.push(`${prop.kind} ${prop.tag} pokes ${(-margin * 100).toFixed(1)}cm out of its box`);
          for (const { mesh } of prop.parts) {
            let up = mesh;
            while (up.parent) up = up.parent;
            if (up !== h.scene) { problems.push(`${prop.kind} ${prop.tag} is not in the scene`); break; }
          }
        }

        // (b) during.
        worldDuring = worldOf(h.map);

        // (c) hidden in real: the replaced solids and their outlines, and only those.
        for (const prop of props) {
          if (prop.solid.mesh.visible) problems.push(`${prop.tag}'s procedural mesh is still visible under the real look`);
          for (const outline of outlinesOf(prop.solid)) if (outline.visible) problems.push(`${prop.tag}'s outline is still visible under the real look`);
        }
        boxes.forEach((b, i) => {
          if (b.mesh && !seen.has(b) && b.mesh.visible !== visibleBefore[i]) problems.push(`${b.tag || 'a solid'} was hidden and is not replaced`);
        });
      } finally {
        setLook('classic');
      }

      // (b) after, and the world during.
      const worldAfter = worldOf(h.map);
      const during = worldDuring ? firstDifference(worldBefore, worldDuring) : 'never read';
      if (during) problems.push(`the collision world changed under the real look (${during})`);
      const after = firstDifference(worldBefore, worldAfter);
      if (after) problems.push(`the collision world changed after classic came back (${after})`);

      // (c) classic: everything shown as it was, nothing of ours left.
      boxes.forEach((b, i) => {
        if (b.mesh && b.mesh.visible !== visibleBefore[i]) problems.push(`${b.tag || 'a solid'} is ${b.mesh.visible ? 'visible' : 'hidden'} after classic, was ${visibleBefore[i] ? 'visible' : 'hidden'}`);
      });
      for (const [outline, visible] of outlineBefore) if (outline.visible !== visible) problems.push(`an outline is ${outline.visible ? 'visible' : 'hidden'} after classic, was ${visible ? 'visible' : 'hidden'}`);
      const left = [];
      h.scene.traverse((node) => { if (node.userData && node.userData.isLookProp) left.push(node); });
      if (left.length) problems.push(`classic left ${left.length} prop object${left.length === 1 ? '' : 's'} in the scene`);
      if (lookProps.props.length) problems.push(`classic left ${lookProps.props.length} prop records`);
      if (was !== 'classic') setLook(was);

      const kinds = Object.entries(byKind).map(([kind, n]) => `${n} ${kind}${n === 1 ? '' : 's'}`).join(', ')
        + (racks ? `; ${racks} racks as ${rackBoxes} boxes` : '');
      return {
        pass: problems.length === 0,
        detail: problems.length === 0
          ? `${h.map.id}: ${count} props (${kinds}) inside ${boxes.length} unchanged solids, the worst margin ${(worst.margin * 1000).toFixed(1)}mm inside (${worst.tag}), `
            + `their solids hidden and back, and no prop object left after classic`
          : problems.join('; '),
      };
    },
  });
}
