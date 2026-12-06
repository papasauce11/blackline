/**
 * BLACKLINE - tests/aistuckroute.js
 *
 * AUTO suite (K18): a stuck re-path lays a different route than the one it
 * failed on.
 *
 * **What was wrong.** `_checkStuck` fired every `ai.stuckTime` while the body
 * meant to move and had not, and its whole answer was `_pathTo(goal)` - from
 * the same feet, to the same goal, over the same graph. K11 watched it fire
 * seven times in a row and lay the identical route. It has no symptom now
 * (K16c's `_holdBend` closed the one stand that pinned), so nothing sticks on
 * its own and this check has to make a body stick. The detector remembers
 * where it fired (`_stuckPlaces`) and `_findPath` charges the waypoints near
 * it (`ai.stuckAvoid*`), a finite charge so nothing is ever unreachable.
 *
 * **The pin.** The Warden is stood on a waypoint's ground, a leg is laid to a
 * node beyond `ai.directRouteRange`, and then the AI is stepped alone -
 * `ai.step` and never `warden.step`, so its feet are held by not being moved
 * at all - for longer than `ai.stuckTime`. The real detector reads a body that
 * has genuinely not moved while `_meansToMove()` is true.
 *
 *   (a) the detector fires: `ai:stuck` is emitted and `stuckCount` grows.
 *   (b) the route laid after the fire is not the route it was stuck on.
 *   (c) no waypoint of the new route lies within `ai.stuckAvoidRadius` of the
 *       recorded failure.
 *   (d) `findPath` with no penalty and with `() => 0` returns the same ids.
 *   (e) `findPath` with a penalty on every node still reaches the goal.
 *
 * (b) and (c) are asked only where a way round the failed place exists in the
 * graph (read here by a plain search that leaves the charged nodes out); where
 * none does, the note says so and asks that a route was still laid. A scene
 * with a way round is looked for first, over a bounded number of legs.
 *
 * Registered from tests/index.js. Nothing here imports main.js (Section 3.1).
 */

import { CONFIG } from '../config.js';
import { AI_STATE } from '../systems/ai.js';
import { DEFUSE_SNAP } from '../systems/aistate.js';
import { findPath } from '../systems/astar.js';

const A = CONFIG.ai;
const dt = CONFIG.time.fixedDt;
/** Ground within this of a waypoint, on its floor, is where the Warden is stood. */
const NEAR = 1;
const SAME_FLOOR = 1;
/** Legs tried in looking for a scene with a way round, and the most the pin runs. */
const MAX_LEGS = 24;
const SAME = 1e-6;
/** Steps the pin allows: `stuckTime`, and a little over so the fire is not on the edge. */
const PIN_STEPS = Math.ceil(A.stuckTime / dt) + 10;

const flat = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const fresh = (h) => h.initMatch({ mode: 'competitive', role: CONFIG.match.humanRole, ai: true, objective: true });

/** The ids of the nodes within the stuck radius of `at`. */
function chargedBy(nodes, at) {
  const out = new Set();
  for (const n of nodes) if (flat(n.position, at) <= A.stuckAvoidRadius) out.add(n.id);
  return out;
}

/** Is there a walk start to goal over the links that enters none of `charged`? */
function wayRound(nodes, startId, goalId, charged) {
  const seen = new Set([startId]);
  const queue = [startId];
  while (queue.length) {
    const id = queue.shift();
    if (id === goalId) return true;
    for (const next of nodes[id].links) {
      if (seen.has(next) || charged.has(next)) continue;
      seen.add(next);
      queue.push(next);
    }
  }
  return false;
}

/** The ground cell nearest a node's feet on its own floor, or null. */
function standFor(ground, node) {
  let best = null;
  let away = Infinity;
  for (const c of ground.cellsWithin(node.position, NEAR)) {
    if (Math.abs(c.y - node.position.y) > SAME_FLOOR) continue;
    const d = flat(c, node.position);
    if (d < away) { away = d; best = { x: c.x, y: c.y, z: c.z }; }
  }
  return best;
}

const sameRoute = (a, b) => a.length === b.length && a.every((p, i) => Math.abs(p.x - b[i].x) < SAME && Math.abs(p.z - b[i].z) < SAME);

/**
 * Stand the Warden on `stand`, lay a leg to `goal` and step the AI alone until
 * the detector fires (or a little past `stuckTime`, if it never does).
 */
function pin(h, stand, goal) {
  const { warden, wardenAI: ai } = h;
  warden.reset({ position: { x: stand.x, y: stand.y, z: stand.z }, yaw: 0 });
  ai._enter(AI_STATE.PATROL);
  ai._pauseTimer = 0;
  ai.stuckCount = 0;
  ai.stuckTimer = 0;
  ai._stuckAnchor.x = stand.x;
  ai._stuckAnchor.z = stand.z;
  for (const place of ai._stuckPlaces) place.until = 0;
  ai._pathTo(goal.position);

  let events = 0;
  const off = h.emitter.on('ai:stuck', () => events++);
  const feet = { x: warden.position.x, z: warden.position.z, y: warden.feetY };
  let before = ai._route.slice();
  let beforeIndex = ai._routeIndex;
  for (let f = 0; f < PIN_STEPS && ai.stuckCount === 0; f++) {
    before = ai._route.slice();
    beforeIndex = ai._routeIndex;
    ai.step(dt, { shade: null });
  }
  off();
  const fired = ai.stuckCount > 0;
  const place = fired ? ai._stuckPlaces[(ai._stuckNext + ai._stuckPlaces.length - 1) % ai._stuckPlaces.length] : null;
  return {
    fired,
    events,
    moved: flat(warden.position, feet),
    feet,
    old: before.slice(beforeIndex),
    route: ai._route.slice(),
    failed: place && place.until > 0 ? { x: place.x, z: place.z } : null,
  };
}

