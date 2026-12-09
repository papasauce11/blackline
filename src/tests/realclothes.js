/**
 * BLACKLINE - tests/realclothes.js
 *
 * AUTO suite (R16, D146, D154, P27): the real figures dressed. The mannequins are
 * bare and untextured, so their clothes are paint: each vertex of the skinned
 * geometry carries a colour picked by the bone that owns it (`entities/rigclothes.js`),
 * the body's material reads it, and the silhouette, the skinning and every pose are
 * the file's own. The check sets `real`, awaits each figure's attach (the Shade's, the
 * Warden's), and reads that:
 *
 * (a) the body's material has `vertexColors` on and the geometry carries a `color`
 *     attribute of one colour per vertex, over the file's own vertex count, with its
 *     skin attributes still four indices and four weights a vertex (nothing but paint);
 * (b) at the vertices a named bone owns - a hand, a thumb, a calf, a foot, a ball, a
 *     thigh, the pelvis, the spine, a clavicle, an upper and a lower arm, the head -
 *     the colour is the config table's for that bone's zone (`clothing`), or the tint
 *     the bare body wore on the head; every bone has vertices, so no row is read empty;
 * (c) the Warden's painted torso, arms and legs: the share of his body's surface
 *     (triangle area, bind pose) that is hazard orange is at least `ORANGE_SHARE`, so
 *     he still reads orange at range, and the Shade's has none;
 * (d) the Shade's dimming with the meter still holds on the real look: the registered
 *     `the-shade-visibly-dims-with-the-meter` is run, unchanged, with `real` set, and
 *     its verdict (the body at meter 0 under 0.55 of meter 100's) is this clause's.
 *
 * The orange is read off the surface and not the framebuffer: a frame of the Warden
 * would need `updateVisual`, which puts a module in the breath census. The pixel read
 * of the same claim is the probe's, and its number is in the job's report.
 *
 * It never poses a body (no `updateVisual`, no key held); the look it found is
 * handed back in a `finally`.
 *
 * **The breaks to make:** `{ torso: 0xf07a25,` in config.js's `realWarden.clothing`
 * with `{ torso: 0x808080,` reds (c); `if (dressed) paintFromBones(skinned, clothing,
 * tint);` in rigfigure.js with `if (false) paintFromBones(skinned, clothing, tint);`
 * reds (a) and (b) on both figures.
 *
 * Registered from tests/index.js. Nothing here imports main.js (Section 3.1).
 */

import * as THREE from 'three';
import { CONFIG } from '../config.js';
import { loadModel } from '../assets.js';
import { look, setLook } from '../look.js';

const ID = 'the-real-figures-wear-clothes-painted-from-their-bones';
const METER = 'the-shade-visibly-dims-with-the-meter';
/**
 * (c): the least share of the Warden's surface that is orange. Measured on the dressed figure
 * (R16): 28.4% with the vest, 8.3% with the vest grey (the head, neck and root keep his old tint),
 * so 0.2 sits between them with about eight points of room each way. At 12m on the plant the same
 * vest reads 31% of his silhouette pixels as orange (hue 0.02-0.12, saturation over 0.5).
 */
const ORANGE_SHARE = 0.2;
/** Colour channels read back within this of the config's linear value (a Float32 round trip). */
const EPSILON = 1e-4;

/** Bone -> zone, written out here and not read from the module under test. */
const PROBES = [
  ['hand_l', 'glove'], ['hand_r', 'glove'], ['thumb_01_r', 'glove'], ['index_02_l', 'glove'],
  ['calf_l', 'boot'], ['foot_r', 'boot'], ['ball_l', 'boot'],
  ['thigh_l', 'hip'], ['thigh_r', 'hip'], ['pelvis', 'hip'],
  ['spine_01', 'torso'], ['spine_02', 'torso'], ['spine_03', 'torso'], ['clavicle_l', 'torso'],
  ['upperarm_l', 'arm'], ['lowerarm_r', 'arm'],
  ['Head', 'bare'],
];

const orangeOf = (c) => {
  // In sRGB, the colours a person reads: a deep orange's hue in linear light has slid down into red.
  const hsl = c.getHSL({ h: 0, s: 0, l: 0 }, THREE.SRGBColorSpace);
  return hsl.h > 0.02 && hsl.h < 0.12 && hsl.s > 0.5 && hsl.l > 0.15;
};

/** The figure's skinned bodies (not their hulls). */
function bodies(figure) {
  const out = [];
  figure.model.traverse((o) => { if (o.isSkinnedMesh && !o.userData.isOutline) out.push(o); });
  return out;
}

