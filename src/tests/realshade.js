/**
 * BLACKLINE - tests/realshade.js
 *
 * AUTO suite (R1b, D139, D142, P27): the real Quaternius body on the Shade,
 * the file itself and not R1a's synthetic stand-in. It sets `real`, awaits the
 * attach `watchShadeRig` makes on the first switch (the body and the clips are
 * two files, loaded then), drives her through the keys a player holds and the
 * frame's own `updateVisual`, and reads that:
 *
 * (a) every name in the clip map is a clip of the clips file;
 * (b) the figure stands within 3% of `realShade.height` with its feet within
 *     3cm of the root, read in the bind pose as it is attached;
 * (c) idle, walk, sprint, crouch and crouch-walk each play their mapped clip;
 * (d) a walk, a sprint and a crouch-walk play at speed over the clip's natural
 *     speed (clamped) to within 2%, so the feet do not skate;
 * (e) a sideways run turns the rig to the travel heading within half a second
 *     and standing still brings it back; a backward run turns it round; and the
 *     capsule's yaw is the one it started with throughout;
 * (f) in a crouch the rig is drawn at world scale 1 +-1% while the mesh is
 *     squashed, the crouch clip doing the lowering;
 * (g) the capsule after a scripted run is the same with the rig and without;
 * (h) `classic` puts the procedural figure back exactly, as R1a's check does.
 *
 * The look it found is handed back in a `finally`, and a rig this check attached is
 * detached with it (one it found already on the Shade is left there).
 *
 * **The breaks to make:** `figure.root.scale.y = 1 / (who.mesh.scale.y || 1)`
 * in shaderig.js's `fit` with `= 1` reds (f); `turn = wrap(turn + (Math.abs(rate)
 * > Math.abs(gap) ? gap : rate))` with `turn = 0` reds (e).
 *
 * Registered from tests/index.js. Nothing here imports main.js (Section 3.1).
 */

import * as THREE from 'three';
import { CONFIG } from '../config.js';
import { loadModel } from '../assets.js';
import { look, setLook } from '../look.js';
import { findVaultRun, press } from './feel.js';

const R = CONFIG.look.realShade;
const DT = 1 / 60;
/** Frames a state is held before its clip is read: the fade is 12, and the gait band needs a few steps. */
const SETTLE = 40;
const TAU = Math.PI * 2;
const wrap = (angle) => angle - TAU * Math.round(angle / TAU);
/** Radians within which the rig counts as facing its target. */
const FACING = 0.15;
/** Frames in half a second. */
const HALF_SECOND = 30;

const clipOf = (state) => { const row = R.clipMap[state]; return typeof row === 'string' ? row : row.clip; };

/** One fixed step and the visual update a rendered frame gives it. */
function frame(h) {
  h.stepFrames(1);
  h.input.clearEdges();
  h.shade.updateVisual(DT);
}

/** Where an object faces in the Shade's convention (yaw 0 faces -Z): the heading its local +Z points at. */
function headingOf(object) {
  object.updateWorldMatrix(true, false);
  const forward = new THREE.Vector3(0, 0, 1).applyQuaternion(object.getWorldQuaternion(new THREE.Quaternion()));
  return Math.atan2(-forward.x, -forward.z);
}

/** The bind-pose-or-current skinned bounds of the figure, in the world. */
function boundsOf(figure) {
  figure.root.updateMatrixWorld(true);
  figure.root.traverse((o) => { if (o.isSkinnedMesh) o.skeleton.update(); });
  // The body only: the hood is worn on the head bone and is not her height (R1c).
  const box = new THREE.Box3();
  const part = new THREE.Box3();
  figure.root.traverse((o) => {
    if (!o.isMesh) return;
    for (let n = o; n; n = n.parent) if (n.userData.isHeadgear) return;
    box.union(part.makeEmpty().expandByObject(o, true));
  });
  return box;
}

