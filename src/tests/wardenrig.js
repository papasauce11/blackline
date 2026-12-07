/**
 * BLACKLINE - tests/wardenrig.js
 *
 * AUTO suite (R2a, D139, D140, P27): the Warden on the rigged-figure driver,
 * proved on the same synthetic skinned figure as R1a's check
 * (syntheticrig.js, whose `hand_r` is the bone the rifle rides) - no model
 * file exists until R2b. The driver is `rigfigure.js`, the Warden's side of
 * it `wardenrig.js`, the flash `dust.js`'s `muzzleOf`; this reads, through the
 * keys a player holds and the frame's own `updateVisual`, that:
 *
 * (a) the clip playing is the clip the Warden's state names - idle, walk,
 *     sprint, aim (the sights, Mouse2) and stunned - read off the figure AND
 *     off `hand_r`'s pose, which each synthetic clip holds at its own angle;
 * (b) in `real` the rig's own rifle is a child of the hand bone, and its
 *     muzzle follows the bone: two poses of the hand give two muzzle points,
 *     each the rifle's length from the hand;
 * (c) a shot fired through the sights lights the flash within
 *     `realWarden.flashTolerance` of the rifle's muzzle - and, as a control,
 *     that is not where the eye would have put it - while in `classic` the
 *     same shot lights it exactly where `dust.js` always put it;
 * (d) the figure moves no simulation number: the same scripted run leaves the
 *     capsule where a run without the figure leaves it;
 * (finally) the procedural Warden is never touched (P27: her merged rifle and
 *     her arm are what every calibrated check reads): the right arm's children
 *     are the same objects in the same order with `limb-end` last, in real and
 *     after; and `classic` shows the procedural children and the procedural
 *     `userData.materials` - before the figure is detached and after.
 *
 * No frame is drawn (`renderFrame` nowhere), so the check needs no row in the
 * timed-render or drawn-breath census; it calls `updateVisual`, so it has one
 * in `breathcensus.js`. It reads the muzzle through `muzzleWorld` and the
 * capsule through `position`, never a drawn body's world position directly.
 *
 * **The breaks to make:** `if (this.muzzleOf && this.muzzleOf(actor,
 * this._muzzle))` in dust.js with `if (false && ...` reds (c); `bone.add(rifle);`
 * in wardenrig.js with `bone.parent.add(rifle);` reds (b).
 *
 * Registered from tests/index.js. Nothing here imports main.js (Section 3.1).
 */

import * as THREE from 'three';
import { CONFIG } from '../config.js';
import { WARDEN_STATE } from '../entities/enforcer.js';
import { createRigFigure } from '../entities/rigfigure.js';
import { attachWardenRig, wardenClipState } from '../entities/wardenrig.js';
import { WARDEN_FIGURE } from '../entities/wardenmesh.js';
import { look, setLook } from '../look.js';
import { createToonGradient } from '../view.js';
import { clearLane } from './lanes.js';
import { buildSyntheticFigure, clipAngle, angleOf } from './syntheticrig.js';

const R = CONFIG.look.realWarden;
const F = CONFIG.effects.muzzleFlash;
const DT = 1 / 60;
/** Frames a state is held before its clip is read: the sprint's ramp is the long one. */
const SETTLE = 60;

const clipOf = (state) => { const row = R.clipMap[state] ?? R.clipMap.fallback; return typeof row === 'string' ? row : row.clip; };

/** One fixed step and the visual update a rendered frame gives it, for the Warden alone. */
function frame(h) {
  h.stepFrames(1);
  h.input.clearEdges();
  h.warden.updateVisual(DT);
}

/** What the procedural Warden is, read before anything is attached. */
function snapshot(warden) {
  const arm = warden.mesh.userData.parts.armR;
  return {
    arm,
    armChildren: [...arm.children],
    materials: warden.mesh.userData.materials,
    children: [...warden.mesh.children],
  };
}

