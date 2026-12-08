/**
 * BLACKLINE - tests/wardenground.js
 *
 * AUTO suite: B9, the Warden stays grounded. The redesign's asymmetry is one
 * sentence - the Shade climbs anything within reach, the Warden climbs
 * nothing - and A1 turned the second half into data: `map.wardenGround`,
 * every cell a walking body can reach from its spawns, flooded with the
 * Warden's own step. This check does not re-derive it. It plays the game
 * with the AI driving - a patrol, a plant to defend and defuse, a Shade to
 * chase - through the real fixed step, and asks on every one of them
 * whether the Warden's feet are on that ground. If the AI ever climbs,
 * vaults, gets shoved onto a crate or pushed through a floor, this is where
 * it shows.
 *
 * And one walk is driven by hand (K14). The plant's west deck is a strip two
 * cells wide beside the hall void, and the flood counts a cell as ground when
 * any sliver of the body's footprint overlaps a top face: so the ring's
 * cells ran down the void's rim with their centres over nothing, and a
 * Warden sent from (-29.25, 6, -18.25) to the hall's stair foot walked them,
 * strayed a tenth of a metre and fell the six metres to the hall floor. The
 * soak's patrol never takes that leg, so it never saw it. Clause 4 stands the
 * Warden there, paths it to the stair foot and steps it through the real
 * fixed step, asking on every frame that its feet are on its ground and, for
 * as long as it is walking the deck, that they are not a step below it.
 *
 * The second check here (H122) holds the split that took the route search and
 * the firmness predicate out of mapground.js into mapgroundsearch.js: read from
 * source, sized, and then run - the search on the live ground, and every
 * intermediate cell of the route the AI's own margin asks for held to the
 * collision world's answer and not to `firmCell`'s.
 *
 * **The break to make** (it must go red): in `mapgroundsearch.js`, make
 * `firmCell` `return true` unconditionally. Clause c goes red on "every
 * intermediate cell is firm" - the firm search then walks the rim cells the
 * flood proved, and `groundUnder` says none of them has deck under its centre
 * - and on the sweep that holds `firmCell` to `groundUnder` cell by cell.
 *
 * Registered from tests/index.js. Nothing here imports main.js (Section 3.1).
 */

import { CONFIG } from '../config.js';
import { groundUnder } from '../groundprobe.js';
import { searchCells, firmCell, segmentOnGround } from '../mapgroundsearch.js';
import { moduleText } from './moduletexts.js';
import { AI_STATE } from '../systems/ai.js';
import { CHARGE } from '../systems/objective.js';
import { plantAt } from './plantspots.js';
import { exploreSeed } from './seeds.js';

/** The match the Warden is driven through here. `?seed=` moves it; see tests/seeds.js. */
const SOAK_SEED = exploreSeed('warden-ground-soak', 20260914);

const W = CONFIG.warden;
/** A cell centre is at most this far from a foot standing between cells. */
const CELL_NEAR = CONFIG.map.wardenGroundCell * 1.1;
/**
 * How far above its ground an airborne Warden may be. Walking DOWN a stair
 * it is in the air between treads - at 3 m/s it clears a 0.4m tread before
 * it has fallen 0.3m and lands two down - so a descent is a series of short
 * falls over ground that is a little below the feet. A metre is three
 * treads; the deck is six.
 */
const DESCENT = 1.0;

/** The stand the walk-off was measured at, and the tag of the node its leg was for. */
const RING_STAND = { x: -29.25, z: -18.25 };
const RING_NODE_TAG = 'stair-hall-foot';
/** The walk laid, over walking speed, times this, plus `RING_TURNS` seconds, is the time allowed (as patrolleg.js allows a leg). */
const RING_SLACK = 1.5;
const RING_TURNS = 4;

/**
 * Is a foot at `at` on the Warden's ground? Standing: a floor of the column
 * under it within a step - or, since a body stands between cell centres and
 * a column whose centre is inside a wall has no floors while the body beside
 * it is fine, of a cell within one cell's reach. Airborne: a floor that
 * close, no more than `DESCENT` below the feet and no more than a step above
 * them, so a stair is walked down and a deck edge is not.
 */
