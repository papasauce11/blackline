/**
 * BLACKLINE - entities/rigfigure.js
 *
 * A skinned, clip-driven figure for the real look (R1a, D139, P27): hand it a
 * loaded glTF-like `{ scene, animations }` and it stands it at a height with
 * its feet at the root's origin, draws it in the Shade's own toon material
 * and fresnel rim, hulls it, and plays the clip a state names. It never names
 * the Shade or the Warden; `shaderig.js` is the Shade's side of it.
 *
 * **Section 4.2 on a skinned body.** The three handles detection writes - the
 * body colour, the outline colour and the rim uniforms - are `materials.body`,
 * `materials.outline` and `rim` here, so the visibility meter reaches a rigged
 * figure exactly as it reaches the procedural one. That needs ONE body
 * material for the whole figure (a per-mesh material would take a write each)
 * and ONE outline material, so every skinned mesh's material is replaced.
 * The source's `map` is kept, since a texture is the look; its colour is not,
 * because detection overwrites `color` with a grey every frame.
 *
 * **The hull.** An inverted hull on a skinned body has to be pushed out AFTER
 * skinning, along the skinned normal, or it hangs where the bind pose was; the
 * outline material does that in its vertex shader. Each hull is a second
 * SkinnedMesh over the same geometry and bound to the SAME skeleton, so the
 * bones move once and two draw calls follow them.
 *
 * **Time.** `update(wallDt)` steps the one mixer by the frame's wall time and
 * is never called from the fixed step: a clip is a picture and no simulation
 * number reads a bone. Playing the state already playing is a no-op, and a
 * clip name the file does not hold is a throw at creation - a T-pose that
 * nobody saw is the failure this refuses.
 *
 * **A flinch** (R1d) is an overlay, not a state: `flinch(state)` plays that row's clip
 * once, fading in over `flinchFade`, over whatever is playing, and fades back out so the
 * last `flinchFade` of it is the state's clip again. The state's own action keeps its
 * time and its fades; only its `weight` is traded for the flinch's (the mixer
 * normalises, so the two always sum to one). A second flinch while one plays is
 * dropped: a burst of hits must not restart the clip on every round.
 *
 * **A ragdoll owns the body** (R13). While the state is `death` and the mesh carries a ragdoll
 * record (`mesh.userData.ragdoll`, put there by `effects.ragdoll`; this file reads it and never
 * imports it), the death clip is not played and the mixer is not stepped: the clip would drop the
 * body while the mesh tips, and the body would fall twice. The pose freezes where the body was
 * hit, the bones the config maps (`look.ragdollBones`) are snapshotted once, and every frame each
 * is set from that base and the limb group's delta (never accumulated), so a settled body writes
 * the same numbers for ever. The delta is the group's drawn turn from rest (world rotations, as the
 * matrices decompose them, so the mesh's squash is in it as the eye would see it) in the mesh's
 * frame, carried into the bone's frame through the bone's parent. With no
 * record - a death some other path makes - the clip plays as it always did.
 *
 * **Clothes** (R16): with a `clothing` table the skinned geometry is painted from each vertex's
 * bones (`rigclothes.js`) and the body's material reads that colour (`vertexColors`), its tint
 * gone to white; the tint it would have worn is `figure.gearTint`, for the headgear. Paint only.
 *
 * **Pace.** With a `locomotion` table the playing clip's timeScale follows the
 * ground speed it is given (`setGroundSpeed`), so the feet keep up with the body.
 *
 * Layering (Section 3.1): three, config and agentmesh.js (the rim).
 */

import * as THREE from 'three';
import { CONFIG } from '../config.js';
import { addRimLight, createRimUniforms } from './agentmesh.js';
import { paintFromBones } from './rigclothes.js';

const EULER = new THREE.Euler();
const Q_DELTA = new THREE.Quaternion();
const Q_GROUP = new THREE.Quaternion();
const Q_BONE = new THREE.Quaternion();
const Q_MESH = new THREE.Quaternion();
const Q_WORLD = new THREE.Quaternion();
const Q_REST = new THREE.Quaternion();
const Q_FORWARD = new THREE.Quaternion();
const MATRIX = new THREE.Matrix4();
const POSITION = new THREE.Vector3();
const SCALE = new THREE.Vector3();

/**
 * `node`'s drawn orientation in the mesh's frame, `meshInverse` being the mesh's world rotation
 * inverted. Read from the world matrices (`getWorldQuaternion` brings them up to date), not
 * composed from the locals: the mesh's squash and the rig's undoing of it are non-uniform scales
 * above a rotated chain, which skews the drawn rotation by about a thousandth of its angle, and
 * the bone has to turn as the group is *drawn* to turn.
 */
