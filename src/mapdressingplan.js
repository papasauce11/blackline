/**
 * BLACKLINE - mapdressingplan.js
 *
 * Where the real look's set dressing goes (R15, D139, D146, spec 20.37): a
 * function of the map's collision boxes and nothing else - no rng, no clock,
 * an index-based hash for variety - so the same map is dressed the same way
 * on every page. It returns placements and touches no scene; `mapdressing.js`
 * turns them into instances.
 *
 * A model is a picture of a body (20.37), and dressing is the picture of
 * nothing: it adds no collision and may stand in no body's way, so every
 * placement obeys four rules and `tests/mapdressing.js` holds them from the
 * drawn matrices:
 *
 * 1. Flush to a solid face or flat on a floor. A wall piece sits against a
 *    face, at most `STANDOFF` off it and at most `DEPTH` into it; a floor
 *    piece is under `FLOOR_THICKNESS` and lies on a floor's top. Nothing is
 *    inside any other box.
 * 2. Clear of what a reading looks at: every route (stages, landing edges,
 *    the spots the climb rule names), every site's centre and the spot the
 *    lit-pool reads sample, every vent mouth, and the literal eyes and
 *    targets in `tests/` (`PIXEL_SPOTS`) - and of every decal, so two quads
 *    never fight for a face.
 * 3. It casts and receives no shadow, so the one key light's casters and the
 *    shadow edges the checks read are the ones they were.
 * 4. A handful of kinds, one draw call each.
 *
 * What goes where: pipes along tall thin walls at about three metres and
 * cables on a fence; a cable tray under every ceiling that has air below
 * it; a ceiling rose and the cord down to each lamp; sign and hazard plates
 * at head height on any tall face; a cable up each mast; paper and grime
 * flat on the floors, and tyre marks on the yard's ground. A run is built a
 * metre at a time and kept wherever its metre is clear, so a doorway, a
 * stair or a crate ends a pipe and does not have a pipe through it.
 *
 * Layering (Section 3.1): imports nothing; the map is handed in.
 */

/** A wall piece stands off its face by at most this, metres, and sinks into it by at most `DEPTH`. */
export const STANDOFF = 0.15;
export const DEPTH = 0.05;
/** A floor piece is thinner than this and its underside is within `FLOOR_LIFT` of the floor's top. */
export const FLOOR_THICKNESS = 0.01;
export const FLOOR_LIFT = 0.02;
/** The lit-pool reads sample this far off a site's centre (`SITE_SAMPLE_OFFSET`, tests/pixels.js; the check holds the two equal). */
export const SAMPLE_OFFSET = 3.5;
/** Clear of a site's centre, its sample spot and a vent mouth by this, metres, over the floor and the ceiling alike. */
export const SPOT_CLEAR = 3.0;
/** Clear of a route's stages and edges by this, metres, sideways; of an approach spot by `APPROACH_CLEAR`. */
export const ROUTE_CLEAR = 1.2;
export const APPROACH_CLEAR = 1.6;
/** Clear of a decal by this beyond its half-size. */
export const DECAL_CLEAR = 0.25;

/**
 * Where the suite's own pictures are taken from and at, on the map each is
 * for: `{ a, b, r }` keeps every piece `r` metres (in plan, at any height)
 * from the segment a-b. Each is a literal in a check - the deck's underside
 * and the duct's wall (tests/materials.js), the bay the decals are counted
 * from, the east wall the key light is read on (tests/keylight.js), the
 * container face, the wet lane and the walk between them (tests/yardmaterials.js).
 */
export const PIXEL_SPOTS = {
  plant: [
    { a: [0, -18], b: [0, -18], r: 3.0 },
    { a: [-7, 4.55], b: [-7, 4.55], r: 3.0 },
    { a: [18, -10], b: [28, -12], r: 3.5 },
    { a: [28.5, -8], b: [30, -16], r: 3.0 },
  ],
  yard: [
    { a: [-8.6, -9], b: [-8.6, -9], r: 3.5 },
    { a: [-3, -10], b: [-3, -10], r: 4.0 },
    { a: [-4, -12], b: [-12, -10], r: 3.0 },
  ],
};

