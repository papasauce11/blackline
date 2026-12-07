/**
 * BLACKLINE - tests/positionreads.js
 *
 * The census H43 took, and the instruments it took it with: every module under
 * `src/tests/` that reads a world position off a drawn body, how many frames
 * of the position chase separate that read from the state change before it,
 * why the lag does or does not reach what the module asserts - and the eight
 * small readers and drivers `positioncensus.js`'s clauses are written in.
 *
 * A sibling rather than a block inside the check, for the reason H42 moved the
 * sampling statistics out of `soak.js`: the check with its table and its
 * instruments came to **672 lines of a 600 allowance**, and the part of it that
 * is about its own subject came out whole. `tests/breathdrawn.js` owns H39's
 * table beside H33's check for the same reason, and
 * `tests/viewpointsamples.js` owns H36's wording and its statistics together,
 * which is the shape this one copies.
 *
 * `positioncensus.js` is what reads it, and holds every entry below against
 * the live tree - both ways, so a module that starts reading a world position
 * is red until it is classified. **Since H69 the argument is here too**: a
 * paragraph about a mechanism sits beside that mechanism's pattern, and a
 * paragraph about one module sits in that module's `note`, which is where a
 * reader of the entry will look. What stayed in the check is the sentence
 * saying what it holds and what it does not. `grabslide.js` takes `chaseGap` and nothing
 * else. The argument for each entry is in that module's header and in
 * PROGRESS.md's H43.
 */

import * as THREE from 'three';
import { positionSmoothing } from '../entities/pose.js';
import { codeOf, readerProblems, uncommented } from './sourcetext.js';

/**
 * The criterion for being in the census: a module that reads a world position
 * off a drawn body - a `getWorldPosition` off a part or the camera, a
 * `mesh.position`, a `cameraRig.position`. A grep for the three is the whole
 * of it, which is what makes the list checkable rather than a matter of
 * opinion (breathcensus.js's rule) - H43 took the census this names the
 * criterion of, and measured every entry in it.
 */
export const READS_A_WORLD_POSITION = /getWorldPosition|mesh\.position|cameraRig\.position/;

/**
 * And the criterion for advancing the chase, which is the other half of every
 * entry below: `updateVisual` directly, or `renderFrame`, which is `main.js`'s
 * own frame and calls it for both bodies.
 *
 * **The suite cannot advance the chase by accident, and that is most of the
 * census** - H43's argument, beside the pattern it is about since H69.
 * `updateVisual` is called from exactly two places outside `src/tests/` -
 * `main.js`'s render frame, and `reset()` with a `wallDt` of 0, which the law
 * answers 1 to and so snaps. The harness's `stepFrames()` runs `fixedStep` and
 * nothing else. So a check that drives a state change with `stepFrames` and
 * then reads a world position off a mesh is not reading a body 9mm out; it is
 * reading a body that **has not moved at all**, and the gap is the whole
 * displacement. Six of the twelve entries are out of reach for that reason
 * rather than for being late, and a seventh - `animation.js` - is past the
 * band because `reset()` left it no gap to close.
 */
export const ADVANCES_THE_CHASE = /updateVisual|renderFrame/;

/**
 * The expression a body may not carry its own copy of: the chase law itself.
 *
 * **The slowest ease in the project, found while measuring a different one**
 * (H40) - beside the law it is about since H69. `updateVisual` lerps
 * `_smoothPosition` toward the capsule at `positionSmoothing(wallDt)` - 0.1423
 * of the gap in a frame at 60Hz, so **45 frames** to 99.9% against the pose
 * blend's twelve - and a state change that lifts the capsule a metre leaves
 * the drawn body **9mm** out at frame thirty. Two jobs in a row measured the
 * pose and concluded about this one, which is why H43 asked H33's question in
 * a second currency: *which checks read a world position off a drawn body
 * before that body has got there?*
 *
 * **Both bodies chase and only one of them read the law.** `enforcer.js`
 * carried its own `1 - Math.pow(0.0001, wallDt)` and `agentvisual.js` a third
 * of the same expression for the camera's pull-out, which is the shape
 * `pose.js`'s own header warns about for `headBobLift`. The law lives in
 * `pose.js` now, both bodies import it, and `positioncensus.js`'s clause 3
 * holds that neither carries a copy.
 */
