/**
 * BLACKLINE - tests/breathposed.js
 *
 * The table `breathcensus.js` holds the census against, in a module of its own
 * (H145). It was 600 of 600 lines with the table in it, and every check that
 * poses a body adds a row, so the next one would not have met the wall, it
 * would have been the wall. `breathdrawn.js` is the other half of the pair and
 * keeps its table beside the proofs that cover it; these rows have their proofs
 * in `breathcensus.js`, which reads them from here, so the list is kept once.
 *
 * Data and nothing else: no check is registered here, so it is not in
 * `tests/index.js`, and it poses nothing, so it is in no census's membership -
 * the same shape as `censustally.js` and `posecriterion.js`. Rows are moved
 * verbatim; a new one is added at the end of the table, as it always was.
 * Nothing here imports main.js (Section 3.1).
 */

/**
 * Every module under `src/tests/` that poses a body, what the two phases do to
 * its thinnest clause, and the reading that says so. `reach` is one of:
 *
 *   held      the module sweeps the cycle and asserts the worst phase
 *   measured  reached, measured here, and this far from its bar
 *   none      structurally out of reach, by one of the four proofs below
 *
 * A `none` entry names its proof in `proof`, so a reason that stops being true
 * turns a clause red rather than ageing quietly in a comment.
 */
