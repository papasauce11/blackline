/**
 * BLACKLINE - tests/lookatmos.js
 *
 * AUTO suite (R3, D139, spec 20.37): the real look's atmosphere is put on and
 * taken off by `setLook`, and what it puts on is what the brief says - fog
 * of this map's colour and density, a one-texel shadow edge, the filmic
 * curve at the configured exposure, a graded composite - and `classic` hands
 * back the page it was given.
 *
 * The hard clause is read off a frame and not off a flag: a straight run of
 * the map's own shadow edge on flat floor is found by casting from the key,
 * a camera 6m up looks down across it, and the luma along a row through that
 * edge is measured 10% to 90% of the step, in classic and in real. Nothing is
 * added to the scene, so the key stays the one caster.
 *
 * **The buffer is the one the page has, and the number is scaled to it.** The
 * edge's width in pixels is the shadow map's texel over the buffer's pixel,
 * so the ceiling is the reference's (1280 wide, a 1024 map) times the buffer's
 * width over 1280 and the preset's map over 1024 the other way. `low` has a
 * 512 map and a 0.7 buffer and the edge is 1.4x as wide there, and a fixed
 * number would be reading the preset (H28).
 *
 * **R3b, the texel (clauses (i) and (ii) below, in this same check).** The
 * edge is a texel of the key's map, so the real look also takes a one-tap
 * `Basic` filter and a map `shadowMapScale` times the preset's. (i) reads the
 * renderer's type and the key's `mapSize` in both looks; (ii) holds the real
 * edge to `REAL_EDGE_HARD` pixels, unnormalised. The breaks: set
 * `SHADOW_TYPES.Basic` to `THREE.PCFShadowMap` (lookatmos.js) and (i)'s type
 * clause reds; remove the `applyKeyShadowMap` call from `toReal` and (i)'s size
 * clause and (ii) red. One check, not a new one: the clauses share the stand,
 * the lens and the classic restore, and a second would repeat all three.
 *
 * **The edge is read on what the key alone adds (R10d-y).** The scan finds the
 * step by its slope and walks the 10% and 90% points off the plateaus, so what
 * it measures is the luma profile, and the profile carries everything that is
 * not the shadow: the ambient, the fill, the lamps, the floor's texture and the
 * grade. The yard's warm floodlight key (D146) left a 7 luma step over a 6.8
 * floor where classic has 13, and the walk read the same shadow map's edge at
 * 7px against 4px with no map moved; holding the key's colour at classic's did
 * not move it, so the tint was never the lever. The edge is therefore read on
 * the difference of two frames, key on minus key at nothing, both ungraded - as
 * R10c's wall clause reads what the key adds over the key-off wall - which is
 * the shadow map's edge and nothing else. Every other clause reads the plain
 * frame, and one reds if the key's intensity or the grade is not put back.
 *
 * Registered from tests/index.js. Nothing here imports main.js (Section 3.1).
 */

import * as THREE from 'three';
import { CONFIG } from '../config.js';
import { look, setLook } from '../look.js';
import { createLens, meanLuma, quiesce } from './pixels.js';
import { ungraded } from './materials.js';

const N = CONFIG.lookAtmosphere;

const TONE = { ACESFilmic: THREE.ACESFilmicToneMapping };
const SHADOW = { Basic: THREE.BasicShadowMap, PCF: THREE.PCFShadowMap };

/** The camera: this high over the edge, this far back from it along the edge's line. */
const EYE_UP = 6;
const EYE_BACK = 2;
/** Rows averaged either side of the screen's middle row, so one speck of floor is not the edge. */
const ROWS = 24;
/** The step has to be this deep (luma, 0..255) for there to be an edge to measure. */
const MIN_STEP = 4;
/** The plateaus are read this far from the edge and no further, in pixels of the 1280 reference: past the edge's own width, inside the vignette's slope. */
const NEAR = 50;
const FAR = 150;
/** The candidate floor points are this far apart, metres. */
const GRID = 3;
/** A place is tried in classic and taken if its step is under this many pixels (1280 reference, 1024 map): wider is a lamp's pool or a wall, not a shadow's edge. */
const SANE = 60;
/** ...and this many places are tried before the check says there is none. */
const TRIES = 6;
/**
 * The real edge's ceiling, in pixels at the 1280 reference with a 1024 map.
 * Measured 15 on the plant and 3 on the yard (classic 19 and 3); twice the
 * worst. The edge is a texel of the shadow map and not a blur, so what this
 * holds is that nothing has been added to it.
 */