export function onGround(ground, at, grounded) {
  const drop = grounded ? W.stepHeight : DESCENT;
  const near = (y) => y <= at.y + W.stepHeight && y >= at.y - drop;
  if (ground.floorsAt(at.x, at.z).some(near)) return true;
  return ground.cellsWithin(at, CELL_NEAR).some((cell) => near(cell.y));
}

/**
 * Clause 4: the measured deck-ring walk. Returns what it found as
 * `{ problems, fact }`; the plant has the ring and the yard has no stand like it.
 */
function walkRing(h) {
  const dt = CONFIG.time.fixedDt;
  h.initMatch({ mode: 'competitive', role: CONFIG.match.humanRole, ai: true, objective: true });
  h.menu.hide();
  h.input.clearAll();
  const ground = h.map.wardenGround;
  const node = h.map.waypoints.find((n) => n && n.tag === RING_NODE_TAG);
  if (!node) return { problems: [], fact: `no ${RING_NODE_TAG} node on this map, so no deck ring to walk` };
  const deck = Math.max(...h.map.waypoints.filter(Boolean).map((n) => n.position.y));
  const stand = { x: RING_STAND.x, y: deck, z: RING_STAND.z };
  if (!ground.cellAt(stand)) return { problems: [`(${RING_STAND.x}, ${RING_STAND.z}) is on no cell of the Warden's ground at y ${deck}: the stand this clause was measured at has moved`], fact: '' };

  const { warden, wardenAI: ai } = h;
  warden.reset({ position: stand, yaw: 0 });
  ai._enter(AI_STATE.PATROL);
  ai._pauseTimer = 0;
  ai.stuckCount = 0;
  ai.stuckTimer = 0;
  ai._stuckAnchor.x = stand.x;
  ai._stuckAnchor.z = stand.z;
  ai._pathTo(node.position);
  const points = ai._route.length;
  let planned = 0;
  let from = stand;
  for (const p of ai._route) { planned += Math.hypot(p.x - from.x, p.z - from.z); from = p; }
  const limit = (planned / W.walkSpeed) * RING_SLACK + RING_TURNS;

  const at = { x: 0, y: 0, z: 0 };
  const problems = [];
  let lowest = { y: Infinity, x: 0, z: 0 };
  let frames = 0;
  let arrived = false;
  let onDeck = true;
  const steps = Math.round(limit / dt);
  for (let f = 0; f < steps && !arrived; f++) {
    // Which floor the leg is on is the point it is walking to: once that is
    // below the deck the body is on the stair, and the descent is allowed.
    const target = ai._route[ai._routeIndex];
    if (target && target.y < deck - W.stepHeight) onDeck = false;
    warden.step(dt, ai.step(dt, { shade: null }));
    frames++;
    at.x = warden.position.x;
    at.y = warden.feetY;
    at.z = warden.position.z;
    if (onDeck && at.y < lowest.y) lowest = { y: at.y, x: at.x, z: at.z };
    if (!onGround(ground, at, warden.grounded) && problems.length < 3) {
      problems.push(`frame ${f}: feet off the Warden's ground at (${at.x.toFixed(2)}, ${at.y.toFixed(2)}, ${at.z.toFixed(2)})`);
    }
    if (onDeck && at.y < deck - W.stepHeight && problems.length < 3) {
      problems.push(`frame ${f}: off the deck, feet at ${at.y.toFixed(2)} where the deck is ${deck}, at (${at.x.toFixed(2)}, ${at.z.toFixed(2)}), walking to route point ${ai._routeIndex} of ${points}`);
      onDeck = false;
    }
    arrived = Math.hypot(at.x - node.position.x, at.z - node.position.z) <= CONFIG.ai.waypointArriveRadius + 0.2
      && Math.abs(at.y - node.position.y) <= CONFIG.ai.waypointArriveRise + 0.15;
  }
  if (!arrived) problems.push(`${frames} frames (${(frames * dt).toFixed(1)}s of ${limit.toFixed(1)}s allowed) and the Warden never reached ${RING_NODE_TAG}`);
  return {
    problems,
    fact: `the deck ring from (${RING_STAND.x}, ${deck}, ${RING_STAND.z}) to ${RING_NODE_TAG}: ${frames} frames over ${points} route points, `
      + `lowest feet on the deck ${lowest.y.toFixed(2)}m (${lowest.x.toFixed(2)}, ${lowest.z.toFixed(2)}) against its ${deck}m, ${arrived ? 'arrived' : 'did not arrive'}`,
  };
}