/** One figure's clauses (a) to (c). Returns its problems and a line of numbers. */
async function readFigure(who, R, tint, h) {
  const problems = [];
  const label = `the ${who}`;
  const rig = h[who]._rig;
  if (!rig) return { problems: [`${label} has no rig after the switch to real`], note: '' };
  const figure = rig.figure;
  const meshes = bodies(figure);
  const file = await loadModel(R.model);
  const fileMeshes = [];
  file.scene.traverse((o) => { if (o.isSkinnedMesh) fileMeshes.push(o); });

  // (a) Paint, and nothing else.
  if (figure.materials.body.vertexColors !== true) problems.push(`(a) ${label}'s body material has vertexColors off`);
  if (meshes.length !== fileMeshes.length) problems.push(`(a) ${label} draws ${meshes.length} bodies, its file holds ${fileMeshes.length}`);
  meshes.forEach((mesh, n) => {
    const { color, position, skinIndex, skinWeight } = mesh.geometry.attributes;
    const own = fileMeshes[n]?.geometry.attributes;
    if (!color || color.itemSize !== 3 || color.count !== position.count) problems.push(`(a) ${label} body ${n}: no colour per vertex (${color ? `${color.count} of ${position.count}` : 'no attribute'})`);
    if (own && (position.count !== own.position.count || skinIndex.count !== own.skinIndex.count || skinWeight.count !== own.skinWeight.count)) problems.push(`(a) ${label} body ${n}: ${position.count} vertices, the file's ${own.position.count}`);
    if (skinIndex.itemSize !== 4 || skinWeight.itemSize !== 4) problems.push(`(a) ${label} body ${n}: skin attributes are not four to a vertex`);
  });

  // (b) The colour at each named bone's vertices.
  const want = (zone) => new THREE.Color(zone === 'bare' ? tint : R.clothing[zone]).toArray();
  const seen = new Map();
  for (const mesh of meshes) {
    const { color, skinIndex, skinWeight } = mesh.geometry.attributes;
    if (!color) continue;
    for (let i = 0; i < skinIndex.count; i++) {
      let top = 0;
      for (let k = 1; k < 4; k++) if (skinWeight.getComponent(i, k) > skinWeight.getComponent(i, top)) top = k;
      const bone = mesh.skeleton.bones[skinIndex.getComponent(i, top)].name;
      const probe = PROBES.find(([name]) => name === bone);
      if (!probe) continue;
      const expect = want(probe[1]);
      const entry = seen.get(bone) ?? { zone: probe[1], vertices: 0, wrong: 0 };
      entry.vertices++;
      if (Math.abs(color.getX(i) - expect[0]) > EPSILON || Math.abs(color.getY(i) - expect[1]) > EPSILON || Math.abs(color.getZ(i) - expect[2]) > EPSILON) entry.wrong++;
      seen.set(bone, entry);
    }
  }
  for (const [bone, zone] of PROBES) {
    const entry = seen.get(bone);
    if (!entry) problems.push(`(b) ${label}: no vertex is owned by ${bone}, so ${zone} is read nowhere on it`);
    else if (entry.wrong) problems.push(`(b) ${label}: ${entry.wrong} of ${entry.vertices} ${bone} vertices are not the ${zone} colour`);
  }

  // (c) The orange, by the surface it covers (bind pose, triangle area).
  let orange = 0;
  let total = 0;
  const [a, b, c] = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
  const paint = new THREE.Color();
  for (const mesh of meshes) {
    const { position, color } = mesh.geometry.attributes;
    if (!color) continue;
    const index = mesh.geometry.index;
    const triangles = (index ? index.count : position.count) / 3;
    for (let t = 0; t < triangles; t++) {
      const [i, j, k] = index ? [index.getX(t * 3), index.getX(t * 3 + 1), index.getX(t * 3 + 2)] : [t * 3, t * 3 + 1, t * 3 + 2];
      a.fromBufferAttribute(position, i);
      b.fromBufferAttribute(position, j).sub(a);
      c.fromBufferAttribute(position, k).sub(a);
      const area = b.cross(c).length() / 2;
      total += area;
      if (orangeOf(paint.fromBufferAttribute(color, i))) orange += area;
    }
  }
  const share = total ? orange / total : 0;
  if (who === 'warden' && share < ORANGE_SHARE) problems.push(`(c) the Warden's surface is ${(share * 100).toFixed(1)}% orange, want at least ${(ORANGE_SHARE * 100).toFixed(0)}%`);
  if (who === 'shade' && share > 0) problems.push(`(c) the Shade's surface is ${(share * 100).toFixed(1)}% orange, want none`);

  const counts = PROBES.map(([bone]) => `${bone} ${seen.get(bone)?.vertices ?? 0}`).join(', ');
  return { problems, note: `${label}: vertexColors on, ${meshes.length} bodies, ${(share * 100).toFixed(1)}% of the surface orange, vertices read per bone: ${counts}` };
}

export function register(debugTools) {
  debugTools.registerAutoTest({
    id: ID,
    spec: 'R16 / D146 / D154',
    name: 'The real Shade and Warden wear clothes painted onto their own skinned geometry from each vertex\'s bones: the colours are the config\'s, nothing else about the mesh moved, the Warden reads orange, and the Shade still dims with the meter',
    run: async (h) => {
      const problems = [];
      const notes = [];
      const was = look();
      try {
        const S = CONFIG.look.realShade;
        const W = CONFIG.look.realWarden;
        h.initMatch({ mode: 'competitive', role: CONFIG.match.humanRole, ai: false, objective: false });
        setLook('real');
        for (const who of ['shade', 'warden']) if (h[who]._rigPending) await h[who]._rigPending;
        for (const [who, R, tint] of [['shade', S, CONFIG.palette.shadeTeal], ['warden', W, CONFIG.palette.wardenOrange]]) {
          const out = await readFigure(who, R, tint, h);
          problems.push(...out.problems);
          if (out.note) notes.push(out.note);
        }
        // (d) An existing instrument, called and not re-implemented.
        const meter = h.debugTools._autoTests.find((test) => test.id === METER);
        if (!meter) problems.push(`(d) ${METER} is not registered`);
        else {
          const verdict = await meter.run(h);
          if (!verdict.pass) problems.push(`(d) ${METER}: ${verdict.detail}`);
          else notes.push(`the Shade on the real look: ${verdict.detail}`);
        }
      } finally {
        h.input.clearAll();
        setLook(was);
      }
      return { pass: problems.length === 0, detail: problems.length ? problems.join('; ') : notes.join('; ') };
    },
  });
}