/** The procedural body's handles and children, as read back after the look is restored. */
function restoredProblems(shade, proc, when) {
  const out = [];
  const mesh = shade.mesh;
  if (mesh.userData.materials !== proc.materials) out.push(`${when}: userData.materials is not the procedural pair again`);
  if (mesh.userData.rim !== proc.rim) out.push(`${when}: userData.rim is not the procedural uniforms again`);
  const hidden = proc.children.filter((c) => !c.visible).length;
  if (hidden) out.push(`${when}: ${hidden} procedural children are still hidden`);
  return out;
}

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
    id: 'the-real-shade-wears-the-real-figure-and-moves-like-it',
    spec: 'R1b / D139 / D142 / Section 4.2',
    name: 'The Shade in the real look wears the Quaternius body at her height, plays the mapped clip per state at her ground speed, turns to face where she moves, is not squashed on a crouch, and moves no simulation number',
    run: async (h) => {
      h.initMatch({ mode: 'competitive', role: CONFIG.match.humanRole, ai: false, objective: false });
      h.menu.hide();
      h.input.clearAll();
      const problems = [];
      const notes = [];
      const shade = h.shade;
      const was = look();
      setLook('classic');
      const found = shade._rig;
      const proc = {
        materials: shade.mesh.userData.materials,
        rim: shade.mesh.userData.rim,
        children: shade.mesh.children.filter((child) => !found || child !== found.figure.root),
      };
      let created = false;
      try {
        const run = findVaultRun(h, 6, 'vault');
        if (!run) return { pass: false, detail: 'no vault-band ground ledge with a 6m straight run on this map' };

        // The attach on a runtime switch: the files load, then the figure is on the Shade.
        setLook('real');
        // Only an attach this check waited for is its own to detach: on a real page the boot
        // rig is put back on the Shade by the switch, with nothing pending, and stays.
        const loaded = Boolean(shade._rigPending);
        if (shade._rigPending) {
          try { await shade._rigPending; } catch (error) { problems.push(`the attach threw: ${error?.message ?? error}`); }
        }
        const handle = shade._rig;
        if (!handle) return { pass: false, detail: `the real look did not attach a figure (${R.model ? 'the attach did not complete' : 'realShade.model is null'}); ${problems.join('; ')}` };
        created = !found && loaded;
        const figure = handle.figure;

        // (a) Every name in the map is a clip of the clips file.
        const file = await loadModel(R.clips);
        const held = new Set(file.animations.map((clip) => clip.name));
        const missing = Object.entries(R.clipMap).filter(([, row]) => !held.has(typeof row === 'string' ? row : row.clip)).map(([state, row]) => `${state}=${typeof row === 'string' ? row : row.clip}`);
        if (missing.length) problems.push(`clip names the clips file does not hold: ${missing.join(', ')}`);
        const used = new Set(Object.values(R.clipMap).map((row) => (typeof row === 'string' ? row : row.clip)));
        notes.push(`${used.size} mapped clips of the file's ${held.size} all held`);

        // (b) Height and feet, in the bind pose as attached (nothing has ticked).
        const scaleY = shade.mesh.scale.y || 1;
        const restSaved = toRest(figure, (await loadModel(R.model)).scene);
        const bind = boundsOf(figure);
        fromRest(restSaved);
        const tall = (bind.max.y - bind.min.y) / scaleY;
        const feet = (bind.min.y - shade.mesh.position.y) / scaleY;
        if (Math.abs(tall - R.height) > 0.03 * R.height) problems.push(`the figure stands ${tall.toFixed(3)}m, the config says ${R.height}m (3% is ${(0.03 * R.height).toFixed(3)}m)`);
        if (Math.abs(feet) > 0.03) problems.push(`the feet are ${feet.toFixed(3)}m from the root's origin (3cm allowed)`);
        notes.push(`bind pose ${tall.toFixed(3)}m tall of ${R.height}m, feet ${(feet * 100).toFixed(1)}cm off the root`);

        /** Hold `codes` at `yaw` from the run's far end for SETTLE frames. */
        const drive = (codes, yaw = run.yaw, frames = SETTLE) => {
          shade.reset({ position: { x: run.start.x, y: CONFIG.map.groundY, z: run.start.z }, yaw });
          h.stepFrames(3);
          h.input.clearAll();
          for (const code of codes) press(h, code);
          for (let i = 0; i < frames; i++) frame(h);
        };
        const natural = (clip) => R.locomotion.speeds[clip];
        const paced = (state) => {
          const clip = figure.activeClip();
          const want = clipOf(state);
          if (clip !== want) problems.push(`${state}: the figure plays "${clip}", the clip map names "${want}"`);
          const speed = shade.speed;
          const scale = figure.action(clip).timeScale;
          const base = natural(want);
          if (!base) return `${state}=${clip} (not paced)`;
          const wantScale = Math.min(R.locomotion.maxScale, Math.max(R.locomotion.minScale, speed / base));
          if (Math.abs(scale - wantScale) > 0.02 * wantScale) problems.push(`${state}: timeScale ${scale.toFixed(3)} at ${speed.toFixed(2)}m/s over ${base}, want ${wantScale.toFixed(3)} within 2%`);
          return `${state}=${clip} x${scale.toFixed(3)} at ${speed.toFixed(2)}m/s`;
        };

        // (c) The clip each state names; (d) the pace of the three that stride.
        const seen = [];
        drive([]);
        const idleTall = (() => { const box = boundsOf(figure); return (box.max.y - box.min.y) / (shade.mesh.scale.y || 1); })();
        if (figure.activeClip() !== clipOf('idle')) problems.push(`idle: the figure plays "${figure.activeClip()}", the clip map names "${clipOf('idle')}"`);
        seen.push(`idle=${figure.activeClip()} (${idleTall.toFixed(3)}m tall in the pose)`);
        drive(['KeyW']);
        seen.push(paced('walk'));
        drive(['KeyW', 'ShiftLeft']);
        seen.push(paced('sprint'));
        drive(['ControlLeft']);
        if (figure.activeClip() !== clipOf('crouch')) problems.push(`crouch: the figure plays "${figure.activeClip()}", the clip map names "${clipOf('crouch')}"`);
        seen.push(`crouch=${figure.activeClip()}`);

        // (f) The rig is drawn at scale 1 in a crouch, and the mesh is squashed (so the clause is not vacuous).
        const crouchMesh = shade.mesh.scale.y;
        figure.root.updateWorldMatrix(true, false);
        const crouchWorld = new THREE.Vector3().setFromMatrixScale(figure.root.matrixWorld);
        if (!(crouchMesh < 0.9)) problems.push(`the mesh is not squashed in a crouch (scale.y ${crouchMesh.toFixed(3)}), so the counter-scale was not exercised`);
        if (Math.abs(crouchWorld.y - 1) > 0.01) problems.push(`in a crouch the rig's world scale.y is ${crouchWorld.y.toFixed(3)}, want 1 +-1% (the mesh is squashed to ${crouchMesh.toFixed(3)})`);
        notes.push(`crouch: mesh scale.y ${crouchMesh.toFixed(3)}, rig world scale.y ${crouchWorld.y.toFixed(3)}`);
        drive(['KeyW', 'ControlLeft']);
        seen.push(paced('crouchWalk'));
        notes.push(seen.join(', '));

        // (e) The rig turns to the heading she travels, and back.
        const travel = () => Math.atan2(-shade.velocity.x, -shade.velocity.z);
        const turned = (label, codes, yaw) => {
          shade.reset({ position: { x: run.start.x, y: CONFIG.map.groundY, z: run.start.z }, yaw });
          h.stepFrames(3);
          h.input.clearAll();
          for (const code of codes) press(h, code);
          let settledAt = -1;
          let worst = 0;
          let last = Infinity;
          for (let i = 1; i <= SETTLE; i++) {
            frame(h);
            if (shade.speed <= R.turn.minSpeed) continue;
            last = Math.abs(wrap(headingOf(figure.root) - travel()));
            worst = Math.max(worst, last);
            if (settledAt < 0 && last < FACING) settledAt = i;
          }
          if (settledAt < 0 || settledAt > HALF_SECOND) problems.push(`${label}: the rig faced the travel heading ${settledAt < 0 ? 'never' : `after ${settledAt} frames`}, want within ${HALF_SECOND} (0.5s)`);
          if (last >= FACING) problems.push(`${label}: after ${SETTLE} frames the rig is ${last.toFixed(2)} rad off the travel heading`);
          if (!(worst > 0.5)) problems.push(`${label}: the rig was never more than ${worst.toFixed(2)} rad off its heading, so the turn was not exercised`);
          if (Math.abs(wrap(shade.yaw - yaw)) > 1e-9) problems.push(`${label}: the capsule's yaw moved from ${yaw.toFixed(3)} to ${shade.yaw.toFixed(3)}`);
          return `${label} faced it in ${settledAt} frames (${(settledAt * DT).toFixed(2)}s) from ${worst.toFixed(2)} rad off at ${shade.speed.toFixed(2)}m/s`;
        };
        // The mesh faces -Z and the model +Z (realShade.turn.facing turns the one onto
        // the other), so the mesh's own heading is headingOf's half a turn round.
        const meshHeading = () => wrap(headingOf(shade.mesh) + Math.PI);
        const turnNotes = [];
        // Right strafe at a yaw a quarter turn off the lane runs down the lane; so does backward at half a turn.
        turnNotes.push(turned('sideways', ['KeyD'], run.yaw + Math.PI / 2));
        // Standing still brings it back: release, and the rig faces the mesh again within half a second of stopping.
        h.input.clearAll();
        let stopped = -1;
        let back = -1;
        for (let i = 1; i <= 120; i++) {
          frame(h);
          if (stopped < 0 && shade.speed <= R.turn.minSpeed) stopped = i;
          if (stopped >= 0 && back < 0 && Math.abs(wrap(headingOf(figure.root) - meshHeading())) < FACING) back = i;
        }
        if (stopped < 0) problems.push('standing: the Shade never slowed below the turn threshold');
        else if (back < 0 || back - stopped > HALF_SECOND) problems.push(`standing: the rig ${back < 0 ? 'never' : `took ${back - stopped} frames`} to face the mesh again after slowing to ${R.turn.minSpeed}m/s (want within ${HALF_SECOND})`);
        const rest = Math.abs(wrap(headingOf(figure.root) - meshHeading()));
        if (rest >= FACING) problems.push(`standing: the rig is ${rest.toFixed(2)} rad off the mesh's facing after 2s at rest`);
        turnNotes.push(`stopped ${stopped} frames after release, facing the mesh again ${back - stopped} frames later (${rest.toFixed(3)} rad off at 2s)`);
        turnNotes.push(turned('backward', ['KeyS'], run.yaw + Math.PI));
        notes.push(turnNotes.join('; '));
        h.input.clearAll();

        // (g) The same scripted run with the rig ticking and without it ends where the capsule ends.
        const script = () => {
          shade.reset({ position: { x: run.start.x, y: CONFIG.map.groundY, z: run.start.z }, yaw: run.yaw });
          h.stepFrames(3);
          h.input.clearAll();
          h.input.heldCodes.add('KeyW');
          h.input.heldCodes.add('ShiftLeft');
          for (let i = 0; i < 60; i++) frame(h);
          press(h, 'Space');
          for (let i = 0; i < 90; i++) frame(h);
          h.input.clearAll();
          const p = shade.position;
          return `${p.x.toFixed(6)},${p.y.toFixed(6)},${p.z.toFixed(6)} ${shade.state} ${shade.speed.toFixed(6)} ${shade.yaw.toFixed(6)}`;
        };
        const withRig = script();
        const time = figure.mixer.time;
        h.stepFrames(30);
        if (figure.mixer.time !== time) problems.push('the fixed step advanced the mixer');
        shade._rig = null;
        const without = script();
        shade._rig = handle;
        if (withRig !== without) problems.push(`the capsule differs with the rig (${withRig}) and without it (${without})`);
        notes.push(`capsule after the run: ${withRig}`);

        // (h) Classic puts the procedural figure back, handles and children.
        setLook('classic');
        problems.push(...restoredProblems(shade, proc, 'classic'));
        if (figure.root.visible) problems.push('classic: the rig is still drawn');
      } finally {
        setLook('classic');
        if (created && shade._rig) shade._rig.detach();
        problems.push(...restoredProblems(shade, proc, 'after'));
        if (created && shade._rig) problems.push('the rig handle is still on the Shade');
        h.input.clearAll();
        setLook(was);
      }
      return { pass: problems.length === 0, detail: problems.length ? problems.join('; ') : notes.join('; ') };
    },
  });
}
