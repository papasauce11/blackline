/**
 * BLACKLINE - tests/bodyclearance.js
 *
 * AUTO suite: K16a, a planned segment clears the body and not just the floor.
 * `walkable()` asks what is under a line and the margin asks what is beside
 * it; neither asks whether the standing body fits through what is *over* it,
 * and a doorway's floor runs straight through its jamb. H122's
 * `bodyFits()` sweeps the body's own box along the segment and
 * `segmentOnGround()` asks it after `walkable()` and before the margin test,
 * at the body's true width with no straying allowance (P20). This check holds
 * that call, in three clauses.
 *
 *   (a) A segment the floor passes and the body does not - found the way the
 *       planner finds one. Not by pairing a cell with another at its own
 *       height (the plant has two levels, a flat line between them is refused
 *       by the floor and never reaches the body, which is how an earlier
 *       search found nothing in 25,000 cells): by `route()`'s own method. For
 *       a pair of the map's waypoints, unwind the cell path the search gives,
 *       each cell at its own height, and probe it in `_pullStraight`'s order,
 *       far end first. The first probe where `walkable()` is true and
 *       `bodyFits()` is false is the segment. Pairs are taken in order of the
 *       start's distance from the vault door's jamb (18, 5.6), ties by x then
 *       z, and the search stops at the first hit. Both refusals are asserted
 *       at margin 0 and at `ai.routeEdgeMargin`. Finding none is red. **Plant
 *       only**: the yard measured 0 refused of 3,023 and this asserts neither
 *       way there.
 *   (b) And it accepts what the body can walk. On the plant the line from
 *       (17.25, 4.75) to site-c is accepted at margin 0 and at the margin, the
 *       floor passes it, and the same line swept at the straying slack P20
 *       refused (0.2) is *not* clear: the line the body can walk is one the
 *       slack would have refused, which is what ties the clause to the door.
 *       No clearance figure is asserted.
 *   (c) The call is in the chain and in order, read from source:
 *       `segmentOnGround` calls `walkable` and then `bodyFits`, with no slack
 *       argument, and only then the margin test.
 *
 * And a yard half that is honest, on whichever map is loaded: a solid wall
 * taller than a step, swept, is refused and an open line beside it accepted.
 * **The wall sweep does not go red on revert** - the floor test refuses a line
 * through a box anyway - so clause (a)'s searched segment and clause (c) are
 * this check's teeth.
 *
 * **(17.73, 5.18) is a body position, not a planner segment.** It is where a
 * following body was measured against the jamb, and K16b's subject. Reading it
 * as a segment's endpoint is the conflation P21 corrected.
 *
 * **The break to make** (it must go red): in `mapgroundsearch.js`, delete
 * `if (!bodyFits(g, a, b, substeps)) return false;` from `segmentOnGround`.
 * Clause (a) goes red - the searched segment is accepted, or none is found -
 * and so does (c), the call being gone.
 *
 * It drives nothing and draws nothing: geometry only. Registered from
 * tests/index.js. Nothing here imports main.js (Section 3.1).
 */

import { CONFIG } from '../config.js';
import { CollisionWorld } from '../physics.js';
import { WALK_SUBSTEPS, walkable } from '../groundprobe.js';
import { searchCells, bodyFits, segmentOnGround } from '../mapgroundsearch.js';
import { moduleText } from './moduletexts.js';

const MARGIN = CONFIG.ai.routeEdgeMargin;
/** The vault door's jamb, which orders the search; the one place this check has a coordinate for it. */
const JAMB = { x: 18, z: 5.6 };
/** The measured stand beside the vault door, and the waypoint its line runs to. */
const DOOR_STAND = { x: 17.25, z: 4.75 };
const DOOR_GOAL_TAG = 'site-c';
/** The straying allowance P20 refused; held here only to say the door's line fails it. */
const REFUSED_SLACK = 0.2;