/** `mapground.js` is held under this many lines; the move took it from 578. */
const GROUND_LINES = 520;
/** Legs shorter or longer than this (metres) are not the search's to prove: too short to bend, too long for the cap. */
const LEG_NEAR = 3;
const LEG_FAR = 25;

/** A module's line count, as `wc -l` counts it. */
const lineCount = (body) => body.split('\n').length - (body.endsWith('\n') ? 1 : 0);

/** Where a cell id is: grid indices, which floor, and the floor's height. */
function cellOf(g, id) {
  const k = id % 4;
  const key = (id - k) / 4;
  const i = key % g.nx;
  const j = (key - i) / g.nx;
  return { i, j, k, y: g.columns.get(key)[k] };
}

/**
 * Legs read off the map's own waypoint graph: each link whose two ends are on
 * the ground, on one floor, a few metres apart. Nothing plant-only - the yard
 * has its own graph - and the plant's deck-ring leg is added when it is there.
 */
function groundLegs(h) {
  const g = h.map.wardenGround;
  const legs = [];
  for (const a of h.map.waypoints) {
    if (!a) continue;
    for (const id of a.links) {
      const b = h.map.waypoints[id];
      if (!b || b.id < a.id) continue;
      const d = Math.hypot(b.position.x - a.position.x, b.position.z - a.position.z);
      if (d < LEG_NEAR || d > LEG_FAR || Math.abs(b.position.y - a.position.y) > W.stepHeight) continue;
      const start = g.cellAt(a.position);
      const goal = g.cellAt(b.position);
      if (start && goal) legs.push({ from: a.position, to: b.position, start, goal, tag: `${a.id}-${b.id}` });
    }
  }
  const node = h.map.waypoints.find((n) => n && n.tag === RING_NODE_TAG);
  const deck = Math.max(...h.map.waypoints.filter(Boolean).map((n) => n.position.y));
  const stand = { x: RING_STAND.x, y: deck, z: RING_STAND.z };
  const ring = node && g.cellAt(stand) ? g.cellAt(node.position) : null;
  if (ring) legs.push({ from: stand, to: node.position, start: g.cellAt(stand), goal: ring, tag: 'deck-ring' });
  return legs;
}

/** The ids of a search's chain from goal back to start, or null if it does not reach start. */
function chainOf(parent, startId, goalId) {
  const ids = [];
  for (let id = goalId; id !== undefined; id = parent.get(id)) {
    ids.push(id);
    if (id === startId) return ids;
    if (ids.length > parent.size) return null;
  }
  return null;
}

