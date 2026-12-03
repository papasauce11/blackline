/**
 * BLACKLINE - mapgroundsearch.js
 *
 * The Warden ground's route search and the two predicates it leans on, split
 * out of mapground.js (H122) so the file that owns the grid and the flood stays
 * under the module cap. These are free functions over a `WardenGround`
 * instance, `g`, rather than methods: the search reads the grid the flood
 * built and writes nothing back but the firmness cache.
 *
 * Layering (Section 3.1): imports config, mapbake and groundprobe.js. It must
 * not import mapground.js - the ground hands itself in.
 */

import { CONFIG } from './config.js';
import { CUT_EPSILON } from './mapbake.js';
import { WALK_SUBSTEPS, walkable, groundUnder } from './groundprobe.js';

const W = CONFIG.warden;

/** The four walkable directions, in bit order for `edges`. */
export const NEIGHBOURS = [[-1, 0], [1, 0], [0, -1], [0, 1]];
/** `route()` re-derives the flood's step test; this is the flood's epsilon. */
const STEP_SLACK = CUT_EPSILON;

/**
 * Breadth-first over the proven edges: parents by id, the queue is ids,
 * nothing allocated per visited cell beyond the two maps. `firmOnly` walks
 * only cells whose own centre has deck under it (the goal's is always
 * allowed: it is where the caller asked to be). Null if the goal is not
 * reached.
 */
export function searchCells(g, startId, goalId, firmOnly) {
  const parent = new Map([[startId, -1]]);
  const queue = [startId];
  let head = 0;
  let found = startId === goalId;
  while (head < queue.length && !found) {
    const id = queue[head++];
    const mask = g.edges.get(id) || 0;
    if (!mask) continue;
    const k = id % 4;
    const key = (id - k) / 4;
    const i = key % g.nx;
    const j = (key - i) / g.nx;
    const y = g.columns.get(key)[k];
    for (let n = 0; n < NEIGHBOURS.length; n++) {
      if (!(mask & (1 << n))) continue;
      const ni = i + NEIGHBOURS[n][0];
      const nj = j + NEIGHBOURS[n][1];
      const floors = g.columns.get(g.key(ni, nj));
      if (!floors) continue;
      // The edge bit says one of the neighbour's floors is within reach -
      // a step, or two on a staircase; find which, the way the flood did.
      for (let nk = 0; nk < floors.length; nk++) {
        if (Math.abs(floors[nk] - y) > (W.stepHeight + STEP_SLACK) * 2) continue;
        const nid = g.cellId(ni, nj, nk);
        if (parent.has(nid)) continue;
        if (firmOnly && nid !== goalId && !firmCell(g, ni, nj, nk, floors[nk])) continue;
        parent.set(nid, id);
        if (nid === goalId) {
          found = true;
          break;
        }
        queue.push(nid);
      }
      if (found) break;
    }
  }
  return found ? parent : null;
}

/** Is there a top face under this cell's centre, within a step of its floor? Cached: the flood's footprint test is looser by design. */
export function firmCell(g, i, j, k, y) {
  if (!g.collision) return true;
  const id = g.cellId(i, j, k);
  let firm = g._firmCells.get(id);
  if (firm === undefined) {
    firm = groundUnder(g.collision, g.centreX(i), g.centreZ(j), y, g.step);
    g._firmCells.set(id, firm);
  }
  return firm;
}

/**
 * Does a standing body fit along this line - is the volume it sweeps free of
 * solid? `walkable()` and the margin ask what is *under* the line, and a
 * doorway's floor is continuous straight through its jamb, so a line grazing
 * the jamb passes both and the body is walked into a wall edge it cannot fit
 * past (K12's measured vault door: aligned to within a degree, sliding at a
 * tenth of a metre a second). So the box `radius` either side and as tall as
 * the stand is swept along it, sampled where `segmentOnGround` samples.
 *
 * **The band starts at `stepHeight` above the line, not at the floor**: the
 * slab the body rests on and a kerb it steps over are not in its way, a jamb
 * is. Start it at the floor and every segment on both maps is refused. The
 * height edge is strict for that reason - a kerb of exactly a step touches
 * the band and is walked; the sides are inclusive, as `groundUnder()`'s are.
 */
export function bodyFits(g, a, b, substeps, slack = 0) {
  if (!g.collision) return false;
  const r = W.radius + slack;
  for (let s = 0; s <= substeps; s++) {
    const t = s / substeps;
    const x = a.x + (b.x - a.x) * t;
    const z = a.z + (b.z - a.z) * t;
    const y = a.y + (b.y - a.y) * t;
    const lo = y + W.stepHeight;
    const hi = y + W.standHeight;
    const candidates = g.collision.query({ x: x - r, y: lo, z: z - r }, { x: x + r, y: hi, z: z + r });
    for (let i = 0; i < candidates.length; i++) {
      const box = candidates[i];
      if (!box.solid) continue;
      if (box.max.x < x - r || box.min.x > x + r || box.max.z < z - r || box.min.z > z + r) continue;
      if (box.max.y <= lo || box.min.y >= hi) continue;
      return false;
    }
  }
  return true;
}

/**
 * Can a standing body walk this line, resting on whatever is under it, with
 * room for its width and height along it (`bodyFits`) -
 * and, `margin` metres to either side of it, is there still something to
 * rest on? See `route()` for why the second question is asked.
 */
export function segmentOnGround(g, a, b, margin = 0) {
  if (!g.collision) return false;
  const length = Math.hypot(b.x - a.x, b.z - a.z);
  const substeps = Math.max(1, Math.ceil(length / (g.cell / WALK_SUBSTEPS)));
  if (!walkable(g.collision, a.x, a.z, a.y, b.x, b.z, b.y, g.half, g.step, substeps)) return false;
  // P20: the body's true width and no straying allowance. A slack here makes the
  // planner pessimistic to pay for a follower that leaves the line (K16b), and it
  // bends 178 of the plant's 380 routes to do it.
  if (!bodyFits(g, a, b, substeps)) return false;
  if (!(margin > 0) || length < 1e-6) return true;
  // The two lines beside it. A body there has strayed, not stepped, so it
  // is held to the line's own height and not to a tread's: the ground it
  // finds has to be within a step of where the line is at that point.
  const nx = -(b.z - a.z) / length * margin;
  const nz = (b.x - a.x) / length * margin;
  for (let s = 0; s <= substeps; s++) {
    const t = s / substeps;
    const x = a.x + (b.x - a.x) * t;
    const z = a.z + (b.z - a.z) * t;
    const y = a.y + (b.y - a.y) * t;
    if (!groundUnder(g.collision, x + nx, z + nz, y, g.step)) return false;
    if (!groundUnder(g.collision, x - nx, z - nz, y, g.step)) return false;
  }
  return true;
}
