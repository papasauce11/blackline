/**
 * BLACKLINE - tests/realacts.js
 *
 * AUTO suite (R1d, D139, D142, P27): the real figures act. D142's "too stiff
 * and fake" was also the figures standing rigid through everything that is not
 * locomotion, and the Shade's body spinning with every mouse flick (the rig is
 * a child of the mesh, and the mesh's yaw is the camera's). The check sets
 * `real`, awaits both attaches, drives each figure the way a player does (keys
 * held, `h.stepFrames`) and ticks the rig after every fixed step - the call
 * `updateVisual` makes first - so it needs no row in `breathcensus.js`
 * (H145: at its wall). It reads that:
 *
 * (a) holding interact in a site's room (the Shade plants; the Warden defuses)
 *     plays the clip `clipMap.interact` names on the Shade;
 * (b) a hit on the Shade (`combat.applyDamage`, the one entry frags and bullets
 *     reach) plays `Hit_Chest` within `FAST` frames at a weight of at least
 *     `PLAYING`, and by the clip's own length plus `flinchFade` the flinch is
 *     over and the state's clip carries the whole weight (at least `BACK`);
 * (c) the same for the Warden, `Hit_Knockback`, on a hit and on a stun
 *     (`Warden.stun`, which every stun source calls);
 * (d) while combat's reload clock runs the Warden plays `Pistol_Reload`, and
 *     when it stops the idle clip is back;
 * (e) at rest a `FLICK`-radian turn of the Shade changes the rig's world
 *     heading by under `SNAP` on the flick's frame and leaves it within `ON` of
 *     the mesh's facing within `FOLLOW` seconds; a flick of `SMALL` radians,
 *     under `turn.restDead`, is held (the heading moves under `HELD`);
 * (f) the capsules (position and yaw, both actors) end where the same scripts
 *     leave them in classic, where no rig exists; the Warden's yaw is read before
 *     his first round (recoil is rng-driven; see the comment in the check);
 * (g) (R1e) while his defuse gains progress, standing at a planted charge, the
 *     Warden plays the clip `clipMap.defuse` names, and his capsule and frame
 *     count end where the same script leaves them in classic. The defuse is
 *     proximity (objective.js), not a held key, so nothing is held.
 *
 * The camera's turn is `shade.look(yaw, 0)`, the very call the mouse delta
 * makes in `cameraowner.js`; the mouse is read in a rendered frame, and a
 * rendered frame is `updateVisual`. The mesh's yaw is written here as
 * `updateVisual` writes it, after the tick.
 *
 * **The breaks to make:** `turn = wrap(turn - dy);` in shaderig.js with
 * `turn = wrap(turn);` reds (e) (the rig snaps with the camera);
 * `if (shot.age >= shot.length || currentState === 'death') endShot();` in
 * rigfigure.js with `if (currentState === 'death') endShot();` reds (b) and (c)
 * (the flinch never ends); `if (band === 'still' && warden.rigCues` in
 * wardenrig.js with `if (false && warden.rigCues` reds (g) (he never kneels).
 *
 * Registered from tests/index.js. Nothing here imports main.js (Section 3.1).
 */

import * as THREE from 'three';
import { CONFIG } from '../config.js';
import { look, setLook } from '../look.js';
import { CHARGE } from '../systems/objective.js';
import { spotOffTheRing } from './plantspots.js';
import { press } from './feel.js';

const S = CONFIG.look.realShade;
const W = CONFIG.look.realWarden;
const DT = 1 / 60;
/** Frames a pose is held before it is read: a crossfade is 12. */
const SETTLE = 40;
/** Frames after a hit by which the flinch must be playing (b, c). */
const FAST = 2;
/** The flinch's weight at `FAST` frames: its fade is 0.08s, so frame 2 is 0.42 and frame 1 is 0.21. */
const PLAYING = 0.3;
/** The state's clip's weight once the flinch is over (b, c, d). */
const BACK = 0.95;
/** Health a scripted hit takes. */
const HIT = 10;
/** Seconds a scripted stun lasts: longer than the flinch (0.83s + its fade) so the stunned state is the one it returns to. */
const STUN = 2;
/** (e): the camera's turn, radians (90 degrees). */
const FLICK = Math.PI / 2;
/** (e): a flick under the dead zone. */
const SMALL = 0.2;
/** (e): radians the rig's world heading may move on the flick's frame; the eased turn's first step is rate/60 = 0.2. */
const SNAP = 0.3;
/** (e): radians the rig may stand off the mesh's facing at the end, and the seconds it has. */
const ON = 0.1;
const FOLLOW = 0.5;
/** (e): radians a held flick may move the heading. */
const HELD = 0.02;
/**
 * Frames every run holds after a trigger, classic and real alike: the Warden's AI
 * keeps turning through a hold, so (f) compares capsules only after the same
 * number of steps. It must cover the longest flinch and its fade (0.83s + 0.08s = 55).
 */