const REAL_EDGE_CEILING = 30;
/**
 * R3b: the real edge in pixels at the 1280 reference, **unnormalised**. That
 * `REAL_EDGE_CEILING` multiplies by `1024 / mapSize.x`, so a finer map shrinks
 * its own allowance and can never loosen it; this one is read as measured, so
 * a map that failed to grow is red against it.
 * Measured on 2026-12-06 with `Basic` and the map at 2x the medium preset's
 * 1024: **5px on the plant and 4px on the yard** in a 1280x720 buffer, where
 * R3 read 15 and 3 with `PCF` at 1024. 8 is the worst of those plus three for
 * noise - tight enough that losing either lever reds it (the plant goes back
 * to 15), where `REAL_EDGE_CEILING`'s "twice the worst" would not bite at all.
 */
const REAL_EDGE_HARD = 8;
/**
 * ...and the real edge is no softer than classic's, within this many pixels.
 * The brief's premise was that classic's PCFSoft is the wider; three r180
 * draws PCF and PCFSoft the same edge (R3 probed both, the radius at 0 to 2),
 * so the two are equal on the yard and the plant's 4px is the grade's contrast.
 */
const NO_SOFTER = 2;
/**
 * R14, D141 option 2: the real plant's mean luma (0..255, the whole frame, from
 * the stand's own eye) is held to this band. Josh took "a little lighter":
 * D141's own 23-26 (the plant's shot frames, `npm run shot`, the mean of the
 * five eyes) goes to 30-35, so the fill goes up so cover, edges and the far
 * side of a room read without a lamp on them, and the key, the exposure and the
 * grade's lift do not move (they are what make the hard edge, and lifting the
 * whole picture is option 3). The stand's eye is a dark floor 6m up, not
 * D141's frames, so it reads lower: the shot frames' mean went 24.1 -> 32.9 and
 * this eye 10.35 -> 22.2 (a first try at 4.5/6.0 only reached 27.2 and 13.5 -
 * the lift is not proportional to the fill, which is why the number was set on
 * D141's frames and not on this eye). The band's middle, 22, is the 32 that D141
 * asked for; 19.5 to 24 is about 29 to 35 there. Under the floor the
 * plant is back to a little lighter than it was; over the ceiling it has
 * drifted toward option 3. The yard is unchanged and skips.
 */
const PLANT_MEAN_LUMA = [19.5, 24];

export const luma = (frame, i) => 0.2126 * frame[i] + 0.7152 * frame[i + 1] + 0.0722 * frame[i + 2];

/**
 * The 10%-to-90% width of the step in the row-averaged luma through the
 * middle of `frame`, in pixels, and the two plateaus beside it. The edge is
 * where the smoothed row changes fastest in the middle half of the frame, and
 * the plateaus are read a little way out from it on each side - not at the
 * frame's edges, where the vignette's own slope would be taken for the shadow's.
 * The step may run either way across the frame.
 *
 * R14: the 10% and 90% points are walked out from the edge, not in from the
 * plateau's far end. On a page that opened in the real look the dark plateau is
 * the textured floor, 13.5 give or take 1.5 luma, and the step is a few luma
 * deep: a walk in from the far end took the first bump over 10% of the step,
 * 100px from the edge, for the foot of it (127px for an edge that rises
 * 12 -> 23 in 8). A walk from the edge cannot start on a bump; a soft edge is
 * still wide, because its own slope is what the walk follows. The plateaus stay
 * means: a median read the yard's 4 luma step as 3.3 and the span gate is the
 * step's, so it reads as it always did.
 */
