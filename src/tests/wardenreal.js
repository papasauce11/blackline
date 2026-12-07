/**
 * BLACKLINE - tests/wardenreal.js
 *
 * AUTO suite (R2b, D142, P27): the Warden on the REAL files - Quaternius's
 * body, his clips file and his rifle, named by `CONFIG.look.realWarden`.
 * R2a's check proved the attach on a synthetic skeleton; this one reads what
 * the files made of it. It switches the look to `real` through `setLook`,
 * awaits the load the switch starts (the attach loads before it attaches),
 * and reads, through the keys a player holds and the frame's own
 * `updateVisual`, that:
 *
 * (a) every name in the clip map is a clip of the clips file;
 * (b) the figure stands `realWarden.height` tall within 3% and its feet are
 *     at the figure's root within 3cm;
 * (c) the Warden walking (patrol), sprinting (chase) and in the sights (aim)
 *     plays the clip the map names for each;
 * (d) the rifle drawn is the manifest GLB's own geometry, every mesh of it a
 *     descendant of `hand_r`, and is `realWarden.rifle.length` long within 5%;
 * (e) `muzzleWorld` is within 3cm of the GLB's barrel tip - the vertices at
 *     the barrel's far end, read off the drawn meshes' geometry through
 *     their own world matrices and nothing of the muzzle marker - in two
 *     poses of the hand;
 * (f) a shot fired through the sights lights the flash within
 *     `realWarden.flashTolerance` of that muzzle;
 * (g) the locomotion clip's playback rate is her ground speed over the
 *     clip's own pace within 2% (walk and sprint both land inside the 0.6-1.6
 *     clamp, so it is the formula and not the clamp that is read), and the
 *     clamp holds at both ends;
 * (h) the capsule ends where it ends with the rig and without it;
 * (i) `classic` is put back: the procedural children as visible as they
 *     were, her own materials, the right arm's children as they were, the
 *     rig hidden.
 *
 * No frame is drawn, so the check needs no row in the timed-render or
 * drawn-breath census; it calls `updateVisual`, so it has one in
 * `breathcensus.js`. It reads the muzzle through `muzzleWorld` and the
 * capsule through `position`, never a drawn body's world position directly.
 *
 * **The breaks to make:** `bone.add(rifle);` in wardenrig.js with
 * `bone.parent.add(rifle);` reds (d); `muzzle.getWorldPosition(target);` in
 * wardenrig.js with `rifle.getWorldPosition(target);` reds (e) and (f).
 *
 * Registered from tests/index.js. Nothing here imports main.js (Section 3.1).
 */

import * as THREE from 'three';
import { CONFIG } from '../config.js';
import { loadModel } from '../assets.js';
import { look, setLook } from '../look.js';
import { locomotionScale } from '../entities/wardenrig.js';
import { clearLane } from './lanes.js';

const R = CONFIG.look.realWarden;
const C = R.timeScaleClamp;
const DT = 1 / 60;
const SETTLE = 60;
/** (b): of the standing height, and metres the feet may stand off the root. */
const HEIGHT_TOLERANCE = 0.03;
const FEET_TOLERANCE = 0.03;
/** (d): of the rifle's length. */
const LENGTH_TOLERANCE = 0.05;
/** (e): metres between the muzzle and the geometry's barrel tip. */
const TIP_TOLERANCE = 0.03;
/** (e): model units from the barrel's far end a vertex still counts as the tip. */
const TIP_BAND = 0.01;
/** (g): of speed over pace. */
const SCALE_TOLERANCE = 0.02;

const rowClip = (row) => (typeof row === 'string' ? row : row.clip);
const clipOf = (state) => rowClip(R.clipMap[state] ?? R.clipMap.fallback);

/** One fixed step and the visual update a rendered frame gives it, for the Warden alone. */
function frame(h) {
  h.stepFrames(1);
  h.input.clearEdges();
  h.warden.updateVisual(DT);
}

/** Hold the trigger until a round leaves; the shot's origin and where the lamp was put, or null. */
function fire(h, light) {
  let shot = null;
  const off = h.emitter.on('combat:shot', (event) => { shot = { origin: { ...event.origin } }; });
  const before = h.combat.shots;
  h.input.heldCodes.add('Mouse0');
  for (let i = 0; i < 30 && h.combat.shots === before; i++) h.stepFrames(1);
  h.input.heldCodes.delete('Mouse0');
  off();
  if (!shot || h.combat.shots === before) return null;
  return { lamp: light.position.clone(), lit: light.intensity };
}

const descends = (node, ancestor) => { for (let n = node; n; n = n.parent) if (n === ancestor) return true; return false; };

