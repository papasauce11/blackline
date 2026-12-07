/**
 * BLACKLINE - tests/rigfigure.js
 *
 * AUTO suite (R1a, D139, P27): the rigged-figure driver, proved on a
 * synthetic skinned figure built in code (syntheticrig.js) - no model file
 * exists until the CC0 figures are approved, and R1b drops the real one into
 * what this holds. The driver is `rigfigure.js` and its Shade side
 * `shaderig.js`; this reads, through the keys a player holds and the frame's
 * own `updateVisual`, that:
 *
 * (a) the figure stands at the capsule's standing height with its feet at the
 *     root, wears one toon material and one hull per skinned mesh, and the
 *     look swaps it for the procedural Shade and back, handles and all;
 * (b) the clip playing is the clip the Shade's state names - idle, walk,
 *     sprint, crouch, crouch-walk, a vault and a mantle - read off the figure
 *     AND off `hand_r`'s pose, which each synthetic clip holds at its own angle;
 * (c) a state change crossfades: a frame after it both actions have weight,
 *     after `fadeSeconds` only the new one has;
 * (d) Section 4.2 holds on the rigged body: the meter at 0 and at its
 *     maximum drives the figure's body colour, outline colour and rim
 *     strength, and not the procedural Shade's, which is what the swap is for;
 * (e) the figure moves no simulation number: the same scripted run leaves the
 *     capsule where a run without the figure leaves it, and the fixed step
 *     alone never advances the mixer.
 *
 * `real` is set and the look it found handed back in a `finally`, the rig detached and
 * disposed, the procedural children and handles read back (F2: a check may
 * leave anything behind except presentation).
 *
 * **The breaks to make:** `mesh.userData.materials = real ? figure.materials
 * : procedural.materials` in shaderig.js with `: figure.materials` reds the
 * restore clause; a `figure.update(0)` in `tick` (the fade never blends)
 * reds (b) and (c).
 *
 * Registered from tests/index.js. Nothing here imports main.js (Section 3.1).
 */

import * as THREE from 'three';
import { CONFIG } from '../config.js';
import { SHADE_STATE } from '../entities/agent.js';
import { createRigFigure } from '../entities/rigfigure.js';
import { attachShadeRig } from '../entities/shaderig.js';
import { look, setLook } from '../look.js';
import { createToonGradient } from '../view.js';
import { findVaultRun, press } from './feel.js';
import { buildSyntheticFigure, clipAngle, angleOf } from './syntheticrig.js';

const R = CONFIG.look.realShade;
const F = CONFIG.detection.feedback;
const DT = 1 / 60;
/** Frames a state is held before its clip is read: the fade is 12, and the gait band needs a few steps. */
const SETTLE = 40;

const clipOf = (state) => { const row = R.clipMap[state] ?? R.clipMap.fallback; return typeof row === 'string' ? row : row.clip; };