export function edgeWidth(frame, width, height) {
  const middle = Math.floor(height / 2);
  const row = new Array(width).fill(0);
  for (let y = middle - ROWS; y < middle + ROWS; y++) {
    for (let x = 0; x < width; x++) row[x] += luma(frame, (y * width + x) * 4) / (2 * ROWS);
  }
  const smooth = row.map((_, x) => {
    let total = 0;
    let n = 0;
    for (let k = Math.max(0, x - 2); k <= Math.min(width - 1, x + 2); k++) { total += row[k]; n++; }
    return total / n;
  });
  const scale = width / 1280;
  const near = Math.round(NEAR * scale);
  const far = Math.round(FAR * scale);
  let at = Math.floor(width / 4);
  let steepest = 0;
  for (let x = Math.floor(width / 4); x < Math.floor((3 * width) / 4); x++) {
    const slope = Math.abs(smooth[x + 3] - smooth[x - 3]);
    if (slope > steepest) { steepest = slope; at = x; }
  }
  const mean = (from, to) => smooth.slice(from, to).reduce((a, b) => a + b, 0) / (to - from);
  const left = mean(at - far, at - near);
  const right = mean(at + near, at + far);
  const dark = Math.min(left, right);
  const span = Math.abs(right - left);
  if (span < MIN_STEP) return { px: null, dark, span };
  const flip = left > right;
  const value = (x) => (flip ? smooth[2 * at - x] : smooth[x]);
  let x10 = at;
  while (x10 > at - far && value(x10) > dark + 0.1 * span) x10--;
  let x90 = at;
  while (x90 < at + far && value(x90) < dark + 0.9 * span) x90++;
  return { px: x90 - x10, dark, span };
}

/**
 * The map's own shadow edge on flat floor: a straight run of it with the key
 * on one side and a caster's shadow on the other, nothing standing in the
 * view, and a camera 6m up with the edge in clear air. Found by casting from
 * the key, as the shadow map does, and bisected to a centimetre.
 *
 * A generator, because a place that is straight and flat in the world can still
 * have a lamp's pool or a wall across its view: the check reads each in classic
 * and takes the first that shows a clean step.
 *
 * @returns {Generator<{ edge: THREE.Vector3, eye: THREE.Vector3, from: string }>}
 */
/**
 * What the key alone adds to the view: the frame with the key on minus the same
 * view with its intensity at nothing, both with the grade off. The lamp is put
 * back in a finally (`ungraded` puts the grade back the same way). Clamped at
 * 0: the key only ever adds.
 */
export function keyOnly(h, key, lens) {
  return ungraded(h, () => {
    const on = lens.grab();
    const was = key.intensity;
    let off;
    try {
      key.intensity = 0;
      off = lens.grab();
    } finally {
      key.intensity = was;
    }
    const added = new Uint8ClampedArray(on.length);
    for (let i = 0; i < on.length; i++) added[i] = i % 4 === 3 ? 255 : on[i] - off[i];
    return added;
  });
}