const HOLD = 60;
/** (f): the most a capsule may differ, metres or radians. */
const SAME = 1e-9;

const TAU = Math.PI * 2;
const wrap = (a) => a - TAU * Math.round(a / TAU);
const rowClip = (row) => (typeof row === 'string' ? row : row.clip);
const clipOf = (R, state) => rowClip(R.clipMap[state] ?? R.clipMap.fallback);

/** One fixed step and the rig's tick the frame would make after it, the mesh's yaw written as `updateVisual` writes it. */
function frame(h, rig, who) {
  h.stepFrames(1);
  h.input.clearEdges();
  if (rig) { rig.tick(DT, who); who.mesh.rotation.y = who.yaw; }
}

/** The rig's world heading: where its model's +Z points, about the vertical. */
const heading = (() => {
  const v = new THREE.Vector3();
  return (rig, who) => {
    who.mesh.updateMatrixWorld(true);
    rig.figure.root.getWorldDirection(v);
    return Math.atan2(v.x, v.z);
  };
})();

/**
 * Hit or stun the actor with `trigger`, and read the flinch: playing within
 * `FAST` frames, and gone with the state's clip back by length + fade.
 */
function flinchPass(h, rig, who, R, { label, trigger, flinchClip, stateClip, problems }) {
  const figure = rig.figure;
  const length = figure.action(flinchClip).getClip().duration;
  trigger();
  for (let i = 0; i < FAST; i++) frame(h, rig, who);
  const weight = figure.action(flinchClip).getEffectiveWeight();
  if (figure.flinching() !== flinchClip || weight < PLAYING) problems.push(`(${label}) ${FAST} frames after the hit the figure flinches "${figure.flinching()}" at weight ${weight.toFixed(2)}, want ${flinchClip} at ${PLAYING} or more`);
  const frames = Math.ceil((length + R.flinchFade) / DT);
  if (frames > HOLD) problems.push(`(${label}) the flinch needs ${frames} frames, more than the ${HOLD} every run holds`);
  for (let i = FAST; i < frames; i++) frame(h, rig, who);
  const back = figure.action(figure.activeClip()).getEffectiveWeight();
  if (figure.flinching() || figure.activeClip() !== stateClip || back < BACK) problems.push(`(${label}) ${frames} frames (${length.toFixed(2)}s + ${R.flinchFade}s) after the hit the flinch is "${figure.flinching()}", the state plays "${figure.activeClip()}" at weight ${back.toFixed(2)}, want it over and ${stateClip} at ${BACK} or more`);
  for (let i = frames; i < HOLD; i++) frame(h, rig, who);
  return `${flinchClip} at ${weight.toFixed(2)} after ${FAST} frames, over in ${frames} (${length.toFixed(2)}s clip + ${R.flinchFade}s fade)`;
}

