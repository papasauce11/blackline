/**
 * BLACKLINE - lookatmos.js
 *
 * The real look's atmosphere (R3, D139, spec 20.37): fog you can feel, hard
 * shadows, filmic tone mapping and a grade. Josh's brief for Block R is
 * darker and grittier - grime, fog, hard shadows, real in a fictional sense -
 * and this is the half of it that is light rather than surface.
 *
 * Subscribed to `onLook` (look.js): `real` puts it on, `classic` takes it
 * off, and nothing here reads the look once and keeps it. What it touches is
 * saved when this is installed, before the first switch, and `classic` writes
 * those saved values back - the same fog **object**, the same background, the
 * shadow type, the tone mapping and its exposure, every light's colour and
 * intensity and the grade's amount - so the page that asserts the real look
 * hands back the page it was given (F2).
 *
 * The shadow's edge is a texel of the key's map and not a blur (R3b), so the
 * real look hardens it two ways: a one-tap filter, and a map `shadowMapScale`
 * times the live preset's, through keyshadow.js's `applyKeyShadowMap` - the one
 * owner of that size, so a quality change in the real look keeps the scale -
 * and the preset's own size on `classic`. `cheapPicture` folds the scale back
 * out (keyshadow.js, R10), so a check that reads no pixel does not draw the
 * finer depth pass once `real` is the default.
 *
 * What it does not touch: the one shadow caster (`exactly-one-shadow-caster`
 * holds it, and the key is still the only light that casts) and the post
 * pipeline's alpha, which is the bloom mask. The grade itself is post.js's composite; this sets its amount.
 * Where post draws nothing (quality `low`, the setting off) the grade is
 * absent and the renderer's own tone mapping is all of the filmic curve.
 *
 * Layering (Section 3.1): three, config, look.js and quality.js - a view-layer
 * module, not a system, so the layering still runs downward. No system is touched.
 */

import * as THREE from 'three';
import { CONFIG } from './config.js';
import { lookIsReal, onLook } from './look.js';
import { qualityPreset } from './quality.js';
import { applyKeyShadowMap } from './keyshadow.js';

const TONE_MAPPINGS = {
  ACESFilmic: THREE.ACESFilmicToneMapping,
  Neutral: THREE.NeutralToneMapping,
  None: THREE.NoToneMapping,
};
const SHADOW_TYPES = { Basic: THREE.BasicShadowMap, PCF: THREE.PCFShadowMap, PCFSoft: THREE.PCFSoftShadowMap };

/** The scene's lights, split by what each is in the rig `addLightRig` builds. */
function rigOf(scene, keyLight) {
  const rig = { hemispheres: [], fills: [] };
  scene.traverse((node) => {
    if (node.isHemisphereLight) rig.hemispheres.push(node);
    else if (node.isDirectionalLight && node !== keyLight) rig.fills.push(node);
  });
  return rig;
}

/**
 * What the real look multiplies a lamp's classic intensity and reach by: the
 * map's own numbers (`CONFIG.lookAtmosphere`), a tag's before the map's, 1 where
 * the map has none. Exported so what draws a lamp's shaft (lightshafts.js) and
 * the check that holds it read the one rule this file applies, not a copy.
 */
export function lampScaleOf(mapId, record) {
  const M = CONFIG.lookAtmosphere[mapId];
  return M ? (M.pointScaleByTag && M.pointScaleByTag[record.tag]) || M.pointScale || 1 : 1;
}
export function reachScaleOf(mapId, record) {
  const M = CONFIG.lookAtmosphere[mapId];
  return M ? (M.pointDistanceScaleByTag && M.pointDistanceScaleByTag[record.tag]) || M.pointDistanceScale || 1 : 1;
}

/**
 * @param {object} root
 * @param {THREE.WebGLRenderer} root.renderer
 * @param {THREE.Scene} root.scene
 * @param {object} root.post the post pipeline (post.js): its composite's uniforms carry the grade
 * @param {string} root.mapId which map's numbers (`CONFIG.lookAtmosphere[mapId]`)
 * @param {THREE.DirectionalLight} root.keyLight the map's one shadow caster
 * @param {object[]} [root.lamps] the map's destructible lamps (`map.lights`): the records, whose `intensity` is the classic one
 * @returns {{ apply: (real: boolean) => void, dispose: () => void }}
 */