export function register(debugTools) {
  debugTools.registerAutoTest({
    id: 'a-stuck-repath-lays-a-different-route-than-the-one-it-failed-on',
    spec: 'Section 11 / K18',
    name: 'A body held still on a route fires the stuck detector, and the re-path carries the failed place into its plan: a different route, clear of that place, and never none',
    run: (h) => {
      const problems = [];
      fresh(h);
      h.menu.hide();
      h.input.clearAll();
      const ground = h.map.wardenGround;
      if (!ground) return { pass: false, detail: 'map.wardenGround was never derived' };
      const nodes = h.map.waypoints.filter(Boolean);

      // (d) and (e): the planner alone, on every pair of this map's nodes.
      const pairs = [];
      for (const a of nodes) for (const b of nodes) if (a.id !== b.id) pairs.push([a.id, b.id]);
      let pure = 0;
      let never = 0;
      for (const [a, b] of pairs) {
        const bare = findPath(h.map.waypoints, a, b);
        const zero = findPath(h.map.waypoints, a, b, () => 0);
        const junk = findPath(h.map.waypoints, a, b, 'not a function');
        if (bare.join() === zero.join() && bare.join() === junk.join()) pure++;
        else if (problems.length < 3) problems.push(`(d) findPath ${a} to ${b} gave ${bare.join('>')} bare, ${zero.join('>')} with a penalty of zero and ${junk.join('>')} with none that is a function`);
        const all = findPath(h.map.waypoints, a, b, () => A.stuckAvoidCost);
        if (all[0] === a && all[all.length - 1] === b) never++;
        else if (problems.length < 3) problems.push(`(e) findPath ${a} to ${b} with every node charged gave ${all.join('>')}, want a path ending at ${b}`);
      }

      // The scene: the first leg whose failed place has a way round, else the first that pins at all.
      let scene = null;
      let first = null;
      let tried = 0;
      search:
      for (const a of nodes) {
        const stand = standFor(ground, a);
        if (!stand) continue;
        for (const g of nodes) {
          if (flat(g.position, stand) <= A.directRouteRange + 1) continue;
          if (findPath(h.map.waypoints, a.id, g.id).length < 3) continue;
          if (tried++ >= MAX_LEGS) break search;
          const r = pin(h, stand, g);
          if (!r.fired || !r.failed) { first = first || { r, charged: null, round: false }; continue; }
          const charged = chargedBy(nodes, r.failed);
          const start = h.map.nearestWaypoint(r.feet).id;
          const toNode = h.map.nearestWaypoint(ground.standAt(g.position, DEFUSE_SNAP) || g.position).id;
          const found = { r, charged, start, round: wayRound(h.map.waypoints, start, toNode, charged) };
          first = first || found;
          if (found.round) { scene = found; break search; }
        }
      }
      scene = scene || first;
      if (!scene) {
        fresh(h);
        return { pass: false, detail: `no leg beyond the direct range with a graph route of three nodes was found on this map${problems.length ? `; ${problems.join('; ')}` : ''}` };
      }

      // (a) the detector fires.
      const { r } = scene;
      if (!r.fired) problems.push(`(a) the detector never fired: ${r.moved.toFixed(3)}m moved over ${(PIN_STEPS * dt).toFixed(1)}s, want a stuck count above zero`);
      else if (r.events < 1) problems.push('(a) stuckCount grew but no ai:stuck was emitted');
      if (r.fired && r.moved >= A.stuckDistance) problems.push(`(a) the body moved ${r.moved.toFixed(3)}m, so the pin is not a pin (want under ${A.stuckDistance}m)`);
      if (r.fired && !r.failed) problems.push('(a) the detector fired and recorded no failed place');

      let note = '';
      if (r.fired && r.failed) {
        const ids = new Set();
        for (const p of r.route) {
          for (const n of nodes) if (Math.abs(n.position.x - p.x) < SAME && Math.abs(n.position.z - p.z) < SAME) ids.add(n.id);
        }
        ids.delete(scene.start);
        const hit = [...ids].filter((id) => scene.charged.has(id));
        const where = `(${r.failed.x.toFixed(1)}, ${r.failed.z.toFixed(1)})`;
        if (!r.route.length) problems.push(`the re-path after the fire at ${where} laid no route at all`);
        else if (scene.round) {
          // (b) and (c): a way round exists, so the plan must take it.
          if (sameRoute(r.old, r.route)) problems.push(`(b) the route laid after the stuck at ${where} is the route it was stuck on (${r.route.length} points)`);
          if (hit.length) problems.push(`(c) the new route still passes waypoint ${hit.join(', ')} within ${A.stuckAvoidRadius}m of the failure at ${where}`);
        }
        note = `held ${r.moved.toFixed(3)}m over ${A.stuckTime}s at ${where}; ${scene.charged.size} waypoint(s) charged; old route ${r.old.length} points, new ${r.route.length}` +
          (scene.round ? '' : '; no way round the failed place in this graph, so only that a route was laid is asked');
      }

      fresh(h);
      return {
        pass: problems.length === 0,
        detail: problems.length === 0
          ? `${note}; findPath unchanged by a zero or absent penalty over ${pure} of ${pairs.length} pairs and never stranded over ${never}; ${tried} leg(s) tried`
          : problems.join('; '),
      };
    },
  });
}