/** The Shade's script, the same in classic (`rig` null) and real: kneel, a hit, then two turns at rest. */
function shadeScript(h, rig, problems, notes) {
  h.initMatch({ mode: 'competitive', role: CONFIG.match.humanRole, ai: false, objective: true });
  h.menu.hide();
  h.input.clearAll();
  const shade = h.shade;
  const objective = h.objective;
  objective.resetRound(1);
  const site = h.map.sites.find((entry) => entry.room);
  if (!site) { problems.push('this map has no site with a room to plant in'); return null; }
  const spot = spotOffTheRing(h, site, CONFIG.round.siteRadius * 3);
  shade.reset(h.map.shadeSpawns[0]);
  shade.position.set(spot.x, spot.y + CONFIG.shade.standHeight / 2 + 0.05, spot.z);
  shade.velocity.set(0, 0, 0);
  for (let i = 0; i < SETTLE; i++) frame(h, rig, shade);

  // (a) The hold, in a room where it is legal.
  h.input.heldCodes.add('KeyE');
  for (let i = 0; i < SETTLE; i++) frame(h, rig, shade);
  if (rig) {
    if (!(objective.round.plantProgress > 0) || objective.round.charge !== CHARGE.CARRIED) problems.push(`(a) the plant is not in progress after ${SETTLE} frames of interact (progress ${objective.round.plantProgress}), so no clip was read`);
    const clip = rig.figure.activeClip();
    if (clip !== clipOf(S, 'interact')) problems.push(`(a) planting, the Shade plays "${clip}", the clip map names "${clipOf(S, 'interact')}"`);
    notes.push(`planting plays ${clip} after ${SETTLE} frames`);

    // (b) A hit while she kneels: back on the kneel after.
    notes.push(`Shade: ${flinchPass(h, rig, shade, S, { label: 'b', trigger: () => h.combat.applyDamage(shade, HIT, 'shade', 'gun'), flinchClip: clipOf(S, 'hit'), stateClip: clipOf(S, 'interact'), problems })}`);
  } else {
    h.combat.applyDamage(shade, HIT, 'shade', 'gun');
    for (let i = 0; i < HOLD; i++) frame(h, rig, shade);
  }
  h.input.clearAll();
  objective.resetRound(1);
  for (let i = 0; i < SETTLE; i++) frame(h, rig, shade);

  // (e) The camera turns while she stands.
  const turnBy = (radians) => {
    const before = rig ? heading(rig, shade) : 0;
    shade.look(radians, 0);
    frame(h, rig, shade);
    const flickFrame = rig ? Math.abs(wrap(heading(rig, shade) - before)) : 0;
    let on = null;
    for (let i = 1; i <= Math.ceil(FOLLOW / DT); i++) {
      frame(h, rig, shade);
      const off = rig ? Math.abs(wrap(heading(rig, shade) - (shade.mesh.rotation.y + S.turn.facing))) : 0;
      if (on === null && off < ON) on = i;
    }
    const off = rig ? Math.abs(wrap(heading(rig, shade) - (shade.mesh.rotation.y + S.turn.facing))) : 0;
    return { flickFrame, off, on, after: rig ? Math.abs(wrap(heading(rig, shade) - before)) : 0 };
  };
  const small = turnBy(SMALL);
  const big = turnBy(FLICK);
  if (rig) {
    if (small.after > HELD) problems.push(`(e) a ${SMALL}rad flick (under the ${S.turn.restDead}rad dead zone) moved the rig's heading ${small.after.toFixed(3)}rad, want it held under ${HELD}`);
    if (big.flickFrame >= SNAP) problems.push(`(e) a ${FLICK.toFixed(2)}rad flick moved the rig's heading ${big.flickFrame.toFixed(3)}rad on its frame, want under ${SNAP} (it snaps with the camera)`);
    if (big.off >= ON) problems.push(`(e) ${FOLLOW}s after the flick the rig is ${big.off.toFixed(3)}rad off the mesh's facing, want under ${ON}`);
    notes.push(`flick ${FLICK.toFixed(2)}rad: heading moved ${big.flickFrame.toFixed(3)}rad on its frame (${SNAP}), within ${ON}rad of the mesh at frame ${big.on} and ${big.off.toFixed(3)}rad at ${FOLLOW}s; ${SMALL}rad flick held, heading moved ${small.after.toFixed(3)}rad (${HELD})`);
  }
  return { x: shade.position.x, y: shade.position.y, z: shade.position.z, yaw: shade.yaw };
}