/** One fixed step and the visual update a rendered frame gives it. */
function frame(h) {
  h.stepFrames(1);
  h.input.clearEdges();
  h.shade.updateVisual(DT);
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

export function register(debugTools) {
  debugTools.registerAutoTest({
    id: 'a-rigged-figure-plays-the-clip-its-state-names-and-keeps-the-silhouette-rule',
    spec: 'R1a / D139 / Section 4.2',
    name: 'A rigged figure on the Shade plays the clip its state names, crossfades, keeps the rim and edge on the meter, and moves no simulation number',
    run: (h) => {
      h.initMatch({ mode: 'competitive', role: CONFIG.match.humanRole, ai: false, objective: false });
      h.menu.hide();
      h.input.clearAll();
      const problems = [];
      const notes = [];
      const was = look();
      // The procedural figure is what `proc` snapshots, so take it in classic whatever page this is.
      setLook('classic');
      const shade = h.shade;
      const d = h.detection;
      const gradientMap = createToonGradient(CONFIG.render.toonSteps);
      const proc = { materials: shade.mesh.userData.materials, rim: shade.mesh.userData.rim, children: [...shade.mesh.children] };
      const meterBefore = d.smoothed;
      const names = [...new Set(Object.values(R.clipMap).map((row) => (typeof row === 'string' ? row : row.clip)))];
      const synthetic = buildSyntheticFigure(names);
      let figure = null;
      let handle = null;
      let attached = false;
      let spent = false;
      const readHand = () => angleOf(figure.bone('hand_r').quaternion);
      /** Hold `codes` from the start of a run for SETTLE frames, then read the clip and the hand. */
      const drive = (run, codes, expected) => {
        shade.reset({ position: { x: run.start.x, y: CONFIG.map.groundY, z: run.start.z }, yaw: run.yaw });
        h.stepFrames(3);
        h.input.clearAll();
        for (const code of codes) press(h, code);
        for (let i = 0; i < SETTLE; i++) frame(h);
        h.input.clearAll();
        const clip = figure.activeClip();
        const want = clipOf(expected);
        const angle = readHand();
        const wantAngle = clipAngle(names.indexOf(want));
        if (clip !== want) problems.push(`${expected}: the figure plays "${clip}", the clip map names "${want}"`);
        if (Math.abs(angle - wantAngle) > 0.03) problems.push(`${expected}: hand_r is at ${angle.toFixed(2)} rad, "${want}" holds it at ${wantAngle.toFixed(2)}`);
        if (angle < 0.05) problems.push(`${expected}: the bone pose did not move`);
        return `${expected}=${clip}`;
      };

      try {
        const run = findVaultRun(h, 6, 'vault');
        if (!run) return { pass: false, detail: 'no vault-band ground ledge with a 6m straight run on this map' };

        // (a) The figure, the swap, the look.
        figure = createRigFigure({
          scene: synthetic.scene, animations: synthetic.animations, height: R.height,
          clipMap: R.clipMap, fadeSeconds: R.fadeSeconds, gradientMap,
        });
        const bounds = new THREE.Box3().setFromObject(figure.root, true);
        if (Math.abs(bounds.max.y - bounds.min.y - R.height) > 0.03) problems.push(`the figure stands ${(bounds.max.y - bounds.min.y).toFixed(3)}m, the config says ${R.height}m`);
        if (Math.abs(bounds.min.y) > 0.02) problems.push(`the feet are ${bounds.min.y.toFixed(3)}m from the root's origin`);
        if (R.height !== CONFIG.shade.standHeight) problems.push(`realShade.height ${R.height} is not the capsule's standing height ${CONFIG.shade.standHeight}`);
        let bodies = 0;
        let hulls = 0;
        figure.root.traverse((o) => {
          if (o.isSkinnedMesh && o.userData.isOutline) { hulls++; if (o.material !== figure.materials.outline || o.material.side !== THREE.BackSide) problems.push('a hull is not on the one BackSide outline material'); }
          else if (o.isSkinnedMesh) { bodies++; if (o.material !== figure.materials.body) problems.push('a skinned body is not on the one body material'); }
        });
        if (bodies < 1 || hulls !== bodies) problems.push(`${bodies} skinned bodies and ${hulls} hulls`);
        let threw = false;
        const lacking = buildSyntheticFigure(names.slice(1));
        try {
          createRigFigure({ scene: lacking.scene, animations: lacking.animations, height: R.height, clipMap: R.clipMap, gradientMap });
        } catch (error) { threw = /does not hold/.test(String(error)); }
        lacking.geometry.dispose();
        lacking.material.dispose();
        if (!threw) problems.push('a clip map naming a clip the model lacks did not throw at creation');

        handle = attachShadeRig(shade, figure);
        attached = true;
        setLook('real');
        if (shade.mesh.userData.materials !== figure.materials) problems.push('real: userData.materials is not the figure\'s');
        if (shade.mesh.userData.rim !== figure.rim) problems.push('real: userData.rim is not the figure\'s');
        if (!figure.root.visible || proc.children.some((c) => c.visible)) problems.push('real: the procedural children are not all hidden and the rig shown');

        // (b) The clip each state names, read off the figure and off the bone.
        const seen = [];
        seen.push(drive(run, [], 'idle'));
        seen.push(drive(run, ['KeyW'], 'walk'));
        seen.push(drive(run, ['KeyW', 'ShiftLeft'], 'sprint'));
        seen.push(drive(run, ['ControlLeft'], 'crouch'));
        seen.push(drive(run, ['KeyW', 'ControlLeft'], 'crouchWalk'));

        // The timed moves: a sprint at a face, Space as the probe reaches it.
        for (const kind of ['vault', 'mantle']) {
          const face = findVaultRun(h, 6, kind);
          if (!face) { problems.push(`no ${kind}-band ground ledge with a 6m run`); continue; }
          shade.reset({ position: { x: face.start.x, y: CONFIG.map.groundY, z: face.start.z }, yaw: face.yaw });
          h.stepFrames(3);
          for (let i = 0; i < SETTLE; i++) shade.updateVisual(DT);
          h.input.clearAll();
          h.input.heldCodes.add('KeyW');
          h.input.heldCodes.add('ShiftLeft');
          const faceX = face.nx > 0 ? face.box.max.x : face.nx < 0 ? face.box.min.x : shade.position.x;
          const faceZ = face.nz > 0 ? face.box.max.z : face.nz < 0 ? face.box.min.z : shade.position.z;
          const keyOf = { [SHADE_STATE.VAULT]: 'vault', [SHADE_STATE.MANTLE]: 'mantle' };
          let pressed = false;
          let inMove = 0;
          let moves = 0;
          for (let i = 0; i < 300 && moves < 30; i++) {
            const ahead = (shade.position.x - faceX) * face.nx + (shade.position.z - faceZ) * face.nz;
            if (!pressed && shade.state === SHADE_STATE.GROUND && ahead < CONFIG.shade.vaultReach + CONFIG.shade.radius - 0.1) { press(h, 'Space'); pressed = true; }
            frame(h);
            const key = keyOf[shade.state];
            if (key) {
              moves++;
              const want = clipOf(key);
              if (figure.activeClip() !== want) problems.push(`${kind}: in ${shade.state} the figure plays "${figure.activeClip()}", the clip map names "${want}"`);
              if (figure.activeClip() === want && ++inMove >= 14 && Math.abs(readHand() - clipAngle(names.indexOf(want))) > 0.03) problems.push(`${kind}: hand_r is not at "${want}"'s angle after the fade`);
            }
          }
          h.input.clearAll();
          if (moves === 0) problems.push(`${kind}: the sprint never began a ${kind}`);
          seen.push(`${kind}=${moves} frames`);
        }
        notes.push(seen.join(', '));

        // (c) A crossfade blends: the frame after a change both have weight, after the fade only the new.
        shade.reset({ position: { x: run.start.x, y: CONFIG.map.groundY, z: run.start.z }, yaw: run.yaw });
        h.stepFrames(3);
        h.input.clearAll();
        for (let i = 0; i < SETTLE; i++) frame(h);
        const before = figure.activeClip();
        press(h, 'KeyW');
        let blended = null;
        for (let i = 0; i < 30 && !blended; i++) {
          frame(h);
          if (figure.activeClip() !== before) {
            blended = { from: figure.action(before).getEffectiveWeight(), to: figure.action(figure.activeClip()).getEffectiveWeight(), clip: figure.activeClip() };
          }
        }
        if (!blended) problems.push('crossfade: holding W never changed the clip');
        else {
          if (!(blended.from > 0 && blended.to > 0 && blended.to < 1)) problems.push(`crossfade: a frame after the change the old clip has weight ${blended.from.toFixed(2)} and the new ${blended.to.toFixed(2)}; both should be in (0,1)`);
          for (let i = 0; i < Math.ceil(R.fadeSeconds / DT) + 2; i++) frame(h);
          const old = figure.action(before).getEffectiveWeight();
          const now = figure.action(blended.clip).getEffectiveWeight();
          if (old > 1e-6 || Math.abs(now - 1) > 1e-6) problems.push(`crossfade: after ${R.fadeSeconds}s the old clip has weight ${old.toFixed(3)} and the new ${now.toFixed(3)}`);
          notes.push(`crossfade ${blended.from.toFixed(2)}/${blended.to.toFixed(2)} a frame in`);
        }
        h.input.clearAll();

        // (d) Section 4.2 on the rig: the meter drives the figure's handles and not the procedural ones.
        const procBefore = proc.materials.body.color.r;
        const read = (meter) => {
          d.smoothed = meter;
          d._applyFeedback(shade);
          const hsl = figure.materials.outline.color.getHSL({ h: 0, s: 0, l: 0 });
          return { body: figure.materials.body.color.r, rim: figure.rim.uBlRimStrength.value, edge: hsl.l };
        };
        const dark = read(0);
        const lit = read(CONFIG.detection.meterMax);
        if (Math.abs(dark.body - F.silhouetteDarkness) > 0.01) problems.push(`meter 0: body scalar ${dark.body.toFixed(3)}, silhouetteDarkness ${F.silhouetteDarkness}`);
        if (Math.abs(lit.body - 1) > 0.01) problems.push(`meter max: body scalar ${lit.body.toFixed(3)}, want 1`);
        if (Math.abs(dark.rim - F.rimStrengthMin) > 1e-4 || Math.abs(lit.rim - F.rimStrengthMax) > 1e-4) problems.push(`rim strength ${dark.rim.toFixed(3)} -> ${lit.rim.toFixed(3)}, want ${F.rimStrengthMin} -> ${F.rimStrengthMax}`);
        if (!(lit.edge > dark.edge * 1.5)) problems.push(`outline luma ${dark.edge.toFixed(3)} -> ${lit.edge.toFixed(3)}: it does not rise with the meter`);
        if (proc.materials.body.color.r !== procBefore) problems.push('the meter wrote the procedural body while the rig was drawn');
        notes.push(`meter 0/max: body ${dark.body.toFixed(2)}/${lit.body.toFixed(2)}, rim ${dark.rim.toFixed(2)}/${lit.rim.toFixed(2)}, edge ${dark.edge.toFixed(2)}/${lit.edge.toFixed(2)}`);

        // The look back to classic reads the procedural figure exactly; to real, the rig again.
        setLook('classic');
        problems.push(...restoredProblems(shade, proc, 'classic'));
        if (figure.root.visible) problems.push('classic: the rig is still drawn');
        setLook('real');
        if (shade.mesh.userData.materials !== figure.materials) problems.push('real again: userData.materials is not the figure\'s');

        // (e) The same scripted run with the rig and without it ends where the capsule ends.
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
        handle.detach();
        attached = false;
        spent = true;
        problems.push(...restoredProblems(shade, proc, 'detached'));
        const without = script();
        if (withRig !== without) problems.push(`the capsule differs with the rig (${withRig}) and without it (${without})`);
        notes.push(`capsule after the run: ${withRig}`);
      } finally {
        setLook('classic');
        if (attached) handle.detach();
        else if (figure && !spent) figure.dispose();
        problems.push(...restoredProblems(shade, proc, 'after'));
        if (shade._rig) problems.push('the rig handle is still on the Shade');
        d.smoothed = meterBefore;
        d._applyFeedback(shade);
        gradientMap.dispose();
        synthetic.geometry.dispose();
        synthetic.material.dispose();
        h.input.clearAll();
        setLook(was);
      }
      return { pass: problems.length === 0, detail: problems.length ? problems.join('; ') : notes.join('; ') };
    },
  });
}