/** The right arm, merged rifle and all, as it was at attach: nothing added, moved or reordered. */
function armProblems(proc, when) {
  const now = proc.arm.children;
  const out = [];
  if (now.length !== proc.armChildren.length || now.some((child, i) => child !== proc.armChildren[i])) out.push(`${when}: the right arm's children are not what they were at attach, in order`);
  if (now[now.length - 1] && now[now.length - 1].name !== 'limb-end') out.push(`${when}: limb-end is not the arm's last child`);
  return out;
}

/** The procedural body as read back after the look is restored. */
function restoredProblems(warden, proc, when) {
  const out = armProblems(proc, when);
  if (warden.mesh.userData.materials !== proc.materials) out.push(`${when}: userData.materials is not the procedural pair again`);
  const hidden = proc.children.filter((c) => !c.visible).length;
  if (hidden) out.push(`${when}: ${hidden} procedural children are still hidden`);
  return out;
}

/**
 * Hold the trigger until a round leaves, a step at a time (no frame is drawn,
 * so the rig stays where it stood), and let go. Returns the shot's eye and
 * aim and where the lamp was put, or null.
 */
function fire(h, light) {
  let shot = null;
  const off = h.emitter.on('combat:shot', (event) => { shot = { origin: { ...event.origin }, direction: { ...event.direction } }; });
  const before = h.combat.shots;
  h.input.heldCodes.add('Mouse0');
  for (let i = 0; i < 30 && h.combat.shots === before; i++) h.stepFrames(1);
  h.input.heldCodes.delete('Mouse0');
  off();
  if (!shot || h.combat.shots === before) return null;
  return { ...shot, lamp: light.position.clone(), lit: light.intensity };
}