export function installLookAtmosphere({ renderer, scene, post, mapId, keyLight, lamps = [] }) {
  const N = CONFIG.lookAtmosphere;
  const M = N[mapId];
  // A map with no numbers draws its classic atmosphere in either look rather
  // than a stranger's: the switch is still installed, and it changes nothing.
  const grade = post.uniforms.composite;

  const rig = rigOf(scene, keyLight);
  const lights = [keyLight, ...rig.hemispheres, ...rig.fills].filter(Boolean);
  // Everything the real look moves, as it is now - before the first switch.
  const saved = {
    fog: scene.fog,
    background: scene.background,
    shadowType: renderer.shadowMap.type,
    toneMapping: renderer.toneMapping,
    exposure: renderer.toneMappingExposure,
    lights: lights.map((light) => ({
      light,
      color: light.color.clone(),
      intensity: light.intensity,
    })),
  };

  // A recompile, once per switch: the shadow filter and the tone curve are
  // compiled into every material's program.
  const recompile = () => {
    scene.traverse((node) => {
      const m = node.material;
      if (!m) return;
      for (const material of Array.isArray(m) ? m : [m]) material.needsUpdate = true;
    });
  };

  // The lamps are the pools (D4): the real look cuts the ambient and fogs the
  // air, so the map's own lamp no longer out-lights the sky it was balanced
  // against, and a lamp is scaled up to the pool the checks ask of it. The
  // record's `intensity` is what detection reads and stays the map's, so only
  // what is drawn moves. A shot-out lamp is 0 in either look.
  const lampScale = (record) => lampScaleOf(mapId, record);
  // Brighter alone is a wider pool, not a better one: the surround rises with
  // the strip and the route's contrast does not move. So the reach is scaled
  // too (`pointDistanceScale`), and a lamp that has to light a floor further
  // from it than the walls beside it takes a flatter fall-off (`pointDecayByTag`):
  // the near surfaces are the strip's surround and the far floor is the pool.
  // Cached like the rig's classic intensities, so classic is the map's own
  // reach and decay exactly and a second `toReal` cannot compound.
  const classic = new Map(lamps.map((record) => [record, { distance: record.light.distance, decay: record.light.decay }]));
  const reachScale = (record) => reachScaleOf(mapId, record);
  const decayOf = (record) => (M.pointDecayByTag && M.pointDecayByTag[record.tag] !== undefined ? M.pointDecayByTag[record.tag] : classic.get(record).decay);
  const setLamps = (real) => {
    for (const record of lamps) {
      const was = classic.get(record);
      record.light.intensity = record.broken ? 0 : record.intensity * (real ? lampScale(record) : 1);
      record.light.distance = was.distance * (real ? reachScale(record) : 1);
      record.light.decay = real ? decayOf(record) : was.decay;
    }
  };

  const scaleOf = (light) => (light === keyLight ? M.keyScale : light.isHemisphereLight ? M.hemisphereScale : M.fillScale);

  const toReal = () => {
    scene.fog = new THREE.FogExp2(M.fogColor, M.fogDensity);
    scene.background = new THREE.Color(M.background);
    renderer.shadowMap.type = SHADOW_TYPES[N.shadowType];
    if (keyLight) applyKeyShadowMap(keyLight, true, qualityPreset().shadowMapSize);
    renderer.toneMapping = TONE_MAPPINGS[N.toneMapping];
    renderer.toneMappingExposure = N.exposure;
    for (const { light, intensity } of saved.lights) {
      light.intensity = intensity * scaleOf(light);
      if (light === keyLight) light.color.set(M.keyColor);
    }
    setLamps(true);
    grade.gradeAmount.value = 1;
  };

  const toClassic = () => {
    scene.fog = saved.fog;
    scene.background = saved.background;
    renderer.shadowMap.type = saved.shadowType;
    // The current preset's size, not the install-time one: quality may have moved.
    if (keyLight) applyKeyShadowMap(keyLight, false, qualityPreset().shadowMapSize);
    renderer.toneMapping = saved.toneMapping;
    renderer.toneMappingExposure = saved.exposure;
    for (const { light, color, intensity } of saved.lights) {
      light.color.copy(color);
      light.intensity = intensity;
    }
    setLamps(false);
    grade.gradeAmount.value = 0;
  };

  let on = false;
  const apply = (real) => {
    if (!M || real === on) return;
    on = real;
    if (real) toReal();
    else toClassic();
    recompile();
  };

  apply(lookIsReal());
  const off = onLook((name) => apply(name === 'real'));
  return {
    apply,
    dispose() {
      off();
      apply(false);
    },
  };
}