const EPS = 0.002;
const CHUNK = 1.0;
const END = 0.25;
const MIN_RUN = 1.5;
/** Hosts a dressing never goes on: what is already a picture of something else, or a way up, or a lip. */
const SKIP = /^(vent|stair|lip|drop-shaft|roof-hatch|fire-escape|crate-|stack-|pallets-|office-cover|server-rack|trailer|roller|skip$|ground-plane)/;
const MAX_PER_KIND = 480;

/** A stable value in [0, 1) from three small integers: the placement's only variety. */
export function mix(a, b = 0, c = 0) {
  let x = Math.imul(a ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(b + 0x7f4a7c15, 0xc2b2ae35) ^ Math.imul(c + 0x165667b1, 0x27d4eb2f);
  x ^= x >>> 15;
  x = Math.imul(x, 0x2c1b3c6d);
  x ^= x >>> 12;
  x = Math.imul(x, 0x297a2d39);
  x ^= x >>> 15;
  return (x >>> 0) / 4294967296;
}

const rectOf = (box) => ({ x0: box.min.x, y0: box.min.y, z0: box.min.z, x1: box.max.x, y1: box.max.y, z1: box.max.z, box });

const overlaps = (a, b) => a.x0 < b.x1 - EPS && a.x1 > b.x0 + EPS
  && a.y0 < b.y1 - EPS && a.y1 > b.y0 + EPS && a.z0 < b.z1 - EPS && a.z1 > b.z0 + EPS;

/** The distance in plan from a rectangle to a point, 0 inside it. */
function planGap(rect, x, z) {
  const dx = Math.max(rect.x0 - x, 0, x - rect.x1);
  const dz = Math.max(rect.z0 - z, 0, z - rect.z1);
  return Math.hypot(dx, dz);
}

/** The shortest plan distance from a rectangle to a segment, sampled every 0.25m (the segments here are metres long). */
export function planGapToSegment(rect, a, b) {
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const steps = Math.max(1, Math.ceil(length / 0.25));
  let best = Infinity;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    best = Math.min(best, planGap(rect, a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t));
  }
  return best;
}

/** The spots in plan a dressing keeps clear of at any height: `{ a, b, r }`, as `PIXEL_SPOTS` is. */
export function clearSpots(map) {
  const spots = [];
  for (const site of map.sites) {
    const { x, z } = site.position;
    spots.push({ a: [x, z], b: [x, z], r: SPOT_CLEAR, what: `site ${site.id}` });
    spots.push({ a: [x + SAMPLE_OFFSET, z], b: [x + SAMPLE_OFFSET, z], r: SPOT_CLEAR, what: `site ${site.id}'s sample spot` });
  }
  for (const vent of map.vents) {
    const alongX = vent.axis === 'x';
    const cross = alongX ? (vent.min.z + vent.max.z) / 2 : (vent.min.x + vent.max.x) / 2;
    for (const end of [alongX ? vent.min.x : vent.min.z, alongX ? vent.max.x : vent.max.z]) {
      const at = alongX ? [end, cross] : [cross, end];
      spots.push({ a: at, b: at, r: SPOT_CLEAR, what: `the mouth of ${vent.tag}` });
    }
  }
  for (const spot of PIXEL_SPOTS[map.id] || []) spots.push({ ...spot, what: 'a read the suite takes' });
  return spots;
}

/**
 * The boxes of space a route owns, `{ x0..z1, what }`: each stage and each
 * landing edge grown sideways, and a cell round every spot the climb rule
 * names for a stage or an edge (where a body stands to climb). Read off
 * `map.routes`, `map.routeLighting` and `_supportApproaches` - the machinery
 * the route checks read - and not off any list of this file's.
 */