export function register(debugTools) {
  debugTools.registerAutoTest({
    id: 'the-warden-rig-plays-its-clips-holds-the-rifle-in-its-hand-and-flashes-at-the-muzzle',
    spec: 'R2a / D139 / D140',
    name: 'A rigged figure on the Warden plays the clip her state names, carries the rifle on its hand bone and flashes at its muzzle, puts everything back on classic, and moves no simulation number',
    run: (h) => {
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
      const gradientMap = createToonGradient(CONFIG.render.toonSteps);
      const proc = snapshot(warden);
      const names = [...new Set(Object.values(R.clipMap).map((row) => (typeof row === 'string' ? row : row.clip)))];
      const synthetic = buildSyntheticFigure(names);
      let figure = null;
      let handle = null;
      let attached = false;
      let spent = false;
      const readHand = () => angleOf(figure.bone(R.handBone).quaternion);
      const lane = clearLane(h, 10);
      const at = lane ? { x: lane.x, y: lane.y, z: lane.z } : null;
      const place = () => { warden.reset({ position: at, yaw: lane.yaw }); warden.pitch = 0; h.stepFrames(3); h.input.clearAll(); };
      /** Hold `codes` for SETTLE frames from the start of the lane, then read the clip and the hand. */
      const drive = (codes, expected) => {
        place();
        for (const code of codes) h.input.heldCodes.add(code);
        for (let i = 0; i < SETTLE; i++) frame(h);
        const clip = figure.activeClip();
        const want = clipOf(expected);
        const angle = readHand();
        const wantAngle = clipAngle(names.indexOf(want));
        if (clip !== want) problems.push(`${expected}: the figure plays "${clip}", the clip map names "${want}"`);
        if (Math.abs(angle - wantAngle) > 0.03) problems.push(`${expected}: ${R.handBone} is at ${angle.toFixed(2)} rad, "${want}" holds it at ${wantAngle.toFixed(2)}`);
        return `${expected}=${clip}`;
      };

      try {
        if (!lane) return { pass: false, detail: 'no clear 10m lane on this map to walk down' };
        if (R.height !== CONFIG.warden.standHeight) problems.push(`realWarden.height ${R.height} is not the capsule's standing height ${CONFIG.warden.standHeight}`);
        if (typeof dust.muzzleOf !== 'function') problems.push('boot has not given the dust a muzzleOf: the flash cannot learn where the rifle is');

        figure = createRigFigure({
          scene: synthetic.scene, animations: synthetic.animations, height: R.height,
          clipMap: R.clipMap, fadeSeconds: R.fadeSeconds, gradientMap,
        });
        handle = attachWardenRig(warden, figure);
        attached = true;
        const bone = figure.bone(R.handBone);
        if (!bone) throw new Error(`the synthetic figure has no ${R.handBone}`);
        // Attached in classic, nothing of the procedural body is touched.
        problems.push(...restoredProblems(warden, proc, 'attached in classic'));
        setLook('real');

        // (a) The clip each state names.
        const seen = [];
        seen.push(drive([], 'idle'));
        seen.push(drive(['KeyW'], 'walk'));
        seen.push(drive(['KeyW', 'ShiftLeft'], 'sprint'));
        seen.push(drive(['Mouse2'], 'aim'));
        place();
        warden.stun(2);
        for (let i = 0; i < SETTLE; i++) frame(h);
        if (warden.state !== WARDEN_STATE.STUNNED) problems.push(`stun() left the Warden ${warden.state}`);
        if (figure.activeClip() !== clipOf('stunned')) problems.push(`stunned: the figure plays "${figure.activeClip()}", the clip map names "${clipOf('stunned')}"`);
        seen.push(`stunned=${figure.activeClip()}`);
        h.input.clearAll();
        // The states a check cannot reach by keys without ending the round are named by the pure function.
        if (wardenClipState({ state: WARDEN_STATE.DEAD }) !== 'death') problems.push('a dead Warden does not name the death clip');
        if (wardenClipState({ state: WARDEN_STATE.GROUND, ragdolled: true }) !== 'death') problems.push('a ragdolled Warden does not name the death clip');
        if (wardenClipState({ state: WARDEN_STATE.AIR, ads: true, movementBand: 'sprint' }) !== 'fall') problems.push('a Warden in the air does not name the fall clip');
        notes.push(seen.join(', '));

        // (b) The rifle rides the hand bone, and its muzzle rides the rifle.
        const out = new THREE.Vector3();
        const hand = new THREE.Vector3();
        const rifleLength = WARDEN_FIGURE.rifle.length - WARDEN_FIGURE.rifle.butt;
        const slack = Math.hypot(R.rifleOffset.x, R.rifleOffset.y, R.rifleOffset.z) + 0.02;
        if (handle.rifle.parent !== bone) problems.push(`real: the rig's rifle's parent is "${handle.rifle.parent && handle.rifle.parent.name}", not the ${R.handBone} bone`);
        problems.push(...armProblems(proc, 'real'));
        const reads = [];
        for (const euler of [new THREE.Euler(0, 0, 0), new THREE.Euler(0.7, 0.9, 1.1)]) {
          bone.quaternion.setFromEuler(euler);
          bone.updateWorldMatrix(true, false);
          hand.setFromMatrixPosition(bone.matrixWorld);
          if (!handle.muzzleWorld(out)) problems.push('real: muzzleWorld reports no muzzle');
          const reach = out.distanceTo(hand);
          if (Math.abs(reach - rifleLength) > slack) problems.push(`the muzzle is ${reach.toFixed(3)}m from the hand, the rifle reaches ${rifleLength.toFixed(3)}m ahead of it`);
          reads.push(out.clone());
        }
        const moved = reads[0].distanceTo(reads[1]);
        if (!(moved > 0.1)) problems.push(`posing the hand two ways moved the muzzle ${moved.toFixed(3)}m, want it to follow the bone`);
        notes.push(`the muzzle follows the hand ${moved.toFixed(2)}m between two poses, ${rifleLength.toFixed(2)}m from it`);

        // (c) The flash at the muzzle, in the sights; the same shot in classic from the eye.
        place();
        h.input.heldCodes.add('Mouse2');
        for (let i = 0; i < SETTLE; i++) frame(h);
        dust.endFrame();
        const real = fire(h, light);
        if (!real) problems.push('real: holding the trigger in the sights fired nothing in 30 steps');
        else {
          handle.muzzleWorld(out);
          const gap = real.lamp.distanceTo(out);
          const eye = new THREE.Vector3(
            real.origin.x + real.direction.x * F.forward, real.origin.y + real.direction.y * F.forward - F.drop, real.origin.z + real.direction.z * F.forward
          );
          if (!(real.lit > 0)) problems.push('real: on the frame of the shot the flash is dark');
          if (gap > R.flashTolerance) problems.push(`real: the flash is ${gap.toFixed(3)}m from the rifle's muzzle, want within ${R.flashTolerance}m`);
          if (!(eye.distanceTo(out) > R.flashTolerance)) problems.push(`real: the eye's placement is ${eye.distanceTo(out).toFixed(3)}m from the muzzle, so this shot cannot tell the two apart`);
          notes.push(`real flash ${gap.toFixed(3)}m from the muzzle (tolerance ${R.flashTolerance}), ${eye.distanceTo(out).toFixed(2)}m from the eye's place`);
        }
        h.input.clearAll();
        h.stepFrames(30);
        setLook('classic');
        place();
        h.input.heldCodes.add('Mouse2');
        for (let i = 0; i < SETTLE; i++) frame(h);
        dust.endFrame();
        const classic = fire(h, light);
        if (!classic) problems.push('classic: holding the trigger in the sights fired nothing in 30 steps');
        else {
          const want = new THREE.Vector3(
            classic.origin.x + classic.direction.x * F.forward, classic.origin.y + classic.direction.y * F.forward - F.drop, classic.origin.z + classic.direction.z * F.forward
          );
          if (classic.lamp.distanceTo(want) > 1e-4) problems.push(`classic: the flash is ${classic.lamp.distanceTo(want).toFixed(4)}m from where the eye places it`);
          notes.push('classic flash at the eye\'s placement');
        }
        h.input.clearAll();

        // The look back to classic reads the procedural Warden exactly; to real, the rig again.
        problems.push(...restoredProblems(warden, proc, 'classic'));
        if (figure.root.visible) problems.push('classic: the rig is still drawn');
        setLook('real');
        if (handle.rifle.parent !== bone) problems.push('real again: the rifle on the rig is not on the hand bone');
        if (warden.mesh.userData.materials !== figure.materials) problems.push('real again: userData.materials is not the figure\'s');

        // (d) The same scripted run with the rig and without it ends where the capsule ends.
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
        const time = figure.mixer.time;
        h.stepFrames(30);
        if (figure.mixer.time !== time) problems.push('the fixed step advanced the mixer');
        setLook('classic');
        handle.detach();
        attached = false;
        spent = true;
        problems.push(...restoredProblems(warden, proc, 'detached'));
        const without = script();
        if (withRig !== without) problems.push(`the capsule differs with the rig (${withRig}) and without it (${without})`);
        notes.push(`capsule after the run: ${withRig}`);
      } finally {
        setLook('classic');
        if (attached) handle.detach();
        else if (figure && !spent) figure.dispose();
        problems.push(...restoredProblems(warden, proc, 'after'));
        if (warden._rig) problems.push('the rig handle is still on the Warden');
        dust.endFrame();
        gradientMap.dispose();
        synthetic.geometry.dispose();
        synthetic.material.dispose();
        h.input.clearAll();
        h.initMatch({ mode: 'competitive', role: CONFIG.match.humanRole, ai: false, objective: false });
        setLook(was);
      }
      return { pass: problems.length === 0, detail: problems.length ? problems.join('; ') : notes.join('; ') };
    },
  });
}