export const POSED = [
  {
    module: 'breath.js',
    reach: 'held',
    note: 'sweeps eight phases itself and asserts the worst; its per-phase readings rotate between runs and its asserted worst did not move at any entry phase, which is the control for this whole census (H31)',
  },
  {
    module: 'figure.js',
    reach: 'measured',
    note: 'the 25m hood-over-neck pair is held at the worst phase by breath.js. The rest is wide: 8m count 2,996-3,089 over a 2,000 floor, 8m aspect 3.5-3.6 over 2.2, 25m count 345-359 over 150, 25m aspect 3.3-3.4 over 2.2. The 8m neck reads 10 to 14px under a hood that read 28px in all 64 readings H34 took on both maps - 2.00x at worst against 1.5x. H33 read 10-12 and recorded 2.33x here from eight phases on one map, and H34 corrected it: eight phases is too coarse at 8m',
  },
  {
    module: 'smallwindow.js',
    reach: 'measured',
    note: 'reports the hood and neck and asserts neither (H29). What it asserts moves little against wide bars: the count 116-121 over a floor of 51 at the smallest buffer, and the aspect 2.9-3.0 over 2.2 there and 3.4-3.6 at the reference',
  },
  {
    module: 'look.js',
    reach: 'measured',
    note: 'pixel-count floors only, and until H57 the gait rather than the breath was what moved them: the walk and sprint poses read 7,891-9,818px and 8,065-9,788px against a floor of 3,000, where every other pose moved 1-5%. `strike` pins the gait\'s phase now, so what is left in those two is the breath, the same as every other pose - read at 8,119px and 8,167px on the plant and 9,607px and 8,151px on the yard, the walk\'s from the other front eye (H57 moved which one, and poseeye.js declares it). The five-eye check moves 1.1% and its thinnest eye reads 877-887px over 300',
  },
  {
    module: 'poseeye.js',
    reach: 'none',
    proof: 'root',
    note: 'poses all twelve strike states and asserts nothing about any body part: every clause reads `mesh.position` or `position`, the drawn body\'s root and the capsule, and runs `chooseEye` off them. The breath writes group rotations and a torso lift and **never reaches `mesh.position`** (H39\'s finding, which this is the first entry to rest on), and the gait moves limbs rather than the root - so neither phase can move an eye candidate placed off it. Its readings are the proof as well as the claim: the twelve gaps agree with H43\'s table to the millimetre on both maps, and H43 took them without a breath in them either',
  },
  {
    module: 'strikerepeat.js',
    reach: 'none',
    proof: 'root',
    note: 'strikes all twelve states twice and compares the two **capsules** - `h.shade.position`, and nothing else in the check reads a body at all. Neither phase can reach it, on `poseeye.js`\'s proof one layer simpler: the breath writes group rotations and a torso lift and never reaches the root (H39), and the gait moves limbs rather than the root. That is why this check can assert agreement to **1e-9** rather than to a tolerance, and it is the reason all twelve undeclared states agree at all - what the gait reached was `strike`\'s own termination, which is the finding the check existed for (H52) and is about where a strike stops rather than about where a body part is drawn - and since **H57** it does not reach even that: the walk and the sprint run a pinned count of frames from the lane, the declared set is empty, and all twelve states land inside 1e-9m. What the check holds now is that nothing has grown the dependence back',
  },
  {
    module: 'bufferscale.js',
    reach: 'measured',
    note: 'the count at 8m moves 3.3% at each of three pixel ratios, and the scaling law it asserts is a ratio BETWEEN those counts, so the common part cancels: measured 1.7% of spread against a 10% tolerance',
  },
  {
    module: 'hang.js',
    reach: 'held',
    note: 'the thinnest in the suite, and the detail line did not carry it. H38 gave it a second check that sweeps the cycle, asserts the worst phase and holds the glove\'s own ride absolutely as the control. It also corrected this line: read from a settled pose |gloveY - lip| runs -0.014m to +0.066m, not the -0.021m to +0.055m recorded here, because the hang pose was still easing when this census read it. The ride agrees (0.080m) and the margin is 2.26x, not 2.75x',
  },
  {
    module: 'grabslide.js',
    reach: 'none',
    proof: 'root',
    note: 'reads the drawn **feet** against the capsule\'s - `mesh.position.y`, the root - and, in its 144Hz walk (H48), the root\'s travel per draw. The breath writes group rotations and a torso lift and the gait moves limbs, neither reaches the root, which is the proof `look.js` already rests on. Measured by starting the grab and the walk at eight evenly spaced phases of the breath with the gait at eight different phases too: the in-move drop is 0.000000m at all eight on both maps, the worst drop (the hand-over, frame 11) is 0.0248m on the plant and 0.0261m on the yard at all eight, the walk\'s largest single-draw jump is 0.0260m of a 0.0583m step (0.446, against a bar of 0.6) and its trail 0.342m (against 0.1) at all eight. Identical to four places, so the thinnest clause - the 1mm in-move one - has all of its 1mm to spare',
  },
  {
    module: 'animation.js',
    reach: 'none',
    proof: 'rotations',
    note: 'compares poses over a list of eleven rotations with no `lift` in it, so a body group that has moved vertically reads identical. Its one world-height reading (the rifle hand) is the Warden\'s, which does not breathe either',
  },
  {
    module: 'scuff.js',
    reach: 'none',
    proof: 'rotations',
    note: 'reads an arm angle during the hands-up pose, and a simulation position for where the scuff sounded',
  },
  {
    module: 'camerasettings.js',
    reach: 'none',
    proof: 'camera',
    note: 'reads the camera\'s world height, and takes the difference of two runs on top of that',
  },
  {
    module: 'feel.js',
    reach: 'none',
    proof: 'camera',
    note: 'reads speeds, step counts and the camera\'s landing dip',
  },
  {
    module: 'xraydraw.js',
    reach: 'measured',
    note: 'the Warden is the only body in its frame (the Shade\'s is hidden, the lens is at her eye) and it stands: it does not breathe, and nothing walks, so neither phase has a pose to move. Its thinnest clause is (a), the changed share of the Warden\'s rectangle against a floor of 20%: 6,021 of 14,608px (41%) on the plant and 4,053 of 9,936px (41%) on the yard. Measured over sixteen phases of one breath with both actors\' `updateVisual` driven between frames, the changed count read 5,908 at every phase on the plant and 3,983 at every phase on the yard - a spread of zero, the measurement agreeing with the code (the silhouette is drawn from the meshes the pose has already put in place, and the same pose is in the off frame). (b) and (c) are no-change clauses against a frame taken a step apart, whose noise read 0px on both maps',
  },
  {
    module: 'camerafeed.js',
    reach: 'none',
    proof: 'camera',
    note: 'drives whole frames with the Warden standing and the Shade at its spawn, and reads two things off them: the one camera\'s world pose and fov across a frame, and the spread of luma in the feed\'s panel. The first is the camera, which a breath does not move (the `camera` proof, held above: a whole breath moves it under 1e-4m) - and the clause compares the camera with its own earlier read, so there is no phase to cross. The second reads a picture rendered from a wall fixture\'s lens, where the Warden does not breathe and a Shade at its spawn is at most a few pixels of a panel the clause asks only to be above a spread of 6: 61.6 on the plant and 72.8 on the yard, an order of magnitude clear. **Unmeasured across breath phases** - nothing here sweeps the cycle - and the clause does not rest on it: eight centimetres of torso on a body that is a fraction of the panel cannot cross a floor ten times under the reading',
  },
  {
    module: 'cameraclip.js',
    reach: 'none',
    proof: 'camera',
    note: 'backs the Shade into a face and reads the camera rig\'s world position against the collision boxes, every frame, after `updateVisual`. Neither phase reaches it for the reason camerasettings.js and feel.js do: the pivot is `_smoothPosition.y - half.y + cam.up + _dip + bob` and `pose.lift` is not in it, and the boom is cast from that pivot and the rig placed from it, so the gait and the breath move limbs and a torso the clearance clause never reads. The one thing the gait could reach is `bob`, which is off unless SETTINGS.headBob and which the cast pivot carries too',
  },
  {
    module: 'crouchcam.js',
    reach: 'none',
    proof: 'camera',
    note: 'J16, J18. Steps the Shade through a crouch and a stand and reads the camera rig\'s world height after `updateVisual`, standing still with pitch 0: the pivot is the smoothed position less the smoothed half-height plus `cam.up`, less `crouchDrop` by the crouch fraction, plus the dip and the bob, and `pose.lift` is not in it - the `camera` proof, as cameraclip.js has it',
  },
  { module: 'cameraease.js', reach: 'none', proof: 'camera', note: 'R8. Runs a sprinted vault and mantle and reads the camera rig\'s world position, the drawn feet and the capsule after every `updateVisual`, and the boom\'s recovery time standing still: the pivot is the smoothed position less the smoothed half-height plus `cam.up`, plus the dip and the bob, and `pose.lift` is not in it - the `camera` proof, as crouchcam.js has it' },
  { module: 'rigfigure.js', reach: 'none', proof: 'root', note: 'R1a. Drives the Shade through its states in the real look and reads the RIGGED figure\'s clip, `hand_r` rotation and mixer weights, the capsule\'s position, and the figure\'s own materials: the breath and the gait are written on the procedural limb groups, which the look hides, and not on a bone of the rig, so neither phase has a pose to move in anything it reads' },
  { module: 'wardenrig.js', reach: 'none', proof: 'root', note: 'R2a. The same driver on the WARDEN, on the same synthetic figure: drives her through her states in the real look and reads the active clip, the rotation of `hand_r`, the rig rifle muzzle in the world, the capsule position and the materials the figure owns. The breath and the gait are written on the procedural limb groups, which the look hides, and the rig root is their sibling under `warden.mesh` rather than their child, so neither phase reaches a bone of the rig or the rifle hung off one - the `root` proof, as rigfigure.js has it' },
  { module: 'wardenreal.js', reach: 'none', proof: 'root', note: 'R2b. The same attach on the Warden\'s REAL files (Quaternius\'s body, clips and rifle): drives her through patrol, chase and the sights in the real look and reads the active clip and its playback rate, the figure\'s skinned bounds, the manifest rifle\'s vertices through their world matrices, the muzzle and the flash in the world, the capsule position and the materials the figure owns. As in R2a, the breath and the gait are written on the procedural limb groups the look hides, and the rig root is their sibling under `warden.mesh`, so neither phase reaches a bone of the rig or the rifle hung off one - the `root` proof' },
  { module: 'realshade.js', reach: 'none', proof: 'root', note: 'R1b. The attach on the Shade\'s REAL files (Quaternius\'s mannequin and clips): drives her through idle, walk, sprint, crouch and crouch-walk and a sideways, a backward and a standing run in the real look, and reads the active clip and its playback rate, the figure\'s skinned bounds, the rig root\'s world heading and world scale, and the capsule. The breath and the gait are written on the procedural limb groups, which the look hides, and not on a bone of the rig, so nothing it reads carries them.' },
  { module: 'realacts.js', reach: 'none', proof: 'root', note: 'R1d. Drives both real figures through a plant, a hit, a stun, a shot and its reload and two camera flicks at rest, one fixed step at a time with the rig\'s tick after it (the mesh\'s yaw written as `updateVisual` writes it), and reads the active clip, the one-shot\'s weight, the rig root\'s world heading and the capsules. The breath and the gait are written on the procedural limb groups, which the look hides, and not on a bone of the rig, so nothing it reads carries them.' },
  {
    module: 'crouchfeet.js',
    reach: 'none',
    proof: 'root',
    note: 'J17. Steps the Shade through a crouch and a stand and reads the world height of `shade.mesh`, the root the feet line positions, after `updateVisual`: it is `_smoothPosition.y` less the smoothed half-height and nothing else. The breath is `pose.lift` on the body group, a child of that root, and the gait writes limbs inside it, so neither moves the root the check reads (the `root` proof, held above); the Shade stands still, and the rests are held against the capsule\'s own floor besides',
  },
  {
    module: 'idlelife.js',
    reach: 'measured',
    note: 'reads shoulder HEIGHTS and a torso YAW, differenced against a run of its own: the breath it measures is `idlemotion.js`\'s (J8), written on the two arm groups\' position.y and the torso\'s rotation.y precisely so that neither this census\'s torso-rotation.x proof nor its Warden-chest-height proof is disturbed. It reads no pixel and no camera, its thinnest clause is the breath floor at rest and its sprint clause is a difference of two runs, so the carried breath and gait phases cancel in it. Its margins are in its detail line'
  },
  {
    module: 'reactions.js',
    reach: 'none',
    proof: 'rotations',
    note: 'J7. Reads the head, arm and chest ROTATIONS of a body standing still, each as its own difference from the reading just before a blow, and the one camera against its own reading from before the blow: a breath moves arm heights and a torso lift and no rotation (the `rotations` proof, held above), the gait moves nothing in a body that does not walk, and the baseline is taken after the body has rested and held to 1e-9 over five frames before it is believed. The Warden\'s chest PITCH is written by a stagger, which this census\'s Warden proof does not touch - it holds the chest\'s HEIGHT - and the Shade\'s torso pitch is not written by a reaction at all. Its bars are fractions of `CONFIG.reactions`, 0.5 of an amplitude and 0.1 rad of lean, against readings measured on both maps on 2026-11-22: the flinches at their full amplitude (head 0.180 and arms 0.150 on the Warden, 0.150 and 0.100 on the Shade) and the stagger at 0.152 rad - the thinnest margin, 0.052 over its floor.',
  },
  { module: 'realreach.js', reach: 'none', proof: 'root', note: 'R12. Tap-climbs a hangable lip in the real look, one fixed step at a time with `updateVisual` after each, and reads the rigged figure\'s hand, middle-knuckle and elbow bones in the world against the lip, the IK weight, and the arm bones against the clip\'s pose, plus the capsule against classic\'s. The breath and the gait are written on the procedural limb groups, which the look hides, and not on a bone of the rig, so neither phase has a pose to move in anything it reads.' },
  { module: 'realragdoll.js', reach: 'none', proof: 'root', note: 'R13. Drives both real figures through a ragdoll with `effects.ragdoll()` and `effects.step()`, one fixed step at a time with the rig\'s tick after it, and reads bone and group orientations in the mesh\'s frame. The breath and the gait are written on the procedural limb groups, which the look hides, and not on a bone of the rig, so nothing it reads carries them.' },
];