async function checkSplit(h) {
  const problems = [];
  const origin = location.origin;
  const ground = await moduleText(origin, 'src/mapground.js');
  const search = await moduleText(origin, 'src/mapgroundsearch.js');

  // a. The split, read from source.
  for (const name of ['_search', '_firm', '_segmentOnGround']) {
    if (new RegExp(`^\\s*${name}\\(`, 'm').test(ground.code)) problems.push(`a: mapground.js still defines ${name}()`);
  }
  // The two names mapground.js calls for itself. `firmCell` is not among
  // them by design: only the search consults it, so importing it here would
  // be a dead import. What the split owes is that the new module exports it
  // and that the search still asks it.
  for (const name of ['searchCells', 'segmentOnGround']) {
    const from = new RegExp(`import\\s*\\{[^}]*\\b${name}\\b[^}]*\\}\\s*from\\s*'\\./mapgroundsearch\\.js'`);
    if (!from.test(ground.body)) problems.push(`a: mapground.js does not import ${name} from ./mapgroundsearch.js`);
  }
  for (const name of ['searchCells', 'firmCell', 'segmentOnGround']) {
    if (!new RegExp(`export\\s+function\\s+${name}\\s*\\(`).test(search.code)) problems.push(`a: mapgroundsearch.js does not export ${name}()`);
  }
  // Once as its own definition, and at least once as the search's question.
  if ((search.code.match(/\bfirmCell\s*\(/g) || []).length < 2) problems.push('a: nothing in mapgroundsearch.js calls firmCell: the search has stopped asking whether a cell is firm');
  if (/class\s+WardenGround/.test(search.code)) problems.push('a: mapgroundsearch.js declares WardenGround: the class has moved with the search');
  if (/from\s*'\.\/mapground\.js'/.test(search.body)) problems.push('a: mapgroundsearch.js imports ./mapground.js: a cycle, and layering is downward');

  // b. The size the split bought.
  const lines = lineCount(ground.body);
  if (!(lines < GROUND_LINES)) problems.push(`b: mapground.js is ${lines} lines, not under ${GROUND_LINES}: the split has been folded back`);

  // c. The search is live and composed.
  const g = h.map.wardenGround;
  const legs = groundLegs(h);
  if (!legs.length) problems.push("c: no waypoint link has both ends on the Warden's ground to search between");
  let chained = null;
  let routed = 0;
  let intermediates = 0;
  for (const leg of legs) {
    const startId = g.cellId(leg.start.i, leg.start.j, leg.start.k);
    const goalId = g.cellId(leg.goal.i, leg.goal.j, leg.goal.k);
    const plain = searchCells(g, startId, goalId, false);
    if (plain && !chained) {
      const ids = chainOf(plain, startId, goalId);
      if (!ids || ids.length < 2) problems.push(`c: leg ${leg.tag}: the parent map does not chain from goal back to start`);
      else chained = `${leg.tag} over ${ids.length} cells`;
    }
    // What route() does when asked for a margin: the firm search first.
    const firm = searchCells(g, startId, goalId, true);
    if (!firm) continue;
    routed++;
    const ids = chainOf(firm, startId, goalId) || [];
    for (let n = 1; n < ids.length - 1; n++) {
      const cell = cellOf(g, ids[n]);
      intermediates++;
      const under = groundUnder(g.collision, g.centreX(cell.i), g.centreZ(cell.j), cell.y, g.step);
      if (!firmCell(g, cell.i, cell.j, cell.k, cell.y) || !under) {
        if (problems.length < 6) problems.push(`c: leg ${leg.tag}: intermediate cell (${g.centreX(cell.i).toFixed(2)}, ${cell.y.toFixed(2)}, ${g.centreZ(cell.j).toFixed(2)}) is not firm`);
      }
    }
  }
  if (legs.length && !chained) problems.push('c: no leg of the waypoint graph searched through to a goal');
  // firmCell is the collision world's answer, cell by cell, for the whole ground.
  let cells = 0;
  let soft = 0;
  let wrong = 0;
  g.forEach((x, y, z) => {
    const at = g.indexAt(x, z);
    const k = g.floorsAt(x, z).indexOf(y);
    cells++;
    const truth = groundUnder(g.collision, x, z, y, g.step);
    if (!truth) soft++;
    if (firmCell(g, at.i, at.j, k, y) !== truth) wrong++;
  });
  if (wrong) problems.push(`c: firmCell disagrees with groundUnder on ${wrong} of ${cells} cells`);

  // d. The route of a known leg keeps its shape.
  let shape = 'no leg to route';
  const leg = legs[0];
  if (leg) {
    const route = g.route(leg.from, leg.to, Infinity, null, CONFIG.ai.routeEdgeMargin);
    if (!route || route.length < 2) problems.push(`d: leg ${leg.tag}: route() gave ${route ? route.length : 'no'} point(s)`);
    else {
      // A pulled segment is longer than a cell and was tested by the pull; an
      // adjacent pair is a cell edge the flood proved and the pull never asks.
      let pulled = 0;
      for (let n = 1; n < route.length; n++) {
        if (Math.hypot(route[n].x - route[n - 1].x, route[n].z - route[n - 1].z) <= g.cell * 1.5) continue;
        pulled++;
        if (!segmentOnGround(g, route[n - 1], route[n])) problems.push(`d: leg ${leg.tag}: segment ${n} of the route is not walkable`);
      }
      shape = `leg ${leg.tag}: ${route.length} points, ${pulled} pulled segments walkable`;
    }
  }

  return {
    pass: problems.length === 0,
    detail: problems.length === 0
      ? `mapground.js ${lines} lines (under ${GROUND_LINES}) beside mapgroundsearch.js ${lineCount(search.body)}, the one importing the other's searchCells and segmentOnGround and not the reverse, all three exported and the search still asking firmCell; `
        + `the search chained ${chained} and ${routed} of ${legs.length} legs found a firm route with ${intermediates} intermediate cells all firm; `
        + `firmCell agrees with groundUnder on all ${cells} cells (${soft} of them soft); ${shape}`
      : problems.join('; '),
  };
}

export function register(debugTools) {
  debugTools.registerAutoTest({
    id: 'the-warden-never-leaves-its-ground',
    spec: 'Section 6.2 / Section 11 / Block A phase 1 (B9)',
    name: 'Through a patrol, a defended plant and a chase driven by the AI, the Warden is on its own ground every step',
    run: (h) => {
      const problems = [];
      const dt = CONFIG.time.fixedDt;
      h.initMatch({ mode: 'competitive', role: CONFIG.match.humanRole, ai: true, objective: true, seed: SOAK_SEED });
      h.menu.hide();
      h.setPaused(false);
      h.input.clearAll();
      const ground = h.map.wardenGround;
      if (!ground) return { pass: false, detail: 'map.wardenGround was never derived' };
      const warden = h.warden;
      const ai = h.wardenAI;
      // Four rifle rounds kill the Shade and end the chase early.
      h.debugState.godMode = true;

      let steps = 0;
      let off = 0;
      let airborne = 0;
      let highest = -Infinity;
      const states = new Set();
      const phases = [];
      const at = { x: 0, y: 0, z: 0 };
      const watch = (label, count) => {
        let offHere = 0;
        for (let i = 0; i < count; i++) {
          h.stepFrames(1);
          steps++;
          states.add(ai.state);
          at.x = warden.position.x;
          at.y = warden.feetY;
          at.z = warden.position.z;
          highest = Math.max(highest, at.y);
          if (!warden.grounded) airborne++;
          if (!onGround(ground, at, warden.grounded)) {
            offHere++;
            if (off < 3) {
              problems.push(`${label}, step ${i} (${ai.state}): the Warden's feet are off its ground at `
                + `(${at.x.toFixed(2)}, ${at.y.toFixed(2)}, ${at.z.toFixed(2)}), grounded=${warden.grounded}`);
            }
            off++;
          }
        }
        if (!label.includes('+')) phases.push(`${label} ${count} steps, ${offHere} off`);
        else phases[phases.length - 1] = phases[phases.length - 1].replace(/(\d+) steps, (\d+) off$/, (m, s, o) => `${Number(s) + count} steps, ${Number(o) + offHere} off`);
      };

      // 1. A patrol, with the Shade parked at its spawn out of sight.
      watch('patrol', Math.round(20 / dt));

      // 2. A hunt, from the patrol (Section 16 check 12 is the shape): the Shade dropped near the Warden and sprinting in
      // circles - a noise it hears (Section 7.2), a body it may see - so the
      // AI leaves its route for ground it picks itself: SUSPICIOUS,
      // INVESTIGATE, ENGAGE, SEARCH. The phase has to have moved it, or it
      // proved nothing about those states.
      const seenBefore = new Set(states);
      let dropped = false;
      for (let k = 0; k < 8 && !dropped; k++) {
        const angle = (k / 8) * Math.PI * 2;
        const spot = { x: warden.position.x + Math.sin(angle) * 5, y: warden.feetY, z: warden.position.z + Math.cos(angle) * 5 };
        const centre = { x: spot.x, y: spot.y + CONFIG.shade.standHeight / 2 + 0.02, z: spot.z };
        if (!h.map.collision.isClear(centre, h.shade.half)) continue;
        const under = h.map.collision.raycast({ x: spot.x, y: spot.y + 0.1, z: spot.z }, { x: 0, y: -1, z: 0 }, 0.3);
        if (!under) continue;
        h.shade.reset({ position: spot, yaw: angle });
        dropped = true;
      }
      if (!dropped) h.shade.reset(h.map.shadeSpawns[0]);
      h.input.clearAll();
      h.input.heldCodes.add('KeyW');
      h.input.heldCodes.add('ShiftLeft');
      // The hunt ends when the AI has been through SEARCH, or at 20s. The Shade's ground handling
      // is the look's (R9), so the same circles sight the Warden at a different second under
      // `real` - 16s on the yard against classic's none by 20 - and a fixed 20s drew 133 values
      // from a gunfight the check is not about. What it needs from the hunt is the AI off its route.
      const hunt = Math.round(20 / dt);
      for (let i = 0; i < hunt && !states.has(AI_STATE.SEARCH); i += 30) {
        h.shade.yaw += 0.9;
        watch(i === 0 ? 'hunt' : `hunt+${i}`, Math.min(30, hunt - i));
      }
      h.input.clearAll();
      const moved = [...states].filter((state) => !seenBefore.has(state));
      if (!moved.length) problems.push(`the hunt never took the AI out of [${[...seenBefore].join(' ')}]`);

      // 3. A plant, and the AI walking its last leg to defend and defuse it.
      // The charge goes where the plant rule allows, off the ring, at site A.
      const planted = plantAt(h, h.map.sites[0].id);
      if (h.objective.round.charge !== CHARGE.PLANTED) {
        problems.push(`the plant at ${h.map.sites[0].id} did not take in ${planted.toFixed(1)}s`);
      } else {
        // Out of the way, so the defuse is not interrupted by a sighting.
        h.shade.reset(h.map.shadeSpawns[0]);
        watch('defend', Math.round(30 / dt));
        if (!states.has(AI_STATE.DEFEND)) problems.push('the AI never entered DEFEND for the planted charge');
      }

      h.debugState.godMode = false;
      if (h.debugTools.assertionFailures !== 0) problems.push(`${h.debugTools.assertionFailures} runtime assertion failures`);

      // 4. The deck ring, walked by hand: the leg the soak's patrol never takes (K14).
      const ring = walkRing(h);
      problems.push(...ring.problems);
      h.initMatch({ mode: 'competitive', role: CONFIG.match.humanRole, ai: true, objective: true });
      h.menu.hide();
      return {
        pass: problems.length === 0 && off === 0,
        detail: problems.length === 0 && off === 0
          ? `${steps} steps of AI-driven play (${phases.join('; ')}), states [${[...states].join(' ')}]: `
            + `the Warden's feet were on map.wardenGround every step (${airborne} of them airborne, all within `
            + `${DESCENT}m over it - a stair walked down), highest ${highest.toFixed(2)}m; ${ring.fact}`
          : problems.concat(off > 3 ? [`${off} steps off the ground in all`] : []).join('; '),
      };
    },
  });

  debugTools.registerAutoTest({
    id: 'the-ground-search-and-the-firmness-predicate-are-their-own-module',
    spec: 'Section 3.1; Block A phase 8 (A8), K14; H122',
    name: "The Warden ground's route search, firmness test and segment walk live in mapgroundsearch.js, mapground.js is under its size, and the search chains, firm routes have only firm cells, and a known leg routes to walkable segments",
    run: async (h) => {
      h.initMatch({ mode: 'competitive', role: CONFIG.match.humanRole, ai: true, objective: true });
      h.menu.hide();
      h.input.clearAll();
      return checkSplit(h);
    },
  });
}