export function* standsFor(h, key) {
  const d = new THREE.Vector3(...key.userData.direction).normalize();
  const up = new THREE.Vector3(0, 1, 0);
  const toLight = d.clone().negate();
  const caster = new THREE.Raycaster();
  const hit = (from, to, far) => {
    caster.set(from, to);
    caster.far = far;
    // Only what casts can shadow: the plant's roof is a mesh the key shines through.
    return caster.intersectObject(h.map.root, true).some((x) => x.object.castShadow);
  };
  const lit = (p) => !hit(p.clone().addScaledVector(up, 0.2), toLight, 80);
  const floorAt = (p) => {
    caster.set(p.clone().addScaledVector(up, 1), new THREE.Vector3(0, -1, 0));
    caster.far = 3;
    const found = caster.intersectObject(h.map.root, true);
    return found.length ? found[0].point.y : null;
  };
  const flat = (p, y) => {
    const found = floorAt(p);
    return found !== null && Math.abs(found - y) < 0.05;
  };
  const SPAN = 4;
  const cells = [];
  for (let x = -48; x <= 48; x += GRID) for (let z = -42; z <= 42; z += GRID) cells.push([x, z]);
  cells.sort((a, b) => Math.hypot(a[0], a[1]) - Math.hypot(b[0], b[1]));
  for (const [x, z] of cells) {
    const y = floorAt(new THREE.Vector3(x, 0, z));
    if (y === null) continue;
    const a = new THREE.Vector3(x, y, z);
    if (!lit(a)) continue;
    for (const [sx, sz] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) {
      const s = new THREE.Vector3(sx, 0, sz);
      const b = a.clone().addScaledVector(s, GRID);
      if (lit(b)) continue;
      let lo = a.clone();
      let hi = b.clone();
      for (let k = 0; k < 9; k++) {
        const mid = lo.clone().add(hi).multiplyScalar(0.5);
        if (lit(mid)) lo = mid; else hi = mid;
      }
      const edge = lo.clone().add(hi).multiplyScalar(0.5);
      // Straight and clear: lit four metres one way, shadowed four the other,
      // floor flat the whole way and a metre to either side of the line.
      const side = new THREE.Vector3(-s.z, 0, s.x);
      const straight = [-1, 0, 1].every((k) => {
        const e = edge.clone().addScaledVector(side, k * 1.5);
        return lit(e.clone().addScaledVector(s, -SPAN)) && !lit(e.clone().addScaledVector(s, SPAN))
          && lit(e.clone().addScaledVector(s, -0.05)) && !lit(e.clone().addScaledVector(s, 0.05));
      });
      if (!straight) continue;
      const level = [-SPAN, -2, -1, 1, 2, SPAN].every((k) => [-1.5, 0, 1.5].every((m) => flat(edge.clone().addScaledVector(s, k).addScaledVector(side, m), y)));
      if (!level) continue;
      // The camera looks along the edge's line, so a row of the frame crosses it.
      const eye = edge.clone().addScaledVector(side, -EYE_BACK).addScaledVector(up, EYE_UP);
      const sees = eye.clone().sub(edge.clone().addScaledVector(up, 0.3));
      if (hit(edge.clone().addScaledVector(up, 0.3), sees.clone().normalize(), sees.length())) continue;
      yield { edge, eye, from: `(${edge.x.toFixed(1)}, ${edge.z.toFixed(1)})` };
    }
  }
}