function frameIn(node, meshInverse, out) {
  return out.copy(meshInverse).multiply(node.getWorldQuaternion(Q_WORLD));
}

/** A clip-map row as the player's state needs it: a string is a looping clip. */
function normalise(row) {
  if (typeof row === 'string') return { clip: row, loop: true, clamp: false };
  return { clip: row.clip, loop: row.loop !== false, clamp: row.clamp === true };
}

/**
 * The hull's material: back faces only, pushed along the skinned normal.
 * `width` is in the model's own units (the caller divides the world width by
 * the figure's scale).
 */
function createOutlineMaterial(width) {
  const material = new THREE.MeshBasicMaterial({ color: CONFIG.palette.outline, side: THREE.BackSide, fog: true });
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uBlHullWidth = { value: width };
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nuniform float uBlHullWidth;')
      // After skinning: `objectNormal` is the skinned one under USE_SKINNING.
      // Only under skinning: a headgear hull (headgear.js) is a plain mesh whose geometry is
      // already grown, and a plain MeshBasic has no `objectNormal` to push along.
      .replace('#include <skinning_vertex>', '#include <skinning_vertex>\n#ifdef USE_SKINNING\n\ttransformed += normalize( objectNormal ) * uBlHullWidth;\n#endif');
  };
  material.customProgramCacheKey = () => 'bl-rig-hull';
  return material;
}

/**
 * The body's material: the Shade's toon gradient and fresnel rim on a
 * skinned mesh. A source with no map is tinted by `tint` in the shader,
 * because the body's colour is white for detection to scale.
 */
function createBodyMaterial({ gradientMap, map, tint, rim, dressed = false }) {
  const material = new THREE.MeshToonMaterial({ color: 0xffffff, gradientMap, map: map ?? null, vertexColors: dressed });
  addRimLight(material, rim);
  const rimCompile = material.onBeforeCompile;
  const tintColor = new THREE.Color(map || dressed ? 0xffffff : tint);
  material.onBeforeCompile = (shader) => {
    rimCompile(shader);
    shader.uniforms.uBlTint = { value: tintColor };
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform vec3 uBlTint;')
      .replace('#include <color_fragment>', '#include <color_fragment>\n\tdiffuseColor.rgb *= uBlTint;');
  };
  material.customProgramCacheKey = () => 'bl-rig-rim';
  return material;
}

/**
 * @param {object} o
 * @param {THREE.Object3D} o.scene the loaded model's scene, already this figure's own (cloneModel)
 * @param {THREE.AnimationClip[]} o.animations
 * @param {number} o.height metres the figure's skinned bounds are scaled to
 * @param {Object<string, string|{clip: string, loop?: boolean, clamp?: boolean}>} o.clipMap state -> clip, with a `fallback`
 * @param {number} [o.fadeSeconds]
 * @param {Object<string, string>} [o.ragdollBones] a ragdoll limb group's name -> the bone that trails it (this figure's file's)
 * @param {{speeds: Object<string, number>, minScale: number, maxScale: number}} [o.locomotion] clip -> the m/s it strides at
 * @param {THREE.Texture} o.gradientMap
 * @param {{tint?: number, outlineWidth?: number}} [o.palette]
 * @param {Object<string, number>} [o.clothing] zone -> hex (`rigclothes.js`); absent, the body is bare
 */