/** The Warden's script, the same in classic and real: a hit, a stun, a shot and its reload. */
function wardenScript(h, rig, problems, notes) {
  h.initMatch({ mode: 'freeroam', role: 'warden', ai: false, objective: false });
  h.menu.hide();
  h.input.clearAll();
  const warden = h.warden;
  for (let i = 0; i < SETTLE; i++) frame(h, rig, warden);
  const idle = clipOf(W, 'idle');
  const seen = [];
  const hit = () => h.combat.applyDamage(warden, HIT, 'warden', 'gun');
  const stun = () => warden.stun(STUN);
  const flinch = (label, trigger, stateClip) => {
    if (rig) { seen.push(flinchPass(h, rig, warden, W, { label, trigger, flinchClip: clipOf(W, 'hit'), stateClip, problems })); return; }
    trigger();
    for (let i = 0; i < HOLD; i++) frame(h, rig, warden);
  };
  // (c) A hit, then a stun.
  flinch('c, hit', hit, idle);
  flinch('c, stun', stun, clipOf(W, 'stunned'));
  for (let i = 0; i < Math.ceil(STUN / DT); i++) frame(h, rig, warden);

  // The capsule before the first round: nothing but the hit and the stun has touched it.
  const pre = { x: warden.position.x, y: warden.position.y, z: warden.position.z, yaw: warden.yaw };

  // (d) One round, then the reload's clock.
  const before = h.combat.shots;
  h.input.heldCodes.add('Mouse0');
  for (let i = 0; i < 30 && h.combat.shots === before; i++) frame(h, rig, warden);
  h.input.heldCodes.delete('Mouse0');
  press(h, 'KeyR');
  frame(h, rig, warden);
  const reloading = h.combat.weapon.reloading;
  for (let i = 0; i < SETTLE / 2; i++) frame(h, rig, warden);
  if (rig) {
    if (h.combat.shots === before || !reloading) problems.push(`(d) the reload never began (${h.combat.shots - before} shots, reloading ${reloading}), so no clip was read`);
    const clip = rig.figure.activeClip();
    if (clip !== clipOf(W, 'reload')) problems.push(`(d) while the reload clock runs the Warden plays "${clip}", the clip map names "${clipOf(W, 'reload')}"`);
    seen.push(`reload plays ${clip}`);
  }
  for (let i = 0; i < 200 && h.combat.weapon.reloading; i++) frame(h, rig, warden);
  for (let i = 0; i < SETTLE; i++) frame(h, rig, warden);
  if (rig) {
    const clip = rig.figure.activeClip();
    const weight = rig.figure.action(clip).getEffectiveWeight();
    if (clip !== idle || weight < BACK) problems.push(`(d) after the reload the Warden plays "${clip}" at weight ${weight.toFixed(2)}, want ${idle} at ${BACK} or more`);
    notes.push(`Warden: ${seen.join('; ')}, then ${clip}`);
  }
  return { x: warden.position.x, y: warden.position.y, z: warden.position.z, yaw: warden.yaw, pre };
}

/**
 * (g) The Warden's defuse, the same in classic and real: a charge planted at his
 * feet (the round state set as defuseline.js sets it, the plant itself being the
 * Shade's and read in (a)), and `SETTLE` frames of him standing there.
 */
function defuseScript(h, rig, problems, notes) {
  h.initMatch({ mode: 'competitive', role: 'warden', ai: false, objective: true });
  h.menu.hide();
  h.input.clearAll();
  const warden = h.warden;
  const objective = h.objective;
  objective.resetRound(1);
  let frames = 0;
  const step = () => { frame(h, rig, warden); frames++; };
  for (let i = 0; i < SETTLE; i++) step();
  const round = objective.round;
  round.charge = CHARGE.PLANTED;
  round.chargeAt = { x: warden.position.x, y: warden.feetY, z: warden.position.z };
  const site = objective.siteNear({ x: round.chargeAt.x, y: round.chargeAt.y + CONFIG.shade.standHeight / 2, z: round.chargeAt.z });
  if (site) round.site = site.id;
  round.detonationTimer = CONFIG.round.detonationTime;
  const from = round.defuseProgress;
  for (let i = 0; i < SETTLE; i++) step();
  if (rig) {
    const clip = rig.figure.activeClip();
    const weight = rig.figure.action(clip).getEffectiveWeight();
    if (!(round.defuseProgress > from) || round.charge !== CHARGE.PLANTED) problems.push(`(g) the defuse is not in progress after ${SETTLE} frames (progress ${round.defuseProgress}, charge ${round.charge}), so no clip was read`);
    if (clip !== clipOf(W, 'defuse') || weight < BACK) problems.push(`(g) defusing, the Warden plays "${clip}" at weight ${weight.toFixed(2)}, the clip map names "${clipOf(W, 'defuse')}" (want ${BACK} or more)`);
    notes.push(`defusing plays ${clip} at progress ${round.defuseProgress.toFixed(2)}s`);
  }
  return { x: warden.position.x, y: warden.position.y, z: warden.position.z, yaw: warden.yaw, frames };
}