/** `segmentOnGround`'s own substep count. */
const substepsOf = (g, a, b) => Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / (g.cell / WALK_SUBSTEPS)));
const at = (p) => `(${p.x.toFixed(2)}, ${p.y.toFixed(2)}, ${p.z.toFixed(2)})`;
const fromJamb = (p) => Math.hypot(p.x - JAMB.x, p.z - JAMB.z);
const floorPasses = (g, a, b, n) => walkable(g.collision, a.x, a.z, a.y, b.x, b.z, b.y, g.half, g.step, n);

/** `route()`'s unwinding, with the start the caller's own point. */
function cellPath(g, from, to) {
  const start = g.cellAt(from);
  const goal = g.cellAt(to);
  if (!start || !goal) return null;
  const startId = g.cellId(start.i, start.j, start.k);
  const goalId = g.cellId(goal.i, goal.j, goal.k);
  const parent = searchCells(g, startId, goalId, true) || searchCells(g, startId, goalId, false);
  if (!parent) return null;
  const cells = [];
  for (let id = goalId; id !== -1; id = parent.get(id)) {
    const k = id % 4;
    const key = (id - k) / 4;
    const i = key % g.nx;
    const j = (key - i) / g.nx;
    cells.push({ x: g.centreX(i), y: g.columns.get(key)[k], z: g.centreZ(j) });
  }
  cells.reverse();
  cells[0] = { x: from.x, y: start.y, z: from.z };
  return cells;
}

/**
 * Walk a cell path as `_pullStraight` does and return the first probe the
 * floor passes and the body does not, or null. The advance is the planner's:
 * to the farthest probe `segmentOnGround` accepts at the margin, else one cell.
 */
function firstRefusal(g, cells) {
  let from = 0;
  while (from < cells.length - 1) {
    let far = from + 1;
    for (let probe = cells.length - 1; probe > from + 1; probe--) {
      const a = cells[from];
      const b = cells[probe];
      const n = substepsOf(g, a, b);
      if (floorPasses(g, a, b, n) && !bodyFits(g, a, b, n)) return { a, b, n };
      if (segmentOnGround(g, a, b, MARGIN)) {
        far = probe;
        break;
      }
    }
    from = far;
  }
  return null;
}

/** Clause (a). */
function searchRefusal(h, g, problems) {
  const points = h.map.waypoints.filter(Boolean).map((w) => w.position);
  const starts = points.slice().sort((p, q) => fromJamb(p) - fromJamb(q) || p.x - q.x || p.z - q.z);
  const goals = points.slice().sort((p, q) => p.x - q.x || p.z - q.z);
  let pairs = 0;
  for (const from of starts) {
    for (const to of goals) {
      if (to === from) continue;
      const cells = cellPath(g, from, to);
      if (!cells) continue;
      pairs++;
      const hit = firstRefusal(g, cells);
      if (!hit) continue;
      const { a, b, n } = hit;
      if (!floorPasses(g, a, b, n)) problems.push('a: the floor does not pass the searched segment');
      if (bodyFits(g, a, b, n)) problems.push('a: the body fits the searched segment');
      for (const margin of [0, MARGIN]) {
        if (segmentOnGround(g, a, b, margin)) problems.push(`a: segmentOnGround accepts the searched segment at margin ${margin}`);
      }
      return `${at(a)} to ${at(b)} (y ${a.y.toFixed(2)} to ${b.y.toFixed(2)}), ${fromJamb(a).toFixed(2)}m from the jamb, `
        + `found at pair ${pairs}: the floor passes it and the body does not, refused at margin 0 and ${MARGIN}`;
    }
  }
  problems.push(`a: no segment the floor passes and the body does not, over ${pairs} waypoint pairs`);
  return '';
}