export function register(debugTools) {
  debugTools.registerAutoTest({
    id: 'the-real-look-is-foggy-hard-shadowed-and-graded-and-classic-comes-back',
    spec: 'Section 20.37 (R3, D139)',
    name: 'Under the real look the fog is this map\'s own, the shadow edge is hard (no softer than classic\'s), the filmic curve and the grade are on, and classic restores every value and the same pixels',
    run: (h) => {
      const problems = [];
      const cfg = N[h.map.id];
      if (!cfg) return { pass: false, detail: `no lookAtmosphere numbers for ${h.map.id}` };
      const renderer = h.renderer;
      const key = h.map.keyLight;
      const grade = h.post.uniforms.composite.gradeAmount;
      const restore = quiesce(h);
      const was = look();

      // The reading before any switch: what classic is, to be given back.
      if (was !== 'classic') setLook('classic');
      const lights = [];
      h.scene.traverse((node) => { if (node.isLight) lights.push([node, node.color.getHex(), node.intensity]); });
      const before = {
        fog: h.scene.fog,
        background: h.scene.background,
        shadowType: renderer.shadowMap.type,
        mapSize: key.shadow.mapSize.x,
        toneMapping: renderer.toneMapping,
        exposure: renderer.toneMappingExposure,
        grade: grade.value,
      };
      const lens = createLens(h);
      const shown = [h.shade.mesh, h.warden.mesh, h.shade.groundBlob, h.warden.groundBlob].map((o) => [o, o.visible]);
      for (const [o] of shown) o.visible = false;

      let stand = null;
      let classicEdge = null;
      let realEdge = null;
      let classicA = null;
      let real = null;
      let realMean = null;
      let realKey = null;
      let realGrade = null;
      try {
        let tried = 0;
        for (const candidate of standsFor(h, key)) {
          lens.look(candidate.eye, candidate.edge);
          if (tried === 0) lens.grab(); // the first draw of a view compiles
          const frame = lens.grab();
          const edge = edgeWidth(keyOnly(h, key, lens), lens.width, lens.height);
          tried++;
          if (edge.px !== null && edge.px <= SANE * (lens.width / 1280) * (1024 / key.shadow.mapSize.x)) {
            stand = candidate;
            classicA = frame;
            classicEdge = edge;
            break;
          }
          if (tried >= TRIES) break;
        }
        if (!stand) problems.push(`no straight shadow edge on flat floor read as a clean step in classic in ${tried} places`);

        // (a) the real look is on.
        setLook('real');
        real = {
          fog: h.scene.fog,
          background: h.scene.background,
          shadowType: renderer.shadowMap.type,
          mapSize: key.shadow.mapSize.x,
          toneMapping: renderer.toneMapping,
          exposure: renderer.toneMappingExposure,
          grade: grade.value,
        };
        if (!(real.fog instanceof THREE.FogExp2)) problems.push('the real look has no FogExp2');
        else {
          if (real.fog.color.getHex() !== new THREE.Color(cfg.fogColor).getHex()) problems.push(`fog colour ${real.fog.color.getHexString()}, configured ${new THREE.Color(cfg.fogColor).getHexString()}`);
          if (real.fog.density !== cfg.fogDensity) problems.push(`fog density ${real.fog.density}, configured ${cfg.fogDensity}`);
        }
        if (real.shadowType !== SHADOW[N.shadowType]) problems.push(`shadow type ${real.shadowType}, want ${SHADOW[N.shadowType]} (${N.shadowType})`);
        // classic restores the current preset's size, which is the saved one only
        // because nothing here changes quality.
        const wantMap = Math.min(before.mapSize * N.shadowMapScale, N.shadowMapMax);
        if (real.mapSize !== wantMap) problems.push(`the key's shadow map is ${real.mapSize} in the real look, want ${wantMap} (${before.mapSize} x ${N.shadowMapScale}, capped ${N.shadowMapMax})`);
        if (real.toneMapping !== TONE[N.toneMapping]) problems.push(`tone mapping ${real.toneMapping}, want ${TONE[N.toneMapping]} (${N.toneMapping})`);
        if (real.exposure !== N.exposure) problems.push(`exposure ${real.exposure}, configured ${N.exposure}`);
        if (real.grade !== 1) problems.push(`gradeAmount ${real.grade}, want 1`);
        const casters = lights.filter(([light]) => light.castShadow).length;
        if (!key.castShadow || casters !== 1) problems.push(`${casters} lights cast a shadow under the real look, want the key alone`);

        // (b) the shadow's edge is hard.
        if (stand) {
          lens.grab(); // the real look's programs compile on their first draw
          const realFrame = lens.grab();
          realMean = meanLuma(realFrame);
          // The edge alone is read on what the key adds (see the header).
          realKey = key.intensity;
          realGrade = grade.value;
          realEdge = edgeWidth(keyOnly(h, key, lens), lens.width, lens.height);
          if (key.intensity !== realKey) problems.push(`the edge read left the key at ${key.intensity}, was ${realKey} in the real look`);
          if (grade.value !== realGrade) problems.push(`the edge read left gradeAmount at ${grade.value}, was ${realGrade} in the real look`);
          const scale = (lens.width / 1280) * (1024 / key.shadow.mapSize.x);
          const ceiling = Math.ceil(REAL_EDGE_CEILING * scale);
          if (realEdge.px === null) problems.push(`no shadow edge in the real frame (a ${realEdge.span.toFixed(1)} luma step, want ${MIN_STEP})`);
          else if (realEdge.px > ceiling) problems.push(`the real shadow edge is ${realEdge.px}px wide, ceiling ${ceiling}`);
          else if (realEdge.px > REAL_EDGE_HARD * (lens.width / 1280)) problems.push(`the real shadow edge is ${realEdge.px}px wide, hard ceiling ${Math.ceil(REAL_EDGE_HARD * (lens.width / 1280))} (${REAL_EDGE_HARD} at 1280)`);
          if (classicEdge.px === null) problems.push(`no shadow edge in the classic frame (a ${classicEdge.span.toFixed(1)} luma step, want ${MIN_STEP})`);
          else if (realEdge.px !== null && realEdge.px > classicEdge.px + NO_SOFTER) problems.push(`the real edge (${realEdge.px}px) is softer than classic's (${classicEdge.px}px; plateaus ${realEdge.dark.toFixed(1)}+${realEdge.span.toFixed(1)} real, ${classicEdge.dark.toFixed(1)}+${classicEdge.span.toFixed(1)} classic)`);
          // R14: the plant's real picture is a little lighter than it was (D141).
          if (h.map.id === 'plant' && (realMean < PLANT_MEAN_LUMA[0] || realMean > PLANT_MEAN_LUMA[1])) {
            problems.push(`the real plant's mean luma is ${realMean.toFixed(1)} from the stand's eye, want ${PLANT_MEAN_LUMA[0]} to ${PLANT_MEAN_LUMA[1]} (D141)`);
          }
        }
      } finally {
        // (c) classic comes back, and it comes back whatever threw above.
        setLook('classic');
      }

      const back = {
        fog: h.scene.fog,
        background: h.scene.background,
        shadowType: renderer.shadowMap.type,
        mapSize: key.shadow.mapSize.x,
        toneMapping: renderer.toneMapping,
        exposure: renderer.toneMappingExposure,
        grade: grade.value,
      };
      if (back.fog !== before.fog) problems.push('classic did not give back the original fog object');
      if (back.background !== before.background) problems.push('classic did not give back the original background');
      if (back.shadowType !== before.shadowType) problems.push(`classic left the shadow type at ${back.shadowType}, was ${before.shadowType}`);
      if (back.mapSize !== before.mapSize) problems.push(`classic left the key's shadow map at ${back.mapSize}, was ${before.mapSize}`);
      if (back.toneMapping !== before.toneMapping) problems.push(`classic left tone mapping at ${back.toneMapping}, was ${before.toneMapping}`);
      if (back.exposure !== before.exposure) problems.push(`classic left the exposure at ${back.exposure}, was ${before.exposure}`);
      if (back.grade !== before.grade) problems.push(`classic left gradeAmount at ${back.grade}, was ${before.grade}`);
      for (const [light, colour, intensity] of lights) {
        if (light.color.getHex() !== colour || light.intensity !== intensity) problems.push(`classic left a ${light.type} at ${light.color.getHexString()} x ${light.intensity}, was ${colour.toString(16)} x ${intensity}`);
      }
      let differing = 0;
      if (classicA) {
        const after = lens.grab();
        for (let i = 0; i < after.length; i++) if (after[i] !== classicA[i]) differing++;
        if (differing) problems.push(`${differing} bytes of the fixed view differ after classic came back`);
      }
      if (lens.glError() !== 0) problems.push('GL error during the reads');

      for (const [o, visible] of shown) o.visible = visible;
      lens.restore();
      restore();
      if (was !== 'classic') setLook(was);
      return {
        pass: problems.length === 0,
        detail: problems.length === 0
          ? `${h.map.id}: fog ${cfg.fogDensity} ${new THREE.Color(cfg.fogColor).getHexString()}, ${N.shadowType} shadows, ${N.toneMapping} at ${N.exposure}, grade 1 then 0; `
            + `the shadow's edge (from ${stand.from}) is ${realEdge.px}px real against ${classicEdge.px}px classic over steps of ${realEdge.span.toFixed(0)}/${classicEdge.span.toFixed(0)} luma in a ${lens.width}x${lens.height} buffer; `
            + (h.map.id === 'plant' ? `mean luma ${realMean.toFixed(1)} (band ${PLANT_MEAN_LUMA[0]}-${PLANT_MEAN_LUMA[1]}); ` : 'mean luma band skipped on the yard (plant only); ')
            + `classic back: fog object, background, ${lights.length} lights and ${classicA ? classicA.length : 0} bytes of pixels identical`
          : problems.join('; '),
      };
    },
  });
}