export function register(debugTools) {
  debugTools.registerAutoTest({
    id: 'the-real-figures-kneel-flinch-reload-and-turn-at-rest',
    spec: 'R1d / D142',
    name: 'The real Shade kneels at the plant, flinches on a hit and turns after the camera at rest rather than with it, and the real Warden flinches on a hit and a stun and plays his reload, all over the clip a state names and with the capsules where classic leaves them',
    run: async (h) => {
      const problems = [];
      const notes = [];
      const was = look();
      try {
        setLook('classic');
        const classic = { shade: shadeScript(h, null, problems, notes), warden: wardenScript(h, null, problems, notes), defuse: defuseScript(h, null, problems, notes) };
        setLook('real');
        for (const actor of ['shade', 'warden']) if (h[actor]._rigPending) await h[actor]._rigPending;
        if (!h.shade._rig || !h.warden._rig) return { pass: false, detail: `a figure has no rig after the switch to real (Shade ${Boolean(h.shade._rig)}, Warden ${Boolean(h.warden._rig)})` };
        const real = { shade: shadeScript(h, h.shade._rig, problems, notes), warden: wardenScript(h, h.warden._rig, problems, notes), defuse: defuseScript(h, h.warden._rig, problems, notes) };
        // (g) The defuse leaves the capsule and the frame count where classic does.
        for (const key of ['x', 'y', 'z', 'yaw', 'frames']) if (Math.abs(classic.defuse[key] - real.defuse[key]) > SAME) problems.push(`(g) the defusing Warden's ${key} is ${real.defuse[key]} in real and ${classic.defuse[key]} in classic`);
        // (f) The capsules do not know the rig is there.
        // The human Warden's yaw after a round is the shot's recoil (`combat.js` writes it through
        // `warden.look`, scaled by an `rng` draw), which two runs of one seed did not reproduce to
        // 1e-9 (R1d, measured: about 1e-4 rad) with no R1d code on that path. So the Warden's yaw is
        // held to SAME up to the first round, where the hit, the stun and the flinches have all
        // happened, and its position to the end; the yaw at the end is printed, not judged.
        for (const actor of ['shade', 'warden']) {
          if (!classic[actor] || !real[actor]) continue;
          const reads = actor === 'warden'
            ? [['pre x', classic.warden.pre.x, real.warden.pre.x], ['pre y', classic.warden.pre.y, real.warden.pre.y], ['pre z', classic.warden.pre.z, real.warden.pre.z], ['pre yaw', classic.warden.pre.yaw, real.warden.pre.yaw]]
            : [];
          for (const key of ['x', 'y', 'z']) reads.push([key, classic[actor][key], real[actor][key]]);
          if (actor === 'shade') reads.push(['yaw', classic.shade.yaw, real.shade.yaw]);
          for (const [key, base, now] of reads) if (Math.abs(base - now) > SAME) problems.push(`(f) the ${actor}'s ${key} is ${now} in real and ${base} in classic`);
        }
        notes.push(`Warden's yaw after the round differs from classic by ${Math.abs(classic.warden.yaw - real.warden.yaw).toExponential(1)}rad (recoil; not judged)`);
      } finally {
        setLook('classic');
        h.input.clearAll();
        h.initMatch({ mode: 'competitive', role: CONFIG.match.humanRole, ai: false, objective: false });
        // (g) planted a charge at the Warden's feet; initMatch keeps the objective's round, so every later
        // check's Warden would read as defusing. A fresh round has no charge, no progress, no retain clock.
        if (h.objective) h.objective.resetRound(1);
        setLook(was);
      }
      return { pass: problems.length === 0, detail: problems.length ? problems.join('; ') : `${notes.join('; ')}; both capsules (x, y, z, yaw) within ${SAME} of classic's` };
    },
  });
}