export function routeZones(map) {
  const zones = [];
  const grow = (box, by, up, what) => zones.push({
    x0: box.min.x - by, x1: box.max.x + by, z0: box.min.z - by, z1: box.max.z + by,
    y0: box.min.y - 0.5, y1: box.max.y + up, what,
  });
  const climbed = new Set();
  for (const route of map.routes) {
    for (const box of route.stages.flat()) {
      if (typeof box === 'string') continue;
      grow(box, ROUTE_CLEAR, 3, `${route.id}: ${box.tag}`);
      climbed.add(box);
    }
  }
  if (map.routeLighting) {
    for (const edge of map.routeLighting.edges) {
      grow(edge.box, ROUTE_CLEAR, 3, `${edge.route}: the edge on ${edge.box.tag}`);
      climbed.add(edge.box);
    }
  }
  for (const box of climbed) {
    for (const spot of map._supportApproaches(box)) {
      zones.push({
        x0: spot.x - APPROACH_CLEAR, x1: spot.x + APPROACH_CLEAR, z0: spot.z - APPROACH_CLEAR, z1: spot.z + APPROACH_CLEAR,
        y0: spot.y - 0.5, y1: spot.y + 3, what: `an approach to ${box.tag} from ${spot.box.tag}`,
      });
    }
  }
  return zones;
}

/**
 * @typedef {object} Placement
 * @property {string} kind pipe, cable, tray, sign, hazard, litter or grime
 * @property {'box'|'cyl'} shape a unit box scaled to `size`, or a unit cylinder of radius `size[0]`, length `size[1]`
 * @property {number[]} centre
 * @property {number[]} size
 * @property {'x'|'y'|'z'} [axis] a cylinder's long axis
 * @property {number} [yaw] a floor piece's turn about the vertical
 * @property {number} tone 0..1 between the kind's two colours
 * @property {string} host the tag of the solid it is on
 */

/**
 * Every placement for the map, in the order they were made.
 * @param {import('./mapkit.js').GameMap} map
 * @returns {Placement[]}
 */