export function createRigFigure({ scene, animations, height, clipMap, fadeSeconds = 0.2, flinchFade = 0.08, gradientMap, palette = {}, clothing = null, locomotion = null, ragdollBones = CONFIG.look.ragdollBones }) {
  // The names first: nothing is built for a map that cannot be played.
  const rows = {};
  const clips = new Map(animations.map((clip) => [clip.name, clip]));
  for (const [state, row] of Object.entries(clipMap)) {
    rows[state] = normalise(row);
    if (!clips.has(rows[state].clip)) {
      throw new Error(`rigfigure: clipMap.${state} names "${rows[state].clip}", which the model does not hold (it has: ${[...clips.keys()].join(', ')})`);
    }
  }
  if (!rows.fallback) throw new Error('rigfigure: clipMap has no `fallback`');

  const root = new THREE.Group();
  root.name = 'shade-rig';
  const model = scene;
  root.add(model);

  // Height and feet: the skinned bounds, in the bind pose, scaled to the
  // capsule's standing height and set down on the root's origin.
  const bounds = () => {
    root.updateMatrixWorld(true);
    model.traverse((o) => { if (o.isSkinnedMesh) o.skeleton.update(); });
    return new THREE.Box3().setFromObject(model, true);
  };
  const size = bounds().getSize(new THREE.Vector3());
  const scale = size.y > 0 ? height / size.y : 1;
  model.scale.multiplyScalar(scale);
  const placed = bounds();
  const centre = placed.getCenter(new THREE.Vector3());
  model.position.x -= centre.x;
  model.position.z -= centre.z;
  model.position.y -= placed.min.y;

  const skinned = [];
  model.traverse((o) => { if (o.isSkinnedMesh) skinned.push(o); });
  // The source's texture is kept (the first one the model has); its colour is
  // not, because detection writes `color` every frame.
  const sourceMap = skinned.map((m) => (Array.isArray(m.material) ? m.material[0] : m.material)?.map).find(Boolean) ?? null;

  const rim = createRimUniforms();
  const tint = palette.tint ?? CONFIG.palette.shadeTeal;
  // A texture is already the look; clothes paint a bare body only.
  const dressed = Boolean(clothing) && !sourceMap;
  if (dressed) paintFromBones(skinned, clothing, tint);
  const body = createBodyMaterial({ gradientMap, map: sourceMap, tint, rim, dressed });
  // The hull's width is in the mesh's own units, so the world width is divided
  // by the scale the mesh is drawn at.
  const drawn = skinned.length ? new THREE.Vector3().setFromMatrixScale(skinned[0].matrixWorld).y : 1;
  const outline = createOutlineMaterial((palette.outlineWidth ?? CONFIG.look.realShade.outlineWidth) / (drawn || 1));

  for (const mesh of skinned) {
    mesh.material = body;
    mesh.frustumCulled = false;
    mesh.castShadow = true;

    const hull = new THREE.SkinnedMesh(mesh.geometry, outline);
    hull.name = `${mesh.name}-hull`;
    hull.position.copy(mesh.position);
    hull.quaternion.copy(mesh.quaternion);
    hull.scale.copy(mesh.scale);
    hull.userData.isOutline = true;
    hull.frustumCulled = false;
    mesh.parent.add(hull);
    hull.bind(mesh.skeleton, mesh.bindMatrix);
  }
  // The mixer and the actions, one per distinct clip.
  const mixer = new THREE.AnimationMixer(model);
  const actions = new Map();
  const actionFor = (row) => {
    const key = `${row.clip}|${row.loop}|${row.clamp}`;
    if (!actions.has(key)) {
      const action = mixer.clipAction(clips.get(row.clip));
      action.setLoop(row.loop ? THREE.LoopRepeat : THREE.LoopOnce, Infinity);
      action.clampWhenFinished = row.clamp;
      actions.set(key, action);
    }
    return actions.get(key);
  };

  let current = null;
  let currentState = null;
  let currentClip = null;
  // The bones a ragdoll is trailing, with the base each was frozen at; null while the clips run.
  let frozen = null;
  /** The record that owns the body now: the state is `death` and the mesh holds one. */
  const ragdollOf = () => (currentState === 'death' && root.parent ? root.parent.userData.ragdoll ?? null : null);
  const freeze = (doll) => {
    // The mixer's blends leave some bones a few 1e-4 off unit length (root, neck, the head), and a
    // quaternion that is not a unit one composes a matrix that is not a rotation: it shears the chain
    // under it, so a child's drawn turn is not its parent's times its own, by that much. The pose is
    // frozen from here, so it is made exact once, in direction; the mixer rewrites it when it runs again.
    model.traverse((o) => { if (o.isBone) o.quaternion.normalize(); });
    frozen = [];
    for (const limb of doll.limbs) {
      const bone = ragdollBones[limb.name] ? figure.bone(ragdollBones[limb.name]) : null;
      if (!bone) continue;
      const rest = new THREE.Quaternion().setFromEuler(EULER.set(limb.restX, limb.group.rotation.y, limb.restZ, limb.group.rotation.order));
      frozen.push({ limb, bone, base: bone.quaternion.clone(), rest, restInverse: rest.clone().invert() });
    }
  };
  // New bone = the group's turn in the mesh's frame, then the base, back through the bone's parent.
  const trail = () => {
    root.parent.getWorldQuaternion(Q_MESH).invert();
    for (const { limb, bone, base, rest, restInverse } of frozen) {
      const group = limb.group;
      Q_DELTA.copy(group.quaternion).multiply(restInverse);
      // A limb at rest is the base itself, to the bit: the conjugation below would add rounding
      // that moves with the root's yaw, and a settled body must write the same numbers for ever.
      if (Q_DELTA.x === 0 && Q_DELTA.y === 0 && Q_DELTA.z === 0) { bone.quaternion.copy(base); continue; }
      // The group's drawn turn: its world rotation now against the one it would have at rest, each as
      // the matrices decompose it, and then in the mesh's frame.
      group.getWorldQuaternion(Q_GROUP);
      MATRIX.compose(group.position, rest, group.scale).premultiply(group.parent.matrixWorld).decompose(POSITION, Q_REST, SCALE);
      Q_DELTA.copy(Q_GROUP).multiply(Q_REST.invert());
      Q_DELTA.premultiply(Q_MESH).multiply(Q_FORWARD.copy(Q_MESH).invert());
      frameIn(bone.parent, Q_MESH, Q_BONE);
      Q_DELTA.premultiply(Q_BONE.clone().invert()).multiply(Q_BONE).multiply(base);
      bone.quaternion.copy(Q_DELTA.normalize());
    }
  };
  // The flinch playing, if one is: its action, its age and its length in wall seconds.
  let shot = null;
  const endShot = () => {
    shot.action.stop();
    if (current) current.weight = 1;
    shot = null;
  };

  const figure = {
    root,
    model,
    mixer,
    materials: { body, outline },
    rim,
    /** The colour the bare body's tint was, once clothes have taken its place; null if undressed. The headgear wears it. */
    gearTint: dressed ? new THREE.Color(tint) : null,
    /** What `wearHeadgear` has put on a bone: freed with the figure, its materials are the figure's own. */
    gear: [],
    /** The clip `state` plays; a state with no row plays the fallback. */
    clipFor(state) {
      return (rows[state] ?? rows.fallback).clip;
    },
    /** The mixer's action for a clip name (a check reads its weight). */
    action(name) {
      return mixer.clipAction(clips.get(name));
    },
    play(state) {
      const row = rows[state] ?? rows.fallback;
      const key = rows[state] ? state : 'fallback';
      if (key === currentState) return;
      // A ragdoll has the body: the death clip is not started, the pose it was hit in stays.
      if (key === 'death' && current && root.parent && root.parent.userData.ragdoll) { currentState = key; return; }
      const next = actionFor(row);
      // Two states on one clip (the climb's stand-ins) carry on; a restart would pop.
      if (next === current) { currentState = key; currentClip = row.clip; return; }
      next.reset();
      // A flinch in flight may have traded this action's weight away the last time it played.
      next.weight = 1;
      next.play();
      if (current && current !== next) next.crossFadeFrom(current, fadeSeconds, false);
      current = next;
      currentState = key;
      currentClip = row.clip;
    },
    /**
     * Pace the playing clip to the ground: a locomotion clip runs at speed
     * over the speed it was made at (clamped), any other at 1.
     */
    setGroundSpeed(speed) {
      if (!current) return;
      const natural = locomotion?.speeds[currentClip];
      current.timeScale = natural ? Math.min(locomotion.maxScale, Math.max(locomotion.minScale, speed / natural)) : 1;
    },
    /**
     * Play `state`'s clip once over the current one (a hit, a stun). False when
     * the map has no such row (a synthetic figure's), one is already playing, the figure is dead, or the clip is the very action
     * the state is on (one action cannot be both layers).
     */
    flinch(state) {
      const row = rows[state];
      if (!row) return false;
      if (shot || currentState === 'death') return false;
      const action = mixer.clipAction(clips.get(row.clip));
      if (action === current) return false;
      action.setLoop(THREE.LoopOnce, 1);
      action.clampWhenFinished = true;
      action.reset();
      action.weight = 0;
      action.play();
      shot = { action, age: 0, length: action.getClip().duration / (action.timeScale || 1) };
      return true;
    },
    /** The clip a flinch is playing, or null. */
    flinching() {
      return shot ? shot.action.getClip().name : null;
    },
    update(wallDt) {
      const doll = ragdollOf();
      if (doll) {
        if (shot) endShot();
        if (!frozen) freeze(doll);
        trail();
        return;
      }
      frozen = null;
      if (shot) {
        shot.age += wallDt;
        if (shot.age >= shot.length || currentState === 'death') endShot();
        else {
          const w = Math.min(1, shot.age / flinchFade, (shot.length - shot.age) / flinchFade);
          shot.action.weight = w;
          if (current) current.weight = 1 - w;
        }
      }
      mixer.update(wallDt);
    },
    bone(name) {
      let found = null;
      model.traverse((o) => { if (!found && o.isBone && o.name === name) found = o; });
      return found;
    },
    activeClip() {
      return currentClip;
    },
    dispose() {
      mixer.stopAllAction();
      mixer.uncacheRoot(model);
      for (const mesh of skinned) mesh.skeleton.dispose();
      for (const gear of figure.gear) { gear.parent?.remove(gear); gear.traverse((o) => o.geometry?.dispose()); }
      figure.gear.length = 0;
      body.dispose();
      outline.dispose();
      if (root.parent) root.parent.remove(root);
    },
  };
  return figure;
}