/**
 * Put each of the figure's bones at its rest pose, read off the cached model
 * the clone came from (which nothing poses), and return what it was. The rig
 * persists between checks (R1c, R1d), so a check before this one may have
 * left it in a clip's pose; the height clause is about the bind pose.
 */
function toRest(figure, source) {
  const rest = new Map();
  source.traverse((o) => { if (o.isBone) rest.set(o.name, o); });
  const saved = [];
  figure.root.traverse((o) => {
    const r = o.isBone && rest.get(o.name);
    if (!r) return;
    saved.push([o, o.position.clone(), o.quaternion.clone(), o.scale.clone()]);
    o.position.copy(r.position);
    o.quaternion.copy(r.quaternion);
    o.scale.copy(r.scale);
  });
  return saved;
}

/** Put back what `toRest` moved. */
function fromRest(saved) {
  for (const [o, p, q, s] of saved) { o.position.copy(p); o.quaternion.copy(q); o.scale.copy(s); }
}

export function register(debugTools) {
  debugTools.registerAutoTest({
    id: 'the-real-warden-wears-the-real-figure-and-fires-from-the-real-rifle',
    spec: 'R2b / D142',
    name: 'The Warden in the real look wears the body from the manifest at her height, plays the clip the map names at her ground speed, holds the manifest rifle in her hand bone and flashes at its barrel tip, and puts classic back',
    run: async (h) => {
      h.initMatch({ mode: 'freeroam', role: 'warden', ai: false, objective: false });
      h.menu.hide();
      h.input.clearAll();
      const problems = [];
      const notes = [];
      const was = look();
      // `proc` is the procedural Warden, so snapshot it in classic whatever page this is.
      setLook('classic');
      const warden = h.warden;
      const dust = h.effects.dust;
      const light = dust.muzzleLight;
      const proc = {
        children: warden.mesh.children.map((child) => ({ child, visible: child.visible })),
        materials: warden.mesh.userData.materials,
        arm: warden.mesh.userData.parts.armR,
        armChildren: [...warden.mesh.userData.parts.armR.children],
      };
      let rig = null;
      try {
        // (a) Every name the map holds is a clip of the clips file.
        const clipsFile = await loadModel(R.clips);
        const clipNames = new Set(clipsFile.animations.map((clip) => clip.name));
        const missing = Object.entries(R.clipMap).filter(([, row]) => !clipNames.has(rowClip(row))).map(([state, row]) => `${state}=${rowClip(row)}`);
        if (missing.length) problems.push(`the clip map names clips the file does not hold: ${missing.join(', ')}`);
        notes.push(`${Object.keys(R.clipMap).length} clip-map rows against the file's ${clipNames.size} clips`);

        setLook('real');
        if (warden._rigPending) await warden._rigPending;
        rig = warden._rig;
        if (!rig) return { pass: false, detail: `${problems.join('; ')}${problems.length ? '; ' : ''}the Warden has no rig after the switch to real: nothing loaded and attached` };
        const figure = rig.figure;
        const bone = figure.bone(R.handBone);
        if (!bone) return { pass: false, detail: `the real figure has no ${R.handBone} bone` };

        // (b) Height and feet, off the skinned bounds.
        const restSaved = toRest(figure, (await loadModel(R.model)).scene);
        figure.root.updateMatrixWorld(true);
        figure.model.traverse((o) => { if (o.isSkinnedMesh) o.skeleton.update(); });
        // The body only: the helmet is worn on the head bone and is not his height (R1c).
        const box = new THREE.Box3();
        const part = new THREE.Box3();
        figure.model.traverse((o) => {
          if (!o.isMesh) return;
          for (let n = o; n; n = n.parent) if (n.userData.isHeadgear) return;
          box.union(part.makeEmpty().expandByObject(o, true));
        });
        const height = box.max.y - box.min.y;
        const feet = box.min.y - figure.root.matrixWorld.elements[13];
        fromRest(restSaved);
        if (Math.abs(height - R.height) > R.height * HEIGHT_TOLERANCE) problems.push(`the figure is ${height.toFixed(3)}m tall, want ${R.height}m within ${HEIGHT_TOLERANCE * 100}%`);
        if (Math.abs(feet) > FEET_TOLERANCE) problems.push(`the figure's feet are ${feet.toFixed(3)}m off its root, want within ${FEET_TOLERANCE}m`);
        notes.push(`${height.toFixed(3)}m tall against ${R.height}m (${HEIGHT_TOLERANCE * 100}%), feet ${(feet * 100).toFixed(1)}cm from the root (${FEET_TOLERANCE * 100}cm)`);

        const lane = clearLane(h, 10);
        if (!lane) return { pass: false, detail: 'no clear 10m lane on this map to walk down' };
        const place = () => { warden.reset({ position: { x: lane.x, y: lane.y, z: lane.z }, yaw: lane.yaw }); warden.pitch = 0; h.stepFrames(3); h.input.clearAll(); };
        /** Hold `codes` from the lane's start, settle, and read the clip and its playback rate. */
        const drive = (codes, state) => {
          place();
          for (const code of codes) h.input.heldCodes.add(code);
          for (let i = 0; i < SETTLE; i++) frame(h);
          const clip = figure.activeClip();
          if (clip !== clipOf(state)) problems.push(`${state}: the figure plays "${clip}", the clip map names "${clipOf(state)}"`);
          return { clip, speed: warden.speed, scale: figure.action(clip).timeScale };
        };

        // (c) and (g): patrol, chase and aim play their clips; the locomotion ones run at her speed.
        const seen = [];
        for (const [codes, state, label] of [[['KeyW'], 'walk', 'patrol'], [['KeyW', 'ShiftLeft'], 'sprint', 'chase']]) {
          const read = drive(codes, state);
          const pace = R.naturalSpeed[read.clip];
          if (!pace) { problems.push(`${label}: "${read.clip}" has no natural speed in the config`); continue; }
          const ratio = read.speed / pace;
          if (ratio < C.min || ratio > C.max) problems.push(`${label}: ${read.speed.toFixed(2)}m/s over ${pace}m/s is ${ratio.toFixed(2)}, outside the clamp ${C.min}-${C.max}, so the formula is not what is read`);
          if (Math.abs(read.scale / ratio - 1) > SCALE_TOLERANCE) problems.push(`${label}: "${read.clip}" plays at ${read.scale.toFixed(3)}, want ${ratio.toFixed(3)} (${read.speed.toFixed(2)}m/s over ${pace}m/s) within ${SCALE_TOLERANCE * 100}%`);
          seen.push(`${label} ${read.clip} at ${read.scale.toFixed(3)} for ${read.speed.toFixed(2)}m/s over ${pace}`);
        }
        const aim = drive(['Mouse2'], 'aim');
        if (aim.scale !== 1) problems.push(`aim: "${aim.clip}" plays at ${aim.scale}, a clip with no natural speed plays at 1`);
        seen.push(`aim ${aim.clip}`);
        h.input.clearAll();
        const walkClip = clipOf('walk');
        if (Math.abs(locomotionScale(walkClip, 0.01) - C.min) > 1e-9 || Math.abs(locomotionScale(walkClip, 99) - C.max) > 1e-9) problems.push(`the playback rate is not clamped to ${C.min}-${C.max}`);
        notes.push(seen.join(', '));

        // (d) The rifle is the manifest's, on the hand.
        const rifleFile = await loadModel(R.rifle.model);
        const fileGeometries = new Set();
        rifleFile.scene.traverse((o) => { if (o.isMesh) fileGeometries.add(o.geometry); });
        const drawn = [];
        rig.rifle.traverse((o) => { if (o.isMesh && !o.userData.isOutline) drawn.push(o); });
        if (drawn.length !== fileGeometries.size) problems.push(`the rig's rifle draws ${drawn.length} meshes, the file has ${fileGeometries.size}`);
        const foreign = drawn.filter((mesh) => !fileGeometries.has(mesh.geometry)).length;
        if (foreign) problems.push(`${foreign} of the rifle's ${drawn.length} meshes are not the manifest GLB's geometry`);
        const off = drawn.filter((mesh) => !descends(mesh, bone)).length;
        if (off) problems.push(`${off} of the rifle's ${drawn.length} meshes are not under the ${R.handBone} bone`);
        rig.rifle.updateWorldMatrix(true, true);
        const barrel = new THREE.Vector3(1, 0, 0).transformDirection(drawn[0].matrixWorld);
        const spot = new THREE.Vector3();
        const along = [];
        for (const mesh of drawn) {
          const position = mesh.geometry.attributes.position;
          for (let i = 0; i < position.count; i++) along.push(spot.fromBufferAttribute(position, i).applyMatrix4(mesh.matrixWorld).dot(barrel));
        }
        const length = Math.max(...along) - Math.min(...along);
        if (Math.abs(length - R.rifle.length) > R.rifle.length * LENGTH_TOLERANCE) problems.push(`the rifle is ${length.toFixed(3)}m long, want ${R.rifle.length}m within ${LENGTH_TOLERANCE * 100}%`);
        notes.push(`rifle ${drawn.length} meshes of the file, ${length.toFixed(3)}m long against ${R.rifle.length}m (${LENGTH_TOLERANCE * 100}%)`);

        // (e) The muzzle is the geometry's barrel tip, in two poses of the hand.
        const tip = () => {
          rig.rifle.updateWorldMatrix(true, true);
          let far = -Infinity;
          for (const mesh of drawn) {
            const position = mesh.geometry.attributes.position;
            for (let i = 0; i < position.count; i++) far = Math.max(far, position.getX(i));
          }
          const sum = new THREE.Vector3();
          let count = 0;
          for (const mesh of drawn) {
            const position = mesh.geometry.attributes.position;
            for (let i = 0; i < position.count; i++) {
              if (position.getX(i) < far - TIP_BAND) continue;
              sum.add(spot.fromBufferAttribute(position, i).applyMatrix4(mesh.matrixWorld));
              count++;
            }
          }
          return sum.divideScalar(count);
        };
        const out = new THREE.Vector3();
        const pose = bone.quaternion.clone();
        const gaps = [];
        const reads = [];
        for (const euler of [new THREE.Euler(0, 0, 0), new THREE.Euler(0.7, 0.9, 1.1)]) {
          bone.quaternion.setFromEuler(euler);
          bone.updateWorldMatrix(true, false);
          if (!rig.muzzleWorld(out)) problems.push('real: muzzleWorld reports no muzzle');
          const gap = out.distanceTo(tip());
          gaps.push(gap);
          reads.push(out.clone());
          if (gap > TIP_TOLERANCE) problems.push(`the muzzle is ${gap.toFixed(3)}m from the geometry's barrel tip, want within ${TIP_TOLERANCE}m`);
        }
        bone.quaternion.copy(pose);
        if (!(reads[0].distanceTo(reads[1]) > 0.1)) problems.push(`posing the hand two ways moved the muzzle ${reads[0].distanceTo(reads[1]).toFixed(3)}m, want it to follow the bone`);
        notes.push(`muzzle ${gaps.map((g) => g.toFixed(4)).join('m and ')}m from the barrel tip in two poses (${TIP_TOLERANCE}m)`);

        // (f) A shot through the sights lights the flash at that muzzle.
        place();
        h.input.heldCodes.add('Mouse2');
        for (let i = 0; i < SETTLE; i++) frame(h);
        dust.endFrame();
        const shot = fire(h, light);
        if (!shot) problems.push('real: holding the trigger in the sights fired nothing in 30 steps');
        else {
          rig.muzzleWorld(out);
          const gap = shot.lamp.distanceTo(out);
          if (!(shot.lit > 0)) problems.push('real: on the frame of the shot the flash is dark');
          if (gap > R.flashTolerance) problems.push(`real: the flash is ${gap.toFixed(3)}m from the rifle's muzzle, want within ${R.flashTolerance}m`);
          notes.push(`flash ${gap.toFixed(3)}m from the muzzle (${R.flashTolerance}m)`);
        }
        h.input.clearAll();
        h.stepFrames(30);

        // (h) The capsule ends where it ends with the rig and without it.
        const script = () => {
          place();
          h.input.heldCodes.add('KeyW');
          h.input.heldCodes.add('ShiftLeft');
          for (let i = 0; i < 40; i++) frame(h);
          h.input.clearAll();
          h.input.heldCodes.add('Mouse2');
          for (let i = 0; i < 40; i++) frame(h);
          h.input.clearAll();
          const p = warden.position;
          return `${p.x.toFixed(6)},${p.y.toFixed(6)},${p.z.toFixed(6)} ${warden.state} ${warden.speed.toFixed(6)} ${warden.yaw.toFixed(6)} ${warden.adsBlend.toFixed(6)}`;
        };
        const withRig = script();
        warden._rig = null;
        const without = script();
        warden._rig = rig;
        if (withRig !== without) problems.push(`the capsule differs with the rig (${withRig}) and without it (${without})`);
        notes.push(`capsule after the run: ${withRig}`);

        // (i) Classic is the procedural Warden, exactly.
        setLook('classic');
        const hidden = proc.children.filter(({ child, visible }) => child.visible !== visible).length;
        if (hidden) problems.push(`classic: ${hidden} procedural children are not as visible as they were`);
        if (warden.mesh.userData.materials !== proc.materials) problems.push('classic: userData.materials is not the procedural pair again');
        if (figure.root.visible) problems.push('classic: the rig is still drawn');
        const arm = proc.arm.children;
        if (arm.length !== proc.armChildren.length || arm.some((child, i) => child !== proc.armChildren[i])) problems.push('classic: the right arm\'s children are not what they were');
        notes.push('classic put back');
      } finally {
        setLook('classic');
        if (rig) warden._rig = rig;
        dust.endFrame();
        h.input.clearAll();
        h.initMatch({ mode: 'competitive', role: CONFIG.match.humanRole, ai: false, objective: false });
        setLook(was);
      }
      return { pass: problems.length === 0, detail: problems.length ? problems.join('; ') : notes.join('; ') };
    },
  });
}
