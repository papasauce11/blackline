# Blackline — work queue

The protocol is in `PLAN.md`. **About an hour of work per run**, from the first
builder's start (D79): up to
three builders at once on jobs whose files do not overlap (D81), each job
proved and committed on its own (D19, P2); an L job is split before it is
taken. Take the
first job whose
`blocked:` line is empty, or names a decision that has a `decided:` line in
`DECISIONS.md`. Blocks are ordered; jobs inside a block are ordered; a later
block may be started only when every earlier job is done or blocked.

Sizes: **S** a third of a session · **M** most of one · **L** all of one.
If a job outgrows its size, commit `WIP: <id>`, replace it with a `[~]` item
carrying an exact *resume from* note, and stop.

Marks: `[ ]` todo · `[~]` WIP · `[x]` done (move under Done, with the commit).

**Every job's done-when includes**, unstated: the full suite run twice with
identical answers, no check weakened, `PROGRESS.md` entry, `HANDOFF.md`
rewritten, tree clean.

## Deliberately red

The GATE step ignores these. Nothing else may be red.

(none — the census went green with B3 on 2026-09-12. A job that makes a
check deliberately red adds one backticked id per bullet here.)

---

## Block A — the plant must be defusable

Directive, not plan. Decided: D5 (on or beside), D6 (refusal is a HUD line).
Full reasoning in `HANDOFF.md` under "the plant must be defusable".


## Block F — the gate itself

Placed here, after A and before B, on purpose: the suite is the instrument
every later block is measured with, and a gate that answers differently on a
busy PC is a gate that will eventually wave something through. The letter is
a name, not a rank. **Closed 2026-09-11** - F1 to F4 are under Done, and
F5 (2026-09-16), F6 and F7 (2026-09-20), F8 and F9 (2026-09-21); the next gate job, if one is found, goes here.
**Reopened 2026-09-22 by F10**, found by the build run of that date.

- [x] **F10 (M)** A hung gate must die, and say so. — done 2026-09-23, under Done.

- [x] **F11 (S)** One check is a quarter of the plant run, and the quarter is a wait. — done 2026-09-25, under Done.

- [x] **F12 (M)** Make `?seed=` mean something to the fuzz and soak checks. — done 2026-09-24, under Done.

- [x] **F13 (S)** The two bans the spec states, held by the gate. — done 2026-09-24, under Done.

- [x] **F14 (M)** The suite cannot tell that it has shrunk. — done 2026-09-24, under Done.

- [x] **F15 (S)** The one documented way past a red gate, closed. — done 2026-09-25, under Done.

- [x] **F16 (S)** The second run of a map is the first run's bill. — done
  2026-09-25, under Done.

- [x] **F17 (S)** A fresh seed turns the yard's difficulty check red. — done
  2026-09-27, under Done (`3316d07`).

- [x] **F18 (S)** A rate held by a check that counts bursts, not rounds. —
  done 2026-09-27, under Done (`443a4a7`).


## Block B — the traversal redesign, phases 12–50

The 50-phase plan is in `HANDOFF.md`. Decided: all of the interview table
there. The census is the contract; **never weaken it**.

(**Block B is closed** 2026-09-21: B5b dropped on D25, B5d done on D27.)

- [x] ~~**B5b (M)** Rail the deck's void edges except at the lips~~ —
  **dropped 2026-09-21: D25 decided option 1, as built.** The duct roofs
  are routes; nothing to build. Kept for the record:
  Only if Josh had picked option 2 or 3 there. A 1.0m rail, thinner than
  a body, set so the mantle's landing capsule meets it, along the hall void,
  the bay void and three sides of the vault hatch (option 2) or the hall
  void's duct crossings only (option 3); the duct-roof routes and the extra
  hatch/bay slabs come out of `map.routes`; the Warden's ground, waypoints
  and the deck patrol re-checked. *done-when:*
  `every-stacked-climb-is-a-step-of-a-declared-route` green with those
  routes removed, the census's "need a leg up" at the number D25 predicts,
  `the-warden-never-climbs-to-reach-its-ground` and the AI soak unchanged.
## Block C — playable and testable

Decided: D4 (Josh tests what the routine cannot; do not halt for looks).
Anything here that changes a **rule** is blocking — write the question.
Anything that changes **presentation** is provisional — do it, log it under
Provisional in `DECISIONS.md`, move on.

(C1-C6 done 2026-09-16; C7 reopened the block 2026-09-21 on D8's answer
and closed it the same day. `PLAYTEST.md` is updated by every Block C, D
and E job - the queue's own done-whens include it.)

## Block E — styling

Decided: D3 — the Shade and the Warden first, then the map. Provisional: D10
(no post-processing until the characters are done), D40 (the Shade's
figure as built). Draw-call and frame budget checks are the ceiling.

(E1 done 2026-09-19; E2 and E3 done 2026-09-20; E4, E5 and E6 2026-09-21.
**Block E is closed.** D10 was provisional and its condition - E1-E3
landed - was met, so E6 was not blocked on a `decided:` line.)

## Block G — the record

Opened 2026-09-22, **closed 2026-09-25 with G2**. The documents the routine
reads to orient itself are themselves work, and they have drifted. Nothing
here touches the game. The block opened saying a job in it "may never change
a file under `src/`"; G2 amended that to *may never change the game*, because
the protocol above it requires every job to end with a check that would fail
if the job were reverted, and a check that fetches a markdown file and counts
its lines is not the game. G1 had no such check and said so; G2 has one.

- [x] **G1 (S)** `HANDOFF.md` back to one page. — done 2026-09-23, under
  Done. **The under-400 half of its done-when was not met and cannot be**:
  see G2.

- [x] **G2 (S)** Decide what the traps section costs. — done 2026-09-25,
  under Done.


## The second arc — 2026-09-25

The first arc is done (D49). Josh, interviewed 2026-09-25 (D50): **friends
can play it** is the target; audio as ambience only; feel and juice; a
third-sized pass on the Warden; and four things Section 19 refused are now
in — gamepad (no aim assist), vision modes for the *Shade* (night vision and
an x-ray through thin things), the alarm camera's live feed, the Warden's
torch on the night map, synthesised voice lines, and a skeleton under the
figures. Looks stay provisional; Josh decides as he plays. Eight blocks, in
this order: H, K, M, J, I, L, N, O. Every job still ends with a check that
would fail if it were reverted, a `PROGRESS.md` entry, and a `PLAYTEST.md`
line where a player would notice it.

## Block R — real in a fictional sense (D139, P26-P28), FIRST of all game-facing work

Josh, 2026-12-06: *"Players and maps both need significant assets/styling.
The game is not supposed to be super detailed, but still want it to feel real
in a fictional sense"*, and *"It should feel fluid and smooth and somewhat
realistic even though there is an awareness this is a casual vibe game. Right
now feels janky and unrealistic."* D139 admits CC0 assets (spec 20.37), and
the look is **darker and grittier: grime, fog, hard shadows**. **P26** puts this
block ahead of every other game-facing job and gives it the 17:00 run of
2026-12-06. **P27**: everything here lands behind the default-off switch in
`src/look.js` (`?look=real` on the page, `setLook()` at runtime) and touches
no calibrated check until **R10** flips the default; every Block R module
subscribes with `onLook` and puts itself on and off, and every Block R check
sets `real`, asserts, and restores `classic` in a `finally`. **P28**: landing
freezes when the run's verify starts; the census set only for a job that
touches geometry, collision, movement or AI; one check and a short entry per
job; one stamp per run; the 600-line cap, P2 and P23 kept; the verify under
120 minutes; CC0 only, manifest-checked.

**The base:** `src/look.js` is commit `d91b556` on branch `block-r-base`
(worktree `../blackline-wt-rbase`). Every Block R builder merges it after
`git merge --ff-only phases-14-45`; the lead cherry-picks it **first**, before
the first R job, when the first one lands.

- [x] **R0 (S)** *Done 2026-12-06 (`03a601c`, `71ffce5`), with an empty manifest: D140 splits the files from the pipeline, and the first file lands with the job that draws it, whose proof is where clause (f) first bites.* The asset pipeline. `assets/` at the repo root, `assets/CREDITS.md` (one row per file: path, what it is, author, source page URL, licence), `assets/manifest.json` (the same rows as data plus each file's byte size), a loader `src/assets.js` (three's `GLTFLoader` and `TextureLoader` from the **same pinned release** through a `three/addons/` import-map entry; one cache; a promise boot can await in a bake slice, so `#bl-boot` names it), and the menu's **Credits** page naming every asset. *done-when:* a check reads the manifest and `CREDITS.md` and asserts every file under `assets/` is in both with licence `CC0` (or `OFL` for a font), every byte size matches, the total is under a stated cap, and every asset the page actually requested (Resource Timing) is a manifest path; the network census's allowed list grows by the page's own `assets/` and the pinned `examples/jsm` path **and nothing else**; a break (an unlisted file, a wrong size) reds the right clause. *blocked:* Josh's OK on the specific files (downloads are his to approve by name, source and size).
- [x] **R1 (M)** *Done 2026-12-06, verified at `632e8d5`: the Shade on Quaternius's female mannequin (PROGRESS, *R1b and R2b*).* *Split by D140:* **R1a** (the driver - `src/entities/rigfigure.js`, `cloneModel`, the Shade attach, `CONFIG.look.realShade`, proven on a synthetic skinned figure built in code; *done 2026-12-06, `7c9d3d1`*) and **R1b** (the real file; *done 2026-12-06, `4ff93e7` + `3c2ac37` + `7fb2442` + the census rows `41b7d3d`: 13 states mapped against the file, the body turning to face its travel since the free clips have no strafe; the frames went to Josh, "looking better, keep going"*). The Shade on a CC0 rigged figure, behind the switch. The model under the Shade's root at the capsule's standing height, its clips driven by the existing state machine (idle, walk, sprint, crouch, crouch-walk, fall, land, slide, vault, mantle, grab, hang, pull-up, death as the pack offers; a state with no clip says which clip stands in for it), crossfaded by an `AnimationMixer` stepped on the frame and **never on the fixed step**, so no simulation number can move. **Section 4.2 stands**: her rim and edge read the smoothed visibility on the new material, near-black at 0, lit at 100. *done-when:* a check sets `real`, drives the Shade through the states and reads the active clip per state and the 4.2 rim at visibility 0 and 100, then restores `classic` and reads the procedural figure back; every gameplay check and replay unchanged; a gallery (`npm run shot -- --pose all` under `?look=real`) goes to Josh - the pick of figure is his (D84).
- [x] **R2 (M)** *Done 2026-12-06, verified at `632e8d5`: the Warden on the male mannequin, the rifle GLB on `hand_r`.* *Split as R1 was (D140):* **R2a** (the Warden's attach on R1a's driver, the procedural rifle reparented to the hand bone in real, the flash at its muzzle, on the synthetic figure; *done 2026-12-06, `e58c603` + `955ba24` + the census row `fb3a5a3`*: cherry-picked from the worktree branch, its one `breathcensus.js` POSED row added, green on both maps first time in a browser - the flash lands **0.000m** from the muzzle against a 0.15m tolerance with the eye's placement **1.42m** away, so the control clause the build flagged as unmeasured holds with a wide margin; both breaks red their own clause and nothing else, and break (c) reds at exactly the 1.420m the green run reports as the eye's distance) and **R2b** (the real file; *done 2026-12-06, `d869a9f` + `e2e802e`: the muzzle 0.0000m from the geometry's barrel tip, the flash 0.000m from the muzzle*). The Warden on a CC0 rigged figure, behind the switch, the rifle on the hand bone and his muzzle flash at its muzzle. Reads orange at range (20.37). *done-when:* as R1, plus the flash's world position within a stated distance of the rifle model's muzzle in the aim state.
- [x] **R1c (S)** *Done 2026-12-06 (`dc5d47a`, fitted in `85cc364` + `57e3ecd`), verified at `632e8d5`.* The Shade's hood and the Warden's helmet on the real figures' `Head` bone, built from the procedural builders' own shapes (`hoodShape`, `helmetShape`) in each figure's body material, fitted on the head's width and crown, and held 0.0cm from the bone's seat through idle, crouch and aim.
- [x] **R1d (M)** *Done 2026-12-06 (`daaba7e`, with the lead's height-clause fix `1d7a0f4`), verified at `632e8d5`.* The real figures act: the Shade kneels (`Fixing_Kneeling`) while she plants, both flinch over their state's clip on a hit or a stun, the Warden reloads while `combat.weapon.reloading`, and at rest the Shade's rig keeps its world facing when the camera turns and eases after it. Clause (f) reports the Warden's post-shot yaw unjudged (**H173**).
- [x] **R1e (S)** *Done 2026-12-06 (`cf29858` + `632e8d5`), verified at `632e8d5`.* The real Warden kneels while his defuse progress rises; clause (g) leaves `resetRound(1)` behind so no later check inherits a planted charge.
- [x] **R3 (M)** *Done 2026-12-06 (`e570c35`): fog, ACES in post, a grade, every value back on classic; the route and vent checks green in real. The shadows are not harder - see R3b.* Fog, hard shadows and a grade, both maps, behind the switch. Fog that is felt and matched to each map's dark; the shadow-casting light(s) with hard edges at a stated map size; a darker, dirtier grade in `post.js`. Shadows and fog **off under `cheapPicture`** and for every check that reads no pixel (P28). *done-when:* a check sets `real` and reads the scene's fog, the shadow type and map size, and a pixel pair across a shadow edge (hard: the step within a stated number of pixels), then `classic` restores every value; the route-light and vent-contrast checks still green **in `real`** (darker is a mood, not permission to hide - 20.37); ms per frame before and after quoted in the entry (O7's number starts here).
- [x] **R3b (S)** *Done 2026-12-06 (the 17:00 run): the texel, not the filter. `Basic` plus a key map at `shadowMapScale` 2 of the live preset's, under `real` only, with `applyKeyShadowMap` in `quality.js` the one owner of that size so a quality change cannot stomp it. **The plant's shadow edge goes 15px to 5px** (yard 4px, classic 19px and 3px), ceiling set to a measured 8. Two bugs fixed in the build: `applyQuality` stomping the real look's map, and `dispose()` in the real look restoring the real-sized map. **Measured and left for R10:** `Basic` alone at 1024 reads 7px plant / 4px yard, so the doubled map is worth 2px on the plant and nothing on the yard - dropping to scale 1 is available if the depth pass costs minutes after the flip, and wants the ceiling at about 10. The frame cost is **declared unmeasured**: the only per-frame figures a subset gives are the quality probe's CPU medians, read in classic outside the check, which swung 4.80ms to 11.10ms on the plant on an unchanged tree.* Shadows that read **hard**, not merely not-soft: three r180 draws `PCFShadowMap` and `PCFSoftShadowMap` identically (R3 probed every `radius`), so the edge is the shadow map's texel - a finer map under `real`, a tighter key frustum, or `BasicShadowMap`, each with its frame cost quoted. With it, Josh's word on the darkness (D84): the plant's frames read mean luma 23-26 of 255 and the nearest vent mouth is 0.01 over its floor in real, so a darkening pass re-reads the vent check in real. *found by R3.*
- [x] **R4 (M)** *Done 2026-12-06 (`ec8b5ac` + `3e3fb2c`), verified at `632e8d5`: damaged concrete, painted concrete and rusty grate on the finishes' toon materials, gain-matched to the procedural grime's mean (ceiling 16, normalScale 0.35). `vent-low-north` sits at its floor in real (R10's line).* CC0 textures on the plant, behind the switch: concrete, steel, grating, grime, through the finish set's world-projected UVs (`mapmaterials.js`), so a 38m slab and a 1.5m crate wear the same grain. *done-when:* a check sets `real`, finds each finish's map is the manifest's texture, reads a textured surface's pixel variance above the procedural grime's, restores `classic`; the route-light and vent-contrast checks green in `real`. *blocked:* R0.
- [x] **R5 (M)** *Done 2026-12-06 with R4 (`ec8b5ac` + `3e3fb2c`), verified at `632e8d5`: corrugated steel on the containers, asphalt on the ground.* CC0 textures on the yard: corrugated container paint, wet asphalt, rust, as R4. *blocked:* R0.
- [x] **R6 (M)** *Done 2026-12-06 (`52d276f` + `c39a110`), verified at `632e8d5`: Poly Haven's crate and cabinet inside existing collision boxes, one InstancedMesh a kind; a solid any route names as a stage or edge stays procedural; nothing on either map is a drum, so `barrel_03` is committed and unused.* Props, both maps, behind the switch: CC0 drums, crates, pallets, cable drums, cabinets, cones, **drawn where a collision box already stands** (a model is a picture of a body, 20.37) or as decoration that collides with nothing and blocks no route, sightline or approach a check names. *done-when:* every collision, route, reach and Warden-ground check unchanged in `real`; a check that every prop's bounds sit inside its box or clear of every route and approach. *blocked:* R0.
- [x] **R6b (S)** *Done 2026-12-06 (`7aa623c`), verified at `632e8d5`.* The plant's four `server-rack-*` solids drawn as rows of four `utility_box_02` instances in the cabinets' InstancedMesh, so no draw call is added; the worst margin 5.0mm inside.
- [x] **R7 (S)** *Done 2026-12-06 (`d5a9e64` + `58755e2`), verified at `632e8d5`: Big Shoulders Stencil on the HUD, the menus and the briefing under a root class set only once the face has loaded; the Credits page was R0's.* The one font and the HUD and menus in it, behind the switch; the Credits page from R0. *blocked:* R0.
- [x] **R8 (M)** *Done 2026-12-06 (`b21e7bd`): the timed-move seed and the frame-rate boom; the boom's 2.5s recovery is kept and goes to Josh with R9.* Feel, presentation only: the camera eases where it snaps and animation crossfades are tuned so motion reads fluid. **No body number moves**: every shipped replay byte-identical (P23), every movement check unchanged. *done-when:* a check names each snap it removed and reads the camera's per-frame step under a stated bound through it, in `real`; replays and movement checks unchanged.
- [x] **R9 (M)** *Done 2026-12-06 (`7ca40a4`), verified at `632e8d5`, under `real` only: speed-up 16, brake 32, friction 8 (`CONFIG.shade.realFeel`) against classic's 42 / 42 / 11, after Josh's "just feels too stiff and fake" (D142). **The numbers are Josh's (D84) and provisional.** The replays were recorded in classic and re-record at the flip (P23).* Feel, the controller: acceleration, deceleration, turn and the landing - **Josh's numbers (D84)**, toward D139's "fluid, smooth, somewhat realistic". `groundAccel` 42 reaches a sprint in 0.15s today. Names the replay fixtures it will re-record in its brief, before the build (P23). *blocked:* Josh - what reads janky to him, the worst two.
- [x] **R10a (S)** **The flip's test groundwork, which is not Josh's (P31): every Block R check restores the look it found, and pixel reads hold the grain.** (a) The 27 hard-coded `setLook('classic')` in 12 test files (`cameraease`, `headgear`, `lookatmos`, `lookfont`, `mapprops`, `maptextures`, `realacts`, `realfeel`, `realshade`, `rigfigure`, `wardenreal`, `wardenrig`) restore the look the check found, and a snapshot of the procedural figure is taken in classic explicitly. (b) One harness guard fails a check that leaves the page in a different look from the one it found. (c) One harness hold of the grade's grain frame (`post.js` advances `gradeFrame` every render) for every check, so two grabs of an unchanged scene are byte-identical. Classic stays byte-identical. *done-when:* the Block R subset is green on both maps on a page opened in classic **and** on one opened in real, each check leaving the look it found; this header's "restores `classic` in a `finally`" and `src/look.js`'s header say "restores the look it found". **Done 2026-12-07 (Josh's morning session):** landed `7deefc6` + `3a9b5ab`, smoked at the merged tip (plain 36/36 both maps; real only the two breath censuses); PROGRESS, *R10a*. Its verify is the morning batch's.
- [x] **R10b (S)** *Done 2026-12-08 (the 17:00 run; no code, it is a diagnosis job):* the whole suite ran on a **real-booted page on both maps**, in the cloud (H178, D149), after failing twice on this PC. The yard read 302 checks twice; the plant's 320 were read as 298 from a run that crashed at check 298 and the remaining **22 green in a short run of their own**. **R10's declared list is three checks** — `a-grab-slides-the-drawn-body-up-into-the-hang-by-a-measured-amount` (both maps; the drawn feet 0.116m from the capsule's at grab frame 1 against a profile measured at 0m on the procedural figure, and its own detail says re-measure rather than widen), `lit-pools-and-dark-gaps-are-actually-contrasty` (plant; the hall 29.5 against the vault 30.7, so site A is darker than the Server Vault that Section 5 calls the darkest) and `the-yard-is-corrugated-wet-and-numbered` (yard; the container's grime *"is not on screen"*) — not the survey's fifty-two, because Block R's landed jobs shrank it from 20 reds in 296 checks (PC, 2026-12-07) to 2 in 298. **The late-run hold it could not explain is now its own job, R10-hold below**, and the pair of runs that sharpened it is in PROGRESS.* **Diagnosis, and nothing lands (P31):** the suite once per map on a page opened in real. Its reds become R10's declared list (P27) in place of the survey's estimate, and its minutes price the flip against P28's 120, with the verify at 103 at `632e8d5`. The PM's guess that the suite's query passthrough (`scripts/suite.mjs`, `QUERY`) can open the page in real is untested. *blocked:* nothing (R10a landed 2026-12-07). The next run with an idle suite. **Tried twice 2026-12-07, both crashed (exit 2) late in the plant's real-page run, on different checks at the same depth:** 09:36 after check 293 (601s held), 12:01 at check 296 (247s held). The first check alone is green on both pages (235s real, 113s plain), so a real page degrades late in a long run; R10's brief must find why (memory, programs, shadow maps growing). **The plant list from 296 of 319 (276 pass, 20 red) is in RUN-LOG.md's 12:01 line and PROGRESS (*R10b, the plant's partial list*)**; a crashed run keeps the verdicts it reached in `--details`. **The yard on a real page is done (2026-12-07 14:34): 277 pass, 24 red, four of them real problems** (PROGRESS, *R10b, the yard's list*), one new: `the-warden-never-leaves-its-ground` draws 133 values from the simulation's stream under a live AI and the AI never enters DEFEND. **The real plant page holds its main thread in warm-up: 5 of the last 7 real plant runs on `af2f857`** (frames 33-49, 240-600s with no heartbeat answered, four of them alone on the machine; single warm-up frames there already cost 4-29s), none on the yard or a plain page. The warm-up runs before the subset applies (`scripts/suite.mjs` 490-509), so no check causes it (a bisection by subset on 2026-12-07 was void). **Next: a probe, not a suite:** the real plant page through warm-up under the DevTools Protocol's profiler, or `Debugger.pause` once the heartbeat stops, to say where the main thread is (a loop, or a program compile for a late-drawing material: the plant has 17 lights to the yard's 11). Still owed behind it: the plant's last 23 checks on a real page. **The hold's mechanism is measured (2026-12-07, the 17:00 run; PROGRESS, *R10b, the real plant's warm-up hold*): the JS thread is not computing, it is blocked on the GPU process.** `renderFrame` returns in 5-27ms because it only queues the GL commands; a real plant frame then takes about **1.43s** of software-GL rasterising (measured by a 1x1 `readPixels` after every frame, 1,400-1,460ms every frame), Chrome's command buffer fills after about sixteen frames, and the thread blocks until it drains - 16 x 1.43s = 22.9s, the 23s stall at warm-up frame 32 on two passes. **A compile and an upload are ruled out:** programs (63), textures (40), geometries (636) and the draw counts are flat across all sixty frames. Classic is the same shape, smaller (33.7s over sixty; the real look draws about 34x the triangles for about 1.5x the warm-up). **Still open here:** why the GPU process goes from 1.43s a frame to 240s or more (next measurement: `Browser.getProcessInfo` or a process-CPU sample beside the heartbeat, which separates a busy GPU process from an idle one), and the plant's last 23 checks on a real page. The legibility fix - a `readPixels` to bound the warm-up's stalls - is **H176**, not this job. **Also for R10:** the floor's colour differs by how the page opened (real-booted `d3f0ff`, classic-booted then switched `3d4247`, since `maptextures.js` dresses a switched page only once its textures load), so a check that switches the look mid-page measures the real look without its floor photographs.
- [x] **R10c (S)** *Done 2026-12-07 (`30fb915` `cc9482e` `2978541` `5eb4243`), Josh's evening sitting:* the shadow-map checks read the key's map through `keyShadowMapSize()` (`src/quality.js`, the one owner, **598 of 600**); post's centre clause measures the vignette against the graded frame (the real grade, not the vignette, darkens the middle); the key-from-behind wall counts what the key adds over a key-off draw. Green on both maps, classic- and real-booted.
- [x] **R10d (S)** *Plant half done 2026-12-08 (the 02:00 run, `7ae7db5` + `6f3c0d6`).* The real look's lamps **brighter and tighter**: the first landing failed because a lamp scaled by intensity alone widens its pool as much as it brightens it, so the bays' x3 lit a route's surround as much as its strip. `setLamps` now sets intensity, reach (`pointDistanceScale`, `pointDistanceScaleByTag`) and fall-off (`pointDecayByTag`) per lamp, each lamp's classic `distance` and `decay` cached so a second `toReal()` cannot compound. Green on both maps, classic- and real-booted: real plant pools A 38.7 / B 31.6 / C 30.7 over ambients 11.8 / 9.9 / 15.0, the vault still darkest; `lip-bay` contrast **0.52** (was 0.45, bound 0.5); the wall's row 200 swings **4.3x** (bound 2.5x). **The plant's real shot mean is 31.55, inside D141's 30-35** - so the brightness question that was with Josh is closed by the re-tune and needs no answer. Stand eye 20.2 (band 19.5-24, 0.8 off the floor - a margin to watch). The break (`pointDistanceScale` 1) reds the new reach clause and `lip-bay` back to 0.45, which is the proof the reach is what fixed it. One judgement call recorded as **D148** (a flat lamp in the bay). *Done at `6f3c0d6`.*
- [x] **R10d-y (S)** *Done 2026-12-08 (Josh's morning sitting, `8518d4c`, verified at `9f5f104`):* the yard's warm floodlight key and lower sky land (`keyColor` `0xffe6bd`, `hemisphereScale` 0.35, `fillScale` 0.4, `pointScale` 1.8, `pointDistanceScale` 0.7), with `the-yard-is-floodlit-from-masts-at-night` and `the-yard-is-dark-between-its-pools` green on a real yard page. The edge scan's fault was the **step's depth**, not the key's tint (held at classic's colour the real yard still read 7px over a 7.1-luma step against classic's 13): `lookatmos.js` now reads the edge on **key-on minus key-off, both ungraded, in both looks** (R10c's wall pattern), no bound moved - real 6px plant / 8px yard against `REAL_EDGE_HARD` 8, classic 22 / 11. **The real yard sits on its bound (8 of 8).** Breaks: key back to `0xb4ccff` reds floodlit-masts; the `finally` dropped reds the stand search. D151.
- [x] **R10e (S)** *Finishes done 2026-12-07 (`c2eb2e6`):* the finish and grain clauses read the real dressing (`dressingOf` in `maptextures.js`). **R10e-b done 2026-12-08** (the 02:00 run, `2e8d422`): `the-yard-wears-its-decals-on-its-faces-in-two-draw-calls` was red on a real yard page (`oil-store-west` 7.5 -> 6.9, a 9.3% fall against the 10% bound) because the real grade's black lift floors every pixel at about 6.6, not because the stain failed to darken. Both decal checks now read their hidden and shown frames through `ungraded()` with the composite's `gradeAmount` at 0, restored in a `finally`, and a new clause reds if the grade is not put back. No bound moved; classic's readings are identical with and without the commit. Ungraded, `oil-store-west` falls 1.4 -> 0.3 (78%). Green on all four pages, both breaks red their own clause. The decal-atlas gamma stays dropped.
- [x] **R10f (S)** *Done 2026-12-07 (`e22b3df` `0ed0308`):* the procedural figure's checks and the two breath censuses' probes run in classic (`src/tests/classicpin.js`) until R11; green on both pages.
- [x] **R10g (S)** *Done 2026-12-07 (`af62793`):* the warden-ground hunt ends at the AI's first SEARCH, capped at 20s; the 133 draws were the Shade's real feel changing the hunt, not a stream leak (D147). The K-block neighbours on a real page are owed.
- [x] **R10h (S)** *Done 2026-12-08 (Josh's morning sitting, `614b29f` on `job/R10h-b`, verified at `9f5f104`):* R9's movement in three checks - fixtures play in their recorded look (`replays.js`), `EYE_MOVES` per look (`poseeye.js`), the sprint kick read at onset + `EASE_IN` (`sprintfov.js`: classic exactly its old 0.25s, real 0.417s). Green on all four pages; each of the three breaks reds its own check on the real yard (the fixture's look ignored: *"yard.json ended elsewhere"*; `EYE_MOVES` collapsed: *"sprint FL/FR 0.55m ... not declared"*; the fixed 0.25s: *"read a lens that had not moved"*). The plant's real page held in warm-up for all three break runs while H177's probes drew beside them, so the breaks were read on the yard.
- [ ] **R10 prep** on `job/R10-prep` (not to land before every R10 sub-job and a verify): `4357ab6` splits `quality.js` (key shadow map into `src/keyshadow.js`, 598 -> 565), `4b78d27` makes `cheapPicture` own the real key map with clause (g) in `cheappicture.js`, `5f4597d` is the flip itself (`DEFAULT_LOOK = 'real'`). Unproved; conflicts with R10d in `lookatmos.js`.
- [x] **R10-sd (S)** *Done 2026-12-08 (Josh's morning sitting, `70defa4`, verified at `9f5f104`):* `the-shade-visibly-dims-with-the-meter` reads the body through `ungraded()` and its dark end as a **share of the same body at meter 100** on that page, bound 0.55 - ungraded alone still read 108.2 on the real plant (R14's fill holds her up). Classic 0.38 both maps (stricter than the old absolute 90), real plant 0.49, real yard 0.40; classic's luma series unchanged. A put-back clause for `gradeAmount`. Breaks: the body held at full brightness reds at 94%; the `finally` in `ungraded` dropped reds *"the grade was left at 0, found at 1"* (proved in the cloud). `visual.js` is at **599 of 600**. D150 (the hidden Shade is 108 of 255 on the real plant - a styling fact for Josh).
- [ ] **R10 (M)** The flip: `real` becomes the default, with the declared list of checks to rewrite or retire written in the brief before the build (P27). *blocked:* R10b's list, **and R12 landed with its wall fix**: a probe on `3a9b5ab` (2026-12-07) found the real Shade's head and hood 0.13-0.14m inside the lip's block at the hang on the live real look, without R12 (the stand-in ClimbUp_1m held on its first frame leans her in; classic reads 0 vertices inside), so a flip before R12-fixed makes that the default. **D143 decided 2026-12-07: flip it as it plays now** (Josh's word given, P31's condition met); R1, R2 and R3 are verified at `632e8d5`. **Split on R10b's list before it is taken** (D79): 24 rewrites and 28 re-measures make it an L, and the survey's draft list is in PROGRESS (*R10's declared list, drafted*, 2026-12-06). **`vent-low-north` sits at its floor in real** (duct 0.25, interior 0.26 after R4; **0.24-0.25 against the 0.25 floor after R14's lighter fill**, its surround 129 against classic's 65), so `legibility` is on the re-measure list and the flip fixes that mouth, not its floor. **R3b found the cost of the flip (2026-12-06):** `cheapPicture` cuts the buffer and turns post off and **never touches the shadow map**, so what keeps a pixel-free check off the real look's finer shadow map today is only that the look defaults to classic. The day `real` becomes the default, every `cheapPicture` check draws a full-size depth pass at the scaled map size - against a verify already at 99 minutes of P28's 120. So R10's brief either folds the shadow map into `cheapPicture` or states the measured minutes it costs, before the flip and not after; and `src/tests/map.js` and `src/tests/quality.js` both assert the key's map equals the preset, which holds only in classic and so is on R10's declared list. **2026-12-08: R12 landed with its wall fix (verified at `9f5f104`), so that half of the block is met; R10h, R10d-y and R10-sd are done too.** Left before the flip: R10b's plant tail (the last 23 checks on a real page), the bench, and the brief's declared list. **Split 2026-12-08 by the lead (D79, and this entry's own instruction) into R10-cheap, R10-list and R10-flip below, each with its own done-when; this entry is the umbrella and lands nothing itself.** The split is the one the three preconditions already named - the cost of the flip, the declared list, and the one-line change - so no piece is new work and nothing in it is Josh's (D143 gave the flip his word).
- [x] **R10-cheap (M)** *Done 2026-12-08 (the 17:00 run, `646c5fd`, merged at `da74680`):* `setShadowMap`, `applyKeyShadowMap` and `keyShadowMapSize` move out of `src/quality.js` (598 -> 565) into `src/keyshadow.js` (71), and `harness.cheapPicture` folds the real look's `shadowMapScale` out for the scope and puts back what it found in a `finally`. `base` became required when the owner moved, so a caller that omits it sizes the real map from `NaN`; the new clause in `each-quality-preset-changes-what-a-frame-costs` reads the live map against the one owner **in both looks** and catches exactly that. Proved entirely in the cloud (H178, D149): 34 of 34 prefixes green on the plant in both looks, 33 of 34 on the yard, 0 console errors; break 1 reds clause (g) (*"the scope did not fold the scale out"*), break 2 reds the new clause (*"left low's key map at NaN, not 1024"*) and three neighbours with it, a GL error among them. `src/tests/quality.js` is at **576** of 600 — split it before the next addition.* **Split out of R10 by the lead, 2026-12-08 (D79), and the flip's one cost precondition.** R3b measured it: `cheapPicture` cuts the buffer and turns post off and **never touches the shadow map**, so the day `real` is the default every pixel-free check draws a full-size depth pass at the doubled map size, against a verify already at 97 minutes of P28's 120. R10's entry says this is answered *before* the flip and not after. The design is two commits on the abandoned `job/R10-prep`: `4357ab6` moves `setShadowMap`, `applyKeyShadowMap` and `keyShadowMapSize` out of `src/quality.js` (598 of 600) into `src/keyshadow.js`, and `4b78d27` has `harness.cheapPicture` fold the real look's `shadowMapScale` out for the scope's length and make it again in the `finally`, with clause (g) of `the-cheap-picture-scope-cuts-the-buffer-...` reading the map inside the scope and after it. Both conflict with the landed tip in `src/quality.js` and `src/tests/map.js` (R10c, R10d, R10d-y, R10e and R10-sd have all landed in that region), so they are reworked, not cherry-picked clean. **The hazard it must hold:** `keyshadow.js` cannot import `quality.js`, so `base` loses its default and becomes required, and a caller that forgets it sizes the real look's map from `NaN` in silence - `src/lookatmos.js` twice and `src/tests/map.js` once are such callers in the landed tree. *done-when:* the two commits' intent is on the tip with every caller passing a base; clause (g) holds the fold in the real look; `each-quality-preset-changes-what-a-frame-costs` reads the live map against the one owner **in both looks**, the look handed back in a `finally`; no bound moved and `config.js` untouched; a break that drops the `setKeyShadowCheap(true, ...)` line reds (g), and a break that drops a base argument in `lookatmos.js` reds the both-looks clause. *blocked:* nothing. **Dispatched 2026-12-08, the 17:00 run.**
- [x] **R10-list (M)** **Landed locally and UNVERIFIED** (Josh paused the sitting at 02:42Z, 2026-12-09, before any verify): on the local `phases-14-45` and on `origin/job/overnight-1209`, not live. *Done 2026-12-09 (Josh's overnight sitting; `a26ce84` `4037f55` `164c5d5` from `job/R10-list-b/-a/-c`; PROGRESS, *R10-list*):* the three reds were three causes - (a) the grab slide is R8's design, so real reads its own measured table and R8's hand-back; (b) lit-pools was a **test leak** (`light-break-invalidates-the-cache` restored site A's lamp to classic strength on a real page), fixed with a clause; (c) the yard's container face had left bay A's real pool, so bay A reaches 0.9 (D155). Each proved in the cloud with two breaks caught; the full real-page suite at the merged tip runs with cycle 1. **Split out of R10 by the lead, 2026-12-08 (D79).** The declared list worked: every check R10b's two real-page lists name is rewritten to hold in both looks or retired with its reason, and the list in the brief is the measured one and not the survey's estimate (P27). *done-when:* the full suite on a real-booted page is green on both maps but for checks the list declares retired, each with a line saying why; no bound moved; every rewrite is a check that still reds on a break of the thing it reads. *blocked:* **nothing — R10b closed 2026-12-08 and the list came in at three checks**, so this is an **S** and needs no further split: the grab-slide profile re-measured on the real figure (its detail says re-measured, not widened, because PLAYTEST.md and D72 quote the numbers to a human), the plant's site A lit so it beats the Server Vault that Section 5 calls the darkest (D148 keeps the legibility rule and fixes the look to meet it), and the yard container's grime brought on screen. The 22 checks the crash never reached are **all green on a real plant page** (2026-12-08), so nothing is hiding behind them.
- [ ] **R10-flip (S)** **Split out of R10 by the lead, 2026-12-08 (D79):** the flip itself and nothing else, `DEFAULT_LOOK = 'real'` (`5f4597d` on `job/R10-prep` is the one-line change, reworked onto whatever tip it lands on). *done-when:* the default page boots real, `?look=classic` still brings classic back whole (byte-identical where P27 says so), and a full verify is green inside P28's 120 minutes. *blocked:* **R10-list** and **R10-hold** — R10-cheap landed and the bench ran on 2026-12-08. **R10-hold is the hard one, and it is new:** the verify opens plain pages, so the day `real` is the default a plain page *is* a real page and the verify becomes two 320-check runs of the configuration that has now held four times (PC checks 293 and 296, cloud 298 twice). **So the flip cannot be verified as the verify is shaped today.** There is a known way through — one map a run with `--stall 600`, which passed the real plant in 640s on 2026-12-08 — but the shape of a verify is P2's and P28's, so **take this to the PM before the flip is built** (P30.7: the verify count or schedule of a run or sitting). D143 has Josh's word for the flip itself; nothing here is his to decide again.
- [~] **R10-hold (M)** *In progress 2026-12-09, paused by Josh at 02:42Z. The instrument is on `origin/job/R10-hold` (`9d9780c` + `6d01741`, unlanded): `src/ui/resourcecount.js` writes `res` (GL objects by type, three's `info`, heap, DOM, canvases, and `st`, the renderer's state) into `--details` after every check, the watchdog adds the GPU process's CPU to a stall line, `tools/resgrowth.mjs` reads it. **Found, whole suite at `9d9780c` in the cloud:** nothing runs away - programs, textures, geometries, heap, DOM flat or falling; GL buffers +5,100 and VAOs +3,000 (most at `every-menu-card-is-baked-at-one-quality-level` and the lost-context check) **and classic grows the same and completes 320**. What differs is time: `a-blast-shakes-the-camera-...` is **30s fresh and 237s at index 298**, the last 25 real checks run 2.9x classic against 1.0-1.5x earlier, and the stall line reads *"the GPU process used 922.6s of CPU in the 240s the beat stood still"* - saturated, not waiting. So a **state** an earlier check leaves makes late real frames dear (the lamp leak's shape, R10-list (b)). **Resume from:** collect `test/r10hold-state-1209` (the whole suite at `6d01741`, plant, both looks: `resgrowth.mjs` prints every `st.*` change with the check that made it) and the prefix bisection `test/r10hold-p{150,200,250,275}-1209` (the first N plant checks then a-blast; a-blast's `ms` in each says where it turns slow), all still on origin for 7 days; or re-send. The `.catch(() => null)` red the first commit caused is fixed in `6d01741`.* **The real plant holds the main thread late in a long run, and it is not the look, the machine or the check.** Filed 2026-12-08 by the 17:00 run, out of R10b. Four deaths, all the same shape — *"the heartbeat stood still for 240s on map plant, run 1; the check in flight was `a-blast-shakes-the-camera-by-its-distance-and-ends-on-exactly-zero` (298/320, phase running); the page answered 0 of 24 heartbeat reads; the main thread was held"* — at checks 293 and 296 on this PC (Windows, Chrome 157, a GTX 1060 under ANGLE) and twice at 298 in the cloud (Ubuntu, Chrome 158, four vCPU of SwiftShader). **The machine, its driver, its OS and its Chrome are ruled out.** **Two things are measured dead and must not be tried again:** a program compile or a texture upload (R10b, 2026-12-07: programs 63, textures 40, geometries 636 and the draw counts flat across sixty warm-up frames), and **the doubled shadow map under `cheapPicture`** (this run: the same suite on the same page with R10-cheap's fold in died at the same check at the same index, so H171's unexplained 46-52 seconds and this hold are **not** one problem). **The one new fact, and the sharpest the record has:** that same check **passes in a 22-check run on the same page and commit** (413s, green) and hangs at index 298 of 320. So it is accumulation over a long run and not the check or the page. *done-when:* the resource that grows is named by a reading taken **at depth** — programs, textures, geometries, render targets and the JS heap read at checks 50, 150, 250 and 290 of one real plant run, which is where nobody has looked, rather than across warm-up frames, which is where R10b did — and either the growth is fixed or a check holds the bound it must stay under; and a real-booted plant page completes a full 320-check run with the default `--stall`. *blocked:* nothing. **It blocks R10-flip** (see there), and the verify's own shape is the PM's call, not this job's.
- [ ] **R11 (S/M)** The procedural figure deleted - `parts.js`, the hulls, `skeleton.js` and the checks that asserted them, and `look.js` with it - within two runs of R10's verify (P27). *blocked:* R10. **Not a deletion (2026-12-07):** the procedural mesh is the body host the rigs hang from, its limb groups drive the ragdoll R13 copies onto bones, detection writes the meter through its materials, and about 41 test modules read it. **Split into R11a-e by the plan in PROGRESS (*R11's plan*):** a body host, a rig-native ragdoll, the pose writes retired, the figure and its checks deleted, then `look.js` and classic's dressing. Three judgement calls there, one Josh's (whether the Warden-vs-Shade silhouette check survives on the rig).
- [x] **R12 (M)** *Done 2026-12-08 (Josh's morning sitting, `1e7eb49` on `job/R12`, verified at `9f5f104`):* climb IK on the new rig, hands on the lip through grab, hang and pull-up, and the drawn body clear of the wall. `fa753ad`'s leg rise (`Math.min(legUp, cfg.hold.most)`, the `(1 - hold / weight)` factor dropped) cleared the one bad frame: **(e) 0.005m at the pull-up** (was 0.041 on `ball_r`, frame 94), (a) palms within 0.008m at every phase, weight 1 to 36% of the pull-up, (f) elbows 168.5 / 168.5. Green on all four pages. Breaks: the proportional rise back reds (e) at exactly 0.041m / 164 vertices / frame 94 (on the PC and in the cloud); the hands off from the first pull-up frame reds (a) 0.32m; `pick = Math.max` reds (f) 157.4 degrees. Josh's grab / hang / pull-up frames sent 2026-12-08.
- [x] **R13 (S)** Was O5: the ragdoll on the new rig (J3 bone-driven). *blocked:* R1b, R2b verified (met; P31). Behind the switch: no body number moves, the replays stay byte-identical, and the check restores the look it found. **Done 2026-12-07 (Josh's morning session), awaiting the 17:00 gate:** landed `7cd4fb4` `6aeb790` `380a211` `4017207` `cb49e41` (from `job/R13` `c722582`). (b): the 1e-4 miss was `angleTo` on non-unit quaternions (the mixer's blends leave bones up to 3.7e-4 off unit length); the rig freezes its bones unit and the check measures unit angles, bound unchanged. (e): a game bug, the Warden's ragdoll turned the opposite limb (his file's `_l` bones hang at the mesh's +x); `look.realWarden.ragdollBones` maps by side. Smoke at `cb49e41`: plain 33/33 both maps; real only the two breath censuses. PROGRESS, *R13*. **Eye it:** the Warden's rifle is on `hand_r`, at his mesh -x.
- [x] **R14 (S)** *Done 2026-12-07 (the 17:00 run): `4c0fc02` `47dd57a` `6d8ace5` `e11cbba` `db6d785`, cherry-picked from `job/R14` `f962fc4`; PROGRESS, *R14*. The darkened crate is D144 (Provisional). Verified at `686a561` (exit 0, plant 318/1/10 and yard 300/1/28 on both runs, flaky empty).* **The plant's real look a little lighter (D141, Josh: option 2): about 30-35 mean luma, from 23-26.** The darks stay dark but stop crushing: cover, edges and the far side of a room read without a lamp on them, and the vent mouths come back off their floor. Lever: the real look's plant fill (`lookAtmosphere.plant` `hemisphereScale` / `fillScale`, and `fogDensity` if needed), not the key, so the hard shadow edge stays (R3b). The yard is unchanged. *done-when:* a clause of `the-real-look-is-foggy-hard-shadowed-and-graded-and-classic-comes-back` reads the plant's real frame's mean luma inside 30-35 from a fixed eye and reds outside it; the R3 shadow-edge clause and `legibility` (`vent-low-north` included) are green in real, no bound loosened; classic byte-identical. *blocked:* nothing. **Built and reverted 2026-12-07:** `job/R14` `ce79a32` (fill 12/16; the shot eyes 24.1 -> 32.9, frames with Josh) reds two checks on a real-booted plant page: the R3 check's shadow edge reads 127px (green on a classic-booted page) and `vent-low-north` 0.24 < 0.25 (its surround 132). **Landed 2026-12-07 at 17:13 from `job/R14` `f962fc4`, proved and smoked at its own tip** (the merged tip's code is byte-identical to it, so that smoke is this tip's). `87e0256` + `f962fc4`: `edgeWidth` walks the 10% and 90% points out from the steepest point (a walk in from the far end tripped on a bump of the textured floor 100px early: 127px for an edge that rises 12 -> 23 in 8); the plateaus stay means (a median read the yard's step as 3.3, under `MIN_STEP` 4). `5befa79`: `lookTextures.dim: { plant: { 'stack-hall-mid': 0.12 } }`, the crate under the north duct darkened in real only (the lead's styling call, provisional; frames with Josh), `vent-low-north (from)` 0.24 -> 0.41, the other eight mouths unchanged. Readings: edge real / classic, plant 3 / 20px real-booted and 5 / 20 classic-booted, yard 6 / 4 and 5 / 4; plant mean luma 20.8 and 22.2 at the stand (band 19.5-24), shot eyes mean 32.8; R3b's breaks 15px and 10px on the plant. The yard's edge clause never caught the map-size break (its size clause does), before R14 or after. **Smoke at `f962fc4`** (R14's checks, neighbours and the census set, both maps): plain 30/0 and 29/0; real only `exactly-one-shadow-caster` (look-dependent, R10b's list) and the two breath censuses. Land it by merging `job/R14`; its code at the merged tip is `f962fc4`'s while `phases-14-45` has moved by record commits only.
- [~] **R15 (M)** *WIP on `origin/job/R15` `b4ffaa5` (2026-12-09, paused by Josh at 02:42Z): `src/mapdressing.js` + `src/mapdressingplan.js` + check `the-real-look-dresses-the-maps-without-touching-a-route-or-a-read`; plant 343 instances in 7 kinds, yard 262 in 6; probe-green on real pages and both breaks red on the PC. **Resume from:** collect `test/r15-full-1209` (the whole suite at `b4ffaa5`, both maps, both looks; GitHub keeps it 7 days) and `test/r15-b1-1209`, `test/r15-b2-1209` with `node tools/cloud/collect.mjs --name <name> --out <dir>`, or re-send them; then the census set, land and smoke. Frames: `r15-*.png` in the 2026-12-09 scratchpad (not sent to Josh).* **Set dressing that collides with nothing, under the real look only** (Josh, 2026-12-09 02:01Z, through the coordinator: styling, assets and additions beside R10; the lead's styling detail under D146, provisional, frames to Josh). Procedural, instanced, no new download (D139's downloads are Josh's by name, source and size): on the plant, pipe and conduit runs and cable trays on walls and under ceilings, a fixture drawn at each existing lamp, hazard and sign plates on faces, papers and small flat clutter on floors; on the yard, cable runs on the fence and masts, fixtures at the mast lamps, sign plates and hazard markings on containers and kerbs, flat debris and tyre marks on the ground. Every piece is **flush to a solid face** (behind it a solid within a stated depth, in front of it clear) or flat on a floor, and **clear of every route, stage, edge and approach** `map.routes` names, of every site's sample spot and of every pixel spot a check reads; nothing casts a shadow; one InstancedMesh a kind; classic byte-identical (P27). *done-when:* a check sets `real` and reads every dressing instance's bounds against the collision boxes (flush or on a floor, never inside a box's walkable volume, never floating) and against every route, approach and sample spot (clear), counts the draw calls it adds (one a kind, under a stated total) and that the shadow caster is still exactly one, then restores the look it found and finds no dressing drawn in classic; a break that moves one instance into a route's approach reds it, and a break that leaves it drawn in classic reds the restore clause; every real-page check green on both maps (cloud full run). *blocked:* nothing.
- [~] **R16 (M)** *WIP on `origin/job/R16` `236d717` (on `22fe5ea`; paused 02:42Z): colour zones from bone weights (`src/entities/rigclothes.js`), check `the-real-figures-wear-clothes-painted-from-their-bones`; the Warden's vest `0xb83a08` after `0xf07a25` read as bare skin under ACES (D154 guardrail). `22fe5ea` proved in the cloud (42/42 on four pages, both breaks caught); `236d717` changed the vest and the check's hue test to sRGB and is **not yet proved**. **Resume from:** collect or re-send `test/r16v2-proof-1209`, `test/r16v2-b1-1209`, `test/r16v2-b2-1209`; then land, smoke, and send Josh `r16-*` frames.* **The real figures dressed: clothing and gear on the bare mannequins** (Josh, 2026-12-09, as R15; the lead's styling detail under D146 and D84's styling line, provisional, frames to Josh before it lands live). Procedural, on the existing rigs and nothing new downloaded: the Shade in a dark jacket, trousers, boots and gloves, the Warden in a work uniform with his orange vest so he still reads orange at range (20.37) - as **colour zones painted from each vertex's bone weights** onto the mannequin's own skinned geometry (so the silhouette, the skinning and every pose are unchanged) plus, where a shape is wanted, rigid pieces on bones as R1c's hood and helmet are (a vest shell on the Warden's spine, a belt). **Section 4.2 holds:** the Shade's rim and body still dim with the meter (`the-shade-visibly-dims-with-the-meter`'s share, D150), and the Warden keeps his feel (D147; nothing moves but paint). *done-when:* a check sets `real` and reads, per figure, the zone each named bone's vertices are painted (hands gloved, feet booted, torso jacketed / vested), that the figure's silhouette coverage from the gallery eyes is within a stated share of the bare figure's, that the Warden's body reads orange at range by the same read the existing orange check uses, and that the Shade at meter 0 is still under 0.55 of herself at 100; restores the look it found; classic byte-identical; a break that paints the Warden's vest grey reds the orange clause, a break that skips the zone pass reds the zone clause. *blocked:* nothing.
- [~] **R17 (S)** *WIP on `origin/job/R17` `846eb9e` (paused 02:42Z): `src/lightshafts.js`, check `the-real-look-draws-a-shaft-under-each-lamp-and-a-dead-lamp-has-none`, opacity 0.06 unmeasured; the PC probe for frames and frame cost was stopped mid-run. **Resume from:** collect or re-send `test/r17-proof-1209` (with every pixel neighbour), `test/r17-b1-1209`, `test/r17-b2-1209`; measure the opacity and frame cost; frames.* **Light shafts in the fog, under the real look only** (Josh, 2026-12-09, as R15; the lead's styling detail under D146). A faint additive cone under each lamp the real look draws, depth-tested, no depth write, no shadow, one InstancedMesh a map, scaled to the lamp's real reach and gone when the lamp is shot out (a broken lamp's shaft is 0, as its light is). *done-when:* a check sets `real`, reads one shaft per unbroken lamp at the lamp's position and reach, breaks a lamp and reads its shaft gone, reads the frame's mean luma at a fixed eye inside D141's band and every lit-pool, vent and route-light check unchanged on a real page, restores the look it found; classic byte-identical; a break that leaves a broken lamp's shaft lit reds it. *blocked:* nothing; after R15 lands (both add real-only instanced meshes to the same scenes).
- [~] **R18 (S)** **Landed locally and UNVERIFIED** (Josh paused the sitting at 02:42Z, 2026-12-09, before any verify): on the local `phases-14-45` and on `origin/job/overnight-1209`, not live. *The prep half done 2026-12-09 (`534505c` from `job/R18-prep` `eeb9d71`): `npm run bench -- --query look=real` opens real pages, writes `query` into the record and `bench/<date>-look-real.json`; the FLAGS census holds the flag (both breaks caught in the cloud). Resume from: the bench itself on the PC, quiet, after R15 and R16 land.* **The real look benched on this PC's GTX 1060** (Josh, 2026-12-09 02:02Z, through the coordinator: will it keep running fine in the browser as the real look and new assets go in). `npm run bench` on a real page, both maps, every quality level, after R15 and R16 land; the worst viewpoint-sweep median against the 8.33ms ceiling, beside 2026-12-08's plain-page bench (worst 6.10ms). PC only, never beside a suite. *done-when:* `bench/<date>-real.json` written, the numbers in PROGRESS and in the sitting's summary; a median over the ceiling is a job for the lead, not a bound moved. If `bench.mjs` cannot open a real page, the flag that lets it is this job's (with its `FLAGS` row). *blocked:* R15, R16 landed (or benched from their job tip).
- [x] **R19 (S)** **Landed locally and UNVERIFIED** (Josh paused the sitting at 02:42Z, 2026-12-09, before any verify): on the local `phases-14-45` and on `origin/job/overnight-1209`, not live. *Done 2026-12-09 (Josh's overnight sitting; `7c9e16b` + `6b02a3a` from `job/R19` `832c67c`; PROGRESS, *R19*):* a real page on either map fetches all 35 manifest files, 22,212,696 bytes; held under 23 MiB a map by its own rule, and the reader must see every preloaded path. Both breaks caught in the cloud. The waste it found is R20. **What a fresh real page downloads, per map, and a bound on it** (Josh, 2026-12-09, as R18). R0's check already caps the manifest's total (`capBytes`, 40 MiB) and holds every fetched asset to a manifest path; nothing holds what one map's real page actually fetches. *done-when:* a check on a real page reads Resource Timing for every `assets/` request since load (`transferSize`, falling back to `encodedBodySize`, then the manifest's bytes) and asserts the total per map under a stated bound set from the measurement with room for R15-R17 and nothing more (its derivation in the comment), reporting the reading per map and per kind (models, textures, fonts); on a classic page it reads what classic fetches and reports it; a break that adds an unused asset fetch to the real dressing reds it. *blocked:* nothing.
- [x] **R20 (S)** **Landed locally and UNVERIFIED** (Josh paused the sitting at 02:42Z, 2026-12-09, before any verify): on the local `phases-14-45` and on `origin/job/overnight-1209`, not live. *Done 2026-12-09 (`30eaea6` from `job/R20` `7a572e8`):* the real preload is the figures plus the booted map's surfaces and the props its solids draw; a real page now fetches **plant 12,596,406 bytes in 21 files, yard 13,868,582 in 16** (from 22,212,696 and 35 each), bounds 14 / 15 MiB by R19's rule; a clause names any fetched file the map does not draw. Proved in the cloud: 45/45 plant and 48/48 yard on both looks; the other map's surfaces preloaded and the barrel preloaded each red it (`CAUGHT`). **A real page fetches its own map's files and nothing else.** Found by R19's first reading (2026-12-09, cloud, `d3e2223`): a real page on **either** map fetches **all 35** manifest files, 22,212,696 bytes - both maps' textures and `barrel_03`, which nothing draws (R6). The real look's preload (`assets.js` `REAL_LOOK_ASSETS` / `assetsReady`, and what `maptextures.js` and `mapprops.js` push onto it) is narrowed to the figures, the font, and the surfaces and props the **booted map** draws; a map change (pause menu, main menu card) loads the next map's files before its dressing is applied, through the same settle promise the checks already await. No file is deleted from `assets/` (the manifest and CREDITS stay whole). *done-when:* R19's check reads each map's real page under a bound re-measured by its own rule (next MiB up, plus one) and lower than 23 MiB, and its preload clause green; `every-asset-is-listed-credited-cc0-and-sized-and-the-page-fetches-no-other`, `the-real-look-dresses-each-map-in-its-textures-and-classic-takes-them-off` and `the-real-look-draws-each-prop-inside-a-box-that-was-already-there` green on both maps, real- and classic-booted; a real page that changes map dresses the new map in its own textures (a clause); a break that preloads the other map's surfaces reds R19's bound. *blocked:* R19 landed.

## Block H — friends can play it

Hosting is GitHub Pages (D50). Two jobs wait on **D51** — the repo's URL and
one setting only Josh can click; everything else here proceeds.

- [x] **H1 (S)** The remote. — done 2026-09-27, under Done.
- [x] **H2 (M)** GitHub Pages from the working branch. — done 2026-09-27, under Done.
- [x] **H3 (S)** A version you can see. — done 2026-09-27, under Done. **There
  is no deploy workflow and cannot be one from here** (H2: the CLI token has no
  `workflow` scope), so the commit carries the stamp and the *host* decides
  `dev`: **D52**.
- [x] **H4 (M)** Boot. — done 2026-09-27, under Done. Both halves of the
  done-when met; the WebGL2 test is `createRenderer()` returning null rather
  than a `getContext` probe, and why is **D53**.
- [x] **H5 (M)** The main menu. — done 2026-09-28, under Done. The card
  per map is rendered from the map at boot and the bake has a cut in it
  (`DRAWN_SLICES`); the look is **D55** and the role row raised **D56**.
- [x] **H6 (M)** The first-run tutorial. — done 2026-09-28, under Done. The
  "once per browser" half is a flag `SETTINGS.tutorialSeen`; **H7** is what
  makes it survive a reload, and nothing about the chain changes when it does.
- [x] **H7 (S)** Settings persist. — done 2026-09-28, under Done. What is
  kept and the one thing that is not are **D57**.
- [x] **H8 (M)** Rebinding in the settings menu. — done 2026-09-28, under
  Done. What a rebind does to the key it replaces and to a key already
  taken is **D58**; **H19** is the keymap surviving a reload.
- [x] **H9 (S)** Look and camera settings. — done 2026-09-29, under Done.
  The FOV range, the absolute ADS narrowing and the head-bob shipping off are
  **D59**; **H21** and **H22** are what the work revealed.
- [x] **H10 (M)** Quality presets. - done 2026-09-29, under Done. The five
  knobs, the probe, and the `?quality=` pin that keeps the gate's picture
  still. What each level is worth, and the post being the player's row **AND**
  the level rather than the level rewriting it, are **D60**; **H23** and
  **H24** are what the work revealed. It also took `scripts/suite.mjs` past
  600 lines, so the verdict and the summary moved to `scripts/suitereport.mjs`.
- [x] **H23 (S)** The menu's cards and auto's probe race. — done 2026-10-05,
  under Done. The level is held for the length of the strip. What the job
  measured is that a card's picture does not depend on the level at all, so the
  hold makes the *record* true rather than repairing a picture: **D61**, and
  **H26** is the option it leaves open.

- [x] ~~**H26 (S)**~~ — **dropped 2026-11-04: D61 decided option 1, as built.**
  Kept for the record: should a menu card honour the quality level? Today it cannot:
  H23 measured a card as **byte-identical at `low` and at `medium`** while the
  renderer was demonstrably at low, because the outlines are hidden by a
  traverse of the live scene and the shadow map resized on the live map's key
  light, and a card is a fresh map in a fresh scene with its own 1024 key light
  drawn into a fixed 480x270 target. D61 took "leave it level-agnostic" - a card
  is a picture of a place and every friend should see the same strip. The other
  option is to hide the thumbnail map's own outline group and size its key light
  from the preset, so `low` previews itself. Only worth doing on D61's second
  line, and the first thing it needs is a reason a player would want the dimmest
  version of the map they are choosing between. **blocked: D61** — option 1 is
  what is built, so there is nothing to do here unless Josh moves that line.
  *done-when:* D61 says option 2, and a check reads two cards baked at two
  levels and asserts their pixels differ by more than the noise H23 measured
  between two sets at the same level (80 bytes of PNG).
- [x] **H24 (S)** Nobody has ever run the suite at `low` or `high`. — done
  2026-10-05, under Done. Eight checks answer differently at low and two at
  high, and **one of the eight is not a level effect at all**: the preset scales
  the particle count, `effects.sparks()` takes three shared-rng draws per
  particle, and the Warden draws its burst pause from that same stream, so the
  quality level moves the simulation. That is **H27**. The picture checks that
  are honestly medium-only readings are **H28**.

- [x] **H27 (M)** The quality level moves the simulation. — done 2026-10-05,
  under Done. Two streams off one seed: `rng` for the simulation, `lookRng` for
  presentation, `systems/effects.js` its only caller, both seeded by
  `rng.reseed()`. **D62** records why the second option was the close call and
  was not taken.

- [x] **H28 (S)** Six checks read a picture only `medium` draws. — done
  2026-10-06, under Done. Five of the six were one bug and it was not about
  quality: **absolute pixel geometry against a resizable drawing buffer**. The
  wall check was diagnosed wrongly twice before this (by H24 and by this
  queue): it was not "a 1024-only reading", it was reading **columns 700-1270
  of an 896-wide buffer**, which runs off the end of each row and into the next.
  Fixing that exposed F8's instrument clause underneath, where a crossing count
  turned out to be a count of the shadow map's texels — the amplitude is the
  scale-free reading and is what the clause uses now. The seventh,
  `frame-budget-under-the-check-29-load`, is **green at low on both maps**
  (CPU 3.10ms median against a 16.67ms budget) and goes on the record as
  machine load. Left: **H29** and **H30**, below, and **D63**.

- [x] **H29 (S)** Does a small window keep a body legible at 25m? — done
  2026-10-06, under Done. **The suite cannot tell, and establishing that is the
  finding.** At 1366x768 on `low` the Shade at 25m is **30 rows tall and 8
  pixels wide**, and the hood-over-neck reading needs a band 14%-22% of the
  body's height — *two rows* at that size. One row of measured body height
  slides those two onto the shoulders, so the same body read **8/4 = 2.00x in
  one run of a suite and 8/6 = 1.33x in the other**, after eight isolated runs
  had agreed to within a pixel. So the ratio is reported and asserted nowhere
  below the reference buffer; what is asserted is what held in every run — the
  body is found, covers its share of the buffer, and stays 3:1 narrow. **D64**
  has the numbers and **retracts this job's own first conclusion**, which was
  that the hood reads everywhere and no minimum-resolution line was needed.
  Whether 8 pixels of width reads as a hood is now an eyes-only question in
  `PLAYTEST.md`. Left: **H31**, below, which this strengthened.
- [x] **H31 (S)** The two figure checks assert a 1.5x ratio on a band three
  rows deep. — done 2026-10-06, under Done. **Measured first, as the queue
  insisted, and the measurement said leave the clause alone**: over 48 readings
  on both maps the hood was 10px every time and the neck 4, 5 or 6px, never 7,
  so the worst case is 1.67x against the 1.5x bar. What moves the reading is the
  **breath** — 4cm of torso on a body drawn at 4.5cm a row — and not `band()`
  sliding, which corrects **D64**'s account of its own numbers. The deeper
  option was refused with a reason, a second clause on the same 11% turned up,
  and the margin is now *held* rather than documented by
  `the-hood-holds-its-ratio-at-every-phase-of-the-breath`. **D66**; the
  follow-ups are **H33** and **H34**.
- [x] **H32 (S)** The `AudioContext` error, and what would settle it. — done
  2026-10-06, under Done. **The code side is closed and the test is defined.**
  Exactly one module in `src/` names the realtime constructor (three lines,
  guarded) and it is now a ban with one named owner; the seventeen offline
  contexts a run builds have all rendered correctly in every run on record, so
  the *"WebAudio renderer"* half is out too, leaving the device - which, against
  H27's reasoning, **exists and reads as running at 48000Hz**. What nobody had
  noticed is that the cold run H27 asked for **is the GATE**, which happens twice
  a day and whose console-error count no session has ever written down: all five
  observations are end-of-session verifies. So it is **not closed**, `HANDOFF.md`
  now asks every run to record its gate's count, the runner stamps each error
  with the map, the run and the seconds into it, the summary prints the messages
  instead of only the count, and **H35** decides it on three gates. **D67**;
  `TRAPS.md` has the standing account.
- [x] **H30 (S)** The pixel floors H28 did not reach. — done 2026-10-06,
  under Done. The census is **twelve floors**: eight scaled with `scaledCount`,
  one already a fraction of the frame (`feedback.js`'s vignette, 5%, the
  precedent), and **three left absolute on purpose** because they are existence
  tripwires and scaling one would make it *looser* on a small buffer - **D65**.
  The queue named four modules and was wrong about one: **`readability.js` has
  no pixel floors at all** and never calls `createLens`. One new check,
  `every-pixel-floor-under-tests-is-a-fraction-of-the-buffer-or-says-why-not`,
  holds the census the way F13 holds the spec's bans - a table of allowances
  with reasons, red on a new floor **and** red when an allowance goes stale.
- [x] **H25 (S)** Auto's pick depends on which map you open first, and it is
  stored for good. — done 2026-10-06, under Done. The cheapest honest fix was
  the right one: `rememberedPick` keeps the **lower** of what is stored and what
  a probe just found, which is the only rule safe in both orders, and a stored
  value the preset table does not recognise is treated as nothing stored rather
  than compared against (**H21** is why that matters). **D68** has the cost - the
  level now only ever goes down on its own, so a machine that was briefly busy
  is remembered as slower than it is - and the two alternatives with why not.
  The second half of the done-when turned out to be a one-word bug: the runner's
  summary **broke after the first run**, so a two-map suite printed the plant's
  probe and silently dropped the yard's, which is how a disagreement between two
  maps on one machine went a month without being noticed in the output everybody
  reads.
- [x] **H11 (M)** `npm run bench`: the real GPU. — done 2026-10-07, under
  Done. **The frame budget holds, 3x to 6x under its ceiling**, over twelve
  readings on `NVIDIA GeForce GTX 1060 6GB` — both maps, all three levels, two
  runs. `suite-skips.json` is **empty** and the drop lives in
  `scripts/bench-checks.json`, one file read by the bench (what to run) and by
  the gate (what not to count), held both ways by
  `the-bench-only-list-holds-only-checks-the-bench-itself-runs` — which also
  holds that `bench.mjs` names no id in its own code, so the two cannot drift.
  **D69** is the one judgement: a stale bench prints rather than reds.
  **H36** and **H37** are what the work revealed.
- [x] **H36 (S)** The sweep's "worst viewpoint" is one frame, and it does not
  reproduce. — done 2026-10-08, under Done.
- [x] **H37 (S)** The weekly audit says how old the bench is — done
  2026-10-18, under Done. Taken by a session Josh was watching (2026-10-18).
  `benchAge()` in `scripts/suitereport.mjs`; the dry run names
  `bench/2026-10-09.json`, `76c6e50`, 91 commits since, nothing missing.
- [x] **H33 (S)** Which other checks read a posed body at whatever phase the
  run arrived in? — done 2026-10-07, under Done. **There are two phases, not
  one**: `_animTime`, the gait, has the same property and is the bigger lever
  (24% of a pixel count on `look.js`'s walk and sprint poses against the
  breath's 1-3%). Of eleven modules that pose a body, **1 is held at the worst
  phase, 5 are measured here, 4 are out of reach by a proof the check now
  runs**, and twelve more read a body off a rendered frame and are declared
  unmeasured (**H39**). The one clause spending real margin is `hang.js`'s
  glove — **0.075m of a 0.15m tolerance**, invisible to the first instrument
  because a passing check's numbers are not in its detail line — which is
  **H38**. It also answers **H34** from the other end. **D70** pins the ride
  the table was measured at.
- [x] **H38 (S)** Hold `hang.js`'s glove at the worst phase of the breath. —
  done 2026-10-07, under Done. It is bounded now at **2.26x** with 56% of the
  tolerance left, and the job **corrected the census's number by a centimetre**:
  swept from a settled pose the offset runs -0.014m to +0.066m, not H33's
  -0.021m to +0.055m, because the hang pose was still easing when the census
  read it. Eight phases is the right density here and a **dense sweep of all
  419 frames proves it** (0.0663m against 0.066m) — the opposite answer to
  H34's, for a measured reason: this quantity is continuous where a pixel count
  is an integer. **H40** is what it found and left alone.
- [x] **H39 (S)** The twelve modules that read a body off a frame they
  rendered. — done 2026-10-07, under Done. **Two facts answered ten of them
  before a pixel was counted**, and both are proved: a lens grab never calls
  `updateVisual`, so every grab in a check is at one pose and a difference
  between two grabs cancels the body; and the gait is multiplied by `walking`,
  so it reaches no standing body at all, which every body in this group is.
  The two that are reached are wide — the thinnest is the rim's
  edge-over-interior at **1.39x** — and the list is classified in
  `tests/breathdrawn.js`, which `tests/breathcensus.js` now imports rather
  than keeping a second copy. **The queue was wrong about one module** for the
  third time in this block: the death camera is `visual.js`'s, not
  `feedback.js`'s, and is out of reach twice over.
- [x] **H40 (S)** The shipped glove clause reads a transient, not the hang. —
  done 2026-10-08, under Done. The queue was right that it read a transient and
  wrong about which: the pose blend was innocent and the mesh's own chase was
  the slow ease.
- [x] **H41 (S)** Which other checks time something on this renderer, and do
  any of them assert on it? — done 2026-10-09, under Done. **Nine clauses in
  eight modules read a duration and two put a verdict on the size of one**; one
  was already bench-only (the sweep, H11) and the other is the one the queue
  predicted. The clock in `frame-budget-under-the-check-29-load` was measured
  here rather than quoted: **one frame submits in 7.70ms and the fence waits
  1,159ms for it, 151x** (plant; 5.40ms / 730ms, 135x on the yard), so the
  verdict moved to `npm run bench` and the gate reports the number. **D71**
  says what that costs. **H45** is what the run's own hour found.
- [x] **H42 (S)** The bench asks for nine samples and nothing proves it got
  them. — done 2026-10-09, under Done. Built as the bench's **fourth honesty
  clause**: the count comes back out of each check's detail line, into every
  scene of `bench/<date>.json`, and under five it ends the bench non-zero
  naming the scene and what it got. Proved both ways with a new `--samples`
  flag, which exists because a card that always affords nine cannot show the
  clause firing. One exported line took `soak.js` to 589 of 600, so the
  sampling statistics are `tests/viewpointsamples.js` now and `bench.mjs`
  imports the floor rather than copying it.
- [x] **H43 (S)** Which checks read a world position off a mesh before the
  drawn body has got there? — done 2026-10-09, under Done. **Twelve modules**:
  three handle the chase, one is measured, eight are out of reach by six
  proofs. The structural answer is that **the suite cannot advance the chase
  by accident** — `stepFrames()` renders nothing, so a check that drives a
  state change with it reads a body that has not moved at all — and the one
  read inside the band is `look.js`'s, deliberately, at a gap **far deeper
  than nine millimetres** (all twelve states open, worst `landing` 0.794m).
  It also found the Warden chasing on its own copy of the law. **H46** and
  **H47** are what it found and left alone.
- [x] **H44 (S)** Does the grab's slide read as the body floating up into
  the hang? — done 2026-10-09, under Done. **No, and the shape this entry
  expected was wrong**: a grab carries the capsule over its move rather than
  teleporting it, so the drawn body trails the climb and the lag **builds**
  to 0.42-0.46m at frame 7 before closing, where this entry predicted 0.80m
  at frame 1 decaying. It can be seen — the gloves drawn gripping the lip are
  up to 0.46m under it — and whether it reads wrong is **D72**, with the
  frames to look at in `PLAYTEST.md` and `npm run shot -- --slide`. **H48** is
  the fix, blocked on his word.
- [x] **H45 (S)** The gate names another runner and builds anyway. — done
  2026-10-09, under Done. It **refuses** now and exits **3**, naming the pid,
  two ways to end it and `--allow-other-runners`, which is the only way past.
  Exit 3 is deliberate: 1 is red, 2 is a crash, and a run that declined to
  measure is neither. Proved both ways on a live pid. **H49** is what it
  found: the build task's own prompt does not know about the third code.
- [x] **H35 (S)** Three gates with their console-error counts written down,
  then close the `AudioContext` error or name a new hypothesis. — done
  2026-10-10, under Done. **Six** cold gates exist and all six read 0; the
  error is at 3 of 36 runs with no pattern left, and what the job found is
  the device: it goes **unrendered for 43% of a run** on this machine.
- [x] **H46 (S)** What the chase does to a pose photograph's *surroundings*.
  — done 2026-10-10, under Done. **It moves three eyes and every one is a
  climb**: the plant's `vault`, the yard's `mantle` and `pullup`. A census
  holds the set per map; **H52** is the fix if Josh wants one.
- [x] **H47 (S)** `deathcam.js` asserts the body did not move, and reads a
  mesh nothing could have moved. — done 2026-10-10, under Done. It reads the
  **capsule** now as well; proved by walking the corpse 0.75m, which the old
  clause did not notice. The census entry moved `frozen` → `ragdoll`.
- [x] **H48 (M)** No position smoothing while a timed move owns the body — done 2026-11-19, under Done. `positionSmoothing(wallDt, owned)` in `src/entities/pose.js`, owned by `_move` on both bodies; `tests/grabslide.js` re-measured with the 0.15m band and the 144Hz jitter clause; `tests/poseeye.js` re-measured.
- [x] **H49 (S)** The build task's prompt knows exit 3 — done 2026-10-18,
  under Done. Taken by a session Josh was watching (2026-10-18), as the entry
  asked.
- [x] **H50 (S)** A floor on the device's fed ratio, if one can be set
  honestly - and the `sign` count H35 found short. - done 2026-10-10, under
  Done. **No floor, and the readings are why rather than the argument**
  (D74): fifteen solo full-run readings between `fed` 0.5665 and 0.7481, a
  halfway stop would read 0.28-0.36, and 0.45 would separate them - but the
  ratio is a **total** and 0.28 is also a healthy device on a machine twice
  as loaded, so the line divides machines rather than faults. What is
  asserted is the sign: the clock moved at all over a window of minutes,
  over eighteen cases including the halfway stop, green on purpose. The
  census counts `sign` across both groups now and its tally must add up.
  **H54** is the measurement that would make a floor possible.
- [x] **H51 (S)** `src/systems/audio.js` is at 589 of 600. - done
  2026-10-10, under Done. `AudioSystem.BUILDERS` came out **verbatim** (142
  lines, diffed against HEAD) into `src/systems/audiosounds.js` and audio.js
  is **450**. The table keeps its name, so the three call sites and
  `tests/audio.js`'s enumeration are untouched, and
  `one-module-owns-the-audio-device-...` now holds the seam against the live
  recipe list. **H55** and **H56** are what it found: `src/physics.js` is at
  exactly 600 with zero headroom, and the gate's detail line has been saying
  so at every run.
- [x] **H52 (S)** Two strikes of a moving state land the capsule a metre
  apart, and the pose eye that a lag chooses. - done 2026-10-10, under Done.
  **The carried quantity is `_animTime`, the drawn gait's phase, and D66
  keeps it on purpose** - `breathcensus.js` holds a clause that `reset()`
  does not move it - so the fix is test-side and the restriction is now in
  `animation.js`'s header with the 0.975m. Which states it applies to is
  measured every run by a new census: **two**, `walk` and `sprint`, not the
  climbs and **not the slide**, which was declared on the argument and
  measured out. The look is **D75**, Provisional with six PNGs named and
  `decided:` empty on purpose; `photographHere` untouched. **H57**, **H58**
  and **H59** are what it found.
- [x] **H56 (M)** `src/physics.js` is at exactly 600 of 600. - done
  2026-10-13, under Done. **Option (b), and not the shape this entry
  recommended for it.** The queue named free functions taking the world
  (`mapclimb.js`'s shape) as the one that fits this codebase; the number says
  otherwise, because there are **53** call sites of `world.raycast` and
  `world.lineOfSight` under `src/` and that is 53 edits through the hot path
  in the job whose whole promise is that nothing behaves differently. So the
  two went out as a **prototype mixin** on F3's model, as `agenttraversal.js`,
  `ainav.js` and `mapgen.js` already are, and **not one caller changed**.
  `physics.js` **600 to 520**, `physicsquery.js` 113, `physicsscratch.js` 46;
  both method bodies and the scratch literal diffed **byte-identical** against
  HEAD. **The third file is the point**: the five scratch vectors are
  *aliases* shared with the sweep, and a sibling with its own copies would be
  a behaviour change in the swept solver that no existing check could see.
  The new check holds that by driving each half and reading the one exported
  object back. **Five breaks, five reds, each naming its own clause - and the
  fifth was a finding**: a `raycast()` pasted back into the class body leaves
  the identity clause **green**, because `Object.assign` writes through
  `[[Set]]` and changes an existing property's value and not its attributes,
  so only the enumerability clause can see it. The ceiling line now reads
  *"11 modules within 50 of 600, nearest src/tests/movement.js at 599 (1
  left) - of 184 this run loaded"*, which is **H70**.
- [x] **H57 (M)** Make a strike a function of its argument. - done
  2026-10-14, under Done. **The order, not a new condition**: drive to the leg
  furthest *forward*, `reset()` to the lane (D66 keeps the phase, snaps the
  place), then a measured count of frames - 37 at the walk, 27 at the sprint,
  both landing on the leg's furthest reach. All twelve states now land
  **0.000000000m** apart on both maps and `CARRIED` is empty. The three
  readings this entry was sized with all held, and **the parity was the real
  prize**: the old `Math.abs` detector made the pose reproducible only up to a
  mirror, and pinning it moved every walk and sprint gallery frame once (D76).
  **What cost the afternoon was not in this entry at all** - `strike()` drives
  a body through a *live* match, and `strikerepeat.js` was the one caller with
  no match of its own, so twenty-four strikes ran in front of a hunting Warden
  and the longer alignment got the Shade shot dead, intermittently, on the
  frame count. **H71** and **H72** are what that left behind.

- [x] **H71 (S)** `quiesce()` says it stops the AI interfering and does the
  opposite. - done 2026-10-14, under Done. **The sentence moved and the flag
  did not**, which is what the entry recommended, and the measurement behind
  it is the job's own finding: at the moment `quiesce` returns the Warden is
  **0.000m** off its spawn on both maps, because the AI takes about
  twenty-five frames to start walking and this settles twenty - so the frame a
  pixel check draws next is the same frame either way. The entry's "three
  callers" is **twenty callers and thirty calls**, twelve of which never name
  `initMatch` anywhere. `tests/quiesce.js` (337) reads the flag off the source
  as code and the sentence out of the comment above the body as prose, with
  the table keyed by the flag so flipping the body swaps which reading is
  demanded; four breaks, each naming its own line. **H73** and **H74** are
  what it left. `src/tests/pixels.js`: the docstring is *"Put both actors somewhere
  harmless and stop the AI interfering, so a measurement is of the thing being
  measured"*, and the body is `initMatch({ ai: true, objective: true })` -
  twice, once on the way in and once in the restore. So a check that quiesces
  gets a *fresh* match and a **live** Warden, and `look.js`,
  `positioncensus.js` and `poseeye.js` all rest on that sentence. H57 found it
  the expensive way: `strikerepeat.js` runs after `poseeye.js`, inherits that
  `ai: true` restore, and had the Shade shot dead mid-strike - `combat:shot`,
  `damage/headshot`, `combat:death`, twenty-two events inside one sprint.
  Nothing is wrong with the three callers today; what is wrong is that the one
  sentence a reader would trust is false, and the next check to rely on it
  pays what H57 paid. Either pass `ai: false` (and measure what moves - the
  AI's own frames are part of every pixel reading those checks take, so this
  is not a comment change wearing a code change's clothes) or correct the
  sentence to say what it does: puts both actors on their spawns and gives you
  a *live* match. Recommend the second plus a clause, because the first moves
  numbers in three pixel checks and the honest fix for a false comment is a
  true one.
  *done-when:* `quiesce`'s docstring and its body agree about the AI, a clause
  reads the flag it passes out of `pixels.js`'s source so the two cannot drift
  apart again, and `PROGRESS.md` says which of the two was done and why.

- [x] **H72 (S)** A strike that fails because the body died says it never
  swung a leg. - done 2026-10-14, under Done. One question at the top of
  `done()`, and the report is now *"the Shade was killed during the strike
  (health 0 of 100, ragdolled); the walk did not bring a leg furthest
  forward..."* - **the exact sentence H59's entry quotes as a mystery, with its
  cause in front of it**. The symptom is kept behind the death rather than
  replaced, and the check counts the 179 characters of it so that "kept" is a
  reading. The death is driven on purpose and not by a Warden: a listener on
  `sim:step` counts to twenty and lands a round through `combat.applyDamage`,
  the public door onto the `_damage` the rifle calls, because four rounds
  inside ninety frames is a function of where a Warden stands and a clause that
  waited for one would be flaky on a slower machine. Four breaks; break 3 found
  that the source clause was green on the strength of the `shot` branch while
  the `killed` one was gutted, and the **`shot` branch has no runtime case in
  this suite at all**, so both are asked for by name now. **H75** is what it
  left: `animation.js` is 592 of 600. `strike()` reports its failures through `why`, and every one of
  them is about what the body did not do - *"the walk never swung a leg (speed
  0.0)"*, *"a crouch at 0.0 m/s did not slide"*. H57 spent an afternoon on
  exactly that sentence while the actual cause was `health` 0 and `ragdolled`
  true: the Warden had shot the Shade during the run-up, and a dead body
  reports a stationary one. The cheap fix is a check of its own at the top of
  `done()`: if the Shade's health is not full, say so first - *"the Shade was
  killed during the strike (health 0, ragdolled)"* - because that names the
  cause instead of the symptom, and it is the same shape as H63's lesson that
  a break reddening for the wrong reason has proved nothing. Worth the lines
  for every future caller: the three that survive today survive on exposure
  time, not on a guarantee, and a slower machine is a longer exposure.
  *done-when:* a strike whose body died reports the death rather than the
  stillness, with health in the text, and a check drives a strike beside a
  Warden that kills the Shade and asserts the reported reason names it.

- [x] **H73 (S)** The five frames that make every quiesced reading
  reproducible, and nothing watches them. - done 2026-10-14, under Done.
  **It is not a wait, it is a turn**, which changed what got asserted: the AI
  is awake on the first frame and a patrol's first act is to face its first
  route node, so the Warden rotates a flat **0.0567 rad a frame** from frame 1
  and translates nothing until it is round. The angle is map data, so the
  frames are: the plant's first node is 1.83 rad off its nose and the body
  first moves on frame **4 or 5** after the helper returns, the yard's is 1.13
  rad off and it first moves on frame **17** - and on the plant two probes of
  the same question read 4 and 5, so an exact frame would have been a flaky
  bar. **The mechanism is pinned instead of the margin**: over the settle the
  yaw moves and the position does not, both asserted, the first moving frame
  reported, and the settle count read off `pixels.js`'s source so a helper that
  grew it past the turn is driven as it really is. Two breaks - a sixty-frame
  settle puts the Warden **1.62m** into its patrol and reds both clauses, and
  the settle driven with the AI off reds the turn clause. H71 measured why a live Warden in
  `quiesce()`'s match has never shown up in a pixel reading: at the moment the
  helper returns the Warden is **0.000m** off its spawn on both maps, because
  the AI takes about twenty-five frames to start walking and `quiesce` settles
  **twenty**. Twelve of its twenty callers draw a frame straight after it and
  name `initMatch` nowhere, so that five-frame margin is the whole reason their
  numbers are stable - and it is a coincidence of two constants in two files,
  with no clause on it. Measure the margin properly first (the frame the Warden
  first moves on, both maps, over several runs - it is 20 to 30 from one probe
  and that is not a measurement), then decide: pin it as a relation the way
  `the-frame-budget-asserts-a-median-frame-and-not-an-unlucky-one` pins its
  budget against its samples, or leave it reported with the reason. **A floor
  on a number first measured this morning is a rule nobody argued**, which is
  why H71 reported it and queued this.
  *done-when:* the frame the Warden first leaves its spawn on is measured on
  both maps over at least four runs and written in `PROGRESS.md`; either a
  clause holds the margin as a relation between `quiesce`'s settle and that
  frame, or the entry says why it is reported and not asserted.

- [x] **H74 (S)** Twelve checks take the match `quiesce()` leaves, and none of
  them says so. - done 2026-10-15, under Done. **The question could not be
  answered the way it was posed, and finding that out is the result.** Ten of
  the eleven readings involved drift run to run anyway - at HEAD too, on a
  breath that advances on the render frame's wall clock - so no single-run A/B
  can attribute anything, and only the death camera's 2,870 pixels sit outside
  that band. Eleven lines added on the rule's own argument, a thirty-one-site
  census to hold them, and **H79** is the drift the suite cannot see.


- [x] **H77 (M)** The rng is a *candidate* channel, and it turned out to be
  real and almost never open. - done 2026-10-16, under Done.

- [x] **H64 (S)** The flag census in `tests/args.js` is written down by hand. -
  done 2026-10-14, under Done. **Both holes the entry predicted were already
  open.** Five of the nine `.mjs` under `scripts/` were outside the census -
  the entry named two - and **seven flags on two runners that are in it were
  missing from the table**: `--url`, `--regression`, `--query`, `--pre`,
  `--allow-other-runners` on the suite, `--onscreen` and `--window-position` on
  the bench. All seven already go through `one(...)`, so **no runner's
  behaviour changed**: the table was the only thing out of date, which is the
  whole case for deriving one. `/scripts/` is a 404 from the page, so the
  runners come off `package.json`'s commands and the import graph (five
  commands reach all nine) and the flags off each runner's source, four
  patterns deep because a flag read only through its reader never appears as
  `args.<name>`. 27 flags across 5 named files to **34 across 9 derived** ones.

- [x] **H81 (S)** Should `quiesce()` name a seed? Yes, and the measurement
  that said so found a defect nobody was looking for. - done 2026-10-16,
  under Done.

- [x] **H59 (S)** A strike's **success** is not a function of its argument
  either, and the thing that was wrong was not the skip. - done 2026-10-16,
  under Done.

- [x] **H60 (S)** A census whose headline counts one set and whose tally
  counts another. - done 2026-10-17, under Done. **Five detail lines print a
  total beside a breakdown and they are four different shapes**:
  `breathcensus.js`'s counted the set the tree was *found* to pose a body in
  against the set its table *declares* (the defect - fifteen against twelve,
  green since H33, the difference being `OWN_FILES`); `positioncensus.js` and
  `breathdrawn.js` take their parts off one declared table with a `filter` on
  a word nothing validated; `quiescesites.js` sorts four ways, prints three
  and holds the fourth empty, so it has always added up by construction;
  `poseeye.js` prints a named *part* of its total and wanted nothing.
  `tests/censustally.js` is the two clauses all four now call. **The
  expensive find is that line's own length** - 516 characters of a
  400-character budget, so two of its five readings had never reached a
  report: **H91**.

- [x] **H65 (S)** The shape's densest block of marks lands after the journal
  is read. - done 2026-10-17, under Done. Two lines swapped in
  `tests/index.js`, and the order is a **clause** now rather than a comment:
  `the-device-journal-is-read-after-the-frames-that-feed-it` reads the
  registrar's calls, because the imports say the opposite and are not the
  registration order. The queue's numbers were H54's and the suite has grown -
  **93** calls today, the pair at 92 and 93 rather than 84 and 85 of 86 - and
  `tests/registry.js`'s own comment said *"registerPerformance is deliberately
  called last"*, H71's shape in a third file, corrected in the same diff.
- [x] **H66 (S)** The floor D74 refused, on the pair rather than on the
  total. - done 2026-10-17, under Done. **The floor is writable and this entry
  specified the wrong shape of it.** Put to D74's own eight shaped rows before
  being written, `fed` low **and** the loss concentrated leaves **row two
  green** - a device that died with the same total a healthy machine reads,
  which is the one case D74 says only a shape can catch. An absolute floor on
  the stretch answers all eight, 27x clear of the worst stretch ever observed
  (2.211s) and 6-14x under every fault, against the total's 1.16x. **And the
  coverage objection runs one way only**: a proven unfed span is a *lower
  bound*, so a verdict on its size can be missed and never invented - coverage
  limits sensitivity, not safety, which H54 and this entry both had backwards.
  `readCoverage()` reports the blind spot (1.00 of the plant's loss, 1.16 of
  the yard's). **H92** writes the floor, **H93** is the ceiling this cost,
  **H94** the coverage.

- [x] **H67 (S)** Three censuses read a buffer that is full. - done
  2026-10-17, under Done. **It was not full, it was four times over.** Measured
  with the buffer temporarily at 65,536: one run of one map makes **991
  requests** against the 250 default, so **741 of every 991 - three quarters -
  had been dropped in silence**. The readings that want *which modules ran*
  survived by position (193 modules inside the first 197 entries); the one
  genuinely exposed is the network ban, whose job is to see every request. And
  the entry's census count was wrong: **seven call sites in five modules**, not
  three, the four it missed being the four that joined after it was written.
  `index.html` raises the buffer to **16,384** before a module is asked for -
  a module cannot be early enough, the graph being most of the requests - and
  records `resourcetimingbufferfull`, which
  `the-resource-timing-buffer-has-room-for-every-request-the-page-makes` reds
  on. Four breaks; the first reproduces the defect, the count pinned at exactly
  250 after fetching 193 modules.

- [x] **H82 (S)** `quiescesites.js`'s header is wrong about the yard, and H78
  measured it. — done 2026-10-18, under Done. The header's sentence, the margin
  it cited and the count it cited were all three wrong, and the stepping class
  turns out to be **two** classes: 4 of the 14 teleport the Warden onto a mark
  of their own, where H73's four-and-seventeen frames of headroom do not apply
  at all, and 10 leave it where their own match opened. `TELEPORTS` declares the
  four, and a fifteenth site cannot inherit a margin that is not about it.
- [x] **H83 (S)** Which other checks pick their own input and never check it
  stayed picked? — done 2026-10-18, under Done. **186 resets in 115 (check,
  actor) pairs over 42 modules**, six classes, and the count is the deliverable:
  87 never read the body back, 6 drive no frame after it, 9 drive that body
  themselves, **3 pin it every step and nothing had said so**, 2 are a Warden
  with the AI off, and **8 are exposed** - two of which were real and now hold
  their mark to 1e-6m, the other six declared with what they hold instead.

- [x] **H84 (S)** Pin the crossing count, on whichever map the coin is on. —
  done 2026-10-18, under Done. **The coin was the gait's entry phase**, on both
  maps and in both callers of `gait()`; the count is now taken from the first
  crossing of the vertical, which pins the phase, and the floor of two became a
  claim about the ground covered.

- [x] **H85 (S)** The negative count was a read of somebody else's route —
  done 2026-10-18, under Done. The detail line read `ai._route` after the
  match was re-initialised, so it was another route's length; the sampled
  route never moved. Not seeded - nothing to seed.
- [x] **H86 (S)** A budget on the draws taken under a live AI, and the five
  that declare past it — done 2026-10-18, under Done. Budget 25
  (`debug.drawsUnderAiBudget`), measured off a full run of each map; the five
  gunfight checks declare `drawsUnderAi` with a reason; past the budget
  undeclared, the runner reds the check by name.
- [x] **H87 (S)** Every declared draw names what it feeds — done 2026-10-18,
  under Done. `SPENDERS` rows carry `feeds`; the census compares
  `method->target` pairs; a new `lookRng.unit()` reds as `unit->spinW` by
  name.
- [x] **H88 (S)** The census of absolute values, and the one comparison across
  cases that hid a sign — done 2026-10-18, under Done. 213 `Math.abs` in
  `src/tests/`; one compared across cases on an absolute value
  (`settlecircuit.js`'s turn), now signed; `tests/signedreadings.js` holds the
  two grouping sites by name.
- [x] **H89 (S)** The pixel floors held at a pose the pinned seed never
  photographs — done 2026-10-18, under Done. `tests/outlierpose.js`: an
  outlier seed from the pose census each run, three settle-photographing sites
  re-run at it, each holding its own floor; pinned to the dominant pose it
  reds.
- [x] **H90 (S)** Four strike callers, one answer to a refused strike — done
  2026-10-18, under Done. `look.js` and `poseeye.js` route refusals through
  `refusalProblems()`; `poseeye.js`'s `EYE_MOVES` no longer calls an unread
  declaration stale. Proved three ways with the declaration put back.
- [x] **H91 (S)** A census line is read whole, or it is red — done 2026-10-18,
  under Done. Option 3: a census's names go in a `roster` field; seven checks
  registered `census: true` are red past `debug.detailBudget` (400, the
  runner's cut, held equal by `runnerguard.js`); `--details` carries
  `detailLength`.
- [x] **H92 (S)** A floor on the stretch, and a fifth word for it — done
  2026-10-18, under Done. `UNFED_FLOOR_SECONDS = 60` in
  `tests/deviceclock.js`; red on D74's rows two, three, five and six and the
  halfway stop; `timedrenders.js` gains `span`, held to a reason in `SPANS`;
  D74 carries the override.
- [x] **H93 (S)** What the journal's numbers mean, in a module of its own —
  done 2026-10-18, under Done. `tests/deviceclock.js` holds the three readers,
  four constants and two case tables verbatim; `audiodevice.js` 597 -> 346;
  ceiling cluster 11 -> 10. Taken before H92 so the floor lands in the new
  module.
- [x] **H12 (S)** A bug report, on the pause menu — done 2026-10-18, under Done. `src/bugreport.js`, `src/ui/menupause.js`, `copy-report-on-the-pause-menu-says-the-build-the-match-and-the-last-thirty-seconds`.
- [x] **H13 (M)** Replays: every round journaled, played back to the same end — done 2026-10-18, under Done. `src/replay.js`, `tests/replays/` (`plant.json`, `yard.json`, `index.json`, `record.js`), `every-shipped-replay-replays-to-its-recorded-end`.
- [x] **H14 (S)** A crash guard, and the page a crash puts up — done 2026-10-18, under Done. `src/crashguard.js`, `FrameLoop.run`, the crash page in `ui/menupause.js`, `a-throw-inside-a-step-stops-the-match-and-the-crash-page-says-so`.
- [x] **H15 (S)** The pause menu restarts, changes map and quits, asking first mid-round — done 2026-10-18, under Done. `ui/menupause.js` (`_ask`, `_renderConfirm`), `panels.js` (`midRound`, `onRestartRound`, `onRestartMatch`), `the-pause-menu-restarts-changes-map-and-quits-and-asks-first-mid-round`.
- [x] **H16 (S)** `npm run notes`: release notes from PROGRESS.md, between the tags — done 2026-10-18, under Done. `scripts/notes.mjs`, `RELEASES.md`, a `FLAGS` row in `tests/args.js`.
- [x] ~~**H17 (S)**~~ — **dropped 2026-11-04: D55 decided, the plant's card
  stays the outside.** Kept for the record: the plant's card shows a slab, because the plant is a
  sealed shell and every exterior eye gives one (H5, D55). If Josh asks for
  its inside: hide the roof for the thumbnail render only. There is no
  generic "the roof" rule — a height cut deletes half the yard's containers —
  so it wants a per-map hint on the registry entry (`thumbHide: ['roof']`, a
  tag prefix) rather than a clever derivation. *done-when:* the plant's card
  is measurably more than the roof (a lit-pixel floor raised, and a check that
  the yard's card is unchanged by the same code path).
- [x] **H18 (S)** The map row is a plain label — done 2026-11-19, under Done. `#bl-map` is a plain label out of the keyboard ring; `the-menu-offers-every-map-and-its-map-row-asks-for-the-next-one` drives the cards.
- [x] **H19 (S)** A rebind survives a reload — done 2026-10-18, under Done. `src/bindingstore.js`, `Input.setBinding`, `a-rebind-survives-a-reload-and-a-dead-action-drops-alone`.
- [x] **H20 (S)** The controls page in four groups, and it fits 720p — done 2026-10-18, under Done. `BINDING_GROUPS` in `config.js`, `_renderControls`, `CONFIG.menu.fitHeight`, two clauses in `every-main-menu-row-is-reachable-and-actionable-from-the-keyboard`.
- [x] **H21 (S)** A stored number outside its bounds is clamped, and the rest kept — done 2026-10-18, under Done. `CONFIG.settings.bounds`, `volumeMin`/`volumeMax`, `loadSettings` clamping, `bounded-settings-load-clamped-and-keep-the-rest`.
- [x] **H22 (S)** The settings page in four groups, and it fits 720p — done 2026-10-19, under Done. `SETTINGS_GROUPS` in `config.js`, `ROWS` and the groups in `_renderSettings`, `.groups`/`.group` shared with the controls page in `menucss.js`, four clauses and `FITS` gaining `settings` in `every-main-menu-row-is-reachable-and-actionable-from-the-keyboard`.

- [x] **H95 (S)** The sentence said code and the clause had read the wording — done 2026-10-19, under Done. `AS_CODE` and `AS_WORDING` in `tests/sourcetext.js`, the five sites in `benchlist.js` (twice), `grabslide.js`, `timedrenders.js` and `requestbuffer.js`, and clause 3 of `only-sourcetext-owns-the-two-source-readers-and-no-name-claims-the-wrong-one`.

- [x] **H96 (S, really an M)** The tree of modules that ran, fetched once — done 2026-10-19, under Done. `tests/moduletexts.js` (new), fifteen modules converted, `requestbuffer.js`'s table from seven readers at ten sites to three at three, and clause 5 of `the-resource-timing-buffer-has-room-for-every-request-the-page-makes`.

- [x] **H99 (S)** *Folded into K6 by P1 (2026-11-03) - K6's done-when carries it.* A fresh seed ties medium and hard at 8m on the yard, and the
  tie is red. The 2026-10-18 audit's widened fresh-seed run (`--subset
  "fuzz|soak|stall|stuck|leaks-nothing|random-real-input|never-climbs|difficulty|seed"
  --query "seed=20261018"`) turned
  `each-difficulty-is-quicker-to-see-you-and-quicker-to-kill-you` red on the
  **yard**: *"at 8m hard kills in 0.49s, not sooner than medium's 0.49s"* -
  medium 4.97s/0.49s **32/32**, hard 3.60s/0.49s **32/32**; every other row
  ordered (8m easy 7.35s/0.64s 27/38; 16m easy 13.63s/3.39s, medium
  9.27s/1.74s, hard 6.73s/0.85s). The plant passed under the same seed, the
  `fuzz|soak` pair the audit is asked for passed 4/4, and the 10-11 audit's
  seed passed this subset 24/24. One run, so not established as
  deterministic for the seed. **F17 named this exact shape and left it**: at
  8m the body subtends ±2.43 degrees, wider than medium's 2.5-degree cone
  and hard's 1.2, so once both land every round they saturate at the gun's
  rate-of-fire floor and no aim model separates them - F17 measured the
  per-round draw producing 0.39s/0.39s and rejected it for that reason, and
  wrote the separation at 8m down as **K6's** (difficulty at range). What is
  new is that the per-burst draw, under this seed, reaches the same tie:
  `tests/difficulty.js:335` asserts `harder.kill < easier.kill` strictly,
  and the detect column (3.60s against 4.97s) already orders the two. Not
  fixed by the audit.
  *done-when:* the same command with `seed=20261018` is green on both maps
  without a kill time being compared less strictly than today, by one of:
  the kill clause at a range where both presets read a full-hits tie at the
  rate-of-fire floor is a reading and the detect clause is the verdict there
  (argued in the check's header, with F17's geometry, and the floor itself
  named from config rather than observed); or K6 gives the two presets a
  separation at 8m that is not the aim cone. Either way the entry says which
  seeds (20261018 and F17's 1637054825) it was run under, and
  `the-widest-cone-kills-at-range-and-not-once-in-a-while` is unchanged.

### Hygiene - taken by rule P1 only

P1 (2026-11-03, the PM): game-facing blocks go first. A job whose done-when
changes only `src/tests/`, `scripts/` or the record files is hygiene, and is
taken only when the pinned gate is red and it is the fix, when a game-facing
job names it as a prerequisite, or to fill a run's tail (one S per run, when
the next game-facing job would not finish). A new hygiene finding is queued at
the end of this list, never ahead of a game-facing job.

- [x] **H102 (S)** The check-29 load waits off its own clock — done 2026-11-03, under Done. `drainAfter` in `ui/autosuite.js`, the GPU timer bench-only in `tests/performance.js`, two clauses in `the-pipeline-wait-is-the-runs-number-and-not-a-checks`.
- [x] **H98 (S)** *Done 2026-12-07 (the 17:00 run): `94825bf` + the lead's cut fix `a7919bf`, from `job/H98`; PROGRESS, *H98*. The page keeps `debugState.pageRuns` (start and end per run), `runOf` attributes a transition before / in / between / after, and `RUN_CASES` - seven cases - is the clause that holds it. Proof 29/29 both maps with the census set; break on `runOf` reds both maps by case. Verified at `686a561` (exit 0, plant 318/1/10 and yard 300/1/28 on both runs, flaky empty).* A device event in a page's first run reds its second run too,
  and nothing says which run it was in. H70's first verify went red on
  `the-audio-device-keeps-its-clock-and-journals-the-states-it-enters` [plant]
  with *"238263ms after the unlock: the device context suspended itself after
  the unlock resumed it"* - **the same sentence, to the millisecond, in both
  plant runs**, because the page is loaded once a map and the journal spans
  both runs of it (F16's rule for anything cumulative; H67 measured the same
  thing in the request count). The console error beside it is attributed
  properly - *"[plant run 1, 309s in]"* - so the runner knows which run it
  happened in and the journal does not say.
  What that costs: a **transient** device event and a device that is genuinely
  gone read identically, `flaky` cannot see the difference (both runs answer
  the same, which is what flaky means by stable), and the reader of a red run
  cannot tell whether the second run cleared. D73 decided a suspended device is
  red and that is not in question here; what is missing is **which run**.
  The journal already carries wall-clock marks, and `suitereport.mjs` already
  stamps a console error with its run - so the fix is to say it: the state
  transitions in the detail line name the run each landed in, and the last
  clause says whether anything happened in **this** run as against earlier in
  the page's life.
  *done-when:* the journal's detail names the run of the page each transition
  landed in, a clause holds that it does (the shape H65's own check has), and
  the entry says in one line why a per-run verdict is still D73's and not this
  job's.

- [ ] **H97 (S)** And the *line-local* comment test has three copies of its
  own. `codeOnly(line)` is the one place that decides whether a line is a
  comment - that is its first statement, and `tests/sourcetext.js` argues the
  decision at length - and three censuses that need a **line number** rather
  than a whole stripped file wrote the test again instead:
  `benchlist.js:233`, `donedef.js:311` and `pixelfloors.js:153`, all three
  `/^\s*(\/\/|\/\*|\*)/.test(line)`. H68 found them while collapsing the two
  whole-file readers and left them, because they are not either reader and its
  clause is about the readers.
  **They are not even the same test.** `codeOnly` guards on `[\t ]*` and these
  three on `\s*`; per line the difference is nothing, which is exactly why
  three copies of a four-character divergence can sit in a suite whose whole
  subject is that two readers are not interchangeable.
  `codeOnly(line) === ''` already answers it, and an `isCommentLine(line)`
  beside it would say so at the call site - the question each of the three is
  asking in words.
  *done-when:* one module decides whether a line is a comment, the three ask
  it, every clause answers as it did (`benchlist.js`'s id census,
  `donedef.js`'s prose-or-code split and `pixelfloors.js`'s floor census all
  quote readings in `PROGRESS.md`), and `readernames.js` grows a clause that
  holds the line-local test the way it holds the whole-file ones.

- [ ] **H100 (S)** The per-site comments name frame counts that span the
  reset. H82 corrected the census's header and found the same shape one level
  down: `visual.js`'s death-camera site carries *"H74: fifteen frames are
  driven below and the Warden is reset where this check wants it"*, and fifteen
  is the count of frames driven in the whole span - **ten of them before the
  Warden is moved at all**. The number that says anything about the mark is the
  six after it (five `stepFrames` plus the one fixed step inside the warm
  `renderFrame`), which is the column H78 measured 0.13542695m in. Each of the
  fourteen stepping sites got a one-line comment from H74 and several name a
  count the same way, so the question is how many of those counts are about the
  gap between the body being placed and the picture being taken and how many
  are about the whole span. **Count first** (H71, H74, H77): the census before
  any clause, and the cheap instrument is H82's own - the span reader run off
  disk against `codeOf`, which answers in 40ms.
  *done-when:* every stepping site's comment names the frames driven **after**
  the body it reads was last placed, or says that nothing places one; the count
  per site is in `PROGRESS.md`; and a clause or the census's header says that
  the two counts are different questions, so the next comment cannot quote the
  wrong one.

- [ ] **H177 (M)** **A warm browser for probes and subsets (P34 (3)).** Every probe and subset run launches a cold Chrome and boots the page; on this 12 GB machine that is most of a short proof's minutes and all of its memory risk. *done-when:* `scripts/probe.mjs` (and a suite subset, if the runner's isolation allows it) can keep one page per map and look booted and run several probe scripts against it, with a state reset between (round reset, look restored, the harness's own guards green), and a probe on the warm page reads the same as on a cold one for three Block R checks on both looks. *blocked:* nothing; P34 lifts P28's hold on new hygiene for it. Built 2026-12-07 on `job/H177` (`5db855e`: `probe --warm`, `scripts/warm.mjs`, the parity probe `scripts/h177-parity.mjs`; touched `src/tests/args.js`'s flag census), unrun. **2026-12-08 (Josh's morning sitting): parked on its done-when.** Merged with the tip on `job/H177-m` (`f1f0934`). `h177-parity.mjs` reads one DIFF a map, the same check both times: `the-real-look-is-foggy-hard-shadowed-and-graded-and-classic-comes-back` on the **classic-booted** page, cold against warm (plant real edge 6px over 11 luma cold, 5px over 7 warm, mean luma 21.6 / 20.2; yard 5 / 6px), both passing; the other five pairs a map SAME, and the warm probe ran four scripts on two looks with no guard line. Likely cause: a classic-booted page switched to real draws without its floor photographs until `maptextures.js` has loaded them, and a warm page already has them, so the warm page carries state no reset clears - whether that is H177's to fix or the cold read's is the next pass's call. Its census and both breaks are owed (break 2's run died on a DNS blip).
- [x] **H178 (M)** *Done 2026-12-08 (the 17:00 run, landed at `ce15750`; built and proved in Josh's morning sitting on `job/H178` `7ccf09c`):* a push to a `test/**` branch runs suite subsets and probes on a GitHub-hosted `ubuntu-latest` with Google Chrome stable; `send.mjs` builds the test commit on a temporary index so no working tree is touched, `collect.mjs` brings back RED / FLAKY / BENCHED. Parity clean at `007d2f2` (0 verdicts differ on 82 checks a look, both maps, both looks); the PC keeps the full verify (D149). Its first use as a landed tool is R10b's owed half, the same hour.* **Testers off the PC (P34 (4)).** A cloud environment that clones `phases-14-45`, runs `npm run probe` and suite subsets headless on its own SwiftShader Chromium, and writes the details file back. *done-when:* a parity run: the same commit, the same subset (the census set plus the Block R checks), both maps, plain and real, on the PC and in the cloud, with every verdict equal and the pixel readings within each check's own noise; the differences are listed. Until parity, cloud verdicts are advisory. Josh starts the cloud environment; the job writes the setup and the parity script. *blocked:* nothing. Built 2026-12-07 on `job/H178` (`aa09ed0`: `tools/cloud/setup.sh`, `run.sh`, `README.md`, `tools/parity.mjs`, `tools/meta.mjs`), unrun; the README lists what in `suite.mjs` assumes Windows. **Proved 2026-12-08 (Josh's morning sitting), on `job/H178` (`7ccf09c`), not yet landed.** Re-aimed at **GitHub Actions** (D149): `.github/workflows/cloud-test.yml` on `test/**`, `tools/cloud/send.mjs` (a temporary-index test commit: ref + tooling + break `--patch`), `tools/cloud/collect.mjs` (RED / FLAKY / BENCHED lines). Josh added the gh `workflow` scope. **Parity at `007d2f2`: 0 verdicts differ** on 82 checks a look, both maps, both looks; beyond noise only the audio sample rate (48,000 / 44,100) and one body pixel count (2.4%). Breaks caught in the cloud with the PC's numbers (R10d's reach, R12's legs at 0.041m frame 94, R10-sd's `finally`); `parity.mjs` exits 1 on a flipped verdict and 2 on another sha. The cloud's full suite at `9f5f104` took **37 minutes** (PC 100) and flaked two yard checks in one run of two (`the-real-shade-wears-the-real-figure-and-moves-like-it`, `the-ear-is-the-players-own-and-turns-with-the-camera`), so the PC verify stays the gate. Lands with the next batch (tools and `.github` only).
- [x] **H179 (S)** **Landed locally and UNVERIFIED** (Josh paused the sitting at 02:42Z, 2026-12-09, before any verify): on the local `phases-14-45` and on `origin/job/overnight-1209`, not live. *Done 2026-12-09 (Josh's overnight sitting, `b04275d` on `job/H179`, landed at `e89f9d2`; PROGRESS, *H179*):* `tools/cloud/judge.mjs` is the one verdict for the workflow and `collect.mjs`; `send.mjs --expect-red` is required with every `--patch`. Proved in six cloud runs: R10-cheap's two breaks CAUGHT, success on GitHub, collect 0; a comment-only patch and a wrong `--expect-red` MISSED, failure, collect 1; a plain red stays red and a plain green stays green. Verified with cycle 1. **A caught break reports green, so only real problems email Josh (D153).** Every cloud run that carries a deliberate break (`send.mjs --patch`) goes red on GitHub when the break is caught, which is the result wanted, and GitHub emails Josh a failure for each one. On 2026-12-08 he had nine failure emails: five were breaks caught as intended, one was the parity run's two known reds, and three were real (the real plant's hold at check 298, twice, and the yard flake). *Build:* (a) `send.mjs --expect-red "<regex over check ids>"`, written into `request.json` as `expectRed`; a `--patch` without it is refused (exit 2), so every break says what it must red. (b) `cloud-test.yml`'s last suite step: with no patch, unchanged (exit 0 or red). With a patch, the job is **green** only when the suite exited 1 (a red, not 2 a crash or hold, not 3 a second runner) and every run reds at least one check id matching `expectRed`; it is **red** when the break went unnoticed (exit 0, or nothing matching red), when the suite crashed or held, or when the artifact is missing. Other checks red beside the named one are fine (R10-cheap's break 2 redded three neighbours, and that spread was the finding). The step prints `BREAK CAUGHT: <map> <look> <id>` or `BREAK MISSED: <why>`. (c) `collect.mjs` says the same as GitHub: `CAUGHT:` / `MISSED:` lines beside the RED lines it already prints (the runner still quotes the detail), exit 0 when every job caught its break, 1 when any missed, 2 on a crash or missing artifact. Every runner brief and HANDOFF command that reads *collect exit 1 = caught* changes with it (HANDOFF is at 395 of 400 lines: edit in place, add none). (d) README's *A break* section. *done-when:* the two R10-cheap breaks (`r10cheap-break1.patch`, `r10cheap-break2.patch`, the 2026-12-08 scratchpad) re-sent at `646c5fd` with `--expect-red` naming the clause each redded that day: both GitHub runs **green**, no failure email, `collect.mjs` CAUGHT and exit 0. **Two breaks of H179 itself, each must go red on GitHub:** (1) a patch that changes nothing a check reads (a comment line) sent with `--expect-red` - BREAK MISSED, exit 1; (2) a real break sent with an `--expect-red` naming a check that stays green while another reds - MISSED, red. **Neighbour check:** a plain run with no patch over a subset with a known red stays red (e.g. `lit-pools-and-dark-gaps-are-actually-contrasty` on a real plant page, which R10-list has not fixed yet), and `parity.mjs` and `send.mjs --dry-run` behave as H178 proved them (no working tree touched). Prove from the job branch with `send.mjs --tooling job/H179`, so the new workflow runs before it lands. `tools/` and `.github/` only, outside every census root. **Not in scope:** a plain run that is expected to carry known reds (a measurement like R10b's) still goes red; if that noise matters, the same `--expect-red` on a plain run is the follow-up. *blocked:* nothing. **Take it in the 02:00 run of 2026-12-09, beside R10-list** (Josh, 2026-12-09, D153): no file overlaps Block R, so it does not cost R10-list a slot under D81.
- [ ] **H176 (S)** **The warm-up queues sixty frames the GPU process has not
  drawn, so a slow frame becomes a silent 600-second hold instead of sixty
  honest ones.** Measured by R10b (2026-12-07, PROGRESS *R10b, the real plant's
  warm-up hold*): `h.renderFrame` returns in 5-27ms because it only queues the
  GL commands, and a real plant frame then takes about **1.43s** of software-GL
  rasterising in the GPU process. Chrome's command buffer fills after about
  sixteen frames and the JS thread blocks until the backlog drains - 16 x 1.43s
  = 22.9s, which is the 23s stall measured at warm-up frame 32 on two passes,
  and the suite's 240-600s holds with 0 of 60 heartbeat reads answered are the
  same state with the GPU process slower still. Classic is the same shape with
  a smaller backlog (33.7s over sixty, frames 28/42/56 at 10.4/8.1/7.9s).
  *done-when:* the warm-up ends each frame on a 1x1 `readPixels` (or
  `gl.finish`) so one slow frame costs one frame's wait and the heartbeat is
  answered between frames, the per-frame cost is in the beat the watchdog
  reads, and a clause or the loop's own comment says the frame ms it reports
  are drawn frames and not queued ones. The drawing does not get cheaper: this
  is about a hang being legible, which is F10's whole subject.
  *blocked:* nothing, **but not to be taken during Block R** (P28) unless a
  gate red needs it - R10's flip is the thing that will make it urgent, since
  every full-picture check then pays the 1.43s.
  **2026-12-07 evening:** `e366faa` (a readback per warm-up frame) did not prevent the hold: its proof crashed a real **and a plain** plant page in warm-up beside three probes and another project's test run on this 12 GB machine, so contention holds pages too. `job/H176` `806703c` fence-polls each frame and beats while waiting, with its own ceiling; unproved, for a quiet machine. **2026-12-08: probably red on its own tip** (read, not run): `warmupcost.js`'s `a-stalled-warm-up-says-what-its-frames-had-cost` clause (b) wants one `.beat(` and one `yieldTask()` a warm-up frame, and the fence loop adds a second of each - amend the clause to count the loop's top-level beat. Neither of its breaks is visible to a check (the fence and the ceiling show only in the warm-up line). Merged with the tip on `job/H176-m`.

- [~] **H94 (S)** The journal is marked on frames and the gap is between
  bursts. H66 measured the blind spot: the widest interval between two marks
  is **1.00 of everything the plant loses and 1.16 of everything the yard
  loses**, so the whole of a run's loss would fit inside the one interval
  nobody watched, and the concentration the check reports is a concentration
  over the two thirds of the page that had marks in it. H65 added 210 marks a
  run and could not move that gap, and this is why the two are independent - a
  mark is handed to the journal by `AudioSystem.step()`, which runs on frames,
  and the gap is the quiet **between** bursts of frames, where the AUTO suite
  drives none at all (F4). **But a mark needs no frame**: `sample()` reads
  `context.currentTime` and advances nothing, which is H76's finding about
  `grab()` in another currency, so the suite can hand the journal a mark
  between checks for the price of a call. The seam is the runner that already
  brackets every check, `ui/autosuite.js`'s `runAutoTests` loop, which beats
  the heartbeat per check (F10) and is the one place that knows a check has
  ended; no `setTimeout` and no rAF frame is involved, so neither ban is
  touched (F13, F4), and the stretch arithmetic H54 wrote is unchanged -
  a mark between checks is a mark like any other.
  **Sized honestly: this is worth less than H66 thought when it started.**
  H92's floor does not need it, because a proven span is a lower bound
  whatever the coverage. What it buys is the *concentration* becoming a
  reading over a whole run, which is what would let the shape carry a verdict
  of its own and what would make the stretch's `atMs` mean something.
  *done-when:* the journal is handed a mark at the end of every check as well
  as on every drawn frame, `maxGapMs` on a full run of both maps is **under 5%
  of the loss** (`readCoverage()`'s `RESOLVED`, which H66 wrote for this), both
  numbers are in `PROGRESS.md` with the mark counts, and the shape is still
  `many-stretches` with its concentration now a reading over the run.
  **Partial, 2026-10-19, `fd3264a`:** the marks are in and the bar is not met.
  The runner marks the journal at the end of every check and four times a
  second in a pipeline wait - **484, 1,245, 455 and 1,157 marks between
  checks** on the four runs of batch 2's verify - and the widest gap came down
  from 1.00 and 1.16 of the loss to **0.42 and 0.16 on the plant (121.6s and
  131.4s against 287.1s and 836.8s unfed) and 0.44 and 0.23 on the yard (76.0s
  and 102.2s against 173.2s and 453.3s)**, against the 0.05 `RESOLVED` asks.
  The shape is still `many-stretches`. **What is left is a finding, not a
  tuning**: the widest gap is longer than any check's own clock on its run
  (the longest is 76.3s on the plant and 53.3s on the yard), so the blind spot
  is not one long check and a mark inside checks would not close it. Something
  between two marks takes longer than the check either side of it. The next
  step is to say where: the journal keeps the `atMs` its widest gap opened at,
  the runner's beat names the check in flight then, and the device check
  prints both - then the seam is the one that reading names.


- [~] **H101 (S)** Ten jobs are missing from the two files a reader orients
  from. Batch 3 of Josh's twenty (H12-H16, H19-H21) and H37, H49, H85-H93 were
  written up in `PROGRESS.md` and marked in this file, and **neither
  `PLAYTEST.md` nor `HANDOFF.md`'s Block H index got a line for any of them** -
  so `PLAYTEST.md`'s newest entry is H84 while the game has gained replays, a
  crash page, a bug report, a pause menu that restarts and changes map, a
  rebind that survives a reload and a settings record that clamps, none of
  which Josh has been told how to look at; and the index that is supposed to be
  one line a job skips from H84 to H70. H22 found this while adding its own
  line to both. The rule the index carries is that a job which adds a line
  takes one out (G1, 400 lines), so ten lines in means ten lines out, and the
  cheapest ten are the oldest Block H entries whose whole argument is in
  `PROGRESS.md` anyway. **Count first:** `grep "^## H" PROGRESS.md` against
  `grep "^- \*\*H" HANDOFF.md` and against `PLAYTEST.md`'s headings is the
  census, and it should be a line of a script rather than a reading, because
  this is the second time the two have come apart silently.
  *done-when:* every job with a `PROGRESS.md` entry has a line in the Block H
  index and a `PLAYTEST.md` entry if it is a Block C, D, E or H job, `HANDOFF.md`
  is still 400 lines, and a check or a script says so the next time they part.
  **Partial, 2026-11-03 (P1 had the lead take it in-session):** the prose is
  done - `PLAYTEST.md` gained an entry for each of the 19 jobs the census
  named (H12-H16, H19-H21, H37, H49, H85-H93; seven a player can try, twelve
  saying nothing in the game changed) and `HANDOFF.md`'s Block H index nine
  lines covering the 18 it lacked, at 399 of 400. **Left, as hygiene:** the
  census script and the check that reds when `PROGRESS.md`'s `## H` headings,
  the index and `PLAYTEST.md` part - and before it can be green, the gaps the
  scribe's throwaway census still finds: no index lead for H1, H2, H9, H23,
  H24, H25, H28, H29, H32, H34, H40, H46, H47, H51, H52, H55, H57, H62, H63,
  H64, H94 (H25, H55 and H64 appear nowhere in HANDOFF.md), and no PLAYTEST
  heading for H1, H2, H34, H38, H39, H45, H51, H53, H55, H58, H77, H94.


- [ ] **H103 (S)** The burst check cannot tell an interrupted burst from a short pause. `the-warden-fires-in-bursts-of-rounds-at-the-torso` calls any shot-to-shot gap over `rate + dt * 1.5` a burst boundary and records `gap - rate` as the pause, so eleven frames of *not firing* inside a burst read as a pause of 0.18s and the clause reds with *"config says 0.25-0.7"*. Found by K6 under `?seed=1637054825` on the plant and **attributed to the base**: it reproduces identically on a fully reverted pre-job tree, and the window drives the hardest preset, whose `aimSettle` is 0. The pause is real or the burst was interrupted, and the check should say which — the AI knows, since `_burstPause` is only non-zero for a drawn pause, so the honest reading is a pause the AI declares rather than one inferred from a gap. *done-when:* the check is green on both maps under `?seed=1637054825` and unseeded, no bound in `config.js` has moved, and a break that shortens a real pause below `engageBurstPauseMin` still reds it.
- [ ] **H104 (S)** `src/systems/combat.js` is 593 lines, seven from the 600 cap, and the ceiling reading K6's run printed names it as the nearest of eleven modules within fifty. The next job that touches combat cannot add a comment. Split it the way F3 split the others, by what the caller needs. *done-when:* no module but `config.js` is within twenty of 600, and the ceiling line of a full run says so.
- [ ] **H105 (S)** A quality change after a lost GL context is pinned by a check of its own. `a60fcbb` fixed it - a render target that outlived the loss deleted 13 GL objects into the dead context on the next quality change - and the only check that reads it is M1's, by its place in the registry after `a-lost-gl-context-is-caught-and-the-check-re-run`. *done-when:* a check stages a loss and a restore, changes the quality level and back, toggles night vision on and off, and reads `gl.getError()` 0 at each step on both maps; it reds with `post.contextRestored`'s body emptied; it runs alone and still reds, so it does not lean on the registry's order.
- [ ] **H106 (S)** A check cannot hand a frame out, so a job that owes Josh a
  picture stages its shot twice. M7 found it: a check runs inside the page and
  nothing in the page can write a PNG — only the node scripts can
  (`writePng` in `scripts/headless.mjs`, used by `probe.mjs` and `shot.mjs`).
  So M7's frames came from `m7-probe.js`, a scratchpad file repeating the
  check's wall search, standoff, `ai:false` match and hidden bodies line for
  line; the two can drift and only one of them is ever run by the suite. Let
  a check return a frame the runner writes — the report already carries a
  details JSON, and a named `dataUrl` beside a detail is the same road.
  *done-when:* a pixel check names a frame, a full run writes it under the
  run's own folder, and M7's probe file is deleted because the check is the
  only staging left.
  **And the cheap path Josh was offered does not scale past one builder a run
  (2026-11-20, the 17:00 run).** The protocol's economical option is to brief a
  builder to save the frame from the probe it is already running. But there is
  **one headless slot on this machine** and the suite refuses to run beside
  another runner, so of three concurrent builders only one can probe at all -
  this run gave the slot to K12 and then K14, which left J10 unable to
  photograph the camera change it had just made, although that change is one of
  the two most visible things the run did. So the end-of-run `npm run shot` set
  is not the fallback the protocol calls it; it is the only route for every job
  but one, and it costs three minutes plus a read of a folder of PNGs. This job
  is what makes the cheap path real, because a frame that comes out of the
  **verify** costs no extra run at all.
- [ ] **H107 (S)** TRAPS.md does not warn that a finished runner agent can
  re-deliver a stale report. This run's verify runner re-sent its *first*,
  pre-fix report four times after its monitors had expired and the fix had
  already landed and gone green — K4's red numbers, verbatim, indistinguishable
  from a fresh verdict on their contents alone. What caught it each time was
  reading the run by its agent id and output file rather than by the numbers in
  the message. The rule is cheap and worth writing down: a report is only the
  run named by the output file it quotes, and a run at a commit the tree has
  moved past is not a verdict on the tree. *done-when:* TRAPS.md carries the
  trap with the idiom (compare the report's `FILES` path and the commit it was
  started at against HEAD before acting on it), and a full verify after the
  edit is green, since three checks `fetch` that file.
  **Seen again 2026-12-08, the 17:00 run, with a second shape to warn about:** two
  cloud runners re-delivered their *own, correct* reports after handing back,
  because each had armed more than one marker watch and every one of them fired
  on the same line. Not a stale verdict this time — the same verdict twice — so
  it cost the lead's context rather than its judgement, about 2,500 tokens a
  copy, which is the thing delegating the suite exists to protect. **The cheap
  mitigation, found in the moment:** `TaskStop` on a runner whose report is
  already read and acted on, which ends its leftover watches at once. Worth a
  line in this job beside the stale-report rule, since the two faults share a
  cause (a finished agent that is still armed) and one sentence covers both.
- [ ] **H108 (S)** The ceiling summary names a module that has crept back
  above the length it was split to (D77, decided 2026-11-04: option 3). Today
  the runner's `ceiling:` line prints the cluster within 50 of 600 and
  nothing knows which of them were split once to get under it. A table of
  split modules and the length each was split or extracted to - read from
  the commits of H51, H53, H58, H61, H62, H69 and H70 onward, one row each,
  beside the summary code - and a second line: *"N modules are back above the
  length they were split to: <module> <now>/<split>, ..."*. Never a red, never
  an exit code. *done-when:* the line prints on a real run with the modules it
  names; a module bumped one line over its row in a scratch copy shows in it
  and the suite still exits 0.
- [x] **H109 (S)** Worktrees from finished runs are pruned — done 2026-11-19, under Done. Seven removed with their branches; the routine prunes each builder's worktree once its batch is verified, and TRAPS.md says so.
- [ ] **H110 (S)** A red's detail is truncated, mid-word, at 400 characters.
  K5/K10/M8's two break runs both wrote the plant's x-ray detail cut off at
  **exactly 400 characters** - once at `... 0/5 l`, once at `... 1.00m of
  1.00m; a` - in `--details`' own JSON as well as the printed output, so it is
  the harness filling `detail`, not the reporting of it. The reading a red is
  read by is the detail string: one break lost the `0/5` count it had just
  earned and the other lost every reading after its first line. 400 is a cap
  nothing announces. *done-when:* the cap is found and either raised past the
  longest detail the suite produces or made to announce itself (`...
  lived.
  **The eighth batch’s verify (2026-11-20) paid for this.** The two detail
  strings cut at 400 were exactly the two carrying the batch’s new
  measurements: the HUD’s ended mid-word at `... 0 px differ in the panel with
  and withou` and the Warden’s at `... 177 route points, lowest`, so the lowest
  the feet reached on the deck - the whole point of K14’s clause - is **not in
  the verify record**, and had to be read off the subset proof instead. The cap
  does not only lose a red’s reading; it loses a green’s evidence, which is the
  thing a verify exists to write down.
  **Third time, and this one hands over the lever (2026-12-02, the 02:00 run).** H122's
  proof, re-proof and break all three lost their tails: `detailLength` read **471**, **435**
  and **433** against a stored 400, so the break's red list stopped at *"...(-24.75, 1.50,
  -19.75) is"* and the pass fact at *"leg 0-1: 2 p"*. The numbers had to be read off the
  check's own clause set instead. What is new is that **`detailLength` is in the details
  JSON beside the cut string**: the harness measures the full length, keeps the number and
  throws the text away. So the cap is not undiscoverable after all - whatever writes
  `detailLength` knows what it truncated, and that is where to raise it or to announce it.
- [ ] **H111 (S)** `suite.mjs --help` starts a seventy-minute run.
  **It has now bitten three runs. Third time, 2026-11-22, the 02:00 run**: a
  runner agent sent to prove H125 ran `node scripts/suite.mjs --help` first, to
  read the flag list, and started a full verify writing to `/dev/null`; it
  reported the mistake rather than hiding it, and the lead stopped the tree
  (node 13388 and its headless Chrome child) - but the chain behind it then
  started the real subset on its own, so the cost was about seven minutes and
  one wasted Chrome launch. **The pattern is now the finding**: every victim so
  far was an agent reaching for a usage line that does not exist, which is the
  one thing the fix below removes. It is the cheapest unfixed trap in the file
  and it has cost three of the last twelve runs.
  **Confirmed by accident, 2026-11-21, the 17:00 run**:
  `node scripts/suite.mjs --help`, run to read the flag list, launched a
  real run that had to be killed after two minutes - the trap is live and it
  costs a lead's attention mid-run, not only a reader's patience. It does not
  implement `--help` and does not refuse an unknown flag: it ignores it and
  falls through to the default, which is both maps twice. A runner on
  2026-11-04 ran `node scripts/suite.mjs --help` to look up the flags, started
  a full suite by accident, could not see its output (the foreground call had
  timed out and been backgrounded, so its stdout went nowhere readable), and
  correctly refused to start the verify it had been sent to run - one suite at
  a time. The lead killed the tree (node 7996 and its headless Chrome 11788,
  taskkill /T) and started the verify again, fifteen minutes late. Two faults
  in one: there is no usage to ask for, and an undeclared flag is silent when
  `args.mjs` refuses a repeated one. *done-when:* `--help` (and `-h`) print the
  `FLAGS` table and exit 0 without launching anything; an undeclared flag is
  refused with `suite: REFUSED: unknown flag --x` and exit 2; a check asserts
  both, since `every-runner-reads-one-command-line-and-a-flag-given-twice-is-kept`
  already walks every `.mjs` the commands reach and knows what each declares;
  and TRAPS.md gets the line that any invocation of the suite is a real run.
- [ ] **H123 (S)** The main page may not fit a 720px window. H18's frame of
  it (2026-11-19) has the title at the top edge and the build stamp at the
  bottom edge; `every-main-menu-row-is-reachable-and-actionable-from-the-keyboard`
  measures the settings page (518px) and the controls page (703px), not the
  main one, which carries two cards, the role row, five buttons and the map
  label. *done-when:* the check measures the main page too, on both maps, and
  it fits 720px with nothing dropped - or the entry says why it may scroll.
  *Queued as a second **H111** on 2026-11-19 (PROGRESS: “A finding, queued as
  H111”) while H111 was already the `--help` job; renumbered H123 on 2026-11-20
  when the collision was noticed. Nothing else referenced it, and the older
  PROGRESS line is left as written.*

- [ ] **H112 (S)** K4's check may not need its PATROL pause any more. It held
  the Warden in a pause so its route started where it was placed, stepping
  round the freeze K11 fixed. *done-when:* the pause is removed and K4's check
  is green on both maps, or the entry says what it still steps round.

- [ ] **H113 (S)** The burst-landing floor after K8. K8 drew the aim per round
  and the burst-landing rate rose 0.563 / 0.578 to 0.669 / 0.670, so
  `MIN_BURST_LANDING_RATE` 0.486 now stands about 12.8 standard errors clear
  and its F17 table (0.400 / 0.432 at a 5.0-degree cone against 0.541 / 0.579
  at 4.0) describes the per-burst statistic. `tests/difficulty.js` is exactly
  600 lines. *done-when:* the module is split under the cap, a 5.0-degree cone
  is measured under per-round draws on both maps, and the floor sits between
  the two readings again, or the entry says why the stall seeds are enough.

- [x] **H114 (S)** The settle clause after K11 — done 2026-11-19, under Done. The settle clause of `quiesce-says-what-it-does-about-the-ai` in `src/tests/quiesce.js`; the prose in `tests/pixels.js`, `tests/quiescesites.js` and `tests/settlecircuit.js`.

- [ ] **H116 (S)** `shot.mjs` cannot photograph the Warden's HUD. M5 landed
  the alarm camera's live feed and the batch could not show Josh a single frame
  of it: `scripts/shot.mjs` boots as the Shade with no gadget placed, so there
  is no camera to feed a panel and no Warden HUD to put it in. The run shipped
  two three-quarter frames with a caption saying neither of the run's two jobs
  is visible in them, which is honest and not useful. The same gap hides K3's
  torch, the scoreboard and anything else role-gated. *done-when:* `shot.mjs`
  takes a flag that boots the Warden with a placed alarm camera (reusing what
  the camera-feed check already does to get there), the pose list has one frame
  that includes the HUD panel, and `npm run shot` writes it on both maps.
  **Second job hidden, and the done-when is aimed at the wrong half of the
  problem.** 2026-11-21 (the 02:00 run): J4 put the event feed on `hud.feed`,
  and the run shipped frames with a caption saying the job is not in them -
  word for word what this entry already says M5 cost. But the role gate is not
  the whole of it: the HUD is **DOM** (`src/ui/hud.js` writes `#bl-events` with
  `innerHTML`), and every frame `shot.mjs` writes comes from
  `renderer.domElement.toDataURL()` inside `look.js`, which reads the WebGL
  canvas and nothing layered over it. **So a new pose in `look.js` cannot
  satisfy this job**, whichever role boots: no `toDataURL` of the canvas will
  ever contain a HUD panel. The driver is `playwright-core` (`headless.mjs`
  imports `chromium`), so `page.screenshot()` is right there and does capture
  the DOM over the canvas. *Amended done-when:* `shot.mjs` grows a frame taken
  with `page.screenshot()` rather than a pose, booting the Warden with a placed
  alarm camera as before, and `npm run shot` writes it on both maps - the role
  flag is still needed, it is just not sufficient.
- [ ] **H117 (S)** The camera-feed check has no reading for `world.background`.
  M10 moved `overlay()`'s restores of `renderer.autoClear` and
  `world.background` into a `finally` too, but clause (b)'s `snapshot()` reads
  the mask, `autoClear` and the target and not the background, and the throw it
  induces comes from the feed render inside `silhouettes` - before `overlay()`
  - so the two restores M10 added there are asserted by nothing. *done-when:*
  `snapshot()` reads `world.background`, and a throw induced inside the overlay
  draw itself reds the clause when either of `overlay()`'s restores is taken
  out of its `finally`.
- [ ] **H118 (S)** M6's source clause reads nine modules by name. It lists
  `ai`, `ainav`, `aiperception`, `aihearing`, `aisearch`, `aialarm`, `aipatrol`,
  `aistate` and `detection` under `src/systems/`, so a tenth AI module written
  tomorrow is outside it and may read the feed with the check green - the same
  shape of hole the four source censuses closed by deciding membership from the
  tree rather than from a list. *done-when:* the clause reads every module under
  `src/systems/` that ran (`ranModulesUnder`), not a list, the count in its
  detail is that number, and a module added to the tree joins it with no edit.
- [ ] **H119 (S)** The H79 reading counts a check's own clock as a changed
  number. The 02:00 verify listed 35 plant and 37 yard checks answered
  differently between the two runs of a map, and the widest of them was
  `no-nan-after-sustained-stepping` at 11.08 -> 3682.90, a 100% change that is
  only the shared page's simulation clock: both runs read `600 steps,
  finite=true, new assertion failures=0`, and the field that moved is `sim=`,
  which is hours-into-the-page and cannot match between run 1 and run 2 by
  construction. A reading that always carries a 100% change is one the reader
  learns to skip, and skipping it is how H115 hid for a batch. *done-when:*
  measured first - count how many of the 35 and the 37 are a wall or simulation
  clock before choosing between naming the field in the reporter's comparison
  and having those checks not print the clock at all - then the H79 list is
  shorter by exactly the clock entries, every other entry reads as it did, and
  the reading says how many it dropped.
- [ ] **H120 (S)** `night.render` restores nothing on a throw, which is H115
  again on the path nobody looked at. M11 found it while putting the post
  path's render target back: `createNightVision`'s `render` in
  `src/nightvision.js` sets its target, draws the world, sets null, draws the
  pass scene, runs `overlay`, and restores the camera's layer mask on its
  **last line, with no `try`/`finally`**. So a throw in the scene draw leaves
  the night-vision target bound, and a throw in the pass draw or in `overlay`
  leaves the one camera stuck on layer 0 — the exact H115 failure M10 fixed on
  the other path, and `post.render` does not cover this one because it
  `return`s before its own `try`. *done-when:* the mask and the target come
  back from `night.render` in a `finally` the way M10 and M11 put them back in
  `post.render`, the night-vision check induces a throw on that path and reads
  both, and the frame's call count is unmoved (the target restore is
  conditional, as M11's is, or it costs a call on the happy path).
- [x] **H121 (S)** The boom's geometry is its own module — **LANDED 2026-12-01**. `src/entities/boomgeometry.js` (164) takes the five `boom*` pure functions off `agentvisual.js`, which imports them and re-exports all five under their own names so no caller moved; `registry.js` holds the shape as `the-booms-geometry-lives-in-its-own-module-and-the-rig-re-exports-it`, and `agentvisual.js` came down from 585 of the 600 cap. Green on both maps in the line's 11-29 sitting (five exports, all re-exported) and again in the closing green pass. **The break** — `boomUp` dropped from the import and its real body pasted above `export const VISUAL`, the move reverted for one symbol with an identical body so nothing behavioural changed — reds **clause 2** on both maps, naming the file and the symbol: "src/entities/agentvisual.js declares boomUp itself; it belongs to boomgeometry.js (H121)". Picked onto `line-1129` as `d49e270`. Built as `7796512` on
  `worktree-agent-a8aa3da285569f5a9` (2026-11-23 17:00; held by P6 branch 7,
  H131). `src/entities/boomgeometry.js` (164) holds the five functions moved
  **verbatim** - checked line for line, nothing lost, the only new text a
  header and a `CONFIG` import - and `agentvisual.js` is **445**, re-exporting
  all eight names so no call site and no check import changed. A new shape
  clause in `tests/registry.js` reds if any of the five moves back. Never run.
  *Resume:* `git cherry-pick 7796512`, prove with the census set and the camera
  and boom checks, run the break. **D105** records why it was taken although
  K14's split froze a quarter of a run: if a verify stalls on a camera or boom
  check, **this is the first suspect and the first revert**.
  `src/entities/agentvisual.js` is 582 lines of the 600 cap,
  18 left, after J10 added `boomOrigin` and the closing clear test. It was 535.
  That makes it the second of the cluster behind `src/tests/audiodevice.js`
  (597), and the next job to touch the boom will meet the ceiling rather than
  choose a seam. **The seam is already visible and it is `registry.js`'s
  shape**: `boomSweep`, `boomClear`, `boomDistance`, `boomUp` and now
  `boomOrigin` are five pure functions of the collision world that the rig
  calls and that `tests/cameraclip.js` imports by name — the boom's geometry,
  which is not the same subject as a figure's visual state. *done-when:* the
  boom's pure geometry is one module, `agentvisual.js` imports it, every call
  site and every check import is unchanged in behaviour, the cluster reading
  names the new sizes, and no number moves (H56 is the worked example of a
  split that changed no call site; H75 of one that changed five).
  — **done 2026-12-01**, landed in `9c89920` (P19, the whole line at once): the re-export break read red on both maps (*"does not re-export boomOrigin"*).
- [x] **H122 (S)** The route search and the cell predicates are their own module - done 2026-12-02, under Done (`083e8da` the move, `5d48df3` the clause that asked for a dead import). `searchCells`, `firmCell` and `segmentOnGround` in `src/mapgroundsearch.js` (109); `mapground.js` 578 -> 490. The yard climb check, measured three times a tree with the identical lone command: before 15,796/2,129/2,103ms, after 15,386/2,027/1,302ms, no stall. K16 is unblocked. Follow-ups H156 (the yard has no soft cell) and H157 (difficulty.js at the cap).
- [ ] **H124 (S)** TRAPS.md does not warn that the suite's dirty-tree line is
  benign, and does not say that bash cannot see a Windows process. This run
  lost its first proof to both. `suite: version.json: the working tree is
  dirty` is printed on **every** mid-job proof — `stampVersion` writes only
  from a clean tree, so a run started mid-job leaves the file alone rather than
  dirtying the tree it is judging (the comment at `const stamp =
  stampVersion(ROOT)` in `scripts/suite.mjs` says so) — and it was reported
  back as a refusal while the run was still launching Chrome, which prints
  nothing for minutes. Then the lead checked the process with bash `ps -p
  <pid>`, which in Git Bash sees only its own tree and not a Windows process,
  concluded the run had died, and started a second suite; exit 3 caught it.
  `.claude/agents/blackline-runner.md` is fixed (D99), but the trap belongs in
  the file every run reads. *done-when:* TRAPS.md names both — the benign
  stderr line with the reason it is benign, and `Get-CimInstance Win32_Process
  -Filter "Name='node.exe'"` as the only way to ask whether a
  suite is alive, with bash `ps` named as the wrong one — and
  `traps-md-holds-the-traps-and-handoff-points-at-it` is green.

- [x] **H125 (S)** `findTallFace` is a tripwire, not a helper - done 2026-11-22, under Done (`c041486`). The memo is inside the helper, so no call site changed; `tallFaceSearchStats()` and `the-tall-face-search-runs-once-a-map-and-every-later-caller-reads-the-cache` in `src/tests/scuff.js`. **The search costs 6 stepped frames, not ~1,580, so the cache is not the stall's fix** - H126 is what this job's measurements queued. The original entry follows. It walks
  every solid box times four faces and calls `shade.reset()` plus
  `stepFrames(3)` at each candidate - up to about 1,580 stepped frames,
  synchronous, no await - and returns at the first match, so its cost is how far
  down the box list a map's first qualifying face sits. **Five checks call it**
  (`a-climb-beyond-reach-bumps-poses-and-sounds` and
  `a-scuff-is-a-noise-the-warden-in-the-room-hears` in `scuff.js`,
  `the-third-person-boom-never-puts-the-camera-inside-the-world`,
  `a-vault-carries-the-speed-you-brought-to-it` in `feel.js`, and
  J6's `dustlight.js` when it lands), each paying the whole search again.
  On the **yard** it is close enough to the watchdog's 240s that unrelated work
  tips it over: it cost D100 two stalls and J12's proof, and it cost H122 this
  run - the same check passes in **14,968ms** on one tree and freezes for 240s
  on the next, which is a measurement no clause in the suite makes. Because the
  freeze is synchronous it kills the whole run, so one slow helper can take a
  verify with it. *done-when:* the search is computed once per (map, minRise)
  and cached on the harness, every existing caller reads the cache, a check
  holds that a second call does no stepping (a counter on `stepFrames`, or
  the measured duration of the second call under a stated fraction of the
  first), `a-climb-beyond-reach-bumps-poses-and-sounds` passes on the yard
  three times running, and its duration is recorded in HANDOFF so the next drift
  is visible. **H122 waits on this.**

- [ ] **H126 (M)** The yard stall is not the search, and the climb check's
  cost is the page's warmth. H125 cached `findTallFace` and **measured what the
  search actually costs: 6 stepped frames**, two candidates deep, on both maps -
  not the ~1,580 its own queue entry assumed. So the cache saves six frames a
  caller and **cannot be what tipped the yard over the 241s watchdog**, which
  means H122's revert, J12's park and J6's park all rest on a cause that is
  still unfound. What the same run did measure, on one tree and one map, is a
  **38x spread in `a-climb-beyond-reach-bumps-poses-and-sounds` by subset
  width alone**: 438ms as one of 32 checks, against **16,849ms** as one of 2
  with the cache intact and **15,971ms** as one of 2 with the cache
  deliberately broken - so the cache is not the variable and the subset width
  is. The yard repeats it inside one process (14,685ms, then 1,542ms and
  1,343ms), and the renderer's own accounting closes it: pipeline tail **78ms**
  on the cold run with the cost inside the check, **13,569ms and 13,588ms** on
  the two warm ones with the check down at 1.5s - the same shader and pipeline
  build, billed to the check when the page is cold and to the tail when it is
  not. That matches every reading in the record -
  14,968ms and 1,464ms from single-check subsets, 372ms and 349ms from a full
  verify - so the check's duration is dominated by **first-render cost on a cold
  page** (shader and pipeline build under SwiftShader), not by anything in the
  check. The 240s stalls were all narrow runs, so the honest reading is that
  they are the far tail of this same cost and not a hang in the job that was
  blamed. Every `while` in the step path advances (`mapground.js`'s three were
  read and are sound), but `_pullStraight` is quadratic with a sampled walk
  inside and is the one cost worth timing. *done-when:* the climb check's
  duration is read on the yard at three subset widths (2, ~32 and a full run),
  cold and warm, so the curve is a table and not an anecdote; the first-render
  share is separated from the check's own work by a reading taken after a warm-up
  render rather than before it; if warmth is confirmed as the cause, the finding
  is written where the next reader of a stall will meet it (TRAPS.md, and the
  stall paragraph in HANDOFF) and **a narrow subset stops being evidence of a
  stall**; and if it is not the cause, the remaining suspect is named with its
  own reading. H122, J12 and J6's parks are re-judged on the answer, not before
  it.
  **2026-11-22, a stall that is a job's** (D103): J5's 35-check subset froze at
  the death-camera framing check three runs in three, while its three-check
  subset passed and the same 35 passed on the base and with J7 - the opposite
  of the narrow-run shape above, and one that moves with a commit, so it can be
  bisected.
- [ ] **H127 (S)** `ragdoll-is-lite-and-freezes` reads the wrong axis for a tumble,
  and J3 grew a behaviour to satisfy it. Its "it never tumbled" clause drops a
  ragdoll with a hit along +X and asserts `mesh.rotation.x` moves. That was a
  fair proxy while the ragdoll was an undirected damped tumble on three spin
  axes; it is the wrong axis now the tumble follows the hit, because a body
  tipped by a blow along +X goes over about **Z**. J3 (2026-11-23) resolved it
  without touching the check, which is the rule - it gave the body a small roll
  about the hit's line (`CONFIG.effects.ragdollRoll`, 1.5 rad/s, signed by the
  twist draw), which is physically fair for a blow that does not land through
  the centre of mass and does read well. But the roll is now partly **load
  bearing for a clause that is measuring the wrong thing**, which is the shape
  HANDOFF's own lesson is about. *done-when:* the clause reads rotation about
  the axis the hit implies (or the rotation's total angle) rather than
  `rotation.x` specifically; it still reds on a body that does not tumble at
  all; and `CONFIG.effects.ragdollRoll` set to 0 leaves it **green**, so the
  roll is a styling number again and not a check's crutch.
- [ ] **H128 (S)** `src/main.js` is **592** of the 600 cap after J2's wiring -
  eight lines, and the next job that needs a line in the frame cannot have one.
  It is the fourth module at the wall after `src/tests/difficulty.js` (600,
  H113), `combat.js` (593, H104) and `agentvisual.js` (585, H121). Split it the
  way F3 split the others, by what the caller needs: `renderFrame`'s body is the
  obvious seam, and the harness-exposed object is a second. *done-when:* no
  module but `config.js` is within twenty of 600, and the ceiling line of a full
  run says so.
- [ ] **H129 (S)** Two config keys must stay equal and nothing holds them equal.
  J3 kept `CONFIG.effects.ragdollDuration` (0.9) as the hard cap the older
  checks read - `ragdoll-is-lite-and-freezes` and the `visual.js` drift check
  wait on it - and added `ragdollSettleSeconds` (0.9) for the settle the motion
  actually reaches. They are deliberately the same number, and the config
  comment says so, but a reader who tunes one has silently broken the other:
  the body would stop being stepped before or after the cap the checks expect.
  *done-when:* one is derived from the other, or a clause asserts they are equal
  and reds when they are not.
- [ ] **H130 (S)** A guard so a synthetic detonation cannot leave a real cloud.
  **Re-scoped by P6, 2026-11-23**; the entry it replaces blamed the proof
  *subset*, and that theory is dead - the **full suite** reproduced
  `effects-drain-when-idle: 100 smoke sprites still alive` (211.0s on the plant,
  at 275/277 in `running`), so the subset was never the variable. The cause was
  found by reading: `tests/impactfeel.js`'s `peakAt` emits a synthetic
  `gadget:detonate`, and for `type: 'smoke'` `effects.js` calls `smokeBurst` -
  a real 100-sprite cloud with **no gadget object behind it**, which the drain
  assertion is right to call a leak, and which the check then renders 80 frames
  from 2m inside. `105b93a` cured that one site with `h.effects.reset()`; this
  job stops the **fourth** site happening. `tests/audio.js` and `tests/quality.js`
  are the first two occurrences and both carry the same hand-written cure.
  *done-when:* a check or the runner fails any check that **ends** with
  `effects.pooledSprites > 0` and no live gadget, naming the check that left
  them, so the trap is structural and not three comments; the three existing
  sites still pass unedited; and `TRAPS.md` names it in one line. The breaking
  edit is removing any one of the three `h.effects.reset()` calls.
  **Do not raise `--stall` or `--stall-wait`** (D100, P3).

- [x] **H131 (M)** The suite cannot finish a **warm-up** on this machine, and
  until it can, nothing else in this file can be proved. 2026-11-23 17:00: the
  full gate froze 240s at 275/277 in `running`, then two narrow runs froze 241s
  in `warm-up` at the **same frame, 57/60, phase `warming`**, before a single
  check started (~5 minutes each). The 17:12 gate **did** reach 275/277, so the
  tree is not the variable - something degraded during the run. Readings taken:
  **56% CPU and 3.3GB free of 12GB** with nothing of the suite's running, beside
  Josh's browser (11 `chrome.exe`) and **another project's dev servers**
  (RicochetRoyale, ~12 node processes and five vite servers); **no orphaned
  headless Chrome existed**, so this is not a leak from a killed run. The
  standing hypothesis was that **a SwiftShader pipeline/shader build no longer
  fits inside the watchdog's 241s** on this machine - H125's "billed to whatever
  is cold", now billed to the warm-up's own tail - and that the 11-22 audit's
  "49 minutes beside another project's tests" was the same contention, cheaper.
  **That hypothesis is already half dead, and this is the job's best lead:**
  `npm run shot` ran **clean minutes later on the same machine, the same Chrome
  and the same software WebGL** - 10 frames, **61,248ms plant, 43,768ms yard**.
  So the machine can render, and quickly; it is the **suite's** warm-up path
  specifically that dies. **Start by diffing what `scripts/suite.mjs` does
  before its first warmed frame against what `scripts/shot.mjs` does** - the
  quality sampling and pinning, the harness wait, the assertion registration -
  rather than by measuring contention.
  *done-when:* a warm-up completes on the plant twice in a row from a cold
  start, and the reading that explains the difference is named - the memory or
  core contention measured with the other project's servers up and then down,
  or, if it is not contention, what frame 57 builds that frames 1-56 do not.
  Note it in TRAPS.md either way. **Do not raise `--stall` or `--stall-wait`**
  (D100, P3) and do not kill Josh's browser or another project's processes; if
  the cure is "close the other project's servers", that is a line in TRAPS.md
  and a sentence to Josh, not a thing this job does by force.

  **Done 2026-11-24** (`5da95f1`, the 02:00 run). Closed by **P10** on what it
  found rather than on its original done-when, which asked for one reading and
  turned out to have three. The deliverable is the instrument: `frameMs` and
  `warmMs` on the warming beat from a clock around each render, the sixty
  numbers on the run as `warmUp`, a `warm-up:` line per run, and both numbers
  in the watchdog's stall message - held by
  `a-stalled-warm-up-says-what-its-frames-had-cost` in `runnerguard.js`. Its
  first reading **retired the F5 claim** this entry rested on: the plant's frame
  1 costs 9ms and its dearest is **frame 44 at 9,624ms** of 37,344ms over the
  sixty; the yard reads 9ms and frame 40 at 9,038ms. Five attempts tonight gave
  four outcomes - 601s stalled in `pipeline-wait` at 31/31 pinned, a complete
  31-check run unpinned, 241s stalled in `running` at 13/31 unpinned on an audio
  check, and two clean runs - so the stall has **no single site** and the
  pipeline tail is now **87% of a run**. The explanation on a quiet machine is
  **H132**. Three reds found, two of them J2's, all fixed in the same commit.

- [ ] **H132 (S)** H131's unmet half: the same readings on a **quiet** machine,
  which is the only way to tell the load from the tree. Tonight's base carried
  another project's 13 node processes and five vite dev servers with 2.6GB free
  of 12GB, and this job cannot and must not change that (P11) - it needs Josh to
  have closed them. *done-when:* P8's canary is run **twice at the default pin**
  with those servers down; its `warm-up:` line, pipeline-tail share and free
  memory are set beside tonight's (36,870ms, 87%, 2.6GB) in `TRAPS.md`; P8's
  8-minute health line is replaced by the measured figure; and **P9's A/B** is
  taken in the same sitting - the canary back to back at `--cores 4` and
  `--cores 8`, two runs each, which is the only thing that may reopen the pin's
  default. Do not raise `--stall` or `--stall-wait` (D100, P3) and kill nothing
  of Josh's or another project's.

- [x] **H133 (S)** `runnerguard.js` split — **LANDED 2026-12-01**. Two verbatim moves: the ceiling chain (H63) to `src/tests/runnerceiling.js` (234) and the warm-up cost (H131) to `src/tests/warmupcost.js` (166), taking `runnerguard.js` from **590 of the 600 cap to 276** and unblocking H143, whose likely home it is. Both moved checks green on both maps in the line's sitting and in the closing green pass. **The break** — `frameMs` deleted from the warming `beat({...})` call in `scripts/suite.mjs` — reds `a-stalled-warm-up-says-what-its-frames-had-cost` on **(a)** on both maps: "the warming beat in /scripts/suite.mjs does not carry frameMs; a warm-up that freezes can then not say what its frames had cost (H131)", which is the check's own named break. Picked onto `line-1129` as `5728855`. Built as `69b7b0b` on
  H131's check landed and 561 before H134, so it is inside the 50-line band of
  the 600 ceiling and took that cluster from 15 to 16. **H134 first came back
  from it at 601 - one over the cap - and had to be rewritten tighter to land at
  590, which leaves ten lines of headroom for the next job that touches it. It
  is now the nearest module to the cap after `src/tests/difficulty.js` (600, 0
  left), and the third job in a row to add to it.**
  runner - the refusal to run beside another runner (H45), the summary's source
  ceiling (H63), and the warm-up's frame costs (H131) - and the seam is between
  them. *done-when:* the module is under about 400 lines with every clause and
  id unchanged, the move verified verbatim, and the runner's `ceiling:` line
  read after the split. Note that the warm-up clause must keep building the
  render call's name from two halves, or the file re-enrols itself in the pose
  census (the red H131 paid for).
  — **done 2026-12-01**, landed in `9c89920` (P19, the whole line at once): the break read red on both maps, *"the warming beat does not carry frameMs"*.

- [x] **H134 (S)** A killed run keeps the verdicts it already earned.
  Done 2026-11-25 (the 02:00 run), built 2026-11-24 as `39006da` and landed as
  `464471d`, its three holes fixed in `1fefb00`. `--details` was one
  `fs.writeFileSync` after everything, so each of the 17:00 run's three kills
  handed over nothing - 272, 269 and 258 earned verdicts thrown away. Now the
  page publishes its live results as `state.suiteSettled`, the watchdog's own
  5s poll carries out what settled since the last poll, and `suite.mjs`
  rewrites the file through `scripts/details.mjs`'s `writeDetails` from inside
  the hand-over and once more after the last map. `shapeResult` moved into
  `details.mjs` and its source is handed to both ends, so a carried-out entry
  and a finished one are one shape and a complete run's file is byte-identical
  (`detaildrift.mjs` and `suitereport.mjs` needed no change). Check
  `a-killed-run-keeps-the-verdicts-it-already-earned`; the break
  (`flushDetails(` to `void (` in the `onSettled` hand-over) reds its
  hand-over clause alone on both maps, and nothing else.
  **What the proof found, and it is the whole lesson of the job:** moving a
  shape out of a file leaves every clause that read it reading the wrong file.
  The canary came back **exit 1 with three reds on each map**, all of them
  H134's own and all source-reading: `detailflush.js` bound `uncommented` - the
  reader that keeps strings - to a name saying `code` (H68); and the H91 detail
  cut and the `ceiling` carry were both still read out of `suite.mjs`. The
  first was a rename to `said`; the other two were re-pointed at
  `/scripts/details.mjs` on H114's footing - same regex, same CONFIG number,
  read where the cut is now made - and the runner's half of the carry is now
  held as well, by name: `res.results.map(shape)` and `shapeResult.toString()`,
  because the clause as first written passed for any mapper while its message
  said "through the shaper" (P13 caught that).
  *Left:* **H133 is more urgent than it was.** `src/tests/runnerguard.js` is
  **590** of the 600 cap, from 444 at H70 and 561 before this job, and it first
  came back from this work at **601** - one over - and had to be rewritten
  tighter to land. It is now the nearest module to the cap after
  `src/tests/difficulty.js` at 600. Also left: the `new Function('return ' +
  src)()` at both ends works, and the check proves the built function matches
  the module's, but a shared pure module under `src/` importable by node and
  the page would be cleaner (a follow-up, not a blocker); and the flush rides
  the 5s poll, so it lags the last check by up to 5s and does nothing under
  `--stall 0` - a kill keeps nearly all of a run's verdicts, not quite all.
  **[Corrected by H136, 2026-11-25: it does not. `pipelinewait.js:158`'s direct `_runChecks([tail], true)` takes the carrier over, so a dead run's file stops at the end of `fuzz.js` and the two kills that measured it left 234 of ~269 and 214 of ~258 - about eleven minutes short of the kill.]**

- [ ] **H135 (S)** `shapeResult` is handed across two boundaries as source.
  H134 needed one shape for a result in the page, in the watchdog and in the
  runner, and got it by handing `shapeResult.toString()` to both ends and
  rebuilding it with `new Function('return ' + src)()`. It works - the served
  page has no CSP, and `detailflush.js` proves the rebuilt function answers
  exactly as the module's own - but a pure module under `src/` that node and
  the page can both import would say the same thing without an eval, and the
  precedent exists: `detaildrift.mjs` is imported by the page as it stands.
  Raised by the lead reviewing H134, 2026-11-24, as a follow-up and not a
  blocker. *done-when:* no `new Function` remains on the `--details` path, the
  shape is spelled once in a module both ends import, and `detailflush.js`'s
  clause that the two agree is kept rather than deleted.

- [x] **H136 (S)** H134's carrier dies at `pipelinewait.js` and takes the rest of
  a killed run's verdicts with it. **This is a defect in H134, found by reading
  after its first two full-length kills, and the mechanism is settled - no suite
  run is needed to diagnose it.** `autosuite.js`'s `_runChecks` publishes the
  live results array with `if (top) this.state.suiteSettled = results`, and the
  `if (top)` guard was written against a check that drives `runChecks`, which is
  depth-counted. But `src/tests/pipelinewait.js:158` calls
  `suite._runChecks([tail], true)` **directly**, on purpose, because its whole
  subject is what a *top-level* run does at its tail - so it bypasses the depth
  counter and hands `top` as `true`. That nested call **replaces**
  `state.suiteSettled` with its own one-element array, and from then on the
  watchdog's poll does `suiteSettled.slice(234)` against a length of 1, gets
  `[]` every time, and carries nothing out for the remainder of the run.
  **The evidence, from the two stages of 2026-11-25:** the plant died at check
  270 of 280 with **234** results on disk, the yard at 259 of 262 with **214**,
  and both files end on the **identical six ids in the same order** -
  `the-frame-budget-holds-everywhere-not-just-at-site-a`,
  `a-whole-match-leaks-nothing`, `random-real-input-never-breaks-anything`,
  `a-zero-size-viewport-does-not-blind-the-renderer`,
  `a-lost-gl-context-is-caught-and-the-check-re-run`,
  `the-state-machines-survive-each-other`. That last is the final check in
  `fuzz.js`, and `registerPipelineWait` is the **very next** module in
  `tests/index.js`. Both last writes were about **eleven minutes** before the
  kill, which is the seven minutes of checks after `fuzz.js` plus the
  watchdog's 240s. Identical on both maps is what rules load out: this is
  ordering, not pressure.
  *The fix, two candidates, the first preferred:* give `_runChecks` an explicit
  `publish` parameter that only `runChecks` sets, and only at depth 1, so a
  direct `_runChecks(tests, true)` runs top-level in every other respect and
  simply does not claim the carrier. Or let the first writer own it -
  `if (top && !this.state.suiteSettled)` - which works because the runner nulls
  `suiteSettled` before each map run's warm-up, so each map re-claims it once.
  Do **not** change `pipelinewait.js`: its direct call is deliberate and is the
  only way it can test a top-level tail.
  *done-when:* a killed run leaves a `--details` file whose result count is
  within five of the counter it died on, measured on a real kill; the clause in
  `detailflush.js` that holds the page publishing what it has settled is
  extended to hold that a nested or direct `_runChecks` cannot take the carrier
  over, with its own break; and H134's PROGRESS.md entry and QUEUE line are
  corrected, since both say a kill keeps "nearly all" and the measured figures
  are 234 of ~269 and 214 of ~258. **This is a question about the carrier, not
  about the stall** - do not read it as a fifth stall mechanism (TRAPS.md).
  Raised by the lead, 2026-11-25, from the two stages' own files.
  *Done 2026-11-25 (the 17:00 run), `54a28e0`.* `_runChecks(tests, top, publish = false)`,
  set only by the public `runChecks` and only at depth 1, so a direct
  `_runChecks(tests, true)` stays top-level in every other respect - it still pays
  the tail drain and still beats its own total - and simply does not own the
  carrier. `pipelinewait.js` untouched. `autosuite.js` 575 to 576;
  `detailflush.js` 173 to 225. The clause is **driven, not read**, which is the
  one half of H134 the page can exercise with no process: it takes the carrier by
  identity, drives both the direct call and a nested `runChecks`, and holds that
  neither replaces it nor appends into it - identity rather than length, because
  in a one-check subset the outer `results` is still empty. A source clause holds
  the third parameter at `false`. Proof under D109: the break (`if (publish)` to
  `if (top)`) **exit 1, 2 of 2 red on both maps**, naming the mechanism in its own
  words; the green run **exit 0, 29 of 29 on both maps**, red/flaky/skipped/
  expectedRed/unexpectedGreen all empty, 0 console errors, census set inside it,
  and `the-pipeline-wait-is-the-runs-number-and-not-a-checks` green on both maps.
  H134's QUEUE line and its two PROGRESS.md sentences are corrected in place.
  **The done-when's last clause is measured, twice, within ninety minutes of
  landing** - "within five of the counter it died on, measured on a real kill",
  and both kills came in nought off. Stage 1 died at 273 of 280 and its file held
  **273**, ending on `the-third-person-boom-never-puts-the-camera-inside-the-world`;
  the retry died at 270 of 280 and its file held **270**, ending on
  `a-warden-starting-a-patrol-leg-anywhere-reaches-its-node`. Both times the
  in-flight check was correctly absent, where the two kills before H136 stopped at
  the end of `fuzz.js` with 234 of ~269 and 214 of ~258. Nothing left open.
  Found: the break's own detail was **cut mid-word at 400 characters**, a third
  piece of evidence for H110; and the subset named a check registered only under
  `?hang=1`, so it ran nothing - **H138**.

- [x] **H137 (S)** "The named check differs each time" is false, and the victim
  set is small and repeating. `TRAPS.md` has held since 2026-11-24 that the
  check in flight at a stall differs at every death, naming three -
  `a-climbing-cell-outside-its-stairs-declared-width-is-never-firm`,
  `the-wardens-hud-carries-a-live-feed-from-its-camera-and-gives-the-one-camera-back`,
  `a-hit-stops-the-picture-without-costing-the-simulation-a-step` - and
  concludes the check is "probably the victim and not the cause". **Both deaths
  of 2026-11-25 landed on checks already on that list of three**: the plant at
  270 of 280 on the Warden's HUD feed, the yard at 259 of 262 on the hit-stop.
  So eight deaths now name three checks, two of them twice, and the sentence
  the inference rests on is not true as written. **This job counts; it does not
  propose a mechanism** (TRAPS.md forbids a fifth without a reading that
  distinguishes it from the fourth, and a repeating victim set is not yet one).
  Note both repeat offenders are plausibly heavy: the HUD feed stands up a
  second render target, and `camerafeed.js`'s floors are on HANDOFF's
  loose-but-declared list.
  *done-when:* every death on record is listed in one place in `TRAPS.md` with
  its date, map, run, phase, check n/N and in-flight id; the count per check is
  stated; and the sentence is rewritten to whatever the list supports -
  including "no check repeats" if the older records turn out to disagree with
  tonight's reading, since three of the eight are known only from prose. Since
  H134 the dead runs' own `--details` files survive, so future deaths can be
  counted from evidence rather than memory. Raised by the lead, 2026-11-25.
  *Done 2026-11-25 (the 17:00 run), `5efde1e` (built as `2e1f1f6` in its own
  worktree).* The count moved the ground twice: there are **twelve** heartbeat
  kills on record from 2026-11-23, not eight - four were never counted, among
  them a full gate at 275 of 277 on the hit-stop - and they name **five** ids, not
  three. One ledger table now holds every one, oldest first, with date, run, map,
  `died at`, phase, elapsed and in-flight id; **six of the twelve rows carry
  `unrecorded`** where the record genuinely never said, and a cell is never a
  guess. Strictly one id repeats (the hit-stop, twice); on the loose reading the
  hit-stop is three and the HUD feed two, and TRAPS.md states both and then says
  what the ledger **cannot** say - whether the victim set is small, half its rows
  being `unrecorded`. The fourth reading survives with its number rewritten,
  **nine of twelve** at or within ten checks of a finish, and the standing guard
  against a fifth mechanism is kept. Kills laid to a job's own code (K3, J12, J5,
  H122) are excluded and the ledger says so. TRAPS.md 1370 to 1395, net +25, the
  old five-row table and the scattered figures folded in rather than duplicated.
  `traps-md-holds-the-traps-and-handoff-points-at-it` gains a floor of twelve
  ISO-dated rows and a clause that each carries an `n of N` and an id or
  `unrecorded`; `donedef.js` 582 to **590** of 600 in eight lines. Proof under
  D109: the break (one row deleted) **exit 1**, floor clause red on both maps;
  the green run **exit 0, 29 of 29 on both maps**, nothing red or flaky, 0 console
  errors. **Left:** three of the twelve rows rest on prose, not on a
  `--details` file.
- [ ] **H138 (S)** A `--subset` alternative that matches no registered check
  runs nothing and says nothing. The green proof of 2026-11-25 asked for thirty
  checks and ran **twenty-nine** on each map. The missing one was
  `a-staged-hang-never-returns`, which is registered only inside
  `if (stagedHangRequested())` in `src/tests/heartbeat.js` - under `?hang=1`,
  which no gate passes - so the alternative was dead and the run was silent about
  it. It was caught only by counting the checks in the runner's report against
  the subset, which is TRAPS.md's rule and worked; but the rule is a habit and
  the next reader may not have it. The same shape is how a census subset silently
  runs 18 of 42 (2026-11-03), and that is the expensive version: a proof that
  looks green and covered nothing.
  *The fix:* after a run resolves its subset, the runner knows both the regex's
  alternatives and the ids that matched. Print the alternatives that matched
  **no** registered check, by name, on the summary - one line, beside
  `throttle:` - and say how many checks the subset asked for against how many it
  found. Do not make it red: an alternative may be legitimately absent, as this
  one is, and a gate that refuses to run over a conditionally-registered check
  would be worse than the silence. Splitting the regex on `|` at the top level is
  enough; a subset that is one regex with no alternation reports itself.
  *done-when:* a run whose subset names an id no registered check matches prints
  that id on its summary with the asked-for and found counts; an extended check
  in `src/tests/args.js` or `src/tests/runnerguard.js` holds the line's presence
  and its numbers by reading the runner's source the way the ceiling line is
  held, with its own break. Raised by the lead, 2026-11-25, from H136's own proof.

- [ ] **H139 (S)** **RE-SCOPE FIRST (2026-11-26, the 17:00 run): the premise
  below is wrong as written.** All three sub-stages banked that night printed a
  pipeline-tail figure on their own run line, and it is **43-53% of the wall**:
  281,624ms of 652,413ms (plant `^[e-s]`), 280,269 of 527,639 (yard `^[e-s]`),
  448,161 of 916,044 (yard `^[t-z]`). So the renderer's pipeline tail already
  measures most of the gap this job was written to measure, and F11 reports it.
  What is still unmeasured is only the remainder *after* the tail is taken out,
  which is a much smaller and differently-shaped quantity. Re-state the
  done-when against that before building anything.
  Original premise, kept for the record: nothing measures the ~39% of a run that is not inside a
  check. The two stages of 2026-11-26 died with their `--details` files
  holding every finished check's own `ms`, and summing them by hand gave
  **805.1s** of check time on the plant against ~1,409s from launch to the
  stall, and **658.4s** on the yard against ~1,116s - so about **61%** of each
  run is accounted for by the checks and the rest is somewhere else, the two
  maps within a point of each other. That gap is where a **4ms** check held the
  heartbeat still for 240s (TRAPS.md), and it is the one quantity that would
  separate "the checks got slower" from "the time between them got slower" on a
  loaded machine. H131 did exactly this for the warm-up's sixty frames and
  found three reds the day it landed.
  *The fix:* the runner already has the wall time and every check's `ms`. Print
  one `accounted:` line on the summary beside `throttle:` - the sum of check
  time, the wall, the percentage, and the warm-up's share of the remainder -
  and write the same three numbers into the `--details` file's run object, so a
  **killed** run carries them too and the next death is read in a minute rather
  than by hand. Do not make any of it red; it is a reading, not a verdict (H77).
  *done-when:* a full run of either map prints `accounted:` with the sum, the
  wall and the percentage, the same numbers are in the details file's run
  object, a run killed by the watchdog still has them there, and an extended
  check holds the line's presence and arithmetic by reading the runner's source
  the way the `ceiling:` line is held, with its own break. Raised by the lead,
  2026-11-26, from the two stages' details files.

- [ ] **H140 (S)** **RE-READ FIRST (2026-11-26, the 17:00 run): the gate was
  never counting this.** Yard pass 1 `^[t-z]` is the first *completed* run to
  reach the check since the sightings began, and it printed **`suite: OK`** with
  the check failing - `store-east@3` **384.20ms** on one sample - and the
  `bench only: the-frame-budget-holds-everywhere-not-just-at-site-a (fail here)`
  line naming it, with `benchDropsWithheld` empty. The bench drop is applied at
  **summary** time, so every earlier "standing red" sighting was an artifact of a
  **voided stage dying before the summary that drops it**. The check is loose on
  its own terms and the job still stands, but it is **not blocking a verify** and
  must not be written up as a red. A seventh and eighth sighting were taken that
  night inside voided stages (`hall-door@3` 722.80ms plant, `store-west-south@3`
  873.30ms yard) and are not verdicts either (P14: a voided stage's flushed rows
  are not verdicts).
  Original framing, kept for the record: `the-frame-budget-holds-everywhere-not-just-at-site-a` reds
  on a reading it says itself is unsound, and has now done it **five times at
  four viewpoints**: `hall-door@2` 231.40ms and `deck-south@2` 903.10ms on
  2026-11-25, `stair-corridor-head@1` **987.40ms** (plant) and
  `store-west-pocket@1` **457.10ms** (yard) on 2026-11-26. Its own detail reads
  *"costs 987.40ms on 1 sample, NOT a median - a median wants
  `?viewpointSamples=9`, which only `npm run bench` asks for, over the 8.33ms
  ceiling"*. So the check passes a verdict on one sample while naming the
  sample count it would need, and on a machine with 3.1GB free of 12GB that
  verdict is noise - four different worst viewpoints in two nights is the proof.
  It has never been a verdict anyone acted on, and it would red an otherwise
  green verify, which is the expensive version of this.
  *The fix is to strengthen it, not relax it:* under the suite, sample the worst
  viewpoint the nine times it asks for and judge the **median** against the
  unchanged 8.33ms ceiling. The ceiling does not move. If nine samples cannot be
  afforded inside a stage's budget, the fallback is **the PM's call** and not a
  quiet downgrade to a reading - say so in the brief.
  *done-when:* the check judges a median of nine samples on both maps with
  `config.js` untouched; a viewpoint made genuinely over budget (a break that
  slows one site's draw) still reds it, naming the median and the sample count;
  and the clause says which of the two it did. Raised by the lead, 2026-11-26,
  from the fifth sighting. **Ninth sighting, 2026-11-27**: plant `^[t-z]`, `site C@3`
  **779.60ms** - yet another distinct worst viewpoint, the seventh the sightings have
  named, and inside a *voided* stage, so
  it is not a verdict either (P14). The re-read above stands unchanged: the check
  is bench-dropped at summary time and is not blocking a verify.
  **Four more, 2026-11-29's completed two-run verify** - the first full verify
  since the re-read, and the first time the sightings are all verdicts the
  summary itself dropped: `deck-mid@0` **810.30ms** and `stair-hall-head@0`
  **27.00ms** (plant runs 1 and 2), `store-east-yard@3` **551.90ms** and
  `site-a@2` **584.80ms** (yard runs 3 and 4), each on one sample, four
  different worst viewpoints in four runs of the same two maps on one quiet
  machine. `stair-hall-head@0`'s **27.00ms** is the useful one: thirty times
  under the run beside it and still over the 8.33ms ceiling, so one sample
  spans two orders of magnitude and the check's own words about wanting nine
  are the whole story. The suite printed `suite: OK` and exited **0** all four
  times with the `bench only:` line naming it, so the re-read is now confirmed
  by a green verify and not only by a voided stage.

- [ ] **H141 (S)** `DEATHS_FLOOR` lags the ledger it guards. `src/tests/donedef.js`
  holds `DEATHS_FLOOR = 20` and `traps-md-holds-the-traps-and-handoff-points-at-it`
  asserts the ledger carries *at least* that many ISO-dated rows. The ledger reached
  **24** rows on 2026-11-27 and the floor was deliberately **not** raised that night:
  the five banked verify pieces carry only at an identical tree (P14, P15), and
  editing anything under `src/` would have voided them. So the ratchet is four rows
  slack, which is the one direction it was written to prevent, and the prose beside
  the ledger had already drifted to "sixteen deaths" against twenty rows before it
  was corrected from the rows. *The fix:* raise `DEATHS_FLOOR` to the ledger's row
  count at the time it is taken, and make the drift self-reporting rather than
  trusting the next lead to remember - have the check print the row count it read
  beside the floor in its detail line, pass or fail, so a slack ratchet is visible on
  every green run instead of only when someone greps. One constant and one detail
  string; `donedef.js` is at **590 of 600** lines, so it must not grow by more than
  ten. *done-when:* the floor equals the row count, the detail line names both
  numbers on a green run, and a break that deletes a ledger row still reds it naming
  the shortfall. **Take it only after the batch verifies** - it edits `src/` and
  would void the identical-tree carry of every banked piece. Raised by the lead,
  2026-11-27, from the four rows this run added.
- [x] **H142 (S)** A saved master volume is not the volume the game starts at.
  Found by I4's builder, 2026-11-27, and read by the lead: `unlock()` in
  `src/systems/audio.js` builds the live master at `CONFIG.audio.masterGain`
  (0.7) and never reads `SETTINGS.masterVolume`, and the only caller of
  `setMasterVolume` is the menu row (`panels.js` `onVolume`). So a player who
  saved 0.3 hears 0.7 every session until they touch the slider - H7 persists
  the number and nothing applies it. Game-facing, so P1 takes it first among
  hygiene. *The fix:* the live master starts at what I4's `mixer.target()` says
  (the saved level, or 0 while away and muting), the offline master stays at
  the design gain. *done-when:* a check sets a stored volume before an unlock
  and reads it on the live master - which needs a way to unlock twice in one
  page that `one-module-owns-the-audio-device` allows; find that first. Lands
  after I4, whose `mixer.js` it uses.
  — **done 2026-12-01** (`c4852d1`, with `d492a47` for the third fault the review found): `AudioSystem.applySavedMaster()` is the one place the starting level is decided and `unlock()` calls it, so the saved level arrives on a fresh graph and a graph built blurred-and-muting comes up silent; the offline master keeps the design gain. **37 of 37 on both maps**, flaky empty, 0 console errors, exit 0 — clause (g) reads *"a new graph's master came up at 0.310 for a saved 0.310, 0.000 away and muting, 0.310 away with the mute off"* and (h) *"unlock() calls applySavedMaster and leaves the design gain to the offline render"*. **The break** - `unlock()`'s call replaced by a direct `A.masterGain` assignment and `applySavedMaster` itself forced to the design gain - read red on both maps on its own clauses: *"a new graph's master came up at 0.700 when the saved level was 0.310"*, *"a graph built while away and muting came up at 0.700, want 0"* and *"unlock() does not call applySavedMaster()"*; the fifth message is past the detail string's invisible 400-character cut. `audio-graph-is-one-master-three-buses` stayed **green** on both maps, so nothing sprayed. **The check was built twice**: three fresh `createAudio` systems first, rejected on review because TRAPS's H32 sentence *"exactly one realtime audio context exists per page"* is what the record uses to attribute an intermittent device error — **D124**. Review also caught `audio-graph-is-one-master-three-buses` asserting the design gain on the live master, green only because both defaults are 0.7; the three buses have the same fault, queued as **H155**. `audio.js` ends at **588** of 600, queued as **H154**. **And the clause that proved it broke a different check.** Clause (h) fetched `src/systems/audio.js` for itself, which H96 ended, so the run's closing verify read **exit 1** on `the-resource-timing-buffer-has-room-for-every-request-the-page-makes` on both maps - 97 minutes for a two-line fault. Fixed in `b852eb3`: `moduleText(location.origin, ...)` in its place, costing nothing, because `audiocontext.js`'s owner census reads that file already and the cache is the page's rather than the run's. Attribution was git's and not a bisect's (**0** fetch calls in `tests/mixer.js` at `afdefbd`, **1** at `c4852d1`), and the break reading carries by **P19** - the fix touches this job's own check file and only where clause (h)'s text comes from, not what it asserts. Proved on a 16-prefix subset over both maps, 16 of 16 each, then on the re-verify. TRAPS.md carries why it was easy to walk into.

- [ ] **H151 (S)** A census that matches a proxy by name counts a module that
  only declares one. Found by the lead, 2026-12-01, from the stack's first run:
  `tests/padmenu.js` and `tests/padrebind.js` each wrote `const strike = (index)
  => {...}` for pressing a pad button, and `every-check-that-poses-a-body` read
  both as posing one. Neither imports `strikedrive.js`, neither calls
  `updateVisual` or `renderFrame`, neither reads a body: the **name** was the
  whole of the membership. Both were renamed to `pressPad` (`44d6255`), which
  fixes this instance and leaves the rule as it was. H67's entry says the
  criterion reads its proxies off the tree *because* "every caller of all five
  already calls `updateVisual` or `strike` in its own code" - true of callers,
  and this is the other case: a **local declaration** that shadows a proxy name
  and calls nothing. `READER_IGNORES` already carries "code naming something
  that is not the call" for the reader tables, so the shape has a home; the
  proxy match does not use it. *The fix:* a proxy call is counted only where the
  module does not declare that name itself (`const|let|var|function <name>`), or
  the red names which proxy and which line so the cause is readable without
  reading the criterion. *done-when:* a case module declaring a local `strike`
  and calling no proxy classifies as neither posed nor drawn, the criterion's own
  instrument still sees a real proxy call, and a break that drops the
  declaration test puts the case module back in the census. Its header says the
  membership rule "has been wrong twice"; this is the third.
- [ ] **H152 (S)** The pixel-floor census reads a count that is not pixels.
  Same run, same shape: `FLOORS` is `\b(?:count|masked|...)\s*<\s*(\d+)\b`, and
  `tests/padmenu.js`'s `const count = menu.rows.length; if (count < 3)` - a count
  of menu ROWS - went red asking to be scaled against the drawing buffer or
  added to `ALLOWED`. Both answers would have been false: `ALLOWED` is for pixel
  existence tripwires and this is not one, and scaling a row count by the buffer
  is nonsense. Renamed to `rows` (`44d6255`), which is what it holds. The census
  is right to be a name rule - its header argues that at length, and an
  expression reader "would start lying" - so this is not a call to widen it.
  *The fix is the smaller one:* the red should say that a floor it cannot place
  may simply be misnamed, and name the third answer (rename the variable) beside
  the two it offers, so the next reader does not reach for `ALLOWED`. *done-when:*
  the detail line offers all three answers, and a break that removes the rename
  wording still reds a real unscaled pixel floor with the same numbers.
- [ ] **H153 (S)** Five worktrees outlive the jobs that made them. Found by the
  lead, 2026-12-01, clearing this batch's eight under H109: `blackline-wt-k12`,
  `blackline-wt-j2c-diag`, `blackline-wt-land` (`land-i5-i7`),
  `blackline-wt-stage` (`stage-held-nine`) and `blackline-wt-ctl-2cc1d86` (a
  detached control tree) are still checked out beside the repo. The first is a
  job not in this batch; the others are landing and diagnostic trees whose work
  reached the branch long ago. They are not merely clutter: **H109 exists because
  `git add -A` in a tree with worktrees about stages another job's files**, and
  every stray tree is one more chance at that - a run that takes it is buying
  back a rule it already relies on. *The fix is a reading, not a rule:* for each,
  diff its new modules against HEAD the way this run did - the cherry-picked
  commits are **not** ancestors of HEAD, so ancestry proves nothing and the blob
  compare is the proof - then `git worktree remove` and `git branch -D`. Leave
  the harness's own `.claude/worktrees/agent-*` alone, one of which is locked.
  *done-when:* `git worktree list` names the repo and the harness's agent trees
  only, and no `wt-*` branch survives whose contribution is not either in
  `phases-14-45` byte for byte or recorded here as abandoned and why.
  **2026-12-08, the 17:00 run: the five named trees are all still there, and the
  harness's own have gone from one to nineteen.** `git worktree list` names **27**
  trees: the repo, the five this entry names, two job trees held on purpose
  (`h176-m`, `h177-m`) and **19** `.claude/worktrees/agent-*`, one per builder
  this org has ever run. Only the main checkout was dirty, so none is a human's
  work in progress. This entry tells a run to leave the agent trees alone, which
  was written when there was one of them; at nineteen full checkouts the H109
  hazard they carry is the same nineteen times over and the disk cost is real on
  a 12 GB machine. **So the job gains one question to answer first:** whether the
  harness's trees are still out of scope, or whether a run should remove the ones
  whose agent has reported and whose branch is an ancestor of `phases-14-45` or
  byte-identical to it. Filed as a finding, not opened: P28 allows no new hygiene
  job during Block R.

  **Same run, at its close: 27 is now 25, and the sweep has a third kind of
  leftover.** The verified batch's own two agent trees (H178's and
  R10-cheap's) came off with `git worktree remove` and `git branch -D` the
  moment the verify reported, both clean, which is H109's own routine and not
  this job - so this job's count is 25, not 27, and the agent trees it asks
  about are the ones whose jobs landed in earlier sittings. The third kind:
  **`origin` carries `test/**` branches that the cloud tester pushes**
  (`test/r10b-full-1208`, `test/r10b-plant-hold` as of today) and nothing
  deletes. They cost no disk here and carry no H109 hazard, but they are the
  same question one level out - whether a tool that creates refs should also
  retire them - so answer it here rather than as a fourth entry, and read
  `tools/cloud/README.md` before deciding, since re-sending a label reuses its
  branch.


- [x] **H154 (S)** The voice plumbing is its own module - done 2026-12-02, under Done (`973c042`, with `9450bd7` for the clause that named the realtime constructor and so reddened the sole-owner census). `src/systems/audiovoices.js` 105 lines importing config only; `audio.js` 588 -> 528, so N2's ~19 lines fit. `_destination` stays as a three-line seam - `audio-spatialises-everything-but-ui` and `tests/occlusion.js` both reach it by name - and the `occlusionFor` call stayed with it, which is why the new module needs no sibling. Sole-owner census still names `audio.js` alone (3 lines of 274 modules scanned). Near-cap cluster 16 -> 15.

- [ ] **H155 (S)** The graph check asserts a bus's design gain where the graph
  builds design times setting - the same fault as H142, one layer down. Found
  2026-12-01 while H142 was reviewed. `unlock()` sets each bus to
  `A.busGain[name] * SETTINGS[A.busSetting[name]]` (I4), and
  `audio-graph-is-one-master-three-buses` asserts `bus.gain.value` equals
  `A.busGain[name]` alone, within 1e-6. It passes only because `effectsVolume`,
  `ambienceVolume` and `interfaceVolume` all default to **1**. So a player who
  saved a bus slider anywhere else is a page this check reds on, for no fault of
  the game's - and a check that is green only at the defaults is not holding the
  thing it says it holds. H142's own half of this (the master) is fixed; this is
  the three buses. *The fix:* assert against `A.busGain[name] * SETTINGS[...]`,
  the expression `unlock()` builds, and name both numbers in the failure line, as
  H142's master clause now does. **Not a loosening** - the same exact equality
  against the correct target. *done-when:* the check is green with a bus setting
  moved off 1 before the graph is built, and red if a bus is built at its design
  gain alone.

- [ ] **H156 (S)** The yard's ground has **no soft cell**, so H122's firmness sweep is a
  plant-only assertion and nothing says so. Measured by H122's own check, 2026-12-02:
  `firmCell` agrees with `groundUnder` on **25,304** plant cells, **277 of them soft**, and
  on **15,328** yard cells with **0** soft. So the break that proves the clause has teeth -
  `firmCell` returning true unconditionally - reds on the plant and **cannot** red on the
  yard: there is no cell there whose own centre has nothing under it. That is a fact about
  the yard's geometry and not a fault, but a clause that can only fail on one map should say
  which map it is measuring, or the next reader reads a two-map proof where there is one.
  *done-when:* the clause names the soft-cell count per map in its `fact` and declares a map
  with none as *unmeasured* rather than passing silently, and the header says the break only
  reds where soft cells exist.

- [ ] **H157 (S)** `src/tests/difficulty.js` is at **exactly 600**, the cap, with **0 left**,
  and the ceiling line printed it that way on every run tonight (2026-12-02, the closing verify: *"15 modules
  within 50 of 600, nearest src/tests/difficulty.js at 600 (0 left)"*). It is not over the
  cap, so nothing is red - and the next line any job adds to it breaks the rule, with no
  warning that this is the file it will happen in. Fifteen modules sit within fifty, down from seventeen because H122 and H154 each took a file out of the cluster.
  *done-when:* the difficulty checks are split the way F3 split the others, by what the
  caller needs, `difficulty.js` is under about 450 with every clause and id unchanged, and
  the ceiling line of a full run names the new sizes.


- [ ] **H158 (S)** `RoomVerb.update` forms its values before it checks it has any, and only
  `audio.js` stops it throwing. Found by review of I10, 2026-12-02. `update()` calls
  `valuesFor(volume, context && context.sampleRate)` **above** its `if (!this.nodes) return`,
  and since I10 a finite volume with no rate throws by design - so a verb driven while the
  audio system has no context would throw once a frame. It cannot happen today: `step()` in
  `src/systems/audio.js` returns early on `!this.context`, so `update` is never reached
  without one. That guard is load-bearing and **nothing holds it** - a check that drove the
  verb directly, or a future caller, would find the throw. *done-when:* either `update`
  reads its rate after the guard it already has, or a check drives `RoomVerb.update` on a
  verb whose audio has no context and holds that it is a no-op rather than a throw; the
  no-rate throw itself stays, since a guessed rate is what I10 removed.


- [ ] **H159 (S)** HANDOFF.md passes its 400-line check at **140KB**, and the limit was never
  about lines. Found while orienting, 2026-12-02, the 17:00 run. The file's own second paragraph
  says why the cap exists - *"every run reads it and pays for every line"* - so it is a **cost**
  limit wearing a line count, and the clause in `src/tests/donedef.js` measures newlines only
  (`handoff.replace(...).split(/\r?\n/).length > HANDOFF_LINE_LIMIT`, 400). Measured across the
  record: **2026-10-01 `e0cfa7a` 393 lines / 36,882 bytes**; `44e71aa` 398 / 115,561; `afdefbd`
  398 / 130,432; `48e3f38` 398 / 136,128; `a252d89` 398 / 138,923; **HEAD 399 / 139,945**. The
  line count has not moved in two months and the bytes are **3.8x**, because a row rewritten in
  place is one line however long it grows - the "AUTO suite" row alone is **5,889** characters and
  the "Last audit" row 5,606. Every run pays that in orientation tokens, which is the one thing G1
  moved the traps out to stop. The G1 rule a job "takes a line out where it adds one" is satisfied
  by a rewrite that doubles a row, so the rule and the check both read the wrong quantity.
  *done-when:* the clause holds HANDOFF.md to a **byte or character** budget beside its lines (a
  number read off the file as it stands and declared with the reading that set it, so this job is a
  check and not a rewrite), the failure line names both readings, and a break that lengthens an
  existing row without adding a line reds it where today it passes. Trimming the file is **not**
  this job: it files what a trim would afterwards be held to.

- [ ] **H160 (S)** The pose census matches a proxy **call by name**, so a local function enrols a
  module that poses nothing. Found by N2, 2026-12-02: `src/tests/barks.js` named a four-line local
  helper `frame` - it calls `hud.update` and poses no body at all - and
  `every-check-that-poses-a-body-declares-what-the-breath-and-the-gait-do-to-it` went **red on both
  maps**, because `posecriterion.js` reads the proxy set off the tree (every name a module under
  `src/tests/` exports whose code reaches `updateVisual`: `frame` and `strike` from `strikedrive.js`,
  `photograph` and `photographPose` from `look.js`, `draw` from `positionreads.js`) and then tests
  whether a module **calls that name**, never whether the call resolves to that export. A local
  `frame`, `draw` or `strike` - all three ordinary words for a check helper - is a false member, and
  the only ways out are to rename the helper (what N2 did, with a comment saying why) or to declare a
  row that would be a lie. It also drags the census's own arithmetic down with it: the red carried
  *"the line counts 23 of 24 - 20 declared, 3 excluded by name"*, which is `addsUp` reporting the
  false member as an undeclared class. H61's header says the criterion "cannot be wrong tomorrow";
  it cannot be wrong by **omission** tomorrow, and this is the other direction. *done-when:* the
  criterion only counts a call it can tie to the proxy - the honest cheap version is that the module
  **imports** the name from the proxy module (which is how a real caller reaches it, and a local
  definition of the same name then cannot match) - a clause holds that a module with a local
  function named after a proxy and no such import is **not** in the census, and `barks.js`'s helper
  can go back to being called `frame` as its comment says.


- [ ] **H161 (S)** `src/main.js` is **597** of the 600 cap with **3 lines left**, and HANDOFF.md's
  Source row says **581**. Measured 2026-12-02 by N2, which found 595 where the record said 581 and
  left it at 597 for two lines (a declaration and a harness getter) - the system itself was created
  in `boot.js` precisely to avoid spending more. H128 filed this file at 592 and J8 has added since.
  Three lines is not a warning, it is a wall: the next job that touches `main.js` breaks the rule,
  and two of this run's three jobs had a reason to touch it. The stale number is the second one
  found in that row (the 2026-11-29 audit flagged `config.js`'s 2,476 against 2,709), so the row is
  not trustworthy for sizing a job - which is how N2's brief came to size a seam against the wrong
  ceiling. *done-when:* `main.js` is under about 480 by the split H128 asks for, taken by what the
  caller needs as F3 split the others, with every behaviour and the harness surface unchanged; and
  the ceiling line of a full run names the new size.


- [ ] **H163 (S)** A scheduled run cannot show Josh the HUD, and the HUD is his to decide.
  Found 2026-12-02 trying to send him N2's subtitle. `scripts/shot.mjs` photographs
  `renderer.domElement.toDataURL()` - **the WebGL canvas alone** - and the HUD is DOM over the top of
  it (`#bl-subtitle`, `#bl-*`), so no frame a scheduled run can make contains any of it. The Browser
  pane, which would capture the page, is forbidden in a scheduled run. So the one class of thing
  **D84 reserves to Josh** - styling - is, for everything drawn in DOM, the one class a scheduled run
  structurally cannot put in front of him. This run shipped D126 as a defensible default and had to
  describe the subtitle in words. *done-when:* `npm run shot` can write a frame with the HUD in it -
  a CDP `Page.captureScreenshot` beside the canvas path (headless.mjs already drives CDP) or an
  explicit `--page` flag - and one pose drives a bark so the subtitle is on screen in it; the check
  that proves it reads a pixel of the subtitle's own colour at its own place, so a frame that quietly
  lost the DOM again is red rather than merely emptier.
- [x] **H164 (S)** A check's `detail` is cut at **400 characters** with nothing saying so,
  so the end of a clause can vanish from the one record a verify leaves behind. Found
  2026-12-03 by K16a's proof: `the-ground-search-and-the-firmness-predicate-are-their-own-module`
  has a real detail of **435** characters on the plant and **433** on the yard and both were
  stored at 400, losing the tail mid-word; `a-planned-segment-clears-the-body-and-not-just-the-floor`
  hit the same cap on its green run, so the segment it found was readable only because the
  clause it names comes first. The data to fix it already exists - the details file carries
  `detailLength` beside the truncated string - so the cheap half is to say so. *done-when:* a
  stored detail that was cut carries a visible marker and its true length, a check holds that
  a 500-character detail round-trips either whole or visibly marked, and the two details above
  read complete or flagged.
  — **done 2026-12-04**, `320e91b`. A cut line carries `... [cut, <true length> of 400]` after the first 400 characters; a line at or under the budget is stored **bare, byte for byte as before**, and `detailLength` is unchanged. The literal `String(x.detail ?? '').slice(0, 400)` survives **verbatim** because `tests/runnerguard.js` reads it out of `details.mjs`'s text and holds its number equal to `CONFIG.debug.detailBudget` - the marker is built around the literal, not by replacing it with the constant, which is the tidy change that would have reddened the guard. `detailflush.js`'s old `shaped.detail.length === 400` assertion is gone (false by design now: the stored line is 421) and four clauses replace it - (a) 500 comes back as the first 400 then the marker naming 500 and 400 with `detailLength` 500, (b) the marker is machine-readable and a line that merely ends in a bracket is not read as cut, (c) exactly 400 is whole, (d) 399 is byte for byte. No key was added to the shape. **It proved itself in its own proof:** `a-killed-run-keeps-the-verdicts-it-already-earned` came back reading *"... the kill `... [cut, 493 of 400]`"* on both maps - its own detail is 493 characters and had been silently truncated on every run before this one. The break (the marker deleted, restored md5-identical) read exit 1 on both maps with **(a) and (b) red, (c) and (d) green**.
- [ ] **H165 (S)** `scripts/detaildrift.mjs` now sees a drift it could not see before, and the next reader of H79's number will not know why it moved. Found 2026-12-04 by H164, which it does not break: `skeleton()` replaces every number in a detail with a placeholder, so H164's `... [cut, N of 400]` marker is stable in the *prose* skeleton and cannot cause a **wording** drift. But a check whose detail length varies between the two runs of a map now shows a **numeric** drift where before the difference lay past the 400-character cut and was invisible - which is a new and honest signal, not a fault, and may add entries to the H79 "answered differently" reading. `detaildrift.mjs`'s own comment already knows about the cut (*"a detail line is cut at 400 characters (H42)"*) and is now one revision out of date. *done-when:* the module's header and that comment say what the marker does to a comparison; `compareDetails` either excludes the marker's two numbers from the numeric comparison or declares in one line why it counts them; and a check holds whichever was chosen, with a break that reds it.
- [ ] **H166 (M)** 23 checks on plant and 18 on the yard have been losing the end of their detail on every verify ever recorded, and nothing said so until H164's marker counted them. Found 2026-12-04 by H164's first full verify (`ff60035`): 82 `... [cut, N of 400]` lines across the four runs. The band over 600 characters is `every-route-reads-lit-from-its-foot` **1,666 / 1,411**, `every-vent-mouth-reads-by-contrast-from-its-approach` **923**, `a-body-at-rest-is-never-still-and-one-in-a-menu-always-is` **806 / 810**, `a-room-holds-its-sound-and-outdoors-only-slaps-it-back` **628 / 609** and `a-step-sounds-like-the-floor-under-it-and-metal-carries-further` **602 / 603 / 597**; the other 21 run 402 to 591 and are a follow-on, not this job. **Start at `a-warden-starting-a-patrol-leg-anywhere-reaches-its-node`** rather than at the longest: it was 433 of 400 on the plant after K16b's clause (e), and K16c (2026-12-05) added a `shortNote` after (e)'s fact, so a green clause's own sentence is now what the cut eats on the check two jobs have grown in a row. **The question this job answers first is whether 400 is the right number**, now that the true lengths are visible for the first time: the cap exists so a summary line stays readable, and `--details` has always carried the whole string, so raising it is cheap - but a check whose detail is four times the cap is a check that says too much, which no cap fixes. Raising it touches two places and no more, because `runnerguard.js:264` reads the slice literal out of `scripts/details.mjs` as text and reds unless it equals `CONFIG.debug.detailBudget` (`src/config.js:2459`) - that coupling is deliberate and must survive. *done-when:* the cap's number is defended in one line against this census, in `details.mjs`'s header; every check in the band over 600 either fits the cap or its own header says in one line why its detail cannot be shortened; `runnerguard.js`'s text check still holds the literal equal to the config (a break that changes one of the two reds it); and the census in HANDOFF's AUTO suite row is updated to what the next verify actually reports. *blocked:* nothing.
- [ ] **H167 (S)** The re-record procedure as written produces a fixture P23 refuses, because it says
  nothing about the seed. Found 2026-12-04 by K16b, the first job to re-record under P23.
  `tests/replays/record.js`'s header and `src/tests/replays.js`'s re-record sentence both give the
  command as `npm run probe -- --map <id> tests/replays/record.js`, and `record.js` calls `initMatch`
  with **no seed**, so `deriveSeed` falls through to `Date.now() >>> 0` and the new file carries a
  different `seed` from the one it replaces. P23 point 2 requires `seed` identical and stops the
  re-record otherwise, so the documented command cannot be used for the only purpose it exists for.
  K16b got through it with `--query "seed=1395586586"` (plant) and `--query "seed=1395624846"`
  (yard), read out of each fixture - two commands nobody had written down.
  *done-when:* both headers give the command **with** `--query "seed=<the seed in the fixture being
  replaced>"` and say why (P23 point 2), and a check asserts it rather than trusting the prose - the
  cheap form is that every file in `tests/replays/index.json` has a `seed` and a `build`, and that
  `record.js`'s text names `--query` and `seed`, so deleting the sentence reds it. Changing
  `record.js`'s **input route** is a PM call under P23 and this job must not touch it; a seed is not
  the input route, but prefer the documented `--query` over editing the file at all.
- [x] **H162 (S)** An empty `flaky` list is read as evidence at `--runs 1`, where it cannot be.
  Found 2026-12-02 while attributing a red: a per-job proof is `--runs 1 --map plant --map yard` by
  P2, flakiness is a disagreement **between two runs of one map**, and the report still prints
  `flaky: []` - which reads exactly like the empty list a two-run verify earns. The 17:00 run read
  that empty list beside a red that appeared on one map only and had to spend a second run to learn
  the list had never been measured. *done-when:* the report says flakiness was **not measured** when
  no map ran twice (a `flakyMeasured: false` in the JSON and a word for it in the runner's summary,
  so neither a reader nor a scheduled session can mistake the two), and a break that sets `--runs 2`
  makes it say measured again.
  **Done 2026-12-05** (the 17:00 run) - `1e13274`, taken as the run's one
  hygiene tail job under P1 (the next game-facing job was O1b, an M that would
  not have finished). `flakyReading(runs, maps)` and `sayFlakyReading(r)` in
  `scripts/detaildrift.mjs` (167 -> 198); `judge()` writes `flakyMeasured` and
  `flakyByMap`, `summary()` prints the line (`suitereport.mjs` 446 -> 453).
  **Derived from the run count and written nowhere else**, and true only when
  **every** map ran twice - plant twice with yard once is not a measured run
  and the line names the yard. Nothing about the verdict moved: `ok`, every
  exit code and the contents of `flaky` are untouched.
  **The rule went where the page can test it.** `suitereport.mjs` imports four
  node builtins and cannot load in the page, so a check there could only grep
  its source; `detaildrift.mjs` has none *so the page can import it* (H79) and
  `src/tests/detaildrift.js` already does - the seam `scripts/args.mjs` exists
  on. So `a-report-where-no-map-ran-twice-says-flaky-was-not-measured` (a
  second check inside `src/tests/runnerguard.js`, 276 -> 326, so `index.js` is
  untouched and no new module joined the four censuses) **drives the real
  functions** on three report shapes and reads the answers back; the source
  read, comments stripped, holds only the two wires - that `judge()` writes
  `flakyMeasured` from `flakyReading()` and `summary()` calls
  `sayFlakyReading()`, so the JSON cannot say it while the runner stays silent.
  **The done-when's "a break that sets `--runs 2`" is a clause and not a run**,
  so the pair is held every suite.
  Proved green 7/7 on both maps, exit 0, 0 console errors - **and its own line
  is in the summary of the run that proved it**: *"flaky: not measured (plant 1
  run, yard 1 run) - it is a disagreement between two runs of one map, so an
  empty list here is no evidence"*, with `flakyMeasured: false` and
  `flakyByMap: [{plant,1},{yard,1}]` in the JSON. The break (`measured` made
  unconditionally true, the defect as it stood) reds it on both maps:
  *"one-run clause: a run of one plant and one yard reads flakyMeasured true; nothing could have disagreed; mixed clause: plant twice and yard once reads wholly measured"*.

  **Follow-up `e13717f` (the lead, same run).** The batch verify reddened on
  `only-sourcetext-owns-the-two-source-readers-and-no-name-claims-the-wrong-one`
  on both maps and all four runs: line 313 bound `uncommented` to a name that
  says code (H68). Fixed by moving the call to **`codeOf`** rather than
  renaming the binding - both needles are a call and a property, which is the
  question the strong reader exists for (H62), and neither line carries a
  string or a comment, so the clause is stronger after the fix than before.
  **The step that would have caught it in two minutes was dropped from this
  job's proof**: P2's census set holds `only-sourcetext-owns` and is part of
  every job's proof, and this job's seven-check subset was not it. TRAPS.md now
  says a job that adds no module still owes the set.

## Block K — the Warden as an opponent

A third-sized pass (D50). The rule to protect: the Warden stays grounded.
Order by P1 (2026-11-03): K1 first (the largest change to what a friend meets,
spec settled), K6 second (it owns H99's standing fresh-seed red), then K2, K3,
K4, K5, K7.

- [ ] **H143 (S)** The suite says nothing when a check holds the page past the
  watchdog. J2b found `a-hit-stops-the-picture-without-costing-the-simulation-a-step`
  blocking the page for about 330s against `--stall`'s 240s, and the only way it
  was ever going to be found was a verify dying somewhere else (D114). The suite
  already measures every check's ms and `--details` writes it, so the reading
  exists and nothing reads it back. *The fix:* a check that reads the run's own
  per-check ms and reds when any check is past a declared floor — **120s, half of
  `--stall`, set by P17** — naming the slowest check and its ms in the
  detail line pass or fail, so a page-holding check is caught by the suite
  instead of by a killed verify. The floor belongs in `CONFIG.debug` beside
  `pipelineWaitBudgetMs`. Likely home is `src/tests/runnerguard.js`, which is
  **590 of 600** and wants **H133**'s split first, so take H133 as its
  prerequisite or put the check in `donedef.js`. **Amended by P18:** it also
  writes each check's **rendered-frame count** to `--details` and prints a
  `frames:` line with the total and the ten heaviest, and it reads a check's
  time with whatever drain the runner can attribute to it - a rendered frame
  costs 0.8-1.4s here, so a frame count is what makes a slow check readable
  rather than mysterious. **The first verify that carries that census returns to
  the PM**, and a suite-wide cheap picture is opened or refused on that number
  and not before. *done-when:* the check reds on a tree where a check is
  deliberately slowed past the floor and greens on the branch as it stands, its
  detail names the slowest check on both maps, and the `frames:` line names the
  ten heaviest by rendered frames.
  **I9b is the second instance and the first that killed a branch** (2026-11-30):
  `the-sprint-kick-widens-the-lens...` recorded hundreds of full-size frames with
  no `cheapPicture` and no `drainAfter`, and 380,341ms of queued rasterization
  starved the next check until `--stall` killed the run, three times. H102's was
  the first. So the amendment is not a tidy-up: **it is the only thing that would
  have caught either of them before a verify died**, and it should read every
  registered check's recorded frame count rather than trusting a declaration.
  **This run read that number back, and it is not readable as it stands**
  (2026-12-01, the batch verify): `--details` already carries a per-check
  `draws: {total, underAi, withoutAi}`, so the census the amendment asks for can
  be rehearsed today without writing a line - and over the green verify it puts
  **48 of 294** plant checks past P18's 60, topped by
  `the-widest-cone-kills-at-range` at **29,211 frames in 16,753ms** and
  `shade-invariants-under-fuzz` at **18,000 in 105ms**. Eighteen thousand
  pictures cannot be drawn in 105ms on a machine where one costs 0.8-1.4s, so
  `draws.total` counts **simulation steps and command recordings together with
  pictures**, and a 60-*picture* line cannot be read off it. So the amendment
  carries a prerequisite inside itself: the harness must count a **full picture**
  apart from a cheap one before the census it writes means anything, or the
  `frames:` line reds 48 checks on its first run and most of them falsely. That
  is also why the stall this run survived is **not** attributable yet - the check
  in flight queues 95 and costs 252ms, which says nothing either way.
  *Added to done-when:* the `frames:` total for `shade-invariants-under-fuzz` is
  **0** full pictures, and for `the-sprint-kick-widens-the-lens...` it is the
  hundreds that killed I9b - a census that cannot tell those two apart is not
  the census P18 asked for.
- [x] **H145 (S)** `src/tests/breathcensus.js` is **599 of 600 on `phases-14-45`** - **one line left** - after R2a's `wardenrig.js` row (2026-12-06), where it was 596 on `stage-held-nine` after the `crouchcam.js` and `crouchfeet.js` rows (2026-11-29). Every new check that poses a body adds a row, so **the next one does not meet the wall, it is the wall**: the run's ceiling line names `difficulty.js` at 600 and not this file, so a brief that reads only that line will walk into this one. Several remaining Block R jobs owe a census row (R4, R5 and R6 each pose or draw a body), so this is now in front of them rather than behind. *done-when:* `POSED` moves to its own module the way `DRAWN` lives in `breathdrawn.js` - verbatim, read from there, the new file added to `OWN_FILES` so the census does not enrol its own table - and `breathcensus.js` is under about 450 with every clause and id unchanged. **Done 2026-12-07:** landed `48a9bbe` (from `job/H145` `c8bddc5`); the census set green with it on both pages in R13's smokes; `breathcensus.js` 600 -> 469. Awaiting the 17:00 gate.
- [ ] **H144 (S)** A subset prefix that matches no check shrinks the instrument
  silently. J2d's 49-id proof ran 48 checks a map, and the missing one was the
  prefix `f4-probe` - which is not a check at all: `tests/engine.js:185` hands
  it to `suite.runChecks()` from **inside** the F4 loop check's own body, so it
  is never registered and no `--subset` can ever match it. The instrument's list
  holds **42 prefixes and runs 41 checks**, every other prefix matching exactly
  one - so its recorded check counts were right and only the word *ids* was
  wrong. **J2d's first reading of this was itself wrong**, recording 40 runnable
  and the deaths as one short, because it reasoned from the prose rather than
  counting the ids a run reported; the three instrument runs then read 41 a map
  and the runner said so. That is the cost this job removes: the only way to
  learn the real number was a script over a details file. *The fix:* the
  suite reads its own `--subset` as alternatives, and for any alternative that
  matched no registered id on a map it prints one `subset:` line naming the
  unmatched prefixes and the count it actually ran - so the instrument's size
  is a reading and not a tally kept by hand in a trap file. Not a red: a
  deliberately narrow subset on an older tree is a legitimate run, and H138's
  lesson is about *knowing*, not about refusing. *done-when:* a check drives
  the parser with a subset carrying one real id and one that matches nothing
  and reads the unmatched prefix back out of the line, and the suite's own
  output names `f4-probe` when it is asked for. The count in TRAPS.md is
  already corrected (J2d).
- [ ] **H146 (S)** `probe.easedIn` in `src/entities/agentvisual.js` is **written and read by nothing** (2026-11-29, found by
  J14's break). The boom's probe counts every frame the closing clear test pulled the eased camera in, at
  `agentvisual.js:452`, and a grep of `src/` and `scripts/` finds no other mention of the field: `cameraclip.js`'s clause (c)
  derives its own count from the per-frame `probe.eased` boolean instead (`if (probe.eased) along.eased++`), which is the right
  way round - a check that read the game's own tally would agree with it whatever it said - but it leaves a counter in the rig
  that looks like the closing test's instrument and is not. **It cost a runner pass**: a break that removed `probe.easedIn++`
  and kept the pull-in stayed green on both maps, because the clause never reads it. *The fix:* drop the field from the probe
  literal and its increment, unless a reading wants it, in which case a check must read it. *done-when:* no field of
  `_boomProbe` is written without a reader, held by a clause that reads the literal's own keys against the greps of `src/` and
  `scripts/` - which generalises the finding rather than deleting one line, and `pulledBy`, `casts`, `originAt` and the rest are
  the same shape unexamined.
- [ ] **H147 (S)** Two checks now carry more claims than `debug.detailBudget` **400**
  can hold, and the cut is **silent** (2026-11-30, found by I9a's proof). Measured on
  both maps, identical on each: `a-killed-run-keeps-the-verdicts-it-already-earned`
  writes **493** characters and
  `one-module-owns-the-audio-device-and-an-offline-render-gives-it-back` **480**; the
  runner keeps 400, so both lines end mid-sentence in the details file itself -
  "...and the flag defaults to false; the kill " and "...a render asked to give up at
  once answered null, ". **The readings cut off are the newest ones**, which is the
  worst end to lose: a line is read tail-first when something has just changed. H91
  makes exactly this a **red** for a check that declares `census: true` ("a census
  that passes with a line the runner would cut is read short") and neither of these
  declares it, so nothing reds and nothing says a word. **The cheap fix is the wrong
  one**: the first of those lines was already at **392** characters before I9a added
  to it, so there is no room to buy, and buying it would mean deleting another job's
  reading. The budget is what wants arguing - 400 was set for a census's one-line
  membership list, and a check that makes six claims cannot report six readings in
  it. *done-when:* either `detailBudget` carries a number argued for a multi-claim
  check, with the measurement above in its comment, and both lines fit; or H91's red
  is widened past `census: true` so a cut line is never silent again - and either way
  a check reds on the cut and names the check and its length. **Not by trimming
  readings.**
  I9b nearly made it three. The sprint-kick check's detail read **368** of the
  **400** `debug.detailBudget` in the 11-29 verify, and the frame count the fix
  adds was first written `; records N frames at 320x180` - which would have taken
  it past the budget and had the reading cut in silence. It went in as
  `; N frames` (about 382) instead. The budget is now a thing a job has to check
  by hand, which is what this job is for.
- [ ] **H148 (S)** `npm run stamp` refuses in silence and **exits 0** doing it, and it has shipped a stale stamp
  **twice in two runs** (2026-11-29 and 2026-11-30). `scripts/version.mjs` writes only from a clean tree; dirty, it
  prints `version.json: left alone - the working tree is dirty` at `version.mjs:115` and returns 0. So the protocol's
  own `npm run stamp` then `git add version.json` ships whatever was already there - both times the closing verify's
  own stamp, several commits stale - under a commit message naming the hash it did not write, and both times the next
  commit was a correction. A verify always leaves `version.json` dirty, so the stamp straight after a verify is exactly
  the one that refuses. *The fix:* refusing is a failure of what was asked, so exit non-zero on it (and keep exit 0 for
  a write and for "already current"), so a `&&` chain stops instead of committing a lie. *done-when:* `version.mjs`
  exits non-zero when it declines to write, a check drives it both ways and reads the exit code (a dirty tree refusing
  and a clean tree writing), and TRAPS.md's entry points at the check instead of at a habit.
  **Three in three runs** (2026-12-01): the batch's `Record batch:` commit was followed by the
  protocol's `npm run stamp`, and it declined again - `left alone - the working tree is dirty`, exit 0,
  with the verify's own `afdefbd` sitting in the file. It shipped nothing stale this time only because
  the lead read the line rather than the exit code, and the recovery is one step nobody has written
  down: **`git checkout -- version.json` first** - the dirt is the file the stamp is about to rewrite, so
  discarding it loses nothing (D52) and the tree is then clean enough for `version.mjs` to write. Three
  runs have now each paid for that step by hand. *Add to done-when:* TRAPS.md's entry names the discard as
  the recovery, so the next run does not have to re-derive it from a refusal that exits 0.
  **Second occurrence, 2026-12-06 (the 02:00 run).** `npm run stamp` was run with `version.json` still modified from the stamp the run's own first measurement had done, refused in one line, exited 0, and `Stamp 06cb57b` shipped `aa6a5cd` - a commit whose message names a hash its file does not contain. Caught only because the lead read the output. The safe sequence, until this job lands, is **stamp last, immediately before `git add version.json`**, never first. **And it bit a second time in the same run, after that lesson was written down, because the lesson was wrong.** The `Record batch` commit did stamp last, immediately before the add, and still shipped `5826949`: **the dirty file is `version.json` itself.** The verify stamps at its start, that leaves the tree dirty, and `npm run stamp` then refuses *on the very file it is being asked to write*. No ordering of stamp-and-add escapes it. **The sequence that does work: clean `version.json` first** - `git checkout -- version.json`, or commit it as its own stamp - **then** stamp, **then** add. Four occurrences on record now, two of them inside the run of 2026-12-06. *And the fix is bigger than the exit code:* a tool whose precondition is "the tree is clean" and whose only output is a tracked file will always trip over its own last run, so **exempting `version.json` from its own dirty check** belongs in this job beside refusing loudly.
- [ ] **H149 (S)** **A latent hazard, not a blocker - and I promoted it on one
  reading before the second falsified that.** I9b's *first* closing verify died
  `exit 2` at **226/285** on the plant in
  `every-sound-renders-to-samples-that-match-section-14` (`src/tests/soak.js`),
  241s stood still, **48 of 48 reads answered**, `the page kept answering, so
  the run is waiting on something and is not wedged`. I wrote it up as the
  verify's new blocker. **The retry ran the same check in 532 / 500 / 552 /
  555ms across four runs and completed green**, and the first attempt had
  another project's vitest suite running beside it (P11: never killed). So it
  was **load**, not a fault - but the arithmetic it exposed is real and stands:
  that check renders **16** of Section 14's sounds in an **awaited loop**, and
  since I9a a render that will not settle gives up on
  `CONFIG.audio.renderBoundMs` **20,000ms** instead of hanging, so on a device
  H35 measured unfed **43% of a page** sixteen starved rows are up to **320s**
  of stall with the thread free - past `--stall`'s 240s. One check's worst case
  is sixteen bounds deep with no beat of its own, and a busy machine is enough
  to reach it.
  **And the bound has a second face, which is why I9a read it as an alibi.**
  `renderBoundMs` is raced against a `MessageChannel` yield loop (`renderBound`,
  `src/systems/audio.js`), because F13 bans `setTimeout` in `src/`. A yield loop
  only ticks if the main thread can run a task, so it bounds a **slow** render
  and not a **held** one - and I9a's entry struck the offline render off its
  candidate list reasoning that "a hang inside `await offline.startRendering()`
  would have given up at 20,000ms", which is true only when something can tick.
  I9b measured both faces: with 380s of rasterization queued the bound fired
  twice and reddened a check at 41s, while the verify at the same place held
  240s and answered 0 of 24 reads.
  **`--stall` is not the bug** - it stays at 240s (D100, P3, P16, P17).
  *The likely fix:* a budget across the whole table rather than per row, so the
  check gives up as a whole and names which rows starved, and the loop beats
  while it waits. A row that gave up must be a **named red**, never a silent
  20s. *done-when:* `soak.js`'s worst case is bounded by one budget a clause
  reads, a starved row is named rather than silent, and the bound's own comment
  says what it does and does not bound.
  — **A second sighting, 2026-12-04 (Josh's session).** L5's first full verify stood still **243s** at 48/302 on the plant in `a-step-sounds-like-the-floor-under-it-and-metal-carries-further` (`src/tests/footsteps.js`), the page answering **48 of 48** reads - so the yield loop could tick and each render could give up at `renderBoundMs` - while a K16c probe and another project's dev stack shared the CPU. That check makes **18** offline renders in a row (`REPEATS` 4 times two legacy voices, four classes times two, two unnamed) and takes **94-127ms** on a quiet machine (the rerun's four runs): twelve slow rows under a 20s bound each fill 240s, so this is **consistent with** the slow face this entry describes, in a check that is not `soak.js` (consistent, not proved: nothing logged which row it was in). So the whole-table budget belongs in `renderOffline`'s callers generally, or in a helper they share, not in one check. The rerun, with the probe gone, was clean.
- [ ] **H150 (S)** A check's `ms` in a run with an unpaid queue is the backlog
  in front of it, not its cost, and the `--details` file says nothing about
  which. I9b read four of eight checks cheaper in a probe than in the verify -
  the hit-stop check **7,231ms** against **59,971ms**, the shake **29,446**
  against **51,027** - because in the verify they were paying the 275 checks
  before them. H131 wrote this down for one check (the cheap-picture check at
  41ms in a sitting and 43s on the probe); I9b makes it general, and it is why a
  diagnosis reading the details file's biggest numbers looks at the wrong checks.
  *done-when:* each entry in the details file carries the pipeline tail
  outstanding when the check was entered (the suite already polls a fence in
  `drainPipeline`; a zero-timeout `clientWaitSync` before `_runOne` costs one
  call), and `every-check-that-times-a-draw...` or a new clause holds the field's
  presence. If the read cannot be made cheap, say so and close with a line in
  TRAPS.md instead.
- [x] **K1 (M)** Search like a person — done 2026-11-03, under Done. `src/systems/aisearch.js` (the SEARCH mixin, hiding spots, tops and vantages), `the-warden-searches-behind-cover-and-looks-up-at-tops-it-cannot-reach`.
- [x] **K6 (M)** Difficulty at range — done 2026-11-03, under Done. `aimSettle` on the three `ai.difficulty` presets, `_enter`/`_fireBurst` in `src/systems/ai.js`, the margin clause and `SEPARATION_FRACTION` in `each-difficulty-is-quicker-to-see-you-and-quicker-to-kill-you`, a fourth number in `difficulty-preset-reaches-the-ai`. H99 folded in and green.
- [x] **K2 (M)** Hearing with memory — done 2026-11-03, under Done. `src/systems/aihearing.js` (attention per room, the room target), `seq` on noise events, `CONFIG.ai.hearing`, `the-warden-remembers-what-it-heard-room-by-room`.
- [x] **K3 (M)** The torch, on the night map — done 2026-11-03, under Done. `src/systems/torch.js`, `night` on the yard's registry entry, the `torch` action on T, three checks in `src/tests/torch.js`.
- [x] **K4 (S)** Alarm response — done 2026-11-04, under Done. `src/systems/aialarm.js` (the ALARM mixin, the route-ordered fan), `gadgets.alarmCovers` and `findAlarmWall`, the via in `_enterInvestigate` / `_stepInvestigate`, `the-warden-puts-its-one-camera-on-the-way-in-and-a-trip-walks-it-past-the-lens`. `fa39e8c`, `9b979f6`, `1496cc9`.
- [x] **K5 (S)** Giving up — done 2026-11-04, under Done. `searchDuration` on the three `ai.difficulty` presets (10 / 15 / 22), `_giveUpSearch` and `_suspicionThreshold` in `src/systems/aisearch.js`, `ai.reAlertFactor` 0.7 / `reAlertFloor` 0.4, the `ai:bark` seam for N2, `the-warden-gives-up-sooner-on-easy-and-re-alerts-faster-the-second-time`. D85. `ef592dc`.
- [x] **K7 (S)** Patrol variety — done 2026-11-03, under Done. `src/systems/aipatrol.js`, `round:clock` from the objective, `CONFIG.ai.patrol.siteCheckAt`, `the-warden-checks-a-site-room-when-the-round-clock-is-low`.
- [x] **K9 (S)** The one approach the camera cannot watch — done 2026-11-19, under Done. `PLAYTEST.md` names it under Known issues; K10's clause 3 asserts it every run.
- [x] **K10 (S)** A finer fan for the camera's wall — done 2026-11-04, under Done. `ai.alarmPlacementProbes` 8 to 16 (22.5 degrees), clause 3 of K4's check comparing the fan with the eight rays before it: +86 stands on the plant, +69 on the yard. **Parity with a fine sweep is unreachable at any count** - the fan is centred on the foot and a plain sweep is not, so they never share a ray - and the covers-per-route table is in PROGRESS.md. D86. `8bb3163`.
- [x] **K11 (S)** A Warden that starts its circuit the wrong way and freezes — done 2026-11-19, under Done. `_leadTo` / `_pathTo` in `src/systems/ainav.js` plan a leg's first stretch over the ground; `GameMap.canWalk` in `src/mapground.js`; `CONFIG.ai.leadSnapRadius`; `a-warden-starting-a-patrol-leg-anywhere-reaches-its-node`; the yard replay re-recorded.
- [x] **K12 (S)** **prerequisite: K16c - MET 2026-12-05 (`b308acd`, re-record `2f94ccd`)** (D96, narrowed by P20, re-pointed by **P22** 2026-12-03: P20 said the day clause (e) lands, and that was wrong - K12's done-when *is* the short-leg sweep, which is clause (d), and a short leg still pins on the same vault-door face) — A short leg pins on a door jamb. K11 found it and kept it
  out of its sweep: a leg of 10m or less (`directRouteRange`, D5) is planned
  from the feet with no node, and on the plant from (17.25, 4.75) to site-c the
  body slides along a door jamb at about 0.1m/s; the stuck detector fires and
  re-paths to the same route. *done-when:* a stuck re-path plans a different
  route than the one it is stuck on (or the steering walks only when aligned
  tightly enough to clear the jamb), and K11's check extends its sweep to legs
  under 10m on both maps.
  **Attempted and reverted 2026-11-19 (the 17:00 run, `3672cc0` on `wt-k12`,
  reverted off the branch): the ground-margin lever is disproved.** The first
  design gave `_pathTo` a `margin` parameter and had `_checkStuck` re-path at a
  new `ai.stuckEdgeMargin` 1.1 instead of `routeEdgeMargin` 0.6, on the reading
  that a wider margin forbids the straightener's tighter shortcuts. Measured on
  the plant, both margins lay **the same route: 8.1m, 2 points** - so the
  re-path is identical, the leg still times out after 8.0s at (18.2, 5.2) with
  2 stuck re-paths, and clause (d) is red with a correct implementation. The
  reason: `_segmentOnGround` asks whether there is **ground under the line**
  and `margin` either side, and a doorway's floor is continuous - a jamb is a
  wall at body height, which that test cannot see at any margin. An 8.1m route
  with `maxUnpathedLeg` 6 is 2 points whatever the margin.
  *resume from:* **measure first** (`npm run probe` on the plant, the leg from
  (17.25, 4.75) to site-c) - where the body contacts, its off-axis angle while
  it slides, and whether it is aligned and simply walking into a wall edge.
  Then take the done-when's **second** option, the steering: `_followRoute`
  sets `forward = 1` whenever `Math.abs(off) < Math.PI / 3` (60 degrees), so
  the body walks while badly off-axis. Tighten it **after a stuck only**, not
  globally - a global change moves every AI walk and the whole ai/nav check set
  with it. The alternative, making the route respect body-height clearance and
  not just ground presence, is the real fix and a bigger job: split it out if
  the steering does not hold. **K12's check extension is already written,
  proved to bite and reusable from `wt-k12` (`3672cc0`)**: clause (c), the
  short-leg sweep (200 stands on the plant, 337 on the yard, zero tolerance -
  and with the bug present exactly **1 of 200** fails, so the tolerance is
  right), and clause (d), the measured leg plus a re-path that must differ.
  Cherry-pick the test file alone and build the fix under it.
  **The steering lever is disproved too, 2026-11-20 (the 17:00 run) - D96, and
  the job is parked under K16.** The probe stepped the leg for 12s and read
  `off`, the angle `_followRoute` gates on, every frame: over the 657 sliding
  frames `|off|` is **median 0.0 degrees** and under one degree the whole time
  the body creeps (the maxima, up to 171, are the few frames after each re-path
  while it turns on the spot). **The Warden is facing its target and walking
  into a wall edge at z 5.18, with the target at z 10.25** - it is not
  off-axis, so tightening the gate to 15 degrees after a stuck moves nothing.
  The creep: 0.41 m/s at frame 60, 0.19 at 90, 0.10 at 150, 0.04 at 240; the
  detector fires at frames 270, 510 and 750, each time releasing one
  0.5-0.75 m/s burst before it pins again; four stucks in twelve seconds. Both
  of the done-when's options are now measured dead, so the real fix is **K16**,
  and K12's own note already said to split it out if the steering did not hold.
  *resume from:* nothing - K16 is the same leg and its check is K12's clauses,
  written as (d) and (e) and held on `k12-check-wip` (`38d8da4`) because they
  are red on today's game. When K16 lands, mark this `[x]` under it.
  **Done 2026-12-05** (the 17:00 run) - **by record, with no code and no
  builder**, which is what this entry's own `resume from:` asked for. K16c
  landed `b308acd` with its P23 re-record `2f94ccd` on 2026-12-05, and the
  verify at `fe0e5fe` reads clause (e) - the measured leg this job was written
  for - as *"site-c from (17.25, 4.75): arrived in 3.1s, ended at (18.19,
  11.44), **stuck re-paths 0**"*, identical on both runs of the plant, with
  clause (d) green at **200 of 200** short legs on the plant and **337 of 337**
  on the yard, zero tolerance. So both halves of the done-when are answered:
  the check half *is* clause (d), in and green on both maps, and the symptom -
  the pin on the vault door's jamb, the thing K11 kept out of its sweep - is
  gone at the stand it was measured at.
  **What was NOT built, and it is filed and not dropped: the first half of the
  done-when, "a stuck re-path plans a different route than the one it is stuck
  on."** Both of K12's own levers were measured dead (the ground margin
  2026-11-19, the steering gate 2026-11-20, D96) and K16c fixed the cause by a
  third mechanism - holding a sharp bend whose cut is blocked - so the re-path
  was never made to differ. K11's finding stands untouched: the detector fires,
  a re-path begins at the same feet and chooses the same node, so what it lays
  is the route it has just failed on. Nothing pins today, so it has no symptom;
  it is **K18** below, in K17's class - a latent rule with no symptom today -
  filed so it does not vanish with this entry.
- [x] **K13 (S)** A leg to a stair node arrives under the stair — done 2026-11-20, under Done. `floored` on every ground-laid point of `_pathTo` and the floor condition in `_followRoute` (`src/systems/ainav.js`), `CONFIG.ai.waypointArriveRise` 0.5 (PROVISIONAL), clause (c) and `stairNodes()` on `a-warden-starting-a-patrol-leg-anywhere-reaches-its-node`. `bf0460b`.
- [x] **K14 (S)** The deck ring walks off the deck — done 2026-11-20, under Done. **Measured, and it was none of the three guesses.** Every route point was on a `wardenGround` cell and no segment crossed a gap: `standableFloors` counts a cell as ground when *any sliver* of the footprint overlaps a top face, so the flood admits cells whose **centre is over the void** — the hall void's rim at x -27.25 and z -19.75, both inside `HALL_VOID`. The Warden walked 24m of them, the line wandered 0.1m, the sliver went, and it fell at (-26.89, 5.66, 5.18) on the **south** run, not near (-11, -19.8) where K11 put it. `route()` in `src/mapground.js` now runs the BFS over **firm** cells first when `margin > 0` (`_firm`, `groundUnder` at the cell's own centre, cached) and falls back to the old search over every flooded cell, so nothing is loosened and every route that existed still exists; the flood, the edges and `wardenGround` are untouched. Clause 4 of `the-warden-never-leaves-its-ground` walks the ring. `612ae81`.
- [x] **K15 (S)** The Warden's ground has cells beyond the stair's declared width — done 2026-11-21, under Done. **Measured, and it was neither branch of the done-when.** The flood stands (a sliver-overlap cell is genuinely standable, and `groundprobe.js` says a stricter footprint test would shrink every walkable surface by a radius) and the declaration stands (the stair really is 2m wide). What landed is the invariant nothing held: **a climbing cell outside its stair's declared cross range is never firm**. climbing/outside/**firm** per stair — plant `stair-hall` 70/14/**0**, plant `stair-corridor` 74/18/**0**, yard `stair-walkway` 36/0/**0**. New module `src/tests/stairground.js`, `a-climbing-cell-outside-its-stairs-declared-width-is-never-firm`, three clauses. **It is both of the plant's stairs, not the hall alone.** D97. `94fe047`.
- [x] **K16a (S/M)** **prerequisite: H122 - MET 2026-12-02 (`083e8da`); P20 split K16 into this and K16b, and P21 amended this one's done-when (i)** - A route that clears a body, not just a floor: the body's true width, and no more. `_segmentOnGround` asks whether there is **ground under the line** and a margin either side, so a doorway's continuous floor passes at any margin and the straightener pulls a segment through a jamb the body cannot fit past. `bodyFits(g, a, b, substeps, slack = 0)` in `src/mapgroundsearch.js` sweeps the standing body - `CONFIG.warden.radius` either side, from `y + stepHeight` to `y + standHeight`, so a kerb the body steps over is not an obstruction - and `segmentOnGround` calls it straight after `walkable()`.
  **The build exists off the branch** on `k16a-wip` in the 2026-12-02 builder's worktree (`.claude/worktrees/agent-a0a3feb6fb8971564`): **`0b78747`** is this job at radius-only, and `b7e6585` before it the slack-0.2 variant P20 refused. Cherry-pick `0b78747`; it is 4 lines of change over H122's file plus the new function.
  **Measured at radius-only** (counts, not wall-clock, three builders were running): the plant's **37 of 380** routes change (3 longer, 6 shorter, max **+0.62 m**, 1 extra leg, **none lost**) and the yard's **0 of 420**; **5,307** plant segments refused and **0** on the yard, of the 85,909 and 3,023 that reached the clearance pass at all - the length test and `walkable()` reject the other 661,077 and 129,936 first, and the pass cost 2,260,368 (123,617) `collision.query` calls, about 26 a segment. **`ai-paths-between-every-waypoint-pair` cannot move**: it is a pure waypoint A* that plans zero ground segments. The load is `route()`, from the AI's `_pathTo`/`_leadTo` and the patrolleg sweep.
  *done-when:* (i) a clause of its own - the segment from the measured pin **(17.73, 5.18) to (18.25, 10.25)** is refused, and the planned line from **(17.25, 4.75)**, which clears the jamb by **0.14 m**, is accepted; (ii) the route census above is in PROGRESS.md; (iii) the ai/nav check set is green with **no expectation edited, no replay re-recorded and no budget moved** - P20 reads K16's guard by its reason, that a clearance test must not refuse what the body *can* walk, not by its word "shorten"; (iv) clause **(d)** of `38d8da4` lands here **only if** it reads 200/200 on the plant and 337/337 on the yard at radius-only, which is unmeasured and may be 199/200.
  **Answer this before building** (P20's open question): whether the plant has a recorded replay among the 37 changed routes. If one needs re-recording that counts as "moved" and is said in the record, never done quietly.

  — **done 2026-12-03** (the 02:00 run), landed in `5ef9f4b`. The build is the
  2026-12-02 builder's `0b78747`, byte-identical. **Done-when (i) was not
  satisfiable as written and P21 amended it**: (17.73, 5.18) is where the *body*
  pinned, not a line the planner was asked about - at y 6 `cellAt` is null there
  and `walkable()` refuses it (the floor's refusal, proving nothing about
  `bodyFits`), and at y 0 `bodyFits` passes it. The clause now finds its segment
  the planner's way, unwinding `route()`'s own cell path with each cell at **its
  own height** and probing in `_pullStraight`'s order: on the plant
  **(-8.25, 6.00, -19.75) to (-27.25, 0.00, -21.25)**, **36.49m** from the jamb,
  refused at margin 0 and 0.6. An earlier search that forced both ends to the
  start's y found **none of the census's 5,307** and is why the first two
  attempts failed. The check is its own module, `src/tests/bodyclearance.js`
  (222), because `tests/wardenground.js` hit **610** (D127); that file is
  untouched at 440. Clause (b): the door's line accepted at margin 0 and 0.6 and
  **not clear at slack 0.2** (flip measured **0.163**); no clearance figure
  asserted, P20's 0.14 and 0.163 possibly being different quantities. Green on
  both maps, 36/36 plant and 35/35 yard, exit 0; the break (the `bodyFits` call
  deleted) red on **(a) and (c)** on the plant and **(c)** on the yard.
  **Done-when (iii) is met and P20's replay question is answered**:
  `every-shipped-replay-replays-to-its-recorded-end` is green on both maps,
  comparing both bodies to six decimals, so no replay moved and none was
  re-recorded. Census recorded as prose, not a clause (D128). Found: **H164**.

- [x] **K16b (S/M)** **prerequisite: K16a - MET 2026-12-03 (`5ef9f4b`)** (P20, 2026-12-02) **[`k16a-wip` was DELETED 2026-12-03 by P22, at `0b78747`. The slack-0.2 clearance variant it was kept for, `b7e6585`, is now an unreferenced commit and the global planner slack stays refused; its one line is written out in K16c's entry, which is all P22 judged it worth]** - The standing-start stray, which is what actually pins the body. With the clearance test in and correct, the plant's jamb leg still fails: the planned line clears the jamb by 0.14 m and the body **does not follow it** - from a standing start at yaw 0 it cuts east to **x 17.73 by z 5.18**, 0.4 m off the line, its x+r then passes the jamb at x=18 and it pins on the wall face at z 5.6. That z 5.18 is exactly where the 2026-11-20 probe measured the pin. The candidate cause is in `src/systems/ainav.js` (about line 191): `forward = 1` once `|off| < Math.PI / 3`, so a body may walk while **60 degrees** off the line.
  **D96 is narrowed and not withdrawn** (P20): its measurement stands - the body is aligned to within a degree *while it slides* - but "steering cannot fix it" is withdrawn, because those 657 frames were all **sliding** frames, after the stray, and never covered the approach.
  **Measure first:** `off`, x and z per frame over the first ~60 frames of the jamb leg, to attribute the 0.4 m to that gate or rule it out; and whether the stuck re-path from the pin differs under K16a. Fix at the follower, **scoped to a standing start on a route's first point**, so a moving walk is unchanged. *Fallback only if a follower fix moves the ai/nav set broadly:* an allowance on the **first segment from the feet alone**, sized from the measured stray - never the global planner slack P20 refused (178 of 380 plant routes at 0.2, 292 and +84 legs at `routeEdgeMargin`).
  *done-when:* clause **(e)** of `38d8da4` green - the plant's leg from (17.25, 4.75) to `site-c` arrives, the detail giving its seconds, end and stuck count, and the yard saying it has no `site-c`; **(d)** green if K16a did not land it, zero tolerance kept and no stand excluded; the ai/nav set green on the same three conditions as K16a.
  **[~] NOT LANDED 2026-12-03 (the 17:00 run), and the reason is a finding, not a failure.** The fix was built, measured and **proved on its own clause**, and then **`every-shipped-replay-replays-to-its-recorded-end` went red on both maps** and **P22's pre-committed condition fired: land nothing this run.** Attribution is clean - with K16b's three files reverted and N4 alone in the tree, the same four-check subset ran **green on both maps at exit 0**, so the replay red is K16b's and nothing else's.
  **What is proved and worth keeping.** Built by a builder on `k16c-wip` (`b6ef1e4`); the trimmed, clause-(e)-only form is `<scratchpad>/k16b-trimmed.patch`. The gate **is** the cause, measured per frame on the plant's jamb leg from (17.25, 4.75) at yaw 0: before, the body turned on the spot 33 frames and then **first walked at 1.05 rad (60 degrees) off** the line, peak 1.09, straying **0.355m by frame 48 and 0.448m by frame 54**, pinning on the vault-door face at z 5.18 with **12 stuck re-paths** and timing out without arriving. After, it first walks at **0.128 rad**, strays **0.002m**, and **clause (e) is green on the plant in the suite** - *"site-c from (17.25, 4.75): arrived in 3.1s, ended at (18.19, 11.44), stuck re-paths 0"* - with the yard correctly saying it has no `site-c`. `|off|` under 0.003 rad from frame 54 on **confirms P20's narrowing of D96**: those 657 frames were all sliding frames and never covered the approach. The stuck re-path from the pin is **no different under K16a** (it finishes at (18.09, 5.18), the same face).
  **The blocker, and it is structural.** The shipped replay fixtures pin the Warden's **exact end position**, so *any* deliberate change to AI navigation reds that check: the plant replay ended **1.37m** away in x (`warden [8.014528,6.976,-21.018224,-1.573606] -> [6.643314,6.976,-21.014247,-1.57261]`) and the yard **0.09m** (`[-18.602279,0.976,1.350699,-4.104308] -> [-18.691714,0.976,1.419769,-4.104937]`). Those two numbers are the size of the behaviour change in a real match, so they are evidence the fix is not cosmetic - and they are also the reason **K16b, K16c and every future follower fix cannot land until there is a policy for the fixtures**. Re-recording them is the obvious move and it is exactly the move that would stop the check catching an *unintended* movement change, so **it is not the routine's to take: it is a PM call** (who approves a re-record, and what evidence rides with it). Nothing was re-recorded, no expectation was edited and no limit was moved.
  **P23 settles the fixtures** (2026-12-04): the routine may re-record under a protocol - the change measured per frame and green on its own clause *before* the fixture is touched, the moved `end` keys declared (`warden` alone for a navigation job) and nothing else in the file moved, the red attributed by reverting the job's files, the fixture recorded on the job's own code commit from a clean tree and re-recorded in **its own commit** quoting before and after, and the whole check green on both maps after. **P23 also puts this job at the head of the next run as that run's one verified job**, not folded into another job's verify.
  **Done 2026-12-04** (the 17:00 run) - the code `adf11de`, the two re-records `9e9a505`, both pushed.
  Landed from the parked patch (`20c016c` on `k16b-trimmed`), which still applied clean.
  Clause (e) green on both maps **before** any fixture was touched (P23 point 1): plant *"site-c from
  (17.25, 4.75): arrived in 3.1s, ended at (18.19, 11.44), stuck re-paths 0"*, yard *"no site-c stand
  of the plant's on this map"*. Broken with `const gate = Math.PI / 3;`, which reds exactly that
  sentence on the plant - *"timeout after 8.0s at (18.2, 5.2), stuck re-paths 2"* - and leaves the
  yard green; `ainav.js` restored md5-identical (`f75e7850...`). Census set 25/25 both maps. The two
  re-records moved **`warden` alone**, read off a probe and not the suite's sliced line: plant
  **1.3712m** (x -1.371214, z +0.003977, yaw +0.000996, y unchanged), yard **0.1130m** (x -0.089435,
  z +0.069070) - and note the record's earlier *"yard 0.09m"* was the x alone, not the distance.
  Found: `record.js` takes no seed, so a re-record lands on a fresh `Date.now()` seed and changes
  `seed`, which P23 refuses outright - the way through is `--query "seed=<the fixture's own>"`, and
  nothing in the repo said so (**H167**). Also found: the plant fixture's `bindings` were three
  actions stale (`torch`, `nightVision`, `xray`) and are current now.
- [x] **H170 (S)** **The two offline-audio checks are still starvable on the yard, and a verify paid for it.** Found 2026-12-05 by the 17:00 run's second batch verify, which was exit 1 with `red: []` and nothing attributable to the batch: `a-sound-from-the-next-room-is-muffled-and-the-warden-reloads-where-he-stands` (*"an offline render gave no buffer"*) and `the-mixer-sets-each-bus-through-the-graph-and-a-blur-mutes-the-master` (*"an offline gunfire peaked -1.0000 ... apart by 0.00e+0"*) both failed on **yard run 4 and on no other run of eight**, and went into `flaky`. **The numbers name the mechanism and it is the one already in the record.** Those two checks cost 369-433ms and 1,157-3,805ms on the other seven runs; on yard run 4 they cost **40,007ms and 41,305ms** - each **two of I9a's 20-second `renderBoundMs` bounds**, on both of `renderOffline`'s calls - and that run was 52s longer than its twin, which is the two pairs of bounds and nothing else. That is the starvation I5 fixed for the occlusion check: `offline.startRendering()` cannot settle behind a deep software-rasterization backlog, *"starved where a task can still run it reds at 41s; where none can it holds"* (H149, H150). **I5 fixed the check in front of the one it was starving, not the starved check**, and these two sit behind a different and still-undrained neighbour. The mixer check's `-1.0000` is the same event wearing a sentinel rather than a sentence, which is worth a line of its own. *done-when:* the neighbour that leaves the backlog is **named by measurement** (`pipelineWaitMs` and the per-check `ms` either side of the pair, on the yard, where it fired) and not guessed; it declares `h.cheapPicture` and/or `drainAfter: true` by P18's and H102's rule with nothing loosened; the two audio checks' `ms` is read back on both maps and is in the hundreds rather than the tens of thousands; and a break that removes the drain reds or starves them again, so the fix is held. **Nothing goes in `scripts/suite-skips.json`** - these measure game audio behaviour, not this machine's audio hardware, and the file is for hardware only. **And the mixer check's own half**: a buffer that came back empty should say so, the way the room check does, instead of reporting a peak of `-1.0000` at every slider as though it had measured one. *blocked:* nothing. *pinned:* **the next routine run** (P25, 2026-12-05) - it is this one job, then at most a normal P2 batch, then **one** full two-run verify standing for the five commits of the 17:00 run and this fix together. Under P1 it comes **ahead of game-facing work for that run alone**, because it is what stands between the branch and a gate.
  **Done 2026-12-06** (the 02:00 run) - the measurement `--runs 1 --map yard` over the tail block, then the code `fe99ac8` (the drain, the mixer sentence, the `pipelinewait.js` clause), `11e9274` (the notes line that quoted the same sentinel) and `8121711` (the attribution taken back out). **Read the PROGRESS entry before building on this.** The measurement named `dustlight.js` and the proof then disproved the naming: the three 320x180 checks behind it read 46,728 / 52,557 / 52,054ms on the plant and 27,255 / 22,722 / 24,746 on the yard **with the drain in**, so they were never paying for it, and a per-check `ms` compared across two runs of different subsets was never evidence that they were. What landed stands on H102 and on the file itself: `dustlight` draws and steps in clauses (c) and (f) after its last lens read, so that tail is waited for by nobody inside the check. The two audio checks read back **382-676ms** and **844-1,391ms** on both maps, inside the done-when's 5-second line. Breaks, both run on both maps: the `drainAfter: true` line deleted from the `dustlight.js` registration reds `the-pipeline-wait-is-the-runs-number-and-not-a-checks` on clause 8, with its own sentence and `dustlight` itself still green; and `audio.renderBoundMs = 0` before the two renders (the lever `audiocontext.js:267` already uses) reds the mixer check with **"an offline render gave no buffer: the sliders-at-0.4 render and the sliders-at-1 render"** and no `-1.0000` anywhere in it. **The pair is not claimed fixed**, and the unexplained 22,722-52,557ms on three cheap-picture checks is filed as **H171**.
  **MEASURED the same night, and the obvious answer is wrong.** Yard run 3 against run 4, same check order, the pair at index 273 of 287:
  **no predecessor grew.** Everything registered ahead of the pair cost **672,770ms** on run 3 and **678,012ms** on run 4; the four heavy
  neighbours in front of it (`a-landing-a-scuff-...` 32.2 -> 33.2s, `a-hit-stops-the-picture-...` 31.1 -> 32.5s, `a-blast-shakes-...` 27.2 ->
  24.8s, `the-sprint-kick-...` 24.2 -> 24.4s) are all within 2.4s of their twins, the single biggest grower in the whole run is **+2,933ms**
  on `every-route-reads-lit-from-its-foot` a hundred checks back, and `pipelineWaitMs` went **419,792 -> 423,981** - 35% of the run both
  times, which is the healthy post-I5 level. **So the pair is not starved by a neighbour having a bad run; it clears the 20-second bound by a
  margin thin enough that one yard run in eight loses it to the constant tail.** That is **P18's unopened census question** and this job is
  where it gets opened.
  **One named candidate, and it is the only heavy neighbour ahead of the pair that declares nothing**:
  `a-landing-a-scuff-and-a-shot-leave-a-mark-you-can-see` (`src/tests/dustlight.js`), **32-33 seconds**, with no `h.cheapPicture`, no
  `drainAfter` and no `glSync` anywhere in the module. The other three all declare `cheapPicture`, and `the-sprint-kick-...` - the check I5
  caught leaving 563 full-size frames in front of this very pair - **already declares both** since I5, which is why "fix the neighbour" cannot
  be assumed to be the whole answer this time. Read whether that check needs full-size pixels before cheapening it; the drain it owes is
  separate from the buffer it reads.
  **P11 (foreign load) is not ruled out and cannot be reconstructed**: nothing of this session's was running during run 4 (the shots were taken
  after the suite ended), but the machine is throttled to 4/8 cores with 9 processes pinned and the run was not watched.
  *done-when:* the predecessor or predecessors that leave the backlog are **named by measurement** and not guessed (`pipelineWaitMs` and the
  per-check `ms` either side of the pair, on the **yard**, where it fired); each declares `h.cheapPicture` and/or `drainAfter: true` by P18's
  and H102's rule with nothing loosened; a subset proof on **both maps** puts those predecessors in front of the pair with **no drain added by
  the harness**, and reads the two audio checks' `ms` back **under about 5 seconds each**; and a break reds it - the drain removed either reds
  a new `pipelinewait.js` clause or starves the pair again. **`renderBoundMs` is not raised**, **nothing goes in `scripts/suite-skips.json`**
  (these measure game audio behaviour, not this machine's audio hardware), and **the two audio checks are not edited** to make this pass.
  **If the pair flakes again, with or without the fix: no further verify.** Record it, keep the `## UNVERIFIED BATCH` heading, and take the
  run's details file to the PM - a second occurrence means the predecessor is misnamed or the backlog is suite-wide (P25).
- [x] **H169 (S)** **Three of the briefing card's required-key clauses are satisfied by any English text.** Found 2026-12-05 by L6, which needed a whole-token matcher and so built one. `expectedLines` in `src/tests/briefing.js` requires the card to carry each bound key's **label**, and `readCard` tests it with `text.includes(want.toLowerCase())` on the whole card lowercased. `keyLabel` returns the bare letter for a `Key*` code, so the interact key is **`E`**, the reload key **`R`** and the knife key **`F`** - and `text.includes('e')` is true of every card this game can draw. **The card could omit the reload key entirely and the clause would pass.** The instrument already exists in the same file: L6's `namedIn(text, labels)` matches a label as a whole token, which is why `E` does not match the e in "defuse". *done-when:* every key expectation in `expectedLines` is matched as a whole token rather than as a substring; each single-letter expectation is shown to have been vacuous by a break that **removes one key from the card** and reds the clause for it (under the substring match that break is green, which is the proof the fix was needed); and the two shipped briefing checks stay green on both maps. **Read L6's note first:** the interact-key expectation was role-gated to the Shade in the same run, because the Warden's defuse now names no key - without that, this fix would red a Warden card the day it landed. *blocked:* nothing.
  **Done 2026-12-06** (the 02:00 run) - `fd14dcd`. Key expectations are matched with L6's `namedIn` against the `td.key` cells alone, read from `querySelectorAll('td.key')` and joined with a pipe; `expectedLines` carries a third member per key, the labels, and the move keys carry four of which every one must be a token. **Two traps the obvious version walks into, and the reason it is the cells and not the whole text:** `h.briefing.text` is `root.textContent`, where `td.key` and `td.does` touch with no separator (the cells read "Rreload", "Fknife"), so a whole-token match over the whole text finds no `R` or `F` and would red every card the day it landed; and the Shade's objective sentence says "hold E for 8 seconds", so a whole-text token match stays **green** for the interact key with the plant row gone. Proved in the 46-check subset with H170, both maps, exit 0, 0 console errors: 345/1,255ms, 64/8,834ms, 1/1ms, census 46 of 46 a map. **The break ran**, all three key cells emptied at once from a copy of `src/ui/briefing.js` and restored from it, on both maps: each clause reds and names its own key - "the card does not name the knife key (\"F\")", "...the interact key (\"E\")", "...the reload key (\"R\")" on check 1, the first two again as "round 2: ..." on check 2, and L6's clause (iii) beside them with "the Shade's plant row does not name the interact key", which is the same row. The green-before half is arithmetic on the card text the game draws - key cell emptied, row left in place: `E` is in *defuse*, `R` in *reload* and `F` in *knife*, so the old `includes` clause is green for all three. The three edits, each made from a copy of `src/ui/briefing.js` and restored from it: (1) the reload row's key replaced with an empty string reds the Warden free-roam card; (2) the knife row's likewise reds the Shade card; (3) the `match.objectiveEnabled` interact row's likewise reds the Shade card and L6's clause (iii) with it, which is the same row.
- [ ] **H168 (S)** The runner spends about **90 tool calls waiting** for one suite, because its role file gives it no cheap way to wait on a background process it must not poll. Found 2026-12-05 by the K16c verify: the Haiku runner reported leaving *"about 90 Monitor instances armed"* over the 100-minute wait, each expiring with no event. Harmless, and exactly the cost delegating the suite exists to avoid - the runner is cheap per call, not free, and 90 round-trips on a wait is most of what a verify costs it. The fix is in `.claude/agents/blackline-runner.md` and nowhere else: one long wait that the harness wakes it from, or a single `Monitor` armed on the marker line the suite appends (`GATEOK` / `GATEFAIL=`) with a timeout past the full suite's 100 minutes, rather than a chain of short ones. *done-when:* the role file prescribes one wait whose timeout covers a full four-run suite and says in a line why a chain of short waits is wrong; the next full verify through the runner reports its own tool-call count and it is **under 15**. *blocked:* nothing.
  **Measured again, 2026-12-06 (the 02:00 run), and the number is worse than 90 on a long wait.** The runner on this run's **full two-run verify** had spent **56 tool calls in its first 153 seconds** of a wait that is about 70 minutes, which extrapolates to the low thousands if the loop does not back off - and it reported itself still waiting at that point, so the calls are pure polling. The run's three subset runners spent 6, 6 and 29 calls on waits of 12.7, 5.7 and 10.4 minutes respectively, so the cost is not proportional to the wait: it is whatever the wait loop's interval happens to be against whatever the run does. *Also worth fixing in the same job:* the same task-id delivers its report **more than once** when the agent stops with background work still live (it happened twice on this run's break runner), so a lead that acts on the first copy must be able to recognise the second as the same report - a sequence number or a "final" marker in the hand-back would do it. **It is not two copies and it does not stop on its own:** the break runner delivered its finished report **five times** over **25 minutes**, re-sending the whole thing (every check, both maps, the summary block) on four of them, climbed from 46,386 to **59,863 subagent tokens** doing it, and only stopped when the lead killed it with `TaskStop`. Its own fifth message says each hand-back returned *"Report delivered to your caller"*, so the agent believed it had succeeded every time and the idle timer woke it anyway. **So the fix has a second half with teeth: a runner that has delivered its report must exit, not idle** - and until it does, a lead should expect to `TaskStop` every runner once it has the report, which is worth a line in the runner role file whichever way this job goes. **And the polling is not only the runner's cost: it wakes the lead.** On this run's full verify the runner reached **79 tool calls and 75,067 subagent tokens in 32 minutes of a two-hour run**, still waiting, and every poll re-invoked the lead - which is the expensive half, because the lead is Opus. **The thing that makes this safe to fix, and it is measured here:** `npm run suite` started with `run_in_background` **survives `TaskStop` of the agent that started it** - both node processes alive and the details file still advancing eight seconds after the kill (2026-12-06 03:49). So a lead can kill a polling runner and take the wait itself at one cheap read of the `--details` file per wake-up, which is what was done on this run. That makes the plain fix viable: **the runner starts the suite, reports the command and the paths, and exits; the lead waits.** A runner that never waits cannot poll.
- [ ] **H171 (S/M)** **Three checks that draw at a forty-ninth of the pixels cost 22 to 52 seconds each, and nothing in the record says why.** Found 2026-12-06 by H170's proof, which went looking for the neighbour starving the two offline-audio checks and found this instead. `a-hit-stops-the-picture-without-costing-the-simulation-a-step`, `a-blast-shakes-the-camera-by-its-distance-and-ends-on-exactly-zero` (both `impactfeel.js`) and `the-sprint-kick-widens-the-lens-by-four-degrees-and-gives-it-back` (`sprintfov.js`) all draw inside `h.cheapPicture` - 320x180, measured at **49.4x** cheaper than the full 1280x720 buffer (J2d, `config.js`) - and read **46,728 / 52,557 / 52,054ms on the plant** and **27,255 / 22,722 / 24,746ms on the yard**, within one subset run, both maps. **The obvious answer is measured dead:** H170 put `drainAfter` on `a-landing-a-scuff-and-a-shot-leave-a-mark-you-can-see`, the full-size neighbour registered in front of them, and the three did not move. `sprintfov` is the demonstration standing in the same list - it has declared `drainAfter` since I9b and still costs 52s of its own, because a drain runs *after* a check and can do nothing for the check's own clock. So this is not a missing drain in front of them. **The two candidates nobody has separated:** (a) the cheap picture is not actually in force for the frames that cost - `cheappicture.js` holds the scope's arithmetic but nothing holds that a *given* check's heavy frames are inside it, and `impactfeel.js` wraps its `run` in `h.cheapPicture(() => ...)` whose body is a whole clause list; (b) the cost is the constant pipeline tail, which the same proof read at **76,509ms of 408,854ms on the plant** and **62,718 of 264,977 on the yard**, and which is **P18's unopened census question**. *done-when:* the three checks' cost is attributed by measurement and not by argument - the drawing-buffer size read back *inside* each one at the moment its heavy frames are drawn (`cheappicture.js` has the reader), and the per-check `ms` against `pipelineWaitMs` either side - and whichever of (a) or (b) it is gets its own fix or its own filed job with the numbers in it; if it is (a), a check that holds the buffer size at the point of drawing, for these three and for every `cheapPicture` caller, so the next one cannot drift out of the scope in silence. **Nothing is loosened and no check's `ms` becomes a clause** (H41's lesson: a wall clock on this renderer is not a verdict). *blocked:* nothing. **Read H170's PROGRESS entry first** - it says what was already tried and what the numbers do and do not support.
- [ ] **H172 (S)** **The mixer check read a bus that had not moved, once, and not starved.** Found 2026-12-06 by the Block R batch verify at `4bc148d`: on yard run 3 alone, `the-mixer-sets-each-bus-through-the-graph-and-a-blur-mutes-the-master` read *"the sfx bus reads 0.8500 with its slider at 0.4, want 0.85 x 0.4 = 0.3400"*. The bus still held the 1.0 the check had set one line earlier. It ran in 863ms against 823 on its twin, so this is not H170's starvation, and no batch commit touches audio, the mixer or the sliders. This is its first occurrence and its cause is not named. Candidate, unmeasured: `setBusVolume` writes `gain.value` and the check reads it straight back, and Chromium's getter can return the render thread's last value while the param has automation. *done-when:* the mechanism is named by measurement, or the check has not recurred in five full verifies and the line is closed by record. *blocked:* nothing; **not opened during Block R** (P28) unless it reds a gate again.
- [ ] **H173 (S)** **The Warden's yaw after his shot is not the same twice, in either look.** Found 2026-12-06 by R1d's clause (f): a classic and a real run hold every capsule to 1e-9, but the Warden's yaw after his shot differs by about 1e-4 rad, and the lead ran the same script twice in classic and it differed there too, by 4.3e-6 rad. So the look does not cause it. Candidate, unmeasured: the recoil's `rng` draw and the state the run starts from. (f) holds the Warden to 1e-9 up to the shot and reports the post-shot yaw unjudged. *done-when:* the source is named by measurement, and (f) judges the post-shot yaw or its comment says why it cannot. *blocked:* nothing; **not opened during Block R** (P28).
- [ ] **H174 (S)** **A real figure's bone reads up to 8e-4 rad off its playing action's track at `action.time`, at idle, with no IK.** Found 2026-12-07 by R12's probe: the real Shade standing 90 frames with no climb read `upperarm_r` 6.2e-4 rad off `Idle_Loop`'s own track, and after a climb random arm bones read 2-8e-4 on random frames once every IK write was gone. The cause, in the mixer (`PropertyMixer`'s skip-unchanged write, a crossfade remainder) or in the read, is not found. R12's clause (c) reads at 1e-2 rad because of it (P31, second amendment). *done-when:* the cause is named by measurement and the read is exact, or the line says why it cannot be. *blocked:* nothing; **not opened during Block R** (P28). *Lead, 2026-12-07:* R13 found the mixer's blends leave bones up to 3.7e-4 off unit length, and `angleTo` on a non-unit quaternion reads that as turn; that is the likely source of this floor (R13's `freeze()` normalises, R12's (c) does not).
- [x] **K16c (S/M)** **LANDED 2026-12-05** (the 02:00 run), built and proved 2026-12-04 (Josh's session; D132): the code (proved as `335a534`) and P23's re-record of `plant.json` (`157db78`) are two commits on `wt-k16c` on top of this session's stamp; proof 33/33 on each map, and the break reds the patrol leg and the plant replay and nothing else (PROGRESS 2026-12-04, D132). **Land it alone**: `git merge --ff-only wt-k16c` on `phases-14-45`, then its own full verify (P23). **prerequisite: K16b - MET 2026-12-04 (`adf11de`, and its re-records `9e9a505` under P23)** (**P22**, 2026-12-03) - The moving-bend stray, which is clause (d)'s last red stand. K16b fixed the standing start and landed clause (e) with it; one plant stand of 200 is left, and it fails by a different mechanism. **(18.25, 4.25) to `site-c`**: the body walks the first leg straight at 3 m/s, reaches the bend at **(17.25, 5.25)** still **moving at 0.85 rad (49 degrees) off**, so the untouched 60-degree gate applies, it cuts the bend, strays **0.2-0.26m** and pins at **(17.6, 5.18)** - the same vault-door face the jamb leg pinned on. It **does arrive**, in **9.15s** against the check's computed **8.5s**, with **2 stuck re-paths**, so it is a timeout and not a permanent pin: one stand of 537 across both maps.
  **Done 2026-12-05** (the 02:00 run) - the code `b308acd`, the P23 re-record of `plant.json` `2f94ccd`, fast-forwarded from `wt-k16c` and pushed. The code is byte-identical to the proved `335a534` (`git diff 335a534 b308acd -- src tests` is empty), so the 33/33 proof is the proof of what is on the branch; P23's five points are audited one by one in the PROGRESS entry. **Clause (d) is in and green**, so K12's done-when is to be re-read against a sweep that already passes. The seam this job was asked to settle is moot rather than settled and is now **K17**.
  **The branch `k16c-wip` holds the work**: `b6ef1e4` is K16b's commit with clause (d) still in it, written and red on exactly this stand. Take (d) from there or from `38d8da4`; they are the same clause.
  **Measure first:** `off`, speed and the perpendicular stray per frame through the bend, and a census of bends on both maps sharper than whatever threshold the fix would use - a fix sized to one bend that fires on two hundred is the thing to find out about before landing it.
  **Fix at the follower, scoped to a bend sharper than a measured angle**, never a global change to the moving gate (P22 refused that: it moves every bend on both maps with no census). **The global planner slack stays refused** (P20) - and for the record, the one line that would have bought it is `bodyFits(g, a, b, substeps, Math.min(margin, 0.2))` in `segmentOnGround`, which turned (d) and (e) green and **bent 178 of 380 plant routes**. `k16a-wip` was deleted once that line was written down here.
  **A claim to confirm, not a fact** (P22): clause (d)'s header says *"with the jamb unmended exactly one of the plant's fails"*. That one stand is probably this moving bend, and the sweep probably never sampled the jamb stand (17.25, 4.75) at all. Check it before quoting it.
  **Do not raise the limit.** The body arrives at 9.15s of 8.5s and the temptation is `SLACK` or `TURNS`. The 0.26m bend stray is a real fault; PLAN.md's "never weaken a check to make it pass" covers a limit exactly as it covers a clause (the lead refused it, P22 agreed).
  **The shipped replay fixtures: P23 settles it** (2026-12-04). The fixtures pin the Warden's **exact end position**, so *any* deliberate change to AI navigation reds `every-shipped-replay-replays-to-its-recorded-end` - which is what stopped K16b landing on 2026-12-03 (the plant replay ended **1.37m** away in x, the yard **0.09m**). The routine may now re-record under P23's protocol: measured per frame and green on its own clause before the fixture is touched, the moved `end` keys declared and nothing else in the file moved, the red attributed by reverting the job's files, the fixture recorded on the job's own code commit from a clean tree and re-recorded in its own commit quoting before and after, and the whole check green on both maps after. **A tolerance in `endDiff` is refused outright** (P23): the claim is determinism, and 0.05m would hide the yard's real 0.09m. This job is still behind K16b, which P23 puts at the head of the next run.
  **A seam in K16b's own fix, for K16c to settle** (the lead, reviewing the diff): the gate is evaluated **every frame**, not only on the first step, so `followMovingSpeed` decides "moving" for a body that has slowed as well as one that has stopped - and the builder measured the wall-shuffle speeds at **0.14 to 0.31 m/s**, which straddles the 0.3 it chose. A body pinned and sliding at 0.31 reads as moving and keeps the 60-degree gate; at 0.29 it turns to the line first. That is not worse than before (it was always 60), and it may be part of why 199 of 200 stands pass, but the threshold sits inside the band it is meant to classify. Measure the two populations and put the line between them, or find a test of "moving" that is not a speed.
  *done-when:* clause **(d)** verbatim from `38d8da4` is green at **200/200 on the plant and 337/337 on the yard**, zero tolerance, no stand excluded, and neither the limit nor `SLACK` nor `TURNS` moved; the ai/nav set green on the same three conditions as K16a and K16b (no expectation edited, **no replay re-recorded except under P23**, no budget moved).
- [~] **K17 (M, was S)** **parked behind R9 (P26)** - a controller job moves its measurement; re-measure after R9. `followMovingSpeed` is a speed standing in for "moving", and 0.3 sits inside the 0.14-0.31 m/s band it is meant to classify. Found by the lead reviewing K16b's diff, left in K16c's body, and **made moot rather than settled by K16c** (D132): the wall-shuffle only exists after a pin, and with `_holdBend` in, none of the 537 stands pins, so no stand reads the ambiguous band today. **It has no current symptom**, and it is a job because the gate is read **every frame** rather than on the first step: a body that has merely slowed is classified by the same number as one that has stopped, and the next follower change that makes a body slow mid-leg walks into it. *done-when:* either the two populations (a standing start, and a body shuffling against a wall) are measured on both maps and the threshold put between them with the measurement in the config comment, or the gate asks something that is not a speed (a body whose advance along its segment has not grown for n steps, say); either way the standing-start clause of K16b's check stays green on both maps with no limit moved, and a break on the new test reds that clause. *blocked:* nothing.
  **MEASURED 2026-12-05 (the 17:00 run), both maps, by probe. Nothing landed,
  and the first option is dead: there is no gap.** The builder was briefed to
  take the done-when's first option (measure the two populations, put the
  threshold between them - D133) and to stop and report rather than force a
  threshold into an overlap. It stopped. The readings, which are the run's
  deliverable and are not to be taken again:
  - **The threshold was set against a walk that does not exist.** The comment
    above the key says *"any real walk (1.8)"*. `warden.walkSpeed` is **3.0**
    (`config.js:738`) and `shade.walkSpeed` is **3.5** (`config.js:456`); 1.8
    is neither. At a notional 1.8 walk, 0.3 is 17% of it; at the real 3.0 it
    is 10%, and the measured yard walk floor is **below** it.
  - **A head-on grind reads 0.0 m/s** on both maps - the body stops dead,
    0.2m travelled in 300 steps. Measured 0.6m off a full-height solid face
    found by raycast at chest height, 26 faces on the plant and 24 on the
    yard, holding forward, `_holdBend` untouched, runs where the body escaped
    the wall dropped.
  - **An oblique approach does not grind, it slides, and the slide is fast.**
    `3 * sin(angle)`, steady from step 30 to the end, both maps: **1.03 m/s at
    20 degrees, 1.50 at 30, 1.93 at 40**. A shallow 5-10 degree approach reads
    0.26-0.52 by the same law, which is the likelier shape of K12's creep
    (0.41, 0.19, 0.10, 0.04) than a head-on stop is.
  - **The walk floor past the ramp**: plant **0.698** (worst leg (-21.25,
    -15.75) to `stair-hall-foot`), yard **0.249** (worst (-25.25, 7.25) to
    `store-west-lane`), over the full 200 plant and 337 yard short-leg stands
    with no thinning, every one of which arrived. Legs dipping under 0.5 /
    0.7 / 0.9 / 1.2 m/s: plant **0 / 2 / 4 / 9**, yard **6 / 17 / 23 / 29**.
  - **The ramp** reaches 0.9 of walk speed between steps 6 and 58, median 30
    (the spread is the turn on the spot). Step 0 is at most 0.117 m/s. Every
    candidate threshold is crossed within 2 steps of 0.3 at the median, so no
    candidate moves where the standing gate hands over - which is why this is
    not a tuning problem.
  **Two conclusions, and the second is the live one.** (i) No speed separates
  the populations: an oblique wall slide makes real ground at 1.0-1.9 m/s and
  an arriving walk makes 0.25 in a bend, so any threshold that calls every
  arriving walk "moving" calls a sliding body moving too. (ii) **The defect is
  already live, in the other direction from the one K17 was written for.** One
  yard leg that *arrives* dips **below 0.3**, so `followMovingSpeed` today
  hands a walking body the 7-degree standing gate in the middle of a bend.
  K17's premise was "no current symptom"; that premise is wrong, and the
  symptom is K16b's gate seen from the other side.
  **Re-pointed at the done-when's SECOND option**, which is D133's own stated
  reversal, so no PM call: the gate asks something that is not a speed.
  **Re-sized M**: it changes what every AI walk reads, so the whole ai/nav
  check set is its proof, and a follower change reds the shipped-replay check
  and needs a P23 re-record.
  *new done-when:* the moving gate is decided by something that is not an
  instantaneous speed - a body whose advance along its current segment has not
  grown for n steps, or equivalent - measured on both maps; every leg of the
  short-leg sweep still arrives (200 plant, 337 yard, zero tolerance); the
  yard's 0.249 leg is shown to **keep** the moving gate through its bend;
  K16b's clause (e) stays green with `followStartAlign` unmoved; the comment
  above the key stops naming 1.8; and a break on the new test reds the clause
  it is for.
  *resume from:* the measurement above is done - do not re-take it. To
  re-create the instruments: for the grind, raycast at chest height for a
  full-height solid, stand the body 0.6m off it at 0, 20, 30 and 40 degrees,
  hold forward 300 steps and drop any run where the body escapes; for the walk
  floor, walk `shortStands(h)` (`src/tests/patrolleg.js`) as `walkLeg` does and
  read `warden.speed` every step past each leg's own ramp end.
  *blocked:* nothing.
- [~] **K18 (S/M, was S)** **parked behind Block R (P26)** - latent, no symptom, red and reverted once. **A stuck re-path lays the route it has just failed on.** The half of K12's done-when that was never built, filed by the 17:00 run of 2026-12-05 when K12 closed under K16c (P24 asked that it not vanish). K11 measured it and the finding stands untouched: `_checkStuck` fires - every two seconds, seven times in K11's first measurement - and the re-path begins at the same feet and chooses the same node, so what it lays is the route it was stuck on. **It has no symptom today**, which is why it is a job and not a bug: K16c's `_holdBend` closed the one stand that pinned, so none of the 537 short-leg stands reaches the detector, and the latent weakness is that the first follower or map change that pins a body again gets a detector that cannot get it out. Same class as K17. **Both of K12's own levers are measured dead and are not to be tried again** - the ground margin (2026-11-19: `margin` 0.6 and 1.1 lay the same 8.1m two-point route, because `_segmentOnGround` asks for ground under the line and a jamb is a wall at body height) and the steering gate (2026-11-20, D96: over 657 sliding frames `|off|` is median 0.0 degrees, so the body is facing its target and walking into a wall edge). *done-when:* a stuck re-path is shown to lay a **different** route than the one it is stuck on - the failed segment, or the node it failed at, carried into the next plan - measured on a **synthetic** stuck (nothing pins on its own now, so the job must make a body stick before it can measure a re-path; say in the entry how it did), and a check holds it on both maps; `_holdBend`, clause (d) and clause (e) stay green with no limit moved. *blocked:* nothing.
  **Built, proved red and reverted 2026-12-06** (the 02:00 run); `[~]`, and **read the PROGRESS entry before touching it**. The design (D136) is a finite A* node penalty - `findPath(nodes, start, goal, penalty)`, a fourth optional parameter on the cost of entering a node, plus a four-slot expiring ring of places a stuck fired. The code was `09841b3` + `932d0f6`, reverted by `6a88431`; take it from there rather than writing it again.
  **Resume from:** the red, verbatim, on the plant - `(c) the new route still passes waypoint 1 within 2m of the failure at (-18.0, -4.0)` - with the yard green on a note that says *"no way round the failed place in this graph, so only that a route was laid is asked"*. So (b) and (c), which are the job, asserted on one map and failed there.
  **Three pieces of work, in this order.** (1) Separate the two candidates for the red **by probe, not by argument**: either the charged node is the route's own **start** (A* charges a node on entering it and never relaxes into the start, so a penalty cannot move a route off the node it begins at - and the check deletes only its own `scene.start` from the ids it compares), or the alternative round genuinely costs more than the 100m charged and A* is right to prefer the charged way. Print the route's node ids and the `gScore` of both ways at the moment of the re-path. (2) If it is the start node, the mechanism needs the answer, not the check: a route whose first node is charged has to begin elsewhere, which is `_leadTo`'s business and not A*'s. (3) **The yard's vacuity is its own repair**: the scene search needs a failed place that *has* a way round, and if the yard's graph offers none at any of the legs tried then the synthetic stuck must be built where the graph branches rather than wherever the first pin lands. Do not weaken (b) or (c) to make either map pass.
  **Settled, and not to be re-asked:** `every-shipped-replay-replays-to-its-recorded-end` is **green on both maps** with the penalty in (960 steps, 127 events each). `_stuckPenalty()` returns `undefined` when no place is live, so a round where nothing sticks plans exactly as before and **no P23 re-record is needed** for this design. The synthetic pin also works and is cheap: stand the Warden on a waypoint's ground cell, lay a leg to a node beyond `directRouteRange`, then call `ai.step` and never `warden.step` for about 2.2s, so the real detector reads a body that has genuinely not moved while `_meansToMove()` is true.
- [x] **K8 (S)** The per-round aim draw — done 2026-11-19, under Done. `_drawAimError` from the `combat:shot` handler in `src/systems/ai.js`, not the burst refill; `MIN_IN_BURST_SCATTER` 0.77 on `the-widest-cone-kills-at-range-and-not-once-in-a-while`.
## Block M — vision

Josh (D50): the *Shade* gets night vision and an x-ray "that works through
thin walls like vents, crates and such, not real regular walls"; the alarm
camera gets a live feed; the Warden a torch (K3). Parameters are
provisional; the rule for "thin" is mechanical, never a tag.

- [x] **M1 (M)** The Shade's night vision — done 2026-11-03, under Done. `src/nightvision.js`, the `NIGHT_VISION` stage in `src/post.js`, `nightVision` on V, the HUD `NV` tag, `the-shades-night-vision-lifts-the-dark-and-costs-her-nothing`.
- [x] **M2 (M)** The x-ray rule — done 2026-11-04, under Done. `src/mapxray.js` (`seeThroughBox`, `seeThroughAlong`), `GameMap.seeThroughAlong`, `tExit` on `raySlab`, `CONFIG.shade.xray.maxThickness` 2.5 (provisional), `the-xray-sees-through-a-duct-a-crate-and-a-container-and-never-through-a-wall`. **It would see through the wall under a window and not through the grade vents' sheet — D83, decided 2026-11-04: option 2, built by M8.**
- [x] **M8 (M)** D83's two rules in M2's x-ray — done 2026-11-04, under Done. `liesAlongShell` and `isWallPiece` in `src/mapxray.js`, clause 1a and the grade-vent lines in M2's check. Five plant sills read wall; the grade vents' 0.12m sheet is seen through; the yard's tower still refused. Two corrections the build found: the neighbour must span its room, and the piece must sit inside its thickness. D87. `ad08ae5`.
- [x] **M9 (S)** A wall that does not start on its room's floor — done 2026-11-19, under Done. `spansItsRoom` in `src/mapxray.js` takes a body's height (`CONFIG.shade.standHeight`) as its floor band; clause 1c of `the-xray-sees-through-a-duct-a-crate-and-a-container-and-never-through-a-wall`.
- [x] **M3 (M)** The x-ray, drawn — done 2026-11-19, under Done. `src/xray.js`, the silhouette pass in `src/post.js`, `xray` on X, the HUD `XR` tag, `CONFIG.shade.xray` range / color / opacity / chargeSize and `render.xrayLayer`, `the-shades-xray-sees-the-warden-through-a-crate-and-never-through-a-wall`.
- [x] **M4 (S)** Vision-mode bookkeeping — done 2026-11-19, under Done. `ACTION_LABELS` on the controls page, `lensLine` in `src/ui/briefing.js`, the tutorial's `lens` step, the grouped-row padding 6px to 5px, `the-two-vision-modes-are-on-the-card-the-briefing-and-the-tutorial-and-follow-a-rebind`; spec 20.35; D88.
- [x] **M5 (M)** The alarm camera's live feed — done 2026-11-19, under Done. `src/camerafeed.js` borrows the one camera as `thumbnails.js` does (Section 15: no second camera, and `createCamera()` throws on one), renders the lens into a 256x144 target with no shadows and no post, and lays it over the finished frame from `post.js`'s `silhouettes` hook as M3's x-ray does; `cameraFeed` on `hudstate.js` and the frame and label in `ui/hud.js`; `CONFIG.gadgets.alarmCamera.cameraFeed` (PROVISIONAL, D82/D55). `the-wardens-hud-carries-a-live-feed-from-its-camera-and-gives-the-one-camera-back` and `the-alarm-feed-adds-no-more-than-its-budget-to-a-frame`. Spec 9.2 forbade a feed and **20.36** withdraws that line (Josh asked for it in D50; Section 19 already admitted it under 20.34). **Two bugs the checks found**: the gate read `match.role` on a getter function, so a real player would never have seen the feed; and the check restored a patched `renderer.render` with `delete`, which three leaves nothing behind, poisoning the page. Budget tightened from 1 to **0.75** off the measurement (81 calls / 1,392 triangles of 203 / 4,080 on the plant; 88 / 1,498 of 172 / 3,598 on the yard). `8378340`, `2a0d636`, `9c0f3e7`, `4c00256`, `161a48a`.
- [x] **M6 (S)** What the feed means — done 2026-11-20, under Done. `the-alarm-feed-is-the-human-wardens-to-notice-and-the-ai-never-reads-it` in `src/tests/detection.js`, reading `codeOf` and `uncommented` from `sourcetext.js`; the rule in `PLAYTEST.md`. Nothing under `src/systems/` changed, which is the job. `e2299ec`.
- [x] **M7 (S)** The camera seen — done 2026-11-04, under Done. The lens's own `PointLight` on the effects root (never in the hiding group, so the scene's light count never moves), `CONFIG.gadgets.alarmCamera.lensLight` 2 / 4 / 2 (provisional), `a-placed-alarm-camera-is-found-from-six-metres-by-its-lens-light`.
- [x] **M10 (S)** post.js puts the camera’s layer mask back even when a frame throws — done 2026-11-20, under Done. The mask, `renderer.autoClear` and `world.background` restored in a `finally` in `src/post.js`; clause (b) of the camera-feed check drops its own restore and its `mask` exemption, and `moved()` loses its one-caller option. `90ef1a6`.
- [x] **M11 (S)** A throw leaves the render target bound — done 2026-11-20, under Done. The conditional restore in `post.render`’s `finally` (`if (renderer.getRenderTarget() !== null)`), which costs no call on the happy path because the composite pass already ended on null; clause (e) of the feed check, which induces the throw in the **scene** pass rather than the feed’s and forces a quality level that draws post - not because the suite leaves it unpinned (H10 pins `?quality=medium`, which I had wrong at first) but because `--query quality=low` beats that pin and `low` draws no post at all (D60), so an unforced clause would pass on a target no frame bound. Found **H120**: `night.render` restores neither its target nor the camera’s mask on a throw. `ffc247d`, `2842cd8`.
## Block J — feel and juice

- [x] **J1 (S)** Camera collision — done 2026-11-19, under Done. The clamp is `min(max(minDistance, hit - collisionRadius), hit - CONFIG.render.near)`, because `minDistance` alone put the camera **0.21m inside a wall** on the very pose the job names; the sweep is five rays (centre plus four at `collisionRadius`) run twice, the second from the shoulder-shifted pivot; and `boomClear` steps the distance down by `collisionRadius / 4` until `collision.isClear` holds at the full rig position, which is the terminal test a sphere-cast really is. `src/entities/agentvisual.js`, `src/tests/cameraclip.js`, `the-third-person-boom-never-puts-the-camera-inside-the-world`. Measured over 720 frames: an offset ray won **582**, the shoulder pass **172**, the box test pulled in **233**, worst clearance **0.220m**, none jammed to 0. `33622b7`, `5cfb3af`.
- [x] **J2 (S)** **DONE** - proved by the 11-29 two-run verify at `2434afc` (recorded `5a3849e`; marked by the 11-29 audit's note). Landed `21ae6b1`, pushed 2026-11-23 (the 02:00
  **The stall's leading suspect** (P16, 2026-11-27): a full verify died with
  the servers down at the same place as 11-26, the 11-22 tree completed a plant
  run on the same machine the same night, and the yard's three stage deaths and
  the 11-23 full gate stand in this job's own check. **And the J2-less tree
  completed too**: `2cd7e41` with J2 and `105b93a` reverted (`diag-p16-no-j2`),
  plant 278 / 1 / 10 in 2,341,309ms (1,248,770ms of it the pipeline tail),
  `red` and `flaky` empty, 0 console errors, the stalling check at 274 of 279
  in 3ms after the same camera-boom check, and J3's and J9's checks green in a
  full run for the first time (the ragdoll at rest after 0.88s and then 60
  steps of exactly nothing; the lens +4.00 and back to exactly 80) - with free
  memory down to 1.59GB. **By P16's own terms the stall is attributed to J2**,
  on the plant: one run each, and the yard has not been run without it.
  Branches for the bisection: `diag-p16-no-j2` (`2cd7e41` with this job and
  `105b93a` reverted, its impact census row dropped) and `diag-p16-no-j2-j3`
  (J3 reverted and this job taken out of the loop). Neither is for landing.
  run). The code is complete and reviewed; **no clause of it has ever been run
  by the suite** (two proof attempts, two `pipeline-wait` crashes - see HANDOFF's
  UNVERIFIED BATCH). *Resume:* the next run's gate verifies it; if green, record
  it and run the break (delete the debt and its repayment in `impact.js`, clause
  (a) must red). `src/systems/impact.js` (160), `main.js` 581 -> 592, the
  `CONFIG.impact` block, two settings with their menu rows, and
  `src/tests/impactfeel.js` (260) holding
  `a-hit-stops-the-picture-without-costing-the-simulation-a-step`, clauses (a)
  to (h). Two faults the lead fixed in review, both recorded in the commit: the
  shake was cleared AFTER the cinematics wrote the camera, zeroing the pose they
  had just taken, and the check's cinematic clause asserted a zero that was only
  true because of it. Hit-stop and shake, **subtle** (D89, Josh 2026-11-22). 40ms of wall-clock stop on a knife or
  finisher; a light shake on a grenade within a few metres only, harder the
  closer; both under a setting.
  *done-when:* the fixed step count is unchanged by hit-stop in a check.
- [x] **J2b (S)** J2 freezes the page about 25 minutes into a plant run - the fix -
  **done 2026-11-29 (the 02:00 run)**, under Done. Nothing about the code changed
  this run: J2d made the picture cheap enough for the suite to finish reading it.
  All four checks green on both maps in the 49-id sitting (133ms and 124ms for the
  pause check, 201ms and 144ms for the banked-stop one), nothing killed, flaky
  empty - and the break reverting `main.js:376` to a bare `togglePause();` reds
  both predicted clauses on both maps. P17's condition is met. *The original entry
  follows.* **The stall
  is J2's** by P16's terms (2026-11-27): the batch tree died at 273 of 280 with
  `a-climbing-cell-outside-its-stairs-declared-width-is-never-firm` in flight,
  and the same evening a plant run at `2cc1d86` and one at `2cd7e41` with J2
  and `105b93a` reverted both completed, the same check passing in 5ms and 3ms
  after the same camera-boom check. The stalling check is pure data, so what
  freezes is the page around it. *The job:* read J2's runtime wiring -
  `src/systems/impact.js`, its three calls in `src/main.js` (`impact.step`
  feeding the planner, `impact.clear` and `impact.apply` on the camera), the
  `combat:*` listeners that start a stop, and anything it leaves pending across
  `initMatch` - for what can hold the page; fix it; and give the fix its own
  check. *done-when:* the batch's full two-run verify completes on both maps.
  If the maps are in doubt, a J2-less yard run comes first (P16's return
  condition).
  **WIP 2026-11-28 (the 02:00 run), `68e2d9c`.** The code is complete and all four checks are
  green on `npm run probe`, with three breaks recorded verbatim in `PROGRESS.md`,
  but the suite has only settled two of them. **What the suite has read:**
  `a-hit-stops-the-picture-without-costing-the-simulation-a-step` green on the
  plant in **14,293ms** (it was ~330s before the split - D114), and
  `pause-stops-the-world-without-banking-time` green on the plant in **127ms**
  with the new sub-step resume clause in it. **What it has not:**
  `a-blast-shakes-the-camera-by-its-distance-and-ends-on-exactly-zero` and
  `a-new-match-starts-off-the-shake-and-a-banked-stop-is-never-repaid-into-a-dropped-frame`
  have no suite verdict on either map, and nothing has been read on the yard,
  because the proof subset was killed by the watchdog **three times** - at the
  audio-device census check (22 of 41), at `every-check-that-times-a-draw` (36 of
  40) and finally inside the shake half itself (15 of 17, phase `running`),
  which probes alone in 46,908ms. So the shake half is a **fourth** check that is
  green alone and holds the page in company, and P17's condition for calling J2b
  done - both halves and the pause check green on both maps, plus the break -
  cannot be met until J2d makes the picture cheap. *Resume:* **in J2d's proof
  sitting** (P18), run the 18-id
  subset in `TRAPS.md`'s instrument block minus the late census entries on both
  maps, and run the break through the suite: revert `main.js`'s branch to
  `} else if (input.pressed('pause')) togglePause();` from a copy, which reds
  both the new pause clause (*"the match paused itself again on frame 1 after a
  resume that ran no step: the Esc that resumed was still pending"*) and the
  hit-stop half, then restore from the copy. Nothing else is outstanding.
- [x] **J2c (M)** The stall class, diagnosed - done 2026-11-28 (the 17:00 run),
  `37434aa`, under Done. **There was no leak and no stall class: a rendered frame costs
  0.8-1.4s of software rasterization on this machine.** The instrument
  (`src/tests/zdiag.js` in the `blackline-wt-j2c-diag` worktree, kept for the
  next run) ran eight phases at the default pin and at `--cores 8`, and read the
  same frame geometry in the suite and in `npm run probe`. Nothing accumulates -
  `prog 45 geo 661 tex 26 calls 450 tris 12778 lights 17 obj 352/348` at both
  ends of every phase in both legs, so P17's and D115's "a program or memory
  count that grows" lead is dead; the `[none]` phase, which detonates nothing,
  costs 88,468ms, as much as any blast phase; the cost lands in one block per
  task boundary (period ten, the yield period: `#3 #13 #24 #34 #44 #54 #64 #74`
  at ~7,100ms each unpinned); the GPU process spends ~123 CPU-seconds per 20s of
  wall, 6.15 of 8 logical cores, ~4.4 core-seconds a rendered frame; and **the
  probe is not faster** - 935ms a frame yielding against the suite's 1,368ms
  under the pin, every geometry number identical. The record's "15ms a frame"
  was command recording against a queue nothing flushed. The shake half is 486
  frames x ~1.3s = the measured 613,151ms, to the arithmetic. The pin is worth
  1.61x on a run (820,378 against 510,144ms) and nothing more. PROGRESS.md has
  the readings; **P18** settles the split and the policy. No check was weakened,
  no threshold moved, nothing landed.
- [x] **J2d (M)** A cheap picture for a check that reads no pixel - done
  2026-11-29 (the 02:00 run), under Done. **The shake half is 50,529ms on the
  plant and 27,488ms on the yard, and the hit-stop half 45,894ms and 24,799ms**,
  all four under H143's 120s with 2.4x of margin at the thinnest.
  `harness.cheapPicture(body)` cuts the drawing buffer to 320x180, turns the post
  off and **holds the quality level** - without the hold the first frame inside
  would have restored the expensive picture silently, which its own break proves
  (`holdQuality` to `false` reds with *"left the buffer at 896x503, not
  320x180"*). Opt-in per check, no branch in `main.js`'s frame path, restored in
  a `finally`. **The gain on a whole check is 12.1x, not the frame's 49.4x**: the
  frames outside the scope and the check's own work are untouched, and the run's
  pipeline tail grew from 1ms to 10,971ms. New check
  `the-cheap-picture-scope-cuts-the-buffer-for-one-check-and-puts-it-back-exactly`
  (`src/tests/cheappicture.js`, 162), six clauses, two of which report themselves
  as unexercised rather than passing. Design under **D116**. `8b1222b`. *The original entry
  follows.* A
  rendered frame costs over a second here, so J2's shake half costs 613s for
  486 frames and any check that renders more than ~180 frames outruns
  `--stall`'s 240s and reads from outside as a held page. *What it is:* a
  harness scope (`src/harness.js`, beside `renderFrame`) that makes the picture
  cheap for the length of a check, through seams the game already has - the
  quality level and the renderer's size - **opt-in per check**, with no new
  branch in `main.js`'s frame path and restored in a `finally`. *Who takes it:*
  J2's impact checks first (`src/tests/impactfeel.js`). **No check that reads a
  pixel or times a draw may take it** - `visual.js`, `timedrenders.js`,
  `performance.js`, `quality*.js`, `camerafeed.js`, `xraydraw.js`. **Refused by
  P18**, so do not reach for them: the same span in a quarter of the frames, and
  fewer frames per phase - the 4ms frame is a sub-step frame and J2b's pause bug
  lived in exactly that, so 16ms changes what the clauses test. *Before
  briefing a builder, two readings* (`scripts/zdiag-cut.js` in the diag
  worktree is the first of them, written 11-28): the frame cost with the picture
  cut on HEAD - **under 5.6x returns to the PM** (1.37s to 0.25s a frame is what
  486 frames under 120s needs) - and the same 20-frame yielding timing on
  `2cc1d86`, which clears J2's runtime by measurement rather than by reading
  (P6). *done-when:* the shake half and the hit-stop half are green **under 120s
  on both maps at the default pin**; every clause and every 4ms frame is
  verbatim; the frame geometry (`dpr 1 pixelRatio 1 canvas 1280x720 buffer
  1280,720 level medium post true shadowMapSize 1024 outlines 13/0 targets
  sceneTarget 1280x720s4`) reads identically before and after the scope; and the
  break still reddens the clause it is for.
- [x] **J3 (M)** **DONE** - proved by the 11-29 two-run verify at `2434afc` (recorded `5a3849e`; marked by the 11-29 audit's note). Landed `6284d19`, pushed 2026-11-23 (the 02:00
  run), cherry-picked from `worktree-agent-aa7413db90aa9e556`. The code is
  complete and the builder's probe reads green on both maps, but **the suite has
  never run it** (see HANDOFF's UNVERIFIED BATCH). *Resume:* the next run's gate
  verifies it; if green, record it and run the break (in `effects.js`, replace
  the settle guard `if (doll.life > 0 && moved >= E.ragdollSettleFloor) continue;`
  with a bare `continue;` - clause (e) reds on the jitter, and
  `ragdoll-is-lite-and-freezes` reds too). Probe numbers to record: travel 0.42m
  from a unit hit, within 5 degrees of the hit's line over the first 0.2s, tip
  about 55 degrees, arms about 30, torso fastest at step 1 and limbs peaking at
  step 6, **settle 0.88s**, and 60 steps after it move exactly nothing.
  `src/systems/ragdolllimbs.js` (142) is new, `effects.js` stays 531, and
  `src/tests/ragdollsettle.js` (200) holds the check. **Disclosures:** its check
  drives `effects.ragdoll()` and `effects.step()` directly rather than through
  `input.heldCodes`, as `presentation.js` does, because it must choose the hit's
  direction - so the real path is covered only by `death-camera-watches-the-killer`;
  and `ragdollRoll` exists partly to satisfy a clause measuring the wrong axis
  (H127). Ragdoll polish, **realistic** (D94, Josh 2026-11-22: a moderate impulse along the hit's
  line, the limbs following rather than flying, settled in under a second). Limb flail from the hit direction, a
  settle, no jitter. *done-when:* a check
  measures settle time and zero post-settle motion.
  **Split by P5** (2026-11-23): the clause "the death cam framing the body" has
  left this entry and is **J15**, blocked on J5. Both would edit
  `src/systems/deathcam.js`, J5 has already rewritten 122 lines of it, and the
  check J5 freezes on is the death camera's own framing check - a J3 edit there
  would make the next red unattributable between the two jobs. J3 is recorded
  against the entry as it now reads, which is what its done-when always was.
  Its proof still runs the three death-camera checks, so a ragdoll change that
  moves the camera's target is caught here rather than at J15.
- [x] **J4 (S)** An event feed — done 2026-11-21, under Done. Folded onto `hud.feed` per D95; no second panel. `objective:defuse-start` (J13's) as `defusing at <site>`, one line per attempt; `objective:reinsert` as `reinserted - <lives> left`; `objective:reinsert-forced` as its own line above it. **Two of this entry's claims were stale**: defusing already had its event, and the round outcome's sentence was already composed from `sayOutcome` in `wiring.js`. `each-feed-line-appears-on-its-own-event-and-nothing-elses` in `src/tests/feedback.js`, six events each staged and counted as it goes by, with a quiet stretch before each — **and the quiet clause caught the staging's own fault on the first run** (the Warden was on the charge before the quiet steps, so the attempt began there and spent the event the clause was counting). `4c8ee5a`.
- [ ] **J5 (M)** **blocked: D103, P4** (the stall it causes; resumes as **J5a**, a diagnosis
  run of its own — P4, 2026-11-23) — The killing shot, replayed. On death, two seconds from the
  Warden's eye via the input log (H13), then the ragdoll; skippable.
  *done-when:* a check dies and reads the replay's frames.
  **Built, parked, not merged** (2026-11-22, Josh's session, D103): the code is
  `1f1fbc8` and `8ff03cf` on `worktree-agent-ab07ca53aaf635a3e`. A recorder,
  `src/systems/killcam.js` (193), keeps each drawn frame's node transforms for
  both bodies and the Warden's eye; the death camera (`deathcam.js` 214 to 320)
  plays the last two seconds from his eye before the ragdoll, skippable on jump
  or fire, his flashes redrawn, and one HUD line names the skip key. **Why
  parked:** with it, the 35-check proof subset in D103 stands still for 240s at
  `the-death-camera-frames-the-killer` (8 of 35) on the plant, three runs in
  three; without it the same subset passes on the base and with J7. Its own
  check and break have never run. **Resume:** cherry-pick both, reproduce from
  the worktree (TRAPS: the suite runs from one with `node_modules` linked), and
  bisect the 35 by halves, three runs a tree.
  **2026-11-22 evening:** four of four wide runs at J5 froze - one at check 0
  of 35, before any other check had run, so it is not state an earlier check
  leaves; five narrow runs passed, among them the exact eight checks that
  preceded the first freeze. The same-shaped 43-check proof of J12, I2 and I1,
  without J5, ran clean under the same machine load. What differs is the
  subset's membership, so the next bisection removes halves of the 35 rather
  than of what precedes the freeze.
  **P4, 2026-11-23, changes the method and the shape:** the membership bisection
  of the 35 is the expensive design and probably does not converge - about five
  levels times three runs times up to two halves is 15 to 30 wide runs, each
  paying up to 240s of stall, on a stall five narrow forms have already failed
  to show. D103 names only two things J5 changes everywhere, so the cause is
  split in two instead, which is six runs. J5 therefore does not resume as
  itself: it resumes as J5a below, and the fix is J5b.
- [ ] **J5a (S)** **pinned (moved by P26, 2026-12-06): head of the first routine run after R10's verify, or the first run on or after 2026-12-13, whichever comes first.** Was: the first routine run after 2026-12-05 17:00 whose gate skips or comes up green (P24); the 17:00 run of 2026-12-06 takes Block R instead, by P26 and not by a silent pass. Why J5 freezes the suite: bisect the diff, not the subset.
  Split from J5 by **P4** (2026-11-23). **A diagnosis run of its own** - nothing
  lands, so there is no verify and P2's gate skip still holds for the run after
  it. Work from J5's own commit `8ff03cf` on `worktree-agent-ab07ca53aaf635a3e`,
  **not rebased** onto J3 or anything else: a rebase changes the reproduction.
  One wide run of D103's 35-check subset on the plant to confirm it still
  freezes today. Then two trees, three wide runs each: **(i)** `killcam.js`'s
  per-frame record made a no-op with the death camera's reorder kept, and
  **(ii)** the recorder kept with the death camera's `begin` put back in base
  order. The point is to learn which of the two D103 names is the cause, since
  those are the only things J5 changes on every frame. Optional on the first
  wide run, and the lead's to design or drop: capture where the page stands
  when the heartbeat stops (`scripts/watchdog.mjs` has no stack or pause capture
  today) - a CDP pause that cannot land means the thread is inside a GL call,
  which is P3's class of fault and points at the pipeline rather than at J5's
  logic. `--stall` stays unraised (D100, P3). Stop at about an hour (D79) and
  record the table whatever it says. *done-when:* PROGRESS.md carries the table
  - the confirm run and three runs on each of the two trees - and names which
  of the two halves freezes, or says both do, or says neither does.
  **METHOD AMENDED BY P24 (2026-12-05), and the done-when with it. P4's design
  is stale and the seven wide runs above are not to be run as written.** Two
  reasons. **P18** (11-28) superseded the "stall class" P4 was designed around:
  a rendered frame costs 0.8-1.4s on this machine and about **180 frames**
  outruns `--stall` and reads as a freeze from outside, and J5's own check
  loops `h.renderFrame` in at least five places and has never run. And the
  reproduction tree `8ff03cf` sits on `87cf11b` (11-22), **219 commits back**,
  before H125's cache and J2d's cheap picture - so seven wide runs there
  explain an 11-22 freeze, and J5b has to rebase anyway. The rebase surface is
  small where it matters: **`src/systems/deathcam.js` has 0 commits since the
  base**, so J5's 122-line rewrite should apply untouched (`tests/index.js` 24
  commits, `config.js` 28, `main.js` 7, `boot.js` 5, `wiring.js` 3).
  **The amended method:**
  1. In a fresh worktree off the branch tip, cherry-pick `1f1fbc8` and
     `8ff03cf` and resolve the conflicts.
  2. **Record the net lines added to `src/main.js`.** It is at 597 of the 600
     cap, so a net over +3 makes **H161** a prerequisite of J5b.
  3. One wide run of D103's 35-check subset on the **plant**, with `--details`.
  4. **Green** -> twice more on the plant and once on the yard. Three of three
     green means done: J5b is unblocked and the 11-22 freeze is recorded as the
     old base's.
  5. **A freeze** -> read the frozen check's `ms` and `draws.total` off the
     details file and count the `renderFrame` calls on its path, **against
     P18's 180-frame line**, before any bisection. Past it, it is P18's class
     and J5b's fix is `h.cheapPicture` or a shorter staging.
  6. **Only if it is not P18's class** do P4's two trees run (the recorder made
     a no-op; `begin` back in base order), built on the **rebased** tree, three
     runs each - and in a second run, not this one.
  `--stall` stays unraised (D100, P3, P16, P17). Stop at about an hour (D79)
  and record the table whatever it says. P4's cap stands: this run plus one
  follow-up without a named cause returns to the PM as redesign or abandon.
  *new done-when:* PROGRESS.md carries the table and names one of **"passes
  rebased"**, **"frame cost in check X"**, or **"bisect needed"**.
  **`worktree-agent-ab07ca53aaf635a3e` (`8ff03cf`) is not to be pruned until
  J5b lands** - it is the fallback reproduction, and **H153** must not take it.
- [ ] **J5b (S/M)** **prerequisite: J5a** - The killing shot, landed. The fix
  J5a names, then J5's own check and its break (neither has ever run), then the
  rebase onto whatever the branch has become, then the merge. Split from J5 by
  **P4** (2026-11-23). The membership bisection of the 35 is taken up again only
  if J5a's two trees both freeze or both pass. *done-when:* J5's own done-when -
  a check dies and reads the replay's frames - with the proof subset green on
  both maps and the break red.
  **P4's cap:** if J5a and one follow-up run have not named a cause, the question
  goes back to the PM, because it becomes redesign (a cheaper recorder) or
  abandon, and that is the PM's call and not the lead's.
- [x] **J6 (S)** Dust and light - done 2026-11-22, under Done (`69629a8`, census declarations in `ed10100`). `src/systems/dust.js`, the flash and the 96-mote pool stepped by `effects.js`, `CollisionBox.surface` from `mapbake`, `shade:land` / `shade:grab`, and `a-landing-a-scuff-and-a-shot-leave-a-mark-you-can-see`. Merged as built: **D102 is still unanswered**, so the dust is the dim tan at 0.6 and 0.5m. Its proof found what its probe could not - two census declarations (see PROGRESS). OLD ENTRY: Landing dust by fall
  height, a muzzle flash light (unshadowed, one frame), sparks on a metal
  hand-plant, the scuff's puff. *done-when:* pixel checks; particle caps hold.
  **Built, measured, parked, not merged** (2026-11-21, the 17:00 run): the code
  is `6a41dfa` on `worktree-agent-a0c48990823a53651`.
  `src/systems/dust.js` (206) holds a fixed 96-mote pool and the flash,
  owned and stepped by `effects.js` (512 -> 531), every draw off
  `lookRng`; new `shade:land` (with the fall height) and
  `shade:grab` (with the surface) events; `CollisionBox.surface`
  carries the finish `mapbake` writes, so a hand on metal sparks and one
  on concrete does not. All six clauses passed by probe on both maps - dust 0
  motes at a 0.21m step, 10 at 1.01m, 28 at 3.01m; the scuff puff 3.7cm from
  `scuffedAt`; the flash 60cd on the shot's frame, 0 the next,
  `castShadow` false; muzzle luma 26.16 lit against 17.89 suppressed; 6
  sparks on `paint` and 0 on `concrete`; caps 96/96 and 120/120 over
  200 landings, drained in 0.78s. **Why parked:** its check calls
  `findTallFace`, the search H125 fixes, which does not finish on the
  yard, so J6 cannot be proved on both maps until H125 lands. **Resume:**
  cherry-pick `6a41dfa`, then prove it. **Read D102 first** - the dust's
  colour and weight are Josh's styling call, open since the 17:00 run; if he
  has answered, set it in `config.js` in the same pass, and if he has not,
  merge as built. Two disclosures to carry into the
  record: clause (e)'s concrete half is the same real grab with
  `box.surface` relabelled, because no hangable concrete ledge exists on
  either map; and clause (f)'s 200-in-a-row stress emits `shade:land` /
  `combat:shot` / `combat:impact` on the emitter rather than driving
  200 real falls. The Warden's landings still raise no dust - only the Shade
  emits `shade:land`.
- [x] **J7 (S)** Reactions — done 2026-11-22, under Done. `src/entities/reactions.js` (`reactEase` at both bodies' pose ease), `CONFIG.reactions`, the `combat:damage` / `gadget:taser` listeners in `wiring.js`, `a-hit-body-flinches-a-tased-warden-staggers-and-no-camera-moves`.
- [x] **J8 (S)** Idle life - done 2026-11-21, under Done. `src/entities/idlemotion.js`; breath on the arm groups and wind as a hood yaw, because `breathcensus.js` forbids the chest and the torso tilt; `a-body-at-rest-is-never-still-and-one-in-a-menu-always-is` in `src/tests/idlelife.js`.
- [x] **J9 (S)** Sprint FOV kick of **about 4 degrees** eased over a quarter second (D90, Josh 2026-11-22) and the crouch camera's easing, under H9's
  toggles. *done-when:* a check reads the FOV over a sprint.
  **Built, parked, not merged, never run by the suite** (2026-11-23, the 02:00
  run): the code is `8c91a9b` on `worktree-agent-af38d0ada73bf6c8b`, cut from
  `phases-14-45` at `5ffc018`. `src/cameraowner.js` 133 -> 170 holds the kick as
  a 0..1 state walked on the wall delta it takes off `frame:begin` (so `main.js`
  is untouched), zeroed in `set()` and `forget()`, scaled by `1 - adsBlend` and
  off while `warden.ads`; `render.sprintFovKick: 4`, `render.sprintFovEase:
  0.25`, `settings.defaults.sprintFovKick: true`; `src/tests/sprintfov.js` (306)
  holds `the-sprint-kick-widens-the-lens-by-four-degrees-and-gives-it-back`,
  clauses (a) to (h); census rows in `breathdrawn.js` and `settingsstore.js`.
  Probe on the plant: `+4.00 settled, peak +4.00 over 80; 55% at half the ease,
  100% at the end; back to exactly 80 0.23s after the sprint stopped; 60Hz and
  30Hz agree to 0.62 degrees at 0.25s; exactly rest the whole way with the
  setting off; a handover mid-kick leaves exactly its own rest; the Warden's aim
  from a sprint settles at 52`.
  **Why parked:** the run's one suite was spent on J2's and J3's proof and this
  job's hour was gone (D79), so **no clause of it and none of its censuses have
  been run on the yard, and its break has never been run at all** - the builder
  predicted clause (c) would red and did not try it. A predicted break is not a
  proof.
  **Two deviations to carry into the record, both the builder's and both sound:**
  the brief asked for a time-constant ease and it used a fixed-duration
  smoothstep instead, because a time constant never reaches *exactly* `restFov`
  and H9's contract and clause (d) require that it does; and `applyFov`'s guard
  is now `Math.abs(camera.fov - fov) > 0.01 || (kick === 0 && camera.fov !==
  fov)`, because the old 0.01 guard stranded the lens a hair off rest as the
  kick ran out. The second touches a constant H9's own checks read, so
  `each-role-draws-with-the-field-of-view-its-setting-asks-for` is part of the
  proof and not optional.
  **Resume:** cherry-pick `8c91a9b`, which conflicts with this run's J2 and J3 in
  `src/config.js`, `src/tests/index.js` and `src/tests/breathdrawn.js` - all
  three append-only, so each conflict is "keep both". Then prove on both maps
  with the census set, and **run the break**. The menu row for `sprintFovKick`
  is still **owed** in `src/ui/menupages.js` (one pair of lines on the `bl-bob`
  pattern, and an id in `SETTINGS_GROUPS`'s `look` group, which J2 has already
  edited); `tests/menu.js` requires every row to sit under a group.
  **The crouch half of this entry is dropped and is now J16** - the camera does
  not merely fail to ease, it pops the wrong way, which is a bug and not a
  missing feature.

  **Done 2026-11-24** (`419c188`, the 02:00 run). Cherry-picked off its
  worktree, one conflict (`src/tests/index.js`, both halves kept), and the owed
  menu row added: `bl-sprint-fov` ("sprint fov kick") on the `bl-bob` pattern in
  all three places `menupages.js` names a switch, with its id appended to
  `SETTINGS_GROUPS`'s `look` group. Proved on **both maps at last** -
  `the-sprint-kick-widens-the-lens-by-four-degrees-and-gives-it-back` green at
  4,098ms on the plant and 2,135ms on the yard, with the 24-entry census set and
  `each-role-draws-with-the-field-of-view-its-setting-asks-for`, and **its break
  run** rather than predicted. `PLAYTEST.md` asks Josh whether 4 degrees is
  enough to feel.

- [x] **J10 (S)** The boom's shoulder origin inside a wall — done 2026-11-20, under Done. `boomOrigin` in `src/entities/agentvisual.js` tests the shoulder origin with the same `collision.isClear` that `boomClear` uses — at the rays' own radius, not as a point, since their cluster is 0.22m across — and walks it back toward the axis a quarter radius at a time, the pivot last. And the ordering fault the entry named: `_cameraDistance` is derived *from* the sweeps, so the cast cannot use it; instead the terminal test runs **again** after the smoothing, at the shoulder the rig actually takes, which is one extra `isClear` in the open and no change there. The new clause runs the Shade along the face at seven laterals (0.15 to 0.60m) on each side, pressing in and then easing off, and fails if no frame ever asked for an origin inside the wall — so the pose is proved driven rather than assumed. `19075fd`. Left **H121**: the file is 582 of 600, and the boom's five pure geometry functions are the seam.
- [x] **J14 (S)** The closing clear test gets a floor — **LANDED 2026-12-01**. `CLOSING_FLOOR` {yard: 1, plant: 0} and clause (c) in `src/tests/cameraclip.js`: the rig's second `boomClear`, the terminal test re-run after the smoothing, had been printed and asserted by nothing. Green on both maps in the line's sitting (worst 0.220m) and in the closing green pass. **Two breaks, and they are different claims.** Removing the mechanism (the second `boomClear` gone, `eased` the distance unchanged) reds the check on the **clearance** clause, because the yard's camera then genuinely clips the world — "the camera's volume overlapped mast-bay-a (0.217m off), want clear: wall on the right at 0.15m, frame 2" — with the plant green at "0 closing" against its floor of 0. Clause (c) itself was then read by raising its own floor to 9999, HANDOFF's technique for a derived number: "**the closing test pulled the eased camera in on 1 frames on yard, want at least 9999**", red on (c) alone. **The two cannot be separated**, because the pull-in that keeps the camera clear is the thing the count counts; a break that kept the pull-in and removed `probe.easedIn++` stayed **green**, which is how `probe.easedIn` was found to be written and read by nothing (**H146**). Picked onto `line-1129` as `98c63fd`. Built as `d9f7dd3` on
  `worktree-agent-a596f14b14ed2ce8b`
  (2026-11-23 17:00; held by P6 branch 7 because the base cannot finish a
  warm-up, H131). It adds `CLOSING_FLOOR = { yard: 1, plant: 0 }` and one
  clause on `total.alongEased`, with the plant's 0 documented as a measured
  absence; the break (cutting the second `boomClear` at `agentvisual.js:570`)
  is confirmed by reading - `probe.eased` is set nowhere else - but **never
  run**. *Resume:* `git cherry-pick d9f7dd3`, prove on both maps with the census
  set, run the break.
  J10's closing clear test is built and exercised by nothing.
  J10 found that the cast's shoulder is cut for the distance the sweep settled
  on while the rig's is cut for the one it eases to, and fixed it by running the
  terminal test again after the smoothing, at the shoulder the rig actually
  takes. The clause that proves the *origin* half reads `closing` **0** over
  1820 frames: the clamp never fired, because a straight-line ease between two
  clear positions along a straight fence never clips. So a live code path in
  the camera has no check behind it, which is the shape HANDOFF's own lesson is
  about — before believing a check on a set, ask whether it would notice the
  set being cut in half. *done-when:* a pose is found or staged where the eased
  distance is **not** clear although the swept one was — a wall that converges
  on the boom as the Shade turns away from it, an inside corner, or the
  oblique face J12's `findTallFaces` will hand over — `closing` reads above 0,
  and removing the second `boomClear` call turns the clause red. Measure
  first: if no such pose exists in either map's geometry, that is the finding,
  and the honest end is to say so in the check's header and take the call out.
  **Measured, 2026-11-21 (the 02:00 run), and the answer is yes: such a pose exists.** J12's
  widened face set (three tall faces a map instead of the one shared `site-fence`) read `closing`
  **1** on the **yard**, where J10's single-fence run read 0 over 1,820 frames. So this job's
  done-when resolves to its first branch, not its second: the eased distance **is** unclear on a
  frame where the swept one was clear, the clause can be made to bite, and the honest end is not
  to take the call out. The face that found it is one of the yard's two new tags, `mast-bay-a` or
  `stair-walkway-step-14`. **J12 is the prerequisite** - it is parked on a stall (D100) and holds
  `findTallFaces` on `c018015`; this job starts from that reading rather than from scratch.
  **J12 landed 2026-11-22** (`789fcbb`): the yard's widened set read *"box test
  alone 1170 (1117 rays blind, 1 closing)"* in its proof, so the pose exists
  on today's branch and this job is unblocked.
  — **done 2026-12-01**, landed in `9c89920` (P19, the whole line at once): the break read red on both maps, *"the camera sat 0.163m off site-fence, want 0.22"*, 31 bad frames on the plant and 27 on the yard.
- [ ] **J15 (S)** **blocked: J5 (P4)** - The death camera frames the body as well
  as the killer, after the realistic ragdoll (D94) settles. **Split from J3 by
  P5** (2026-11-23): both edit `src/systems/deathcam.js`, J5 has already
  rewritten 122 lines of it, and J5 changes what plays before the ragdoll - the
  replay from the Warden's eye - so what "framing the body" should mean is only
  decidable once that sequence exists. If J5 is abandoned under P4's cap, this
  unblocks on that decision instead. Its design is the lead's when it is taken;
  if the choice between framings turns out to be a matter of look rather than of
  what is in frame, the default is taken and the picture sent to Josh, as D88 and
  D91 did, rather than a Blocking question. *done-when:* a check reads the
  settled body inside the frame and `the-death-camera-frames-the-killer` still
  passes unedited.
- [x] **J16 (S)** The eye's half-height eases with the position — **LANDED 2026-12-01**. `_smoothHalfY` in `src/entities/agentvisual.js` rides the same ease as `_smoothPosition`, so a crouch no longer pops the camera up before it comes down; `src/tests/crouchcam.js` (160) holds `the-camera-settles-onto-a-crouch-without-popping-up-first`. The eye rests **1.401m** standing and **1.221m** crouched with peak excursion **0.0000m**, both maps, in the line's sitting and in the closing green pass — 0.0000m only because the line's own fix made the check update the visual it reads, which it never had, so it had passed on any pivot since it was written. **The break** — the raw `this.half.y` back in the pivot's `- this._smoothHalfY + cam.up` term — reds **(a) and (b)** on both maps: "frame 0 put the camera at 1.718m, **0.317m above the standing rest** 1.401m (tolerance 0.005)", and 0.317m below the crouched rest on the stand, with the rests clause still green at D107's 0.18m, so the break hit the pop and nothing else. Run on its own pass: its break raises the pivot 0.4m and `cameraclip` reads the camera's clearance. Picked onto `line-1129` as `d9c492e` with the fix `199fa4d`. Built as `cb100e4` on
  H121 pick `abc8d2d` on `worktree-agent-ad8865a0968bf0d87` (2026-11-23 17:00;
  held by P6 branch 7, H131). The pivot now reads `_smoothPosition.y -
  this._smoothHalfY`, eased on the position's own `positionSmoothing` so the
  two terms' lag cancels; `agentvisual.js` 453, config untouched.
  `src/tests/crouchcam.js` (141) drives a crouch and a stand on both maps.
  **The brief was wrong and the builder was right to refuse it:** the eye is
  the feet plus a fixed 1.4m and `_resize` keeps the feet planted, so the two
  rests are **equal** - a clause demanding they differ could never pass. It
  asserts equality within 0.005m plus a half-height that really moved 0.40m,
  which cannot pass on a Shade that never crouched. Never run.
  *Resume:* cherry-pick after H121, **rename the check** - its id still says
  `the-camera-lowers-onto-a-crouch-without-popping-up-first` and the camera
  does not lower - then prove and run the break. Left **J17** and **J18**.
  **prerequisite: H121** (`agentvisual.js` is 585 of the 600 cap
  and this job adds to it) - The crouch camera pops **up** before it settles.
  Split out of J9 by the lead, 2026-11-23, when J9 was told to find out whether
  the crouch camera already eased and not to guess: it does not lower on a
  crouch at all, and on the commit frame it jumps about **0.4m upward** and then
  eases back to the same standing height. The third-person pivot is
  `_smoothPosition.y - half.y + cam.up + _dip + bob`
  (`src/entities/agentvisual.js` ~508); `_resize` (`src/entities/agent.js` ~533)
  drops `half.y` and `position.y` on the same frame, but `_smoothPosition` lags
  behind through `positionSmoothing`, so subtracting the new, smaller half-height
  from a position that has not caught up lifts the eye. Measured by probe: rig y
  **2.007 falling to 1.668 over about 30 frames**. Standing up pops it down the
  same way. J9 dropped its crouch clause rather than encode the pop as correct,
  which is why there is no check on it yet. The fix is to ease the eye height
  itself - a smoothed half-height in the pivot - so the two terms move together.
  This is a fix that makes the move do what it already meant to, so it is the
  lead's and not Josh's; what the *settled* crouch height should be is a feel
  question only if someone wants it changed, and nobody has asked. *done-when:* a
  check drives a crouch and a stand on both maps and reads the camera's world
  height monotonic to its new rest - no frame above the standing height on the
  way down and none below the crouched one on the way up - and it reds on today's
  code; `the-camera-dips-on-a-climb-and-comes-back` still passes unedited.
  — **done 2026-12-01**, landed in `9c89920` (P19, the whole line at once): the break read red on clause (a) on both maps, *"frame 0 put the camera at 1.718m, 0.317m above the standing rest"* - the 0.4m pop it was written for.
- [x] **J17 (S)** The drawn feet ride the smoothed half-height — **LANDED 2026-12-01**. The figure's feet line in `src/entities/agentvisual.js` reads `_smoothHalfY` as the camera does, so a crouch no longer floats them; `src/tests/crouchfeet.js` (141) holds `the-drawn-feet-stay-on-the-floor-through-a-crouch-and-a-stand` with the half-height's own travel as its control, so nothing passes on a Shade that never crouched. The feet read **0.001m** at both rests through the crouch and the stand, both maps, in the line's sitting and in the closing green pass. **The break** — the feet line's `this._smoothHalfY` back to `this.half.y` — reds **(a) and (b)** on both maps: "frame 0 put the drawn feet at 0.344m, **0.343m above** the standing rest 0.001m" and 0.342m below on the stand. Its header predicted "about 0.4m"; it is 0.343m. Its builder found `crouchcam.js` had never had the position-census row its rig read needs. Picked onto `line-1129` as `f61fd79`. Built as `93424b7` on
  Found by J16's builder, 2026-11-23, and **not measured**: J16 smoothed the
  half-height in the *camera pivot*, but the mesh's own feet line in
  `src/entities/agentvisual.js` still reads `_smoothPosition.y - this.half.y`
  raw. `_resize` drops `half.y` and `position.y` on the same frame while
  `_smoothPosition` lags through `positionSmoothing`, which is exactly the
  subtraction that lifted the eye 0.4m - so the drawn body's feet should float
  the same way, for the same reason. J16 did not touch it because the brief said
  the pivot only, and because a visible body is a different subject from a
  camera. *done-when:* the pop is measured first on both maps (a probe on the
  mesh's world y through a crouch and a stand); if it is real, the same smoothed
  half-height is used in the feet line and a check reads the mesh's feet
  monotonic to their rest; if it is not real, say so in this entry with the
  reading and close it. **Prerequisite: J16 must be landed** - it edits the line
  beside it.
  — **done 2026-12-01**, landed in `9c89920` (P19, the whole line at once): the break read red on clause (a) on both maps, *"frame 0 put the drawn feet at 0.344m, 0.343m above the standing rest"*.

- [x] **J18 (S)** A crouch lowers the eye part way (D107) — **LANDED 2026-12-01**. `CONFIG.shade.camera.crouchDrop` **0.18m**, eased on J16's smoothed half-height, which is Josh's D107 answer of 2026-11-23 (part way, about 0.15-0.2m); clause (c) of `src/tests/crouchcam.js` holds the drop **in D107's range** as well as between the rests, because the rests clause reads the config and would agree with any value. The rests read 1.401m and 1.221m, 0.18m apart to the millimetre, both maps, in the line's sitting and in the closing green pass. **The break** — `crouchDrop: 0` in `config.js` — reds **(c)** on both maps on the range and not on the rests: "rests 1.401m / 1.401m, peak 0.000m: **crouchDrop is 0m, outside D107's 0.15-0.2m** (Josh: lower it part way)", which is exactly the clause's reason for existing. Picked onto `line-1129` as `59d79bf` and `0f50e6e` with the fix `199fa4d`. Built as `85a865d` on
  J16 adds) - The crouch lowers the eye part way. **D107 answered by Josh,
  2026-11-23: option 3, lower it part way**, about 0.15-0.2m, eased, keeping
  most of the horizon.
  **Why it is needed:** J16 stopped the camera popping 0.4m upward on a crouch,
  and in doing so showed that the eye does not move at all - the pivot is the
  feet plus a fixed `cam.up` of 1.4m and `_resize` keeps the feet planted, so
  standing (1.85m) and crouched (1.05m) read the same world height.
  **The design, decided by the lead on Josh's answer - build this, do not
  redesign it:**
  1. `CONFIG.shade.camera.crouchDrop`, **0.18m** (the middle of his range), with
     a comment naming D107 so a later tune is a decision and not a drift.
  2. In `src/entities/agentvisual.js`, the pivot J16 leaves as
     `_smoothPosition.y - this._smoothHalfY + cam.up + _dip + bob` gains one
     term: **minus `crouchDrop * crouchFraction`**, where `crouchFraction` is
     `(standHalfY - this._smoothHalfY) / (standHalfY - crouchHalfY)` clamped to
     0..1 - 0 standing, 1 fully crouched.
  3. **It eases for free and cannot pop.** `_smoothHalfY` is already the
     smoothed term J16 added, so the drop moves with it on the same
     `positionSmoothing` and inherits J16's monotonicity by construction. Do
     **not** add a second smoother, a second time constant or a config ease.
  4. Derive `standHalfY` and `crouchHalfY` from `CONFIG`'s `standHeight` and
     `crouchHeight` halves, not from literals, so the two cannot drift apart
     (H129 is the sibling finding).
  *done-when:* J16's `crouchcam` check is **extended, not replaced**: its
  equal-rests clause becomes "the crouched rest sits exactly `crouchDrop` below
  the standing rest, within 0.005m", and its (a) and (b) clauses become
  monotonic to the new rest rather than flat - no frame above the standing rest
  on the way down, none below the crouched rest on the way up - on both maps.
  The half-height must still be shown to have really moved 0.40m, so the clause
  cannot pass on a Shade that never crouched. **The break:** `crouchDrop: 0`
  reds the rests-differ clause; putting the raw `half.y` back in the pivot reds
  the monotonic clauses.
  **A note on J16's check id.** J16 lands owing a rename, because
  `the-camera-lowers-onto-a-crouch-without-popping-up-first` claims a lowering
  that does not happen yet - but **this job makes that claim true again**. So
  rename it once, to something true in both states
  (`the-camera-settles-onto-a-crouch-without-popping-up-first`), rather than
  renaming it twice in two runs.
  — **done 2026-12-01**, landed in `9c89920` (P19, the whole line at once): the break read red on the **rests** clause alone on both maps, *"crouchDrop is 0m, outside D107's 0.15-0.2m"*, peak 0.000m.

- [ ] **J11 (S)** The body seen from inside when the boom is jammed. J1's near-
  plane clamp puts the camera about **0.24m** from the body centre when the
  Shade is pressed flat to a wall - inside her own **0.34m** capsule. That is
  not world geometry, so `cameraclip.js` is silent on it by design and J1 left
  it alone deliberately. What a player sees there is unknown: backfaces cull,
  so the body may simply vanish, or the inside of the torso may fill the frame.
  **Look before building.** *done-when:* the jammed pose is photographed on
  both maps; if it reads badly, the body fades or hides below a boom distance
  in `CONFIG.shade.camera` and a pixel check reads the frame with and without
  it. The look of the fix (a hard hide or a fade) is a styling detail to
  recommend and record under Provisional, not to ask Josh about.
  **J10 measured the first instance, 2026-11-20 (the 17:00 run).** Its
  along-the-wall clause reads `d0` **4** over 1820 frames — the boom jammed to
  the pivot on four of them, at the laterals inside her own 0.34m body — where
  J1's eight poses had none. So the pose this job is about is reachable by
  walking, not only by pressing flat into a corner, and J10's clause deliberately
  does not assert world clearance at `d0` (the camera is inside the Shade there,
  not inside the world). Stage from J10's run: wall on either shoulder, lateral
  0.15m, and photograph the four frames.
  **Staged and part-measured, 2026-11-22 (the 02:00 run), no code written.** The
  probe is written and corrected and waits in the scratchpad as
  `j11-measure.js`, run one map at a time with
  `npm run probe -- --map <plant|yard> --out <dir> <that file>`; it stages J10's
  walk through `heldCodes` (wall on each shoulder, lateral 0.15m, 40 steps in, 20
  pressing, 40 off, 30 standing), renders each near frame with the Shade's mesh
  shown and hidden, and counts the difference, so it catches the BackSide outline
  hull as well as the toon body. **One real reading came off a first draft on the
  plant**, and it is a caution rather than an answer: 260 frames, 116 sampled, 78
  frames under a 0.3m boom, and `maxCover` **0** on every one of them - the body
  contributed not a single changed pixel. But `cam2centre` sat at **0.475** on all
  78, and the `d` sequence ran 0, 0.001, 0.002, 0.004, 0.007 from frame 0: those
  are the frames just after each `shade.reset`, where the boom **eases out from
  the pivot**, not frames a wall pushed in. So a low boom distance alone is not
  the pose. **Two corrections are already in the staged probe**: 90 unsampled
  frames after each reset so the boom finishes easing, and a pose criterion that
  is the capsule itself - horizontal distance to the body axis under
  `CONFIG.shade.radius` with the camera's height between feet and head - rather
  than any distance to the centre. The reason that matters, and it corrects this
  entry's own premise: the boom pivot sits about 0.475m **above** the capsule
  centre, so a camera on the axis at the pivot is inside the body while still
  reading 0.475 to the centre, and J1's 0.24m is a 3D distance from some other
  pose. The probe now reports both. *resume from:* run the two probe commands
  (the instrument is exclusive - nothing else may be on the machine), then take
  the decision rule in this entry. **A third branch is now live**: if
  `insideBody` is 0 and the minimum horizontal distance never drops under 0.34m,
  walking never puts the camera in the capsule at all, and the finding is that
  this job's premise needs re-measuring rather than a fade built on it.
  **MEASURED, both maps, 2026-11-22 (the 02:00 run), and the rule resolves to
  the finding branch: no fade is to be built.** The corrected probe ran on the
  current tree (H125 and J6 in) and the two maps agree to the decimal:
  `insideBody` **82** frames of 130 a side, `minD` **0**, `horiz` **0** - the
  camera sits exactly on the Shade's own axis, inside the capsule, with its
  height between her feet and her head - and `maxCover` **0** on the plant and
  **0.0002** on the yard, about 184 pixels of a 1280x720 buffer, with
  `maxSwingAdjacentJammed` **0** on both. So the answer to "what does a player
  see there" is **nothing**: backfaces cull and the body does not render from
  inside, steadily, with no flicker between adjacent frames. Two corrections to
  this entry's own numbers while we are here: the staging reaches the jam from
  the first sampled frame (she is placed 0.15m off a tall face, so the boom is
  in the wall before she moves - it is not the post-reset ease-out), and
  `c2cRange` is **0.475 to 0.61**, so J1's 0.24m is never reproduced by this
  walk and presumably belongs to a lower pivot such as a crouch. *resume from:*
  build only the check - a new module that walks the Shade to the jam on both
  maps and pins the body's pixel share under a cap just above 0.0002, with the
  frames in `j11out` as the record's picture. **Expect it to owe four census
  rows the day it lands** (H52, and J6 paid it again this run). No
  `CONFIG.shade.camera.bodyFade`, no `bodyfade.js`, no seam in
  `agentvisual.js`: there is nothing to fade.
- [x] **J12 (S)** The clip check drives three faces a map — done 2026-11-22, under Done. `findTallFaces` in `src/tests/scuff.js` (through H125's cache), `pickFaces` and the three-face loop in `src/tests/cameraclip.js`, the `SHARED_FROM_A_CHECK` row in `registry.js`.
- [x] **J13 (S)** Defusing raises no event, so no feed can carry it — done 2026-11-20, under Done. `objective:defuse-start` emitted as `defuseProgress` leaves 0, with `round.site` and `round.chargeAt`, in `src/systems/objective.js`; the rule is that **an attempt is a run of progress that starts from nothing**, so a resume inside `defuseRetainTime` is the same attempt and raises nothing. New module `src/tests/defusestart.js`, `a-defuse-raises-one-event-when-it-begins-and-not-once-a-frame`, four clauses. J4’s defusing line is unblocked. `71517cc`.
## Block I — audio, ambience only

Josh (D50): no music. The map's own sound carries it.

- [x] **I1 (M)** Ambience beds — done 2026-11-22, under Done. `src/systems/ambience.js` (the synthesis, `renderBedOffline`, the room gain, the live bed), its start in `audio.js`'s `unlock()`, `CONFIG.ambience`, `each-map-has-a-bed-that-loops-without-a-seam-and-swells-in-big-rooms`.
- [x] **I2 (S)** Footstep materials — done 2026-11-22, under Done. `src/systems/footsurface.js`, `boxUnder` in `src/groundprobe.js`, the class layers in `audiosounds.js`, the `surface` on `detection.js`'s noise events, `CONFIG.footsteps`, `a-step-sounds-like-the-floor-under-it-and-metal-carries-further`.
- [x] **I3 (S)** Room acoustics — **LANDED 2026-12-01; CLAUSE (d)'S CAUSE FOUND AND FIXED** (2026-11-30, Josh's session; D120). The red's own text rules out the device: clause (d) prints "1.5s after the Shade stood in Bay B" only after `settle()` has seen the context's clock run the ease, so the device was fed. What stood still was **the send alone** - send 1.000 against 0.280 while feedback read 0.705 of 0.712 and tap 0.993 of 1.000. The send is the one verb node fed by the effects bus and nothing else, and Chrome stops processing a node whose every input has gone idle: its gain's automation is not computed and `.value` reads where it was. The loop behind it feeds itself and kept moving. So (d) rested on whether some earlier check's sound was still on the bus. `4d6c347` holds a -80 dB tone (`check.keepAliveGain` 1e-4) on the effects bus for the length of the clause, stopped in a `finally`. Nothing is loosened. **The probe** (`npm run probe` on the yard, 20:15, after the verify) reproduced it on demand. With a -80 dB tone on the effects bus, the send reached 0.2879 of 0.28 indoors and 0.9927 of 1 outdoors. With the bus's last source disconnected and nothing on it, the send stayed at **0.9927 against 0.28** while feedback reached 0.7123 of 0.7123. The first idle trial, 3s after a reload sound, still moved: that sound was still on the bus. The line was replayed onto `cf62871` (I9a, I9b) as `line-1130` with no conflict. The replay took `systems/audio.js` to 602 of 600, and `6906888` moves the tension pad whole to `systems/tensionpad.js` (audio.js 572). Earlier status, 2026-11-29: **BREAK READ RED AT THE TIP; NOT LANDED, P19**. `src/systems/roomverb.js` (143) is a parallel send off `buses.sfx` into the master with the dry path untouched; the tail is `tailForVolume` off I1's own `volumeAt`, feedback `10^(-3*delay/tail)`, and outdoors is feedback 0 with one slap. `src/tests/roomverb.js` (295) holds `a-room-holds-its-sound-and-outdoors-only-slaps-it-back`. Green on both maps in the line's sitting and in the closing green pass: Office West 0.429s of 0.425s, **Turbine Hall 1.659s of 1.784s**, Bay C 1.439s of 1.479s, Bay B 1.452s of 1.497s, the pins 4.61x against a floor of 3x, the outdoor slap at 0.2201s. **The break** — `tailForVolume` returning `C.shortTail` for every volume — reds **(a), (b) and (d)** on both maps: (a) "4500 m3 has a tail of 0.3500s, want longTail 1.8s" and the clamp and the open air's none; (b) "a render at 4500 m3 holds 0.352s and at 500 m3 0.362s, **0.97x**; want at least 3x"; and (d) the live graph, sized off the same dead function. **Still unproved**: clause (b)'s lower edge sits `check.dampingShortfall` 0.1 short and says so in config — the plant's Turbine Hall is 7.0% under `tailForVolume`, the yard's bays 2.7-3.0%, the shortfall grows with the tail and the damping lowpass inside the loop is the likeliest reason (**I8**). Picked onto `line-1129` as `fb4bf66` with the fixes `a94361a`, `8ec7e49` and `9b56f5d`. Built as `012760a` on **AND ITS OWN CLAUSE (d) IS FLAKY, WHICH IS WHY THE LINE DID NOT LAND.** The closing green pass had it green on the plant (3,258ms) and **red on the yard** (3,082ms): "d: 1.5s after the Shade stood in Bay B the live verb reads send 1.000 delay 0.0735 feedback 0.705 tap 0.993, want 0.280 / 0.0735 / 0.712 / 1.000 (**still 100% of the move short**)" — a `send` of 1.000 against a target of 0.280 is a ramp that has not started, on a tree byte-identical to the one (d) was green on, on both maps, six hours earlier. **The likely cause is named rather than guessed:** (d) stands the Shade in a room, waits **1.5s** and requires the live verb to have moved, and H35 measured this machine leaving its audio device **unfed for 43% of a page** (461.6s of 814.7s) while the context reads `running`, with H92 flooring one proven-unfed stretch at 60s. So (d) is a verdict resting on a duration this renderer cannot promise — **H41's class exactly**, and H41's answer was to move the verdict off the clock it could not trust. *Resume:* diagnose (d) first (a probe reading the context's own clock across the wait, against the wall clock, on both maps), then either wait on the context's clock with a bounded wall fallback as I4's `audioSeconds` already does, or make (d) a reading and not a verdict; re-run `^(a-room-holds-its-sound)` on both maps twice before the line is offered again. **Do not loosen the band to make it pass.**
  `worktree-agent-ae12bef3bf4553f07` (2026-11-23 17:00; held by P6 branch 7,
  H131). `src/systems/roomverb.js` (143) is a parallel send off `buses.sfx`
  into the master, the dry path untouched; the tail is `tailForVolume` off
  I1's own `volumeAt`, feedback `10^(-3*delay/tail)`; outdoors is feedback 0
  and one slap. `src/tests/roomverb.js` (294) measures the tail offline from
  an impulse rather than asserting the formula. **Nothing was run**, so every
  threshold is derived and not fitted. **D106** records the deliberate 4s
  bounded main-thread spin in clause (d). *Resume:* cherry-pick, prove with
  the census set and the audio checks, run the break, then tighten the floors
  to what the first green run measures.
  Room acoustics. A delay sized by the room's volume;
  outdoors dry with a slap off the ring. *done-when:* the tail length per
  room in a check.
  — **done 2026-12-01**, landed in `9c89920` (P19, the whole line at once): clause (d) **passed all four runs on both maps** (plant Turbine Hall 0.084s/0.72 to outdoors 0.22s/0; yard Bay B 0.073s/0.71), and the break read red on (a) and (b), 0.97x against a floor of 3x.
- [x] **I4 (S)** The mixer — **LANDED 2026-12-01**. `src/systems/mixer.js` (75): effects, ambience and interface under the master, persisted through H7's store, and the master ramped to silence on blur while `muteUnfocused` is on — a level set under a live ramp is not jumped past, and a slider moved while the window is away is remembered rather than sounded. `src/tests/mixer.js` (186) holds `the-mixer-sets-each-bus-through-the-graph-and-a-blur-mutes-the-master` and **reads nothing back out of SETTINGS**: every gain comes off the node, and the sliders are driven the way a player does, by setting the element's value and dispatching its `input`. Green on both maps in the line's sitting and in the closing green pass, the buses at 0.4 through the graph and the blur muting the master. **The break** (the check names none; the lead's) — `_focus`'s `setTargetAtTime` ramp removed — reds it identically on both maps: "**0.3s after a blur the master reads 0.7000**, over 1% of 0.699999988079071; the master slider moved the muted master to 0.7000", both halves of the job's own claim. The line's own first run had held two offline renders to 1e-9 where they agree to a thousandth (`3995cd8`). Picked onto `line-1129` as `1a4a3d9` with the fixes `3995cd8` and `9b56f5d`. Built as `b1b6cd9` on
  `worktree-agent-a5f307465223bf091` (2026-11-27, Josh's session, beside the
  verify). Four rows, not the entry's four names (D113): **master**,
  **effects** (the `sfx` bus), **ambience** and **interface** (the `ui` bus) -
  Section 14 has three buses and the game has no voice, so a voice row would
  move nothing. `effectsVolume`/`ambienceVolume`/`interfaceVolume` default 1
  and multiply each bus's design gain; `muteUnfocused` (default on) ramps the
  live master to 0 on `window` blur or a hidden page and back on focus, from
  the events and never by polling focus. `src/systems/mixer.js` (75),
  `src/tests/mixer.js` (182) holding
  `the-mixer-sets-each-bus-through-the-graph-and-a-blur-mutes-the-master`,
  `audio.js` 473 to 486, `menupages.js` 449 to 477, `panels.js` 216; the
  offline render keeps the design gains, so no slider moves a check. One
  existing check gained a stub (`onMixer: () => {}` beside `onVolume` in the
  row-reports-for-saving check), nothing loosened. **Nothing was run.** Risk to
  read first: the settings page goes from 14 rows to 18 against H20's 720px fit
  (598px on 11-27 with 14 rows, about 27px a row, so the four new rows make
  about 705px of 720). *Resume:* after I5 and I7 and the held four (P16), prove
  with the census set, the menu and settings checks and the audio checks, break
  `setBusVolume` to write `A.busGain[name]` alone (clause (a) reds, naming the
  bus). Found **H142**.
  The mixer. Master, effects, ambience, voice; persists (H7);
  mute on blur. *done-when:* a check reads each gain through the graph.
  — **done 2026-12-01**, landed in `9c89920` (P19, the whole line at once): the break read red on both maps, *"0.3s after a blur the master reads 0.7000"*.
- [x] **I5 (S)** Spatial polish — done 2026-11-29, under P2 and D117. `src/systems/occlusion.js` (`occlusionFor`, one `lineOfSight`, no allocation), every positioned voice decided once, the Warden's `wardenReload` at his body and a human Warden's torch click at the beam, `renderOffline`'s optional `where`, `src/tests/occlusion.js`'s `a-sound-from-the-next-room-is-muffled-and-the-warden-reloads-where-he-stands`. **Proved 2026-11-29** from `blackline-wt-land` (the census set and every audio check, 34/35 plant and 33/35 yard first run, then 5/5 on both maps; the torch clause now reads the beam when the key goes down, because the Warden's step emits the toggle before it moves him; `MAX_SHARE` 0.5 to **0.002** on the first green readings, 1.39e-4 plant and 1.31e-4 yard). **The break** `occlusionFor` returning `CLEAR` reds (a) on both maps at **0.832** and **0.471** of the clear energy - the yard's under the old 0.5, so the derived floor would have let the band clause pass a dead filter there. Landed `9c77b69` with I7's fix `8b71ddc`, replayed onto the audit's records. Found **I7**. Built as `6b2b9d1` on
  `worktree-agent-a78368872e1047b17` (2026-11-27, Josh's session). A positioned
  one-shot whose line from the ear to it is blocked by the world is heard
  through a 700Hz lowpass at half gain (`CONFIG.audio.occlusion`, first
  guesses), decided once per voice by `occlusionFor` in
  `src/systems/occlusion.js` (51), one `lineOfSight` and no allocation; an
  unblocked voice builds exactly today's chain. The Warden's reload is a new
  `wardenReload` on the sfx bus at his body (the human's own stays the UI
  click), and a human Warden's torch flip clicks at the beam on the night map.
  The alarm was already positional. `renderOffline` gained an optional `where
  {at, ear}`; no existing caller passes it, so no existing reading moves.
  `audio.js` 473 to **539**. `src/tests/occlusion.js` (307) holds
  `a-sound-from-the-next-room-is-muffled-and-the-warden-reloads-where-he-stands`.
  **Nothing was run**, so its pair derivation (room centres, with a wall
  fallback that has never run) and both floors are unmeasured. *Resume:* it
  lands **first**, with I7 on top of it (P16), proved with the census set and
  every audio check, the break `occlusionFor` to `return CLEAR;` ((a) and (b)
  red), the floors tightened to the first green reading. Found **I7**.
  Spatial polish. The beep occluded by walls, the Warden's
  reload and torch click positional, the alarm's trip. *done-when:* a check
  measures occlusion from the next room.
- [ ] **I6 (S)** **blocked: D112** (Josh: round stings beside D50's no music) — Menu and round sounds. Clicks, round start and end stings,
  the last ten seconds' beep quickening. *done-when:* samples proved.
- [x] **I7 (S)** The ear is the player's own — done 2026-11-29, under P2 and D117. `src/systems/ear.js` (110) places the live listener each frame from `audio.step`, the camera riding in on `main.js`'s existing call; `_listenerPosition()` is the ear, so the human's own knife, taser and reload sound at their own head and a human Warden's occlusion starts from the Warden; one `CONFIG.audio.earRise` is both the listener's ear and I5's occlusion ear. `src/tests/ear.js` (178) holds `the-ear-is-the-players-own-and-turns-with-the-camera`. **Proved 2026-11-29**: the listener **0.0000m** from the human's ear on both bodies and both maps, and **0.00000** from the camera's forward after a 300px turn; `ear.js` renders frames and joined `breathdrawn.js`'s DRAWN list (none, `nobody`). **The break** `placeEar` returning first reds all four clauses on both maps: the listener at the origin, facing -z. Landed `02dc2c8` with the fix `8b71ddc`. Built as `2b5569c` on top of I5's commit.
  `src/systems/ear.js` (110) places the live listener each frame from
  `audio.step` - the camera rides in on `main.js`'s existing call, no line
  added - and one `CONFIG.audio.earRise` is both the listener's ear and I5's
  occlusion ear; `_listenerPosition()` is now the ear, so the human's own
  knife, taser and reload sound at their own head, and a human Warden's
  occlusion starts from the Warden. `src/tests/ear.js` (178) holds
  `the-ear-is-the-players-own-and-turns-with-the-camera`; `audio.js` 540.
  **Nothing was run.** Left after it: the ambience room gain still reads the
  Shade when the human is the Warden - one line. Break: `placeEar` returning
  first ((a) to (d) red). It lands **first** with I5 under it (P16). *Resume:*
  after I5, whose commit it sits on. The ear is the player's own. Found by I5's
  builder and confirmed 2026-11-27: **nothing in `src/` ever positions the Web
  Audio listener**, so it sits at the world origin facing -z all game and every
  positioned voice is panned and attenuated as if the player stood at the map's
  origin facing north - the player's own knife swing and taser too, which are
  placed at the body. And `createAudio` is handed the Shade as its listener
  even when the human is the Warden. *The fix* (D113): each frame the listener
  sits at the human's body plus one `CONFIG.audio.earRise`, the same point I5's
  occlusion uses, and faces the drawn camera's world forward with world up.
  *done-when:* a check reads the live listener at the human's ear, following a
  move, turning with the camera, and on the Warden when the human is.

- [x] **I8 (S)** The room tail runs short of what sizes it, and the allowance says so rather than explaining it (2026-11-29,
  left by I3). `tests/roomverb.js`'s clause (b) lets its lower edge sit `CONFIG.acoustics.check.dampingShortfall` **0.1** below
  `tailForVolume`, because the measured tail comes in under the figure the feedback was sized from: the plant's **Turbine Hall
  (4392 m3) holds 1.659s against 1.784s, 7.0% short**, and the yard's Bay C and Bay B 2.7% and 3.0%. The shortfall **grows with
  the tail**, and the damping lowpass inside the feedback loop is the likeliest reason - every pass round the loop loses high
  frequencies, so the energy reaching the -60dB floor falls faster than `10^(-3*delay/tail)` alone predicts - but that is
  **unproved**, and an allowance nobody has explained is a hole the size of its own constant. *done-when:* the shortfall is
  measured against the damping (a probe sweeping `CONFIG.acoustics` damping with the volume pinned, the tail read at each
  setting), `tailForVolume` or the feedback accounts for it, and the allowance is either gone or carries the measurement that
  sets its size. Lands after I3, whose `roomverb.js` it is.
  — **done 2026-12-01** (`64486b7`, with `1c97bb4` correcting the reason its own measurements disproved): **the recorded cause was false.** `damping` hangs off the output tap, not inside the feedback loop, so the decay never passes through it; the loss is the DelayNode's fractional-sample read (the Hall's line is 3721.68 samples — forced whole it holds **1.833s** with its tap train decaying at exactly `g`, against **1.6586s** fractional). `shortfallFor(volume)`, off a measured `lossPerPass` **0.022**, replaces the flat `check.dampingShortfall`; `check.shortfallCeiling` holds the derived figure under the guess it replaced. The Hall's lower edge narrows **1.491s → 1.556s**. **37 of 37 on both maps**, flaky empty, 0 console errors: Turbine Hall 1.659s of 1.784s (derived 0.114s, flat was 0.178s), Office West 0.429s of 0.425s (0.017s / 0.042s), Bay C 1.439s of 1.479s (0.091s / 0.148s), Bay B 1.452s of 1.497s (0.092s / 0.150s), pins 4.61x against a floor of 3x. **The break** - `lossPerPass` set to 0 (the brief's suggested 1 gives `log(0)` and a NaN) - read red on both maps on clause (b) alone: *"Turbine Hall (4392 m3) holds a sound 1.659s, tailForVolume says 1.784s (allowed 1.670s to 1.814s, shortfall derived 0.000s)"* and, per room, *"derives a shortfall of 0.000s, want more than nothing and under the flat 0.178s it replaced"*. **Two findings queued:** the loop's period is the delay plus one 128-sample render quantum, so every room runs long by up to 3.4% at the Hall and 9.7% at 500 m3 and `valuesFor` sizes the feedback from a period the loop does not have — **I10**, game-facing; and the upper edge still does not cover a whole-sample line (0.049s over at hall size, latent) — **I11**. One trap for the next builder: sweeping `CONFIG.acoustics.damping` from a probe reads flat and is an artifact, since the change never reaches the module's own config object — the filter has to be swept on the live node.

- [x] **I10 (S)** The room feedback is sized to the loop's period - done 2026-12-02, under Done (`9cdb01e`). `CONFIG.acoustics.renderQuantum` 128, a private `periodFor`, and the sample rate read off the context with a throw rather than a guessed 44100. `lossPerPass` re-fitted from the measured tap counts and **unmoved at 0.022** (x in [0.0182, 0.0256]). Clause (b)'s upper edge is `measured <= want`, no slack. The two errors had been cancelling: 500 m3 0.362 -> 0.329s of 0.350, the Hall unmoved at 1.659s because its tail is a whole 19 taps. Follow-up H158.

- [x] **I11 (S)** Clause (b)'s upper edge does not cover the one case that would
  break it. Found and disclosed by I8's builder, 2026-12-01, not fixed. A tail may
  sit `slackSeconds` **0.03** above `tailForVolume`. A room whose `delayTime` lands
  on a whole number of samples takes no interpolation loss at all, and at hall size
  that reads **1.833s against a 1.784s target - 0.049s over**, past the slack and
  red. No declared room on either map does it today (the Hall's delay is
  3721.68 samples, the yard's bays fractional too), and 500 m3 is whole-sample
  (1323.00) but short enough that its overshoot is 0.012s. So this is a latent red
  that arrives the day somebody tunes `shortDelay`, `longDelay`, `smallVolume`,
  `largeVolume` or a room's dimensions - a config edit with no obvious connection
  to it, which is the worst kind.
  *done-when:* either the upper edge accounts for the whole-sample case (the honest
  version is an edge derived the way `shortfallFor` is, so that a line with no loss
  is expected to run long rather than tolerated), or a check holds that no declared
  room's `delayTime` is within some margin of a whole number of samples and says in
  its failure line which config value to move. Prefer the first: the second makes a
  room's dimensions answerable to the renderer's sample grid, which is backwards.
  Lands after **I10**, which moves `g` and so moves both edges.
  — **done 2026-12-02** (the 17:00 run), landed in `17cf610` with `3a3a5a6` reverting a relaxation of the clause's `short > 0` that its own reasoning did not reach. The upper edge is `ceilingFor`, derived as `shortfallFor` is: `floor(3 ln10 / (feedback + loss nepers)) * period`, the interpolation loss shaped as `f(1-f)` of the delay's fractional sample, so a whole-sample line is **expected** to ring every tap rather than tolerated. Measured: 347 of 347 whole-sample delays ring exactly `floor(tail/period)` taps; over 1,388 fractional renders the shaped ceiling was never exceeded (a flat 0.022 loss is exceeded by 380 of them). Green on both maps at exit 0; the break (the shaped term flattened) read red on clause (b) alone, naming the whole-sample hall 0.087s over. **The queue's premise above was stale**: I10 had already taken the 1.833s to 1.746s, 0.038s *under* target. The live fault was that a whole-sample line sits at **exactly** `tailForVolume` when `want/period` is an integer (N=3458, 0.000s over), so any slack-based edge is too wide or flaky. The brief's suggested break - putting `slackSeconds` back - turns nothing red; there is no slack up there any more.

- [x] **I9a (S)** The kill line says which silence it saw, and an offline render gives up (2026-11-30, the 02:00 run).
  **Why I9 was split (D79):** I9 asked for the wedge reproduced, its cause named from a measurement, the fix made and a
  full green verify. The wedge **reproduced exactly** - plant run 1, 283/285, phase running, 0 of 24 reads, 241s, the same
  place as 11-29 - and three candidate causes were measured and struck out, but the cause is still unnamed, and **the reason
  it is unnamed is that the instrument could not say what it saw**: `readBeat` resolved `null` for a held main thread, a
  refused evaluate and a page with nothing published alike, and `.catch(() => null)` swallowed the difference, so "**0 of
  24**" was read all of 11-29 as "the main thread was held" when it cannot say that. So I9a is the instrument and I9b is
  the cause. **Built:** `scripts/watchdog.mjs` (243 to **317**) tags each read, counts the three kinds apart, registers
  Playwright's own `page.on('crash')` for the one case no read can distinguish, removes it when the race ends, and puts the
  verdict in a pure exported `sayReads` the page drives - **`the page crashed`** > **`the page was gone, not held`** (the
  refusal quoted) > **`the main thread was held`** > **`the page kept answering`** > **`the page had no progress to
  report`**, the opening clause word for word as before so no reading on record changes. Its top-level
  `import ... from 'node:child_process'` had to go for the page to import it: `otherRunners()` now reaches the builtin
  through `process.getBuiltinModule`, as `scripts/details.mjs` does, outside its own `try` so a node without it throws
  loudly rather than turning P2's exit 3 into a silent pass (exercised: it found this run's own suite, pid 9872).
  `src/systems/audio.js` (540 to **579**) bounds the formerly unbounded `await offline.startRendering()` on
  `CONFIG.audio.renderBoundMs` **20000** - raced against a `MessageChannel` loop, no timer in `src/` (F13), and
  `src/systems/` may not import `src/ui/`'s `yieldTask` - and **the loop is cancelled the moment the render settles**: as
  first built it ran to the full bound, so every healthy render would have left a task-queue spinner eating a task slot,
  starving `yieldTask` and the heartbeat's own `page.evaluate`. A bound built to explain a silent page would have
  manufactured one. *done-when:* done. **Proved by subset, not by a verify** (none can complete until I9b): 37 of 37 on
  each map, exit 0, flaky empty, 0 console errors, 37 prefixes matching 37 checks counted off the details file (H144).
  **Both breaks read red on the clause each was aimed at, batched in one run** (P19), two reds a map and nothing further:
  `sayReads`'s held verdict turned off reds `a-killed-run-keeps-the-verdicts-it-already-earned` with "a page that answered
  none of 24 reads, every one timed out, does not read as a held main thread", the head clause surviving alone; the
  unbounded await put back reds `one-module-owns-the-audio-device-and-an-offline-render-gives-it-back` with "a render asked
  to give up at once answered a buffer, not null - the bound is not in the wait". Both files were restored from copies and
  checked back to the same md5 the green run read. Found and filed, not fixed: **H147**, both those detail lines now exceed
  `debug.detailBudget` 400 and are cut silently. Done: `7a0bdd5`, `15deb91`, `a251e33`, `0857221`.

- [x] **I9b (M)** The held check was never the cause: the check before it never paid for its frames (2026-11-30, the 17:00 run).
  **What it was.** The verify died exit 2 at 283/285 on the plant three times in
  `a-sound-from-the-next-room-is-muffled-and-the-warden-reloads-where-he-stands` with `the main thread was held`. That
  check draws **zero** frames and its whole body costs **833ms** on a drained page (every call in it wrapped and timed:
  `audio.unlock()` 398ms, two `renderOffline` 417ms, three `initMatch` 2ms, nine `audio.reset()` 0ms, one `stepFrames`
  0ms, nine `emit` 4ms). The queue's question - *which line in that body draws 170 to 300 frames* - had no answer because
  **none of them does**. The frames were the **previous** check's:
  `the-sprint-kick-widens-the-lens-by-four-degrees-and-gives-it-back` records **563 full-size frames** in 18.0s of command
  recording, reads no pixel and times no draw, and declared no `cheapPicture`, no `glSync` and no `drainAfter`. One
  `runAutoTests` call holding the seven real predecessors and the occlusion check eighth - **no drain between them, which
  is the only thing earlier probes had added** - read `pipelineWaitMs` **380,341ms** still queued when the eighth returned,
  and the eighth took **40,954ms and FAILED** on `an offline render gave no buffer`: two of I9a's 20s `renderBoundMs`
  bounds, because `offline.startRendering()` cannot settle behind six minutes of rasterization. Starved where a task can
  still run it reds at 41s; where none can it holds, and `--stall` kills the run. **Same starvation, two faces.**
  **Why 11-29 was green with J9 in it:** `registerOcclusion` sits immediately after `registerSprintFov`, so I5 put a check
  that does not beat between the sprint kick and whatever used to drain after it. The backlog did not arrive on 11-29; a
  check that pays it in silence did.
  **The fix** is P18's own rule where P18 says it applies, plus H102's: `h.cheapPicture` (49.4x, J2d) and
  `drainAfter: true`. Nothing loosened - 320x180 keeps the aspect ratio and the only projection element this check reads is
  `elements[5]`, which is `1/tan(fov/2)` and has no aspect in it. New clause **(i)** reads the drawing buffer back after the
  first `stand()` has drawn its thirty frames; `pipelinewait.js` **clause 7** holds the `drainAfter`, in clause 6's shape.
  *done-when:* done. **Proof:** 27 of 27 prefixes and 27 checks on each map, exit 0, 0 failed, flaky empty, 0 console
  errors - the occlusion check **31ms plant / 24ms yard green** where it was killed at 240s, and the run's pipeline tail
  **3,193ms / 1,555ms** where the unfixed probe left 380,341ms. **The breaks:** the cheap picture taken off reds clause (i) - `the lens is being read off a 1280x720 buffer, not the 320x180 cheap picture` - and then **kills the run**, `GATEFAIL=2`, 601s stood still inside `drainPipeline` itself with 0 of 60 reads and `the main thread was held`, which is the disease on demand and also the proof that `drainAfter` alone would not have fixed it. The `drainAfter` line deleted reds `pipelinewait.js` clause 7 on both maps, `GATEFAIL=1`.
  **Found:** I9a's wall bound is a `MessageChannel` loop and so cannot fire on a held thread, which is why it read as an
  alibi - **H149**; and a check's `ms` in a run with an unpaid queue is the backlog in front of it and not its cost, which
  is why the details file's big numbers point at the wrong checks - **H150**. **The closing verify is green** (`8fcf75a`, 2026-11-30): plant 284/1/10 twice, yard 266/1/28 twice, flaky empty, 0 console errors, exit 0, the one red the benched frame-budget check. The held check runs **410 / 393 / 427 / 709ms** across the four runs where it was killed at 240s three times, and the pipeline tail fell from **54.1-54.9%** of a run to **35.0 / 34.8 / 40.1 / 39.6%**. Done: `72d078b`, verified at `8fcf75a`.

## Block L — gamepad, no aim assist

- [x] **L1 (M)** Gamepad support, no aim assist — **LANDED 2026-12-01**. `src/gamepad.js` (165) polls a `Pad` once a frame from `main.js`'s `renderFrame`, with pad bindings kept apart from the keyboard's so a key and a button are the same action and either is enough, a vanished pad releasing both with edges and being read again on return. `src/tests/padinput.js` (314) holds `a-synthetic-pad-climbs-and-plants-through-the-real-input-path` — a synthetic pad through the real input path, seven clauses, the last drawing one frame and reading no pixel so it takes P18's cheap picture. Green on both maps in the line's sitting and in the closing green pass: the half push reads **0.411765** as the deadzone-and-curve formula wants, a climb of 1.00m with the stick and A, a plant after 241 steps of X. **The break** — `shape()`'s `const k = ...` to `const k = 1;`, the deadzone rescale returning the raw stick value — reds **(c)** on both maps on all three of its readings: "a half push read forward 0.5, the formula says 0.4117647058823529", the same for strafe, 0.10 reading 0.10 and 0.5 reading 0.5. The check's own named break. **The feel numbers are first guesses on Josh's ground** (D84): deadzone 0.15, turn 3.2 rad/s, curve 2 — a standing question in HANDOFF, the button map in PLAYTEST.md. Picked onto `line-1129` as `9dfd85e` with the fix `75f92e8`. Built as `56d5518` on
  buttons to actions, a synthetic pad for the suite. *done-when:* a check
  drives a climb and a plant from a synthetic pad.
  — **done 2026-12-01**, landed in `9c89920` (P19, the whole line at once): the break read red on clause (c)'s three readings on both maps, a stick at 0.10 inside a 0.15 deadzone reading 0.1.
- [x] **L2 (S)** Glyphs. Prompts, the briefing and the controls card show
  pad glyphs after the last input was a pad. *done-when:* a check flips it.
  — **done 2026-12-04**, `5d4155a`. `Input.lastDevice` ('keys' / 'pad') set by a real keydown or mousedown and by a pad poll that found a button or a stick off its rest; a resting pad does not flip it and a vanished pad does not take it back. `PAD_GLYPHS` / `padGlyph` in `ui/briefing.js` in `\u` escapes (**D131**, Provisional); `keys`, `objectiveLine`, `lensLine`, `controlRows` and `Briefing.show` take an optional `pad` last, so every existing call site and check is untouched. The briefing card, the tutorial prompt and *How to play* follow it; the controls page keeps L4's plain words, as its own line 35 said it would. **The move row reads `L stick`**, not a fallback to `W A S D` - the left stick owns move, and an axis has no code to glyph - and an action with genuinely no pad button still shows its key, never `unbound`. `tests/padglyphs.js` (a)-(g). **The three existing pad checks now restore `lastDevice` in their own teardown** rather than this check relying on being registered last; no clause in them was touched. Proved on a 38-prefix subset (the job's check, every touched module's checks, the census set): exit 0 both maps, plant 38/38, yard 37/37. The break - `this.lastDevice = 'pad';` out of `pollPad`, byte-preserving, restored md5-identical - read exit 1 on both maps with **(b), (c) and (d) red and (a), (e), (f), (g) green**.
- [x] **L5 (S)** **The HUD's plant prompt says `E` whatever the player bound** (found 2026-12-04 designing L2). `src/ui/hud.js:374` sets `promptText.textContent` to the literal `'hold E to plant'`, and line 135's skeleton carries the same string - the one prompt the player reads mid-round, in the middle of the screen, is the only label in the game that does **not** read the live bindings. A rebind to `KeyQ` leaves it saying `E`; a pad in hand leaves it saying `E` after L2 has turned every other prompt into a glyph; and the Warden's defuse reads the same string where C2's card says "defuse - hold at the charge". It is also what `the-plant-is-refused-and-the-hud-says-so` reads back (`src/tests/plantrule.js:364`), so the check already has the seam. **L2 deliberately left it alone**: the HUD is handed a `state` and has no Input, and the obvious plumbing runs through `src/main.js`, which is at **597 of its 600-line cap with 3 lines left** (H161) - so this job's first question is where the label is composed, and the answer is probably the state the HUD is already handed, not a new import. Take `padGlyph` and the optional-pad shape from L2's `src/ui/briefing.js`. *done-when:* a check rebinds `interact` to a second key, reads the HUD prompt back and finds the new key and not `E`; with the pad last it reads the pad glyph; the Warden's prompt says defuse and not plant; `the-plant-is-refused-and-the-hud-says-so` is green unchanged; and no line is added to `src/main.js`.
  — **done 2026-12-04** (Josh's session), `7cfc1d5`, **Verified** (full suite, 22:34-00:16): plant 301/302 and yard 283/284 on both runs, the one red each run the bench-only frame budget; a first attempt stalled under load in the footstep check (H149) and the rerun was clean. The label is composed where the HUD's state is: `gatherHudState` (`src/hudstate.js`) is handed `input` on the line `main.js` already had - **597 lines before and after, none added** - and sets `interactLabel` through L2's own `keys()` (exported from `ui/briefing.js` as `actionLabel`) with the pad's bindings when `input.lastDevice` is the pad, the same rule `panels.js` uses. `hud.js` writes `hold <label> to plant`; the skeleton's text is the neutral `hold to plant`. Check `the-plant-prompt-names-the-key-the-player-bound` (`src/tests/plantprompt.js`, a DRAWN row in `breathdrawn.js`, the cheap picture): (a) the default reads `hold E to plant`; (b) `interact` rebound to `KeyQ` through the real controls page reads `hold Q to plant`; (c) the pad last reads `hold Ⓧ to plant`; (d) the Warden at a planted charge reads `defusing` and never a plant prompt. **The done-when's "the Warden's prompt says defuse" did not fit, and the builder was right not to force it**: she defuses by standing within reach of the charge (`objective.js`, `withinDefuseReach` and not seen) with no key at all, so a `hold X to defuse` prompt would be a lie - (d) holds what is true. Proof: a 42-prefix subset (the census set, every plant-rule, binding, briefing, glyph and pad check) **plant 42/42, yard 41/41** with the one not for the yard; the break - `'hold E to plant'` back in `hud.js` - reds **(b) and (c) on both maps and nothing else**, *"interact on KeyQ: the prompt reads "hold E to plant", want "hold Q to plant""*, and `hud.js` restored md5-identical.
- [x] **L6 (S)** **The Warden's briefing tells her to hold a key to defuse, and the defuse takes no key** (found 2026-12-04 by L5's builder). `src/ui/briefing.js:150` draws the row `[interact] defuse - hold at the charge` and `objectiveLine` (line ~113) says to hold it for `defuseHoldTime` seconds, but `objective.js` defuses on reach alone: within `withinDefuseReach` of the charge and not seen by the AI, progress runs, no input read. The copy is the bug, not the rule (Section 10.1's defuse is a stand, D5/D27 measure the reach), so the fix is words: *stand at the charge for N seconds to defuse it*, and the controls row loses its key. *done-when:* the card's Warden lines name no key for the defuse, a check reads them back, and the briefing checks are green unchanged otherwise.
  **Done 2026-12-05** (the 17:00 run) - `3c3f722`, with the lead's follow-up
  `d651089`. The sentence is *"Find the Shade before it plants. Once it has,
  stand at the charge for 8 seconds to defuse it before the 45-second clock
  runs out."*, both numbers still interpolated from `R`; the controls row is
  `['no key', 'defuse - stand at the charge']` (**D134**: the row keeps its
  place and loses its key, a menu being the lead's ground under D84). The Shade
  reads `intent.interact` for the plant and was not touched.
  `the-wardens-briefing-names-no-key-for-the-defuse` builds the labels from the
  **live** key and pad bindings, matches them as **whole tokens** so an `E`
  does not match the e in "defuse", asks (ii) the row and the hold still exist
  before (i) no key is named, and carries the Shade's plant row as a control
  that the matcher can see a key when there is one. Green on both maps: *"bound
  E/Ⓧ/PadX, none named; ... | no key = defuse - stand at the charge"*. The
  break - the key put back in the sentence - reds **(i) alone on both maps**,
  *"keys: the defuse sentence names E; pad: the defuse sentence names Ⓧ"*, with
  both shipped briefing checks green beside it.
  **Found H169**: three of `expectedLines`' key expectations (`E`, `R`, `F`)
  are single letters tested with `includes`, so they are true of any card this
  game can draw. `d651089` role-gated the interact one out of the Warden's
  card, which is what lets H169 land without reding it.
- [x] **L3 (S)** Menus on the pad - **LANDED 2026-12-01** (2026-11-30, Josh's session; on `wt-l3` over `line-1130`, in the stack `wt-l4` `179d11b`). `Menu.nav(name)` is the one verb table: the keyboard's `_key` maps a code to it, unchanged, and the pad's new `src/padmenu.js` (`PadMenu`, polled through an `Input.onPadPoll` hook that boot.js sets, so `main.js` at 595 is untouched) maps the d-pad, A and B. The left stick is a d-pad with hysteresis (`CONFIG.pad.menuStick` press 0.6, release 0.3), not repeat. Every code the menu used is taken out of `pad.pressed`, so A does not also jump. B presses the page's own Back (`[data-action=back]` or the confirm's `no`); main, pause and crash have none. Check `the-pad-walks-the-menu-and-changes-a-settings-row` (a)-(g). Breaks: release hysteresis dropped reds (b); the `pad.pressed.delete` loop removed reds (c). **Not run in the suite yet**: the 17:00 run's two verifies held the machine all session (the second went green at 20:14). The stack's first run is the next run's: P19's green pass at `wt-l4` `179d11b` - the census set, every audio check, the pad, menu and settings checks, and the three new ones, twice on both maps for I3's (d) - then its batched breaks.
  *done-when:* a check walks the menu.
  — **done 2026-12-01**, landed in `9c89920` (P19, the whole line at once): the break read red on clause (b) on both maps, *"a stick eased to 0.5 and pushed again moved the focus 1 more rows: no hysteresis"*.
- [x] **L4 (S)** Pad rebinding and stick sensitivity - **LANDED 2026-12-01** (2026-11-30, Josh's session; `wt-l4`, over L3). Each controls row gains a pad cell (`#bl-pad-<action>`). Activating it starts a capture with `menu.bindingDevice = 'pad'`; `PadMenu` hands the first struck code to `menu.bindPad`. **Start is the pad's way out**, as Escape is the keyboard's, and neither device binds into the other's column. The pad map persists in the same `blackline.bindings.v1` record as `pad: {action: [codes]}`, and a record without it loads the shipped buttons. `SETTINGS.padLookScale` (0.25-3, a look-group slider) multiplies the right stick's turn. **Shipped shares are not clashes** (`5fd9b1d`'s lead fix, now `6d4d576`): X (interact, reload), RT (fire, melee) and Y (night vision, torch) share on purpose, and only a share the player made is coloured. A capture's device goes back to the keyboard when it ends (`179d11b`), so a later capture that sets `binding` without a cell is not a deaf pad capture. Check `a-rebound-pad-button-is-the-button-and-survives-a-reload` (a)-(f). Breaks: the `onRebindPad` call removed from `bindPad` reds (b); `* scale` dropped in `gamepad.js` reds (f). **Not run in the suite yet**: the 17:00 run's two verifies held the machine all session (the second went green at 20:14). The stack's first run is the next run's: P19's green pass at `wt-l4` `179d11b` - the census set, every audio check, the pad, menu and settings checks, and the three new ones, twice on both maps for I3's (d) - then its batched breaks.
  *done-when:* a check rebinds a button.
  — **done 2026-12-01**, landed in `9c89920` (P19, the whole line at once): the break read red on clause (b) on both maps, crouch still on PadB after striking PadRS.

## Block N — voice lines, synthesised

- [x] **N1 (M)** A radio voice - **LANDED 2026-12-01** (2026-11-30, Josh's session; built on `wt-n1` as `50ab038`, picked to the top of the stack). `src/systems/radiovoice.js` (201): `synthesiseLine(id, rate, take, seed)` is a pure function of the seed, the ambience bed's pattern. A line is a squelch in, a gap, voiced syllables (a falling glottal train through formant resonators off a vowel table, some with a noise head) and a squelch out. It is clipped first and then band-limited to 300-3000 Hz. The recipe fixes the line and the take moves things inside it. Five lines: `contact`, `lost`, `heard`, `site` (a three-syllable placeholder for N2 to name) and `onDuty`. Nothing plays it yet. Check `every-radio-line-is-its-own-voice-and-no-take-repeats` (a)-(f), measured under node by the builder: syllables 2/3/4/3/5 as the recipes say, the closest pair (lost, site) at a distance of 2.04 against a floor of 1.0, and the worst take cosine 0.980. Breaks: the take dropped from the seed reds (e) at cosine 1.0000; every line given `contact`'s recipe reds (f). **The voice is Josh's (D84)**: the five lines, three takes each, were sent to him as a WAV on 2026-11-30. **Not run in the suite yet**: the 17:00 run's two verifies held the machine all session (the second went green at 20:14). The stack's first run is the next run's: P19's green pass at `wt-l4` `179d11b` - the census set, every audio check, the pad, menu and settings checks, and the three new ones, twice on both maps for I3's (d) - then its batched breaks.
  per line, seeded within the recipe so it never repeats exactly; rendered
  offline for the checks. *done-when:* samples proved distinct per line.
  — **done 2026-12-01**, landed in `9c89920` (P19, the whole line at once): the break read red on clause (e) on both maps, every line's takes at cosine 1.0000 against a ceiling of 0.995.
- [x] **N2 (S)** **prerequisite: H154 - MET 2026-12-02 (`973c042`), audio.js is 528** (measured 2026-12-01, after H142: `src/systems/audio.js` is at **588 of 600** and this job needs about **19** lines in it) - Barks wired. Contact, lost him, heard something, the site
  called by name on the beep, back on duty; subtitles on the Warden's HUD;
  positional for the Shade. *done-when:* each event produces its bark once.
  **Why it needs H154, measured and not guessed (2026-12-01):** `synthesiseLine`
  is a pure function returning mono samples - it opens no context - so a bark has
  to become an `AudioBuffer` and go out through a panner on the sfx bus with the
  voice cap honoured. Every part of that is private to `audio.js`
  (`_destination`, `_track`, `_noiseSource`), and a new `systems/barks.js` can
  only reach recipe sounds through `play()`. So N2 needs one public seam -
  `playSamples(samples, position, bus)`, about thirteen lines of code plus its
  header - and `audio.js` has **twelve**. The device census pins the audio
  device to that one file, so the seam cannot move elsewhere, and
  `no-source-file-outside-config-is-over-600-lines` is a wall and not a warning.
  Take **H154** first; it takes the voice plumbing out and the seam goes with it.
  — **done 2026-12-02** (the 17:00 run), landed in `02b8096`. `systems/barks.js` (128) holds the mapping, `playSamples` in `audio.js` is four lines over `playBuffer` in `audiovoices.js` (so the file is **538** against H154's 540, which the brief had mistaken for the 600 cap), the subtitle is `hud.say()` fed by `wiring.js`, and the system is built in `boot.js` so `main.js` pays two lines. `every-bark-fires-once-on-the-event-that-means-it`, nine clauses, green on both maps in a 40-check subset at **exit 0**; the break (the `SEARCH` row deleted) read red on clauses (a) and (b) on both maps. Two reds found and fixed first: the 540 ceiling, and the pose census enrolling the check for a local helper named `frame` (**H160**). Calls recorded as **D125**/**D126**; rate limiting left to N4. Found: **H160**, **H161** (`main.js` 597 of 600), **H162**.
- [x] **N3 (S)** The Shade hears it. A bark is a positional cue at the
  Warden's position; a subtitles setting. *done-when:* a check reads the
  panner.
  — **done 2026-12-03** (the 02:00 run), landed in `d80f5ca`. The panner was
  already built by `spatialDestination`; what N3 owed was the proof. The check
  wraps `audio._destination` on the live instance and keeps what the real one
  returned, so it reads the panner that bark actually went to and **no line was
  added to `audio.js`** (538 of the 540 its own clause holds). Five clauses,
  green on both maps in a 41-prefix subset at exit 0: the panner at
  **(-22.00, 0.98, -12.00)** on the plant **41.11m** from the listener,
  **(0.00, 0.98, -15.00)** on the yard **54.67m** from it, and **4.00m** of
  travel after she walks 4m. `SETTINGS.subtitles` (on by default) gates
  `hud.say` in `wiring.js` and nothing else, so with the words off the bark is
  still logged, still placed and still raised. The break (`position` -> `null`
  in `_play`) read red on **a, d and e** on both maps with N2's check green as
  the control; **clause b did not fire**, sitting behind a's panner-exists
  guard, where the brief had predicted it would. Found: **H7's census earned
  its keep again** - `changedValues()` had no non-default for `subtitles` and
  said so by name in 3.5 minutes instead of a 65-minute verify - and **H164**.
- [x] **N4 (S)** Never a chatterbox. Cooldowns and priority; a check holds
  the maximum rate. *done-when:* the rate check.
  — **done 2026-12-03** (the 17:00 run), landed in `1033a7d`. Two rules in
  `CONFIG.radio.barks.rate`, both in simulated seconds off `sim:step`: no line
  again inside its own cooldown, and inside `minGapSeconds` only a line that
  **outranks** the last. Ranks distinct (`site` 5, `contact` 4, `lost` 3,
  `heard` 2, `onDuty` 1), waits gap 2s / 4 / 6 / 6 / 5 / 8, all PROVISIONAL
  (**D129**). A suppressed bark is **dropped before the take advances** and
  recorded in `barks.drops` with its reason. New module `src/tests/barkrate.js`
  (194) holds `the-warden-never-chatters-and-the-louder-line-wins`, six
  clauses, green on both maps at exit 0: **the storm said 4 of 100 events**
  (`contact@0.1 lost@2.2 contact@6.3 lost@8.4`), the `bark` events exactly
  equal to the log, lost-then-heard said `[lost]` and heard-then-contact said
  `[heard, contact]` inside the 2s gap, two contacts 6.5s apart against a 6s
  cooldown. The break (the `'cooldown'` line deleted from `_suppress`) read
  **red on (c) and (e)** on both maps with N2's and N3's checks green as
  controls, the same storm logging **7** lines. **One game bug found by the
  check**: `match:init` reset the takes, the clock and the drops but not the
  log, so a new round opened with the last round's words in it - one line, and
  nothing in the game reads the log. N2's and N3's stagings gained
  `barks.seconds += SKIP` at seven places with **no assertion touched**
  (**D130** has the two rejected alternatives). Found: **H164** a third time
  (the break's own detail cut mid-number at 400 characters), and a question
  N4 did not ask - whether a louder line should *interrupt* the one playing
  rather than only outrank it in the log.

## Block O — a skeleton under the figures

Last, on purpose: the routine cannot judge the result, so every job here
ends with a gallery Josh looks at (`npm run shot -- --pose all`).

- [ ] **O1 (L)** The rig - **SPLIT 2026-12-04 (Josh's session) under D79 into O1a, O1b and O1c below; take them in order.** Admitted by Josh in **D50** ("skeletal animation"), and spec **20.34** lifts Section 4's line 103 for it - so the code comments that still quote "no skeleton" (`parts.js`, `pose.js`, `agentmesh.js:139`) are history to update as the jobs land, not a rule. *done-when:* the three below.
- [x] **O1a (S)** The skeleton as data, drawn by nobody. A bone hierarchy per figure, about fourteen bones (pelvis, spine, chest, neck, head, and each side's upper arm, forearm, hand, thigh, shin and foot, sized to Section 4's proportions), built beside today's six limb groups with each bone's rest position at the joint the groups already pivot on - the shoulder and hip pivots are the groups' own origins, and the elbows, knees, wrists and ankles are read off the merged parts' primitives. **Nothing is skinned and nothing changes on screen.** *done-when:* a check reads every bone's world position at rest against its group's pivot (or primitive joint), on both figures, within a millimetre, and walks the hierarchy (one root, no cycle, fourteen-ish named bones).
  **Done 2026-12-05** (the 17:00 run) - `a96271f`. `src/entities/skeleton.js`
  (135 lines): `shadeSkeleton()` and `wardenSkeleton()` each return a plain
  list of `{name, parent, position}`, parents first, **17 bones** from a shared
  `BONE_NAMES`. **Plain data, not `THREE.Bone`** - a Bone is an `Object3D` and
  the only way to be sure nothing walks it is not to make one. Every number is
  derived from `FIGURE`, `WARDEN_FIGURE`, the two standing heights and the
  Warden's leg splay, by the arithmetic the meshes use; **no number is written
  down**, and `agentmesh.js` and `wardenmesh.js` were not touched (both tables
  were already exported). `the-skeleton-sits-on-the-joints-the-figures-are-
  built-on`: (a) builds **fresh** figures and reads each joint off the built
  mesh - group origins and `limb-end` empties by `matrixWorld`, the elbows and
  knees off the limbs' own vertices, the necks off the torso capsule's pole and
  the Warden's orange box - so it does **not** read the table both sides, which
  is the A1/A3 trap; (b) walks the hierarchy; (c) is structural and says so (12
  meshes, 6 hulls, no `Bone` or `SkinnedMesh` in the scene), the pixel guards
  being `tests/figure.js`'s and untouched. Green on both maps: *"shade 17 bones
  worst 0.00mm neck; warden 17 bones worst 0.00mm neck; hierarchy and scene
  clean"* - **0.00mm on every bone of both figures**. The break (one bone moved
  5mm) reds **(a) alone**: *"(a) shade neck 5.0mm off; shade 17 bones worst
  5.00mm neck; warden 17 bones worst 0.00mm neck"*, both figure checks green
  beside it. The tree now loads **282** modules; the ceiling reading is
  unchanged at 15 within 50 of 600.
- [x] **O1b (M) - SUPERSEDED by D139 (P26, 2026-12-06):** a CC0 rig brings its own skeleton and skinning; R1 does this job's work on the new figure. Kept for the record: The Shade on the rig. The six merged parts become **one** geometry with `skinIndex`/`skinWeight`: every vertex weighted rigidly (1.0) to the bone of the part it came from - the forearm and shin vertices to the forearm and shin bones past the elbow and knee - and the outline hull skinned the same way, so the toon pass and the hull pass are **two draw calls where there were twelve**. `pose.js`'s target is applied to the bones instead of the groups, the 0.2s blend unchanged. *done-when:* every E1 and E3 check passes unchanged, the draw-call count reads 2 for the Shade, and a gallery (`npm run shot -- --pose all`) goes to Josh - his ground (D84), and not a blocker.
  **What O1a left you (2026-12-05, the 17:00 run, `src/entities/skeleton.js`).**
  The bones are **plain data, not `THREE.Bone`** - `shadeSkeleton()` and
  `wardenSkeleton()` each return a list of `{name, parent, position}`, parents
  first, 17 bones apiece from `BONE_NAMES`; the builder chose data because a
  Bone is an `Object3D` and the only way to be certain nothing walks it is not
  to make one. **Build the real bones from the list**, and note that `position`
  is the rest position in **figure space and not relative to the parent** - the
  parent field is the hierarchy link only, so O1b does the conversion.
  **Two design calls O1a made that O1b's weighting inherits.** (1) The **elbow
  and knee sit at the middle of the limb**, not at the capsule's far end as
  O1a's brief said: the far end is below the glove's top, so an elbow there
  would sit below the wrist. The forearm and shin vertices to weight are the
  ones past that midpoint. (2) The **hand and foot are the glove's, gauntlet's
  or boot's centre**, the point the limb group's `limb-end` empty already
  marks. If O1b wants either joint elsewhere, move it in `skeleton.js` and the
  O1a check will tell you what it costs, to the millimetre.
  **And O1a's clause (c) must be rewritten by this job, on purpose.** It is
  structural, not pixels: it asserts 12 meshes and 6 hulls per figure, that
  each limb group holds only its part and `limb-end`, and that **no `Bone` or
  `SkinnedMesh` exists in the scene above either figure** - which is exactly
  what O1b makes false. Rewriting it is part of this job and is not a
  loosening; say in its header what the new shape proves. The real guards on
  "nothing changed on screen" are `tests/figure.js` and the pixel checks, and
  O1a touched neither.
- [x] **O1c (M) - SUPERSEDED by D139 (P26); R2 does it.** The Warden on the rig, as O1b: one skinned geometry and its hull, the rifle on the hand bone. *done-when:* every E2 check passes unchanged, two draw calls for the Warden, the gallery to Josh.
- [x] **O2 (M) - SUPERSEDED by D139 (P26): the pack's clips are the poses (R1, R2).** Poses on bones. E3's pose library as bone rotations, the
  0.2s blend kept. *done-when:* every E3 pose check passes.
- [x] **O3 (M) - SUPERSEDED by D139 (P26): the pack's locomotion clips (R1, R2, R8).** Locomotion. The stride from ground covered on the legs,
  arms counter-swinging, a crouch walk. *done-when:* a check sees the cycle.
- [ ] **O4 (M) - RE-POINTED to R12 (P26).** Climb IK. Hands on the lip through grab, hang and pull-up;
  feet on the treads. *done-when:* a check measures hand-to-lip distance.
- [ ] **O5 (S) - RE-POINTED to R13 (P26).** Ragdoll on the rig (J3 bone-driven). *done-when:* J3's check.
- [ ] **O6 (S) - FOLDED into R1 and R2's galleries (P26).** Galleries. `npm run shot -- --pose all` per figure, linked
  from `PLAYTEST.md`. *done-when:* the images exist per commit.
- [ ] **O7 (S) - FOLDED into R1 and R3's quoted ms and one cost check at R10 (P26).** Skinning cost within budget, and a check that holds it.
  *done-when:* the frame-budget check unchanged; a skin-time number quoted.

---

## Done

- **J2d** A cheap picture for a check that reads no pixel. `harness.cheapPicture(body)`
  (`src/harness.js`, beside `renderFrame`) cuts the drawing buffer to
  `CONFIG.debug.cheapPicture` (320x180, the full buffer's aspect ratio), sets
  `SETTINGS.post` false, calls `post.setSize()` so the post's targets follow,
  and **holds the quality level** - `syncQuality()` runs before every draw and
  `applyQuality` sizes the renderer back to the window, so without the hold the
  first frame inside would restore the expensive picture silently. Synchronous,
  because the suite's checks are. Opt-in per check; J2's two halves take it and
  nothing else, every clause and every 4ms frame verbatim. **Shake half 613,151ms
  to 50,529ms on the plant** (27,488ms yard), hit-stop half 45,894ms and
  24,799ms, all under H143's 120s. **12.1x on a check, not the frame's 49.4x.**
  `the-cheap-picture-scope-cuts-the-buffer-for-one-check-and-puts-it-back-exactly`
  in `src/tests/cheappicture.js` (162), six clauses, two self-reporting; one
  census row in `tests/breathdrawn.js`. Two breaks red through the suite on both
  maps and a third by hand for the hold. D116. `8b1222b`.
- **J2b** The resume's Esc no longer outlives the toggle - closed 2026-11-29. The
  code landed 11-28 as a WIP (`68e2d9c`) with only two of its four checks ever
  settled by the suite, because the shake half held the page for 613 seconds and
  the proof subset was killed three times. **J2d made it readable and nothing
  about the code changed**: all four checks green on both maps in one 49-id
  sitting, and the break reverting `main.js:376` to a bare `togglePause();` reds
  both predicted clauses on both maps - *"the match paused itself again on frame
  1 after a resume that ran no step"* and *"a pause mid-stop changed the fixed
  step count: 55 against 4"*. P17's condition met.

- **I1** Ambience beds. Each map plays a synthesised, seeded 12s bed that loops
  without a seam: the plant a 60Hz transformer hum with a slow beat, sparse
  drips and a swelling ventilation band; the yard wind with seeded gusts, a far
  port horn and two soft clanks. Every periodic part completes whole cycles in
  the loop and every event wraps across the end. The bed follows the room: 0.34
  in the plant's offices to 0.99 in the turbine hall, 0.84 in a yard bay to 1.0
  outdoors. No rain - D9 does not ask for it. No music (D50). Built by a Sonnet
  builder in a worktree - `2e21502`, 2026-11-22.
- **I2** Footstep materials. A step reads the finish of the box under the foot
  - `paint` and `corrugated` are metal, `wet` is wet, everything else concrete
  - and sounds like it: concrete as before, metal with a ringing partial, grate
  with a rattle, wet with a splash, for both bodies. The Shade's step carries
  1.5 times as far on metal and 1.3 on a grate (D104); wet carries no further,
  since the yard's whole ground is wet. Neither map has a grate yet; the plant
  has no wet and the yard no concrete. Built by a Sonnet builder in a worktree
  - `c978adb`, `a888e6e`, `2cc1d86`, 2026-11-22.
- **J12** The clip check drives three tall faces a map. `cameraclip.js` drove
  only `findTallFace`'s first hit, the shared perimeter `site-fence`, so the
  plant and the yard read identically to the centimetre; it now drives three -
  the plant's `site-fence`, `bay-south-wall-0` and `stair-corridor-step-11`,
  the yard's `site-fence`, `mast-bay-a` and `stair-walkway-step-14` - and J1's
  four readings hold at full step counts (plant offset 1706, shoulder 515,
  worst 0.220m, box test 731; yard 1692, 505, 0.220m, 687). Built 2026-11-21
  and parked on a stall (D100); rebased onto H125's cache and landed 2026-11-22
  - `789fcbb`, `71078a2`, `d6bc52c`.
- **J7** Reactions. A hit body is drawn flinching away from what hit it - the
  Warden 0.18 rad at the head and 0.15 at the arms over 0.25s, the Shade 0.15
  and 0.10 over 0.2s - and a tased Warden's chest rocks back before it sags
  into the stunned pose instead of snapping to it. Presentation only, on the
  wall clock, held still behind a menu, and no camera moves: a shake is J2's,
  and D89 is Josh's. The amplitudes are the lead's default under D84. Built by
  a Sonnet builder in a worktree - `f4baab1`, 2026-11-22, Josh's session.
- **J8** Idle life, and the one body the census would not let breathe. Breathing sway on both figures, the Warden's head leading its body into a turn, the Shade's hood in the yard's wind, and all three still behind a menu. The brief's chest-and-torso design was refused by `tests/breathcensus.js` - it asserts the Shade's torso `rotation.x` does not move over a breath and that the Warden's chest does not rise - so the breath is the two arm groups' `position.y` (+-2cm at the shoulder) and the wind is a hood **yaw**, not a roll, since the hood is merged into the torso and splitting it out would be a 13th draw call against `figure.js`'s cap of 12. `src/entities/idlemotion.js` (157) is new because `agentvisual.js` was at 582 and H121 is queued to split it; it took **two** lines. Pure function of wall time and speed, zeroed off the ground and while stunned, gated by `setIdleLife(live, windy)` from `main.js` with `windy` an `outdoor` flag in the map registry beside `night`. Proof 44/44 on both maps, red and flaky empty, 0 console errors: *+-0.0200m, 3 peaks, 3 troughs* on both figures against a 0.005m floor, *0.0596 rad* of hood on the yard and *0.0000* on the plant, and nine zeroes on every one of the four behind a pause menu. Break: the breath term times zero, clause (a) red on both maps. Left **H110** a second piece of evidence - the 400-character cap cuts both detail strings mid-sentence, so the neck-lead and sprint-fade numbers never reach a reader. `6db73eb`.


- **J4** An event feed, folded onto the one that already existed. D95 settled the shape before the
  build: `ui/hud.js` already carries `#bl-feed` and Section 13's four-line, five-second feed, and
  `wiring.js` already pushed to it on a plant, an alarm and a round end — so the first attempt's
  second panel (`b63428c`, never merged) would have reprinted three of the five lines in capitals.
  Wired in `wiring.js`, which is where systems' events meet (Section 3.1) so `objective.js` never
  calls the HUD: `objective:defuse-start` as `defusing at <site>` (one line per *attempt* — J13's
  event is raised as progress leaves 0, so a resume inside the retain window says nothing),
  `objective:reinsert` as `reinserted - <lives> left`, and `objective:reinsert-forced` as its own
  line above it so the player can tell they were moved by the game. The wording pass brought
  `alarm camera destroyed (by)` into the dash voice; Section 9.2's shouted ALARM ping is left
  shouting. `each-feed-line-appears-on-its-own-event-and-nothing-elses` in `src/tests/feedback.js`
  stages six events the way a player meets them, empties the feed first, and counts each event as it
  goes by, so a line is tied to its own event and not merely to the words. Green on both maps,
  identical detail: `charge armed at A / ALARM - shade detected / defusing at A / reinserted - 2
  left / reinsert forced / round 1 to the warden - the clock ran out with no plant`. The break
  (deleting the defuse-start push) reds that clause alone and leaves J13's event check green.
  `4c8ee5a`.

- **K15** The Warden's ground carries climbing cells outside the stair's declared width, and the
  honest reading is the firmness invariant. K13 measured the symptom (the route to the plant's hall
  stair head ran along z -19.75 against a declared `crossMax` of -20.1) and K14 settled the cause:
  `standableFloors()` admits a cell when *any sliver* of the footprint overlaps a top face. The
  done-when offered two branches and **both are wrong**. The flood is right as written —
  `groundprobe.js`'s own header says the swept solver rests on any face it overlaps, so half a body
  over a deck edge is standing and a stricter test would shrink every walkable surface by a radius —
  and the declaration is right too, since the stair is 2m wide and widening it would widen the
  computed stairwell with it. So what landed is the invariant that is true and that nothing held:
  **a cell outside the declared range is never firm**, because a cell whose centre has a tread under
  it is inside the declared stair and one outside exists only by the sliver. `_firm` (K14) is that
  question, and K14's planner already refuses non-firm cells, so this pins the ground it leans on.
  Measured as climbing/outside/**firm**: plant `stair-hall` 70/14/**0**, plant `stair-corridor`
  74/18/**0**, yard `stair-walkway` 36/0/**0** — **both** plant stairs carry the family, which the
  queue entry did not know. `src/tests/stairground.js`,
  `a-climbing-cell-outside-its-stairs-declared-width-is-never-firm`, three clauses; the break
  (firmness forced true) reds (b) on the plant at 14/14 and 18/18 and leaves the yard green,
  correctly. D97. `94fe047`.

- **K13** A route point is reached in y as well as x and z. `_followRoute` called a
  point reached on flat distance alone, so the plant’s leg from (-26.25, -19.25) to
  the hall stair’s head ran along the stair’s edge cell and ticked off each climbing
  point as it passed *beneath* it, ending 0.56m flat from the node and **6.0m under**
  it — no freeze, so K11’s check passed it on a `SAME_FLOOR` band of a whole storey.
  `_pathTo` now marks every point it lays over walkable ground `floored` and the
  follower asks those for the feet too (`ai.waypointArriveRise` 0.5, PROVISIONAL); the
  straight-line goal off the ground is left unmarked, because a charge on a vent lip is
  only ever reached from beneath and Block A rests on that. Measured through probe: y
  0.001 the whole leg before, y 6.00 after, and 74 of 74 plant stair legs inside the
  band. The yard has no stair waypoint and clause (c) says so. By a builder, reviewed
  and proved by the lead — `bf0460b`, 2026-11-20.
- **M10** The one camera’s layer mask comes back even when a frame throws. H115’s real
  fix: `post.render` restored the mask on the line after `overlay()`, so a throw
  anywhere in the frame left the one camera blind to `render.overlayLayer` for every
  later check on the shared page. The mask, `renderer.autoClear` and `world.background`
  all go back in a `finally` now, with the frame’s call count unchanged — the render
  target is deliberately left alone, since `post.render` sequences it rather than
  saving it and a `finally` there would add a bind the budget counts (M11). Clause (b)
  of the camera-feed check drops the restore it was doing on the render path’s behalf.
  By a builder, reviewed and proved by the lead — `90ef1a6`, 2026-11-20.
- **M6** The feed is the human Warden’s to notice. M5 gave the Warden a live feed; this
  pins that only a human reads it. Nothing under `src/systems/` changed — that is the
  content — and the value is the check: the nine AI modules read through `codeOf` name
  nothing of the feed, a narrower `uncommented` read catches an import of it, a Shade
  on the feed but outside the 8m trip with the Warden 30m off and blind leaves the AI
  in PATROL at suspicion 0, and `PLAYTEST.md` carries the sentence. Review sent the
  first build back for spelling `sourcetext.js`’s `uncommented` by hand, which
  `readernames.js` reds for (H68, H95). By a builder, reviewed and proved by the lead
  — `e2299ec`, 2026-11-20.
- **H114** The settle clause after K11. Batch five's verify was red on
  `quiesce-says-what-it-does-about-the-ai` on both maps in all four runs: K11
  skips a patrol's first route node when it lies behind the Warden, so the
  circuit `quiesce()` pins walks from frame 1 - 0.699297m off its spawn on the
  plant, 0.836667m on the yard - where H73's bars said the body translates
  nothing and turns. Attributed by K11's parent `ainav.js` in the tree: green
  on both maps. The clause now holds that the AI is live over the settle and
  that the settle, driven again, ends on the pinned pose to the micrometre,
  which is what keeps twelve callers' frame reproducible; four files' prose
  that cited H73's four and seventeen frames of headroom says what is true now.
  By the lead - `59d3a8f`, 2026-11-19, Josh's session.
- **K8** The per-round aim draw. The Warden's aim hold is drawn for every round
  it fires rather than once a burst, as F17 built it: the hit fraction and the
  mean time to kill do not move, the share of the scatter inside a burst goes
  from 0.65 / 0.62 to 0.89 / 0.89 on easy, and the long tail of a lucky
  survival shrinks - easy at 16m, the pinned worst 10.5s to 9.0s on the plant
  and 12.0s to 6.4s on the yard. Medium and hard did not tie at 8m, the reason
  F17 reverted it, because K6 moved that separation off the cone (D80). Built
  by a Sonnet builder in a worktree - `fa426e6`, 2026-11-19, Josh's session.
- **M9** A wall that does not start on its room's floor. `spansItsRoom`'s
  guessed 0.5m floor band is a body's height, 1.85m, measured: on both maps
  every wall that reaches a ceiling starts at its floor exactly, the lintels
  over openings start 1.3-3.6m up and are walls, and everything the rule must
  refuse - rails, decks, the yard's tower - starts at 5.3m or higher. A test
  with no band was built and refused: it turned the plant's decks opaque, since
  a tier on a stack or a rail on a deck is geometrically a wall on a plinth.
  Every box's reading is unchanged on both maps. Built by a Sonnet builder in a
  worktree - `438d0b6`, 2026-11-19, Josh's session.
- **K11** A Warden that starts its circuit the wrong way and freezes. The fault
  was neither `nearestWaypoint` nor the stuck detector: `_pathTo` planned only
  the last stretch over the ground and walked the first - feet to nearest node
  - as a straight line, and at (-12, -17) on the plant the body stood on no
  cell of the ground at all, so the planner had no start. The detector fired (7
  times from 28.2s); each re-path laid the same line. Now a first line that is
  not walkable is planned over the ground (from the nearest cell within 1m when
  the feet are off it), and a first node behind the Warden is skipped when the
  walk from the second is no longer. The spot arrives in 7.6s of 16.4s; 327
  plant and 339 yard stands each reach a node beyond 10m. The yard replay was
  re-recorded on purpose (the node-behind case at its spawn). Built by a Sonnet
  builder in a worktree - `01c4e01`, `fe0fb97`, 2026-11-19, Josh's session.
- **H18** The map row under the cards is a plain label (D55, as built with the
  row a label). It names the chosen map, is not focusable, is out of the
  keyboard ring, and a press on it changes nothing; the cards are the one way
  to pick a map, by keyboard and by pointer. The check kept its id, since the
  spec names it, and now drives every map's card both ways. Built by a Sonnet
  builder in a worktree - `e8d4909`, 2026-11-19, Josh's session.
- **K9** The one approach the camera cannot watch. The plant's
  `fire-escape-roof` starts on a roof, and no stand a ground-bound Warden can
  reach within the camera's 8m hangs a camera that sees its foot - K10's clause
  3 tries 529 and prints none every run. `PLAYTEST.md` now says so in Josh's
  words, with what to look for and that the fix would be a map change, not a
  rule. Done by the lead - 2026-11-19, Josh's session.
- **M4** Vision-mode bookkeeping. The controls page labels the two rows "night
  vision" and "x-ray"; How to play and the Shade's briefing say what each does,
  that they share one lens, and the x-ray's 20 metres, keys read live; the
  first-run tutorial gained a ninth prompt, `lens`, before the plant, cleared
  by either toggle. M3's row had pushed the controls page to 729px in a 720px
  window; the grouped rows went 6px to 5px of padding and it is 703px. Spec
  20.35; every number provisional under D82 and D88. Built by a Sonnet builder
  in a worktree - `d54baf4`, `16419da`, 2026-11-19, Josh's session.
- **H48** No position smoothing while a timed move owns the body (D72 option
  3). A grab's drawn feet are 0.000m under the capsule at every frame of the
  climb, where they trailed by up to 0.461m (plant) and 0.416m (yard) at frame
  7; at the hand-over into the hang the capsule steps 2.5cm down and the
  smoothing, back on, eases it - no snap. Outside a move a 60Hz step on a 144Hz
  screen is smoothed as before. Built by a Sonnet builder in a worktree -
  `07f0ea6`, `005b7c2`, 2026-11-19, Josh's session.
- **M3** The x-ray, drawn. `X` toggles it for the Shade: within 20m of her eye,
  the Warden, its placed camera and a planted charge are drawn as a flat
  white-hot silhouette over the finished frame wherever M2's rule says her eye
  looks through to them - asked on the fixed step at three points of the Warden
  and one of the camera and the charge. One lens: night vision on takes it off
  and the reverse (D88). Off, the frame is the frame it always was; on, it adds
  one draw call per silhouette mesh (+6 on both maps). Plant: through
  `stack-hall-mid` 6021 of 14608 px of the Warden's rectangle change, behind
  `hall-east-wall-0` none; yard through a container on the gatehouse line 4053
  of 9936, behind `ring-west-0` none; at 23.7m none. Built by a Sonnet builder
  in a worktree, two colour rounds and a census entry - `8ac1220`, `2ef563a`,
  `864704b`, `eae24ce`, 2026-11-19, Josh's session.
- **H109** Worktrees from finished runs are pruned. Seven were registered - K4,
  K7, M1, M2, M7, K5 and K10, two more than the entry counted because the 11-04
  17:00 run added its own - each checked before it went: its last commit's
  subject is on `phases-14-45` (K10's by a rewritten message, its content
  superseded by the landed `8bb3163`), K7's one dirty file was `version.json`,
  and M1's four (`nightvision.js`, `post.js`, `quality.js`, `wiring.js`) were
  byte-identical to the branch's, the `a60fcbb` fix already landed. Removed
  with `git worktree remove --force --force` (M1's was locked) and their
  branches with `git branch -D`. The routine's verify step now removes each
  builder's worktree and branch in the `Record batch` commit's turn, and
  TRAPS.md has the trap. Done by the lead while three builders ran -
  2026-11-19, Josh's session.
- **M2** The x-ray rule. `seeThroughAlong(from, to)` on the map, in
  `mapxray.js`: a solid is see-through if its top is a body's height below its
  room's ceiling or it stands under the sky, and a sightline may spend 2.5m of
  such solids (provisional — a 40ft container is 2.4m across, so one yes and
  two no). A room wall needs no special case, since it spans floor to ceiling
  and its top *is* the ceiling; the shell is a box whose footprint reaches
  `map.shell`'s boundary, which is the plant's `shell-*` walls and the yard's
  ring alike. Room membership is by footprint overlap, not centre, because the
  plant's partition walls stand just outside their room's rectangle. Plant
  31 thin / 15 shell / 43 wall, yard 28 thin / 18 shell / 1 tower, 26 / 0 on
  both maps. **Two holes, both D83 and both blocking M3**: it looks through
  the wall below a window, and the grade vents cross the shell so it does
  *not* look through their 0.12m sheet — a crate yes, a vent no. Built by a
  Sonnet builder in a worktree — `67df3da`, `dcaa3af`, 2026-11-04, scheduled run.
- **M7** The camera seen. The alarm camera's lens gets its own small point
  light (2 / 4 / 2, provisional), so a camera in a dark room announces itself
  and a Shade can find it and taser it. It lives on the effects root with
  intensity 0 until one is placed, **not** inside the fixture group: three
  leaves an invisible object's lights out of the list, so hiding the group
  would move the scene's light count and recompile every lit material on the
  frame the camera goes up. Driven by the same `on` boolean as the lens glass;
  dark on the taser and at a new round. Both clauses relative, so no measured
  floor: at 6m it changes 2877 pixels and lifts the ring round it 60.6 luma on
  the plant and 40.9 on the yard against a noise of 0. Built by a Sonnet
  builder in a worktree; Josh was sent the off/on pair from the plant as it
  landed — `56bf387`, `315e009`, `0b509a7`, 2026-11-04, scheduled run.
- **K4** Alarm response. The Warden's one camera goes up where it watches the
  likeliest approach - a declared route's foot, where the Shade's climb starts
  - and a trip walks it to the camera before the mark. `aialarm.js` is a mixin
  beside K1's, K2's and K7's; it fans its probes from the direction opposite
  the foot, because a camera faces back off its wall, and accepts one only if
  `gadgets.alarmCovers` - the camera's own trip rule, now public and read by
  the AI, the camera and the check alike - says the foot is in reach, in the
  cone and in sight. It **prefers** rather than gates: the first attempt
  withheld the camera for whole rounds because the brief let it consider feet
  25m away of a camera that sees 8, so the range is now the camera's own
  radius and a miss falls through to the pre-K4 sweep in the same tick. Plant
  43 / 0 and yard 40 / 0 by subset; the soak hangs 9 cameras in nine rounds a
  map where it had hung 0. Built by a Sonnet builder in a worktree, fixed by
  the same builder off a probe of every stand near every route foot —
  `fa39e8c`, `9b979f6`, `1496cc9`, 2026-11-04, scheduled run.
- **M1** The Shade's night vision. `V` toggles it for the Shade only: the frame's
  light times 4 plus 0.03, its luma in a soft phosphor green, grain from a
  hash of the pixel and the step (the same every run of a seed), a tube
  vignette (D82, provisional). Mean luma on the yard 19.9 to 58.8 and on the
  plant 21.9 to 62.2, at every quality level - at `low`, where the post draws
  nothing, it draws its own one pass. It costs her nothing: 180 steps of
  detection identical on and off. Off at a round's start, dark behind the
  pause page and the briefing, an `NV` tag on the HUD. Built by a Sonnet
  builder in a worktree; Josh was sent the off/on pair from the yard as it
  landed — `848725e`, `0575544`, 2026-11-03, Josh's session.
- **K7** Patrol variety. The order and pauses were already the seed's (H-era
  `reset()` shuffle, `ai-patrol-order-is-seed-reproducible` asserting seed+1
  differs), so K7 built the other half: under 60s left (a quarter of the
  round), a patrolling Warden at its next node visits each plant site's room
  once, nearest first, pauses there, and returns to the circuit where it left
  it. The objective now says the clock on the emitter (`round:clock`, once a
  second while time is left). Measured: the pick 6.5s (plant) and 16.4s (yard)
  after the line, and a full sweep 69-133s on the plant and 45-73s on the yard
  - so in the last minute the plant reaches one or two site rooms and the yard
  all three, which is what "a site room checked" asks; `siteCheckAt` stays 60.
  Built by a Sonnet builder in a worktree, proved there (plant 46/0, yard
  45/0/1, census set included; break `siteCheckAt: 0` red on (b) both maps) —
  `40a9d28`, 2026-11-03, Josh's session.
- **K2** Hearing with memory. Every noise the Warden hears adds `gain * (1 - d / r)`
  (0.7) to an attention level for the room it came from, fading with a 6s time
  constant; a room reaching 0.8 sends it to INVESTIGATE at once, with no
  suspicious hold - three walking footsteps at 1.8m (0.34, 0.65, 0.93) or two
  sprinting ones, never one. A sound from another room sends it to that room's
  waypoint (10.2m from the last footstep on the plant, 5.8m on the yard), not
  the point; a sound in its own room, to the sound - the lead sent the first
  build back for that, because a Warden turning to its own room's centre away
  from a scuff beside it reads as deaf. A single noise still makes it
  SUSPICIOUS, as before. Rooms by `addSite`'s own containment, so the plant's
  deck offices are not the Loading Bay; `office-east` has no waypoint and
  keeps the point. "Metal footsteps louder" moved to I2: finishes are chosen
  by palette colour and nothing reads the surface under a foot. Built by a
  Sonnet builder from the lead's brief, one fix round — `823972b`, 2026-11-03,
  Josh's session.
- **K6** Difficulty at range: what parts medium from hard up close is a beat, not a cone. F17 had proved no aim model can do it — at 8m the body subtends 2.43 degrees either way against medium's 2.5-degree cone and hard's 1.2, so both land everything, and a kill is four rounds of `damageNear` against 100 health, 0.3s at 600rpm, which both presets sat on (0.49s and 0.49s on the yard under `?seed=20261018`, H99's red). `reactionDelay` gates the detection fill and is spent before the kill clock starts. So: `aimSettle`, a per-preset beat spent once per ENGAGE getting the gun onto the body — **easy 0.42, medium 0.16, hard 0.0**, hard's clock deliberately unmoved (0.49s before and 0.49s after, to the hundredth) and the cost carried by the easier presets (D80). The check now holds the separation to **0.6 of the gap config claims**, a floor derived from config, because a tie passes a strict `<` by a step's worth of noise. Proved unseeded (plant 37/0, yard 35/0/2, census set included), under `seed=20261018` (5/0 both maps, the yard's 8m now 1.07 / 0.66 / 0.49) and under `seed=20260927` (3/0 both maps). Break: `_enter`'s assignment to `= 0`, run under 20261018 because the cone alone covers the floor under the pinned seeds — red on its own clause, *"hard kills 0.000s sooner than medium"*. Found and attributed to the base: H103, the burst check's pause classifier, red under `?seed=1637054825` on a pre-job tree too. `88beb70`, 2026-11-03.

- **H102** The check-29 load waits off its own clock (P3). Taken by P1's first clause:
  the first batch verify under P2 crashed on it, the heartbeat still 240s on
  the yard. Its GPU timer is read only under `?timedVerdict=1` (the bench),
  and a new runner flag `drainAfter` drains the pipeline right after it on the
  suite's beating clock. Alone under the default `--stall 240`: the check's
  own ms 3,799 on the plant and 2,724 on the yard (206,786 before), the tail
  it queues - 233,619 and 244,022ms - on the run line, and the torch's
  `readPixels` after it green. Break: the runner's drain-after commented out,
  red on its own clause - `5ea2b52`, 2026-11-03, Josh's session.
- **K1** Search like a person. SEARCH no longer walks the nearest waypoints: from the
  last-known position it sweeps the hiding spots that position cannot see -
  beside crate-sized boxes, under gantries and walkways, found mechanically
  and never by tag (78 on the plant, 92 on the yard) - and the climbable tops
  it cannot stand on (21 and 22), walking to a vantage with a line up to a top
  and holding its gaze up there while she is in view. The state moved out of
  `ai.js` (548 to 529) into `src/systems/aisearch.js` as a prototype mixin
  beside perception and navigation. The Warden found a Shade behind cover in
  6.0s on the plant and 4.5s on the yard, and on a top from its foot in 2.5s
  and 6.9s. Built by a Sonnet builder from the lead's brief — `3fdeb25`, 2026-11-03,
  Josh's session.
- **K3** The torch, on the night map. A rifle-mounted `SpotLight` (`castShadow` false
  - spec 4.1's one shadowed light stands) and a visible cone, one additive
  depth-write-off mesh in one draw call, both on the Warden's camera rig, so
  the AI's look and the human's mouse carry the beam with no change to either.
  Built only where the registry marks a map `night` (the yard); on the plant
  nothing is added to the scene. Detection lifts a Shade inside the beam to
  `litLevel` (crouching does not hide her, a vent still does): a crouched
  Shade the dark held at 10.0 crosses 50 in 25 steps. The human Warden flips
  it with `torch` on T, in the fight group. The first build drew the light a
  metre above its muzzle - three's spot lights start at (0, 1, 0) - and the
  alignment clause caught it at exactly 1.000m and 45 degrees; fixed, and the
  floors set from a probe's measurement (+8.8 luma with the torch, +8.2 the
  cone alone, floors 4). Built by a Sonnet builder from the lead's brief, the
  fix sent back to it with the red verbatim — `4f6057d`, `ada637e`, 2026-11-03, Josh's session.
- **H96** The tree of modules that ran, fetched once. `tests/moduletexts.js`
  (157 lines, new) reads the Resource Timing buffer for the modules under
  `src/` that ran and fetches each at most once a page, handing back the body
  beside both readings, each computed on the first ask. **Fifteen modules, not
  the seven the queue named**: the grep for who fetches module text found five
  more taking their list from `src/tests/index.js` rather than from the buffer
  (`registry.js`, `resetcensus.js`, `quiescesites.js`, `breathcensus.js`,
  `breathdrawn.js`) and three single-file readers — fourteen fetch sites. The
  list and the fetch moved together because `requestbuffer.js` censuses the
  first half by name, and its table is **three readers at three sites** where
  it was seven at ten. Clause 5 holds the other half: no module under
  `src/tests/` fetches a path under `src/`, read with the weak reader because
  a path is a string, with the owner obeying the rule rather than exempted
  from it and its own line one of the clause's ignore cases. **Measured:** the
  same subset of five checks spends **426** buffer entries where it spent
  **634**. It cost a line of `breathcensus.js`'s ceiling (550, one outside the
  cluster) and two lines of its header paid it, so the cluster is **eleven**
  (D77). Subset plant 16/16; break: `registry.js` fetching for itself again,
  red by name — `d9b1c7d`, 2026-10-19.

- **H95** The sentence said code and the clause had read the wording. H68 fixed
  the names and left the sentences: four reported problems said *"in code"*
  over a clause that had read `uncommented`, where the evidence is a quoted id
  or a parameter inside a URL. The phrase belongs to the reader now -
  `sourcetext.js` exports `AS_CODE` (`in code`) and `AS_WORDING` (`with its
  comments out`) and the five sites interpolate one, `requestbuffer.js`'s
  sentence coming out byte-identical because it was the one already telling the
  truth. **It is holdable**, which the queue doubted: clause 3 is clause 1's
  shape one level out - only the owner may spell a reader's phrase - read with
  the weak reader because a phrase lives inside a string, with its patterns in
  fragments so the check is invisible to itself. The module-wide rule was
  measured and rejected: three of the four modules import only the weak reader,
  `timedrenders.js` imports both and would have walked through, and pairing a
  `problems.push` to its `if` is a parse. Two controls - the owner must spell
  both phrases the way the check quotes them, and the phrase names are counted
  outside it against a floor of 6, the tree reading 12. The header says in one
  paragraph what ownership buys and what it cannot: not that the right phrase
  was chosen (H62's question), only that the phrase and the reader are one
  import apart. Subset plant 6/6; breaks: a phrase typed by hand, red naming
  `timedrenders.js:429`; the owner's phrase reworded, red on the control
  — `97f7337`, 2026-10-19.

- **H22** The settings page in four groups - look, audio, match, system - two
  abreast under headings the ring passes over, at **532px** in a 720p window
  where the flat list measures **919px**, which nothing had been measuring.
  `SETTINGS_GROUPS` (new, beside `BINDING_GROUPS`) differs from it in one way
  that matters: it **is** the draw order, read once to lay the rows out and
  once to declare them to the ring, so the picture and the keyboard cannot
  disagree about where a row is. The fourteen rows became `ROWS`, a table
  keyed by element id, which is what a list somewhere else can reorder. The
  two pages now share `.groups` in `menucss.js`, two columns by `column-count`
  rather than H20's grid because a grid row is as tall as its tallest cell and
  these groups are eight rows against one - which took the controls page 642px
  to **627px** as well. Four clauses: the headings read what the table names,
  the ring stops on none of them, the rows drawn under them are exactly the
  table's in its order, and the ring walks them in that order; `FITS` gains
  `settings`. **The break found a defect in the first draft** - a row dropped
  from the table left the wiring querying an element nobody drew, so the
  settings page threw on render and took the pause menu's with it. Both
  directions are guarded now and the page stays whole. Subset both maps 14/14;
  breaks: one column, red at 919px and 1013px; a row out of the table, red
  naming `bl-inv` with the page still rendering — `0588999`, 2026-10-19.

- **H21** A stored number outside its bounds. `CONFIG.settings.bounds` (new, beside
  the defaults) names each bounded setting's two ends by the constants that
  are them - the two sensitivities, both fields of view and the volume (whose
  0 and 1 are `volumeMin`/`volumeMax`, new) - so no number is written twice,
  and `loadSettings` clamps a stored value to the nearer end and applies it,
  reports it in `clamped`, and ignores one that is not finite like a wrong
  type. A hand-edited `fovShade: 500` is now a wide camera, not a broken one.
  The check stores every bounded setting over and under its ends beside the
  other 11 the store keeps, two of them moved off their defaults, and finds
  each bounded one at its nearer end and all 11 kept. Subset `setting` both
  maps 9/9; break: the clamp removed, red on all five by name — `19e76b6`, 2026-10-19,
  Josh's session.
- **H20** The controls page in four groups - move, fight, gadgets, system - two
  abreast under headings the ring passes over, at **642px** in a 720p window
  where the flat list was over 900. `BINDING_GROUPS` (new, beside
  `DEFAULT_BINDINGS`) is the bindings' own order cut four ways, so the ring
  walks the rows exactly as before: look only. `interact` is under fight,
  because plant and defuse are the round's verbs. The reachability check gains
  two clauses: every action under exactly one heading in the map's order, and
  a page in `FITS` no taller than `CONFIG.menu.fitHeight`. H22 is the settings
  page's turn and is still open. Subset both maps 8/8; break: one column, red
  at 911px — `4f3a49d`, 2026-10-19, Josh's session.
- **H13** Replays. Every round is journaled from its `initMatch` as it is played - the
  codes held (`+`/`-`), the press edges a step saw (`p`, exactly the set,
  because a key tapped inside one frame is pressed and never held) and where
  the human looked between two steps (`look`, as the orientation and not a
  mouse delta, so a replay does not depend on sensitivity or `invertY`) -
  beside the map, the seed, the match, the score and the keymap. Playback
  overwrites the input sets and pins the actor every step, so a live keyboard
  moves nothing. Routes in: `?replay=<path>` on the page's origin, a file
  dropped on the window (another map is carried across the page load in the
  session store), and *Save replay* on the pause page. Two replays ship, 960
  steps against the live AI on each map; the check plays each back to its
  recorded end, requires the playback to journal the file's own events, and
  requires the round to end elsewhere with the first key press taken out.
  Break: the look not pinned, red 8.3m off with 37 events against 127 —
  `caf3e59`, 2026-10-19, Josh's session.
- **H19** A rebind survives a reload. `src/bindingstore.js` (new) keeps the Input's
  map in its own versioned record (`blackline.bindings.v1`) beside the
  settings one, written when a row is rebound or reset and read once when the
  Input is built. A stored map naming an action this build lacks, or codes
  that are not a list of names, loses that row and keeps the rest, the
  settings store's rule in the shape a map needs; `Input.setBinding` (new) is
  a row's whole list. **The H8 checks rebind through the page, so they now put
  the live map and the stored record back exactly as they found them** -
  before this, an F4 run in the pane would have left a player's next reload
  with jump on J. Subset both maps, 18/18 each; break: the loader made to read
  and not apply, red on the load, the climb and the dead-action clause —
  `7b4c249`, 2026-10-19, Josh's session.
- **H16** `npm run notes`. `scripts/notes.mjs` (new) rebuilds `RELEASES.md` whole from
  git: a release is the span between two tags and its notes are the
  `PROGRESS.md` entries that span added - the `## ` headings at the later tag
  that were not at the earlier - each with its first sentence (a phase entry's
  `**Status:**` line and `###` headings are skipped for the first paragraph
  that says something). The top section is everything since the last tag,
  which is what the next merge ships; both ends are read from commits, never
  the working tree. First run: **177 unreleased entries since `phase-04`**
  (2026-07-27) and the four tagged releases, 215 lines. It reads no flags and
  has a `FLAGS` row saying so. Subset both maps: the runner census, the runner
  guard, the bench list, the registry and the regression set, 5/5 each; the
  census reads 11 modules from 6 commands. Break: the row taken out, red
  naming `/scripts/notes.mjs` — `de37092`, 2026-10-19, Josh's session.
- **H15** The pause menu: *Restart round* (the same round number and score, on the
  seed the match was opened with), *Restart match* (round 1, nil-nil), *Change
  map* and *Main menu*, each behind a confirm while a round is live and
  straight through when there is nothing to lose (free roam, a round already
  decided). *No* is the confirm's first row, so a stray Enter loses nothing.
  *Change map* is not a second map picker: the cards are the way to pick a map
  (D55, and H18 wants one way), so it ends the match and puts the ring on the
  card for another map. Both restarts put the briefing up, as every route into
  a round does. Subset on both maps, one run each - the new check, H12's and
  H14's (the pause page is theirs too), menu reachability, the menu's two map
  checks, the two briefing checks and the nine source censuses - 17/17 on the
  plant (136.4s) and 17/17 on the yard (87.0s); round 2 was refused once at
  0.50s and then restarted to zero, change map put the ring on the yard's card
  from the plant and the plant's from the yard; ceiling unchanged at 11 within
  50 of 600, of 205 loaded. Break: `_ask` made to go straight through whatever
  the round; the check went red on the plant on all four routes by name -
  restart round, restart match, change map and quit each "mid-round ...
  without asking" - and the file was put back from a copy. — `805b8fc`, 2026-10-19,
  Josh's session.
- **H14** A crash guard. A throw inside a frame used to kill the rAF callback after it
  had already asked for the next one, so the same throw went to the console
  every frame over a canvas that never moved again. Now `FrameLoop.run`
  catches a frame's throw, and the window's `error` and `unhandledrejection`
  land in the same place (`src/crashguard.js`, new): the loop stops, the match
  pauses, and the menu's crash page names the error, where it came from and
  the seed, with *Copy report*, *Try to continue* (back to the pause page) and
  *Reload*. Every crash is counted into the report beside the assertion
  failures. index.html's boot panel stands aside once the guard is installed.
  Subset on both maps, one run each - the new check, H12's report, menu
  reachability, the two boot-notice checks and the request buffer (both read
  index.html), the heartbeat and the nine source censuses - 16/16 on the plant
  (118.0s) and 16/16 on the yard (75.5s), no console errors; the report is 866
  and 859 characters with its crashes line, and the crash page named the error
  and seed 1394094942 on the plant, 1394221674 on the yard; ceiling unchanged
  at 11 within 50 of 600, of 204 loaded, main.js 574. Break: `FrameLoop.run`
  made to rethrow instead of handing the throw on; the check went red on the
  plant on its first clause, "the throw escaped the loop's guard", and on
  every clause that follows from a crash nobody caught - no count, no pause,
  no crash page - and `loop.js` was put back from a copy. — `e9947fb`, 2026-10-19, Josh's
  session.
- **H12** A bug report, on the pause menu. *Copy report* builds one block of text -
  the build with its commit, the URL, the map, the seed, the match, the
  assertion failures, the browser, the live settings, every key edge in the
  last 30 simulation seconds and the last 20 console lines cut at 200
  characters - shows it in a box on the page and tries the clipboard.
  `src/bugreport.js` (new) journals edges off `input.heldCodes` each step and
  taps the console; boot.js builds it first so the boot's own lines are in it,
  which kept main.js to four lines (572). The pause page moved to
  `src/ui/menupause.js` (new) with it. Under automation the tap is left off,
  because a wrapper is the top frame of every line it passes on and the gate's
  console list would name `bugreport.js` for all of them; the check installs
  it for its own length. Subset on both maps, one run each - the new check,
  the menu's reachability check and the nine source censuses - 11/11 on the
  plant (118.8s) and 11/11 on the yard (75.1s); the report reads 855
  characters on the plant and 848 on the yard, 13 lines; ceiling unchanged, 11
  modules within 50 of 600, of 202 loaded. Break: the step's journal call in
  main.js commented out; the check went red on the plant naming both input
  clauses ("+KeyW" and "-KeyW" not carried) and nothing else, and the file was
  put back from a copy. — `927b09e`, 2026-10-19, Josh's session.
- **H92** A floor on the stretch. `UNFED_FLOOR_SECONDS = 60` and `readUnfedFloor()` in
  `tests/deviceclock.js` (H93 put the readers there first): one proven-unfed
  span longer than a minute is red, with no `fed` term. **27x** over the worst
  healthy stretch on record (2.211s) and **4-14x** under every synthetic fault
  (252-815s). Every shaped row of `CLOCK_CASES` says `over`: red on D74's rows
  two, three, five and six and the halfway stop, green on the other four, and
  two new rows break it both ways - 59s stays green, H35's healthy plant
  numbers with the stretch raised to 61s go red. `timedrenders.js` gains a
  fifth verdict, `span`, which must name a reason in `SPANS` (`bracketed`);
  the device check carries it. Moving the floor to 900s reds all five fault
  rows by name. D74 carries the override — `dec11e4`, 2026-10-19, Josh's session.
- **H93** What the audio journal's numbers mean, in a module of its own.
  `readDeviceClock`, `readUnfedShape`, `readCoverage`, `MIN_WINDOW_SECONDS`,
  `MIN_SHAPE_SAMPLES`, `CONCENTRATED`, `RESOLVED`, `CLOCK_CASES` and
  `COVERAGE_CASES` moved **verbatim** into `tests/deviceclock.js` (271 lines,
  importing nothing, registering nothing); `audiodevice.js` is **346**, from
  597, and is the only module that imports it. The runner's ceiling line after
  the move: **10 modules within 50 of 600**, from 11, nearest
  `systems/combat.js` at 593. The request count: **1,614** entries against a
  buffer of **65,536** (H67), 199 modules. Taken ahead of H92 on purpose:
  H92's floor is a reader and a constant, and it lands beside the others
  rather than past 600 — `0ef4eae`, 2026-10-19, Josh's session.
- **H91** A census line is read whole, or it is red. The answer taken is the third the
  entry offered: **a census's roster is a second field**, so a detail line is
  the measurements and nothing else. `scripts/suite.mjs` carries each result's
  full `detailLength` and any `roster` into `--details`; the seven census
  checks register `census: true`, and the runner reds one that passes with a
  line past `CONFIG.debug.detailBudget` (400, the runner's own cut, which
  `runnerguard.js` now holds equal to it). The pose census was **461**
  characters even with its roster gone - its readings had grown since H60 -
  and the new clause caught it on its first run; its fixed wording is tighter
  and it reads **385** on both maps, every reading inside. The others: 312,
  334, 340, 348-351, 387, 393-394 — `5c502e2`, 2026-10-19, Josh's session.
- **H89** The pixel floors hold at a pose the pinned seed never photographs.
  `tests/outlierpose.js` takes the biggest non-dominant class from
  `settlecircuit.js`'s pose census every run (never a written seed), wraps
  `h.initMatch` so a site's `quiesce()` opens at that seed instead of
  `SETTLE_SEED`, and re-runs the post's bloom (both maps), the key light's
  wall (plant) and the dark between the yard's pools, each held to its own
  verdict. Plant: **seed 36**, 2/48 circuits, the Warden 0.368m off its spawn
  at yaw 3.49 against the dominant 46 at 1.22. Yard: **seed 4**, 3/48, on its
  spawn facing yaw **4.27** against 2.01 - H81's 130-degree class. Every site
  held, and with the **same readings** it gives at the dominant pose (bloom
  22.5 -> 77.6 and 34.6 -> 111.9; pools 21.5/18.3/14.7). Pinned to the
  dominant pose the check reds as *"a census that has stopped varying"* —
  `f42ee4a`, 2026-10-19, Josh's session.
- **H90** Four strike callers, one answer to a refused strike. `look.js` and
  `poseeye.js` pushed a refused strike into `problems` unconditionally; both
  now collect refusals and hand them to `refusalProblems()` with the states
  they reached, as `strikerepeat.js` and `positioncensus.js` do (`look.js`'s
  `aim` is not a strike and keeps its own problem). The proof found a second
  instance: `poseeye.js`'s `EYE_MOVES` called a declared eye move stale
  whenever its state was not measured, so a genuinely refused `vault` still
  redded it; a state nobody reached is now unread, not stale. With `vault`
  declared in `CANNOT_STRIKE_HERE`: struck, **all four red**; refused,
  **none**; refused and undeclared, **all four red**; declaration taken back
  out, all four green — `54256ba`, 2026-10-19, Josh's session.
- **H88** The census of absolute values. **213** `Math.abs` calls in `src/tests/`,
  comments out: **181** sit in a bound, a `max`, a sum or a print; **13** are
  helpers whose consumers are the same (`near`, `footOf`, a findIndex, three
  copies of a wrapped `turn`); **19** were read one by one. Two compare two
  magnitudes inside one case on purpose and say why (`outline.js`'s edge
  against core, `camerasettings.js`'s yaw against pitch with the signs held
  beside it). **One** compared across cases on an absolute value:
  `settlecircuit.js` held two seeds that drew one first node to one settle by
  their **absolute** turns, so a left and a right of one size agreed - H81's
  class in the place H81 did not reach. That turn is signed now.
  `tests/signedreadings.js` holds the two sites that group or compare across
  cases (the pose key and that turn) by name, off the tree with strings kept,
  and putting the `Math.abs` back reds it *"the turn two seeds that drew one
  node are compared on (H88)"* — `f882469`, 2026-10-19, Josh's session.
- **H87** Every declared draw names what it feeds. Each of the 23 rows of `SPENDERS`
  in `tests/rngdraws.js` carries `feeds` - the identifier on the left of the
  `=` (or the key of an object literal, or the argument of an in-place
  `shuffle`), without `this.` - and the census compares `method->target` pairs
  as a multiset, reporting what is extra and what is missing **by name**.
  `feedOf()` reads it off the line, with a seven-line proof on real lines of
  this tree (an assignment, a `+=`, a `const`, a key, a `===` on the right,
  the bare shuffle) run through `codeOf` every suite. Green on both maps, 23
  of 23 matched; `spinW: lookRng.unit() * 6` added to `effects.js` reds as
  *"lookRng draws unit->spinW that this census does not declare"* —
  `cb69ff9`, 2026-10-19, Josh's session.
- **H86** A budget on the draws taken under a live AI. `_runOne` in `ui/autosuite.js`
  reds a check that draws more than `CONFIG.debug.drawsUnderAiBudget` values
  from the simulation's stream under a live AI unless its registration says
  why (`drawsUnderAi: '<reason>'`) - the runner's count, so a check cannot
  clear itself. The census it was measured from, one full run of each map on
  2026-10-19: every check but five drew **1 to 9**, the gunfight **71 to
  19,513**; with H77's four runs the trickle's worst is **10**, so **25** is
  2.5x over it and 2.8x under the lightest declared check. The five declare:
  the widest cone, the difficulty ladder, the bursts, the AI's grenades, the
  check-29 load. Undeclaring the bursts check reds it as *"drew 71 values
  under a live AI, over the 25 a check may without declaring drawsUnderAi
  (H86)"* — `3065839`, 2026-10-19, Josh's session.
- **H85** The negative count was a read of somebody else's route.
  `the-last-leg-to-every-legal-plant-is-planned-and-short` writes its detail
  line after `h.initMatch()` re-initialises the match, and the live AI plans a
  fresh route at that reset, so `ai._route.length - tailStart` subtracted the
  sampled route's tail index from **another route's length** - "-1" and "-2".
  Now the route is copied the moment `_pathTo` builds it, the tail is counted
  by the loop that walks it, and a clause reds a route that walks no tail ("is
  1 point(s) and walks no tail, so the check sampled nothing", proved by
  `slice(-1)`). Read twice a map: plant **3 segments of 6 points** both runs,
  yard **3 of 9** both runs - so the sampled route is not seeded and does not
  need to be: it never moved — `2bda1ee`, 2026-10-18, Josh's session.
- **H49** The build task's prompt knows exit 3. Its GATE step now names all three
  non-zero codes and routes them: **1** red is the only `## BROKEN BASE`;
  **2** a crash is read first, and a message about the browser
  (`browserType.launch`) is re-gated once before anything is written, because
  H80 showed it is Chrome failing to come up rather than the base; **3**
  another runner is never written as a broken base - find the pid, confirm it
  is a `suite.mjs` tree with `Get-CimInstance`, end it with `Stop-Process -Id
  <pid> -Force` (the sandbox refuses `taskkill`), re-gate, and never pass
  `--allow-other-runners` to a gate. The prompt is outside this repo
  (`~/.claude/scheduled-tasks/blackline-build/SKILL.md`); the before-copy is
  in the session's scratchpad. Nothing under `src/` changed — `4aa4afd`, 2026-10-18,
  Josh's session.
- **H37** The weekly audit says how old the bench is. `benchAge()` in
  `scripts/suitereport.mjs` returns the newest `bench/<date>.json`'s date, UTC
  time, commit, GPU and reading count, `commitsSince` (a `git rev-list
  --count` from its commit to HEAD), and the `benchOnly` checks it holds no
  reading for; `latestBench()` now also returns the ids it read. The audit
  prompt runs it and reports the file's date with a local time beside it (the
  name is UTC, H36), and recommends `npm run bench` when it is over 7 days or
  30 commits old or a benchOnly check is missing - never red, never a job
  (D69). Dry run against this repo: **2026-10-09** (16:06 UTC), **`76c6e50`**,
  a GTX 1060, 12 readings, **91 commits since**, nothing missing — `55cede2`, 2026-10-18,
  Josh's session.
- **H84** The coin was the gait's entry phase, and a floor became a claim about
  the ground. `the-warden-walks-heavy-and-raises-the-rifle-to-where-it-looks`
  wanted **two or more** crossings of the vertical over a 90-frame walk and
  H79's census had the plant at 2 and 2 and the yard at 3 then 2 - one crossing
  from its own floor, and which side depended on the run. **The lever is
  `_animTime`**: the swing is a half cycle per stride of *ground covered* and
  `reset()` leaves it alone (H33), so a walk starts at whatever phase the rest
  of the run left, and 4.375m at a 2.0m stride is **2.19 strides** - two
  crossings or three. **Measured first, 141ms, ten entry phases a map on both
  maps**: unanchored the Warden's walk reads 2 at eight phases and 3 at two, the
  Shade's walk the same, and the **sprint 3 at nine and 2 at one** - a single
  crossing from the floor on the other side, which no record had. Anchored on
  the first crossing every one of those readings is **2**, at exact multiples of
  the stride (2.000 / 4.000 for the Warden, 2.100 / 4.200 for the Shade,
  2.600 / 5.200 for the sprint), at every phase on both maps. The anchor costs
  up to one stride of lane and is not a wait - a crossing is a fact about the
  body. **And the floor is a claim now**: a run of `d` metres at a stride of `s`
  holds exactly `floor(d / s)` crossings when the count starts at one, the count
  coming off the drawn leg and the expectation off the capsule's travel and
  `config.js`, so the two agree only if the swing is by the ground. The three
  callers are sized at `d / s` of **2.25**, **2.5** and **2.5**, near no whole
  number, because an expectation taken at a whole number of strides is a coin
  again; the sprint came down to 60 frames so the anchor plus the count is 9.2m
  of the 10m lane. Three breaks: the gait driven **by the clock at 3.0 stayed
  green**, because the Warden walks at almost exactly 3.0 m/s and there the
  clock and the ground are the same number (a break must differ in the
  quantity, not only in the formula); the count started three quarters of a
  stride past a crossing went **red on the new clause alone**, *"the leg crossed
  the vertical 3 times and that ground holds 2"*, with the stride clause green
  beside it; and `ANCHOR_FRAMES = 0` red on the guard. Verify: plant **241 / 1 /
  8** (1,120,361ms, 1,115,937ms), yard **221 / 1 / 28** (812,994ms, 774,281ms),
  spreads **0%** and **5%**, 0 red, 0 flaky, 0 skipped, **0 console errors**,
  ceiling 11 of 600 over 196 modules; **drift 34 / 34**, both gait rows out of
  it and the yard level with the plant for the first time since H79. — done
  2026-10-18, commit `9549b8d`

- **H83** The census of a shape that had been found three times by hand, and
  the class that was better than a clause. A1 stayed green with
  `warden.stepHeight` temporarily at 2.00m, A3 selected its perches with
  `canDefuseAt` and then asserted `canDefuseAt` had refused them, and H78 found
  the death camera counting a killer that was free to walk out of the shot it
  had been placed in - **three instances of one shape, three afternoons, and no
  list**. `src/tests/resetcensus.js` (367) is the list: **186 actor resets in
  115 (check, actor) pairs over 42 modules**, in five derived classes and one
  declared one - 87 never read the body back, 6 drive no frame after the reset
  (H76), 9 drive that body themselves, **3 pin it every step with
  `position.copy(held)`**, 2 are a Warden in a match with `ai: false` (H71's
  0.000m over 420 frames), and **8 are exposed**. **The pinned class is the
  find**: `difficulty.js`, `gadgets.js` and `performance.js` each hold the
  Warden in its lane every step while a live AI shoots, which is stronger than
  the clause H78 had to write, arrived at independently three times and written
  down nowhere - a census that knew only *asserts* and *does not assert* would
  have called all three defects. **The last column is declared because it is a
  question about what a check means**: `ai.js` and `objective.js` both carry a
  `Math.hypot` over a position two lines after a reset and neither is about a
  mark - it is `lastKnown` against where the Shade *is now*, read live on both
  sides and self-correcting - so a regex that counted those would report green
  with the one real instance open. The two real ones are
  `the-outline-darkens-the-silhouette-edge` and
  `the-shade-visibly-dims-with-the-meter`, which stand the Shade at a lit site
  *because* it is lit and then take the eye from the body; both name the mark
  once, hand it to the reset and push `markProblems`, the suite's one reader of
  that offset, declared in `registry.js` (H70's seam, third row). **The
  tolerance was measured before it was written** - `npm run probe`, 18ms, both
  maps: **0.000000000m** off the mark at the reset and after 1, 4, 5, 10 and 20
  steps and a warm frame, the only travel being the 0.019m a reset settles in y,
  so 1e-6m is the width of the arithmetic. Four breaks, each red on its own
  line, the third being this job's own clause reverted. Its instrument caught
  its own test vector on the first subset (`structure(shade.mesh)` *is* a read).
  Costs: `tests/visual.js` went 550 to 556, which puts the 600-line cluster at
  **eleven** - D77's subject, and this run took the lines rather than the
  trimming. The 16.5s the subset reported for the check itself was **about the
  subset**: in the verify it is 278-322ms, beside `quiescesites.js`'s 272-283ms,
  because by then every other check has loaded the same modules and the fetches
  come from cache. Verify: plant **241 / 1 / 8** (1,129,450ms, 1,124,223ms),
  yard **221 / 1 / 28** (796,893ms, 783,449ms), spreads **0%** and **2%**, 0
  red, 0 flaky, 0 skipped, 0 unexpectedly green, **0 console errors**, ceiling
  **11 of 600** over 196 modules in all four runs; the check's line is identical
  in all four. — done 2026-10-18, commit `c046ffc`

- **H82** The margin was about somebody else's Warden, and the stepping class
  is two classes. `quiescesites.js`'s header argued the death camera's case with
  H73's headroom - *"steps fifteen frames, which H73 says was only ever valid
  for four of them on the plant"* - which beside H73's seventeen frames on the
  yard reads as though the yard had thirteen to spare. **It had none, and none
  of the three numbers in that sentence was the right one.** H73's four and
  seventeen are about a Warden on its **spawn** when a match begins, turning at
  0.0567 rad a frame with nothing yet to walk to; this check teleports a Warden
  thirty frames into a patrol onto a mark, and H78 measured that body
  translating on frame **one** - 0.09263658m after five steps, **0.13542695m**
  at the grab, the same to ten significant figures on both maps, because the
  travel is the walk ramp times the frame count with nothing of the place in
  it. **Nor is fifteen the count that has to survive**: ten of those frames are
  driven before the Warden is moved, and the gap the mark holds through is the
  five `stepFrames` plus the one fixed step inside the warm `renderFrame` -
  six, H78's own column, because `renderFrame` runs a whole frame and
  `stepFrames` only steps. **The clause is the split, and it is a declaration
  and not a verdict**: all 14 stepping sites already own a match with
  `ai: false` (H74's clause, green), so what the class decides is *which margin
  a site may argue from*, and `TELEPORTS` declares the four that teleport -
  `visual.js` (the death camera's killer), `figure.js` (the 25m stand both
  figures are photographed on), `breathcensus.js` (the Shade's spawn, for the
  proof that the Warden does not breathe) and `look.js` (a lit lane, for the
  `aim` pose) - against the ten that do not, held both ways and summed with
  `addsUp`. **The reader is about the Warden and not about a body**: ten of the
  fourteen reset the *Shade*, and `breathdrawn.js` resets `renderer.info` in the
  same span, so a reader spelled `.reset(` would have enrolled two classes it is
  not about and one thing that is not an actor - both are `SITE_IGNORES` lines,
  and pointing the reader at the Shade reds the instrument from both ends.
  Built through a template rather than as a regex literal, because `codeOf`
  leaves a regex literal standing and H83 is a census of that very call. Census:
  **32 sites over 97 modules, 14 / 13 / 5, the fourteen splitting 4 / 10**, in a
  detail line of 386 characters inside the 400 cut. Three breaks, each red on
  its own line, the module restored from its own snapshot and md5-compared after
  each. Verify: plant **240 / 1 / 8** (1,122,563ms, 1,134,275ms), yard **220 / 1
  / 28** (774,471ms, 786,410ms), spreads **1%** and **2%**, 0 red, 0 flaky, 0
  skipped, 0 unexpectedly green, **0 console errors**, no other runner, ceiling
  **10 of 600** over 195 modules in all four runs; the check costs 272-283ms and
  its line is character-for-character identical in all four. Found in passing:
  H79's drift reads **34 / 37** against the audit's 34 / 35, and one of the two
  new yard rows is **H84**'s crossing count drifting again. — done 2026-10-18,
  commit `6730522`

- **H70** Two checks about one key, and the seam made checkable.
  `src/tests/movement.js` was **599 of 600** and the leader of the cluster the
  moment H56 landed. It is the mechanical half of Section 16's checks 1, 5 and
  7; the two checks that took it there are about the climb **key** - D17's
  *a climb is a press of Space* and D21's *a tap grabs, a hold climbs* - and
  arrived later. None of the length was prose, so the cut was along the
  subject: `src/tests/climbpress.js` is **314** lines and `movement.js` is
  **331**. **The two drivers came across, and that is the argument of the
  split**: `driveAtLedge` and `findGroundLedge` are what every climb check in
  the suite reaches a ledge with - `bindings.js`, `hang.js`, `scuff.js` and
  `tutorial.js` take both, `feel.js`, `grabslide.js` and `strikedrive.js` the
  finder - and **none of `movement.js`'s three remaining checks calls either**.
  Seven import lines changed, one word each, plus one sentence of
  `strikedrive.js`'s prose; `movement.js`'s `riseIsClear` import went with the
  finder that used it, checked rather than assumed (H75's `alongLane`). Not a
  line of what the checks drive changed - both go through `input.heldCodes` and
  `input.pressedCodes`, and `driveAtLedge` is where that is done.
  **The clause is the seam itself**, in `registry.js`, the check whose subject
  already is the suite counting itself: *a module that registers checks may not
  export something none of its own checks use, unless the census declares it
  with why.* Measured before it was written - exactly **two** modules on this
  tree are that shape and both are right, `figure.js`'s `flatShadeSilhouette`
  and `look.js`'s `POSE_EYE_NAMES`, both rows rather than exemptions - and it
  holds the other direction, so a row that stops being that shape is reported.
  It reds on this job's own revert: `findGroundLedge` put back as an export
  `movement.js`'s checks do not call, red on both maps. **Two tempting rules
  were measured and refused**: *one place presses the climb key* is false
  (fifteen modules press Space), and a tighter ceiling for a split module is
  **D77**, which H69 raised an hour earlier and is Josh's.
  **The first verify went red on the audio device** - it suspended itself for
  317 seconds under a running plant page (D73's red, nothing to do with this
  job), the same sentence to the millisecond in both plant runs because the
  journal spans both runs of a page, which is **H98**. The second verify, same
  tree, clean: plant **240 / 1 / 8** (1,111,738ms, 1,121,404ms), yard **220 / 1 / 28** (805,798ms, 774,996ms), spreads **1%** and **4%**, 0 red, 0 flaky, 0 skipped, 0 unexpectedly green, **0 console errors**, no other runner, ceiling **10 of 600** over **195 modules** in all four runs; all five checks one distinct detail line over
  two runs of each map; the ceiling line names a different leader,
  `audiodevice.js` at 597 (**H93**). — done 2026-10-18, commit `8545cfa`

- **H69** The argument moved to the thing it is about, and the one rule a prose
  job can hold. H62 took `positioncensus.js` from 547 lines to **593 of 600**
  and almost none of the growth was code: two reader swaps and a line count, and
  the rest the paragraph saying why, written into the check's header a hundred
  lines above the patterns it was about. Five paragraphs out. The two about
  **mechanisms** went beside the patterns that are those mechanisms - H40's
  measurement of the chase law and *both bodies chase and only one read the law*
  above `THE_LAW`, and *the suite cannot advance the chase by accident* above
  `ADVANCES_THE_CHASE`, which had carried a one-line summary of it. The two
  about **one module each** belonged in that module's `note`, which already
  carried them in its own words: `look.js`'s twelve measured states and H47's
  closed hole in `deathcam.js`; the one sentence the notes lacked was `look.js`'s
  own header quoted, and it is in that note now. The fifth was a summary of
  H62's reader split, a page `positionreads.js` already holds whole, and is
  three lines pointing at it. What stayed is the paragraph a check cannot
  delegate: what it holds and what it does not. **548** lines, out of the cluster
  by 52, and the runner's `ceiling:` line reads **11 modules within 50 of 600**
  where it read twelve - re-read, as the entry asked, not assumed.
  **Nothing was deleted, measured rather than asserted**: of 43 sentences in the
  old header 32 survive with a verbatim run intact and the other 11 were checked
  one at a time against the notes. The detail line is **one distinct string**
  across the eight runs of this verify and H68's.
  And the clause: a prose move has no behaviour to hold, so two candidates were
  measured and dropped - a **no-duplicate-sentence** rule between a check and
  its table (it catches nothing: the pair shares **zero** sentences of six words
  or more, before the move and after, because the duplication was paraphrase)
  and a **tighter line ceiling** for a split module (a threshold nobody has
  argued, which is **D77** now). What is held instead is the rule H69 is an
  instance of, where it is mechanical: **every pattern `positionreads.js`
  exports carries the job that measured it in the comment above it** - three
  names as data, a job id and not a word count, read raw because the evidence
  *is* the comment. Folded into `criteriaProblems()`, so the check gained one
  `await` and no lines. Broken to see it red: `THE_LAW`'s one-line comment back,
  both maps red at *"THE_LAW carries no job id in the comment above it"*.
  Verified plant **240 / 1 / 8** (1,121,223ms, 1,117,301ms), yard **220 / 1 / 28** (792,342ms, 778,301ms), spreads **0%** and **2%**, 0 red, 0 flaky, 0 skipped, 0 unexpectedly green, **0 console errors**, no other runner, ceiling **11 of 600** over 194 modules in all four runs; counts unchanged at 240 / 220. — done 2026-10-18,
  commit `c667be8`

- **H68** The alias was the smaller half: three live copies of the reader, two of
  them under the other one's name. `benchlist.js` held `const code =
  uncommented;` - the weak reader under the strong one's name, with four correct
  lines above it explaining that this census wants the strings kept. Dropped
  rather than renamed: `uncommented` is called by name at all three sites and
  the two `benchCode` locals are `benchSaid`. **Then the entry's "check the
  other censuses the same way" paid for itself.** H62's grep had read every
  *call site of the two shared readers* and could not see a module with its
  **own copy**, and there were three, two jobs after the collapse that was meant
  to end them: `runnerguard.js` and `detaildrift.js` each declared `function
  code(body)`, and `grabslide.js` wrote the replace inline into `const code`.
  All three byte-identical to `uncommented`, so importing it changed no reading;
  `grabslide.js`'s `code` is `said` and `runnerguard.js`'s two `*Code` locals
  are `*Said`. `sourcetext.js` had listed four importers and has **nineteen**.
  Built: `tests/readernames.js`,
  `only-sourcetext-owns-the-two-source-readers-and-no-name-claims-the-wrong-one`,
  over every module under `src/tests/` the page loaded - **only `sourcetext.js`
  may spell either reader**, and **no name may claim the reader it did not
  get**, where a name claims one by carrying its vocabulary (`code`, or
  `said`/`says`/`prose`/`wording`) and a name claiming neither is not its
  business. Six cases through `readerProblems`, a floor of 10 claimed bindings
  against the tree's 21 of 30 in 15 modules, and the owner read for both
  spellings so a stale needle cannot make the copy clause vacuous. **The strong
  reader cannot read its own line** - its first span is a pattern over
  single-quoted text, so it strips itself - which is why the copy clause asks
  the weak reader, and why the spellings are assembled from fragments and appear
  nowhere in the file entire. Broken twice through the runner: the alias back
  reds the name clause, `detaildrift.js`'s copy back reds the copy clause while
  the name clause stays silent, which is the pair they exist as. Verified plant **240 / 1 / 8** (1,118,025ms, 1,112,357ms), yard **220 / 1 / 28** (769,615ms, 775,966ms), spreads **1%** and **1%**, 0 red, 0 flaky, 0 skipped, 0 unexpectedly green, **0 console errors**, no other runner, ceiling **12 of 600** over **194 modules** in all four runs.
  Reading: `30 reader bindings in 106 modules under src/tests/, 21 under a name
  claiming one of the two readers (floor 10) and every one agreeing, across 15
  modules`, identical in all four runs, 344-386ms. Found **H95** (four problems
  that say *"in code"* where the clause read the weak reader), **H96** (seven
  censuses walking the same tree of modules independently, H67's note) and
  **H97** (three copies of the line-local comment test). — done 2026-10-18, commit `c3a6003`

- **H67** The buffer was not full, it was four times over, and three quarters of
  every run was invisible. `no-network-beyond-the-three-cdn` had begun printing
  *"250 requests"*, which is the Resource Timing buffer's **default size** and
  not a count - nothing raised it and nothing listened for
  `resourcetimingbufferfull`. Measured with the buffer temporarily at 65,536:
  one run of one map makes **991 requests**, so **741 of them had been dropped
  in silence**, against a historical reading of 47. Nothing had broken because
  the module graph is requested first and sits at the front of the buffer - 193
  modules inside the first 197 entries - which is luck of a specific kind; what
  was genuinely exposed is the one census whose job is to see every request.
  **The queue entry's own census was stale too**: seven call sites in five
  modules, not three, every one reading the buffer for the modules that
  *actually ran* rather than guessing the import graph (F13's rule). Built:
  `index.html`'s inline script raises the buffer to **16,384** and records the
  overflow, and it has to be `index.html` because the graph that loads
  `src/main.js` is itself 193 of the requests being protected - a module cannot
  be early enough. 16,384 is the measured 991 times sixteen, and about 6.8x a
  two-run page with this check's own 193 fetches in it; it costs nothing in
  play, a buffer size being a cap and not an allocation. `tests/requestbuffer.js`
  (300) holds four clauses - the ask read as code, the flag that turns the next
  crossing into a red, the live count above the default (which the check's own
  census guarantees by fetching every module that ran, so the clause is a
  measurement), and the readers census both ways with each module's call-site
  count. Two readers instrumented, because membership is `codeOf` and the
  resource type is a string only `uncommented` can see (H62). Two defects of its
  own: the comment above the raise was written in a form `codeOnly` does **not**
  strip, so clause 1 would have passed on the explanation (H43's bite, caught by
  reading the stripper), and the census declared this module with one call site
  where it has two. Four breaks, each red on its own clause; the first
  reproduces the defect with the count pinned at exactly 250 after 193 fetches,
  and the second is the one this entry named by hand. It **unblocks H93**.
  - done 2026-10-17, `fe63333`.

- **H66** The floor is writable, the pair is the wrong shape for it, and the
  coverage objection was one-sided. D74 refused a floor on the `fed` total
  because a total has no shape; H54 built the shape and left the floor on
  **coverage**; this job was briefed to take eight readings and then write the
  pair-floor. **It put that floor to D74's own eight shaped rows first and it
  gets one wrong** - a device that died with `fed` 0.5666, the same total a
  healthy machine reads, which is the one case D74 says only a shape can
  catch. `fed` is above any line D74's arithmetic would draw there, so the
  conjunction never fires: the pair is `fed`'s 1.16x floor with a second
  condition that can only make it fire less often. **An absolute floor on the
  stretch answers all eight**, 27x clear of the worst stretch ever observed
  (2.211s, H54) and 6-14x under every fault - the multiples D74 could not get
  from a total - and it is **H92**, specified down to its constant and its one
  cost, a fifth word in `timedrenders.js`'s vocabulary, because H41's ban on a
  `size` verdict is argued about a timed *draw* and that census states it about
  any duration. **And the coverage objection runs one way only**, which nobody
  had said: `unfedWorst.ms` is bounded by two marks reading the same monotonic
  clock, so it is a *proven* unfed span and a **lower bound** - a wider blind
  spot makes it smaller, never larger, so a verdict on its size can be missed
  and can never be invented. That is the opposite of D71's case, and it means
  coverage limits a floor's sensitivity and not its safety, which H54 and this
  job's own brief both had backwards. What was built is the reading:
  `readCoverage()`, holding the widest interval between two marks against the
  loss - **1.00 of the plant's loss and 1.16 of the yard's**, 251.1s lost
  against a 252.141s gap on the plant, the same number twice - with `RESOLVED`
  (`CONCENTRATED / 10`) the line that would make the concentration a reading
  over a run, cleared by twenty times. Seven coverage cases, two `CLOCK_CASES`
  rows built from the gate's own numbers (one of which says the useful half:
  **a fault entirely inside the blind spot is still caught**, bracketed by the
  marks either side, so coverage costs *where* and never *whether*), one new
  arithmetic clause, and four breaks each red on its own clause. Found on the
  way: `timedrenders.js` called the reach one *"a job could widen"* and carried
  two stale numbers, and the first draft of the new reading told a probe with a
  millisecond window that its blind spot was fine. **H93** is the ceiling this
  cost - 548 to 636 to 597, and the cluster is twelve.
  - done 2026-10-17, `63bb8a6`.

- **H65** The suite's densest block of marks was landing after the journal was
  read. The device journal is handed one mark per drawn frame and the rAF loop
  drives none under the AUTO suite (F4), so its window covers exactly the
  checks registered before the one that reads it - and
  `tests/performance.js`'s **210 frames**, the densest block in the suite and
  the only one dense enough to resolve a stretch to the frame, were registered
  *after* the read. Two lines swapped, and the order is held by a clause now
  rather than described by a comment, because the **import** order says the
  opposite and is not the registration order (the half-hour H54 paid). Three
  clauses - the two calls in the order the window needs, the unlock still
  before both, and a parse required to have seen a registration order at all -
  and three breaks, each red on its own clause. **The second break was green
  the first time and that is the lesson**: it moved the unlock to the line
  *above* the feeder, which satisfies the clause instead of breaking it, and
  only the detail line said so. Found on the way: the queue's 84-of-86 was
  H54's and the registrar makes **93** calls today, and
  `tests/registry.js`'s own census carried a sentence saying the opposite of
  what the code now does - H71's shape, in the one file whose subject is the
  registration order, corrected in the same diff.
  - done 2026-10-17, `21ad8b0`.

- **H60** A census whose headline counts one set and whose tally counts
  another. `breathcensus.js` ended every run since H33 with *"15 pose a body: 2
  held at the worst phase, 4 measured, 6 out of reach by proof"* - and every
  fact in it was right: the fifteen is every module the **tree** was found to
  drive `updateVisual` in, the twelve the table **declares**, and the three
  between them are the census modules `OWN_FILES` excludes by name because a
  census that declares itself is a census of one thing. The sentence still
  invited one subtraction and got it wrong, which is **H50's finding in a
  sibling**. It names the difference now, every number in it comes off the
  array it is about, and `tests/censustally.js` holds both sums for the four
  censuses that have one. **The other four were read for the same fault and are
  three other shapes** - two take their parts off one table with a `filter` on
  a word nothing validated, one sorts four ways and prints three with the
  fourth held empty (`14 + 0 + 13 + 5 = 32`, measured), one prints a named part
  of its total and wanted nothing, and `donedef.js`'s derives its part by
  subtraction and cannot disagree. Five breaks, each red on the clause it was
  aimed at, the second of them **H60's own defect restated** - the parts put
  back to the narrower set, *"the line counts 12 of 15 - 12 declared"*. Found
  on the way: `breathdrawn.js` was the one table of three that already refused
  an undeclared word, so the sum is the new half there; and the pose census's
  line is **516 characters of a 400-character cut**, which is **H91**.
  - done 2026-10-17, `640e040`.

- **H59** A strike's success is not a function of its argument either, and the
  thing that was wrong was not the skip. The entry suspected the 0.3 m/s a
  `stand()` leaves behind; **the cause was the Warden and H57 had already named
  it** - `strike` walks a real Shade several metres down a lit lane in a live
  match, a hunting Warden lands four rounds, and a dead body does not
  accelerate, so the strike reports a gait that never swung. H57 gave
  `strikerepeat.js` a fresh `ai: false` match before **every** strike and the
  other three callers had always opened one, so the exposure is gone from all
  four by construction - measured, not assumed: **12 of 12 states struck on six
  consecutive runs of each map** through a probe and on all four runs of the
  H81 verify. **Which leaves what was actually worth fixing.** Of the four
  callers, `look.js` and `poseeye.js` made a refused strike a **problem** and
  `strikerepeat.js` and `positioncensus.js` printed it as a **reading** - *"2
  not on this map"*, *"N unreachable"* - so **the same event was a red in half
  the suite and a passing detail line in the other half**, and a passing detail
  line is invisible without `--details`, which is why the original report was
  queued as a mystery instead of caught as a failure. A state that cannot be
  struck is a fact about the map, in which case it is declared with its reason,
  or a defect, in which case it is red; there is no third thing and a green
  line was the third thing. `CANNOT_STRIKE_HERE`, `NOT_A_STATE` and
  `refusalProblems()` in `strikedrive.js` are one table and one rule for all
  four: a refusal nothing declared reds, **and** a declaration nothing refused
  reds, so the table cannot outlive its reason, and a map with no row at all is
  its own problem. **Both lists are empty, which is the finding and not a
  placeholder.** The instrument, because a clause over two empty lists is worth
  nothing: `strikerepeat.js` strikes a name no `case` dispatches and reds if it
  comes back reached. Three breaks - a stale declaration and a staged refusal
  red **both** censuses, and the refusal path made to report success reds the
  one that holds the instrument and correctly not the other.
  - done 2026-10-16, `37e2270`.

- **H81** Should `quiesce()` name a seed? Yes, and the measurement that said
  so found a defect nobody was looking for. H80 censused the settle by
  **distance** and found two classes a map; H81 censused it by **pose** - where
  the body ended *and which way it faces* - because H80's turn is an absolute
  value, so a Warden that turned 1.1333rad left and one that turned 1.1333rad
  right are one row in that table and two different bodies in a photograph.
  Over 400 seeds a map the plant has two poses (383 at 0.000000m/yaw 1.2229, 17
  at 0.368476m/yaw 3.4895) and **the yard has three**: 363 at 0.000000m/yaw
  2.0083, 15 at 0.836667m/yaw 3.1850, and **22 at 0.000000m/yaw 4.2749** - on
  its spawn to the micrometre and facing **130 degrees the other way**, which
  H80's census counted with the majority. **One yard run in eighteen
  photographed a Warden a third of a turn from the one the other seventeen
  photographed and nothing in this suite could see it.** A census is only as
  fine as the quantity it groups by, and H80's grouped by the quantity its
  flake had happened to move. **H77 made the decision cheap**: the settle
  depends on the seed only through the seeded stream, and H77 had just
  enumerated every draw from it - over twenty frames with no engagement the
  only one that fires is the circuit shuffle, so the circuit is the whole of
  what a seed pins. `SETTLE_SEED = 20261016` in `pixels.js`, passed by the call
  **and the restore** (H57's reason, held as a clause), landing in the dominant
  class on both maps; `settlecircuit.js` drives 48 seeds, groups by pose and
  reds if the constant is not in the biggest group, so a map whose waypoints
  move cannot leave thirty callers on an outlier in silence. **A removal, not a
  move**: the dominant class is the picture 96% (plant) and 91% (yard) of
  unseeded runs already took, so no floor needed re-setting and none was
  touched. Two breaks, and the first is the finding: `SETTLE_SEED = 4` - the
  yard's invisible class - reds the pose clause while **the first draft of
  `quiesce.js`'s bar stayed green**, because it compared the distance and the
  distance is zero in both; that is the old defect reproduced inside the fix,
  caught by its own break, and `quiesce.js`'s bar is a pose now. Verify four
  runs exit 0, nothing red or flaky, and **H79's drift fell 33 to 32 on the
  plant and 36 to 34 on the yard**, with `quiesce-says-what-it-does-about-the-
  ai` leaving the list on both. The twelve one-frame sites did not leave it,
  which is right: their drift is the breath, every run. All 31 caller ids
  re-read with `--details`, 27 green a map, every reading inside its H79 band.
  - done 2026-10-16, `eb6335c`.

- **H77** The rng is a candidate channel, and it turned out to be real and
  almost never open. H74 proposed a live AI's draws as the reason its pixel
  readings moved and withdrew it; H79 showed ten of the eleven drift on their
  own. Settled with a counter instead of pixels, and the counter the entry
  named could not do it: `debugState.rngCalls` is zeroed by every `initMatch`
  and written only on a **render** frame, and a check that steps the world
  renders nothing. So `rng.drawn` and `lookRng.drawn` are the page's totals
  beside `calls`, the match's, and no reseed touches them; `recordStepDraws`
  splits each step's draws by whether the AI drove it; `_runOne` records the
  three per check and the report prints which checks had a live AI spending
  the stream underneath them. **Three readings, both maps.** A match opening
  spends exactly `circuit.length - 1` on the shuffle - **19 of 20 nodes on the
  plant, 20 of 21 on the yard** - and nothing else. A live patrol over 3,600
  frames spends **4, 4 and 2 (plant) and 5, 3 and 2 (yard)** at three seeds,
  every one a single draw at the frame the Warden arrives at a node; at seed
  12345 the first is frame **523** of the plant and **59** of the yard. The
  same frames with the AI off spend **0**, both maps, both seeds, the look
  stream 0 beside it. **So the channel is open about one frame in twelve
  hundred**: the eleven sites that step before they grab step one to fifteen
  frames, so a little over one percent of runs, and the twelve that step none
  cannot be touched - which closes H74's hypothesis rather than confirming it,
  because a one-draw shift one run in eighty cannot move a reading every run.
  **The clause is a census, because a rate measured this morning is not a
  rule** (H71, H74): every draw from either stream outside `config.js` and
  this suite is one of **23 declared sites in three files**, each carrying the
  decision it is - nine on the simulation's stream (`ai.js` 6, `combat.js` 3:
  a circuit, a pause, a burst's length and its gap, two halves of an aim, a
  round's recoil and the two halves of its spread) and fourteen on the look
  stream (`effects.js`), with H27's layering rule finally checkable because
  both sides are enumerated. Four breaks, each red on one clause, each through
  a probe at 445ms: a reseed zeroing `drawn`, the ledger crediting an
  AI-driven step to the quiet bucket, a row taken out of the table, and
  `rng.next()` added to `detection.js`. - done 2026-10-16, `cdc3f7a`.

- **H79** A reading that drifts while passing, and the three kinds of number
  it turns out to be. `flaky` compares **verdicts**, so a check could answer
  19,228 pixels on one run and 19,260 on the next and the suite would say
  nothing. `scripts/detaildrift.mjs` (167 lines, no node builtin so the page
  can import it) splits a detail line into prose and numbers, answers
  **`same` / `numbers` / `wording`**, and carries with a `wording` verdict how
  much of the two lines is a **common prefix** - because the 400-character cut
  (H42) makes two lines that said the same thing part company at the very end
  when a number upstream gains a digit. `judge()` reports it per map beside
  `spreads`, `summary()` prints one line a map and one a check, and **it is a
  reading and never a verdict** (D48): the new check reads the runner's own
  `const ok = ...` line and reds if drift is ever in it.
  **The first draft was wrong and the data said so.** It ate a leading minus
  and left a leading plus in the prose, so `glove-lip +0.066` against
  `glove-lip -0.012` - one reading on either side of zero - came back as *the
  wording differs*, and the clearest drift in the suite went unmeasured. A
  sign is part of the number; the pair is written out in the check.
  **The census is not ten. It is 32 of 236 on the plant and 36 of 216 on the
  yard**, and H74's ten are all in it - the 25m silhouette at 347 then 359 is
  H74's own number to the digit. Three classes, and naming them is the
  deliverable: **thirteen deliberate absolutes** (a clock, a frame index, an
  elapsed total - two runs share one page and must disagree; `a-lens-grab-...`
  reads frame 216 then 675 and H76's entry already says so); **seventeen
  weather** (a pixel reading at whatever phase of the breath and gait the run
  arrived in - and the two H74 called built-to-be-stable are in this class and
  only just, `a-small-window-...` holding its reference 351px while two of its
  five buffers move a pixel, and the breath checks' *worst* holding while
  their eight per-phase samples rotate); and **two counts that should not
  wobble**, which are the pins.
  **Those two are H84 and H85.** The crossing count is **one crossing from
  red** and H75's record of it is wrong in a way that matters - it had the
  plant, "reproducibly, on two different trees", and this census has the plant
  at 2 and 2 and the **yard** at 3 then 2, so it is a coin and a pin written
  against the plant pins the wrong map. And the widest row on both maps is not
  drift at all: `the-last-leg-...` prints `tails in -1 segments`, because
  nothing floors `route.length - Math.max(0, tailStart)` and only the other
  sign of it is guarded - **a green check printing a negative count, which no
  instrument in this suite could see before this one**.
  Three breaks, each red on its own clause, each through a probe at 43ms a run
  against 2.5 minutes of subset: the sign fix reverted, `drift` computed and
  left out of the report, and `ok` taught to read it. And two of the check's
  own expectations were wrong before the module was - the sign pair moves
  three numbers and not five, and `1280x720` is two numbers.
  **And the first verify was red on a census the trap list does not name**:
  a new module under `scripts/` is a row in H64's flag census as well as in
  the four under `src/tests/`, so `/scripts/detaildrift.mjs` had to be
  declared as reading no flags - the census working as built, and a whole
  verify to learn it. `TRAPS.md` names the check now.
  — done 2026-10-16, `3b6f17f`.

- **H78** A check that puts the Warden somewhere asserts it is still there.
  `the-death-camera-frames-the-killer` resets the Warden to a spot 2.5m from
  the Shade **because the camera must have a killer to frame**, and then read
  the frame without ever asking whether the body it framed was still that spot.
  The clause is three lines: `mark` is named once and handed to `reset()`, each
  of the three grabs records `Math.hypot` of the horizontal offset from it, and
  the worst is held to **`ON_ITS_MARK` = 1e-6m**. Horizontal because the only
  travel `reset` leaves is the 2cm it sets the capsule above the floor, which
  is all in y (H74).
  **The tolerance is an exact zero rather than a band, measured before it was
  written.** A probe drove the check's own setup on both maps and read the
  Warden at the reset, after the five steps, after the warm frame, after the
  death and at each of the three grabs: **0.000000m at every one of them**, on
  both maps, with the whole 0.019m of travel in y.
  **The break is the AI put back on, and the result is the job's point**: it
  reds at **0.135427m** on both maps - and it reds on the **new clause alone**.
  The pixel floor and the centring clause stayed green, because the death
  camera follows the killer wherever it goes, so the old check really would
  have passed on a body somewhere else. That was the entry's claim and it is
  now a measurement.
  **And the measurement refused the entry's mechanism, for the fourth job
  running.** The entry carried H73's headroom - four frames on the plant - and
  the yard's seventeen implies this check was safe there. It is not: H73's
  numbers are about a Warden on its *spawn* at the start of a match, and this
  one is teleported into a patrol thirty frames old, so it translates on frame
  **one**. 0.0926m after five steps, 0.135427m after six, **the same to ten
  significant figures on both maps**, because the travel is the walk ramp times
  the frame count and has nothing of the place in it. **H82** is the header
  that says otherwise; **H83** is the census of the shape.
  Counts re-read as the entry asked, both runs of each map: the killer covers
  **50,942 / 50,977 pixels on the plant** and **90,182 / 90,215 on the yard**,
  bracketing the 50,951 / 50,977 the `quiescesites.js` header quotes for the
  plant with the AI off. The new number is **identical in all four runs**,
  which puts it with `settlecircuit.js`'s and `grabworld.js`'s and against the
  ten H74 found drifting - while the same check's ragdoll travel is one of the
  ten (3.03 / 3.87 and 2.35 / 2.71). That band is H79's and this job did not
  touch it.
  — done 2026-10-16, `7241a06`.

- **H76** The sentence twelve checks rested on, and the break that only trips
  half of it. `lens.grab()` renders, reads the framebuffer back and **advances
  nothing** - the whole argument for leaving H74's twelve one-frame sites alone,
  and it lived in `quiescesites.js`'s header where the sites census
  **structurally cannot see it**, because that census reads the *caller's*
  source and never the helper's. A `grab()` that grew a `stepFrames` would have
  made twelve classifications wrong in silence.
  **The clause** is `a-lens-grab-advances-neither-the-clock-nor-the-picture` in
  a new `src/tests/grabworld.js` (235 lines). It reads what `grab()` may call
  off `pixels.js`'s own body - sliced out of the object `createLens` returns,
  with the forbidden names a **list and not a regex literal**, which is the trap
  `quiescesites.js`'s header names - then takes **three grabs in a row** in the
  live match the helper leaves and holds the clock (`frame`, `wall`, `sim`), the
  Warden (**0.000000000m and 0.000000000rad**) and the picture (**all three
  identical over 3,686,400 bytes**). The picture's control is a **second eye**:
  the same lens looked 7m higher differs by **2,440,586 bytes on the plant and
  2,562,024 on the yard**, which proves the comparison can see a difference and
  advances nothing to prove it - *the two pictures are the same* passes just as
  well when the comparison has gone blind.
  **And the measurement split the sentence in two, which is the result.** The
  entry asked for a clause that goes red when a `stepFrames` is put inside
  `grab()`. Measured first: **a frame stepped between two grabs leaves the
  buffers byte-identical**, 0 of 3,686,400 on both maps, because what moves the
  drawn body is `updateVisual` and stepping the simulation is not that. So
  *advances nothing* is **two guarantees with two detectors**, and the break
  reds the **source** and **clock** clauses - *"clock.sim 1.4166666666666665 to
  1.4666666666666663, the Warden turned 0.170000000rad"* - and leaves the
  **picture** clause green. A clause written as *the two pictures are the same*,
  which is how the sentence it holds is phrased, would have passed the exact
  mutation it was written for. In TRAPS.md; and 0.170rad over three grabs is
  three frames at H73's 0.0567 rad a frame, to the digit, so the break
  re-measures H73 for free.
  **The header says which world the grab is of now** (H80): the grab advances
  nothing, so the world at it is the world `quiesce()` returned, and that world
  is the Warden on its spawn for twenty circuits of twenty-one and **0.368m**
  (plant) or **0.837m** (yard) off it for the twenty-first, about one run in
  twenty-four. The twelve are safe in the sense this file means; the thing the
  helper left is not always the spawn their prose assumes.
  **Every number the check asserts is identical across both runs of both maps**
  - 0 bytes, 0.000000000m/rad, the same second-eye figure to the byte - which
  puts it with `settlecircuit.js`'s and against the ten H74 found drifting. It
  costs 4.1s on the plant and 3.4s on the yard. The clock's absolute values are
  reported and move (frame 216 then 675); what is asserted is that three grabs
  did not move them.
  — done 2026-10-15, `7571d08`.

- **H75** Two jobs in one file, and the number the job is actually about.
  `src/tests/animation.js` was E3's two checks **plus** `strike` - the driver
  `look.js`, `poseeye.js`, `positioncensus.js` and `strikerepeat.js` all import
  - and had been at 592 of 600 since H72. The driver is
  `src/tests/strikedrive.js` now (**327** lines) with `STRIKES`, `GAIT_STRIKE`,
  `frame`, `frameUntil`, `climb`, `hurtMidStrike`, `SETTLE` and the three
  paragraphs arguing that a strike is a function of its argument;
  `animation.js` is **309** and is E3's two checks again. `alongLane` had been
  imported there and never used. **The seam was not prose** - H69's kind of
  length is an argument that can move to the thing it is about, and this was two
  unrelated jobs in one module, for which the cheap test is *does anything
  import the second half?*
  **The move cost exactly three hand-written file names and all three announced
  themselves.** Nothing else knew where `strike` lived, because the import graph
  is machinery and the proxy criterion is read off the tree. (1) **Two clauses
  in `strikerepeat.js`** read `strike`'s own source - that the three lines
  pinning the gait are present and the `Math.abs` mirror read absent, and that
  the killed-body sentence is still carried - and both went **red on both maps**
  naming the moved mechanism in their own words: *"or the mechanism has moved
  and this clause wants rewriting with it"*. H62's string rule working. They
  read a `DRIVER_FILE` constant now instead of a path in two fetches and two
  messages. (2) **`breathcensus.js`'s guard**, which required `animation.js` to
  contribute a proxy, because a discovery that stops seeing `frame` and `strike`
  drops three real members of that census in silence (H53). It is `PROXY_HOME`,
  and it lives in `posecriterion.js` with the rest of the criterion. (3) Prose,
  in `grabslide.js` twice, `look.js` once and `posecriterion.js`'s proxy table
  and two test vectors.
  **And the thing the job nearly shipped having not done.** After the split
  `animation.js` was 309 and the runner still printed **12 modules within 50 of
  600**, the same number as before: `PROXY_HOME` and its comment took eleven
  lines in `breathcensus.js`, which sat at **550**, one line outside the
  cluster, so one module left and another walked in - against a deliverable
  which *is* that number. Moving the constant to `posecriterion.js` (331) was
  the better design anyway and the count is **11**, the first fall since H56.
  **Read the runner's `ceiling:` line after the edit, never the split file's
  `wc -l`.** In TRAPS.md, with the threshold that makes it bite: within 50 of
  600 is **551 and up**, so 550 is outside by one line.
  **The equivalence bar in the entry could not be met as written**, and H74 is
  why: "byte-identical detail lines" is impossible for checks that answer
  differently between two runs of one map on any tree, which ten of these do. So
  the baseline was **both runs of each map** - free from `--details` - and each
  check held against its own spread. **14 of 24 readings identical character for
  character**, including all four strike-driven geometry checks, both
  `strikerepeat.js` clauses and the two source censuses; the other ten already
  drifted and every one landed inside its band, the worst being the plant's
  grab-slide photograph at **6px of movement against a 216px spread of its
  own**. The breath census proves it from the other side: its proxy list reads
  `strikedrive.frame, strikedrive.strike` off the tree over 100 modules where it
  read `animation.frame, animation.strike` over 99 - five names, same
  membership, new address, nothing maintained by hand.
  **Found, for H79**: `the-warden-walks-heavy-and-raises-the-rifle-to-where-it-looks`
  reports 3 leg crossings on the plant's first run and 2 on its second,
  reproducibly on both trees - a *count* disagreeing with itself in a geometry
  check, one crossing from its bar, invisible to `flaky`. H79's entry carries it.
  — done 2026-10-15, `08f5f62`.

- **H80** The thing being inherited was the clock, and the circuit was
  innocent. H74's third verify left `quiesce-says-what-it-does-about-the-ai`
  flaky - one of two yard runs read a Warden that had translated **0.836667m**
  against a bar of 0.000001m and turned **0.0435rad** against 0.05rad - and the
  entry read that as a dependence on what had run before the check, naming the
  patrol **circuit** and the rng stream position at the moment it is drawn as
  what was left to rule out. **Both are innocent, and one grep ruled them
  out**: `initMatch` calls `rng.reseed()`, which zeroes `rngState.calls`, and
  nothing between that and `rng.shuffle(this._circuit)` in `ai.reset()` draws
  from the stream - `createMatchState`, `shade.reset`, `warden.reset` and
  `detection.reset` contain no `rng` reference at all - so the shuffle is
  always a match's first draw and the circuit is a function of the seed alone.
  **The seed is the wall clock.** `deriveSeed()` returns `Date.now() >>> 0`
  when the URL names no `?seed=`, the suite names none, and `initMatch` calls
  it every match: the first probe printed eight successive seeds 1099333811,
  ...812, ...813 with `_circuit[0]` moving with them. Nothing is wrong with
  that - a new match should draw a new patrol order - and it means the asserted
  reading was taken in whichever circuit the clock had just handed it.
  **The census, driven once per seed over 400 seeds a map, has exactly two
  readings:** yard **385/400** at 0.000000m and 1.1333rad against **15/400** at
  **0.836667m and 0.0435rad**; plant **383/400** at 0.000000m and 1.1333rad
  against **17/400** at **0.368476m and 1.1333rad**. In **all 32** of the
  walking readings the circuit's first node is **node 1**, which on both maps is
  the node the Warden's spawn is already facing - a Warden with nothing to turn
  walks. `0.0435rad` is H74's failing detail line to four places, so the
  mechanism is the same reading rather than an inference, and the rate is 3.75%
  a run on the yard and 4.25% on the plant: about one red in seven full
  verifies, against H74's one failure in twelve runs. **And the plant's half had
  never been seen**, at the higher rate, because there the Warden turns the full
  1.1333rad *and* walks and so trips the position bar alone where the yard's
  case trips both - a flake observed on one map is not a one-map flake.
  **The fix is to name the seed, and no bar moved.** Two bars rested on *the
  settle leaves the Warden on its spawn*, true of twenty circuits of twenty-one
  and never established by the check that leaned on it - the A1/A3 shape, with
  the clock as the somebody else - so `whatTheSettleDoes` takes a seed from the
  new `tests/settlecircuit.js`, whose census drives the settle per circuit and
  hands back the first that only turns. 1e-6m and 0.05rad are unchanged and are
  now asserted about a circuit the check chose. **The third bar could not be
  pinned and should not have been**: `wardenSettled` reads the live `quiesce(h)`
  call, which asks for no seed exactly as all thirty callers do, so "on its
  spawn" is **false** of it one run in twenty-four, and a false bar is not fixed
  by pinning what it measures. It asserts instead that the distance is one the
  census **accounts for** - an unaccounted distance being a settle no circuit
  explains, which is what the old bar was really for - and the detail line names
  the node the clock drew and its class.
  **The new check**, `the-settle-is-a-function-of-the-circuit-and-the-clock-draws-the-circuit`,
  holds three things over seeds 1 to 48: that two seeds drawing the same first
  node settle to the same metre and radian, which a wall-clock read or an
  unseeded draw under the settle breaks and nothing else here does; that at
  least one circuit leaves the Warden on its spawn, the premise twelve one-frame
  sites rest on; and that at least one does not, which is the finding and may
  not quietly empty. **Forty-eight** because the first walking circuit is seed
  26 on the yard and **36 on the plant**, so a scan stopping at 32 reports an
  empty class on the plant and calls it clean. It costs 19ms on the yard and
  23ms on the plant, and both censuses read identically to the 400-seed probe.
  **The break**: the walk gate in `ainav.js._followRoute` widened from
  `Math.PI / 3` to `Math.PI`, so the Warden never turns on the spot, reds both
  checks with the sentences they were written for.
  **And the method note, because it is what made this cheap.** The entry handed
  this run a hypothesis and a 28-second reproduction; the reproduction **did not
  reproduce** - the real check eight times in a fresh page passed 8/8, iteration
  0 included - and that was the finding, because a failure that moves with the
  clock does not depend on its predecessor. H74's rule that a before-and-after
  is worth nothing until the quantity's spread is known is the same rule about a
  *reproduction*. The instrument that answered it was a 400-seed scan in
  **205ms**. **H81** is what follows, and **H77 is half answered**: the rng is
  no longer a candidate channel into the pixel band but a confirmed one.
  — done 2026-10-15, `c8d4b0c`.

- **H74** Eleven sites that owe themselves a quiet Warden, and a band nobody
  had measured. H71 counted twelve
  modules that call `quiesce()` and never open a match of their own and asked
  whether a walking Warden could be in their frames; H73 sharpened it to the
  frames each one drives against four of headroom on the plant and seventeen on
  the yard. The unit that answers it is a **site** - the span from one
  `quiesce(h)` call to whichever comes first of the next one, the next
  `registerAutoTest(` and the end of the file - because `visual.js` holds five
  and they differ, while two sites live in exported helpers a registration-only
  reader would never see. **Thirty-one sites in three classes, all derived:**
  **14** step the simulation and then read the framebuffer (and **11 of those 14
  did not say so** - one `initMatch({ ai: false })` line each, with `mode`,
  `role` and `objective` exactly as `quiesce` passes them), **12** grab without
  stepping a frame and are left alone because `lens.grab()` advances nothing, so
  a static Warden cancels out of a toggle difference, and **5** read no frame.
  **Then the eleven were measured rather than argued about, and the measurement
  refused the question.** Run through the real runner on both maps with and
  without the AI, most detail lines moved by a few pixels in a few thousand -
  and read across the **two runs of each map on one tree**, **ten of the eleven
  answer differently anyway**: 19,228 or 19,260 body pixels on the plant, 18,654
  or 18,974 on the yard, a 25m silhouette of 347 or 359, a smoke cloud of
  794,510 or 861,269. HEAD's own `visual.js` and `outline.js`, restored from a
  `cp` snapshot and run twice, give the same band, so **it is old and not a
  regression**, and the mechanism is already written down: the breath advances on
  the **wall clock of the render frame** (H31, H33, H40). So every A/B delta is
  inside that band or comparable to it and **nothing in it is attributable** -
  the first draft of the entry said nine readings moved because of the Warden,
  on one run of each condition, which is the mistake H43's rule exists to
  prevent pointed at the instrument instead of the subject. **One exception, and
  it is the one worth having:** the death camera's killer covers 53,813 /
  53,827 / 53,851 pixels with the AI live, a band of about thirty, and 50,951 /
  50,977 with it off - **2,870 pixels, two orders of magnitude outside the
  band** - because that check resets the Warden 2.5m from the Shade *because it
  wants it in frame* and then steps fifteen frames, valid for four of them.
  **So the rule rests on what a check guarantees and not on its pixel counts**,
  which is where it should have rested: a site that steps the world after a
  quiesce has a Warden in its frame at a position it never states. The drift is
  **H79**, and it matters more than this job did: `flaky` compares **verdicts**,
  so a reading can drift twenty percent and stay green.
  **Displacement off the spawn, horizontal, four passes a map:** plant 0 / 0 / 0
  / 0.025 / 0.222 / 0.465 / 0.699 / 1.148 / 2.356m and yard 0 / 0 / 0 / 0 / 0 /
  0 / 0.083 / 0.560 / 3.000m at 1, 2, 3, 5, 10, 15, 20, 30 and 60 frames; the
  first moving frame read 4, 4, 4, 4 and 17, 17, 17, 17, tighter than H73's own
  probes. A 3D hypot read 0.05m at frame 1 on the yard and 0.000m at frame 5,
  which is the ground snap in `y` and not a body - a displacement about a
  settling body is horizontal or it is noise. The clause is
  `a-check-that-drives-the-world-after-a-quiesce-owns-the-warden` in a **new
  module**, `tests/quiescesites.js`, because the check written inside
  `quiesce.js` put it at **604 lines** and the subject is the other one anyway -
  that file holds the helper's sentence, this one holds its callers. **Two
  self-exclusions a source census needs:** the site pattern is built from
  `HELPER` rather than written as a literal, because `codeOf` strips strings and
  leaves a regex literal where it is, so a pattern spelling `quiesce(h)` is a
  site in its own census - and the first draft's literal `/renderFrame\(/` put
  that identifier in this module's code and reddened
  `every-check-that-poses-a-body-...` with *"quiescesites.js renders a frame"*,
  correctly by its own rule. The names are a list now, which says what is true.
  **H52's seventy minutes paid in two**, because TRAPS.md's recipe - run the four
  censuses as a subset before the verify - was run first. Three breaks, each
  naming its own clause: a line removed names `visual.js:326` and nothing else,
  the driver reader blinded trips its own two vectors and the empty-class
  clause, and the lookbehind removed makes `pixels.js:296` a site.
  — done 2026-10-15, `678722c`.

- **H73** The margin was not a wait, it was a turn. H71 left the Warden sitting
  **0.000m** off its spawn when `quiesce()` returns and explained it as the AI
  being slow to wake - twenty-five frames to start walking against a settle of
  twenty - with a five-frame margin nothing watched. Measured one frame at a
  time, four passes a map: **the AI is awake on the first frame and what it does
  first is turn.** A patrol's first act is to face its first route node, so the
  Warden rotates a flat **0.0567 rad a frame** from frame 1, `state` reading
  `patrol` throughout with no pause timer in it, and translates **nothing** until
  it is round. The angle is map data, so the frames are too: the plant's first
  node is **1.83 rad** off its spawn nose and the body first moves on frame **4
  or 5**, the yard's is **1.13 rad** off and it first moves on frame **17**;
  over the twenty frames the helper settles the Warden turns **1.1333 rad** on
  both maps, twenty times the per-frame rate to the digit, and translates
  **0.000000m**. **So the mechanism is pinned and the margin is not**: an exact
  frame is map data *and* unstable within a map (two probes of the plant read 4
  and 5, the crossing falling near a frame boundary), while what twelve callers
  actually lean on - the yaw moves and the position does not - is exact. Both
  halves asserted in H71's check, neither alone being enough (a body that has
  not moved might be a body nobody is driving; a yaw that moved might belong to
  a Warden already walking), the first moving frame reported per map, and the
  settle count **read off `pixels.js`'s source** so that a helper which grew its
  settle past the turn is driven as it really is - not D70's vacuous shape,
  because the bars are a distance of zero and a turn and only the frame count
  comes from the tree. H71's hand-written `SETTLE_FRAMES = 20` is gone with it,
  which was the copy this job existed to find. Two breaks, each naming its own
  line: a **sixty-frame** settle puts the Warden **1.622576m** into its patrol
  and reds both clauses at once, and the settle driven with the AI off reds the
  turn clause. The docstring now says the mechanism rather than the effect, and
  H71's "five frames" is **three to four on the plant and sixteen on the yard**.
  — done 2026-10-14, `bb82665`.

- **H72** A strike that was shot reports being shot, and the sentence H57
  chased for an afternoon. Every `why` `strike()` reports is about what the body
  did not *do*, and it drives a real Shade through a live match where four
  rounds kill her - so a Shade shot dead in the run-up came back as *"the walk
  never swung a leg (speed 0.0)"*. One question at the top of `done()` asks
  whether the body is still alive, and the report is now *"the Shade was killed
  during the strike (health 0 of 100, ragdolled); the walk did not bring a leg
  furthest forward ..."*, the death first because it is the cause and the
  symptom kept behind it because a dead body may have failed for a second
  reason too. Two wordings - *killed* for a body the ragdoll has, *shot* for one
  with rounds in it and still standing - because a reader given only a health
  number cannot tell which they have. **The death is driven and not waited
  for**: a `sim:step` listener counts twenty steps into the strike and lands a
  round through `combat.applyDamage`, the public door onto the very `_damage`
  the rifle calls, with `combat:death` as the evidence it went through combat
  rather than into a field, in `fresh()`'s match (`ai: false, objective:
  false`) so nothing else shoots and no reinsert revives her, and with god mode
  forced off and put back because `_damage` is a no-op for the Shade while it is
  on. A Warden cannot be asked to kill on cue and a clause that waited for one
  would be flaky on a slower machine, which is the thing H57 was bitten by
  rather than a way to test for it. The control is the half that makes it mean
  anything: the same strike with nobody shooting reaches the walk, leaves her at
  100 of 100 and names no wound. Four breaks, each reverted and each naming its
  own line - the fix reverted, the death **appended** instead of first (red on
  the ordering alone), the health dropped, and the `shot` branch reworded. The
  third of those **found a hole**: one pattern for both wordings stayed green
  while the `killed` half was gutted, because the `shot` half still matched -
  and the `shot` half has **no runtime case in this suite at all**, so both are
  now asked for by name, which is `posecriterion.js`'s rule for a clause about
  something nothing can drive. And one mistake of its own: the first source
  clause asked the module for the *rendered* sentence and went red with the
  sentence sitting there, because a template literal and the string it renders
  are not the same text (H53's class). — done 2026-10-14, `655d513`.

- **H71** The sentence a dozen checks trusted, and the five frames that made it
  harmless. `quiesce()` in `tests/pixels.js` opened *"Put both actors somewhere
  harmless and stop the AI interfering"* and its body asked `initMatch` for
  `ai: true` **twice**, once on the way in and once in the restore - so the one
  helper whose stated job is to take the Warden out of a measurement handed back
  a match with a live one in it, which is what shot the Shade dead in the middle
  of H57's strike. **The entry's second option, taken for a measured reason**:
  at the moment `quiesce` returns the Warden is **0.000m** off its spawn on both
  maps, because the AI takes about twenty-five frames to start walking and this
  settles twenty, so passing `ai: false` would have changed what thirty calls
  measure in exchange for a comment. `tests/quiesce.js` (337) holds the sentence
  against the flag: the flag read off the source as **code**, the sentence
  sliced out of the comment directly above the body and read as **prose**, each
  required to name the other's answer, and the table **keyed by the flag** so
  that flipping the body swaps which reading is demanded. It is the one clause
  in this suite whose subject really is a comment, and the division is
  load-bearing rather than tidy - the corrected sentence names the flag it
  passes, so a reader that kept the prose would count that mention as a third
  flag and read a disagreement as agreement. A banned phrasing is banned
  outright, **negated or not**, because no line-local reader can see a *not* in
  front of a claim. Plus the behavioural half: `aiEnabled` after the call and
  after the restore, and the Warden's own body - 9.9m, 12.7m (plant) and 15.3m
  (yard) over 420 frames with nothing held, against **0.000m and 0.000rad**
  every time in a control match this check starts with `ai: false` itself, moved
  **or** turned because a live AI pauses two to four seconds at every node of
  its circuit and there is no number of frames in which it must have walked.
  Four breaks, each reverted and each naming its own line, the third of them the
  one worth having: both flags flipped with the sentence untouched went red with
  the **`false` row** applied, which is the proof that the table is read off the
  tree rather than reciting today's wording. The entry was wrong about one
  number for the fourth time in this block - three callers is **twenty**, and
  twelve of them name `initMatch` nowhere - which is **H74**; the five-frame
  margin is **H73**. — done 2026-10-14, `e8a2296`.

- **H64** The flag census reads the tree, and the seven flags nobody had
  decided about. `FLAGS` was four runners and twenty-seven flags typed out by
  hand: anything on the list was held against the runner's own source and
  anything off it was invisible. **Both ways it could be wrong, it was.** Five
  of the nine `.mjs` files under `scripts/` were outside the census altogether
  (`watchdog.mjs`, `version.mjs`, `suitereport.mjs`, `args.mjs`,
  `headless.mjs` - the entry named two of them), and seven flags on two
  censused runners were missing from the table, among them the suite's
  `--allow-other-runners`, which is the flag `TRAPS.md` sends every reader of
  an exit-3 refusal to. **All seven were already read through `one(...)`**, so
  every one of them already refused a second value and **no runner's behaviour
  changed** - the tools were right and the list was wrong and nothing could
  tell, which is the argument for this job in one sentence. The page cannot
  list a directory (`/scripts/` is a **404**, measured first), so the runners
  are derived from `package.json`'s own commands plus the `from './x.mjs'`
  graph - **five commands reach all nine files** - and each module's flags from
  its source: `args.<name>`, `args['<name>']`, `scalarArg(args, '<name>')` and
  `one('<name>')`, four patterns because a flag read only through its reader
  never appears as `args.<name>` at all. Read from `said` and not `code`, which
  is H53's division, with `NOT_A_FLAG` holding the four names that look like a
  flag read and are not - `_` for the positionals and `mjs`/`js`/`json`,
  because `from './args.mjs'` is a string and survives there on purpose. Every
  clause is now both ways, and the crawl has an instrument of its own: a graph
  walk that reached no more than its entry points is a hand-written list
  wearing a derivation. **Two clauses were scoped rather than widened** - the
  parser import and the `REFUSED:` sentence are asked of a module that reads a
  command line, because five of the nine read none and demanding it of them
  reds on the day the census grew rather than on the day something broke. Four
  breaks, each reverted and each naming its own clause, including the one the
  entry asked for by name: a flag declared **and** read with neither reader
  touching it. 27 flags across 5 named files to **34 across 9 derived**;
  `tests/args.js` 224 to 361 lines. — done 2026-10-14, `29aee97`.

- **H57** A strike becomes a function of its argument, and the live match
  nobody had declared. `strike`'s `walk` and `sprint` ran to a condition on the
  carried gait phase, so the ground covered getting there was whatever the last
  check to walk a body left behind - 1.167m and 0.217m on one run of the plant,
  0.292m and 0.000m on the next. **The fix inverts the order rather than
  replacing the condition**, and it is D66 that makes it possible: `reset()`
  keeps the drawn gait's phase and snaps the place, so the strike drives until
  the drawn leg is furthest **forward**, resets to the lane, and runs a pinned
  count of frames from a known phase at a known place - 37 at the walk, 27 at
  the sprint, measured to land on the leg's furthest reach, which is what the
  old one promised. Position reads no phase at all, so all twelve states land
  **0.000000000m** apart, on both maps, and `CARRIED` is **empty**.
  **Signed, because the old header was wrong about its own restriction**: the
  `Math.abs` read stopped at whichever half-cycle arrived first, so a walk's
  pose was reproducible only up to a **mirror** - `legL` -0.5626 against
  +0.5626, the same silhouette with the other leg forward, which a 3,000-pixel
  floor against 7,891-9,818px could never catch. Pinning the parity moved every
  walk and sprint gallery frame once, deliberately (**D76**), and moved the
  yard's walk onto the other front eye - the fourth entry in `EYE_MOVES` and
  the first that is not a climb. **The afternoon went on something the entry
  never mentioned.** `strike()` drives a body through a *live* match;
  `strikerepeat.js` was the one of four callers with no match of its own, and
  it runs after `poseeye.js`, whose `quiesce()` restore ends `ai: true`. So
  twenty-four strikes were being driven down a lit lane in front of a hunting
  Warden, and the fifty extra frames of alignment were enough for it to land
  four rounds: `combat:shot/warden`, `impact`, `damage/body`,
  `damage/headshot`, `combat:death` - and the strike reporting *"the sprint did
  not bring a leg furthest forward"*, because a dead body does not walk. It was
  **intermittent on the frame count**, which is the worst way for a check to be
  wrong. Fixed with the line the other three callers already have, per strike;
  the hazard is now in `strike()`'s own contract, and **H71** and **H72** are
  the two jobs it left. Three breaks, and two of them found faults in the new
  check rather than in the tree: an instrument counting off the verdict instead
  of off what was struck, and a "declared but no longer carrying" clause that
  could never fire - removed rather than fixed, because H52 had already
  measured that redding on it reddens a correct build. — done 2026-10-14,
  `e99064c`.

- **H56** The solver's read-only half moves out, and the clause that caught
  what identity could not. `src/physics.js` stood at **600 of 600** - the
  number H63 had been printing on every build's summary - in the swept solver,
  the hottest code in the game and the one module where a behaviour change is
  a rule change. `raycast`, `lineOfSight` and `defaultSightFilter` went out to
  `src/physicsquery.js` (113) and the five scratch vectors to
  `src/physicsscratch.js` (46); `physics.js` is **520**. **Not the shape the
  entry recommended**: free functions taking the world would have been **53**
  edits to call sites through the hot path, so the two went out as a
  **prototype mixin** on F3's model - `Object.assign(CollisionWorld.prototype,
  QUERY)` at the foot of the file - and **not one of the 53 changed**. Both
  method bodies and the scratch literal were diffed **byte-identical** against
  HEAD rather than eyeballed. **The third file is the argument**: the vectors
  are *aliases* the sweep writes too, and a sibling with its own copies would
  be a behaviour change no existing check could see, so
  `the-solvers-read-only-queries-live-next-door-and-share-its-scratch` proves
  the sharing by **driving each half and reading the one exported object
  back** - the swept bounds, the ray's delta, the sight line's normal - rather
  than by grepping an import list. Its live clause came off `npm run probe` in
  **31ms and 10ms** before a line of it was trusted: plant 8/12 drops land
  own-box at 2m with ny 1, 15 blocked and 9 clear agree; yard 12/12 and 12/12.
  **Five breaks, five reds, each naming its own clause - and the fifth was a
  finding.** A dead `raycast()` pasted back into the class body was written as
  the control, expected to leave the identity clause green and be caught by
  the source grep. It did leave identity green, and the **enumerability**
  clause caught it, which the file's own header said it could not:
  `Object.assign` writes through `[[Set]]`, which changes an existing writable
  data property's **value and not its attributes**, so the prototype holds the
  exported function in a slot the class body shaped. The two clauses are not
  redundant and enumerability is the stronger; the header now says so with the
  measurement rather than the reasoning. One self-inflicted scare written down
  because the shape recurs: the proof driver printed `consoleErrors=2` on all
  five breaks, which was `len()` of a `{count, first}` **object** - two keys,
  not two errors - and a number constant across five different breaks was the
  tell. The ceiling line now reads *"11 modules within 50 of 600, nearest
  src/tests/movement.js at 599 (1 left) - of 184 this run loaded"*, a
  different leader with one line of headroom, which is **H70**. — done
  2026-10-13, `553d9a1`.

- **H63** A passing check's number reaches a reader, and the control that was
  a finding. The runner's stderr summary is all a reader of a run sees without
  a flag, and **a passing check's detail is not in the report at all** - so
  H55's ceiling line, the one that says which modules are near the 600
  guidance, reached only a reader who passed `--details`, which every run this
  month happened to do. It is on the summary now, **per run, with no flag**:
  *"ceiling: 12 modules within 50 of 600, nearest src/physics.js at 600 (0
  left) - of 181 this run loaded"*. **The number is the check's own and that
  was free**: `_runOne` already spread a check's result into the report, so an
  extra field had always survived and nothing in the harness changed - only
  the JSDoc, which promised `{pass, detail}` while the spread said otherwise.
  Nothing in the report measures a line, and `suitereport.mjs` quotes **neither
  threshold**, because both arrive inside the object. A new check in
  `runnerguard.js` - no new module, so no new row in four censuses, measured -
  holds the chain in five clauses, the load-bearing one being that the check's
  **prose and its object agree on all seven numbers**, parsed back out of its
  own detail line: one measurement rendered twice, and nothing else in the
  suite could say they had stopped agreeing. **Five breaks, five reds - and the
  one meant to be a control was a finding, which is the second run in a row.**
  The clause grepped the per-run loop for the substring `run.ceiling`, and a
  break reading `run.ceilingButNotRead` printed nothing and **passed**: one
  name contains the other, which is H61's finding one job later in a different
  currency. Fixed with the idiom the module already had - `GUARD` and
  `positionreads.js`'s `snapper` hold **named expressions**, not names - so
  `PRINTS_THE_CLUSTER` holds the whole shape and the break reds. Measured and
  contrary to the entry: **both maps report 181 and an identical cluster**, so
  the per-run line prints the same sentence twice today and the shape is for
  the day they diverge. Stated rather than papered over: `suitereport.mjs`
  reads files, so the page cannot import and run it, and three of the five
  clauses are readings of text. `donedef.js` 568 to 587, `runnerguard.js` 252
  to 438, the cluster still twelve. And **an hour lost to reverting a break
  with `git checkout --`**, which reverts to HEAD and threw away the
  uncommitted job, so four breaks ran against a tree that had lost the work
  they tested - recovered from the scratchpad patch scripts, and `TRAPS.md`
  gains the hazard, the remedy and the lesson that a break must red for **its
  own** clause. — done 2026-10-13, `a706543`.

- **H62** A census right by luck, and the two string reads nobody had counted.
  H53 gave this project two source readers and a rule about naming them, and
  left the position census asking both its questions through the weaker one:
  `codeOf` takes comments **and** quoted strings out, `uncommented` takes only
  comments. The documented reason covers two clauses of seventeen - two entries
  are held against the *wording* of a reported problem and a string-stripping
  reader cannot see one - and does not cover **membership**, which asks what a
  module *does*. **The probe came first and its answer is the finding: both
  readers put the same fifteen modules in the census.** None joins, none
  leaves, every `reads`, `control` and `snapper` pattern still matches as code,
  so the defect was real in principle with **no member on this tree** - the
  criterion moved and the census did not, which is H61's shape one run later.
  **What the entry had wrong is where the strings are**: there is no third
  prose *entry*, there are two prose entries and two **clauses**, each of which
  would have broken on the obvious move - a check's own `id: '...'` (all seven
  of `presentation.js`'s vanish under `codeOf`, so the `frozen` slice is never
  cut) and `combat:death` (vanishes, turning a held `ragdoll` proof into a
  reported problem). So membership and every expression pattern read `codeOf`;
  an entry whose evidence is prose carries a **`says`** field, the field name
  being the declaration; the two clause-level string reads keep `uncommented`
  and say at the line why the strong reader is blind to them. The `frozen`
  proof **cuts with one reader and tests with the other**. **The one clause
  whose arithmetic had to change is the `ragdoll` ordering**: it compared two
  character offsets into one string, which stop being comparable once the two
  ends come from two reads, and now compares two **line numbers** - both
  readers are line-local and neither drops a line, measured (`deathcam.js` 238
  lines raw, uncommented and as code; `visual.js` 515). The instrument is
  **three** questions, not two, and `readerProblems` now takes the reader it is
  instrumenting (defaulting to the strong one, so all four callers before H62
  are untouched): `codeOf` must see a real read and miss one named in a string
  or a comment, `uncommented` must see a reported problem's wording and still
  miss a comment quoting it, and **the same wording read as code must come back
  as nothing** - H53's hand measurement as a clause. All three red when the
  readers are swapped. Found by auditing rather than probing, and the first
  would have shipped a **false red**: `entry.snapper.test(source)` was the use
  site the two readings missed, and a regex put to `{ code, said }` tests
  `"[object Object]"`, so both `snaps` entries would have reported a module
  that had not changed. `readerProblems` has **four** callers and the record
  said three (`posecriterion.js`, one run old). Found in passing:
  `benchlist.js` names the weak reader `code` - **H68**. `positioncensus.js`
  **547 to 593** and the cluster back to twelve, the argument's home being the
  sibling (`positionreads.js` 279 to 368) - **H69**. And the **gate was
  compromised**, the third occurrence of a trap `TRAPS.md` records twice: the
  background gate was read past and the job written beside it, so its verdict
  was about a tree that half existed and was **not read** - the base's proof is
  H61's VERIFY, which step 8 says stands as this job's gate anyway - and the
  runner was killed by hand, because `TaskStop` takes the `npm` wrapper and
  `suite.mjs` carries on. — done 2026-10-13, `b3cda3d`.

- **H61** A name in a regex became a set the tree decides, and there were
  five of them. The breath census's membership rule was *"calls `updateVisual`,
  or `animation.js`'s `strike`"* - H53's fix for a criterion it had found wrong
  in **both** directions, and honest about today while silent about tomorrow: a
  second helper that drove a frame on a caller's behalf would put its callers in
  the census by accident or out of it by accident, and nothing would say so. The
  proxy set is now read off the tree: **every module under `src/tests/` that
  exports a function whose own code reaches `updateVisual`**, with the module
  list from Resource Timing (`donedef.js`'s rule - the modules that actually
  ran, never a guess at the import graph), which is the half that covers
  **helpers**, and a proxy is exactly the kind of module that registers no check
  of its own. **The reading is the finding: five names in three modules where
  the entry said one in one** - `animation.frame`, `animation.strike`,
  `look.photograph`, `look.photographPose`, `positionreads.draw` - and
  **membership did not move**, because every caller of all five already calls
  `updateVisual` or `strike` in its own code. So the criterion changed and the
  census did not, which is the right kind of change: it buys nothing today and
  it cannot be wrong tomorrow. The entry's own example of a second proxy,
  `figure.js`'s `standAndEyes`, **is not one** - every `updateVisual` in that
  module is inside its `register` - which is the case a hand-written list gets
  wrong in the other direction. `register` is exempt by name and **break D
  shows why**: without it `engine.js` and `boot.js` join the census by accident.
  `posecriterion.js` (313) is the criterion, its discovery, seven source cases
  for the proxy it does not have yet, and both reader tables; `breathcensus.js`
  **shrank 569 to 550** and the 600-line cluster went twelve to eleven. Five
  breaks, five reds - and **the fifth was meant to be a control and was a
  finding**: dropping the lookbehind that makes a proxy call a free call left
  the census green with `lens.draw(` and `drawCalls(`, so two **code** cases
  joined `READER_IGNORES` and `sourcetext.js` says an ignore may be code naming
  something that is not the call. Found in passing: the page makes **250
  requests** against a Resource Timing buffer whose default size is 250, which
  three censuses read and nothing raises - **H67**. — done 2026-10-11, `6a791e8`.

- **H54** The shape the total had none of, and a new low on the ratio. D74
  refused a floor on the audio device's `fed` ratio because **a total has no
  shape** - 0.57 is this machine losing seconds a frame at a time, 0.28 is a
  device that stopped once and stayed stopped, and 0.28 is also a healthy
  device on a machine twice as loaded. The journal now keeps the **longest wall
  interval across which `currentTime` is known not to have moved**, where it
  started and how many marks fell inside it, sampled once a frame from
  `AudioSystem.step()`. **The whole of the design is one decision about what a
  mark can prove**: two marks reading the same clock prove it did not move
  between them, a mark reading a larger one proves only that the device was fed
  somewhere in the gap - so a stretch closes at the **last stale mark**, never
  at the mark that saw it move, and a gap with no unmoved mark in it is a
  stretch of zero. That is load-bearing rather than fussy, because the rAF loop
  drives no frames under the suite (F4): the probe measured a **265-second**
  gap while the pipeline tail drained and the honest arithmetic charged the
  device none of it. **Four full-run readings, every one `many-stretches`**,
  concentration **0.0002 to 0.0026** against the 1.00 a device that died must
  read - so this machine's 42-48% loss is thousands of sub-frame stalls and the
  worst single stretch in any of it is **2.211s**. The pair separates all four
  of D74's cases and `CLOCK_CASES` is now **twenty-seven**. **The floor is
  still not written and the reason moved from shape to coverage** (191 and 652
  marks, widest gap 167-275s); D74 carries the answer and **H66** is the job.
  Found on the way: **`fed` 0.5225**, a new low under H35's 0.5665, which puts
  0.45 at 1.16x under the lowest healthy reading where D74 said 1.26x - more
  data made that floor worse, not better. And the *import* order in
  `tests/index.js` is not the registration order, which cost two subset runs
  and is **H65**. Five breaks, five reds, three in the suite and two against
  the live table. — done 2026-10-11, `85acd36`.

- **H58** A runner that drops an argument it was given, and the parser
  nobody could test. `npm run shot -- --pose mantle --pose pullup` wrote the
  pull-up and printed *"1 poses"* while doing it, on both maps: `parseArgs`
  did `out[key] = next`, so a repeated flag kept the last value and the
  earlier one was gone before `listArg` ever saw it. **The queue's "one call
  changed" was the one thing it was not** - the repair is in the parser. Two
  ways to read a flag now, chosen at the line: `listArg` for one that may
  repeat, `scalarArg` for one that takes a single value and **refuses** a
  second, printing `<runner>: REFUSED: --runs was given 2 times (1, 2)` and
  exiting 2 - a bad command line is the runner failing to run, not a red
  check (1) and not H45's refusal to measure (3). Twenty-seven flags across
  four runners, every one decided about. **And there were two parsers**,
  one in `headless.mjs` and one inside `suite.mjs` under a header asking for
  the two to be kept in step - which they were not: one kept positionals and
  the other discarded them. Both import `scripts/args.mjs` now, the one
  module in `scripts/` with no node builtin in it, which is what lets
  `tests/args.js` **import the parser and test the behaviour** where
  `runnerguard.js` can only read source. Ten cases, four giving a flag
  twice, with their own instrument: fewer than two repeats in the table is
  red. Five breaks, five reds, the first restoring the original defect.
  Found on the way: `benchlist.js` asserted `bench.mjs`'s exact spelling of
  a read this job changed (H46's lesson, caught by grepping every test for a
  quoted runner expression), and carried a **fifth** copy of the comment
  stripper H53 collapsed four of. D75's six frames are unblocked and
  `PLAYTEST.md`'s three commands are one. Follow-up H64, because the flag
  census is written down by hand. — done 2026-10-11, `48ca405`.
- **H55** A number beside an identical number does not look like a warning.
  The ceiling check printed *"the largest outside src/config.js is
  src/physics.js at 600 lines (guidance 600)"* and had printed exactly that
  for weeks, in a detail line every run with `--details` writes down - the
  measurement right and the report unreadable. **H53, one job earlier in the
  same run, is the cost**: it wrote `tests/breathcensus.js` up to exactly 600
  and learned it from `wc -l`. The line is now the **headroom** as its own
  number and the nearest three rather than the leader, 220 characters of the
  runner's 400: *"179 modules loaded; 12 within 50 of the 600 guidance,
  nearest 3: src/physics.js 600 (0 left), src/tests/movement.js 599 (1 left),
  src/systems/combat.js 593 (7 left)"*. The guidance stays 600 and the
  verdict stays "over 600 is red" (D71). **And the cluster is twelve, where
  this entry and HANDOFF both said three** - twelve of 179 modules inside
  fifty lines of the ceiling, six of them under `src/tests/`, which is the
  number H56 is really about and was on no record anywhere. Three clauses
  hold the report honest: the arithmetic, the nearest-first order, and that a
  module **already over** the guidance is inside the cluster rather than off
  the far side of it - the last being the mistake a band written as a
  distance invites, `Math.abs(600 - lines) <= 50`, which looks right and
  hides the only files that matter. Four breaks, the fourth a control that
  pads a file over the line with the band correct and shows the cluster
  clause staying silent. Follow-up H63, because a passing check's detail is
  not in the report at all. — done 2026-10-11, `7295313`.
- **H53** Two censuses decided membership by grepping prose, and the
  stripped read was half the repair. Both read the **raw** text of every
  module, so a comment naming the identifier enrolled it: H35, H47 and H52
  each paid for that, the last with a seventy-minute verify. A probe over
  the live tree before anything was written found the other half - the
  stripped read dropped `poseeye.js`, `strikerepeat.js` and
  `positioncensus.js`, every one of which poses all twelve strike states
  through `animation.js`'s `strike` and calls `updateVisual` nowhere in its
  own code, so each had been in the census by its comments alone. So the
  criterion is the call **or the one proxy that makes it for you**, and the
  membership under both together is 15/15, 13/13 and 6/6 against the raw
  read: narrower, and the same answer. `tests/sourcetext.js` owns what were
  four copies of the stripper in two strengths - `codeOf` (comments and
  strings out) and `uncommented` (comments only, for a clause whose evidence
  **is** a string) - plus `readerProblems`, the instrument both censuses run
  before trusting themselves. H47's workaround is out of `tests/deathcam.js`
  and that file is the live proof: two sentences naming both calls, code
  calling neither, in neither census. Two holes in a stripped read are now
  documented and one of them cost a subset run - a `${...}` is kept because
  an interpolation is code, and a module **path** cannot be seen at all,
  because a path is a string. Five breaks, five reds. Follow-ups H61, H62.
  — done 2026-10-11, `9911b18`.
- **H52** A strike is reproducible in its pose and not in its place, and
  which states that is true of. H46's own control caught two `sprint`
  photographs being of capsules **0.975m apart**; the carried quantity is
  `_animTime`, the drawn gait's phase, advanced inside `updateVisual` by the
  ground covered and **deliberately not** cleared by `reset()` - D66, with a
  clause in `breathcensus.js` holding that refusal, walked forty frames first
  so that "reset did not move it" is not `0 === 0`. So the obvious fix was
  closed before it was tried: zeroing the phase reds a shipped clause that is
  a decision written down, which makes it a change to the game's reset rather
  than a line in a test-side job. The restriction is named instead, in
  `animation.js`'s header, with the 0.975m and the D66 reference - **and the
  half a comment cannot do is a census**:
  `a-strike-of-a-state-puts-the-capsule-in-the-same-place-twice-except-where-the-gait-is-carried`
  strikes all twelve states twice every run and asserts the undeclared ones
  to **1e-9**. Two states a reader would have declared are not in the set and
  measuring was the only way to know: the **climbs** are reproducible because
  their position is a function of a probed ledge, and the **slide** reads no
  phase at all - declared on the argument, measured at 0.000m, taken out. The
  spread is reported and never asserted, which was also measured: two runs of
  the plant inside one pass read walk 1.167m / sprint 0.217m and then walk
  0.292m / **sprint 0.000m**, so a clause reddening when a declared state
  reproduced would have reddened a correct build - caught by running the
  subset twice before the verify. The set is held stale-proof from the
  mechanism instead, reading `strike`'s own peak-detection line out of source.
  The look is **D75**: the eye a climb is photographed from, Provisional, six
  PNGs named, `decided:` left empty on purpose, `photographHere` untouched.
  **Found: H57** (the real fix, M, and it has to re-measure look.js's floors
  because H33 found the phase moves a walk silhouette 24%), **H58** (`npm run
  shot` takes the last `--pose` and drops the rest, saying "1 poses") and
  **H59** (a strike's *success* is not a function of its argument either -
  crouch and slide failed to reach on one plant run in four).
  — commit `7de81bc`

- **H51** The Section 14 recipes come out of `audio.js`, and the file at
  exactly 600 that nobody read. `systems/audio.js` stood at 589 of the 600
  the ceiling check allows, with H35 having spent three of the eleven left,
  so the next job to touch it would have found out mid-verify - the thing
  H42, H43 and H44 each avoided by splitting early, and this is the fourth.
  `AudioSystem.BUILDERS` was the seam the queue named and it cut clean: a
  recipe is called as `builder.call(audioSystem, position)` from three
  sites, so it reaches nothing but `this._noiseBurst()`, `this._tone()` and
  its own row of `CONFIG.audio`. The 142 lines moved **verbatim**, diffed
  against HEAD rather than eyeballed, into `src/systems/audiosounds.js`
  (184 with its header); `audio.js` is **450**; the table keeps its name
  (`AudioSystem.BUILDERS = SOUND_BUILDERS`) so the three call sites and
  `tests/audio.js`'s `Object.keys(audio._builders)` are untouched. The
  seam is **asserted** rather than left to hold itself, in
  `one-module-owns-the-audio-device-...` because that is already the check
  deciding which module may do what with the audio graph: every recipe the
  live system answers to is declared in `audiosounds.js`, none in
  `audio.js`, and `audio.js` reaches the table through an import - written
  against the live enumeration, so a seventeenth sound is covered the day
  it is written, and carrying its own instrument clause. Proved by planting
  a `plantBeep` back into `audio.js`, which reds it by name. **Found:**
  `src/physics.js` is at **exactly 600**, with `tests/movement.js` at 599
  and `systems/combat.js` at 593 - zero headroom where audio.js had eleven,
  and the gate's own detail line has been printing it at every run because
  a 600 beside a 600 does not read as a warning. **H55** (S) makes the line
  report headroom and the nearest three; **H56** (M) splits physics.js, and
  names the two seams and the re-export mechanism already in the file.
  — commit `72cabaa`

- **H50** The floor that cannot be written, and the word a census could not
  count. The queue asked whether the audio device's `fed` ratio - the share
  of a run its own clock gained, which H35 measured at 0.5665 on a plant
  run with the context reading `running` throughout - can carry an honest
  floor, and said seven readings were enough to write one from. Fifteen
  exist now - eleven when the clause was written and four more from this
  job's own verify - every one a solo suite run, every one between 0.5665
  and 0.7481, windows 533.5s to 2,007.9s, and the answer is **no** (D74), on a sharper
  objection than the one the queue expected: **a total has no shape.** 0.28
  is a device that stopped once and stayed stopped, and 0.28 is also a
  healthy device on a machine twice as loaded, so a line at 0.45 divides
  *machines* rather than *faults* - and the solo spread is already 32% wide
  with nothing attributed, putting 0.45 at 1.26x under the lowest healthy
  reading, against a false red that costs a whole run. **What is asserted
  instead is the sign**: over a window of at least 30s the clock moved at
  all, which catches a device that played nothing and stays quiet about one
  merely starved. `readDeviceClock()` holds it and `CLOCK_CASES` runs it
  over **eighteen** readings - the eleven real ones, the halfway stop
  (green on purpose, so a later floor turns a row red and lands on D74), a
  device fed for one buffer of a quarter-hour run, and a dead one at and
  either side of the window. **And that made the second half bite**: the
  audio device's entry in H41's clock census moved `reported` to **`sign`**,
  the census's first `sign` entry in `CLOCKED`, where `sign` was counted as
  `READS.filter(...)` because the word was documented over `READS` alone -
  so the detail line would have said nine clauses of ten with nothing red.
  The four words moved up into one `VERDICTS` constant, every verdict is
  counted over both groups, and **the tally must add up**, which is the
  clause that would fail if this job were reverted. Found in passing: the
  census was miscounting itself in prose, "nine clauses in eight modules"
  against ten in nine, corrected here and in `HANDOFF.md`. **H54** is the
  measurement that would make D74's floor writable.
  — commit `d7d9848`

- **H47** The death camera's clause reads the body it could actually move.
  `death-camera-watches-the-killer`'s *"free-look moved the body"* clause
  read `shade.mesh.position` across a free-look, and H43 found that nothing
  in that check advances the position chase - so the drawn body was frozen
  for the whole of it and the clause could only catch a write that went
  straight to the mesh transform. A free-look that walked the **capsule** a
  metre passed it. It reads both now: the capsule, which is what the camera
  is actually holding and what a cinematic writing back through it would
  move, and the mesh, kept as the direct-write guard the clause was named
  for. **Proved by walking the corpse**: `deathCam.step()` was made to move
  the capsule 0.75m and the check went red naming the distance - with **no
  complaint from the mesh clause in the same report**, which is H43's
  finding demonstrated rather than argued. The census entry moved from proof
  `frozen` to proof **`ragdoll`**, the stronger reason and always the true
  one: `combat:death` hands the mesh to the ragdoll forty lines before the
  read and a ragdolled `updateVisual` returns before writing position, which
  holds even if somebody adds a frame to the check where `frozen` would
  quietly stop holding. `presentation.js` is the only module under `frozen`
  now and the clause that holds it still does, and
  `positioncensus.js`'s header no longer claims a hole it no longer has.
  — commit `b008641`

- **H46** The chase moves three eyes, and all three are climbs. H43 left
  the question: the eye a pose is photographed from is the first of six
  candidates `isClear` and `lineOfSight` both accept, and both are asked
  about a point placed off a body up to 0.794m from where the capsule is,
  so the lag can change which eye is picked and what occludes the body from
  it. **It does.** The plant's `vault` (0.43m, `front-left` where the
  capsule says `front-right`), the yard's `mantle` (0.40m, `right` against
  `front-right`) and `pullup` (0.49m, `left` against `front-left`); nine of
  twelve states agree on both maps, and the three that move are **climbs**,
  which is where the body is up against something for a candidate eye to be
  inside. Proved causal rather than coincident: snap the chase and `vault`'s
  eye stops moving. Held as a census keyed by map, on
  `positioncensus.js`'s model - a state joining reds, a declared state that
  stops moving reds - because choosing off the drawn body is *correct* for a
  photograph of the drawn body and what the flip costs is the angle; **H52**
  is the fix on Josh's word. **The queue's method was built and does not
  work**, measured twice: settling 150 frames of `updateVisual` also
  advances the breath, so `landing` covered 9,451 pixels shipped and 9,996
  settled, 5.77% apart from the same eye and none of it occlusion; and two
  strikes of `sprint` are of capsules 0.975m apart, so two photographs are
  never two frames of one moment (**H52** again). The sound instrument asks
  the geometry once, through `look.js`'s own `chooseEye` exported rather
  than copied, for all twelve states rather than the three the queue named -
  and `vault` is not one of the three. `photographPose` has the `settle`
  option the queue asked for anyway, defaulting to zero so `npm run shot` is
  unchanged. One hour lost and one `TRAPS.md` entry bought: `position` is a
  capsule centre and `mesh.position` is feet, so subtracting them adds
  half a height to every gap - it read `hang` at 0.94m against H43's 0.014m
  and invented two eye moves - and it was caught only because the new
  readings were held against H43's table, which they now match to the
  millimetre on both maps.
  — commit `9974109`

- **H35** The device answers for itself, and it is being starved. The job
  was a reading: three cold gates' console-error counts, then close the
  `AudioContext` device error or name what to look at next. **Six** cold
  gates are on the record and every one reads 0 (H11, H38, H36, H42, H43,
  this run's), against the error at **3 of 36 runs** — and the clean runs
  are no longer concentrated anywhere, so the warming-machine hypothesis
  did not hold up: it was a story about where three occurrences sat, and
  nine clean end-of-session runs in one session dissolved the pattern
  under it. Not closed either. What the queue told the job to weigh third
  was the **device**, which had nothing on the record at all, and that is
  what was built: `systems/audiodevice.js` (124) keeps a journal from the
  unlock — every `statechange` with its millisecond, any `error` event, the
  rate it opened at, its own clock — and `tests/audiodevice.js` (173) reads
  it late in the run. **The reading is the finding**: the device clock
  gained 461.6s of 814.7s on a full plant run, so the output device went
  **unrendered for 353.1s, 43% of the page**, with the context reading
  `running` throughout and no error event — against 0.8s lost on a
  16.5-second subset, so it accumulates and is starvation, not a startup
  offset. This machine does not feed its audio device while the suite
  rasterises on four pinned cores, which fits every property of the error
  (intermittent, no stack, mid-run, invisible to code, never in a cold
  gate's first seconds). The ratio is **reported and never judged** for
  D71's reason (D73; H50 sets a floor if one can be set honestly); the
  four clauses that decide the check touch no duration — one context, the
  state `running`, the rate it opened at, no state nobody asked for.
  Four breaks, each naming its own line, including the **count
  `audiocontext.js`'s own header says a browser test cannot take** (it can
  now: the one module allowed to name the constructor counts what it
  builds) and a journal catching a device that went away for 875ms and came
  back while the state at read time was `running`. H41's clock census went
  red on the new module and was right to; the entry is `reported` and the
  wall-clock half of the ratio moved into the check so the one
  `performance.now()` sits beside the clause it feeds.
  — commit `383dddc`

- **H45** The gate refuses rather than warns, and exit 3 is a third kind of
  morning. `npm run bench` has refused to run beside a suite since H11 with
  the right argument; the suite had the same exposure and only warned, and
  **the warning was read past twice** — H41's gate took 2,215,508ms against
  the 1,105,958ms of the four runs before it, on the same tree with the same
  instrument, with `auto` calling for `low` off a 10.30ms probe where this
  machine reads 5-7ms. `scripts/suite.mjs` now refuses before it launches
  anything and exits **3**, naming the other pid, `taskkill` **and**
  `Stop-Process` (H41 found the first is not refused to a scheduled session,
  which `TRAPS.md` had wrong), and `--allow-other-runners`. **Exit 3 is the
  argued part**: 1 is red, 2 is a crash, a refusal is neither, and a
  scheduled session reads a code before it reads anything else. With the flag
  it warns, proceeds, and the report carries `besideOtherRunners` beside
  `otherRunners`. The distinction it rests on: a **verdict** is honest beside
  another runner (a draw-call count is the same number on a busy machine), no
  **timing** is, and the report is full of them. **Proved by starting one**:
  refused at pid 14004 with exit 3 before a browser existed, and the same
  command with the flag came back exit 0 with the warning, the summary's
  `OTHER RUNNERS ALIVE` line and `besideOtherRunners: true`.
  `tests/runnerguard.js` (252) holds the mechanism where it lives, the way
  `benchlist.js` holds `bench.mjs`'s — the page has no processes and the
  module says so rather than pretending: the exit is an exit and not a
  warning, it names the pid and the flag, the code is 3, `ALLOW_OTHER_RUNNERS`
  is read **exactly twice** so a third reader is a second way past it,
  `package.json` does not carry the flag, `bench.mjs` still refuses so the
  pair cannot drift, `otherRunners()` still looks for `suite.mjs` at all, and
  `TRAPS.md` names the flag. Every grep reads the source with its comments
  stripped (H41's rule, H43's bite). Three breaks, each naming its own line —
  including the exact second-way-past this is written against, making
  `otherRunners()` itself conditional on the flag. One inconsistency named
  and left: the bench refuses with 2 where the suite now refuses with 3.
  — commit `0de451e`

- **H44** The grab's slide, and the shape the queue had wrong. The entry
  carried H40's numbers — the drawn body 0.80m low one frame in, 0.20m at a
  tenth of a second — and those describe an **instantaneous** metre of
  displacement, which is how H40 produced one. A real grab carries the
  capsule up over its move, so the drawn body falls further behind **while
  the climb is happening** and only then catches up: 0.16m at frame 1, a peak
  of **0.46m (plant) and 0.42m (yard) at frame 7**, under 0.15m by frame 15,
  1.5mm at 45. The Shade is 1.8m, so the peak is a quarter of her height, and
  the `hang` state arrives at frame 11 with 0.28m still to close. **Two real
  arguments, so it is D72 and not a fix**: every camera that follows her is
  derived from the same `_smoothPosition`, so the body holds its place on
  screen — but the gloves carry the lag too, so the hands drawn gripping the
  lip are up to 0.46m under it, against the 0.15m `hang.js` enforces settled.
  `tests/grabslide.js` (342) is the instrument and the check: whole frames of
  the real loop (`stepFrames` draws nothing and a draw steps nothing, which
  is H43's census in a second currency), five pinned frames within 0.08m, the
  **shape** held as well as the sizes because four numbers would pass a
  plateau, the arrival read at the chase's own settle, and `shot.mjs`'s
  source read for the viewer `PLAYTEST.md` sends a human to.
  `scripts/shot.mjs --slide` writes fifteen PNGs; `photographHere()` was
  split out of `photographPose` so a sequence can be photographed mid-flight,
  which is the seam H46 wants too. Two breaks, each naming its own line — and
  the smoothing break instructively does **not** red frame 1, because that
  frame's drop is the capsule's own travel. — commit `31c0b1e`

- **H43** The drawn body arrives after the capsule, and the census of who
  reads it on the way. `tests/positioncensus.js` (538) and its table and
  instruments `tests/positionreads.js` (247). Criterion a grep for three
  expressions, held both ways off the registrar's import list. **Twelve
  modules: three handle the chase, one measured, eight out of reach by six
  proofs**, each proof proved by a mechanism *and* a per-entry half. The big
  structural fact: `updateVisual` runs only from `main.js`'s frame or a
  `reset()` that snaps, and `stepFrames()` renders nothing — measured, sixty
  steps move the drawn body **0.000000000m** with a metre of gap open where
  ninety drawn frames close that metre to 1e-9 of the law's own prediction.
  `look.js` is the one read inside the band and all twelve states it
  photographs are open, worst `landing` **0.794m**, the moving states deeper
  than the climbs and nine of twelve rows identical on both maps; it passes
  on an argument held against its source (eye and focus are offsets from the
  same read) and the residual is **H46**. The Warden was chasing on its own
  copy of the law and `agentvisual.js` carried a third for the camera
  pull-out; the law is `pose.js`'s now, no behaviour changed. One hole
  reported rather than fixed (**H47**). Seven breaks, each naming its own
  line; two self-inflicted finds (a census grepping for a banned expression
  found it in the comment saying it used to be there; the ragdoll clause's
  control caught the instrument). Split at 672 of 600. — commit `b31428a`

- **H42** The bench asks for nine samples and nothing proves it got them. Built
  as the bench's **fourth honesty clause**: `sampleSummary()` in the new
  `tests/viewpointsamples.js` owns the two sentences the sweep has ever written,
  `scripts/bench.mjs` reads the count back out of each check's detail line with
  one pattern, stores `{id, asked, leanest}` per scene, and ends **non-zero**
  naming the scene, the check, what it asked and what it got — the verdict taken
  before the run record so `ok` in the file and the exit code cannot disagree,
  and no check id in that code, so the clause cannot drift from the list the
  gate dropped. **A judgement about the count and never about the ms.** Proved
  from both ends: `--samples 2` exits 1 naming `plant medium ... asked 2 ...
  came back on 2, under the 5`, and the flag exists for exactly that, because a
  card that always affords nine cannot show the clause firing; without it, 92
  viewpoints, **828 timed draws, `median of 9-9`**, exit 0, and a full bench of
  **12 readings with `asked 9 / leanest 9` in all six scenes**. The page holds
  the reader, which is the half a regex over somebody else's prose cannot do
  for itself: `the-bench-only-list-holds-only-checks-the-bench-itself-runs`
  lifts the pattern out of `bench.mjs`'s source, compiles it here and requires
  the right count out of both forms at 1, 4, 5 and 9, plus that the floor is the
  page's constant and not a second five. **One exported line took `soak.js` to
  589 of 600**, so the sampling statistics moved out whole into
  `tests/viewpointsamples.js` (134), taking soak.js to **478** — and because
  that module has no imports, node and the browser read the same file, so the
  floor and the default are imported by `bench.mjs` rather than copied and
  `benchlist.js`'s duplicate five became an import. Two self-inflicted finds
  written up: the **400-character cut** hid H42's own sentence in its own
  detail line (403 → rebuilt at 384, `SPIKE_MS` named once), and `asking` doing
  two jobs leaked `viewpointSamples=${SAMPLES}` into a sentence a human reads.
  The reader reaches back to H36's wording and no further, measured: 10-08 gives
  7 counts all 9, 10-07 gives none because at `e95fe4b` the sweep still timed
  one draw and said so by saying nothing.
  Done 2026-10-09, commit `f0ba7b5`.
- **H41** Which other checks time something on this renderer, and do any of
  them assert on it. **Nine clauses in eight modules read a duration and two
  put a verdict on the size of one.** One was already resolved the other way —
  the 92-viewpoint sweep is bench-only with a hardware reason since H11, so the
  gate drops its verdict — and the other is the one the queue predicted:
  `frame-budget-under-the-check-29-load` timed 180 frames of the check-29
  load and asserted their median against half the frame budget **at every gate
  since F5**, 3.10ms against an 8.33ms ceiling, 2.7x clear of a ceiling on a
  number that leaves out the 610-761ms a queued frame really costs here.
  **Branch two taken, not branch one**: making the whole check bench-only would
  have dropped its four clock-free clauses off the gate as well (the load
  assembling, Section 15's caps, the pools, the runtime assertions), which is a
  loosening and buys nothing. So the clock stops setting the verdict and says
  so at the line, and the verdict moves to the runner whose clock can price a
  draw — `npm run bench` refuses software outright and now asks for
  `?timedVerdict=1`, the second thing in the repo that one URL asks and the
  gate's does not. That is H36's lesson in a second currency: a sample count
  that must be affordable is declared by whoever is measuring, and a verdict
  that needs a trustworthy clock is declared by the runner that has one —
  neither is sniffed from inside the page. `tests/timedrenders.js` holds the
  census both ways, every entry's proof, the reader's default of off, the two
  runners' two URLs, and **the measurement the rule rests on**: drain, time one
  frame, drain again. Four findings: **H45** (the gate is not refused beside
  another runner and this run's own plant gate went 2,215s against 1,105s
  because of one), and three corrections written up in the entry.
  Done 2026-10-09, commit `76c6e50`.
- **H40** Two clauses read the same hands at two different moments, and the
  slow ease was never the pose. H38 left a finding: the shipped glove clause
  reads `|gloveY - lip|` thirty frames after a grab, which its probe of the
  settle put *inside* the pose ease, so the clause was bounding the tail of the
  arm's swing rather than the hang. **The premise is right and its mechanism is
  wrong**, and this job's own first answer was wrong the same way. Measured:
  the pose ease is innocent — `torso.y - (baseY + lift)` against the live
  `_breathTime` is 0.0006m at frame 30 and 0.0006m at frame 150, the arm's error
  against `HANG_ARM_ANGLE` is 9.6e-8 rad by frame 30, and `POSE_BLEND` is 0.2s,
  twelve frames to 99.9%. What was still moving is the ease nobody had named:
  `updateVisual` lerps **`_smoothPosition` toward the capsule** at 0.1423 a
  frame, **45 frames** to 99.9%, and a grab lifts the capsule a metre — so at
  frame 30 the drawn body is **9.3mm (plant) / 8.3mm (yard)** below where it is
  going. That is the centimetre H33's band sat below H38's, and it is why 150
  frames was right all along. Option 1 taken: `SETTLE_FRAMES` is 150,
  `SWEEP_SETTLE_FRAMES` is gone, both clauses read the same position in the same
  state of arrival, and the count is argued from the **slower** of the two eases
  (3.3 of 45) with `positionSmoothing()` exported so the check holds the law and
  not a copy of its answer. Option 2 refused with a number: the glove is 2.19m
  off the lip at the grab and the worst excursion in the first thirty frames is
  **14.6x the tolerance**, so a bound on the transition would have to be 2.2m.
  `the-hang-pose-has-arrived-before-the-glove-is-read` holds the relation, a
  control asserted before the settle, the arrival watched frame by frame, and
  the pose cleared rather than assumed — **four breaks**, each naming its own
  line, including H38's own mis-subtraction reproduced on demand at **0.03999m**
  against a breath depth of 0.04m. Two follow-ups queued: **H43** (the census of
  world-position reads inside the chase) and **H44** (whether the slide is
  visible, which is a look and so Josh's).
  Done 2026-10-08, commit `d87e6ec`.
- **H36** The worst viewpoint was one frame, and no clock in this page can
  price a draw. The sweep timed **one** draw per viewpoint and asserted the
  highest against the 8.33ms ceiling, so its verdict was a single frame — and
  H11 had already watched that frame move 5.50ms → 2.60ms between two benches
  of a byte-identical tree. Measured over four benches of this PC's GTX 1060 at
  fifteen draws a viewpoint: the worst **place** reproduces at no sample count
  (the top is a dozen near-ties inside the 0.1ms `performance.now()` is clamped
  to, while the top **ten as a set** does reproduce, 7–10 of 10), the worst
  **value** settles as a **median** — within 0.3ms between benches from five
  samples and 0.2ms from nine, where max-of-N agreed nowhere and *grew* worse
  with more samples — and **a single draw had already turned this check red on
  the real GPU**, 13.80ms at `bay-a-north`, at a place whose median is 2.30ms.
  So a viewpoint costs the median of the draws it was asked for, the worst
  single draw is reported and never asserted, and the busiest **three** are
  named instead of one crowned winner.
  **The second half took three dead runs and is the more useful finding.** The
  sample count was meant to come from a per-viewpoint wall-clock budget, which
  bought all nine headless, queued 736 extra draws and killed three runs at the
  600s `--stall-wait`. Probed: nine queued draws of a real viewpoint submit in
  13–24ms, `gl.getError()` returns **0.6–0.8ms** later, and a real `fenceSync`
  then waits **5,480–6,834ms** for those same nine — **610–761ms a queued
  draw**. So `getError()` is not a barrier here, the only barrier that is must
  yield to the event loop to poll, and **no synchronous clock in this page can
  price a draw at all.** The count is therefore declared and not measured:
  `?viewpointSamples=9`, which `scripts/bench.mjs` asks for and nothing else
  does, one otherwise, the budget demoted from the decision to a cap. The
  parked note's own diagnosis — a probe that never called `lens.look()` — is
  disproved in passing, since looking at a real viewpoint reads *lower*
  (2.6–3.6ms against 5.1ms), and `TRAPS.md`'s claim that a `glError()` waits
  for everything queued is corrected rather than extended.
  `the-frame-budget-asserts-a-median-frame-and-not-an-unlucky-one` holds both
  constants as a relation, the median both ways, **seven URLs buying what they
  should**, that the sweep reads the URL and declares no `glSync`, and that
  `bench.mjs` asks while `suite.mjs` does not — proved by **five breaks**, each
  naming its own line. Pipeline tail of a subset containing the sweep:
  **224,968ms**, the parked base's 224s to the second, so the gate costs what
  it always cost.
  Done 2026-10-08, commit `181a7f3`.
- **H39** The other twelve, and the two facts that answered ten of them. H33
  declared `ALSO_DRAWN` — the modules that read a body off a frame they rendered
  rather than posing one — and measured none of them. **Two structural facts,
  both now proved behaviourally, answer ten of the twelve**: a lens `grab()` is
  `h.post.render(...)` plus a `readPixels` and never calls `updateVisual`, so
  every grab inside a check is at **one** pose and a difference between two
  grabs cancels the body exactly (twelve grabs move the body under 0.0001m
  where twelve real frames move it 0.0064m); and `_posture` multiplies the whole
  gait by `walking`, so a standing body's limbs are at rest whatever
  `_animTime` reached (1.08 rad of swing walking, under 0.0001 rad standing
  across a whole turn of it) — and every body in this group stands, so the
  *bigger* of H33's two levers reaches none of them. A third fact explains why
  nothing here needed H38's settle: `Agent.reset()` ends in `updateVisual(0)`
  and `blendFactor(0)` is **1**, so a reset body is re-posed at the run's phase
  with the ease snapped, where H38's hang was driven into and had a live ease on
  top of the breath. **What is left is two clauses and both are wide**: the
  dim-with-the-meter check covers 18,579–19,763px over a 400 floor (46x) and
  reads near-black at 36.7–42.8 against 90, and the rim check masks
  7,376–8,109px over 500, brightens 4,872–5,118 over 200, and reads its
  silhouette **2.08–2.39x** the interior against a bar of 1.5 — **1.39x, the
  thinnest in the group**, the breath moving it 7%. The opposite shape to H38's
  answer for a reason rather than by luck: a body's own pixels are counted in
  the thousands or averaged over its mask, where H38's glove was a point two
  metres from the pivot the breath turns. Ten out of reach by five proofs —
  `onepose`, `hidden`, `nobody`, `onebit`, `cost` — three held behaviourally
  with their second halves (hidden bodies move **0** pixels across a crest-to-
  trough where shown bodies move 18,470; draw calls **449** at both ends of an
  exact 0.080m lift) and two from the module's own text, as `donedef.js` reads
  source. **Its own control caught its instrument**: the first draft advanced
  half a cycle from wherever the run arrived, which moves the body by
  `2A·|sin θ|` — the whole ride at a crest and nothing at a crossing — so it
  would have been vacuous in six runs of eight and green in all of them. The
  phases are absolute now. Proved load-bearing by three breaks, each naming its
  own line, including the cross-module wiring in both directions. **The queue
  was wrong about one module**, the third time in this block: the death camera
  is `visual.js`'s and is out of reach twice over, by the Warden and by the
  breath living inside the mesh.
  Done 2026-10-07, commit `5380adc`.
- **H38** The hanging glove, held at the worst phase of the breath, and the
  centimetre the census missed. H33 named `tests/hang.js` the thinnest
  breath-reached clause in the suite — `|gloveY - lip| <= 0.15m` on a world
  position inside the body group the breath lifts, half the tolerance spent on
  a quantity nothing bounded — and this is the bound:
  `the-hanging-glove-holds-the-lip-at-every-phase-of-the-breath` hangs at the
  ledge the controller's own probe reports, samples eight phases of the 6.98s
  breath and asserts the **worst**, at **2.26x with 56% of the tolerance
  left** (the offset runs -0.014m to +0.066m on both maps). It costs **10-17ms**
  because the glove is a world position off the matrix and nothing renders.
  **It corrects H33's number by a centimetre**, and the cause is a settle, not
  the breath: the span agrees (0.079m and 0.080m, with a dense sweep at
  0.0800m, twice `POSE.breath.lift` to the millimetre) but the arm's *angle*
  arrives by frame 30 while the pose's contribution to the glove's *height* is
  still moving — -0.016m at frame 30 against +0.0263m settled — so the census
  swept the ease and the breath together and called the sum the breath. The
  sweep settles **150** frames and the constant says why. **Eight phases is
  right here and a dense sweep of all 419 frames proves it** (0.0663m against
  0.066m), which is the opposite of H34's answer for a measured reason: an
  offset in metres is continuous, so eight samples miss a sinusoid's peak by at
  most `1 - cos(pi/8)` — 3mm — where a pixel count is an integer whose extremes
  are rare. **A sweep's density has to be chosen against its quantity's own
  graininess.** The map does not enter it: both maps' dense sweeps are
  identical on lips 0.10m apart, because the lip cancels out of
  `gloveAboveFeet - hangDrop`. Proved load-bearing by breaking each clause
  alone — zeroing the breath reds only the ride control while the worst-phase
  clause reports a comfortable **5.70x** on eight readings of one phase, and
  `hangDrop` 2.05 → 2.25 reds only the worst-phase clause while the ride
  passes. Left alone and queued as **H40**: the shipped clause's own reading is
  of the ease rather than of the hang.
  Done 2026-10-07, commit `c9e70f9`.
- **H34** The 13px neck at 8m is real, there is a 14, and eight phases was too
  coarse. H31 saw a 13 once in six runs and H33's eight-phase sweep on one map
  read 10-12 and recorded 2.33x of margin. **32 phases on each map** - the same
  stand, the same lane yaw, the same reference buffer, `figure.js`'s own
  `flatShadeSilhouette` - read the neck at 10-13 on the plant (13 in 5 of 32)
  and **10-14 on the yard** (14 in 1 of 32), so the real worst is **2.00x**
  against the clause's 1.5x. The **hood held at 28px in all 64 readings** on
  both maps and both lanes read a yaw of -3.142, so neither the hood nor the
  viewing angle was the variable: the neck is the only thing the breath moves
  at 8m, and the sweep was simply too coarse to find its own extremes. **Why
  eight is enough at 25m and not at 8m**, which is the real content of this
  job's "wrong way round": the breath is worth about one row at 25m, so the
  worst value is common (a 6px neck in six or seven of eight samples, which is
  what lets `breath.js` assert it from eight), and about three rows at 8m, so
  the reading spreads over five integers and the extremes are rare. **A finer
  measurement needs more samples to find its own worst case, not fewer.** The
  judgement is **no dense clause** - 33% of margin is left, the neck would have
  to reach 19px to fail, and 64 readings is too much to spend in a check that
  already runs 33s - so `tests/breathcensus.js` asserts the fact the margin
  rests on: the 8m hood is **one width at every phase**, swept over eight,
  with the worst ratio over them clearing the bar. Third time a pixel reading
  has turned out to be about how it was measured rather than about the body
  (H29's two readings, D64's band, H33's own eight phases).
  Done 2026-10-07, commit `bf8cf98`.
- **H33** Two phases survive a reset, and the census of what they reach.
  H31 found the mechanism — `updateVisual` runs on the wall clock from the
  render frame, `reset()` leaves the breath's phase alone, so the phase a check
  reads is a function of how many frames the whole run drew before it — and
  this is the census the queue asked for: eight entry phases of the 6.98s
  breath, every candidate check run through the registry exactly as the suite
  runs it, both maps. **Everything passed at every phase.** Three results.
  **There are two phases, not one**: `_animTime`, the gait, is advanced inside
  `updateVisual` by the ground covered, is zeroed in the constructor and not by
  `reset()` either, and it is the bigger lever — 24% of a pixel count on
  `look.js`'s walk and sprint poses (7,891-9,818px against a floor of 3,000)
  against the breath's 1-3% — and the harder to reason about, because it
  advances only while something walked. **The margins are wide except one**:
  figure.js reads 2,996-3,089px over a 2,000 floor at 8m and a neck of 10-12px
  under a hood that was 28px at every phase (2.33x of 1.5x), smallwindow 116-121
  over 51, bufferscale 1.7% of spread over a 10% tolerance because its law is a
  ratio between counts and the common part cancels — and **`hang.js`'s glove
  sweeps 0.075m of a 0.15m tolerance**, half of it, passing at 2.75x. That one
  was **invisible to the first instrument**: the census began as a diff of the
  numbers in each check's own detail line, and a passing check's numbers are not
  in its detail line at all (TRAPS.md), so it had to be read out of the module
  by eye and measured directly. **And four reasons a clause cannot be reached
  are now proved rather than asserted** — the Warden does not breathe (and held
  to the pixel at all eight phases, agreeing with `enforcer.js:407`
  independently), the camera's pivot has no `pose.lift` in it, the breath is a
  position and not one of the eleven rotations `animation.js` compares, and a
  difference taken inside the group cancels it. `tests/breathcensus.js` holds
  the census on H30's model, both ways, and proves each reason behaviourally in
  a window where the torso is shown to have ridden its 0.080m. **It caught
  three flaws in itself**: it declared itself, its camera clause was vacuous
  because the suite leaves camera ownership wherever the last check put it (a
  metre of body moved the camera 0.000m, and the control said so), and its
  "the body really moved" clause scaled with the very constant it was guarding,
  so zeroing that constant would have satisfied it with a body that does not
  breathe. It also answers **H34** from the other end and holds **D66**'s
  refusal. **D70**; the follow-ups are **H38** and **H39**.
  Done 2026-10-07, commit `d63abdc`.
- **H11** `npm run bench`: the frame budget on the real GPU, and the oldest
  eyes-only item on `PLAYTEST.md` closed with a measurement. Everything in
  this repo is verified headless on SwiftShader, which draws a frame in about
  400ms, so one check had been dropped from every gate since F5 and
  `PLAYTEST.md` asked Josh to press F4 then Y and read its line by hand - and
  for a month nobody did, which left the project's only statement about its own
  performance a CPU number from a software rasteriser. `scripts/bench.mjs`
  opens a **headed** Chrome on this PC's GPU (the window off the desktop),
  loads every registered map at every quality level, runs the checks
  `scripts/bench-checks.json` names and writes `bench/<date>.json`. **The
  answer: the frame budget holds everywhere, 3x to 6x under its ceiling** -
  twelve readings on `NVIDIA GeForce GTX 1060 6GB`, mean draw 1.12-1.83ms
  against 8.33ms, check 29's whole load CPU 2.00ms + GPU 2.01ms against 16.67ms
  at the worst of them, peak 387 draw calls against a 600 cap. The **GPU timer
  worked for the first time** (`EXT_disjoint_timer_query_webgl2` needs a real
  driver), so the project has GPU milliseconds at all now. Two findings beyond
  the budget: **`high` is nearly free here** (1.71ms against `medium`'s 1.75ms),
  and **`auto` picks `high` on both maps, 3.2-4.1ms, the two agreeing to
  0.2ms** where software GL had them 3.4ms apart - the gap D68 is about is
  mostly an artefact of the renderer the gate uses, though its mechanism is
  real and H25's fix stands. Three honesty clauses in the runner: it refuses to
  bench a software rasteriser, refuses to run beside a live `suite.mjs`, and
  runs exactly what the list names. `suite-skips.json` is **empty** now and
  `skiplist.js` holds it empty both ways; the drop moved to a list that makes a
  stronger claim and is held to a stronger standard -
  `the-bench-only-list-holds-only-checks-the-bench-itself-runs` requires every
  entry registered, argued from hardware, naming `npm run bench`, absent from
  the skip list, and **absent from `bench.mjs`'s own code**, so what the bench
  runs cannot drift from what the gate stopped counting. Proved by breaking
  both clauses at once and watching it name `bench.mjs:83` while leaving the
  same id in that file's doc comment alone. The gate's summary prints the
  newest bench's date, commit and verdict, or `NO BENCH ON RECORD`. **D69** is
  the judgement that a stale bench prints rather than reds; **H36** (the worst
  viewpoint is one frame and does not reproduce) and **H37** (the audit says how
  old the bench is) are the follow-ups.
  Done 2026-10-07, commit `209b420`.
- **H25** Auto's pick depended on which map you opened first, and was then
  stored for the life of that browser. H10's verify had measured the same
  machine twice - **8.70ms on the plant picking `low`, 5.30ms on the yard
  picking `medium`** - so the probe reads the machine **times the scene**, and
  the storing rule was *write the pick if nothing is stored yet*: the first boot
  that answered decided everything after it. A friend who opened the yard first
  got `medium` and then played the heavier map at a level their machine could
  not hold. **`rememberedPick(stored, picked)` in `quality.js` keeps the lower
  of the two**, which is the only rule safe in both orders - the easier scene
  cannot raise the level and the heavier one brings it down - with the preset
  table's own order deciding which is lower, so a fourth preset is ordered by
  where it is put rather than by a list somebody forgot to update, and an
  unrecognised stored value treated as nothing stored rather than compared
  against (**H21**). **D68** records the cost, which is real: the level now only
  goes **down** by itself, so a machine that was briefly busy is remembered as
  slower than it is, fixable in one click on the settings row. The two
  alternatives - a pick per map, and letting it drift back up on agreeing
  readings - are argued and refused there, the second as a feature rather than a
  fix.
  **The second half of the done-when turned out to be a one-word bug.** The
  runner's summary `break`s after the first run, so a two-map suite printed the
  plant's quality line and **silently dropped the yard's** - which is how a
  disagreement between two maps on one machine survived a month in the output
  every session reads. It prints one line per map now, and the confirming run
  shows both: *plant ... auto would pick medium (5.10ms over 8 frames)* and
  *yard ... auto would pick medium (4.80ms over 14 frames)*.
  One new check, `a-second-maps-probe-cannot-raise-the-level-the-first-one-stored`
  in `tests/autopick.js` (its own module because `tests/quality.js` is at 544
  lines and a block would have taken it past 600). It feeds **two real probes
  two different medians**, proves they pick differently before leaning on them
  (F8), holds the rule in **both orders** and over **every pair in the preset
  table**, and reads `quality.js` to confirm the storing path goes through the
  rule **and that the old first-boot guard is gone** - which is the clause that
  makes the job revert-detectable, because a pure function nobody calls is
  decoration (H27's frozen `rng.calls`). It deliberately does **not** complete a
  synthetic probe through `sampleQualityFrame`: that would overwrite
  `state.probe`, which the run record carries and `HANDOFF.md` quotes as *what
  auto would have picked*, and a check that makes the report lie about the
  machine is the exact class of bug H24 found in H23's check.
  Done 2026-10-06, commit `f4b031c`.
- **H32** The `AudioContext` device error, and the test nobody had defined. It
  had appeared in two of six verifies (H27 yard, H29 plant), been written off
  by H28 after a single clean one and brought back by H29 the same day, so the
  queue asked for a definition rather than another verdict. **The code side is
  closed.** The queue's cheap hypothesis - that the audio graph can be built
  more than once per page - is **false**: `AudioSystem.unlock()` returns
  `this.context` when one exists, and `src/systems/audio.js` is the **only**
  module in the whole of `src/` that names the realtime constructor, on three
  lines of 163 modules scanned. That is now a ban with one named owner on F13's
  model, red on a new namer **and** red if the owner stops being one. The other
  half of the message, *"or the WebAudio renderer"*, is ruled out by arithmetic
  already on the record: a run builds **seventeen** `OfflineAudioContext`s
  (sixteen sounds in `tests/soak.js`, the scuff in `tests/scuff.js`) and every
  one has rendered correct samples in every run ever recorded, where a failing
  renderer would have turned a sound check red. **And one correction to H27**,
  which argued in part that headless Chrome has no audio device: it has one, and
  the new check reads the live context as **running at 48000Hz** on both maps -
  so this is a device that intermittently errors, not a context that cannot find
  one. **What is still unknown is whether it ever happens cold**, and the finding
  there is that nobody had noticed the test already runs twice a day: **every one
  of the six observations is an end-of-session verify**, and the **GATE** is a
  cold run whose console-error count no session has ever written down. So
  `HANDOFF.md` now asks every run to record it, and **H35** closes the question
  on three gates rather than on another guess. Two changes make the next
  occurrence worth more than these five: the runner **stamps every console
  error with the map, the run and how many seconds into it the error arrived**
  (a device error arrives asynchronously with no stack, attributed to the page
  URL, so the Node end is the only one that knows where the suite was), and the
  summary **prints the messages** rather than only the count - which is how the
  first two came to be written off by sessions that had seen a number and not a
  sentence. Both halves of the stamp were proved by injecting a console error
  before a run and during one with `--pre`, because an error path nothing has
  exercised is not an error path. One new check,
  `one-module-owns-the-audio-device-and-an-offline-render-gives-it-back` in
  `tests/audiocontext.js`, which also holds a thing nothing held before: **an
  offline render gives the live context back by identity**, because
  `renderOffline` swaps the whole graph onto a throwaway context and restores it
  in a `finally`, and a broken restore would silence every sound in the game
  while the sixteen sound checks stayed green - they read the offline samples.
  Its census pattern is built from pieces so it does not flag its own source,
  which is H30's lesson, and it carries the must-match / must-not-match pair
  that keeps a census from reading zero when it breaks. **D67** records the one
  judgement: a console error is counted and printed but still does not fail the
  gate, because this one would have failed two of the last six correct runs.
  Done 2026-10-06, commit `9e94697`.
- **H31** The two figure checks asserted a 1.5x hood-over-neck ratio on a band
  three rows deep, and H29 had watched that band read 5px and 6px for the same
  body in different runs — a third reading of 7px would have been 1.43x and red.
  The queue insisted on the measurement first and the measurement settled it:
  **48 readings, six runs, both maps, face-on at 25m on the reference buffer —
  the hood 10px in every single one and the neck 4, 5 or 6px, never 7**, so the
  clause reads **1.67x at worst** against its 1.5x in all six runs to the digit.
  The two shipped checks agree independently, six readings each. So the first of
  the queue's three outcomes: **a comment naming the margin, not an edit**, and
  neither shipped clause was touched. **What moves the reading is the breath**,
  and that is the finding: the Shade's torso lifts 4cm standing still,
  `updateVisual` runs on the wall clock from the render frame rather than from
  `fixedStep`, and `reset()` deliberately leaves the phase alone — so the phase
  a check reads is a function of how many frames the whole run drew first, and
  at 25m a row is 4.5cm, so the breath is most of one. It slides the body past
  the pixel grid and the narrow part of the neck falls in one row or straddles
  two. **This corrects D64's account of its own numbers** and is **D66**: D64
  blamed a one-row height change sliding a two-row band onto the shoulders, and
  `band()` measures down from the top with both ends scaling together, so at 30
  rows the band is *three* rows at offsets 5-7 and at 31 rows it is **the same
  three offsets** — the pair D64 quotes cannot have moved it. D64's conclusion
  is untouched and reinforced: H29's instability reproduced here across six runs
  (1.33x-2.00x at 956x538, 1.00x-1.50x at 896x503, against 1.67x six-for-six at
  the reference), so the ratio still means nothing below the reference and
  nothing asserts it there. **The deeper option was measured and refused**: a
  fixed number of rows for the neck would not touch a variation that happens
  inside one row, and would change a helper two shipped checks depend on.
  **A second clause on the same band and the same 11% turned up**:
  `HOOD_OVER_ALL_BELOW` read exactly 1.00 against its 0.9 bar, thinner in
  character than the ratio. One new check,
  `the-hood-holds-its-ratio-at-every-phase-of-the-breath` in `tests/breath.js`,
  advances the breath an eighth of a cycle at a time through `updateVisual` at
  the fixed step and asserts **both** clauses at the worst of eight phases — a
  claim neither shipped check makes, since each takes the one reading its own
  arrival gave it. It is stable because the worst value is common, not rare: a
  6px neck came up in six or seven of eight samples every run, so six runs read
  1.67x and 1.00 to the digit while the individual phases moved. `figure.js`
  gained a row `profile` so a check can print **where the bands actually fell**
  rather than only what they returned, which is what made the sub-pixel reading
  legible in 347 of the 400 characters a detail line keeps. Its follow-ups are
  **H33** and **H34**. The gate for this job was H30's own VERIFY, byte-identical
  tree, because this run's gate was lost to a background timeout shorter than
  the gate — two rules in `TRAPS.md`. Done 2026-10-06, commit `7d73ed0`.
- **H30** Every pixel floor under `src/tests/` is a fraction of the drawing
  buffer, or says why it is not. H28 scaled the six floors H24's off-level runs
  had caught and left the rest with an honest note: *none of them is red at any
  level today, which means only that no level happens to cross them* - which was
  exactly true of H28's six before anybody ran the suite at `low`. The census
  came to **twelve**. **Eight scaled**: a body in `visual.js` and in
  `presentation.js`, an alarm fixture, the killer in the death cam, a vent region
  and a route strip in `legibility.js`, and the rim in `presentation.js` - each a
  thing in the world projected into the frame, so its pixel count goes with the
  square of the buffer height. **One was already right**: `feedback.js`'s damage
  vignette, written as 5% of the frame because it covers the whole view, and the
  precedent the rest followed. **Three stay absolute** and that is **D65**:
  `visual.js`'s *"tripping the camera changed nothing on screen"* at 10px and
  `feedback.js`'s hit marker and damage arc at 20px each, none of them a claim
  about size - each says *something was drawn at all*, with the size and
  placement asserted as fractions of the height in the clauses right beside it.
  Scaling a tripwire makes it **looser on a small buffer**, which is backwards.
  One judgement went the other way and is in D65 for argument: the rim at 200px
  was **scaled** rather than made a fraction of the body it rims, because the
  share of a silhouette its edge occupies falls as the body grows, so a fraction
  of the body would be a harder claim than the line has ever made. **One thing
  the queue had wrong**: it named `readability.js` as holding floors and it holds
  none - it never calls `createLens`. The smoke floor is the one that did not
  take `scaledCount`: *obscuring* is a share of what the player can see, so it
  reads the fraction of the frame the check already computed and printed,
  derived from its own 5,000 pixels over the reference buffer. One new check,
  `every-pixel-floor-under-tests-is-a-fraction-of-the-buffer-or-says-why-not` in
  `tests/pixelfloors.js`, built on F13's model rather than a comment convention:
  a table of allowances with reasons, red on any new count-against-a-bare-number,
  **and red when an allowance goes stale**, because an exemption for something
  that has gone is one the next line inherits without arguing. It was proved by
  reverting one floor and watching it name the file and line, and it **caught
  itself** doing it - the first draft spelled its own test string out as a
  literal, which `donedef.js` solves the same way, by not spelling its subject
  out. It also exercises its pattern every run, because a census whose regex
  rotted would report zero floors and pass. Done 2026-10-06, commit `4a977a2`.
- **H29** Does a small window keep a body legible at 25m? **No measurement can
  say, and that is the result.** D63 moved the two figure checks onto the
  resolution `medium` ships and recorded the cost: nothing was then asking
  whether a genuinely small window keeps a body readable. Asked directly, of the
  drawing buffer rather than of the level, over five sizes face-on at 25m on both
  maps — and the answer came back **unstable between two runs of one suite**:
  8/4 = 2.00x against 8/6 = **1.33x** at 956x538, and 6/4 = 1.50x against 6/6 =
  **1.00x** at 896x503. Eight consecutive isolated runs had agreed to within one
  pixel of neck first, which is why it is worth recording: it looked like a stable
  measurement and was not one. **The cause is not quantisation of a row.**
  `band()` takes the neck as the rows between 14% and 22% of the silhouette's
  height, and at 25m in those buffers the silhouette is **30 rows tall and 8
  pixels wide** — so the band is *two rows*, and the body's measured height
  moving by one (31 to 30, 24 to 23, all the runs differ by) slides them onto
  different anatomy, where `narrowest()` returns the shoulders. The two readings
  measure two different things. **A hood cannot be told from a neck inside eight
  pixels of width**, which vindicates D63 more strongly than D63 claimed: pinning
  the figure checks to the shipped resolution was not a dodge around a threshold,
  it was the only buffer the instrument works in. So the check asserts only what
  held in both runs on both maps — the body is found, covers its share of the
  buffer (a fraction of it, H28), and keeps its proportions at 3.0:1 or better
  against a bar of 2.2, which is stable because it is a ratio of the whole
  silhouette and not of two bands two rows tall. The hood and neck are in the
  detail line and nothing asserts them. **D64** records it and **retracts this
  job's own first conclusion** — that the hood reads at every size and no
  minimum-resolution line was needed — which rested on the run that read 4px
  necks; the honest statement is that at 1366x768 on `low` the Shade is 30x8
  pixels and whether that reads is not a thing a pixel count settles. It is an
  eyes-only ask in `PLAYTEST.md` now, one specific look. One new check,
  `a-small-window-keeps-the-shade-a-hooded-figure-at-25m` in
  `tests/smallwindow.js`, reading through `flatShadeSilhouette`,
  `silhouetteFloor`, `yawToward` and `NARROW` rather than copies, restoring
  through `applyQuality()`. Two traps cost a run each: **a detail line is cut at
  400 characters** with no ellipsis, in `--details` as well as the report, and **a
  passing check's numbers are not in the report at all**. And a third lesson that
  is not a trap: **eight agreeing runs of a check in isolation did not predict a
  full suite**, because the body's measured height moves by a row in full-suite
  context — a new check's flakiness has to be proved where it will live. Done
  2026-10-06, commit `fa064e2`.
- **H28** Six checks read a picture only `medium` draws — and **five of them
  were not about the level at all**. The runner's window is 1280x720 and
  `resolutionScale` is 0.7 / 1 / 1.25, so the drawing buffer is 896x503 at
  `low` and 1600x900 at `high`, and five checks held **absolute pixel geometry**
  against it: a figure's coverage floor of 2,000 that a correctly drawn Shade
  cleared with **3,014px at `medium`** and missed with **1,455 at `low`**, a
  pose's 3,000 read at 2,459, the two-body frames' 300/2,000/6,000, the post's
  20-pixel fixture and 500-pixel corner band, and the outline's 400.
  `scaledCount` / `scaledColumn` / `scaledRow` in `tests/pixels.js` are the fix,
  and the law is that a count scales with the **square of the buffer height**
  and not with its area — `render.fov` is vertical and the horizontal follows
  the aspect — measured at 5,750.8 / 5,814.0 / 5,730.9 pixels per
  megapixel-of-height across the three buffers, a spread of 1.4%. **The sixth
  had been diagnosed wrongly twice**, by H24 and by this queue, as a
  *"1024-only reading"* of a sharper shadow map: it reads columns 700-1270 of a
  896-wide buffer at `low`, which runs off the end of each row and 374 pixels
  into the row above, so the check assembled a staircase out of two rows and
  called it shadow stripes. Fixing the window exposed **F8's instrument clause**
  underneath, where a crossing count turns out to be a count of the shadow map's
  texels (14/9/6 at 512, 23/21/12 at 1024, 50/44/25 at 2048) — the amplitude
  is the scale-free reading, so the clause requires every row's residual to
  deepen **2.5x** when the fix comes off, measured 0.16/0.10/0.11 luma to
  0.71/0.48/0.37. The outline and post checks **assert the absence** at a level
  that draws neither, which is the stronger half of each pair and caught a defect
  nothing else could: the outline check ended `hull.visible = true`
  unconditionally, so at `low` it turned the outlines on and left them on for
  every check after it. One new check,
  `a-pixel-reading-is-a-fraction-of-the-drawing-buffer`, reads the Shade at the
  three buffer sizes **through the figure check's own floor function** rather
  than a copy of its numbers, so a floor that stops scaling fails at the pin
  without anyone running another level — and its last clause asserts that the
  smallest buffer's 1,455px is *under* the reference floor of 2,000, which is
  "a fixed number would have failed here" proved rather than remembered.
  `tests/visual.js` was at 589 lines against the ~600 guidance, so the outline
  block came out into `tests/outline.js` (180) and took it to 485. **D63** is
  the one judgement and it records a cost: the two figure checks read a
  silhouette at the resolution `medium` ships, because at `low` the Shade at 25m
  is 28x8 pixels and a hood cannot be told from a neck inside eight of them —
  a reading about the runner's **window**, not the level, since `low` on a 1080p
  display draws more pixels than the reference — but nothing now asks whether a
  genuinely small window keeps a body legible, which is **H29**. The seventh red
  H27 left, `frame-budget-under-the-check-29-load`, is **green at `low` on both
  maps** and goes on the record as machine load. Done 2026-10-06, commit
  `de439c3`.

- **H27** Two streams off one seed, so the picture cannot move the game.
  `effects.sparks()` drew three numbers per particle from the one seeded `rng`
  and the preset scales the count, so an impact cost **15 draws at `medium` and
  6 at `low`** and every simulation draw after the first bullet to land came out
  different — the Warden's next burst pause 0.3745 against 0.3492. That made the
  quality row a thing that changes the game, made `?seed=N` reproduce a match
  only at its own level against what Section 16 check 28 promises, and would
  have made H13's replays wrong by construction. Now `rng` is the simulation's
  and **`lookRng` is presentation's**, with `systems/effects.js` its only caller
  across all fourteen draw sites, and `rng.reseed()` seeds both from the match
  seed because two reseed functions is one a caller can forget. It is a layering
  rule rather than a patch on one function: nothing presentational draws from
  the simulation's stream, so the next effect somebody writes cannot bring this
  back. **D62** holds the three options; the rejected one — draw the full
  unscaled count, light some — was the safer call on the day, since splitting the
  stream moves every simulation draw at every level, and the risk did not land:
  **28 of 28 seed-sensitive checks on the plant and 25 of 25 on the yard passed
  first time**, `a-match-replays-identically-from-its-seed` included, with no
  threshold touched. One check,
  `the-quality-level-cannot-move-the-simulation`, drives one seed through all
  three levels and requires the simulation's draw count, its next number, the
  Warden's pose and the AI's state to be identical **while requiring the levels
  to light different particle counts** — or it would pass just as well with
  `particleScale` 1 everywhere, which would fix H27 by deleting the feature.
  Two of its own mistakes are written up because neither was caught by a check:
  an object spread froze `rng.calls`, the determinism canary, at 0 (now a trap),
  and a `smokeBurst()` with no gadget behind it left 200 sprites alive and spent
  a whole low run asserting about it — the half of a trap already in `TRAPS.md`
  that this check walked into from the other side. Done 2026-10-05, commit
  `8d5b81a`.

- **H24** The suite run at `low` and at `high` for the first time, on both maps.
  **At low, eight checks answer differently** (seven of them real level
  effects): `exactly-one-shadow-caster`, `the-outline-darkens-the-silhouette-
  edge`, `post-processing-blooms-...-and-is-a-switch`,
  `the-shade-reads-as-a-hooded-figure-at-8m-and-25m`,
  `the-warden-and-the-shade-are-told-apart-by-silhouette-at-25m`,
  `a-look-at-a-pose-photographs-the-state-named`, plus
  `a-wall-the-key-lights-from-behind-reads-plain` on the plant and
  `the-warden-fires-in-bursts-of-rounds-at-the-torso` on the yard. **At high,
  two**: `exactly-one-shadow-caster` on both maps and `a-wall-...` on the
  plant, which turns out to be a **1024-only** reading rather than a
  medium-or-better one - 7 crossings at 512 and 11 at 2048 against a ceiling of
  6. Two were fixed here, because the done-when allows a check to read the
  level: `exactly-one-shadow-caster` compared the live shadow map to
  `CONFIG.render.shadowMapSize`, which stopped being the answer when H10 made
  it a preset knob, and reads `qualityPreset().shadowMapSize` now - green at all
  three levels and strictly stronger, since it catches a level that failed to
  apply its map. And the high run exposed a defect in **H23's own** check: the
  run record said `drawing high quality (auto, from the probe)` while drawing a
  pinned `high`, because `syncQuality()` publishes only when a knob turns and
  the pin came back to the level already applied - so `pinQuality()` publishes
  now, held by a new check. **The finding that matters is none of that**: the
  eighth red is not a level effect. The preset scales the particle count,
  `effects.sparks()` takes three shared-`rng` draws per particle (15 at medium,
  6 at low) and the AI's burst pause comes off the same stream, so the quality
  level moves the simulation - **H27**, with the proof measured. Also now on
  record, and nobody had it: the suite costs **384s / 210s at low, 1,014s /
  698s at medium, 1,560s / 1,138s at high** (plant / yard), so low is 2.6-3.3x
  faster and high 1.5-1.6x slower. The remaining six are **H28**. Done
  2026-10-05, commit `daf15db`.

- **H23** One level for the whole strip of cards. `thumbnails.start()` takes
  `holdQuality()` for the length of the set it bakes, so `syncQuality()` applies
  nothing until the release — and on a first boot, where `auto`'s probe answers
  about one card in, the strip can no longer come out at two levels. The level
  in force keeps moving underneath the hold (the probe still writes
  `SETTINGS.qualityAuto`, the row still works) and the release applies whatever
  the answer is by then; a second holder is **refused** rather than counted,
  because two holders and one release is a page stuck at whatever level the menu
  opened at. Each card records the level it was drawn at —
  `appliedQuality()`, not `activeQuality()`, because what a card can be asked
  about is the picture it got. **The finding is that the picture was never at
  stake**: measured before a line was written, a card is byte-identical at
  `low` and at `medium` while the renderer is demonstrably at low (896x503
  buffer, 512 shadow map, 0 of 13 outlines shown, no post), because none of the
  five knobs is in a card. So the hold makes `record.quality` a true sentence
  rather than repairing a strip — insurance, kept because the day a knob does
  reach a card it is already the fix. **D61**; **H26** is the other option.
  One check in a new `src/tests/qualityhold.js` (`tests/quality.js` was at 599
  lines and the block took it to 606): it reads the real boot's own set for
  free, drives a first boot with the probe's one assignment landing between the
  first card and the second, and then **drops the hold and requires the set to
  split** — `plant at medium and yard at low` — which is what says the hold is
  load-bearing. It declares `glSync: true`, because the first
  `readRenderTargetPixels` of an extra set read **40,572ms against a 171ms
  build** and 266ms moments later: F11's queued pipeline tail in a new place,
  a wait and not work. Done 2026-10-05, commit `ca5b762`.

- **H10** Quality presets: **low / medium / high / auto** over the shadow map,
  the resolution scale, the post, the particle counts and the outline pass.
  `src/quality.js` is the rule and `CONFIG.quality` the table, and **`medium`
  is exactly what the game drew before there were presets** — 1024 shadow map,
  the device's own pixel ratio, full particle counts, outlines on, post on —
  pinned knob for knob to the constants each number came from, because every
  reading on record was taken there. Low is 512 / x0.7 / a third of the sparks
  / no outlines / no post; high is 2048 / x1.25, and `maxPixelRatio` caps the
  product so **high asks for no more pixels than medium on a 2x display**,
  which the check asserts rather than the row pretending. The probe **records
  and does not decide**: what is applied is `activeQuality()` — the URL's
  `?quality=` first, the settings row second, auto's stored pick third,
  `medium` before there is one — asserted every frame by `syncQuality()` as
  H9 asserts the field of view, which is what makes the settings row safe
  against a census that clicks it. The post is the player's row **AND** the
  level rather than the level rewriting the row (D60), so `applyQuality`
  writes no setting at all. The queue predicted auto would pick `low` under
  software WebGL; it picked **`high`**, because the probe samples the CPU clock
  around the draw and a software renderer queues a third of its work for the
  pipeline tail F11 named — so it is judged against `cpuBudgetFraction`'s
  8.33ms now, and a check feeds it a median between the two budgets to pin it
  to the right constant. Four checks in a new `tests/quality.js`, each ending
  at a live object (the drawing buffer's own width, `shadow.mapSize`,
  `post.passes`, the frame's draw calls, the particles a burst lit) and each
  asserting its own restore, because this is the one module in the suite that
  resizes the drawing buffer. It also took `scripts/suite.mjs` past 600 lines,
  so the verdict and the printing are `scripts/suitereport.mjs` and
  `tests/pipelinewait.js` followed them, gaining the other half of its pair.
  Done 2026-09-29, commit `53b52c6`. Follow-ups **H23** (the menu's cards and
  the probe race on a first boot), **H24** (nobody has run the suite at `low`
  or `high`) and **H25** (auto's pick depends on which map you open first: the
  plant reads 8.70ms and picks `low`, the yard 5.30ms and picks `medium`).

- **H9** Look and camera settings, five rows at the top of the settings page:
  **sensitivity per axis** (`mouseSensitivity` turns, `mouseSensitivityY`
  pitches, equal by default so no feel changes until one moves), **invert Y**
  (already there, now read through the camera), a **field of view per role**
  (`fovShade` for the 2.2m boom, `fovWarden` for the eye, 60–100, both
  defaulting to the `CONFIG.render.fov` every reading on record was taken at),
  and **head-bob**, which did not exist and now does. The FOV became one
  decision made in one place: `cameraOwner.applyFov(owner)` asserts it every
  frame and `set()` resets a handover to the next owner's *resting* field, so
  a cinematic that hands the camera back at the engine's FOV by contract is
  corrected on the next frame instead of leaving a wide-FOV player narrow
  until the next handover. The Warden's aim now narrows from the player's own
  FOV to `adsFov` **absolutely**, so a wide view buys a bigger zoom and the
  same sight picture. The bob is `headBobLift` in `entities/pose.js`, one rule
  for both bodies, on the gait phase the legs already swing on and **upward
  only** — down on this camera means a landing or a mantle (B8). D59 holds the
  three judgements; it ships **off**. Three checks in a new
  `tests/camerasettings.js`, each ending at the one camera: its world aim, its
  **projection matrix**, its world height. The bob's is the one worth reading —
  it sprints each body down the same lane twice, off and on, and takes the
  difference of the two camera traces, which cancels the ground, the landing
  dip and the boom's pullback and simultaneously proves the bob moves the body
  by nothing at all. H7's own census caught the four new settings before the
  suite did: `changedValues()` in `tests/settingsstore.js` returns the name of
  any persisted setting it has no round-trip value for, so the four had to be
  given one. Done 2026-09-29, commit `94385d7`. Follow-ups **H21** (a stored
  number outside its bounds is accepted by type) and **H22** (thirteen rows
  want H20's grouping).

- **H8** Rebinding: a Controls page off the settings menu with a row per
  action, press-to-bind, conflicts shown on both rows, and defaults restored
  per row. A rebind writes the action's **first** key and leaves the
  alternate, so `W / Up` becomes `T / Up`; the row's own reset brings the
  shipped pair back. A key bound twice is **shown, never refused** — the
  game fires both and the page's job is that the player knows — from
  `bindingConflicts()` in `input.js`, so the rule is a fact about the input
  map and not about the page. Escape leaves a capture and is therefore the
  one code nothing can be bound to; a mouse button is bound by pressing it
  on the waiting cell. D58 is the judgement. The defect the check found:
  **binding a key also fired it** — the keydown reaches the Input as well as
  the menu and the listener order is not ours, so the Input is gated from
  the bind to the keyup (`swallowPress()`). Two checks, plus a third in
  H7's file for a gap this found there: the keyboard sliders moved a setting
  and never reported it, so a keyboard-only player's sensitivity and volume
  were the two a reload forgot. — `77fdad0`

- **H7** Settings that survive a reload, which is what three jobs in a row
  had been writing "until H7" about: the role row and the last map (H5) and
  whether this browser has been offered the tutorial (H6). A versioned record
  under one key; a version it does not know is ignored rather than migrated;
  a record edited by hand can only set a key the defaults have at the type
  the defaults have. **Every access is wrapped** — `localStorage` throws
  rather than returning null when site data is blocked — and a failure
  carries a reason instead of stopping the boot. The one setting deliberately
  not kept is the **debug gate**, named in `NOT_PERSISTED` and held against
  the defaults by a check in F15's shape, so a setting added later is kept
  unless somebody writes down that it is not. A reset row on the settings
  page clears the record rather than filling it with defaults. Three checks.
  — `de878a6`

- **H6** The first-run tutorial: eight moves, each cleared by doing it. The
  design is one sentence — a prompt clears on the **act**, not on the key —
  so `systems/tutorial.js` watches the controller's state after each fixed
  step and never reads the input. Two of the eight carry the argument: a
  climb counts only when the feet end 0.4m above where it began, and "slide
  into a duct" is being inside one within 1.5s of a slide step, because a
  slide that ends one step past the mouth taught the move all the same. Where
  it is offered is derived (`tutorialFits`: a duct a crouched body fits and a
  standing one does not) — the plant has two at grade, the yard none, so the
  yard asserts the opposite rather than skipping. `TUTORIAL` is a third
  configuration of `initMatch`, never a third code path. The hazard was the
  same shape as H5's: `tutorialSeen` starts false, so the three checks that
  click the real Play now state their precondition instead of inheriting it.
  Two checks, one of which drives all eight prompts through the real
  controller. — `812f16a`

- **H5** The main menu: a card per map, rendered from the map. The fork the
  job named — bake every registered map, or draw a card from something
  cheaper — was priced with four probes before a line was written. Each bake
  slice on its own clock says the last three (rooms, the Warden's ground,
  validation) are 408ms of the plant's 632 and **put nothing in a scene**, so
  the bake gained a cut: `DRAWN_SLICES` 3 of 6, `buildDrawnMap`, every slice's
  yield carrying the map so a half-built one is reachable, and a check that
  pins the cut from both sides (266 meshes at 3 slices, 265 at 2). Two eyes
  came back black — the fog is 96% of the picture at 110m, and the maps are
  lit for a dark interior — and a third, at the Shade's spawn and then at the
  site, found that **there is no exterior eye that shows the plant's inside**.
  `start()` is called after `window.BLACKLINE` is published, so nothing of the
  5.0s (4.0s of it a SwiftShader readback that is 4ms of work) is on the boot
  H4 measured. Plus the role row, How to play, Credits, and a keyboard that
  walks all five pages, which the game had no path to at all because `Tab` is
  suppressed. Five checks. — `841c66c`

- **F18** A rate held by a check that counts bursts, not rounds — F17's
  second clause, done properly. Its first form was a floor under the *hit
  fraction* and was red the day it was written (0.181 against a line of 0.19),
  because **the rounds of a burst share one aim draw**: twelve engagements are
  ~300 rounds but only ~65 trials, and a fraction over 65 moves five points
  for nothing. Counting bursts fixes the unit; **god mode** fixes the bias
  that mattered more — an engagement ends at its first landing burst, so the
  sampler stops exactly when the cone succeeds. Forty 30s windows on a Shade
  that cannot die is ~1,070 independent bursts at a standard error of 0.015,
  which reads 0.400/0.432 at the old cone and 0.541/0.579 at the new one and
  leaves [0.477, 0.495] for a line; `MIN_BURST_LANDING_RATE` is **0.486**,
  3.6 standard errors clear on both sides on both maps. A window also asserts
  it ended in ENGAGE and that the Shade came out unhurt, so a broken god mode
  cannot read as a worse cone. Proved by putting the cone back to 5.0: red on
  both maps on the rate clause alone. Costs 15s a plant run and 9s a yard run,
  1.5% of each. — `443a4a7`

- **F17** A fresh seed turned the yard's difficulty check red, and the cone
  was the reason — reproduced to the round (yard, easy, 16m, seed
  `1637054825`: 23 bursts, 119 rounds, 2 hits, alive at 30s), then read shot
  by shot: **not one of the 119 came near the body**, and seven hit the
  ground at 11.5–14.9m, exactly where a 5-degree-low round from the eye
  meets the floor. No geometry, just the cone: at 16m the Shade subtends
  ±1.22 degrees against a ±5 degree draw held for the burst's 3–7 rounds, so
  a burst is **one trial** and the kill is geometric — mean 6.3s, 1.6% of
  engagements past the 30s limit, about one fresh-seed run in four.
  `easy.aimErrorDegrees` **5.0 → 4.0** (D54) and nothing else; 3.5 and the
  per-round draw were both measured and both rejected for spending the
  separation between presets (the per-round draw ties medium and hard at 8m
  at the gun's rate-of-fire floor — that is K6's).
  `the-widest-cone-kills-at-range-and-not-once-in-a-while` drives twelve
  pinned engagements and asserts none is a stall, two of them the regression
  itself, one per map (`1637054825` the yard's, `4196849476` the plant's,
  hunted through 82 seeds at the old cone). `KILL_LIMIT` and `DETECT_LIMIT`
  untouched. — `3316d07`

- **H4** Boot — a loading screen in `index.html` (markup, so it is up from the
  first paint) naming each of the **six bake slices**; the bake is a generator
  per map with the shared tail in `mapfinish.js`, driven straight through by
  `buildMap` and a slice at a time by `bakeMap`, so there is one build path and
  two drivers; a `MessageChannel` yield between slices, because `setTimeout` is
  banned and `requestAnimationFrame` never fires in a hidden document; boot is
  a promise and `window.BLACKLINE` is published at the end, so the runner's own
  wait needed no change. No WebGL2 is `createRenderer()` returning null and a
  fatal panel — **that took 16s off every headless page load** against the
  `getContext` probe it replaced; a touch device is told and boots behind a
  dismissible one. `a-browser-without-webgl2-is-told-so-plainly`,
  `a-touch-device-is-told-and-the-game-boots-behind-it`,
  `the-bake-yields-the-page-a-frame-to-paint` — `d191a9b`, 2026-09-27,
  scheduled run.
- **H3** A version you can see — `version.json` at the root (commit, short,
  committer date, branch), written by `scripts/version.mjs` / `npm run stamp`
  and **only from a clean tree**, so `npm run suite` stamps HEAD at the gate
  and leaves the file alone mid-job; the main menu's footer reads
  `dev · 97354db · 2026-09-27` locally and `97354db · 2026-09-27` on Pages,
  because the *host* decides dev, not a field. No deploy workflow exists
  (H2), so the `Record <job>` commit runs `npm run stamp` alongside writing
  the job's hash — D52. `the-build-stamp-is-a-real-commit-the-site-serves`
  and `the-main-menu-footer-names-the-build-it-is-running` — `2af44b2`,
  2026-09-27, scheduled run.
- **H2** GitHub Pages from the working branch — a branch deploy of
  `phases-14-45` (`.nojekyll`, the branch allowed in the `github-pages`
  environment; an Actions workflow was built and refused: the CLI token has
  no `workflow` scope), an empty favicon so no host 404s, and `npm run suite
  -- --url <origin>`. Live: plant 29/29 and yard 29/29 of the regression set
  against https://papasauce11.github.io/blackline/, 0 console errors — `ab9cc59`, 2026-09-27, Josh's
  session.
- **H1** The remote — https://github.com/papasauce11/blackline, `main` and
  `phases-14-45` pushed, a repo-local credential helper (`gh auth
  git-credential`) so the routine pushes unattended; both routine prompts push
  after every commit — 2026-09-26, Josh's session.
- **F16** Every run-pair on record, and a correction to F11. F11 closed earlier
  the same run with a finding attached - two runs of a map share one page, so
  the renderer tail it had called "never paid, because the page is torn down
  first" was carried by the next run - which makes every pair of run times in
  this repo two measurements of different things. Read: the second run of the
  plant is the slower one in **every pair on record**, by 30-98s at 130 checks
  and 145-190s at 177, and the yard's gap is smaller and sometimes negative.
  The arithmetic of the close: plant run 1 went 757s → 963s (+206s, the drain
  F11 added) while run 2 went 935s → 957s (+22s), so run 2's actual checking
  got ~184s faster - that 184s was the burden, and paying it at the end of run 1
  removed it. **What falls is F11's account of where run 2 paid it**: F5's own
  verify already had `a-zero-size-viewport-does-not-blind-the-renderer` -
  run 2's first synchronisation - at 268,927ms in run 1 and **252,906ms** in
  run 2, sixteen seconds cheaper while run 2 was 189s longer. The burden is
  real and sized; where it lands is not established, and F16 names no mechanism
  rather than name a second wrong one. Flagged and unsettleable from the
  record: F11's three-placement table (753s / 989s / 765s, "each a full plant
  run") never says which run of a pair each came from, against a 178s gap - the
  conclusion survives on the within-run half of the same evidence. `judge()` in
  `scripts/suite.mjs` now reports `spreads` per map and the summary prints the
  spread in ms, as a share of the longest run, and in the pipeline wait;
  reported, never judged. `the-pipeline-wait-is-the-runs-number-and-not-a-checks`
  gained the two clauses this rests on and F11 left unheld: a **top-level** run
  drains after its last check (through `_runChecks(tests, true)`, the only way
  a check inside a run can be one), and the runner still computes the spread.
  Commit `ac96f2b`.

- **G2** The traps got a home, and this page got under 400 lines. D47 chose
  option 2: `HANDOFF.md`'s Environment traps - 203 lines of its 578, two thirds
  of the page every run pays to read, against a section a run reads once and
  deliberately - moved to a sibling `TRAPS.md` with a header saying what the
  file is and that a trap is retired by name in `PROGRESS.md` and never by
  deletion. `HANDOFF.md` is **394 lines**, which is G1's unreachable target
  reached; the pointer left behind keeps the heading (the scheduled task's
  prompt falls back to it while it exists) and keeps two traps in full, the two
  a reader of that page should never be without. The one thing the move needed
  was the line in the routine's own prompt, outside this repo, which is what
  made it Josh's and not the routine's; it was edited in the same stroke.
  Nothing was retired. New check `traps-md-holds-the-traps-and-handoff-points-at-it`
  in `src/tests/donedef.js` holds both ways it could be undone - TRAPS.md gone
  or emptied below a floor of 25 traps, and HANDOFF.md back over 400 - and
  proved red with the file moved aside. Commit `3d355be`.

- **F11** One check was a quarter of the plant run, and the quarter was a
  wait. D48 chose option 3 and this carried it out.
  `AutoSuite.drainPipeline()` is the suite's own synchronisation in two halves:
  a **polled fence** (`fenceSync` plus `clientWaitSync(sync, 0, 0)`, which
  answers at once) that yields a task and beats four times a second while it
  waits, and the bounded `getError` drain behind it that clears the error
  state. A check declaring `glSync: true` is drained for by the runner before
  its own clock starts; a top-level `runChecks` drains once more after its last
  check; the total comes back as `pipelineWaitMs` and the run line prints it. A
  nested `runChecks` does not drain at the end, or a check driving the runner
  would pay the very wait this moves off a check.
  `a-zero-size-viewport-does-not-blind-the-renderer` keeps all five assertions
  and 265,944ms became **24ms** (yard 174,279ms → 19ms); the slowest check in
  the suite is now `every-route-reads-lit-from-its-foot` at 77s, so `--stall`
  came down 600s → **240s**, with `--stall-wait` (600s) for the declared wait.
  The fence does see the tail and does poll: the new check's own drain answered
  in 30,306ms across **61 beats**, one every 250ms as written. And it found
  what the wait had been costing - two runs of a map share a page, so run 1 left
  its tail behind and run 2 carried it, which is why the second run of a map had
  always been ~180s slower. The pairs now agree (963s/957s, 646s/653s) for one
  tail per map per suite. New `src/tests/pipelinewait.js` holds all of it,
  including both halves of who is drained for. Commit `645370a`. **F16 corrected
  one clause of this**: the burden is ~184s and real, but it is spread through
  run 2 and not paid in its first synchronisation, which F5's own readings
  already showed.

- **F15** The one documented way past a red gate, closed. `judge()` in
  `scripts/suite.mjs` dropped every id in `scripts/suite-skips.json` before it
  computed red or flaky - `skipped.push`, `continue` - so a check named there
  left the run green whatever it answered. Right for the one entry in it, and
  also a one-line way to make any red check vanish; the rule about what may go
  there lives in the scheduled task's `SKILL.md`, outside this repo, and
  nothing held it. Proved before it was fixed, two runs of one command with a
  deliberately-failing check registered through `--pre`: untouched file
  `"ok": false` and exit 1, two lines of JSON added `"ok": true` and exit 0.
  Two halves built, because either alone can be walked around. New
  `src/tests/skiplist.js` (143 lines) holds the file and its own `ALLOWED`
  list to the same set **both ways**, every skipped id to being a check the
  registry actually holds, every reason to being present, 40+ characters and
  naming the hardware that is the only ground the rule allows, and its own id
  to being absent from the file. `scripts/suite.mjs` honours a skip on a map
  only while that check ran and passed there: `guardGreen` per map, absent
  counting as not green, a withheld skip judged like anything else and named
  in `skipsWithheld` and in a `SKIPS WITHHELD` summary line. Red proved four
  ways, each a real edit reverted after - an undeclared entry (all three
  clauses at once), the real entry deleted, and the guard's own id added,
  which came back red *and* took its own skip away, the frame-budget check
  with it. What it cannot see is said plainly: whether a reason is true. 4ms
  then 3ms a map, 0 flaky. Commit `1c92f48`.

- **F14** The suite counts itself. Nothing asserted the AUTO registry's size
  or its wiring: delete one `registerX(debugTools);` line from
  `registerAutoTests()` in `tests/index.js`, leave the import alone, and
  `node --check` passes, the page boots, that module's checks are registered
  nowhere and the gate exits 0 on the smaller suite - nothing red not being
  the same as everything run. Measured first through `npm run probe`, because
  the arithmetic had to be a fact before a check could assert it: 56
  registrars imported and all 56 called, 185 registrations declared in the
  modules' text against 184 live. Both ends of that gap are real -
  `a-staged-hang-never-returns` is registered only under `?hang=1` (F10), and
  `heartbeat.js:63` writes its id as a file-local const, so the first probe
  regex read 184 against 184 and **balanced by coincidence**, one miss
  cancelling one conditional. New `src/tests/registry.js` (131 lines) holds
  four things: every imported registrar called exactly once and nothing else
  called (order deliberately not asserted - `registerPerformance` is last on
  purpose); every declared check registered; every registered check declared;
  and the conditional ones named with their reason and still declared, since
  an entry for something that has gone is an entry the next missing check
  hides behind. An id the census cannot read is red with its file and line,
  never skipped - skipping is what a careful author does and it is wrong
  here, because the failure being closed is a count that quietly falls. What
  it cannot see is said plainly: a module dropped from both lists at once
  leaves nothing in `index.js` to compare against, and `MIN_TEST_MODULES`
  only catches the registrar collapsing. Red proved by deleting
  `registerScuff` and by making `SELF` unreadable while keeping it valid.
  892ms cold, 346ms warm, 0 flaky. Commit `be232ec`.

- **F13** The two bans the spec states, held by the gate at last. Section 18's
  definition of done carries "`Math.random()` appears nowhere in `src/`";
  Section 9 and the Section 15 risk register carry "no `setTimeout` for any
  gameplay-affecting timer". Both are why the seeded rng and the ticked effect
  registry exist, and both were gated by nothing - the weekly audit greps the
  tree and reports a count, the suite never looked, so a run that landed a
  third call passed green and the drift surfaced up to seven days later.
  `no-source-file-calls-math-random-or-sets-a-timer` in `tests/donedef.js`
  reads every module the page loaded - the Resource Timing list the two checks
  beside it read, 135 of them; a file nothing imports never executes, so the
  loaded set is the set the bans are about - and holds three things: no call
  to `Math.random(`, `setTimeout(` or `setInterval(` outside the one file each
  ban allows; each allowance still exactly one call, because an exemption for
  something that has gone is one the next call inherits without arguing; and
  each allowed call argued in a comment within eight lines above it, because
  an exemption living only in a table is one nobody reading the code can see.
  Prose is told from code line-locally - a banned word on a line starting `//`,
  `/*` or `*` is a mention - rather than by a comment-and-string scanner, which
  can desync, and desyncs read green. The check scans itself: the first version
  spelled the three calls out beside their patterns and went red on its own
  table, and the fix was to delete the field rather than exempt the file -
  `callName()` reads each label back off its pattern's source. Red proved three
  ways, each a real edit reverted after: a call added to `timestep.js`, the
  word "deliberately" removed from over `audio.js:97`, and `audio.js`'s draw
  replaced so the allowance named nothing. 389ms a run, 0 flaky, and its green
  detail line is a census a later run can read without running anything.
  Commit `8ce149b`.

- **F12** `?seed=` reaches the fuzz and soak checks. The 2026-09-20 audit's
  own recommendation, which had been written into `PROGRESS.md` and never
  transcribed into this queue; it sat there four days while the queue emptied.
  `--query "seed=N"` reached nothing, because `initMatch` prefers an explicit
  seed and all sixteen exploratory seeds across seven modules passed one - so
  the weekly fresh-seed run had been re-running the builder's own seeds under
  a new name since it started, and two audits' "14 checks green on a fresh
  seed" meant only that the pinned seeds were still green. New
  `src/tests/seeds.js` (214 lines) owns `exploreSeed(label, fallback)`: the
  fallback when the URL names no seed, so the gate is unmoved and cannot
  become flaky, and a mulberry32 draw from the URL seed mixed with a hash of
  the **label** when it does - the label and not the number, because
  `traversalfuzz.js` and `wardenground.js` had both picked 20260914. Every
  exploratory seed is now a module-level named constant, so the census is
  complete before any check runs whatever the run was subset to.
  `src/config.js` grew `seedInQuery`, and `deriveSeed` is written in terms of
  it. The three seeds whose *subject* is reproducibility (`engine.js`
  0x5eed1234, `determinism.js` 20250814, `ai.js` 0xa17ea5) are untouched and
  the check asserts they stay that way. **Both directions of the check were
  driven red on purpose** before being believed. Verified: plant 174 / 1 / 8
  (760,649ms, 942,528ms), yard 155 / 1 / 27 (468,644ms, 604,053ms), exit 0,
  0 red, 0 flaky, 0 console errors - one more check per map than the gate
  that opened the run, and the same run times. Full write-up in
  `PROGRESS.md`, "F12". Commit `49c8f67`.

- **G1** `HANDOFF.md` back to one page. **1,846 lines to 533**, a 71% cut.
  The ~30 per-job narrative sections are gone and replaced by an index
  naming every one; because every `PROGRESS.md` entry is titled with its job
  id, the index needs no second column. Before deleting, each of the 27
  removed job ids was confirmed to have a PROGRESS entry — 27 of 27, by
  script. The three sections carrying something found nowhere else (the
  plant-rule checks' locations, F3's split, the census's climb rule) were
  kept, the first folded into the plant rule. Drift fixed: the old file
  claimed both that Josh decided D13 and that D13 still blocked; in fact
  **every entry under DECISIONS.md's Blocking heading is decided**, so
  nothing is blocking, and Provisional entries are no longer written up as
  open questions. **The under-400 target was not met** — 345 lines is
  everything but the traps, so 400 would leave them 55 lines for thirty
  traps, and they cannot move out because the routine's own SKILL.md names
  that section. G2 and D47 carry the choice. Suite unchanged. `3e129f2`,
  2026-09-23.

- **F10** A hung gate dies, and says which check hung. `src/ui/autosuite.js`:
  `beat()` publishes a monotonic `seq`, `done`, `total` and the id in
  flight on `debugState.suiteProgress`, one beat before every check and
  one after; `yieldTask()` gives up a whole task at each boundary,
  because a run of synchronous checks only ever yields microtasks and
  the watcher's second `page.evaluate` needs a task to run in — without
  it the heartbeat reads as standing still through a healthy run.
  `scripts/watchdog.mjs` (new): `withDeadline` races the run against
  the beat standing still and throws, naming the check in flight, for
  `suite: crashed: run timed out` and exit 2; a bounded `teardown()` on
  the `finally`, on the catch and on SIGINT/SIGTERM/SIGBREAK;
  `otherRunners()` names an older `suite.mjs` at startup, in the report
  and in the summary. `--stall SECONDS` (default 600), `--details` now
  carries per-check `ms`. suite.mjs 507 lines after the split,
  autosuite.js 404, watchdog.mjs 181.
  `the-suite-heartbeat-advances-and-names-the-check-in-flight`
  (tests/heartbeat.js, every map) holds the beat it is itself run under
  to its own id and three probes through `runChecks` to their ids,
  counts and a strictly rising sequence; red when `beat()` is stubbed.
  The staged hang (`?hang=1`, off by default) made the runner exit 2 in
  130s naming `a-staged-hang-never-returns`, leaving no orphan. Verify:
  plant 173/1/8 (748s, 938s), yard 154/1/27 (467s, 613s), 0 red, 0
  flaky, 0 console errors. Found: the slowest single check is 269s, so
  the stall default is measured, not guessed — F11. `35f9d62`, 2026-09-23.

- **E6** Post-processing (D10, D46). `src/post.js`: the scene into a
  half-float multisampled target, a bright pass at half size over 0.5
  linear luma (the emissives, never a lit floor), two Gaussian blurs,
  a composite adding the blur at 0.8 under an elliptical vignette (0.55
  to 1.25 of the half-diagonal, 0.3 off), then C3's feedback quad over
  the top on its own layer. `SETTINGS.post` is a settings row, on by
  default; off is one pass. pixels.js's lens reads through it, so every
  pixel check reads what ships: the route edges 158-182 (224-227) with
  contrasts 0.75-0.78 (0.79-0.83), the site tint down to 0.13 for the
  linear multiply (D44 superseded). `renderer.info` is reset once a
  frame in `post.render`, so a frame's draw calls count the passes.
  `post-processing-blooms-the-emissives-darkens-the-corners-and-is-a-
  switch` (tests/post.js, every map): the ring round a lamp fixture 22
  to 78 luma (plant), 35 to 112 (yard); the corners of a floor view at
  0.85x, the centre within 2%; the hit marker 45px either way; 7 passes
  on, 0 off; the row switches. The frame-budget clause is Josh's GPU's
  (PLAYTEST.md). Spec 20.32. — 2026-09-21, scheduled run, Josh present,
  commit `07942d7`.
- **E5** Map materials, `yard`. The yard opts into E4's kit with its own
  set (`CONFIG.map.yardFinishes`): every container `corrugated` (a
  glossy ramp, a grime with `ridges` - a cosine profile across the tile,
  nine to 2.4m, the troughs 22% darker - `grimeAt` in mapmaterials.js),
  the ground and the fence `wet` (a lower concrete with puddles), paint
  and glass the plant's. The decal atlas is 4x2 with `rust` (a band up
  from the foot, broken and pitted) and `stencil` ("BLKU 2607 1", a 3x5
  font in code), both toon-lit paint; `src/maps/yarddecals.js` lays
  seventeen: six rust bands, four stencils, tracks through both gates, a
  kerb, three oil stains, a drip. `the-yard-is-corrugated-wet-and-
  numbered` (every material on its finish, the ridges by difference and
  as crossings, the puddles by difference) and `the-yard-wears-its-
  decals-on-its-faces-in-two-draw-calls` (tests/yardmaterials.js; the
  plant's helpers exported from materials.js). Container side: grime spread 2.61, darkens 5.8, ridges 19/19/23 crossings; wet ground spread 1.80, darkens 3.4 at luma 25; the pools 21.1/17.9/14.5 (24.7/22.6/19.4), every relation held; the plant's checks to the digit. — 2026-09-21,
  scheduled run, Josh present, commit `02212df`.
- **C7** The site is a tinted floor, and the HUD names it (D8). The
  ring, `M.marking.siteRing*`, `site.ring`, `addDecal` and the pulse in
  `map.update` are gone; `bakeSiteTints` (src/mapdecals.js, laid by
  `addSite`) tints every floor plate inside a site's room - one multiply
  quad per plate, one mesh for every site - white pulled toward hazard
  orange by `siteTintStrength` 0.28 (D44): R/B up 1.14-1.17x, luma down
  7-9% on every site floor of both maps; lit-pools, the mouths and the
  routes unchanged in every relation. `#bl-site` in the HUD's prompt
  panel reads "SITE A - Turbine Hall" for either role by its own
  position (`siteHere` in hudstate.js); the plant prompt is the Shade's
  alone. `SITE_SAMPLE_OFFSET` (tests/pixels.js) keeps the floor checks
  on the ring's old spot. `the-site-floor-is-tinted-warm-and-the-ring-
  is-gone` and `the-hud-names-the-site-you-stand-in` (tests/sitetint.js,
  every map; visual.js is at 588 lines). Spec 20.30. — 2026-09-21,
  scheduled run, Josh present, commit `a1a8c40`.
- **B5d** The defuse reach is a clear line (D27: no defusing through a
  floor). `withinDefuseReach(foot, at, collision)` (systems/plantrule.js)
  is the two distances and then a line: from one of six points on the
  segment from the Warden's feet to its raised hands (`DEFUSE_LINE`,
  each a 0.1 skin off the floor) to the charge 0.1 off its surface, no
  solid box between, glass included. The world is required, so no
  caller measures the distances alone; the defuse in objective.js and
  `canDefuseAt` both pass it, and the census's two call sites do. The
  census: 366 legal spots to 364 of 381, the two duct roofs under the
  deck and nothing else; the AI's DEFEND stands where the reach accepts
  (`defuseSnapFor`, `standAt`'s `accepts`), arrives by the reach, and
  the room-A sample is the south duct's lip in 8.2s, not the roof
  through the deck.
  `the-warden-defuses-along-a-clear-line-never-through-a-floor`
  (tests/defuseline.js, plant): a charge on `vent-low-north-roof`, the
  Warden stood on the deck cell over it inside the distances, no defuse
  in a second; beside a crate top from below, the defuse starts; the
  slab the line meets made non-solid, the reach accepts the deck cell.
  — 2026-09-21, scheduled run, Josh present, commit `88d0813`.
- **F9** A probe. `npm run probe -- [--map id] [--out dir] [--query q]
  <file.js> [...]` (scripts/probe.mjs): loads the page on one map, stops
  the loop, warms 60 frames, runs each file's text as an async function
  body with `h` and `THREE` in scope, prints what it returns as JSON and
  writes any `pngs: [{ name, dataUrl }]` to shots/ first; a throw is
  exit 1. The server, the launch, the page and the map load are
  `scripts/headless.mjs`, shared with shot.mjs (which now imports it);
  suite.mjs keeps its own copy with a keep-in-step note, since it runs
  on import and adds a throttle token. Proven on F8's own probe
  (`a-wall-the-key-lights-from-behind-reads-plain`'s readings, the PNG
  of the wall) and `a-look-at-both-figures-photographs-every-eye`
  through the shared launch. — 2026-09-21, scheduled run, Josh present,
  commit `f503551`.
- **F8** The key light gives nothing to a face it lights from behind.
  E4's stripes were the shadow term on a wall the key lights from
  behind: three's shadow pass draws back faces, so the depth stored for
  the east shell wall's inner face was its own, and a toon ramp lights
  the back half of dotNL where a Lambert would have hidden the
  comparison of a depth with itself. `noKeyLightFromBehind(material)`
  (src/mapbake.js, every material the cache makes, one program key)
  resolves `lights_fragment_begin` and multiplies the key's shadow term
  by `step(0, n.L)`; the fill, the hemisphere and the lamps still wrap.
  `a-wall-the-key-lights-from-behind-reads-plain` (src/tests/keylight.js,
  plant): three rows across the wall from E4's eye cross their smoothed
  copy 2/0/1 times (ceiling 6), 23/21/12 with the patch stripped at
  runtime and 2/0/1 again restored; the shadow on, the key behind the
  wall, every map material patched. Every plant light reading unchanged
  to the digit but one landing edge's surround, darker (contrast 0.83
  from 0.80); the yard's the same. — 2026-09-21, scheduled run, Josh
  present, commit `84315c3`.
- **E4** Map materials, `plant`. Three finishes by palette colour
  (`src/mapmaterials.js`, `CONFIG.map.finishes`; a map opts in with
  `new GameMap(..., { finishes })`, the plant does): concrete matte on
  an eight-step ramp, paint glossy on three hard bands, glass never
  black; a grime texture per finish generated from a hashed lattice
  noise (no image, no rng), world-projected by `applyWorldUVs` so boxes
  share a grain, multiplied into the colour. Decals (`src/mapdecals.js`,
  `src/maps/plantdecals.js`): a 2x2 atlas drawn in code - stain, drip,
  scuff, hazard kerb - twenty quads on the plant merged into two meshes,
  the grime kinds a multiply (`premultipliedAlpha: true`, r180 insists),
  the kerb toon-lit; none near a climb, a mouth or a ring.
  `the-plant-is-dressed-in-three-finishes-and-the-grime-is-on-the-wall`
  (every material on its finish's ramp and grime, ramps as configured,
  the grime by difference under a lamp: concrete spread 4.1 / darkens
  7.8, paint 2.0 / 6.5) and
  `the-plant-wears-its-decals-on-its-faces-in-two-draw-calls` (every
  decal on a face clear of the sites, every floor stain a tenth darker
  and the deepest 4 luma, the kerb drawn, two calls). Pixel checks:
  mouths 0.26-0.88 (0.26-0.81), routes 0.29-0.63 (0.30-0.61), lit pools
  site A 24.5 (28.5) with hall over vault 2.40x (2.24x) - the grime
  takes a seventh off a lit floor, D43. — 2026-09-21, scheduled run,
  commit `2c25f18`.
- **F7** A look at a pose. `npm run shot -- --pose <names|all>`
  (scripts/shot.mjs) calls `photographPose(h, name)` (src/tests/look.js)
  per name: `strike(h, name)` (tests/animation.js, factored out of E3's
  check, which now drives through it) puts the Shade in the state
  through the real keys - walk and sprint mid-stride, crouch, slide,
  rise, fall, landing, vault 44%, mantle 40%, grab 56%, hang, pullup 51%
  - or free roam holds the Warden's sights up for `aim`; the other actor
  hidden, the eye 4.5m off the body at the first of six three-quarter /
  side angles in open air with sight of its middle, the drawing buffer
  as `shots/look-<map>-pose-<name>.png`, one line per pose with the state
  the body was in. `a-look-at-a-pose-photographs-the-state-named` (every
  map): every one of the thirteen reaches its state, finds an eye and
  returns a PNG with the body on at least 3000 pixels (plant 4397-20489,
  yard 4480-20489). `photograph()` untouched; the plain shot's coverage
  moves a dozen pixels between runs with E3's breath (27630 / 22753 /
  28106 / 8570 / 887 on the plant), not byte-identical. — 2026-09-20,
  scheduled run, commit `f7091c3`.
- **E3** Animation. `src/entities/pose.js`: one target record per body,
  filled in place every frame, every limb group eased toward it the
  shortest way round over `POSE_BLEND` 0.2s - a state change is a
  movement, no frame allocates. The gait's phase advances by the ground
  covered, half a cycle per stride of the band's footstep, amplitude by
  speed (agentvisual.js `_posture`, enforcer.js `_posture`; the numbers
  in each file's `POSE`). The Shade: the breath, the crouch, the slide,
  the air rising and falling, the reach when a press has armed a climb
  at a face, the vault, the mantle, the grab and the hang (as B8), the
  pull-up with the hands over the front, the landing while the legs take
  it. The Warden: the roll, a bob, a sprint lean; the sights raise both
  arms by the rifle's carry pitch and then the aim's, so the rifle points
  where it looks and the head takes the aim; the stun sags.
  `the-shade-has-a-pose-for-every-state-and-a-stride-for-every-step` and
  `the-warden-walks-heavy-and-raises-the-rifle-to-where-it-looks`
  (tests/animation.js, every map): every state through the real keys,
  each pose at least 0.25 rad from standing and from every other (the
  closest pair, rise and fall, 0.46), the leg across the vertical once a
  stride of the ground covered (walking, crossings 2.10m apart against
  the 2.1m stride; sprinting 2.60 against 2.6; a swing on the clock
  reads 2.5 and 3.4), no swing standing, the pull-up's left arm at 1.97 rad half way, the
  sights raising the right arm 0.70 -> 1.05 rad and the hand 0.15m,
  looking up 0.6 raising it to 1.65, the carry back within 0.000 after.
  Spec 20.26, D42 provisional. — 2026-09-20, scheduled run, commit
  `db988e2`.
- **F6** A look, headless. `npm run shot -- [--map id] [--out dir]`
  (scripts/shot.mjs: the suite runner's server and launch, repeated) loads
  the page once per map and calls `photograph()` (src/tests/look.js):
  both actors on the figure checks' stand (`standAndEyes`, exported from
  tests/figure.js), spread across each eye's line of sight so neither
  hides the other, a frame from every eye in open air - front, side and
  three-quarter at 4.5m, down the lane at 8m and 25m -
  `renderer.domElement.toDataURL()` after the lens's render, written to
  `shots/look-<map>-<eye>.png` (gitignored), ~30s a map.
  `a-look-at-both-figures-photographs-every-eye` (every map): a PNG from
  the front, 8m and 25m eyes always and the side eyes when in open air,
  the bodies on at least 6000 / 2000 / 300 pixels (plant 27590 / 8610 /
  886, yard 27882 / 8244 / 864). — 2026-09-20, scheduled run, commit
  `fc2bebe`.
- **E2** The Warden. `WARDEN_FIGURE` (entities/wardenmesh.js, split out
  of enforcer.js): a domed helmet with a brim and a `wardenSteel` visor
  sat on the shoulders over a collar, no neck showing; gunmetal vest
  plates proud of the orange chest, a belt of hips over the legs (25cm
  of nothing between chest and legs before), pauldrons the widest row;
  short legs at 0.22 splayed to boots at 0.30; a rifle at the low ready
  in the right hand's part, built in that arm's frame from the rest
  pose (`riflePieces`), so the stun drops it and E3's aim can raise it.
  The carry is `arm.rest`, read by enforcer.js - the old -1.15 held the
  arms behind the back. Six merged parts on one material with vertex
  colours and six hulls grown 6mm (`part`, now in entities/parts.js,
  shared with the Shade): 12 draw calls, were 16.
  `the-warden-and-the-shade-are-told-apart-by-silhouette-at-25m`
  (tests/figure.js, every map): both figures as flat shapes from the
  same 25m eye, front and side - the Warden 40x26 (1.5:1), helmet 10px
  over shoulders 26, its middle 41% of its height ahead of its helmet
  from the side; the Shade 40x12 (3.3:1), hood 10 over 6, -3%; each
  bound the other's opposite. Spec 20.25, D41 provisional. — 2026-09-20,
  scheduled run, commit `41fb56c`.
- **E1** The Shade. `FIGURE` (entities/agentmesh.js): a hood round the
  head open at the face over a charcoal lining, a short cowl over the
  shoulders, the torso narrowed to 0.14 with its top the neck under the
  hood's rim, thin long limbs at the old pivots and reach (the hang's
  glove still lands on the lip), gloves and boots kept. Each of the six
  limb groups holds ONE merged geometry with vertex colours
  (`mergePieces`, `part`) on one toon material carrying the rim, plus
  one hull on one outline material grown 4mm per primitive
  (`grown`): 12 draw calls, were 20; no skeleton (Section 4), so
  agentvisual.js poses the same six groups unchanged.
  `materials` is `{ body, outline }` and detection scales `body.color`.
  `the-shade-reads-as-a-hooded-figure-at-8m-and-25m` (tests/figure.js,
  every map): a flat-white silhouette from a clear lane, 3.4:1 tall,
  hood 28px over neck 11px at 8m and 10 over 6 at 25m, six parts, one
  material, 12 calls. Spec 20.24, D40 provisional. — 2026-09-19,
  scheduled run, commit `d063252`.
- **D7** The regression set whole on every map. `src/tests/anymap.js`:
  five checks that search the map they are on, one for each clause the
  plant's five named checks held in the set -
  `a-body-driven-into-any-solid-never-passes-through` (check 1: from
  every site and Warden spawn, four headings, 6.5/50/200/1000 m/s,
  every step's path swept by hand against every solid taller than a
  step, so a tunnel that lands in open air is caught),
  `every-declared-route-is-driven-from-the-ground-to-its-landing`
  (check 3: `map.routes` stage by stage through the controller from
  walkable ground, forty frames to settle, feet on the top in open
  air), `no-climb-the-rule-names-rises-through-a-solid` (the mantle
  check's three generic clauses, factored to `mantleClauses` in
  tests/routes.js and shared with the plant's check),
  `a-lamp-lit-site-reads-lit-and-the-darkest-ground-reads-dark`
  (checks 8 and 9: the brightest site at least `LIT_METER` with
  headroom, the darkest of a 2m grid over the Warden's ground under
  25), `a-round-stops-at-cover-and-reads-the-head-line` (a clear lane
  for the head line, three pieces of cover found among the solids).
  The plant's five stay in the full suite as they were and out of the
  set (their spec lines no longer claim the number; `regressionChecks`
  names the generic ids). `the-regression-set-resolves-to-real-checks`
  is red on any map where the set has a check for another map or an
  uncovered number. U: 29 checks on the plant and 29 on the yard, 0 not
  for this map, every number covered. Spec 20.23. — 2026-09-19,
  scheduled run, commit `83ec7fc`.
- **D6** Both maps in the gate. `npm run suite` runs every map the
  registry lists (`registeredMapIds()`, scripts/suite.mjs, reads
  `src/maps/index.js` as text), twice each, judged per map; `--map`
  narrows, `--regression` runs the page's regression set per map and
  times it. `AutoSuite.regressionSet()` resolves the set for the map the
  page is on - what runs here, what is registered for other maps, which
  Section 16 numbers only those cover - `runRegressionSet` says it in
  the console, and `the-regression-set-resolves-to-real-checks` holds
  the split on every map. The menu's default was `plant` already (D1,
  `DEFAULT_MAP_ID`). Measured headless: the plant's set 29 checks in
  60s, the yard's 24 in 24s (5 are the plant's - D7); the done-when's
  "under 20s" is a GPU-tab number this machine cannot read, and
  PLAYTEST.md asks Josh for it. Plant 154 passed, 1 failed, 6 not for this map, yard 137 passed, 1 failed, 23 not for this map, twice
  each, 0 red, 0 flaky. — 2026-09-19, scheduled run, commit
  `ddb702a`.
- **D5** AI on the yard. `litLane(h, length, stands)` (tests/lanes.js):
  a clear run the map's lamps light to half the meter at every stand;
  `ai-state-machine-follows-section-11`,
  `each-difficulty-is-quicker-to-see-you-and-quicker-to-kill-you` and
  `the-warden-fires-in-bursts-of-rounds-at-the-torso` stand on it and
  run on every map (the plant: `hall-north`, D33's table unchanged; the
  yard: north from site C up the gate lane, 63 / 80 on the meter, kills
  within a third of a second of the plant's). Two AI fixes on every map
  (ainav.js, spec 20.21): a goal within `ai.directRouteRange` (10m) is
  planned over the ground from the Warden's feet, not by way of the
  graph node nearest it (which on the yard stood beyond the noise - the
  Warden walked past the Shade); and stuck means a route not yet reached
  (`_meansToMove`) - a kneeling Warden was re-pathed every 2s of its
  defuse and walked off to the nearest node and back, twelve times in
  nine rounds. `the-warden-plays-three-matches-on-this-map-without-a-
  stall` (tests/aisoak.js, every map): three best-of-fives, every round
  from a different spawn to a different site, all defused on the clock,
  feet on the ground every step, a camera every match, at most three
  re-paths (0 on both maps). — 2026-09-19, scheduled run, commit
  `fa57703`.
- **D4** Yard lighting. Night (D9): four floodlight masts (`MASTS`,
  `MAST`, maps/yarddata.js - a pole and an arm thinner than a body, the
  lamp 6.5m up over bays A, B, C and the gate) and a fifth lamp under
  the walkway's floor; the lamps 2.5x the plant's pendants (C's half);
  `addLightRig(rig)` takes the map's numbers (hemisphere 0.2, a cool
  fill 0.14 from overhead, the key 0.3 warm) and `aimKeyLight` points
  the one shadowed key from bay C's mast head - the mast that covers the
  most Warden ground inside the ring, 2274 cells - at the centre, 28°
  up. `lit-pools-and-dark-gaps-are-actually-contrasty` green on the
  yard: 26.9 / 24.5 / 21.0 over a sky of 8.1 / 3.0 / 8.1. Checks
  (tests/yardlight.js): `the-yard-is-floodlit-from-masts-at-night`
  (the masts, the key's mast by count, its aim, colour, elevation),
  `the-yard-is-dark-between-its-pools` (gaps and a key shadow under half
  the dimmest pool and above black, the sky under a third of the
  brightest pool). Found: the plant's fill colour lands nothing.
  Spec 20.20, D39 provisional — 2026-09-18, scheduled run, commit
  `e5e55cb`.
- **D3** The Warden's walkway. A glazed run 7.2m up over the mid lane's
  north edge (`WALKWAY`, maps/yard.js), one flight of 24 treads up the
  west side of the gate lane (`addStaircase` takes `steps`), rails both
  sides, a metre of parapet, glass to a roof at 2.3m, three slots (0.4 x
  0.95m: end faces to bays A and B, the south face to C), the door the
  stair's mouth. Glass is `addSolid({ glass })`: solid to a body, a round
  and a blade, nothing to a line of sight. The knife gained the world
  test it never had (open air torso to torso, every solid box; spec
  20.19). Checks (tests/walkway.js): `the-walkway-is-glazed-and-shoots-
  only-through-its-apertures` (4 eyes x 40 points, the real gun through
  the west slot and at the pane, the real knife the same),
  `nothing-climbs-to-the-walkway-and-the-warden-walks-up` (D12's
  sentence over the geometry, the rule with and without a staged perch,
  the human Warden up the stair and along the run),
  `a-knife-stops-at-a-wall-a-body-cannot-pass` (every map). Found: the
  Warden's ground walked the container deck from the ninth tread until
  the stair got its west rail. D37 provisional (as built), D38 blocking
  (may the Shade walk the stair) — 2026-09-18, scheduled run, commit
  `8d189d4`.
- **D36** The tap window for a hang is 0.30s from key-down (grab +
  `hangHoldDelay`), not the 0.18s grab alone — a 250ms tap went over; the
  tap/hold check now has a 250ms tap and a 500ms hold — 2026-09-17, Josh's
  session.
- **D2** Yard blockout. `maps/yard.js` and `maps/yarddata.js`: inside
  the site fence a 60 x 42 working yard walled by a ring of one-high
  containers with a gate north and south and a 40ft laid across each as
  an arch (the Warden under, the Shade over; the ring's tops one
  surface); bays A and B either side of the gate lane, each walled by
  the ring and two 12m rows and open at the corner they leave, C across
  the south with the lane's gap and the rear gate; a two-high stack in
  A and B, a three-high on C's west wall, storage blocks of stacks
  either side of C; pallets (every route's first step on foot), a skip,
  a flatbed trailer (its crawl space the yard's "inside anything"), a
  gatehouse with a one-face pallet slot. The container is a 2.9m high
  cube (D35): one high a jump and a grab, two high needs a stack. 71
  boxes, 21 waypoints, 9 routes; every row and stack touches the ring
  so the one-high tops are one connected deck. Checks (tests/yard.js):
  `the-container-tops-are-one-connected-deck`,
  `one-high-is-a-jump-and-two-high-needs-a-stack`; `plantableSpots`
  enumerates crawl spaces and the inside-anything checks take them; the
  room-entry derivation splits a run at a sill change (found under bay
  B); five open-floor checks find a lane on the map they run on
  (tests/lanes.js) and the hang-under-a-lid case searches for a lidded
  lip; three lit-lane AI checks scoped to plant for D5. On the yard:
  127 passed, 2 failed (the frame budget skipped; `lit-pools`, D4's),
  26 not for this map; the census 58 surfaces, 163 approaches, 11 leg
  ups all on routes; 151 of 151 approaches climbed. Spec 20.18.
  `cafc97f`, 2026-09-17, scheduled run.
- **D1** Map plumbing. `src/maps/index.js` is the registry (`plant`:
  "Meridian Substation", `src/map.js` and `mapdata.js` moved to
  `maps/plant.js` and `maps/plantdata.js`; `yard`: "Container Yard",
  `maps/yard.js`, an empty fenced plane with three open bays, three
  sites, the spawns, four lamps and eight waypoints - D2's to replace);
  `buildMap(id)`, `requestedMapId(search)` for `?map=`, `mapUrl()` for
  the menu's *map* row, which reloads the page on the next map keeping
  the seed and the gate (D34). `GameMap` carries `id` and `name` and
  places sites and spawns (`addSite`, `addShadeSpawn`, `addWardenSpawn`)
  and the shared light rig (`addLightRig`) itself; `validateMap(map,
  expects)` takes each map's own counts. The suite is parameterised over
  the map: `maps: ['plant']` on the 23 checks that name the substation's
  geometry, reported *not for this map* elsewhere and never run there;
  the runner takes `--map plant,yard`, loads the page per map, judges
  red and flaky per map and refuses a page that booted a different map
  than asked. Yard census: 108 green, 21 honestly red (nothing to climb,
  no wall to mount on, no perch in a site room), listed under D2. Checks
  (tests/maps.js): `every-registered-map-builds-and-the-page-is-on-the-one-its-url-asked-for`,
  `the-menu-offers-every-map-and-its-map-row-asks-for-the-next-one`,
  `a-check-registered-for-another-map-is-reported-not-run`; the briefing
  check requires the map's name. Spec 20.17. `5ee5798`, 2026-09-17,
  scheduled run.
- **C6** `PLAYTEST.md` for Josh: how to run it (the playtest build,
  `?debug=1`, `?seed=`, the settings), what to look at newest first (the
  Warden shooting straight with D33's numbers, the briefing and end
  screens, the feedback, climbing without markings, where you may plant -
  each with the checks that hold its mechanics and what is left for
  eyes), what cannot be verified without eyes (the frame budget on a GPU,
  looks, sounds, feel, the Warden as an opponent), known issues and open
  questions (D27, D25, D8, D33), and how to answer. `HANDOFF.md` links it
  at the top. Check `playtest-md-exists-is-linked-and-names-real-checks`
  (tests/donedef.js): the four sections, every backticked check id
  registered, HANDOFF.md mentions it. `866b2c2`, 2026-09-16, scheduled
  run.
- **C5** The difficulty pass, driven by the checks. The preset values
  (`ai.difficulty`: fill, aim cone, reaction delay) were already in
  config and are unchanged; the instrument found the gun.
  `each-difficulty-is-quicker-to-see-you-and-quicker-to-kill-you`
  (tests/difficulty.js): a lit, still Shade 8m and 16m up the hall lane,
  eight seeds per preset, time-to-detect and time-to-kill both required
  to fall from each preset to the next in config order. Its first run:
  0 of 52 rounds hit on every preset - ENGAGE aimed at `lastKnown.y`,
  the Shade's feet; a "burst" was 3-7 steps, one round, sometimes two;
  the aim error was a pitch-only bias held for the whole fight. Now the
  gun aims at the torso the eye sees, a burst is 3-7 rounds counted as
  the gun fires them (`combat:shot`), the cone is yaw and pitch redrawn
  per burst (`_drawAimError`); and god mode covers the rifle
  (`Combat.isGodMode`), which only ever guarded the frag. Measured:
  8m detect 7.35/4.97/3.60s, kill 0.86/0.51/0.35s; 16m 13.6/9.3/6.7s and
  7.2/1.4/0.9s. `the-warden-fires-in-bursts-of-rounds-at-the-torso`
  holds the burst, the aim point and the god mode. Spec 20.16, D33
  (provisional: the Warden is much deadlier than any playtest has had).
  `072cc8d`, 2026-09-16, scheduled run.
- **F5** `the-death-camera-frames-the-killer` was red run alone because
  the first draw of its view at site A compiles for 39s headless, the
  first `readPixels` blocked on it, and the death camera's 16.5s
  wall-clock guard fired under the read: the Shade was force-reinserted,
  the camera went to the origin, the check read nothing. In the full
  suite an earlier check at site A had paid the compile. The check warms
  its own view (one `renderFrame` and a `readPixels`) before the kill,
  listens for `deathcam:guard` and names it if it fires, and reports the
  warm time. No threshold moved. `6bef575`, 2026-09-16, scheduled run.
- **C4** The round and match end screens say how. `OUTCOME` (detonated /
  defused / eliminated / time) recorded by `_end()` on the round and the
  record; `round.timeline` (`{ t, text }`: begins, the plant, each life
  lost and reinsert, each Warden down, the end) logged by the objective
  and copied into the record; `roundEndDelay` honoured - `_stepEnded()`
  counts it on the sim clock and emits `objective:intermission`, which
  the wiring shows the scoreboard on and restores the death camera on
  (it used to stay up under the card after the third life, until the
  next round or the wall-clock guard); `round-end` is a HUD line.
  `ui/scoreboard.js`: `round 3 to the warden · the Warden defused the
  charge`, the match's tally of how, the timeline (five lines: all, or
  the first and the last four), a *how* column; `sayOutcome()` exported.
  Play calls `resetMatch()` itself. `systems/roundstate.js` split from
  objective.js (602 -> 521). Checks (tests/roundend.js):
  `the-end-screen-says-who-won-and-how-each-way` (four rounds, one
  match, each way through the step; the delay, the death camera, the
  text, the cap; the match screen) and
  `play-from-the-main-menu-starts-a-fresh-match`; the briefing check and
  the state-machine fuzz step through the delay. Spec 20.15, D32 (provisional), README.
  `a5d8918`, 2026-09-16, scheduled run.
- **C3** Hit and damage feedback. `systems/feedback.js`: one screen-space
  quad with a shader, drawn by the renderer over the scene (so the pixels
  see it), invisible while idle; the hit marker (four strokes on the
  centre, `hitMarkerTime`) on `combat:knife-hit`, `gadget:taser` and, as
  the Warden, `combat:impact` on the Shade; the damage arc (a ring at
  `indicatorRadius`, toward the source, recomputed as the camera turns,
  `indicatorTime`) on `combat:damage` events that carry `at` - the rifle
  passes its muzzle, the frag its blast through `gadget:damage.at` and
  `combat.applyDamage(..., from)`; the vignette (`vignetteColor`,
  `vignetteMax` at no health) from the human actor's health, nothing
  while dead. `feedback.warm()` compiles the program at boot so the soak's
  program count holds. `boot.js` split from main.js (`bootWorld()`,
  594 -> 470). Three checks (tests/feedback.js): the vignette measured
  over the outer band somewhere lit, monotonic, the centre 40% untouched,
  nothing drawn at full health; the knife through F, the mark centred and
  bounded, a miss draws none; the arc right/left/behind/ahead from
  `applyDamage` with a source at the camera's own axes, no source no arc,
  gone on its clock. Spec 20.14, D31 (provisional), README. `3510bf4`,
  2026-09-15, scheduled run.
- **C2** Round-start briefing and controls card. `ui/briefing.js`: a DOM
  card raised by `panels.js` on the player's routes into a round (Play,
  Free roam, Next round) and never by `initMatch`; per role the objective
  in one line with the round's own numbers, the three sites as `id name`
  from `map.sites`, the controls read from `input.bindings`; it holds the
  round (`held = paused || briefing.open` in the frame) and the HUD is
  not drawn behind it; any key or mouse button dismisses it through the
  Input in the frame, and the press is spent (`briefing.dismiss(input)`).
  `SETTINGS.briefing` (default true) and the settings row *round briefing*
  (`#bl-brief`). Found and fixed: Next round reset the round number to 1
  through `initMatch` - it takes `round` now. Checks
  `a-round-opens-on-a-briefing-that-any-key-dismisses` and
  `the-briefing-follows-the-round-and-the-setting-skips-it`
  (tests/briefing.js). Spec 20.13, D30 (provisional), README. `f9c249d`,
  2026-09-15, scheduled run.
- **C1** Playtest build. `DEBUG` is gone; the gate is `SETTINGS.debug`,
  seeded false (`CONFIG.settings.defaults.debug`), read live by the step,
  `ui/debug.js` and `bootMatchOptions`; `?debug=1` (`debugRequested()` in
  config.js, applied in main.js before bootstrap) or the settings menu's
  *debug tooling* row turns it on; off with a panel up, the next frame
  takes it down. `window.BLACKLINE` in both builds; `AutoSuite.runChecks()`
  holds the gate up for a run and puts it back, so `npm run suite` and the
  console still work. `panels.js` split from main.js (603 -> 583). Check
  `with-the-debug-gate-off-every-debug-key-does-nothing` (tests/debuggate.js):
  on, F3/F4/T are live; off, 15 keys through `pollKeys()` change nothing.
  Spec 20.12; README. `b430771`, 2026-09-15, scheduled run.
- **B8b** The B5c check asks the gantry case of the geometry.
  `supportApproaches(collision, box, { sweep })` (mapclimb.js) can name
  what the rule named before B8's sweep; `a-mantle-never-passes-through-a-solid`
  (tests/routes.js) takes every such approach - 159 - and asks the geometry
  on its own (`riseThrough`: the crouched capsule along `movePath`, 16
  samples, AABB overlap by hand, no call to `riseIsClear`) whether the body
  rises through a solid above the landing; the rule's answer must match
  exactly both ways (9 refused, 150 named, no disagreement); and at each of
  the nine it drives the controller (`driveAtFace`: W and Space held from
  the spot) requiring a scuff with the feet never over the top. The nine
  are B8's nine by name: vent-low-north-lip-to +z/-z, vent-low-south-lip-from
  +z/-z, vent-low-south-lip-to +z/-z, vent-up-vault-lip-from +x/-x (out of
  reach), hall-container +z through gantry-hall. Two mutations proven red
  (the rule's sweep off; the controller's sweep off). `db695ed`,
  2026-09-15, scheduled run.
- **B9** Close. Spec 20.11: Sections 5 (the markings withdrawn for material
  and light, the traversal line round the eight declared routes), 6.1 (the
  band rows withdrawn for one reach rule, the press, the hang, the tell,
  the feel, the Warden's ground), 16 (checks 6 and 26 rewritten, the
  regression set widened) and 18 amended by reference to 20.2-20.10.
  `CONFIG.debug.regressionChecks` names the redesign's nine checks by id
  and `runRegressionSet()` runs them with the numbered set (20 -> 29 of
  139); `the-regression-set-resolves-to-real-checks` requires every id to
  exist. `the-warden-never-leaves-its-ground` (tests/wardenground.js):
  4,200 steps of AI-driven patrol, hunt and a defended plant, the feet on
  `map.wardenGround` every step (airborne only within a metre over it - a
  stair walked down). It found the AI planning from its centre, which from
  the deck picked a corridor node six metres below and walked the body off
  the deck edge onto site A; `_pathTo()` plans from the feet now. README
  climbing and `U` sections rewritten. `f4c2f8d`, 2026-09-14, scheduled run.
- **B8** Feel. Momentum carries into a vault (`vaultDurationAtSprint` 0.28,
  `vaultCarry` 0.85: a sprint leaves a crate at 5.5 m/s, a walk at 4.2 as
  before); a landing has weight (`shade.landing`: nothing under 1.2m, all of
  it from 4m, half the speed cut and held for 0.4s, the camera and the body
  showing it); the camera dips on a vault, mantle or pull-up and not on a
  grab (`camera.climbDip` 0.22, `landDip` 0.3, `dipRecovery` 0.26, a
  critically damped spring in agentvisual.js); the jump buffer runs in
  every state (a press in the last 0.12s of a fall or a climb fires on the
  landing or the top; spent by a climb or a scuff); the hanging body is at
  full stretch (`hangDrop` 2.05, arms straight up, gloves on the lip, the
  capsule's top under it; `hangPullUpDuration` 0.65), so hall-container's
  south face under gantry-hall hangs and its pull-up scuffs. And the rule
  that found: **the way up is swept** - `riseIsClear` / `movePath` in
  climbprobe.js, said by `riseFits` (mapclimb.js) and `_climbOnto`
  (agenttraversal.js): the capsule along the move's own path against every
  solid above the landing; nine approaches went (146 -> 139), one under the
  gantry and eight through the duct walls that stand on every lip's side
  edges. `agentslide.js` split from agent.js (601 -> 546); the runner takes
  `--details FILE`. Seven checks: tests/feel.js (four), tests/hang.js,
  tests/traversalfuzz.js (the 10k-step fuzz at every spot the rule names,
  and the recovery check). Spec 20.10, D29 (provisional). `fb68243`,
  2026-09-14, scheduled run.
- **B7** Legibility — route lighting. `src/maproutelight.js`, `lightRoutes()`
  after the climb rule: every stage of every declared route (`map.routes`)
  has its four sides painted with its own colour as emissive
  (`map.routeLighting.emissive` 0.12, the material cache's `lit` variant,
  two material groups per box), and the edge each route goes over at the
  top - the part of the landing's face the rule names a climb onto from the
  last stage, `edgeReach` either side of the spots - carries a warm-white
  unlit strip, 15 of them in one mesh. Paint, not lamps: nothing the
  detection model reads. Check `every-route-reads-lit-from-its-foot`
  (tests/legibility.js): from each route's foot the first stage reads ≥ 10
  luma over the same stage painted unlit (16-27 measured) and ≥ 0.25
  Michelson against its surround (0.30-0.61); from the last stage each
  strip reads ≥ 0.5 (0.72-0.98); the strips are one draw call. Spec 20.9,
  D28 (provisional). The first cut lit the tops too and put B6's mouth
  check red at the north duct's west mouth (surround 76 against 118); the
  sides only, and it reads 0.27 as before. No bevel: the strip is the edge
  profile. `d063701`, 2026-09-14, scheduled run.
- **B5c** A mantle never passes through a solid. `handsOverTop()` in the
  new `src/climbprobe.js` - the hand sweep's constants and the one sentence
  the rule (`mapclimb.js`) and the controller (`agenttraversal.js`) share:
  once the hands meet a face, the column above the body must be open air to
  the top of that face, or the press is a scuff. Five approaches went, all
  from under a duct floor (151 -> 146); `vent-low-north-lip-from` is no
  longer climbable (58 -> 57); `hall-vent-north` redeclared (8 routes, 22
  stages); check `a-mantle-never-passes-through-a-solid` (tests/routes.js);
  spec 20.8. The census red it left was a pathing bug the new room-A sample
  exposed: `WardenGround.route()` pulled a line across the hall void's
  corner with six millimetres of deck under the footprint, and the follower,
  cutting the bend from `waypointArriveRadius` away, walked off the deck.
  `ai.routeEdgeMargin` (0.6): a pulled segment keeps ground under the two
  lines that far to either side of it (`groundUnder()`, support only, a
  wall beside is a slide); `the-last-leg-to-every-legal-plant-is-planned-and-short`
  asks the same of every pulled segment by ray and went red on the old
  routes at the hall void and the vault hatch. `src/groundprobe.js` split
  from mapground.js (628 -> 539) for the 600-line guard. Raised D27 (the Warden now
  defuses that roof plant from the deck above it, through the slab) and
  B5d behind it. WIP `069bc08`, then `6d13f68`, 2026-09-13/14, scheduled
  runs.
- **B6** Legibility — material language. `palette.ductMetal` (galvanised
  sheet, 0xc6d0d6) on every piece of every vent run, where the ducts were the
  floor's own dark concrete; the palette comment states the language
  (concrete is what you do not pass through, metal is what you pass through
  or climb). The vent record carries its `boxes` and `mouths`. Check
  `every-vent-mouth-reads-by-contrast-from-its-approach`
  (tests/legibility.js): from the spot the rule names for a lip or level
  floor out from a walk-in, the duct and what is seen through the opening
  each ≥ 0.25 Michelson against the surround, nine mouths, 0.27–0.81 (was
  0.01–0.23 at eight of nine with concrete ducts). Spec 20.7, D26
  (provisional). Found B5c - `2e12d0e`, 2026-09-13, scheduled run.
- **B5** The area pass, measured honestly. The census's "needs a leg up"
  was an artifact (it counted the office desks and missed two fire-escape
  flights); it now means "no climb from ground a walking body reaches"
  (`map.wardenGround`), and the honest count is **21**, every one a stage or
  a landing of a declared route. Two rule/controller disagreements the
  one-climb-per-box census could not see, both fixed: the controller's
  sweep stopped at a climbable face whose climb could not commit (a duct
  floor's side) and never reached the roof the rule promised from the hall
  floor — `_climbAhead()` sweeps past it; and the rule reached
  `vaultReach` for every rise where the air probe reaches `mantleReach` —
  `handReach()` in mapclimb.js. `map.routes` declared (mapdata.js, eight
  routes, `stairlessRouteMin` 5 asserted at build); spec 20.6; D25 raised
  (rail the void edges, or accept the duct-roof routes). No geometry
  changed: measured honestly, the map had no dead climb and no accidental
  route the rule does not read as a route. Three checks:
  `every-approach-the-rule-names-is-a-climb-the-controller-makes` (151 of
  151), `every-stacked-climb-is-a-step-of-a-declared-route`,
  `every-climbable-top-has-an-exit-that-is-not-the-way-you-came`
  (tests/routes.js). The done-when's "≤ 10" was written against the
  artifact and is not reachable without deleting route steps; replaced by
  "every stacked climb is on a declared route", which is what it was for -
  `542436b`, 2026-09-13, scheduled run.
- **B2b** The scuff as a noise the Warden hears (D23: quiet, a footstep's
  worth): `Shade.scuffedAt` on the step, Detection emits `scuff` at the hands
  with `noise.radii.shadeScuff`; spec 20.5 amended; check
  `a-scuff-is-a-noise-the-warden-in-the-room-hears` - `ae8725e`,
  2026-09-12, Josh's session.
- **B4b** The landing is part of the approach: `landingSpot()` /
  `landingFits()` in `mapclimb.js` mirror `Shade._ledgeDestination` and
  `_commitMove`, `supportApproaches()` drops a spot the body cannot land
  from, the quarter-point "standable somewhere" test is gone from the
  derivation and the check, the derivation resets `climbable` on every box
  (so the last declared `climbable: true`, on `hall-container`, is gone with
  the option). Census identical, 58/226/191/22. Check
  `a-face-with-nowhere-to-land-is-not-climbable` - `34b0510`, 2026-09-12.
- **B4** Upper deck: the vault's rack aisles widened to 1.5m (`RACK_AISLE`)
  so a Warden ground cell runs down each and every clear floor spot in every
  site room is a legal plant (0 refused at 0.1m; was 150 across both aisles,
  one on the census grid); the bay void, gantry and lip re-laid so the gantry
  stands in the open and `lip-bay` is climbed standing from a spot the rule
  names, the whole route 1.2m south of `office-wall-s` so the deck beside the
  void has a landing. Census 58 climbable / 226 approaches / 191 climbs / 22
  need a leg up. Two checks in `tests/deck.js`; A3's opening step re-picks
  its perch. B4b raised - `7bec4fc`, 2026-09-12.
- **B3** A support is somewhere you can stand and get your hands on the
  face: `supportApproaches()` in `mapclimb.js` replaces the footprint test
  with the controller's own hand sweep from a spot in front of each face;
  `deriveClimbableSurfaces` takes the tallest approach in reach; the census
  stands at the rule's spots too and `the-climb-rule-has-no-exceptions`
  recomputes from them. **Census green**: 56 climbable, 208 approaches, 173
  climbs, 20 need a leg up; nine surfaces (six deck slabs, three roof slabs)
  stop deriving, each for a reason the geometry gives. Deliberately-red list
  emptied; B4 re-scoped - `ce75dce`, 2026-09-12.
- **B2** The bump-and-scuff: a press of Space that carries the hands onto a
  face they cannot get over - beyond reach, or a lip with no room above it -
  pushes the body back, throws the arms up and plays a slap
  (`shade:scuff` -> `audio.scuff`); a blocked pull-up from a hang gives the
  arms and the slap. `Shade._faceAhead`, `_scuff()`, `scuffBumpSpeed`,
  `scuffPoseTime`; D24 (how it looks and sounds, provisional), D23 raised
  (does the Warden hear it). Check
  `a-climb-beyond-reach-bumps-poses-and-sounds` (tests/scuff.js) - `0e81da5`,
  2026-09-11.
- **F4** The rAF loop is stopped for the length of a suite run (`FrameLoop`
  in `loop.js`, on the harness as `h.loop`; `AutoSuite.runChecks` stops it
  and puts it back, `initMatch` no longer starts it, the headless runner
  stops it for the whole session and reports `loopFrames` per run, which
  must be 0); check `the-loop-does-not-run-the-game-under-the-suite` -
  `7d0bd8c`, 2026-09-11.
- **F3** Every module under the ~600 guidance, `config.js` excepted and the
  exemption written into PLAN.md: `main.js` 1,145 -> 597 across eleven
  siblings (`loop`, `timestep`, `matchstate`, `view`, `cameraowner`,
  `intents`, `loadout`, `wiring`, `hudstate`, `debugfields`, `harness`);
  `entities/agent.js` -> `agenttraversal`/`agentvisual`/`agentstate`;
  `systems/ai.js` -> `aiperception`/`ainav`/`aistate`; `mapkit.js` ->
  `mapgen`/`mapclimb`; `map.js` -> `mapdata`/`mapvalidate`; `physics.js` ->
  `collisionbox`; `systems/objective.js` -> `plantrule`; `systems/gadgets.js`
  -> `gadgeteffects`. Check `no-source-file-outside-config-is-over-600-lines`
  - `3a4dbe8`, 2026-09-11.
- **F1** The cascade was a lost WebGL context, not the viewport check:
  counted in `main.js`, tagged and re-run once after restore by the suite
  runner, now `ui/autosuite.js` (split from `ui/debug.js`); `contextLosses`
  and `rerun` in the runner's report; check
  `a-lost-gl-context-is-caught-and-the-check-re-run` - `eb0ed88`,
  2026-09-11.
- **F2** The suite resets the presentation before every check
  (`harness.resetPresentation()`: menu, intermission, pause, HUD shown),
  `hud.update()` returns whether it drew and `hud-reads-the-meter` asks;
  check `a-hud-check-answers-the-same-alone-and-after-a-frame-behind-a-menu`
  - `707368c`, 2026-09-11.
- **B1** Hang as a held option, as Josh specified it (D21, D22): tap Space
  grabs and hangs, hold Space climbs over; a `GRAB` move starts every climb of
  a ledge ≥ 1.4 Shade-heights above where it started, lower ledges go straight
  over; check `tap-space-grabs-the-ledge-hold-space-climbs-it`; spec 20.4 —
  2026-09-10, built in Josh's session.
- **P1** Verify and commit redesign phases 8–11 and the plant-room change —
  `5c6d571`, 2026-09-08.
- **P2** The headless runner — `scripts/suite.mjs`, `npm run suite`, one
  skip (frame budget) with its reason — 2026-09-08, the commit that adds
  `scripts/`. First scheduled run had stopped at the gate: the pane cannot
  start a server unattended.
- **A1** Where the Warden can stand — `src/mapground.js`,
  `map.wardenGround`, two checks — `edf7362`, 2026-09-09.
- **A8** The last leg, planned - `WardenGround.route()` over edges the
  flood now records, `ai._pathTo` in segments under `ai.maxUnpathedLeg`,
  `nearestWaypoint` on its own floor; found and fixed A1's ground being two
  islands (the staircases) - `c1ecf00`, 2026-09-10. **Block A closed.**
- **A7** The Warden's ground, drawn - `src/groundview.js`, F4 then N, two
  checks - `89cc07e`, 2026-09-10.
- **A6** Nothing inside anything - D20 decided, `PLANT_HEADROOM` and
  `canPlantAt()`, spec 20.3, one check; census now 361 legal / 12 refused -
  `57033e6`, 2026-09-10.
- **A5** The census, and what it found in the ducts - two checks over 373
  plant spots, `spotOffTheRing` on the legal set, `tests/objective.js` split
  four ways - `fb9dc58`, 2026-09-10. Raised D20 (the commit message says D19;
  D19 had been taken by a concurrent session ten minutes earlier).
- **A4** A refused plant says so and says nothing else - `round.plantRefused`,
  `PLANT_REFUSED` on the prompt panel with the hold bar gone, one check that
  reads the HUD through a real frame - `804ffbe`, 2026-09-10.
- **A3** The plant refuses before it starts — `_stepPlant` gated on
  `canDefuseAt` every step, `WardenGround.someCellWithin()` so the per-step
  call allocates nothing, one check — `f21eace`, 2026-09-10.
- **A2** `canDefuseAt()` and one shared defuse reach — `DEFUSE_REACH`,
  `withinDefuseReach()`, one check — `aef542a`, 2026-09-09.
- **D17** A climb is a press of Space, never a side effect of moving — the
  airborne mantle now needs the jump behind it or a press during the fall;
  new check `a-climb-is-a-press-of-space-never-a-side-effect`; spec 20.2 —
  `92886ec`, 2026-09-09, Josh's directive, built in his session.