export const THE_LAW = /Math\.pow\(0\.0001/;

/**
 * Every module under `src/tests/` that reads a world position off a drawn
 * body, with what the lag does to its thinnest clause. `reach` is one of:
 *
 *   held      the module deals with the chase explicitly - it waits for it, or
 *             it snaps it - and `how` says which
 *   measured  reached, measured, and the numbers are in PROGRESS.md's H43
 *   none      structurally out of reach, by one of the six proofs below
 *
 * `frames` is the frames-since-state-change column the queue asked for, in
 * frames of `updateVisual`; `-` where no state change the chase could be
 * chasing happens inside the check at all. `reads` names the expression the
 * entry is about, so a clause that moves makes the census red in the same diff
 * rather than ageing in a comment (timedrenders.js's rule); `control` names the
 * clause that keeps a cancellation from being vacuous where the entry rests on
 * one; and `snapper` names the expression a `snaps` entry closes its own gap
 * with, because proving that a reset leaves no gap does not say that this
 * module took one.
 *
 * **Every pattern above is code, and `says` is the one that is not** (H62).
 * `reads`, `control` and `snapper` are expressions, asked of a source with its
 * comments **and its strings** out, because an identifier inside a string is
 * not a call; `says` is a control identified by the *wording* of the problem
 * the module reports, asked of a source with only the comments out, because
 * the string is the whole evidence. Two entries carry one - `grabslide.js`'s
 * lift floor and `camerasettings.js`'s capsule-track control - and H53
 * measured both out of existence under the strong reader, so the field name is
 * load-bearing rather than decorative. A control that is code stays `control`;
 * `feedback.js`'s is one.
 */
export const CENSUS = [
  {
    module: 'hang.js',
    reach: 'held',
    how: 'waits',
    frames: '150',
    reads: /SETTLE_FRAMES/,
    note: 'the one module that waits on purpose. Both glove clauses read `|gloveY - lip|` 150 frames after the grab - 3.3 of the chase\'s own settle, argued from `positionSmoothing()` rather than from a copy of 45 - and `the-hang-pose-has-arrived-before-the-glove-is-read` holds the count against the law. It is also where the chase was found: the shipped clause read at thirty frames, 9mm under where the body was going, and that was H38\'s missing centimetre (H40)',
  },
  {
    module: 'look.js',
    reach: 'measured',
    frames: '0-30, and all twelve states read with the gap open',
    reads: /chooseEye\(world, actor\.mesh\.position, actor\.yaw\)/,
    note: 'anchors the eye and the focus on `actor.mesh.position` at the frame the strike arrived, deliberately and in its own header - *"nothing is stepped between the strike and the frame, so a vault is photographed part way over"* - which is an argument the census holds against `look.js`\'s source rather than restating. Measured (H43): all twelve states read with the gap open, worst `landing` at 0.794m, the moving states deeper than the climbs and only `hang` (0.014m) and `crouch` (0.004m) settled. **H48 closed four of them**: no easing while a timed move owns the body, so `vault`, `mantle`, `grab` and `pullup` read 0.000m and `hang` 0.001m, and six of twelve still carry a gap - the moving states, `landing` 0.794m still the worst, which is why the ceiling did not move. Both the eye and the focus come from the same read, so the lag moves camera and subject together and the pixel floors are about a body the right size in the right part of the frame; what it can still reach is which of six eyes is in open air and what occludes the body from it. The table is in PROGRESS.md. **H46 measured that residual and it is not zero**: the lag changes the chosen eye on three state-map pairs, every one a climb - the plant\'s `vault` (0.43m, front-left where the capsule says front-right) and the yard\'s `mantle` (0.40m, right against front-right) and `pullup` (0.49m, left against front-left). Nine of twelve states agree on both maps. It is a census (`the-position-chase-moves-one-pose-photograph-eye-and-this-is-which`) and not a fix: choosing off the drawn body is correct for a photograph of the drawn body, so what the flip costs is the angle and H52 is the fix if one is wanted',
  },
  {
    module: 'poseeye.js',
    reach: 'held',
    how: 'reads both',
    frames: '0, the frame the strike arrived',
    reads: /shade\.mesh\.position\.x, y: shade\.mesh\.position\.y/,
    note: 'the one module whose subject **is** the gap: it reads the drawn feet and the capsule\'s feet off the same frame and runs `look.js`\'s `chooseEye` against each, so the lag is not something it has to deal with - it is the quantity. `held` by `reads both` rather than by waiting or snapping. Its own instrument is held two ways: the gaps agree with H43\'s table to the millimetre on both maps, and a clause requires five of the twelve states to carry a gap over 0.05m (ten until H48 took the four timed moves out of the chase, six remain), so a tree where the chase has been snapped cannot pass it. The one arithmetic trap is in TRAPS.md and cost this job an hour - `position` is a capsule centre and `mesh.position` is feet, so `feetY` is the comparison and subtracting the raw vectors adds half a height to every gap',
  },
  {
    module: 'grabslide.js',
    reach: 'measured',
    frames: '1 to 15 from the grab',
    reads: /shade\.mesh\.position\.y/,
    says: /the grab lifted the capsule/,
    note: 'the one module whose clause is **about** the gap rather than exposed to it (H44). It drives whole frames at a hangable ledge and pins the drop at frames 1, 6, 10 and 15 - 0.80m to 0.04m - because `PLAYTEST.md` and D72 quote those numbers to a human and a shortened smoothing should send them back to be measured rather than quietly make them wrong. Its control is the one every entry here needs: the capsule must really have risen half a metre, or the profile is a table about a body standing still',
  },
  {
    module: 'animation.js',
    reach: 'held',
    how: 'snaps',
    frames: '60 and 70, after a snap',
    reads: /end\.getWorldPosition\(/,
    snapper: /warden\.reset\(\{ position: rest, yaw: lane\.yaw \}\)/,
    note: 'reads the Warden\'s rifle-hand world height at the carry and through the sights, and asserts the difference of the two. Both readings are sixty-odd frames after a `reset()`, which copies `position` into `_smoothPosition` and then draws with a `wallDt` of 0 - the law answers 1 to that, so there is no gap left to close - and the sights are a pose change that does not move the capsule at all',
  },
  {
    module: 'breathcensus.js',
    reach: 'held',
    how: 'snaps',
    frames: '1, after a snap',
    reads: /h\.camera\.getWorldPosition\(/,
    snapper: /shade\._smoothPosition\.copy\(shade\.position\)/,
    note: 'lifts the body a metre to prove the camera follows it at all, and copies `position` into `_smoothPosition` on both sides of the lift before drawing - so the camera it reads is at the body\'s new height and not 86cm under it. The one module that already handled this chase, written for a different one',
  },
  {
    module: 'camerasettings.js',
    reach: 'none',
    proof: 'paired',
    frames: 'every frame of a sprint',
    reads: /b\.camY - a\.camY/,
    says: /it is not presentation only/,
    note: 'reads the camera\'s world height every frame of a 150-frame sprint, where the chase lags a moving capsule the whole way - and takes the bob as the difference between two frame-matched runs of that sprint with the setting off and on. The lag is identical in both, so it cancels frame for frame, and the check asserts the two capsule tracks agreed to 1e-9 before reading the difference, which is the control the cancellation needs',
  },
  {
    module: 'feel.js',
    reach: 'none',
    proof: 'sameframe',
    frames: '1',
    reads: /cameraRig\.position\.y - \(shade\.mesh\.position\.y/,
    note: 'the camera dip is `cameraRig.position.y - (mesh.position.y + camera.up)` with the pitch zeroed, and both terms are written from `_smoothPosition` in one frame: the rig\'s pivot is `_smoothPosition.y - half.y + up + _dip + bob` and the mesh\'s is `_smoothPosition.y - half.y`, so the difference is the dip and the bob exactly, however far the chase has got',
  },
  {
    module: 'warden.js',
    reach: 'none',
    proof: 'sameframe',
    frames: '-',
    reads: /bodyPosition\.distanceTo\(outlinePosition\)/,
    note: 'subtracts an outline\'s world position from that of the mesh it is parented to, in one frame, for every pair on both bodies. The cancellation H39 found for the breath, one layer out: whatever the chase has done to the group, it has done to both halves of the pair',
  },
  {
    module: 'deathcam.js',
    reach: 'none',
    proof: 'ragdoll',
    frames: '-',
    reads: /bodyBefore/,
    note: 'reads the body\'s x and z before and after a free-look and asserts they did not move. **H47 closed the hole this entry used to report**: the clause now reads the **capsule** too, which is the quantity a free-look could actually move - the camera reads it, a cinematic writing back through it would walk the corpse, and nothing in the suite held that - and the mesh read stays as the direct-write guard the clause was named for. Proved by making `deathCam.look()` move the capsule and watching it red, which the old clause did not notice. Re-classified `frozen` to **`ragdoll`** in the same diff: `frozen` was true and weak, resting on the check happening to advance no frame, where the real reason the drawn read cannot move is that `combat:death` handed the mesh to the ragdoll forty lines earlier and a ragdolled `updateVisual` returns before writing position. That holds even if somebody adds a frame to this check, which `frozen` would not. `presentation.js` is now the only module under `frozen`',
  },
  {
    module: 'presentation.js',
    reach: 'none',
    proof: 'frozen',
    frames: '-',
    reads: /frozen\.distanceTo\(mesh\.position\)/,
    note: 'drives a ragdoll with `effects.step(dt)` alone and reads the Warden\'s mesh position for the floor it sank to and for the freeze. Nothing in that check advances the chase, so the controller never writes the transform the ragdoll owns',
  },
  {
    module: 'ragdollsettle.js',
    reach: 'none',
    proof: 'frozen',
    frames: '-',
    reads: /final\[0\] - start\[0\]/,
    note: 'J3. Drives a ragdoll with `effects.step(dt)` alone, on both bodies, and reads the mesh position every step for the direction of the fall, its travel and the exact zero after it settles. Nothing in that check advances the chase, so the controller never writes the transform the ragdoll owns, and the quantity read is the own output of the ragdoll and not a place the capsule has sent the body to',
  },
  {
    module: 'visual.js',
    reach: 'none',
    proof: 'ragdoll',
    frames: '-',
    reads: /shade\.mesh\.position\.distanceTo\(settled\)/,
    note: 'reads the dead Shade\'s mesh position for the tumble and the freeze, and is out of reach twice over (H39\'s phrase for the same shape): `updateVisual` returns before writing position or rotation while `ragdolled` is set, and the reads are bracketed by `stepFrames` either way',
  },
  {
    module: 'feedback.js',
    reach: 'none',
    proof: 'relative',
    frames: '1',
    reads: /camera\.getWorldPosition\(/,
    control: /applyQuaternion\(camera\.getWorldQuaternion/,
    note: 'builds a world point six metres along one of the camera\'s own axes, out of the camera\'s world position and its world quaternion together - so the point is in the frame of the camera it came from and the chase moves the two as one. What it asserts off that point is a vignette and a damage direction, both screen-space',
  },
  {
    module: 'performance.js',
    reach: 'none',
    proof: 'writes',
    frames: '-',
    reads: /shade\.mesh\.position\.set\(/,
    note: 'the one module that **writes** the drawn position and reads none: it snaps the mesh to the capsule\'s feet before ragdolling the body for the check-29 load, because a ragdolled body\'s `updateVisual` returns early and would never bring it there. Every clause in that check is a count, a cap or a pool',
  },
  {
    module: 'camerafeed.js',
    reach: 'none',
    proof: 'relative',
    frames: '1',
    reads: /camera\.getWorldPosition\(/,
    control: /camera\.getWorldQuaternion\(/,
    note: 'reads the one camera\'s world position and world rotation before and after a frame that drew the alarm feed, and asserts they are identical - the camera against **itself** across a draw, with `updateVisual` nowhere between the two reads (the frame is `post.render`, which draws and never advances the chase), so whatever gap the chase has open it has open on both sides and the difference is the borrow alone. No drawn body\'s position is read at all: the Warden and the Shade are placed by `reset()`, which snaps, and the panel is read in screen space',
  },
  {
    module: 'reactions.js',
    reach: 'held',
    how: 'waits',
    frames: 'until two frames agree, at most 240',
    reads: /h\.camera\.getWorldPosition\(/,
    note: 'J7. Reads the one camera\'s world position and rotation across the frames of a flinch against its own reading from before the blow, and asserts they are identical to 1e-9. It does not hold a count against the law as `hang.js` does: it waits on the condition itself, drawing frames until two successive reads of the camera agree to 1e-12 (the chase\'s own tail is 0.857^n, so under 240 frames), and reports a camera that never stops easing as a problem rather than reading a baseline off it. **The wait is the control**: an unmoved camera read before the chase has closed would be red for the wrong reason, and a read after it, against itself, is red only for a blow that moved it',
  },
  {
    module: 'cameraclip.js',
    reach: 'none',
    proof: 'relative',
    frames: '1',
    reads: /shade\.cameraRig\.getWorldPosition\(WORLD\)/,
    note: 'reads the camera rig\'s world position against fixed collision boxes after every `updateVisual`, the rig being placed from `_smoothPosition`, which is the chase itself. The clause is about air between the camera and a box, and the chase moves the pivot the boom is cast and box-tested from and the rig written from together, in one frame: wherever the chase has got, `boomClear` has tested the camera\'s own volume at that pivot, so a lag changes where in the world the camera is tested and not whether it is clear. That is by construction and it is **not measured here** - no 86cm gap is opened under this check the way feel.js\'s proof opens one. Two things are not covered and are declared unmeasured: the boom eases OUT over frames, so an in-between distance was tested against an earlier frame\'s pivot, not this one\'s (the check\'s EPS absorbs a centimetre of it, nothing is measured); and every pose is stepped with `stepFrames` and `updateVisual(DT)` so the chase runs at the fixed step rather than at a render frame\'s wall dt',
  },
  {
    module: 'crouchcam.js',
    reach: 'held',
    how: 'waits',
    frames: '90, per phase',
    reads: /shade\.cameraRig\.getWorldPosition\(WORLD\)/,
    note: 'J16, J18. Reads the camera rig\'s world height after every `updateVisual` through a crouch and a stand, and takes each rest from the last of 90 frames, twice the chase\'s 45, so the rests are read with the gap closed. The frames between are the subject - a pop is a frame off its rest - and are read against rests the check itself waited for. Declared here by J17, which found the module reading a world position and no row for it',
  },
  {
    module: 'cameraease.js',
    reach: 'held',
    how: 'reads both',
    frames: 'every frame of a sprinted vault and mantle, and 40 after',
    reads: /shade\.cameraRig\.getWorldPosition\(WORLD\)/,
    note: 'R8. Reads the camera rig, the drawn body and the capsule after every `updateVisual` of a run at a face, and the clause is the camera\'s step beyond the capsule\'s in the frame - the lag is the quantity, as poseeye.js has it, and a move that snapped it would read the whole of the lag in one frame. Held by the classic number in the same detail, which must be over the bound, so a tree that snapped nothing in classic would fail it. The frames are run at 1/60 and 1/30 wall delta, two fixed steps to a 1/30 frame',
  },
  {
    module: 'realshade.js',
    reach: 'none',
    proof: 'sameframe',
    frames: '1',
    reads: /bind\.min\.y - shade\.mesh\.position\.y/,
    note: 'R1b. The feet clause is the rigged figure\'s skinned bounds less the mesh root\'s height, in one frame before anything has ticked: the rig is a child of the mesh, so whatever the chase has done to the mesh it has done to the bounds, and the difference is the feet\'s offset from the root however far the chase has got. The turn clauses read world headings (quaternions), not positions',
  },
  {
    module: 'realreach.js',
    reach: 'none',
    proof: 'sameframe',
    frames: '1, per pose (grab end, hang after 60, pull-up midpoint)',
    reads: /bone\.getWorldPosition\(new THREE\.Vector3\(\)\)/,
    note: 'R12. Each pose\'s clause is a palm or elbow bone\'s world position against the lip point, in the one frame `updateVisual` has just drawn: the arms are solved in the world against the lip after the mesh is placed, so whatever the chase has done to the mesh the solve has carried, and the gap is the IK\'s residual however far the chase has got. The hang is read after 60 frames, past the chase\'s 45',
  },
  {
    module: 'headgear.js',
    reach: 'none',
    proof: 'sameframe',
    frames: '1, per pose',
    reads: /gear\.getWorldPosition\(world\)/,
    note: 'R1c. Each pose\'s clause is the headgear\'s world position against the head bone\'s seat carried to the world by the same bone (`bone.localToWorld`), in one frame: the gear is a child of that bone, so whatever the chase has done to the mesh it has done to both, and the gap is the gear\'s seat error however far the chase has got',
  },
  {
    module: 'realragdoll.js',
    reach: 'none',
    proof: 'sameframe',
    frames: '1, before the fall',
    reads: /bone\.getWorldPosition\(new THREE\.Vector3\(\)\)/,
    note: 'R13. The only position read is clause (e)\'s side test: each mapped bone and its limb group, both children of the same mesh, read in one frame before the ragdoll starts and compared by the sign of x in the mesh\'s frame, so whatever the chase has done to the mesh it has done to both. The turn clauses read world orientations (quaternions), not positions; the `mesh.position` uses are the save and restore around the fall, not reads of a drawn body',
  },
  {
    module: 'crouchfeet.js',
    reach: 'held',
    how: 'waits',
    frames: '90, per phase',
    reads: /shade\.mesh\.getWorldPosition\(WORLD\)/,
    note: 'J17. Reads the drawn feet\'s world height (the mesh root) after every `updateVisual` through a crouch and a stand, and takes each rest from the last of 90 frames, twice the chase\'s 45, against the capsule\'s own floor. The per-frame reads are the subject: the chase\'s lag on `position.y` and on the half-height cancel in the feet line, and a frame off its rest is the pop the check reds on',
  },
];

/** The reasons a read is out of reach of the chase, each held by the census. */
export const PROOFS = {
  paired: 'the quantity is a difference between two frame-matched runs of one motion',
  sameframe: 'the quantity is a difference of two reads in one frame, carrying the same lag twice',
  frozen: 'nothing in the check advances the chase between its reads',
  ragdoll: 'the ragdoll owns the mesh and updateVisual returns before writing it',
  relative: 'the read is used in the frame of the camera it came from',
  writes: 'the module writes the drawn position and reads none',
};

/**
 * The ways a module may deal with the chase rather than be out of reach of it.
 *
 * `waits` and `snaps` were H43's two: close the gap by waiting for it, or close
 * it by assignment. **H46 added the third**, which is not a way of closing the
 * gap at all - `reads both` is a module whose subject *is* the gap, so it takes
 * the drawn end and the capsule end off the same frame and compares them.
 * Clause 4 of `positioncensus.js` holds `snaps` against `reset()` and clause 5
 * holds `waits` against the law; `reads both` is held by the entry naming the
 * expression that takes both reads, and by the module's own floor on how many
 * states must carry a gap - a tree with the chase snapped fails it, which is
 * the same shape of guarantee from the other side.
 */
export const HOWS = ['waits', 'snaps', 'reads both'];

/** Read a file from the origin the way breathcensus.js and timedrenders.js do. */
export async function text(origin, rel) {
  const response = await fetch(`${origin}${rel}`);
  if (!response.ok) return { error: `${rel}: ${response.status}` };
  return { body: await response.text() };
}

/**
 * **Both readers, because this census asks both questions** (H62).
 *
 * One stripper lived here as `code` until H53, which found the same thing
 * written three times in three strengths and moved all of it into
 * `tests/sourcetext.js`: `codeOf` takes comments **and** strings out, and
 * `uncommented` takes only comments. H53 left this census on the weak one
 * whole, for a reason that covered two of its clauses and not the other
 * fifteen, and H62 split it:
 *
 *   `codeOf`       membership, and every `reads`, `control` and `snapper`
 *                  pattern. These ask what a module **does**, and a module
 *                  that mentions `mesh.position` in a problem message does
 *                  none of it. The defect H62 fixed had no member on this
 *                  tree - both readers put the same fifteen modules in the
 *                  census, measured before a line was written - so this is
 *                  the clause being right on purpose rather than by luck.
 *   `uncommented`  the two `says` controls, a check's own `id: '...'` and the
 *                  `combat:death` an event-ordered proof rests on. Every one
 *                  of those is a **string literal**, and the strong reader is
 *                  blind to them by construction: `codeOf` erases all seven
 *                  of `presentation.js`'s check ids, and erases the emit the
 *                  ragdoll proof is ordered against, which would turn a held
 *                  proof into a reported problem.
 *
 * Why comments go either way: every clause below greps for an expression a
 * module is **not** allowed to carry any more, and the first run of this
 * census reported `enforcer.js` for a copy of the chase law that was in the
 * comment saying it used to have one. A census that reds on its own
 * explanation is a census about prose.
 */
export { codeOf, uncommented } from './sourcetext.js';

/** And the tally its detail line's total and breakdown are held by (H60). */
export { countByWord, REACHES } from './censustally.js';

/**
 * The reader instrument's own cases, read by `readerProblems` (H62, on H53's
 * model). A census answers "nothing new" both when its criteria work and when
 * they have stopped seeing anything, and the split above adds a second way to
 * be wrong: a clause written for one reader and asked of the other.
 *
 * So each line below is put to **both** readers, and the pair of answers is
 * the proof that they are not interchangeable here. `CODE_IGNORES` carries
 * H62's whole subject - a `mesh.position` inside a reported problem, which
 * `codeOf` drops and `uncommented` enrols - and it is the exact shape of this
 * check's own problem messages, so it is a line that could really land.
 */
export const CODE_SEES = '        const eye = actor.mesh.position.clone();';
export const CODE_IGNORES = [
  '          problems.push(`${file} reads a world position and this census does not declare it; mesh.position is the whole of the criterion`);',
  '       * reads the eye off `actor.mesh.position` at the frame the strike arrived.',
];
export const PROSE_SEES = '            problems.push(`the grab lifted the capsule ${run.lift.toFixed(3)}m, under the ${LIFT_FLOOR}m this profile was measured against`);';
export const PROSE_IGNORES = ['      // than a profile: the grab lifted the capsule, and the drop below is of a body that rose.'];

/**
 * What the census's criteria make of a line, as the word `readerProblems`
 * wants: the membership grep, and the one `says` pattern the prose cases are
 * written against. Two classifiers because they are two instruments - the
 * membership criterion is this census's own and a `says` pattern belongs to an
 * entry - and a single one would let either answer stand in for the other.
 */
const SEEN_AS_A_WORLD_READ = (line) => (READS_A_WORLD_POSITION.test(line) ? 'a world read' : '');
const SEEN_AS_THE_WORDING = (line) => (CENSUS.find((entry) => entry.module === 'grabslide.js').says.test(line) ? 'the wording' : '');

/** This module's own path, for the clause that holds its arguments in place. */
const TABLE_FILE = '/src/tests/positionreads.js';

/**
 * The patterns this module exports, each of which is a mechanism somebody
 * measured - and **the measurement has to be above the pattern** (H69).
 *
 * This is the rule H69 is an instance of, held where it is mechanical rather
 * than left to care. H62 took `positioncensus.js` from 547 lines to 593 of a
 * 600 allowance and almost none of the growth was code: the clauses that moved
 * were two reader swaps and a line count, and the rest was the paragraph
 * saying why - written into the *check's* header, a hundred lines above the
 * patterns it was about. Five jobs before it had already paid for the same
 * lesson from the other side (H51 a split, H53, H58, H61 and H62 shared
 * extractions), and nothing held it, so H69 moved the argument here and this
 * clause keeps it here: a job id above each pattern, because a pattern whose
 * measurement is in another file's header is a pattern the next reader cannot
 * re-derive and the next job will re-measure.
 *
 * **A job id and not a word count**, which is the only honest form this can
 * take: how long an argument should be is nobody's rule, and *where* it lives
 * is. The three names are data, so a renamed pattern reds here rather than
 * leaving the clause looking for something that no longer exists - the shape
 * every `reads` field in the table above has.
 */
const ARGUED_PATTERNS = ['READS_A_WORLD_POSITION', 'ADVANCES_THE_CHASE', 'THE_LAW'];

/** The mark of an argument: the job that made the measurement, by its id. */
const NAMES_A_JOB = /\bH\d+\b/;

/**
 * Both criteria against both readers, and the arguments still beside their
 * patterns, before the census below is believed.
 *
 * Three reader questions and not two: the strong reader must see a real world
 * read and drop one named in a string or in a comment; the weak reader must
 * see a reported problem's wording and still drop a comment that quotes it;
 * and the **same** wording, read as code, must come back as nothing - which is
 * what makes the split load-bearing rather than a pair of names. H53 measured
 * that third one by hand and this is it as a clause.
 *
 * Then the fourth question, which is about this module rather than about a
 * reader: every pattern it exports carries the job that measured it, read off
 * its own source. Raw and not through either reader, because the subject **is**
 * the comment - the one clause in this census for which prose is the evidence
 * and not the thing to strip (H69).
 */
export async function criteriaProblems(origin) {
  const problems = [
    ...readerProblems(SEEN_AS_A_WORLD_READ, [[CODE_SEES, 'a world read']], CODE_IGNORES, codeOf),
    ...readerProblems(SEEN_AS_THE_WORDING, [[PROSE_SEES, 'the wording']], PROSE_IGNORES, uncommented),
    ...readerProblems(SEEN_AS_THE_WORDING, [], [PROSE_SEES], codeOf),
  ];
  const own = await text(origin, TABLE_FILE);
  if (own.error) return [...problems, `${own.error}; it is the table whose own arguments this clause reads`];
  for (const name of ARGUED_PATTERNS) {
    const at = own.body.indexOf(`export const ${name} = /`);
    if (at === -1) {
      problems.push(`${name} is not an exported pattern of tests/positionreads.js any more, so the clause holding its argument beside it is about nothing (H69)`);
      continue;
    }
    const opens = own.body.lastIndexOf('/**', at);
    if (opens === -1 || !NAMES_A_JOB.test(own.body.slice(opens, at))) {
      problems.push(`${name} carries no job id in the comment above it, so the measurement behind the pattern is in some other file's header - which is how positioncensus.js reached 593 of 600 before H69 moved it here (H69)`);
    }
  }
  return problems;
}

/**
 * The 1-based line a pattern first matches on, or 0 for nowhere (H62).
 *
 * The `ragdoll` proof is an **ordering** - the mesh was handed over before the
 * read - and it was held on character offsets into one string until the two
 * readers were split, at which point the two ends of the comparison came from
 * two reads and the offsets stopped being comparable. Both readers are
 * line-local and neither drops a line, so a line number survives either of
 * them: `deathcam.js` measures 238 lines raw, uncommented and as code, and
 * `visual.js` 515. A line is also what a problem would have to name.
 */
export function lineOf(text, pattern) {
  const lines = text.split(/\r?\n/);
  for (let i = 0; i < lines.length; i++) if (pattern.test(lines[i])) return i + 1;
  return 0;
}

/**
 * One registered check's own text: from its id to the next one in the file. A
 * file-wide grep is too coarse for `frozen` - both modules it covers render
 * frames in other checks of the same file.
 */
export function checkSlice(source, id) {
  const at = source.indexOf(`id: '${id}'`);
  if (at < 0) return null;
  const next = source.indexOf("id: '", at + 6);
  return source.slice(at, next < 0 ? source.length : next);
}

/** How far the drawn body still is from the capsule, in metres. */
export function chaseGap(actor) {
  return actor.position.distanceTo(actor._smoothPosition);
}

/** Frames for the chase to leave `fraction` of a displacement, from the law itself. */
export function framesToClose(fraction, wallDt) {
  const keep = 1 - positionSmoothing(wallDt);
  return Math.ceil(Math.log(fraction) / Math.log(keep));
}

/** Put the drawn body `metres` under the capsule and leave the lag in flight. */
export function openTheGap(actor, metres) {
  actor._smoothPosition.set(actor.position.x, actor.position.y - metres, actor.position.z);
}

/** Draw `frames` frames of 60Hz through one body, the simulation untouched. */
export function draw(actor, frames) {
  for (let i = 0; i < frames; i++) actor.updateVisual(1 / 60);
}

/** The first mesh on a body that carries an inverted-hull outline, as warden.js finds them. */
export function hulledMesh(actor) {
  let found = null;
  actor.mesh.traverse((object) => {
    if (found || !object.isMesh) return;
    const hull = object.children.find((child) => child.isMesh && child.material.side === THREE.BackSide);
    if (hull) found = { body: object, hull };
  });
  return found;
}