export function planDressing(map) {
  const rects = map.collision.boxes.map(rectOf);
  const zones = routeZones(map);
  const spots = clearSpots(map);
  const decals = (map.decals || []).map((d) => {
    const r = Math.max(d.w, d.h) / 2 + DECAL_CLEAR;
    return { x0: d.position.x - r, x1: d.position.x + r, y0: d.position.y - r, y1: d.position.y + r, z0: d.position.z - r, z1: d.position.z + r };
  });
  const placements = [];
  const counts = {};

  /** Is the bounds free: on nothing but `host`, and clear of every route, spot and decal? */
  const clear = (b, host) => {
    for (const r of rects) if (r.box !== host && overlaps(b, r)) return false;
    for (const z of zones) if (overlaps(b, z)) return false;
    for (const d of decals) if (overlaps(b, d)) return false;
    for (const s of spots) if (planGapToSegment(b, s.a, s.b) < s.r) return false;
    return true;
  };
  /** The highest floor top at or under `y` at a point in plan, or null. */
  const floorAt = (x, z, y) => {
    let best = null;
    for (const r of rects) {
      if (r.box.vent || !r.box.solid || r.box.glass) continue;
      if (x < r.x0 || x > r.x1 || z < r.z0 || z > r.z1 || r.y1 > y + 0.05) continue;
      if (best === null || r.y1 > best) best = r.y1;
    }
    return best;
  };
  const add = (p) => {
    counts[p.kind] = (counts[p.kind] || 0) + 1;
    if (counts[p.kind] <= MAX_PER_KIND) placements.push(p);
  };
  const tagOf = (box) => box.tag || 'solid';

  // The four vertical faces of a box, as a plane, which way is out, and the span along it.
  const facesOf = (b) => [
    { axis: 'x', sign: 1, plane: b.x1, a0: b.z0, a1: b.z1 },
    { axis: 'x', sign: -1, plane: b.x0, a0: b.z0, a1: b.z1 },
    { axis: 'z', sign: 1, plane: b.z1, a0: b.x0, a1: b.x1 },
    { axis: 'z', sign: -1, plane: b.z0, a0: b.x0, a1: b.x1 },
  ];
  /** The bounds of a piece on a face: `along` span, `up` span, standing `out` from the plane (negative is into it). */
  const onFace = (f, along, up, out) => {
    const [o0, o1] = f.sign > 0 ? [f.plane + out[0], f.plane + out[1]] : [f.plane - out[1], f.plane - out[0]];
    return f.axis === 'x'
      ? { x0: o0, x1: o1, z0: along[0], z1: along[1], y0: up[0], y1: up[1] }
      : { z0: o0, z1: o1, x0: along[0], x1: along[1], y0: up[0], y1: up[1] };
  };
  const mid = (b) => [(b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2, (b.z0 + b.z1) / 2];
  const dims = (b) => [b.x1 - b.x0, b.y1 - b.y0, b.z1 - b.z0];
  /** The floors a wall's face stands over: the first, and the one a storey up where the deck is there. */
  const levelsAt = (f, host, c) => {
    const x = f.axis === 'x' ? f.plane + f.sign * 0.35 : c;
    const z = f.axis === 'x' ? c : f.plane + f.sign * 0.35;
    const first = floorAt(x, z, host.y0 + 0.3);
    if (first === null) return [null, null];
    const upper = floorAt(x, z, first + 6.35);
    return [first, upper !== null && upper > first + 1 && host.y1 - upper >= 3.6 ? upper : null];
  };

  /** Walk a face a metre at a time; `piece(c0, c1, i)` gives a chunk's bounds and the level it is on, or null. Runs are the unbroken stretches. */
  const walk = (f, piece) => {
    const n = Math.floor((f.a1 - f.a0 - 2 * END) / CHUNK);
    const found = [];
    let run = null;
    for (let i = 0; i < n; i++) {
      const c0 = f.a0 + END + i * CHUNK;
      const got = piece(c0, c0 + CHUNK, i);
      if (got && run && run.key === got.key && run.i1 === i - 1) { run.c1 = c0 + CHUNK; run.i1 = i; continue; }
      if (run) found.push(run);
      run = got ? { key: got.key, c0, c1: c0 + CHUNK, i1: i, bounds: got.bounds } : null;
    }
    if (run) found.push(run);
    return found.filter((r) => r.c1 - r.c0 >= MIN_RUN);
  };

  const hosts = rects.filter((r) => r.box.solid && !r.box.glass && !r.box.vent && !SKIP.test(tagOf(r.box)));
  const hostIndex = new Map(rects.map((r, i) => [r, i]));

  // ---- pipes (and, on a fence, cables) along tall thin walls ---------------------------------
  for (const host of hosts) {
    const [dx, , dz] = dims(host);
    const tag = tagOf(host.box);
    if (host.y1 - host.y0 < 3.2 || Math.min(dx, dz) > 0.8 || Math.max(dx, dz) < 2.5) continue;
    const hi = hostIndex.get(host);
    const fence = /fence/.test(tag);
    facesOf(host).forEach((f, fi) => {
      if (f.a1 - f.a0 < 2.5) return;
      for (let level = 0; level < 2; level++) {
        // One to two pipes a face; a fence carries two cables, high and low.
        const specs = fence
          ? [{ kind: 'cable', r: 0.02, y: 2.9 }, { kind: 'cable', r: 0.03, y: 1.2 }]
          : (() => {
            const r1 = 0.05 + 0.07 * mix(hi, fi, 11 + level);
            const y1 = 2.95 + 0.3 * mix(hi, fi, 21 + level);
            const out = [{ kind: 'pipe', r: r1, y: y1 }];
            const r2 = 0.04 + 0.05 * mix(hi, fi, 31 + level);
            if (mix(hi, fi, 41 + level) < 0.4 && y1 - r1 - r2 - 0.05 >= 2.7) out.push({ kind: 'pipe', r: r2, y: y1 - r1 - r2 - 0.05 });
            return out;
          })();
        specs.forEach((spec, si) => {
          const found = walk(f, (c0, c1, i) => {
            if (mix(hi, fi * 7 + si, level * 131 + Math.floor(i / 6)) > 0.55) return null;
            const base = levelsAt(f, host, (c0 + c1) / 2)[level];
            if (base === null) return null;
            const y = base + spec.y;
            const bounds = onFace(f, [c0, c1], [y - spec.r, y + spec.r], [-0.005, 2 * spec.r - 0.005]);
            if (bounds.y0 < host.y0 + 0.05 || bounds.y1 > host.y1 - 0.05 || !clear(bounds, host.box)) return null;
            return { key: base, bounds };
          });
          for (const run of found) {
            const span = onFace(f, [run.c0, run.c1], [run.bounds.y0, run.bounds.y1], [-0.005, 2 * spec.r - 0.005]);
            add({
              kind: spec.kind, shape: 'cyl', centre: mid(span), size: [spec.r, run.c1 - run.c0, spec.r],
              axis: f.axis === 'x' ? 'z' : 'x', tone: mix(hi, fi, 51 + si + level * 3), host: tag,
            });
          }
        });
      }
    });
  }

  // ---- a cable up each mast ----------------------------------------------------------------
  for (const host of hosts) {
    const [dx, , dz] = dims(host);
    const tag = tagOf(host.box);
    if (!/^mast/.test(tag) || Math.max(dx, dz) > 0.5 || host.y1 - host.y0 < 4) continue;
    const hi = hostIndex.get(host);
    const f = facesOf(host)[Math.floor(mix(hi, 3, 61) * 4)];
    const r = 0.02;
    const mid0 = (f.a0 + f.a1) / 2;
    const bounds = onFace(f, [mid0 - r, mid0 + r], [host.y0 + 0.35, host.y1 - 0.3], [-0.003, 2 * r - 0.003]);
    if (!clear(bounds, host.box)) continue;
    add({ kind: 'cable', shape: 'cyl', centre: mid(bounds), size: [r, bounds.y1 - bounds.y0, r], axis: 'y', tone: mix(hi, 4, 62), host: tag });
  }

  // ---- trays under the ceilings ------------------------------------------------------------
  for (const host of hosts) {
    const [dx, dy, dz] = dims(host);
    const tag = tagOf(host.box);
    if (host.y0 < 2.8 || dy > 1.2 || Math.min(dx, dz) < 1.0 || Math.max(dx, dz) < 3) continue;
    const alongX = dx >= dz;
    const hi = hostIndex.get(host);
    const lo = alongX ? host.z0 : host.x0;
    const hiEdge = alongX ? host.z1 : host.x1;
    const a0 = alongX ? host.x0 : host.z0;
    const a1 = alongX ? host.x1 : host.z1;
    const lines = Math.max(1, Math.floor((hiEdge - lo) / 5.5));
    for (let k = 0; k < lines; k++) {
      const across = lo + (hiEdge - lo) * (k + 0.5) / lines;
      let run = null;
      const flush = () => {
        if (run && run.c1 - run.c0 >= MIN_RUN) {
          const b = alongX
            ? { x0: run.c0, x1: run.c1, z0: across - 0.16, z1: across + 0.16, y0: host.y0 - 0.05, y1: host.y0 + 0.01 }
            : { z0: run.c0, z1: run.c1, x0: across - 0.16, x1: across + 0.16, y0: host.y0 - 0.05, y1: host.y0 + 0.01 };
          add({ kind: 'tray', shape: 'box', centre: mid(b), size: dims(b), tone: mix(hi, k, 71), host: tag });
        }
        run = null;
      };
      const n = Math.floor((a1 - a0 - 2 * END) / CHUNK);
      for (let i = 0; i < n; i++) {
        const c0 = a0 + END + i * CHUNK;
        const b = alongX
          ? { x0: c0, x1: c0 + CHUNK, z0: across - 0.16, z1: across + 0.16, y0: host.y0 - 0.05, y1: host.y0 + 0.01 }
          : { z0: c0, z1: c0 + CHUNK, x0: across - 0.16, x1: across + 0.16, y0: host.y0 - 0.05, y1: host.y0 + 0.01 };
        const wanted = mix(hi, k, 81 + Math.floor(i / 8)) < 0.45;
        if (wanted && clear(b, host.box)) {
          if (run) run.c1 = c0 + CHUNK; else run = { c0, c1: c0 + CHUNK };
        } else flush();
      }
      flush();
    }
  }

  // ---- a ceiling rose and a cord at every lamp ---------------------------------------------
  for (const lamp of map.lights) {
    const { x, y, z } = lamp.position;
    const top = y + 0.24; // the map's own housing stands on the lamp
    const over = (r) => r.box.solid && !r.box.glass && x >= r.x0 && x <= r.x1 && z >= r.z0 && z <= r.z1;
    let above = null;
    for (const r of rects) if (over(r) && r.y0 >= top + 0.2 && (!above || r.y0 < above.y0)) above = r;
    if (above && above.y0 - top <= 8) {
      const half = Math.min(0.1, above.x1 - x, x - above.x0, above.z1 - z, z - above.z0) - 0.005;
      const rose = { x0: x - half, x1: x + half, z0: z - half, z1: z + half, y0: above.y0 - 0.05, y1: above.y0 + 0.01 };
      const cord = { x0: x - 0.012, x1: x + 0.012, z0: z - 0.012, z1: z + 0.012, y0: top, y1: rose.y0 + 0.005 };
      if (half >= 0.05 && clear(rose, above.box) && clear(cord, above.box)) {
        add({ kind: 'tray', shape: 'box', centre: mid(rose), size: dims(rose), tone: 0.5, host: tagOf(above.box) });
        add({ kind: 'cable', shape: 'cyl', centre: mid(cord), size: [0.012, cord.y1 - cord.y0, 0.012], axis: 'y', tone: 0.2, host: tagOf(above.box) });
      }
      continue;
    }
    // A lamp hung straight from a mast's arm has no ceiling: its clamp is a block on the arm's free end.
    const arm = rects.find((r) => over(r) && r.y0 <= y + 0.1 && r.y1 >= y + 0.1 && /arm/.test(tagOf(r.box)));
    if (!arm) continue;
    const long = arm.x1 - arm.x0 >= arm.z1 - arm.z0 ? 'x' : 'z';
    const lampAlong = long === 'x' ? x : z;
    const f = facesOf(arm).filter((face) => face.axis === long).sort((p, q) => Math.abs(p.plane - lampAlong) - Math.abs(q.plane - lampAlong))[0];
    const across = long === 'x' ? z : x;
    const bounds = onFace(f, [across - 0.09, across + 0.09], [arm.y0 - 0.03, arm.y1 + 0.03], [-0.005, 0.07]);
    if (clear(bounds, arm.box)) add({ kind: 'tray', shape: 'box', centre: mid(bounds), size: dims(bounds), tone: 0.5, host: tagOf(arm.box) });
  }

  // ---- sign and hazard plates at head height -----------------------------------------------
  for (const host of hosts) {
    const tag = tagOf(host.box);
    if (host.y1 - host.y0 < 2.2 || /^mast/.test(tag)) continue;
    const hi = hostIndex.get(host);
    facesOf(host).forEach((f, fi) => {
      if (f.a1 - f.a0 < 1.4) return;
      const n = Math.floor((f.a1 - f.a0 - 2 * END) / 3.0);
      for (let i = 0; i < n; i++) {
        if (mix(hi, fi * 5 + 1, 91 + i) > 0.16) continue;
        const hazard = mix(hi, fi, 92 + i) < 0.4;
        const w = hazard ? 0.7 : 0.5;
        const h = hazard ? 0.3 : 0.36;
        const centre = f.a0 + END + (i + 0.2 + 0.6 * mix(hi, fi, 93 + i)) * 3.0;
        if (centre - w / 2 < f.a0 + END || centre + w / 2 > f.a1 - END) continue;
        const base = levelsAt(f, host, centre)[0];
        if (base === null) continue;
        const y = base + 1.58 + 0.17 * mix(hi, fi, 94 + i);
        const bounds = onFace(f, [centre - w / 2, centre + w / 2], [y - h / 2, y + h / 2], [-0.005, 0.02]);
        if (bounds.y0 < host.y0 + 0.05 || bounds.y1 > host.y1 - 0.05 || !clear(bounds, host.box)) continue;
        add({ kind: hazard ? 'hazard' : 'sign', shape: 'box', centre: mid(bounds), size: dims(bounds), tone: mix(hi, fi, 95 + i), host: tag });
      }
    });
  }

  // ---- paper, grime and tyre marks flat on the floors --------------------------------------
  const floors = rects.filter((r) => r.box.solid && /^(deck-|walkway-floor|ground-plane)/.test(tagOf(r.box)));
  const cell = 2.6;
  const flat = (host, kind, x, z, w, d, yaw, tone) => {
    const hx = (Math.abs(Math.cos(yaw)) * w + Math.abs(Math.sin(yaw)) * d) / 2;
    const hz = (Math.abs(Math.sin(yaw)) * w + Math.abs(Math.cos(yaw)) * d) / 2;
    const b = { x0: x - hx, x1: x + hx, z0: z - hz, z1: z + hz, y0: host.y1 + 0.002, y1: host.y1 + 0.008 };
    if (b.x0 < host.x0 + 0.05 || b.x1 > host.x1 - 0.05 || b.z0 < host.z0 + 0.05 || b.z1 > host.z1 - 0.05 || !clear(b, host.box)) return;
    add({ kind, shape: 'box', centre: mid(b), size: [w, 0.006, d], yaw, tone, host: tagOf(host.box) });
  };
  for (const host of floors) {
    const hi = hostIndex.get(host);
    const nx = Math.floor((host.x1 - host.x0) / cell);
    const nz = Math.floor((host.z1 - host.z0) / cell);
    for (let i = 0; i < nx; i++) {
      for (let j = 0; j < nz; j++) {
        const seed = i * 977 + j;
        const x = host.x0 + (i + 0.15 + 0.7 * mix(hi, seed, 101)) * cell;
        const z = host.z0 + (j + 0.15 + 0.7 * mix(hi, seed, 102)) * cell;
        const pick = mix(hi, seed, 103);
        const yaw = mix(hi, seed, 104) * Math.PI;
        if (pick < 0.07) {
          for (let s = 0; s < 3; s++) flat(host, 'litter', x + 0.2 * s, z + 0.12 * s, 0.21, 0.297, yaw + 0.5 * s, mix(hi, seed, 105 + s));
        } else if (pick < 0.12) {
          flat(host, 'grime', x, z, 0.3 + 0.5 * mix(hi, seed, 110), 0.06 + 0.1 * mix(hi, seed, 111), yaw, mix(hi, seed, 112));
        } else if (map.id === 'yard' && tagOf(host.box) === 'ground-plane' && pick < 0.2) {
          // Two tracks a wheelbase apart, along the lane.
          const along = mix(hi, seed, 113) < 0.5;
          for (const side of [-0.8, 0.8]) flat(host, 'grime', x + (along ? side : 0), z + (along ? 0 : side), along ? 0.2 : 3.2, along ? 3.2 : 0.2, 0, 0.1);
        }
      }
    }
  }
  return placements;
}