/** Clause (b). */
function doorLine(h, g, problems) {
  const goalWaypoint = h.map.waypoints.find((w) => w && w.tag === DOOR_GOAL_TAG);
  const b = goalWaypoint && g.standAt(goalWaypoint.position);
  const a = b && g.standAt({ x: DOOR_STAND.x, y: b.y, z: DOOR_STAND.z });
  if (!a) {
    problems.push(`b: (${DOOR_STAND.x}, ${DOOR_STAND.z}) or ${DOOR_GOAL_TAG} is on no cell of the Warden's ground`);
    return '';
  }
  const n = substepsOf(g, a, b);
  for (const margin of [0, MARGIN]) {
    if (!segmentOnGround(g, a, b, margin)) problems.push(`b: segmentOnGround refuses the door's line at margin ${margin}`);
  }
  if (!floorPasses(g, a, b, n)) problems.push("b: the floor does not pass the door's line");
  if (bodyFits(g, a, b, n, REFUSED_SLACK)) problems.push(`b: the door's line is clear at the straying slack ${REFUSED_SLACK}, so it ties the clause to nothing`);
  return `the door's line ${at(a)} to ${at(b)} is accepted at margin 0 and ${MARGIN}, and is not clear at slack ${REFUSED_SLACK}`;
}

/** Clause (c), from source. */
async function callInOrder(problems) {
  const search = await moduleText(location.origin, 'src/mapgroundsearch.js');
  const code = search.code || '';
  const from = code.indexOf('function segmentOnGround');
  const body = from < 0 ? '' : code.slice(from);
  const floor = body.indexOf('walkable(');
  const call = body.search(/bodyFits\(\s*g,\s*a,\s*b,\s*substeps\s*\)/);
  const margin = body.search(/margin\s*>\s*0/);
  if (from < 0) problems.push('c: mapgroundsearch.js no longer defines segmentOnGround');
  else if (call < 0) problems.push('c: segmentOnGround does not call bodyFits(g, a, b, substeps) with no slack argument');
  else if (!(floor >= 0 && floor < call && call < margin)) problems.push('c: bodyFits is not called after walkable() and before the margin test');
  return 'segmentOnGround calls walkable, then bodyFits with no slack, then tests the margin';
}

/** The honest half: a wall taller than a step, swept, and an open line beside it. */
function wallSweep(g, problems) {
  const collision = new CollisionWorld();
  collision.addBox({ x: -6, y: -1, z: -6 }, { x: 6, y: 0, z: 6 }, { tag: 'k16a-slab' });
  collision.addBox({ x: -0.1, y: 0, z: -6 }, { x: 0.1, y: CONFIG.warden.stepHeight * 4, z: 6 }, { tag: 'k16a-wall' });
  collision.build();
  const world = { collision, cell: g.cell, half: g.half, step: g.step };
  const across = [{ x: -3, y: 0, z: 0 }, { x: 3, y: 0, z: 0 }];
  const beside = [{ x: -3, y: 0, z: -3 }, { x: -3, y: 0, z: 3 }];
  if (segmentOnGround(world, across[0], across[1])) problems.push('wall: a line through a wall taller than a step is accepted');
  for (const margin of [0, MARGIN]) {
    if (!segmentOnGround(world, beside[0], beside[1], margin)) problems.push(`wall: an open line beside the wall is refused at margin ${margin}`);
  }
  return 'a wall sweep refused and an open line beside it accepted';
}

export function register(debugTools) {
  debugTools.registerAutoTest({
    id: 'a-planned-segment-clears-the-body-and-not-just-the-floor',
    maps: ['plant', 'yard'],
    spec: 'K16a; P20; P21; Block A phase 8 (A8); H122',
    name: "A segment the planner pulls that the floor passes and the body does not is refused at margin 0 and at the route margin, the vault door's line is accepted, segmentOnGround asks bodyFits after walkable and before the margin test, and a wall sweep is refused",
    run: async (h) => {
      const problems = [];
      const g = h.map.wardenGround;
      if (!g) return { pass: false, detail: 'map.wardenGround was never derived' };
      const facts = [];
      if (h.map.id === 'plant') {
        facts.push(`a: ${searchRefusal(h, g, problems)}`);
        facts.push(`b: ${doorLine(h, g, problems)}`);
      } else {
        facts.push('a, b: plant only - the yard measured 0 refused of 3,023 and neither existence nor absence is asserted here');
      }
      facts.push(`c: ${await callInOrder(problems)}`);
      facts.push(wallSweep(g, problems));
      return { pass: problems.length === 0, detail: problems.length ? problems.join('; ') : facts.join('; ') };
    },
  });
}
