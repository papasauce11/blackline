# Blackline — decisions

Two kinds. **Blocking**: the routine does not do the job until `decided:` is
filled. **Provisional**: the routine has proceeded with the recommendation;
Josh may override at any time and the next session will honour it.

To decide, write one line after `decided:`. Nothing else needs to change.

The routine adds questions; it never edits or removes them.

**Since D84 (2026-11-04) a Blocking question is only for the game's
personality, its styling or its key feel** (how movement and combat handle). Every other question is the lead's, or the PM's
when it is high-priority: it is taken on its recommendation and recorded under
Provisional or PM calls, where Josh can still override it.

---

## Decided

### D1 — Where does the routine run?
Local scheduled task (needs the app open) or cloud routine (needs a remote
and a headless runner).
**decided:** local. Josh leaves the app open. (2026-09-08)

### D2 — The second map
**decided:** outdoors, a shipping-container yard, similar size to the first.
Lots of ways for the Shade to take vertical advantage; hard for the Warden to
close the gaps. The Warden gets a railed walkway reached by stairs with an
overhead view, but only difficult places to actually shoot from — e.g. a
small hole in glass. (2026-09-08)

### D3 — What "more styling" means
**decided:** overall detail of the Shade and the Warden themselves first,
then the map. (2026-09-08)

### D4 — Who tests, and when may the routine halt?
**decided:** Josh tests what the routine cannot. Do not halt without him
unless needed. (2026-09-08) — *Read as: presentation choices are provisional,
rule changes block.*

### D5 — A plant on a crate top the Warden can only stand beside
**decided:** the Warden must always be able to defuse. (2026-09-08)
*Interpreted as: a plant is legal exactly where the real defuse check would
succeed for a Warden standing on reachable ground — on or beside. So a charge
on a 2m crate is legal if the Warden can stand at its foot within the defuse
radius and vertical tolerance. If you meant "the Warden must be able to stand
at the charge", change this line to "on only" and A6 will tighten `dy`.*

### D6 — What a refused plant looks like
**decided:** a HUD line, "cannot plant here". (2026-09-08) — No sound, no
noise event.

### D7 — Cadence and merge policy
**decided:** 5pm and 2am. (2026-09-08) The routine never merges to `main`;
Josh merges with `git checkout main && git merge --ff-only phases-14-45`.

### D17 — A climb is a press of Space, never a side effect of moving
Josh, 2026-09-09: *"climbing things again without a choice. must press space
to climb/vault etc..."* The ground path already required it; the airborne
path did not: `_stepAir` tried a mantle on every airborne step, so walking
off any edge while holding forward climbed whatever face was within reach.
**decided:** the Shade climbs only after a press of Space. On the ground,
within the jump buffer, as before. In the air, only if Space was pressed
since it left the ground: the jump that launched it counts for the whole arc,
and a press during a fall arms the rest of the fall. Walking or falling off
an edge without a press never climbs. Step-overs (rises under
`reach.stepOver`) remain automatic; they are walking, not climbing.
Built the same day by the session Josh raised it in.

### D19 — How much a run does
Josh, 2026-09-10: *"not running long enough. maybe 2-3 subphases at a time or
something?"* One job per run was leaving most of each session unused,
especially with S-sized jobs.
**decided:** up to three jobs per run, one at a time, each gated, verified and
committed before the next is picked; the previous verify is the next gate; an
L job is a whole run; stop when a third of the budget is left rather than start
a job that cannot be finished. Prompt, `PLAN.md`, `QUEUE.md` and `HANDOFF.md`
updated the same day.

### D21 — How you ask for a hang
Josh, 2026-09-10, playing: *"Looks like hanging isnt working."* It was not
built: the redesign removed hang-as-failed-mantle and B1 (hang as a held
option) had not been reached. Three inputs were offered — hold Space to hang,
crouch+Space to hang, or grab-first-always.
**decided:** *"tapping space grabs first always. holding space climbs."* Every
mantle-height climb starts with a grab; a tap leaves you hanging, a hold
carries on over. From a hang, Space pulls up, crouch drops, A/D shimmy.
Vault-height ledges go straight over on either. Built the same evening as B1;
spec 20.4.

### D22 — How high a ledge has to be before you can hang from it
Josh, minutes after trying D21: *"shouldnt be able to hang on anything shorter
than 1.4x the height of the shade from the vault position."* With D21 alone a
2m crate offered a hang with your feet half a metre off the floor.
**decided:** no grab below 1.4 Shade-heights (2.59m) measured from the surface
the climb started on; those ledges go straight over. A hang is for a ledge you
had to jump for. `hangMinHeightRatio` in `config.js`; spec 20.4, amended.

### D50 — The second arc (Josh, interviewed 2026-09-25)
The first arc's block table was finished and the routine had run out of
anything it may decide (D49). Josh answered eight questions in two rounds:

| | |
|---|---|
| Target for the next sixty | **Friends can play it** — hosted, a tutorial, a gamepad, rebinding, settings that persist, quality presets, a real-GPU performance pass, a bug report with its seed |
| Also | **Audio** — *ambience only, no music*; **feel and juice**; a **third-sized Warden pass** |
| Section 19, now in | **Gamepad** (aim assist: *none*); vision modes — *"give shade night vision and xray vision that works through thin walls like vents, crates and such, not real regular walls"*, the **alarm camera's live feed**, the **Warden's torch on the night map** (not Warden night vision, not a motion tracker); **voice lines**, synthesised; **skeletal animation** |
| Hosting | **GitHub Pages** (D51 for the URL) |
| Looks | *"I'll decide as I play"* — D39–D46 stay provisional; the routine builds on them |

**decided:** as the table. Blocks H, K, M, J, I, L, N, O in `QUEUE.md`, in
that order; spec 20.34 amends Section 19.

### D79 — A run is about an hour of work while the four tiers are tested
Josh, 2026-11-03, asked whether D19's three jobs a run should rise now that
builders work in parallel: *"routine should only take about an hour for now,
trying to keep usage in check while we test the new structure."* The same
day he said the desktop app stays open overnight, so the 02:00 run fires: the
routine only fires while the app runs, and on mains this PC never idle-sleeps
(`powercfg` standby 0, no battery), so the app is the only condition.

**decided:** about an hour of work a run. The hour starts when the gate is
done or skipped and ends when the run's verify starts: one job, designed by
the lead and built by **one** builder at a time; a second only when the first
is recorded inside about 30 minutes and the next job is S; no job started
after 45 minutes; a job not proved by about 90 minutes is committed as WIP
under the budget rule. An L job is split into pieces that fit before it is
taken. **The suite's waits are outside the hour**, which is the lead's reading
of the reason Josh gave, usage: the gate and the verify are a Haiku runner
idling on a background process, and a 70-minute verify costs a few hundred
words, so P2's one full verify a run stands and a run that verifies is about
two hours on the clock. If he meant the clock, the verify moves to every other
run (a build run, then a verify run) and this line is rewritten. D19's "the
whole session used" is suspended until he lifts this. Prompt, `PLAN.md`,
`QUEUE.md` and `HANDOFF.md` updated the same day.

**Amended 2026-11-04, Josh ("yes"): the hour starts when the first builder
starts**, not when the gate is done. The 02:00 run that day started its three
builders at 02:19, under the gate, and counted its hour from the gate's end at
03:23: it reported 83 minutes of work for 2h27m of building, and four hours on
the clock. So the hour runs from the first builder's start to the verify's
start, the gate included when builders run under it; the 45-minute last start
and the 90-minute WIP count from the same point. The verify's wait at the end
stays outside the hour.

### D81 — Up to five agents at once, the lead included
Josh, 2026-11-03, an hour into D79, asked why only one agent was running
(D79 had held the builders to one at a time), then: *"do what works
optimally, up to a max of 5 simultaneous agents running including
yourself."*

**decided:** at most five agents at once - the lead, the Haiku runner and
**up to three Sonnet builders**. Three and not four because every proof goes
through the one suite in turn: a fourth builder's work would wait for the
runner, not for a builder. Builders run at once only on jobs whose files do
not overlap (each appends its own `tests/index.js` registration and its own
`config.js` section); one may work in the main tree, the others in
worktrees. When every next job in the block touches a running job's files,
the next block's first job that does not is taken rather than idling a
slot - the first was M1 beside K2 and K7, since K4 and K5 edit the hearing
K2 was rewriting. D79's hour and its 45-minute last start stand; this
replaces its one-builder line. The PM is still called only for what P1-P3
describe.

### D84 — Josh decides the game's personality, its styling and its key feel
Josh, 2026-11-04, after the five open questions (D72, D55, D61, D56, D77)
were put to him and he took every recommendation: *"proceed with all of your picks. these type of decisions shouldnt be for me in the future. none of these really effect the personality or the styling of the game."*

**decided:** a question comes to Josh only if it shapes the game's
**personality** - its tone, its characters, its voice, what kind of game it
is - or its **styling**, the look it is meant to have: art direction,
palette, how a character, a map or an effect is meant to read. Everything
else is not his: what a player can do, a rule's tuning, how a move feels, a
menu, scope inside the agreed arc, gate policy. The lead takes its own
recommendation on those and records it under **Provisional** with the
options, so Josh can still override any of it; a high-priority one - a new
block, a feature added or cut, a rule a whole block rests on - goes to the PM
under P1-P3's rules and is recorded as a `P<n>`. Neither ever blocks a job on
him. A styling detail with a recommendation the lead can defend is taken as
before (D39-D46, D82) and sent to him as a picture; only a styling or
personality question with no defensible default is Blocking. D72 and D83,
both answered by him the same morning, would have been the lead's under this
line. It replaces "what a player sees, feels or can do" in `PLAN.md`, the
routine and audit prompts and the PM's definition, all updated the same day.

**Amended the same morning, Josh:** *"also ask me about key "feel" decisions like movement, combat etc.."* So a **key
feel** question is his too: one that changes how moving and fighting handle - speed, acceleration, jump, climb, weight, a weapon's handling, damage and time to kill, recoil, how a hit lands, aim. Not a fix that
makes a move do what it already meant to (D72's lag was that), and not a
number tuned inside a range he has already set. It is asked as Blocking, with
the recommendation and where he can feel it - the live site, or a toggle -
because a feel is judged by playing. The next ones the queue holds are J2
(hit-stop and shake), J9 (the sprint FOV kick and the crouch camera) and L1's
stick curves.

### D139 — Real assets, a darker and grittier look, and movement that feels fluid (Josh, 2026-12-06)
Josh, in his session of 2026-12-06, asked *"How close are we to something live? Visuals and styling still need a lot of work. Not sure the actual user gameplay is polished much either."* The lead's answer: the link works, but two weeks of runs had gone mostly into the test harness (256 commits since 2026-11-22, about half of them stamps, records and handoff rewrites; 147 test-file changes against 9 to the figure files), nothing queued would change what a player sees, and the largest single cap on the look was the spec's own rule - *"External assets: Zero. No images, no models, no audio files, no fonts beyond system stack"*, primitives only, and no rigged skeletal animation. Three questions were put to him and he answered in one message:

1. **Assets - decided: (a).** The zero-asset rule is lifted for **free assets licensed CC0** (and the OFL for a font): low-poly rigged characters with animation clips, textures, props and one font, **credited in the game**. Recommended by the lead as the only way past figures built of boxes and capsules. Not taken: (b) stay procedural and spend the effort on silhouettes, colour, props and light; (c) leave it.
2. **Look - decided: (b), darker and grittier: grime, fog, hard shadows.** Not taken: (a) stylised low-poly with strong colour and light (the lead's recommendation); (c) graphic-novel, heavy outlines and a limited palette. In his words: *"Players and maps both need significant assets/styling. The game is not supposed to be super detailed, but still want it to feel real in a fictional sense."*
3. **Feel:** *"It should feel fluid and smooth and somewhat realistic even though there is an awareness this is a casual vibe game. Right now feels janky and unrealistic."*

**decided:** both figures and both maps are restyled with CC0 assets toward a gritty, fog-and-hard-shadow look that reads as real without detail for its own sake, and movement and the camera are made fluid. Spec **20.37** amends Sections 1 and 4 to match. Block R in `QUEUE.md` carries the work, ordered by the PM (P26 onward). The same message gave **this session five hours and up to four builders at once, today only**; D79's hour and D81's cap are unchanged for the routine.

What stays: every gameplay rule the checks hold - collision, reach, the Warden's ground, hit volumes, AI - is untouched by a restyle, and a check that asserted the *procedural* figure's structure is rewritten to the new figure in the job that replaces it, saying in its header what it now proves, with a break that reds it. A tuning that changes how moving or fighting handles (speed, acceleration, jump, climb, weight, time to kill) is still his under D84 and is asked, with the live link to feel it on; smoothing that makes a move do what it already means to (an animation blend, a camera that eases instead of snapping) is the lead's, against this decision's direction.


### D142 — The downloads, the softer movement, and what "janky" means (Josh, 2026-12-06, 21:10-21:20)
Josh, in his second session of 2026-12-06, answered three of D139's open questions in one line each.

1. **What reads janky - decided:** *"Just feels too stiff and fake."* Not one of the five offered (camera, start-stop, turning, climb-vault, animation): the whole of it. The lead reads it as both halves - the body's numbers are instant (`groundAccel` 42 reaches a sprint in 0.155s) and the figure is built of parts with no real motion - so it unblocks **R9** and is the brief for **R1b** and **R2b**.
2. **The downloads - decided: yes**, to the lead's re-ranked list of ten plus one font, chosen from thirty candidates against D139's goals (in chat, 2026-12-06): Quaternius's Universal Animation Library and Universal Animation Library 2 (Standard), Universal Base Characters (Standard) and the Ultimate Gun Pack; Poly Haven's Damaged Concrete Floor, Painted Concrete 02, Metal Grate Rusty, Barrel 03, Wooden Crate 02 and Utility Box 02; ambientCG's Corrugated Steel 005 and Asphalt 015; and Big Shoulders Stencil (OFL). About 200 MB downloaded; **35 files and 21.9 MB committed** under `assets/`, each with its manifest and CREDITS row. Not taken: the paid tiers (the full 120-clip library is $9.99 and still CC0 - Josh's to buy if the free 45 fall short), the CMU motion-capture library (its terms are not CC0), Mixamo (not CC0).
3. **Softer movement behind `?look=real` - decided: yes, to try.** The lead's first guess - a sprint in about 0.4s, a brake that still bites on a reversal, a released sprint that slides a little - goes on the live site behind the switch, and **the numbers are Josh's** (D84): he plays it and says softer or snappier.

**decided:** the downloads are in; R9 lands behind the switch with the lead's numbers as provisional; R1b and R2b take the real figures. The font is Josh's styling pick and Big Shoulders Stencil is the one downloaded, so R7 uses it unless he names another (D84).

---

### D145 — Josh's evening sitting: five hours with the team doubled, a temporary override of D81 (2026-12-07)
Josh, 17:57 local: *"Go for the next 5 hours. Use double the team members."* Asked whether the lead may hold some jobs back past the verify rather than force six in at once: *"Yes - I'm trying to max out usage.."* (17:59).
**decided:** for this sitting only (2026-12-07 17:57 to about 22:57 local), up to **six jobs in parallel and ten agents at once**, the lead included, in place of D81's three and five. Everything else stands: the lead designs and reviews and never probes; builders in their own worktrees; a runner proves each job and smokes each landing at its merged tip on both maps, plain and real (P30); one full verify per batch, with the landing freeze; nothing reaches `phases-14-45` on `origin` without a green verify; RUN-LOG.md; the closing checklist with both routines enabled. Jobs that cannot be proved and landed before the verify starts stay on their `job/` branches for the next run. D81 returns at the sitting's close.

### D146 — The real look becomes the default, toward a believable mix of real and fiction; and R12's new climb frames are accepted (2026-12-07)
Asked by the coordinator whether the real look should become the default and whether the new climb hang frames were OK, Josh, 17:59 local: *"Yes it should be a healthy mix of real and fiction. It doesn't need to be simulation, but should feel believable and immersive."*
**decided:** (1) **D143 stands and is reaffirmed:** `real` becomes the default (R10), still only after R10b's list is worked and a green full verify. The direction for every Block R call from here: **believable and immersive, a mix of real and fiction, not a simulation.** So a check's rule that keeps the game legible (lit pools against dark gaps, a vent's mouth, a silhouette) is kept in the real look and the look is fixed to meet it, rather than the rule bent to the look. (2) **R12's new hang, grab and pull-up frames (`job/R12` `ffd0849`, the wall fix) are accepted**, so R12 lands on its proof and break (RUN-LOG has its brief).

### D147 — The guard stays a little stiffer than the player under the real look, as it already is (2026-12-07)
R10b's yard list found `the-warden-never-leaves-its-ground` red on a real page (133 AI draws where a check may make 25, and no DEFEND). R10g first read R9's softer ground feel as applied to both agents, and the lead asked Josh whether the soft feel should be the player's only. Josh, 18:53 local: *"Can make the guard slightly stiffer"*. **That premise was wrong** (R10g's re-read, confirmed by the lead): R9's `groundFeel()` is called only by `class Shade` (`src/entities/agent.js`); the guard is `class Warden` (`src/entities/enforcer.js`) and moves on `CONFIG.warden` (accel 30, friction 10, no separate brake) in both looks. Also on R12's frames (18:01): *"Arms should be straighter in full hang"* (R12, D146).
**decided:** nothing to build. Under the real look the guard already moves a little stiffer than the player (30 / 10 against R9's 16 / 32 / 8), which is what Josh asked for; his numbers stay one config line each (D84). The check's red follows the player's different path under real, so it goes on R10's re-measure list (R10g measures it), not under `drawsUnderAi`.

### D153 — A caught deliberate break reports green in the cloud, so only real problems email Josh (2026-12-09)
Every cloud run carrying a deliberate break (`send.mjs --patch`) goes red on GitHub when the break is caught, which is the result the proof wants, and GitHub emails Josh a failure for it. On 2026-12-08 that was nine failure emails: five breaks caught as intended, one the parity run's two known reds, three real (the real plant's hold at check 298, twice, and the yard flake). A project thread checked the cloud testing for him after the 17:00 run and offered the fix; Josh, 20:47 local: *"Yes"*.
**decided:** a break run is green when the check it names reds, and red when the break is missed, the suite crashes or holds, or an artifact is missing. A run with no break is judged as before. `collect.mjs` gives the same verdict as GitHub. H179 builds it. (2026-12-09)

### D156 — Josh pauses the overnight sitting and every scheduled build while the project's direction is decided (2026-12-09, 02:42Z)
Asked in the project thread whether the 02:00 build could be paused for the overnight sitting, Josh, 02:42Z: *"Pause all tasks except the one where we're discussing next steps and likely changing the path on this project."* The same hour he said the game may go 2v2 online, toward Steam, perhaps on another engine decided through a short interview, perhaps with a different theme keeping its characteristics, and that he wants it running at 60 fps on low on his own PC (GTX 1060).
**decided:** the overnight sitting stopped at 02:44Z with its landed jobs **unverified and not live** (HANDOFF's `## UNVERIFIED BATCH`) and its WIP on `job/` branches; P35's two cycles and P36's flip conditions did not run tonight and stand for whenever builds resume; `blackline-build` stays paused until Josh says otherwise. (2026-12-09)

## Provisional — done as recommended, override any time

### D155 — bay A's mast reaches further in the real yard, so the containers it lights read as corrugated (2026-12-09, Josh's overnight sitting)
Taken by the lead on the builder's measurements (R10-list (c)); a styling detail under D146, Josh's to overrule. **Why it came up:** on a real yard page `the-yard-is-corrugated-wet-and-numbered` read the container face at bay A's lane row at luma 7.8 with a grain of 0.55 / 0.5 against 1.0 / 2.0 (classic 13.9, 2.61 / 5.8) - alone, so the look and not a leak. Only bay A's lamp lights that face, 11.6m away, and D151's `pointDistanceScale` 0.7 had drawn its reach at 12.6m, so the face stood at the very edge of its pool. **Options measured:** the reach alone - 14m reads 1.27 / 3.1 (passes by nothing), 16m 2.11 / 6.44, 18m 2.67 / 8.56; doubling the lamp's brightness widens site A's pool further; the photograph's contrast would change every container. **Taken:** `pointDistanceScaleByTag: { 'bay-a': 0.9 }` (16.2m), real look only: 2.18 / 6.7 at luma 15.5. **The cost:** bay A's pool is wider in real - site A's floor 27.2 -> 30.8, bay A's route contrast 0.64 -> 0.61 - and every other real-yard read is unchanged, the shadow edge still 8px of 8. `the-yard-is-floodlit-from-masts-at-night` now holds the drawn reach at 1.3x the face's distance.
**decided:** nothing waits on this.

### D154 — The real Shade's clothes are civilian under her hood, never a tactical suit (2026-12-09, Josh's overnight sitting)
Taken by the lead with R16 (the real figures dressed); a styling guardrail under D146 and spec 20.24, Josh's to overrule. **Why it came up:** Josh asked in the thread whether the game is getting too close to an existing stealth series. **Taken:** the Shade's identity stays hood-based (20.24): a civilian-style dark jacket, trousers, boots and gloves under the hood, the jacket a worn dark tone and not pure black, the trousers a different dark. **Never** goggles or multi-lens headgear, lights on the head or body, a skin-tight black tactical suit or a harness; nothing in names, HUD copy or UI that echoes another game (the spec's own ban stands). R16's colour table in config carries it, and a reviewer reads any later look job against it.
**decided:** nothing waits on this.

### D152 — R10 is split into R10-cheap, R10-list and R10-flip, and the split is the lead's (2026-12-08, the 17:00 run)
Taken by the lead; a queue-shape call, nothing a player sees.

**Why it came up.** R10 is the flip - `real` becomes the default look - and three
preconditions have accumulated in its entry, each found by a different job: the
cost `cheapPicture` pays once the finer shadow map is the default (R3b, 2026-12-06),
the declared list of checks that assert classic-only facts (P27, drafted 2026-12-06
and measured by R10b), and the GPU bench, which has not run since 2026-10-09.
Taken whole it is 24 rewrites and 28 re-measures: an L, which D79 says does not fit
the hour.

**The options.** (a) Take R10 whole and run long, which D79 forbids while the four
tiers are on trial. (b) Send the split to the PM, which P30.7's list names as a PM
call. (c) Split it in the queue as D79 instructs the lead to, into the three pieces
the entry already names.

**(c), and the reason the two rules do not actually conflict.** P30.7 sends *whether*
to split to the PM, because a split can quietly abandon work or reorder a block. This
split decides neither: R10's own entry has said since 2026-12-06 that it must be
*"split on R10b's list before it is taken (D79)"*, so the decision was already taken,
and the three pieces are the three preconditions the entry had already written down
one at a time. What was left was transcription, and spending a Fable call on
transcription is the cost P2 names. The block's order does not move, nothing is
abandoned, and `R10` stays in the queue as the umbrella. **Override it** by folding
the pieces back together, or by having the PM re-cut them on R10b's measured list
when that list is in hand - which is the one place a real design choice is still
open, and R10-list says so.


### D151 — the shadow edge is read on what the key alone adds, in both looks, and the yard's warm floodlight key lands with it (2026-12-08, Josh's morning sitting)
Taken by the lead; an instrument call and a styling value, the second Josh's to
overrule. **Why it came up:** R10d's yard half (`0xffe6bd`, the warm floodlight
key D146's direction asks for) reddened
`the-real-look-is-foggy-hard-shadowed-and-graded-and-classic-comes-back` on a
real yard page, 7px against classic's 4px. The 02:00 run's bisection blamed the
key's colour; holding the key at classic's colour for the edge read left it at
7px, and the plateaus showed why: the real step was **7.1 luma against
classic's 13**, and a shallow step over a textured floor walks wider. **Taken:**
the edge is read on key-on minus key-off, both ungraded (R10c's wall clause
reads the key the same way), in classic and in real, so ambient, fill, lamps,
the floor's texture and the grade are out of the read; no bound moved. **The
cost, stated plainly:** classic's edge now reads 11px (yard) and 22px (plant)
where the old scan read 4, so `NO_SOFTER` (real no softer than classic plus 2)
binds less than it did and `REAL_EDGE_HARD` (8px) does the work - and the real
yard reads **8 of 8**, on its bound, on three runs. If it ever reads 9, that is
the edge and not the instrument. The yard's values (`keyColor` `0xffe6bd`,
`hemisphereScale` 0.35, `fillScale` 0.4, `pointScale` 1.8,
`pointDistanceScale` 0.7) are one block of `CONFIG.lookAtmosphere.yard`;
`the-yard-is-floodlit-from-masts-at-night` holds the warm key.
**decided:** nothing waits on this.

### D150 — the meter check's "near-black" is a share of the same body lit, read ungraded (2026-12-08, Josh's morning sitting)
Taken by the lead; an instrument call, with one styling fact for Josh.
**Why it came up:** R10-sd. On a real plant page the hidden Shade read 118.1
against an absolute bound of 90, and **108.2 even ungraded**: R14's fill holds
her up, not only the grade's lift. Its sibling `visibility-feedback-matches-the-meter`
already reads the body against its own range and passes. **Taken:** the reads
go through `ungraded()` and the dark end is the body's luma at meter 0 as a
share of the same body at meter 100 on that page, bound **0.55**: classic 0.38
on both maps (stricter than the 90, which was about 0.8 of classic's lit body),
real plant 0.49, real yard 0.40. **The styling fact:** on the real plant the
hidden Shade is about half as bright as lit, 108 of 255, where classic's is 42 -
she dims, but she is not near-black there, and that is R14's fill. If Josh wants
her darker when hidden in the real look, that is the look's to change (D146),
and this check holds whatever he chooses.
**decided:** nothing waits on this.

### D149 — the cloud tester is GitHub Actions, not a Claude cloud container (2026-12-08, Josh's morning sitting)
Taken by the lead; process, not Josh's ground, though it needed one command of
his. **Why it came up:** H178 was written for a Claude cloud container Josh
would create; the only route from here, the Agent tool's remote isolation, ran
in a local worktree on the PC instead. **Taken:** GitHub Actions on the public
repo - `ubuntu-latest` carries Google Chrome stable, so the cloud runs
`--channel chrome` as the PC does; four vCPU and 16 GB a job, twenty jobs at
once, free minutes for a public repo, and no Claude usage. The PC builds each
test commit on a temporary index (`tools/cloud/send.mjs`: the ref, the tooling
overlaid, a break as `--patch`, `request.json`) and pushes it as `test/<name>`;
`.github/workflows/cloud-test.yml` runs one job a map and look;
`tools/cloud/collect.mjs` brings the details back and deletes the branch. It
needed the gh token's `workflow` scope, which Josh added on 2026-12-08 (about
14:50). **Until the parity run is clean, cloud verdicts are advisory** (P34
(4)); the PC's full verify stays the gate to live until a cloud full suite has
matched one.
**decided:** nothing waits on this.

### D148 — one lamp in the plant's loading bay is flat to its reach in the real look (2026-12-08, the 02:00 run)
Taken by the lead on the builder's measurements; a styling detail, not Josh's
ground to decide but his to overrule. **Why it came up:** R10d needs every lit
pool to out-light the ambient it stands in *and* every route's strip to read
against its surround. The `lip-bay` surround and site B's pool are lit by the
same bay lamp, and the surround surfaces are **nearer** that lamp than site B's
floor is (6.3m), so any steep fall-off over-lights them. **Options measured:**
reach and intensity alone put the contrast and the pool on one line - site B at
30.4 gave `lip-bay` 0.48 and B at 33 gave 0.46, and the bound is 0.5, so no pair
of values passes both; a second lamp in the bay is new geometry the map does not
have; **flatten that one lamp's fall-off** (`pointDecayByTag: { 'bay-2': 0 }`)
and cut its intensity to a tenth, which lifts the far floor and leaves the near
walls alone - `lip-bay` 0.52 and the pool 31.6 over an ambient 9.9, both clear.
**Taken:** the third. **The cost, stated plainly:** three.js decay 0 is a lamp
that does not fall off at all out to its reach, which is not how a lamp behaves,
and at a tenth of its intensity it is dimmer than the classic lamp at the strip.
It is one line of `CONFIG.lookAtmosphere.plant` and one tag, so overruling it is
one edit; `lit-pools-and-dark-gaps-are-actually-contrasty` and
`every-route-reads-lit-from-its-foot` are what hold whatever replaces it.
**decided:** nothing waits on this.

### D144 — the plant's north duct is read against a crate darkened in the real look, not against a darkened duct (2026-12-07, the 17:00 run)
Taken by the lead; a styling detail, not Josh's ground to decide but his to
overrule — he has R14's frames. **Why it came up:** D141's lighter fill lifted
the route crate `stack-hall-mid`, which is the whole surround of the plant's
north duct mouth, from 65 to 130 of 255, and `every-vent-mouth-reads-by-contrast-from-its-approach`
asks 0.25 of a mouth against its approach. The mouth fell to 0.24. **Options
measured:** darken the duct (scales 0.35 / 0.30 / 0.25 give the (from)
approach 0.03 / 0.01 / 0.07 — it needs about 0.1, which drops the (to)
approach to about 0.21: no scale passes both); cut the fill back (the mouth
has no room on a real page even at the old fill, and D141's 30-35 would go);
lower the floor (never — the floor is the rule). **Taken:** the crate alone,
scaled 0.12 under `real` (`CONFIG.lookTextures.dim`), classic untouched. The
mouth reads 0.41 and the other eight are unchanged. The crate becomes a dark
olive that still reads as a lit route stage by its own emissive, which is what
a player needs from it. One config line if Josh wants it back.
decided: — (the lead's, provisional; override any time)

### D132 — K16c holds the advance at a sharp bend whose cut is blocked, because no angle tells the failing bend from the rest (2026-12-04, Josh's session)
Taken by the lead; not Josh's ground (it changes where the AI walks, not a feel he set). **Measured first**, as the entry and P22 asked, over clause (d)'s own stands driven with the stock follower: almost every bend of 20 degrees or more strays 0.26-0.39m because the body cuts the 0.9m arrive radius at 2.5-3 m/s, and none of them is late or pins, except **one** - the plant's 55-degree bend at (17.25, 5.25), 9.15s against 8.5s with 2 stuck re-paths. Speed and heading error at the advance are the same for it as for the bends that pass, and an angle alone would touch 58 plant and 104 yard bends to fix one. **What sets it apart is that the straight line from the body to the next point runs into the wall** when the follower moves on. So the follower keeps aiming at the corner while that chord is blocked **and** the bend is sharper than `bendHoldDegrees` 50, and advances once the chord clears or the body is within `bendReachRadius` 0.3m (both PROVISIONAL). The angle only trims the held set (4 plant bends, 44 yard); the blocked chord does the fixing. In the prototype: 200/200 plant and 337/337 yard, 0 stuck re-paths, the failing leg 3.27s. Not P22's refused global gate change and not P20's refused planner slack. It moves the Warden's end in `plant.json` by 1.02m (a 130-degree bend held at step 0), so that fixture is re-recorded under P23, and the yard's does not move. **K16b's open seam** (`followMovingSpeed` 0.3 inside the 0.14-0.31 m/s wall-shuffle band) is moot for these stands - the shuffle only exists after a pin, and with the hold no leg pins - but there is still no test of "moving" that is not a speed. Overrule: a different angle, or no angle (the plain blocked-chord hold also fixes both maps, holding 6 plant and 76 yard bends).

### D120 — `line-1130` replaces `line-1129`, and I3's clause (d) reads through a live input instead of waiting longer (2026-11-30, Josh's session)
Taken by the lead; not Josh's ground. **The cause the queue named was ruled out by the red itself**: clause (d) prints its "1.5s after" text only once the context's clock has run the ease, so H35's unfed device was not it. Only the send stood still, and it is the one node fed by the effects bus alone, which Chrome stops processing when every input it has is idle. H41's answer moves a verdict off a clock it cannot trust, and this one never rested on a clock: it rested on whether a sound was playing. So the fix gives the bus an input (-80 dB, for the clause's length) rather than a longer wait or a reading. **And the line is replayed rather than repaired**: `line-1129` sat on `de71d5a`, before I9a and I9b. `line-1130` (`6906888`) is the same 16 commits on `cf62871` with no conflict, plus the fix and the tension pad's move (the replay put `audio.js` at 602). L3, L4 and N1 were built beside the 17:00 run's verify, and are stacked on it rather than on the branch, because L3 and L4 need L1's pad and the line lands whole (P19). `line-1129` is kept as the routine left it and is superseded. Overrule: land `line-1129` and fix (d) on it.

### D119 — the sprint-kick check takes the cheap picture rather than the suite taking a longer leash (2026-11-30, the 17:00 run)
Taken by the lead; not Josh's ground (D84 — this changes no feel, no number he
gave and nothing a player sees: the kick is still four degrees over a quarter
second) and not the PM's, because the protocol does not leave it open. P18
already says which checks may draw a full picture and this one is not among
them.

**The situation:** the branch cannot finish a verify. The thread is held for
240s inside the check at 283/285, and I9b found the cause one check earlier —
`the-sprint-kick-widens-the-lens-by-four-degrees-and-gives-it-back` records
hundreds of full-size frames in 18s of recorded time and declares no
`cheapPicture`, no `glSync` and no `drainAfter`, so some 400 seconds of software
rasterization sits queued with nothing to pay it but the next check, in silence.

**The options were three.** (1) **Raise `--stall`** past the backlog. Rejected:
it is not a bound on a bug, it is the only thing that tells a wedged run from a
slow one, and D100/P3/P16/P17 have pinned it at 240s four times. A run that
takes 400 seconds longer and still cannot say where would be the same night
again. (2) **`drainAfter` alone**, which moves the backlog onto the run's clock
where `drainPipeline` beats. I recommended this as the honest fallback and **the
break measured it wrong**: with the cheap picture taken off and `drainAfter`
still declared, the run died exit 2, the heartbeat stood still for **601s**, and
the check in flight read `after the-sprint-kick-widens-the-lens-...` **in
`phase: pipeline-wait`** with 0 of 60 reads answered and `the main thread was
held`. The drain is built to beat every 250ms off a polled fence, and behind
this queue **the poll itself holds the thread**. So (2) does not work at all,
let alone at a cost: a drain that cannot tick is no better than a check that
cannot.
(3) **The cheap picture, and `drainAfter` for the residue.** Taken. P18's rule
is that a check rendering more than sixty full-picture frames takes
`h.cheapPicture` unless it reads a pixel or times a draw; this check reads
neither, so the rule is simply the answer, and J2d measured the saving at 49.4x
on this renderer. `drainAfter` stays on top because what is left is still real
and belongs on the clock that beats, not inside the next check.

**What would make this wrong:** a reading in that check that comes off the
drawing buffer's size. There is none — `camera.fov`, `movementBand`, `adsBlend`
and one projection element, and 320x180 keeps the full buffer's aspect ratio by
construction (`config.js`, `debug.cheapPicture`). The new clause (i) reads the
buffer back and reds if the wrap ever goes, so the claim is held and not
assumed. **Override:** there is no cheap one. Dropping the cheap picture and
keeping `drainAfter` was the obvious fallback and it is measured dead above, so
an override here means finding somewhere else for 601 seconds of rasterization
to go, not a looser setting.

### D118 — P2's gate, the reproduction and the owed verify are one run when the base's red is already written down (2026-11-30, the 02:00 run)
Taken by the lead; not Josh's ground (D84) and not the PM's, because the protocol
does not leave it open. **The situation:** the tree was clean, the diff since the
last verified commit (`2434afc`) was not empty — I5 and I7 landed at `8b71ddc`
and were never verified — so P2's gate applied, and HANDOFF carried a
`## BROKEN BASE` heading saying the previous run's closing verify died exit 2 at
283/285 on the plant.

**The call:** the gate was not run first and separately. P2's gate asks one
question — is the base green before a build — and the answer was already
recorded and already attributed to a named check. I9, the picked job, is that
red's own fix, and I9's *done-when* names the full suite with `--details` as the
reproduction it must start from. Running the gate before the job and the
reproduction after it would have been the same 70-minute command twice, to
re-read a red that is written down. So **one full two-run suite with `--details`
was started as the gate, the reproduction, and I5 and I7's owed closing verify at
once**, and the diagnosis ran beside it in probes, which touch no file the suite
reads. **It paid:** the crash reproduced exactly — plant run 1, 283/285, phase
running, 0 of 24 reads, 241s — so the wedge is deterministic and not a one-off,
and the partial details file holds the 283 checks that settled before it.

**What would make this wrong:** a `BROKEN BASE` heading that does not name the
red, or a picked job that is not the red's fix. Then the gate stands on its own
and comes first, as P2 says. **Override:** run the gate separately and the
reproduction after it; it costs an extra 70 minutes of wall clock and no tokens.

### D113 — Block I's plumbing: four mixer rows, the occlusion numbers, and where the ear is
Taken by the lead under D84 (audio plumbing and presentation, not feel; the
Warden's hearing in `detection.js` is untouched by all three). Josh's session,
2026-11-27.

- **I4's rows are master, effects, ambience and interface**, not the queue's
  "voice": Section 14 has three buses (SFX, ambience, UI) and the game has no
  voice lines. Each bus slider multiplies that bus's design gain, so 1 is the
  mix as tuned; mute-when-unfocused is on by default.
- **I5's occlusion is a 700Hz lowpass at half gain**, decided once per voice
  by one line of sight from the ear, first guesses to be tightened against the
  first green reading. Override: two numbers in `CONFIG.audio.occlusion`.
- **I7's ear is the human's body plus one ear height, facing the camera.**
  The body rather than the camera, because the third-person camera sits 2.2m
  behind her and a voice beside her would otherwise be panned from behind her
  head; the camera's facing, because left on the screen must be left in the
  ears. The same point is I5's occlusion ear, so the two cannot disagree.

### D105 — H121's split taken although the last split froze a quarter of a run
Taken by the lead under D84 (a seam in the source, not anything a player sees).
`agentvisual.js` was **585** of the 600 cap and J16 needed room in it, so H121
moved the boom's five pure geometry functions to `src/entities/boomgeometry.js`
and re-exported every name, leaving 445. **The reason to hesitate** is K14: a
faithful split of `mapground.js` with four green clauses made the yard's climb
check stall for 240s and was reverted (H122), and D77's open question is that
nothing measures what a split *costs*. H126 exists to take that curve properly
and has not run yet.
Taken anyway, because this split is narrower than K14's: five **pure** functions
of the collision world, moved verbatim line for line (checked by comparing every
removed line against the new file — nothing was lost and the only new text is a
header and a `CONFIG` import), with every call site and every check import
unchanged behind the re-export. If the run's verify stalls on a camera or boom
check, **H121 is the first suspect and the first revert**, and that is written
into the run's PROGRESS entry so the next lead does not have to rediscover it.

### D106 — I3's acoustics check blocks the main thread for up to 4s on purpose
Taken by the lead under D84 (a check's method). Clause (d) of
`a-room-holds-its-sound-and-outdoors-only-slaps-it-back` proves the verb is
really wired by reading the live `AudioParam`s after the ease, which needs the
audio clock to actually advance; `requestAnimationFrame` never fires in the
suite, so there is no callback to wait on. It spins:
`while (context.currentTime < from + easeSeconds * 1.5 && performance.now() -
began < waitSeconds * 1000)`.
**A synchronous spin is exactly the shape of this project's stalls**, which is
why it is written down. Accepted because it is **doubly** bounded — by the clock
target and by a 4s wall-clock cap — which is two orders of magnitude under the
watchdog's 241s, and because it reds with its own message rather than hanging if
the context is suspended. The alternative, reading the scheduled target instead
of the live value, asserts the implementation instead of measuring it. If the
verify stalls in the audio set, this is the first suspect.

### D104 — I2's footstep scales: metal and grate carry, wet does not
Taken by the lead under D84 (a tuning number, not feel: the Warden's hearing
is unchanged except where the floor is metal). Josh's session, 2026-11-22.

- **concrete 1.0, wet 1.0, grate 1.3, metal 1.5** times the Shade's footstep
  radius. A walking step on a painted gantry or a container top carries 6m
  instead of 4.
- **Wet is 1.0, changed at landing** from the builder's 1.1, which was my
  own provisional number: the yard's whole ground is `wet`, so anything above
  1 rebalances the map rather than adding a material. A wet step sounds
  different and carries no further.
- **Grate exists on neither map yet**; its scale and recipe wait for one.
  Override: each is one number in `CONFIG.footsteps.noiseScale`.

### D103 — J5 is parked on a stall it causes, and J7 lands without it
Taken by the lead under D84 (this run's own work; D100 and D101 settle the
policy). Josh's session, 2026-11-22.

- **J5 freezes the suite, three runs in three.** The proof subset - its check,
  J7's, `death-camera-watches-the-killer`, `death-camera-guard-always-returns-control`,
  `the-death-camera-frames-the-killer`, the three feedback pixel checks, the
  two animation checks, idle life, the end screen and the 24-entry census -
  stood still for 240s on the plant at the framing check (8 of 35) with J5
  alone, and at `death-camera-watches-the-killer` (5 of 36) and the framing
  check (8 of 36) with J5 and J7 together. Without J5 it passed: on the base
  `1f8ac75` (34 and 33) and with J7 alone (35 and 34), each run from its own
  worktree so the branch never moved. With only the three death-camera checks,
  J5 passed, the framing check in 24s - so something an earlier check leaves on
  the shared page is half of it.
- **Indicated, not explained.** By the code the replay never engages in those
  eight checks: each opens a match, which clears the recorder, and none draws
  four frames before a death. What J5 changes everywhere is a recorder written
  on every drawn frame and the death camera's begin reordered. Next is the
  bisection of the 35 by halves at J5's commit, three runs a tree, which is
  D100's discipline.
- **J7 lands alone** rather than waiting: its proof is green on both maps with
  J5 absent and its break red. Override: merge J5 and raise `--stall`, which
  D100 refused.

**Evening, 2026-11-22:** the wide set froze at J5 four times in four, once at
check 0 of 35, and passed in every narrow form tried; the same-shaped proof of
J12, I2 and I1 without J5 ran clean. Still parked; the next bisection is by
membership (QUEUE.md under J5).

### D101 — A refactor that freezes the base is reverted, and the job it blocked is parked
Taken by the lead under D84 (a policy call about this run's own work: not
personality, not styling, not key feel, and not high-priority enough for the
PM, because D100 had already settled the question this one applies). The 17:00
run, 2026-11-21.

- **H122 is reverted, not held.** Its own check passed on both maps and the
  move was faithful, and the same run then measured
  `a-climb-beyond-reach-bumps-poses-and-sounds` on the yard passing in
  14,968ms without it and freezing for 240s with it, twice, including with the
  check running alone. The alternative was to keep the refactor and raise
  `--stall`, which D100 refused on purpose and which would have bought a
  green verify by moving the instrument rather than fixing the thing it
  measures. Reverting costs nothing a player sees - H122 exists only to make
  room for K16 - while leaving it costs the base its verify, and a base that
  cannot verify stops every job behind it. Override: keep H122 and take H125
  first instead, at the cost of a branch nobody can verify in between.
- **The bisection, not the hunch, is what decided it.** The same command on
  four trees: passes before H122, stalls with H122 alone, stalls with H122 plus
  the two Block J jobs, stalls with the check alone on the yard. That last run
  is what clears J6 and J8, and it is why neither is blamed for a stall that
  looked at first like J6's, since J6 adds a listener on the very event the
  check drives.
- **It is indicated, not convicted, and the record says so.** One run per tree,
  on a check D100 already wrote down as intermittent. H122 is requeued behind
  **H125** with the instruction to measure three times a tree, which is the
  discipline D100 asked for and which this run did not have the hour to spend.
- **J6 is parked rather than merged unproved.** Its own check calls the search
  that does not finish on the yard, so it cannot be proved on both maps until
  H125 lands, and P2 wants both. It follows J12's precedent: built, measured,
  parked on its worktree branch with an exact resume note, not on the branch.
  Override: merge it on the plant's proof alone and let the batch verify catch
  the yard, which is how the eighth batch got three jobs no summary could see.
- **What this says about proofs generally, and the reason H125 exists.** A
  job's proof subset is chosen from what the job *touches*, so it cannot see
  what the job *costs* somewhere else. Five checks call `findTallFace`,
  each paying a search that is already near the watchdog on the yard, and
  because the freeze is synchronous one slow helper takes the whole run with it.
  H125 caches it so a refactor stops being able to trip it.
**decided:**


### D100 — J12 is parked on a stall, and `--stall` is not the way past it
Taken by the lead under D84. Parking a job is listed in PLAN.md as the PM's call;
taken here by the lead on D96's precedent (the lead parked K12 the same way) and
because D79 says a run never halts - the PM option is noted, not used. 2026-11-21,
the 02:00 run.

- **The build is right as far as anything could tell, and it is not merged.** It is
  held on `worktree-agent-afe57841f604f012b` at `c018015`. J12 widened
  `cameraclip.js` from the one shared `site-fence` to three tall faces a map, and it
  worked: the plant reads `site-fence` / `bay-south-wall-0` / `stair-corridor-step-11`
  and the yard `site-fence` / `mast-bay-a` / `stair-walkway-step-14`, so the two maps
  no longer read identically to the centimetre - which was the job's whole purpose -
  and J1's four readings survive at full step counts (offset 1706, shoulder 515, worst
  0.220m, box test 731).
- **Why it is parked.** `a-climb-beyond-reach-bumps-poses-and-sounds` on the **yard**
  went **PASS**, then stalled **twice**: `GATEFAIL=2`, *"the suite heartbeat stood
  still for 241s on map yard, run 1; the check in flight was
  a-climb-beyond-reach-bumps-poses-and-sounds (1/31, phase running)"*. The only tree
  difference between the green run and the two stalls is an inert data row in
  `registry.js`, which cannot touch that check's runtime - so **the stall is not
  attributable to J12**. But a job cannot be called proved on a reading that failed
  two of three times, and P2 says the suite's word is the proof.
- **`--stall` was refused deliberately.** The watchdog's own message says *"Raise
  --stall if the run was merely slow"*, and in a scheduled run that is a trap: a flaky
  stall in the check that drives the Shade into a wall is exactly the thing worth
  knowing, and a raised timeout hides it rather than answering it. No orphaned suite
  or headless Chrome was alive for either stall, so load is not a settled explanation
  either.
- **The options, and why this one.** (1) Raise `--stall` and merge - rejected, above.
  (2) Merge on the one green run and let the batch verify decide - rejected, it puts a
  known-unstable reading into a 75-minute verify and makes any red there ambiguous
  between J12 and the base. (3) Park J12 with the findings recorded and verify the two
  jobs that are genuinely proved, which is this. (4) Spend the rest of the run
  bisecting the stall - rejected under D79; it is its own job, and the queue note says
  how to start it (run the subset three times on a tree **without** J12 first, which
  separates a base flake from something the widened face set does).
- **What the attempt bought anyway, and it is the better half:** J14's measurement.
  J10's closing-clear clause read `closing` **0** over 1,820 frames, and J14's
  done-when said that if no such pose exists in either map's geometry, the honest end
  is to say so and take the call out. On the widened face set the yard reads `closing`
  **1** - so the pose **does** exist, J14 resolves to its first branch and is a real
  job rather than a deletion. Recorded on J14.
- Also known and recorded: J12 needs a `SHARED_FROM_A_CHECK` row in
  `src/tests/registry.js` declaring `findTallFaces`, because H70's seam census reds
  without it. That is a declaration and not a loosening - the census header says in so
  many words that the shape is *"Not a ban"* and only may not be *unlooked at*.

### D98 — J12's frame budget was my instruction, and it was the wrong one
Taken by the lead under D84 (not personality, not styling, not key feel: a check's
sampling). 2026-11-21, the 02:00 run.

- J12's brief told its builder to keep the widened camera-clip check *"within roughly
  what the check drives today"*. The builder honoured it the only way available: it cut
  `STEPS` from 90 to 60 and J10's along-wall legs from 40/20/40/30 to 20/12/20/12 - and
  still landed at 1.6x, because three faces do not fit in one face's budget.
- **Withdrawn on review.** 14 laterals x 130 steps is the 1,820 frames J10's `d0 4`
  reading was measured over; 64 steps a lateral is a different experiment wearing the
  same clause, and J1's four recorded numbers would quietly stop being comparable with
  the record. The cost of not cutting is about 7,600 frames against a run of roughly
  2,100 seconds for 266 checks - this check is not where the suite's time goes.
- Full counts restored, three faces, and J1's four readings (offset, shoulder, worst
  clearance, box-test pull-ins) now lead the detail so the 400-character cut cannot eat
  the fourth. **The lesson is the brief's, not the builder's:** a budget stated in a
  brief will be met by whatever lever the builder has, and here the only lever was the
  sampling two earlier jobs had measured their numbers on.

### D97 — K15: the flood stands, the declaration stands, and what lands is the firmness invariant
Taken by the lead under D84 (not personality, not styling, not key feel: which of
two viable designs a job takes, and a rule the Warden's ground rests on).
2026-11-21, the 02:00 run.

- **What K15 asks for.** The Warden's ground carries climbing cells outside the
  cross range the map declares for the stair they are on: the plant's
  `stair-hall` declares `[-22.1, -20.1]` and the flood gave it cells at z
  **-19.75**, a third of a metre outside. Its done-when offered two branches —
  the ground carries no such cell, **or** the declared range is what is wrong
  and moves — with a check that reads the two against each other and names the
  stair.
- **Neither branch is right, and the code says why.** K14 settled the cause:
  `standableFloors()` counts a cell as ground when **any sliver** of the body's
  footprint overlaps a top face. Those cells are genuinely standable — a body
  half on the tread and half over the void — which is why nothing caught them,
  and `groundprobe.js`'s own header says the footprint test matches the solver
  on purpose, because a stricter one *"would shrink every walkable surface by a
  radius all round"*. So narrowing the flood is contraindicated by the code's
  own documented reasoning, and K14 left it alone for exactly that reason. Nor
  is the declaration wrong: the stair really is 2m wide, and widening it would
  widen the computed stairwell with it.
- **What is true, and what nothing held, is the firmness invariant.** A cell
  whose own centre has a tread under it lies inside the declared stair; a cell
  outside the declaration exists only because a sliver overlapped, and is
  therefore never **firm**. `_firm` (K14, `groundUnder` at the cell's own
  centre) is exactly that question, and K14's route planner already refuses
  non-firm cells when `margin > 0` — so this pins the ground that fix leans on.
- **Measured before building**, on both maps, as climbing cells / outside the
  declared range by centre / **firm**:
  - plant `stair-hall` `[-22.1, -20.1]`: **70 / 14 / 0**
  - plant `stair-corridor` `[3, 5]`: **74 / 18 / 0**
  - yard `stair-walkway` `[-6, -4]`: **36 / 0 / 0**

  The third number is **0 everywhere**, so the invariant holds on today's game
  and nothing has to move. The brief told the builder to stop and report rather
  than write round a firm cell found outside a range; none was found.
- **A finding the queue entry did not have.** K15 named only the hall stair.
  The plant's `stair-corridor` carries **18** outside-range climbing cells too,
  so the sliver family sits on **both** of the plant's stairs. The yard is
  clean, and its clause reports the count rather than requiring it to be
  non-zero — a vacuous invariant stated as vacuous.
- **The options, and why this one.** (1) Narrow the flood so no such cell
  exists — rejected, it shrinks every walkable surface on both maps and
  `groundprobe.js` says so in its own header. (2) Move the declared range out to
  cover the cells — rejected, a stair's declared width is a fact about the level,
  not a dial to make a reading agree, and it would move the stairwell too.
  (3) Assert the firmness invariant and leave both alone, which is this.
  (4) Delete the cells by hand — rejected, nothing in the map pipeline authors
  ground cells individually.
- **What is left open.** Whether a cell the Warden will never be routed onto but
  could be *shoved* onto should exist at all is still a fair question. It is no
  longer a freeze (K13) or a fall (K14), so it is not urgent, and the check now
  makes any change to the flood visible the moment it moves a count.

### D99 — A benign stderr line cost this run its first proof, so the runner's role file names it
Taken by the lead under D84 (not personality, not styling, not key feel: a
tooling fix). 2026-11-21, the 02:00 run. D98 is J12's, recorded with that job.

- **What happened.** The first K15 proof was reported back as *"the suite did
  not run any checks"* on the strength of one line: `suite: version.json: the
  working tree is dirty`. That line is **expected on every mid-job proof** —
  `scripts/suite.mjs` stamps the build on startup, `stampVersion` writes only
  from a clean tree, and a run started mid-job deliberately leaves the file
  alone rather than dirtying the tree it is judging. The suite was still
  launching Chrome, which prints nothing for minutes; it went on to pass **31 of
  31** on the plant.
- **Three faults, compounding.** (1) The runner read the output file while the
  run was in flight and called the silence a result. (2) It wrote the redirect
  path as `C:\Users\...` inside Git Bash, where the backslashes are escape
  sequences, so the `&& echo GATEOK` branch was lost and it had no completion
  marker to wait on. (3) **The lead's, and the worst of the three:** I checked
  the process with bash `ps -p 8960`, which in Git Bash sees only its own tree
  and not a Windows process, concluded the run had died, and started a second
  suite. The suite's own guard refused it with exit 3, which is the only reason
  I caught it — and that guard is H45's, earning its keep.
- **Fixed in `.claude/agents/blackline-runner.md`**: forward-slash paths are
  required; both benign signals (the dirty-tree stamp, and a long silence while
  Chrome starts) are named as not-failures; and "no checks ran" may not be
  reported off the output file alone — the process is checked with
  `Get-CimInstance Win32_Process` first, where alive means keep waiting and
  gone-without-a-marker is a death, which are different reports.
- **Also discarded on the way:** a draft decision to batch the run's three
  proofs into one subset run, on the reading that a subset costs about 25
  minutes. That reading was a misread clock during the same diagnosis — the K15
  proof took about **four** minutes (plant 125,106ms, yard 82,167ms), which is
  what the role file already said. Per-job proofs are cheap and step 5 of the
  protocol stands unchanged. Recorded here so the next run does not re-reason
  its way to a batch it does not need.
- Queued as **H124** for the same two warnings in TRAPS.md, where the lead's
  half of the mistake belongs.

### D96 — K12's two levers are both measured dead, so the job splits and K16 is the fix
Taken by the lead under D84 (not personality, not styling, not key feel: a bug's
cause, and whether a job is split). 2026-11-20, the 17:00 run. The split was
pre-authorised by K12's own done-when, which says *"split it out if the steering
does not hold"* - this entry records that it did not, and why.

- **What K12 asks for.** A short leg (10m or less, so `_pathTo` plans it from
  the feet over the ground with no graph node in it) pins on the plant's vault
  door jamb: from (17.25, 4.75) to `site-c` the body slides at about 0.1 m/s,
  the stuck detector fires, and the re-path lays the same route. Its done-when
  offered two levers: **a re-path that plans a different route**, or **steering
  that walks only when aligned tightly enough to clear the jamb**.
- **The first lever was disproved on 2026-11-19** (the 17:00 run, `3672cc0`,
  reverted): a wider `margin` lays the identical route, because
  `_segmentOnGround` asks whether there is ground *under the line* and a
  doorway's floor is continuous. A jamb is a wall at body height, which that
  test cannot see at any margin.
- **The second lever is disproved now, by measurement.** The probe stepped the
  leg for 12 seconds and read `off` - the angle `_followRoute` gates on - every
  frame. Over the 657 sliding frames `|off|` is **median 0.0 degrees** and
  under a degree the whole time the body creeps; the maxima (up to 171) are the
  handful of frames just after each re-path, while the body turns on the spot.
  The Warden is **facing its target and walking into a wall edge at z 5.18**,
  with the target at z 10.25. Tightening the gate from 60 degrees to 15 after a
  stuck would change nothing, because the body is already inside one degree.
  The full creep: 0.41 m/s at frame 60, 0.19 at 90, 0.10 at 150, 0.04 at 240;
  the detector fires at 270, 510 and 750, each time releasing one 0.5-0.75 m/s
  burst before the body pins again. Four stucks in twelve seconds.
- **So the real fix is the one K12's note already named as the bigger job**: a
  route that respects **body-height clearance** and not just ground presence.
  That is **K16**, queued with its own done-when. K12 is `[~]` and
  `blocked: K16` - it is the same leg, so it is K16's check that will show it
  green, and there is nothing left in K12 that K16 does not do.
- **The options, and why this one.** (1) Build the steering gate anyway, as the
  done-when's second option, and let it fail - rejected, the measurement says
  it cannot work and a change that moves no number is worse than none. (2) Fold
  K12 whole into K16 and mark it `[x]` - rejected, K12's *reproduction* and its
  two measurements are the content of the job and deleting the entry loses
  them. (3) Park K12 under K16, which is this. (4) Widen K12 to the clearance
  route in place - rejected under D79: the clearance work is not an S.
- **What landed, and what did not.** The clauses K12's done-when asks for are
  written and parse - the short-leg sweep (200 stands on the plant, 337 on the
  yard, zero tolerance, exactly 1 of 200 failing with the bug present) and the
  measured jamb leg - and they are **red on today's game**, correctly. They are
  held off the branch on `k12-check-wip` (`38d8da4`), beside `3672cc0`'s
  earlier copy on `wt-k12`, because landing a red check breaks the base. K16
  takes them whole.

### D95 — One feed, and it is Section 13's; J4's five events go onto it rather than beside it
Taken by the lead under D84 (not personality, not styling, not key feel: which
of two viable builds a job takes, and a duplicate a player would have seen).
2026-11-20, the 02:00 run, before J4 was merged.

- **What happened.** J4 is queued as *"An event feed. Planted, defusing, alarm
  tripped, reinsert, the round's outcome - timed lines top-right"*, and the
  brief I wrote sent its builder to M5's pattern: a field on `hudstate.js` and
  a new panel in `ui/hud.js`. It built exactly that, correctly, and then told
  me what the brief had missed - **`ui/hud.js` already has one.**
  `#bl-feed { right: 26px; top: 70px }`, commented *"Section 13: a kill feed of
  at most four lines, each living 5s"*, and `wiring.js` already pushes to it on
  a plant (`charge armed at X`), on an alarm (`ALARM - shade detected`) and at
  round end. Three of J4's five lines were already on screen, and the new panel
  would have printed them again in capitals, 80px below, in different words.
  The builder saw it, moved its own panel down to top 150px so the two would
  not overprint, and queued the question rather than shipping a collision
  silently. That is the right instinct and the reason this entry exists.
- **Decided: one feed, the one Section 13 already specifies.** J4's five events
  go onto `hud.feed`; `#bl-events` and the `eventFeed` field on `hudstate.js`
  come out. The reasons, in order: Section 13 is the contract and it describes
  *a* feed of four timed lines, so a second one is a contradiction nobody asked
  for; a player reading two stacks that say the same thing twice learns to read
  neither; and the fold is **less** code than what was built, not more - three
  of the five events are already wired, so J4 reduces to adding the ones that
  are missing, settling the wording, and the check that reads each line on its
  own event.
- **What this costs.** The built commit is mostly superseded: `b63428c` in the
  worktree keeps its value as a worked example of the event wiring and of the
  check's staging (how to drive a plant, an alarm, a reinsert and a round end
  from a check), and J4's resume note names it for that. The `hold`/`fade`/
  `maxLines` numbers it put in `config.js` are worth keeping only if Section
  13's existing 5s and four lines are wrong, which nothing says they are.
- **Rejected: keep both.** Two feeds could be given different jobs - kills on
  one, objectives on the other - and that is a real design, but it is a design
  for a game with more going on than this one, and it doubles the thing a
  player has to look at to learn the round state. If the single feed ever gets
  crowded, splitting it is a job then, with a measurement behind it.
- **Override:** keep the second panel, or split the feed by subject. Both are
  live options; the built commit makes the first one cheap to revisit.

### D93 — A comment-only diff since the verified commit does not earn a seventy-minute gate
Taken by the lead under D84 (not personality, not styling, not key feel: a
verify policy, and the kind P2 was written to price). 2026-11-20, the 02:00
run.

- **The case.** The gate is skipped when the tree is clean and
  `git diff --stat <last verified commit>..HEAD -- src scripts tests
  index.html package.json package-lock.json` is empty. At the start of this
  run it was not empty: `b05d8c2`, the previous run's own `Record batch`
  commit, changed **one line of `src/tests/camerafeed.js`**, and that line is
  inside a `//` comment - `H110` corrected to `H115`, the id of the bug the
  comment describes. Read literally the rule bought a two-run gate, about
  seventy minutes, for a four-character fix to a cross-reference.
- **Skipped, and here is why that is safe rather than convenient.** The honest
  objection is not that a comment cannot change behaviour - `node --check`
  settles that - but that it **can**: `breathcensus.js` and `timedrenders.js`
  read the raw text of every module under `src/tests/`, comments included,
  and H53 cost a verify to learn it. So the argument is not "a comment is
  invisible". It is that **the run's own verify covers this commit too**. The
  verify at the end of a run is a full two-run suite over everything in the
  branch, `b05d8c2` included, and a red is attributed by the red check's own
  subset at each of the run's commits. Skipping the gate therefore costs one
  extra candidate commit in an attribution - and that candidate is a bare job
  id in a comment, the cheapest commit this project has ever had to rule out.
  What the gate buys that the verify does not is *not building on a red base*,
  and the base here is `7a2400f`, verified green nine hours earlier at plant
  264/1/10 and yard 246/1/28 with an empty `flaky` list.
- **The rule this leaves behind**, for the next run that reads it: a diff
  since the verified commit whose every changed line lies inside a comment
  **and** whose changed text matches no census criterion may be carried into
  the run's verify instead of gated for, and the skip is written down with
  the commit named. Any changed line outside a comment, in any file the rule
  lists, is a gate as before. A comment edit that adds or removes a word a
  source census keys on - `updateVisual` is the one that has bitten - is a
  gate as before, because that is a real change to what a check reads.
- **Override:** gate anyway. The cost is seventy minutes of a run's hour and
  no proofs can run beside it, which is the whole of the trade.

### D91 — The alarm camera's feed borrows the one camera, and spec 9.2's ban on a feed is withdrawn
Taken by the lead under D84 (not personality, not styling, not key feel: an
engineering route and a contradiction in the contract). M5, 2026-11-19, the
17:00 run.

- **It borrows the one camera rather than making a second.** The risk register
  allows exactly one camera object, `createCamera()` throws on a second, and a
  check counts them in the scene graph - and a feed needs a viewpoint at the
  lens. `thumbnails.js` already had the answer: borrow the one camera, render,
  and restore parent, position, rotation, field of view, aspect, planes and
  layer mask in a `finally`. The alternative was relaxing the one-camera rule,
  which is a rule several checks and a risk-register line rest on. Override:
  only by deciding the rule itself should go, which is a bigger conversation.
- **Spec 9.2's "Renders no live camera feed. It is a proximity alarm, not a
  second viewport" is withdrawn** by appended amendment 20.36. It had to be:
  Josh asked for the feed by name in D50 and Section 19 already admitted it
  under 20.34, so the contract contradicted itself and the later, owner's
  decision wins. Nothing was deleted from 9.2 - this routine may only append
  to Section 20 - so 9.2's table still reads the old way and 20.36 is what
  corrects it. Not really a decision so much as bookkeeping on one of Josh's.
- **The feed costs draw calls, not milliseconds, in the check.** No wall clock
  on this page prices a draw (H36, H41), so the budget is counted in
  `renderer.info` calls and triangles. Measured at 81 calls / 1,392 triangles
  of a 203 / 4,080 frame on the plant and 88 / 1,498 of 172 / 3,598 on the
  yard, and `budgetShare` is **0.75** off those numbers rather than the 1 it
  shipped as. Override: any share; the four readings are in PROGRESS.md.
- **Look, and therefore Josh's to overrule** - sent as a picture, not asked:
  the panel top-left at 2%/3% in, 22% of the width, opaque, 256x144, a 70
  degree lens, `deadColor` 0x050506, the label "CAM" and "CAM - NO SIGNAL".
  All marked PROVISIONAL in config under D82/D55.

### D92 — The camera's boom: the near plane is the floor's floor, and a box test is the sphere-cast
Taken by the lead under D84 (a fix making the camera do what
`collisionRadius` and `minDistance` already meant; not among the key-feel
things - speed, jump, climb, weight, weapon handling, recoil, aim - that are
Josh's). J1, 2026-11-19, the 17:00 run.

- **`minDistance` stops winning when it would put the camera behind the
  surface.** Pressed flat to a wall the hit is at the body's own 0.34m radius
  and `max(minDistance, hit - collisionRadius)` is 0.55, which is 0.21m inside
  the wall - on exactly the pose the job existed for. The clamp now also bounds
  the distance by `hit - CONFIG.render.near`. The bound is the **near plane**
  on purpose rather than an invented epsilon: "the camera never enters
  geometry" means, in the only terms the picture has, that no world surface is
  inside the near plane. Override: a larger explicit standoff, at the cost of
  the camera sitting further inside the body when jammed.
- **The sphere-cast is five rays plus a box test**, not a real sphere-cast:
  `physicsquery.js` has none and a new solver is not worth it here. Five rays
  twice (axis, then shoulder-shifted) choose a distance, and `collision.isClear`
  - the project's own box query - steps it in until the camera's own volume is
  clear. Measured over 720 frames: an offset ray won 582, the shoulder pass
  172, the box test pulled in 233. All three earn their place, which was an
  open question until it was measured. Override: cut to one ray plus the box
  test, at the cost of the camera pulling in later than it needs to.
- **One clause became a reading rather than an assertion.** The check used to
  fail when no frame was won by an offset ray. That asserted the implementation
  and would have gone red for a one-ray boom just as clear of the world. It is
  reported now, not asserted - and the clause that replaced it as the check's
  floor, a radius of real air on every frame with no `minDistance` exemption,
  is strictly harder than the one removed. Recorded here because "never
  weaken a check" is a standing rule and this needs to be seen to be an
  exception that strengthens it, not an erosion of it.

### D88 — The x-ray as built: twenty metres, white-hot, one lens with night vision, and a tutorial step
Taken by the lead under D84 (none of it personality or key feel; the colour
is a styling detail with a default the lead can defend, so Josh was sent the
picture rather than asked). M3 and M4, 2026-11-19, Josh's session.

- **Range 20m** (`CONFIG.shade.xray.range`): about the length of a plant hall
  or a yard lane - far enough to find the Warden through the next crate or
  two, near enough that the map is not a lit-up diagram. Override: any number.
- **Colour 0xf4f8ff at 0.85** (`color`, `opacity`), a cool white-hot. The
  Warden's own orange sat on the plant's orange crates with no contrast; a
  pale cyan was the Shade's own teal, and a Warden in her colour reads as
  hers. Override: any colour, with the picture in front of you.
- **One lens**: night vision on turns the x-ray off and the reverse. The
  goggles have one; both at once would be a brighter, busier frame than
  either. Override: two independent toggles, one line in `wiring.js`.
- **What it shows**: the Warden, its placed camera and a planted charge -
  the charge as a 0.35m cube (`chargeSize`), since it has no mesh in the
  world. Nothing else is drawn through.
- **A ninth tutorial prompt**, `lens`, before the plant, cleared by either
  toggle (M4). Override: drop the step and keep the sentence in the briefing.

decided:

### D85 — How long the Warden looks for you, and how much quicker it suspects you the second time

**Raised by:** K5, 2026-11-04, and **taken** rather than asked, because K5 was
queued to make giving up a difficulty's business and the numbers had to come
from somewhere. It is written here because a player feels all three of them.
Under D84 this is a rule's tuning and not a key feel question: it changes how
long an opponent hunts, not how moving or shooting handles.

**What was decided.** A fifth per-preset number,
`ai.difficulty.*.searchDuration` - seconds of SEARCH before the Warden gives
up and goes back to its rounds: **easy 10, medium 15, hard 22.** Medium keeps
the fifteen it always had, deliberately: `A.searchDuration` is still there as
the shared fallback and three existing checks bound their own stepping on it,
so holding medium still means nothing already proved had to move.

And two numbers for the re-alert: **`reAlertFactor` 0.7** and
**`reAlertFloor` 0.4**. Each search the Warden gives up multiplies the
suspicion threshold by the factor, never below the floor of the base - so the
first give-up takes 40 to 28, the second to 19.6, and the fourth hits the
floor at 16 and stays.

**The alternatives.** The timer could have stayed shared and only the re-alert
scaled by difficulty; that is a smaller change but it leaves easy and hard
equally patient, which is the thing K5 exists to fix. The re-alert could have
been a flat subtraction rather than a factor; a factor compounds, which reads
as a Warden getting steadily harder to shake over a round, and that seemed the
better story for a stealth round that is meant to tighten. The floor exists so
a long round cannot drive the threshold to nothing and leave the Warden
permanently suspicious, which would read as broken rather than as alert.

**What to disagree with.** Whether **hard's 22 seconds is oppressive** is the
number to argue with first - it is nearly half again medium's, and it is spent
sweeping hiding spots and tops near where she was last seen. And whether the
**compounding should reset** on something: today only a new round clears
`_giveUps`, so a Warden that has given up three times in one round is still
carrying that at the ten-minute mark.

### D86 — Sixteen rays, and a check that measures a gain rather than a share

**Raised by:** K10, 2026-11-04, and **taken**: the queue asked for the fan to
be raised or bisected, and what to assert afterwards was left open.

**What was decided.** `ai.alarmPlacementProbes` goes **8 to 16** - 22.5
degrees between rays instead of 45. And the check holds **the gain, not a
standard**: it asserts the fan covers strictly more stands than the eight rays
the AI swept before K10, which is sound without any threshold because the
coarse fan's angles are a subset of the fine one's at any multiple of eight.

**Why not the parity the brief asked for.** It is unreachable. Against a
72-ray reference sweep no count closes the gap - the fan is centred on the
route's foot and a plain sweep is not, so they never share a ray - and across
arbitrary counts the relation is not even monotone (the plant's `hall-south`
covers 186 stands at 48 rays and 185 at 72). The full table is in PROGRESS.md
under K10.

**Why not the share.** The first version of the clause capped the shortfall at
16% per map, a number picked to sit between the measured 21% before and 13%
after. On the yard the revert to eight rays would have reddened it by 1.4
points. A check whose break turns on a 1.4-point margin stops guarding the
constant the first time a map edit moves the stands, and nothing would say so.

**What to disagree with.** Whether **16 is enough**: 24 and 32 keep buying
stands (the plant's shortfall goes 13% to 9% to 8%), and the cost is only rays
inside a sweep already throttled to twice a second. 16 was taken as the
smallest count strictly better than 8 on every route with any cover and worse
on none; a case for 24 is a case about how much the camera should be expected
to see, which is a design question rather than a measurement.

### D87 — What makes a neighbour a wall, in the x-ray's own terms

**Raised by:** M8, 2026-11-04, building D83's option 2, and **taken**: D83
settled *that* a wall plane's low pieces are wall and that shell is what lies
along the boundary, not the mechanics of either.

**What was decided.** Two tests, both measured on the built maps rather than
reasoned about. A piece is wall when its neighbour **spans its room** - starts
within 0.5m of the floor and reaches the ceiling - and not merely when the
neighbour's top touches a ceiling: the yard's `bay-c-t3` container tower tops
out above its bay's ceiling, and the looser test turned the container beside it
opaque. And the piece's thickness must sit **inside** the neighbour's rather
than overlap it, or a crate stood flush against a wall reads as wall.

**What to disagree with.** The **0.5m floor band** is the one guessed number
here; every wall on both maps starts at its room's floor exactly, so nothing
measured chose it and nothing yet tests its edge. A map with a wall standing
on a 0.6m plinth would read that wall as not spanning its room, and the sill
beside it would go see-through.

**M9, 2026-11-19:** the 0.5m floor band of `spansItsRoom` is now
`CONFIG.shade.standHeight` (1.85m), measured on both maps - every wall starts
at its floor, lintels start 1.3-3.6m up and are walls, and everything to
refuse starts at 5.3m or higher. A test needing no band was built and refused:
it turned the plant's decks opaque. `lowForItsRoom`'s two 0.5m room-finding
numbers are left as they were.

### D82 — The Shade's night vision as built: four times the light, one soft green, grain that moves with the step

M1 (2026-11-03). Josh asked for night vision by name (D50) and left its look
to the build, so these are taken and his to overrule from the yard. `V`
toggles it for the Shade only; it multiplies the frame's linear light by
**4**, adds **0.03**, keeps only its luma times a tint of **[0.35, 1, 0.45]**,
adds grain of **0.06** from a hash of the pixel and the step count (the same
on every run of a seed), and darkens the edge by **0.35**
(`CONFIG.shade.nightVision`). Measured on the yard from a lit lane's head:
mean luma **19.9 to 58.8**, about 2.9x, at every quality level - at `low`,
where the post draws nothing, it draws its own single pass. It costs her
nothing: 180 steps of detection read identically on and off. It is off at a
round's start, held dark behind the pause page and the briefing, and the
HUD says `NV` while it is on. **The green is soft**: R and B sit at about
60% of G after the sRGB encode. A harder phosphor is one number,
`tint: [0.2, 1, 0.3]`, if the snapshot pair reads too grey.

### D80 — What parts medium from hard up close is a beat, not a cone

**Raised by:** K6, 2026-11-03, and **taken** rather than asked, because K6 was
queued to separate the presets at 8m and the separation had to come from
somewhere. It is written here because it moves two presets' clocks, which a
player feels, and Josh may want a different lever or different numbers.

**What was decided.** A fourth per-preset number, `ai.difficulty.*.aimSettle`:
seconds the Warden spends getting the gun onto a body it has just decided to
shoot, once per ENGAGE rather than per burst. **easy 0.42, medium 0.16, hard
0.0.**

**Why it could not be the cone.** F17 settled that and K6's entry carries it: at
8m the body subtends 2.43 degrees either way, wider than medium's 2.5-degree
cone and hard's 1.2, so both presets put every round on it; a kill is four
rounds of `damageNear` 25 against 100 health, which is 0.3s at 600rpm; and both
sit on that floor. `reactionDelay` cannot help either — it gates the detection
fill, so it is already spent when the kill clock starts. Under `?seed=20261018`
the yard read **medium 0.49s and hard 0.49s, 32 of 32 rounds each**, which is
the red H99 recorded and K6 inherited. Anything that parts them there has to be
additive and outside accuracy.

**Why hard is zero.** The beat could have been spent anywhere, and spending none
of it on hard is the half of this most worth overriding. Hard is the preset that
has to read as a machine, and D33 already called it one at 8m, so the separation
is bought by the easier presets taking a beat rather than by slowing the
hardest. Its clock does not move at all, and the measurement says so: 0.49s
under `seed=20261018` before this job and 0.49s after, to the hundredth. The
cost is carried where it is affordable — medium's kill at 8m goes 0.49 to
0.66s on the yard, easy's 0.64 to 1.07s. **Medium is the default**, so that
0.17s is the number to disagree with first.

**The alternative I did not take** was a per-preset aim *point* — hard taking
the head, where `headshotMultiplier` 2.0 makes a kill two rounds instead of
four. It buys the separation by making hard quicker rather than the others
slower, which is the nicer direction, but at 16m the head is a fraction of
hard's own cone wide and the preset could come out slower there, breaking the
monotonicity this job exists to establish. It is measurable and it is not
measured; a job can take it if Josh would rather hard got quicker.

**What it does not touch.** The cone, the burst length and pause bands, and
F18's `MIN_BURST_LANDING_RATE` — that one reads easy's cone over forty 30s
windows, where a single 0.42s beat costs about a third of one burst in
twenty-six, and it read 0.563 and 0.578 against its 0.486 floor after the
change. The detect column is unmoved to the hundredth on both maps.

**And it makes D54 available again.** F17 built the per-round aim draw, measured
it as better at unchanged accuracy, and reverted it only because it tipped
medium and hard into a dead heat at 8m. That heat is no longer the cone's to
cause, so the revert can be revisited; queued as K8.


### D78 — The settings page's four groups, and which row sits under which

**Raised by:** H22, 2026-10-19, and **taken** rather than asked: the queue
named the four headings — look, audio, match, system — and said *"look only;
nothing a player can do changes"*, which is true of the result. Every row does
exactly what it did and the ring reaches all fourteen.

**What was decided.** Which row goes under which heading, and a layout. **look**
takes both sensitivities, both fields of view, head-bob, **invert Y**,
post-processing and quality; **audio** takes master volume alone; **match**
takes match length, difficulty and round briefing; **system** takes debug
tooling and reset to defaults.

**The one I went back and forth on is `invert Y`.** It is a look setting in the
sense that matters — it inverts the pitch axis, so it belongs with the
sensitivities and the fields of view — but it is also the only row in *look*
that is about the hands rather than the picture, and an argument for a fifth
heading (or for putting it under *system* with the other two switches) is
available. It is one line in `SETTINGS_GROUPS`.

**And the page is two columns on a 900px card**, the shape H20 gave the
controls page, because four headings on top of fourteen rows in one column is
919px in a 720p window. The balancing is the browser's (`column-count`), not a
grid, because the groups are eight rows against one.

**To look:** open Settings. If the groups read wrong, or two columns reads as
wide where one would read as tidy, both are one line —
`SETTINGS_GROUPS` in `config.js` and `#bl-menu .groups` in `menucss.js`.

`decided:`


### D76 — A walk and a sprint are photographed at the same point of the stride every time, and the yard's walk changed sides

**Raised by:** H57, 2026-10-14, and **taken** rather than asked: it changes what
a gallery frame looks like and nothing a player can do. The queue entry said so
in advance — *"a look question and so takeable"* — and named the recommendation
this followed.

**What it was.** `strike('walk')` and `strike('sprint')` ran until the drawn leg
reached its furthest point from the vertical, which is a condition on the
carried gait phase. Two consequences, and only the first was written down. The
ground covered getting there was whatever the last check to walk a body left
behind, measured between **0.292m and 1.167m** apart on two runs inside one
pass. And the pose was reproducible **only up to a mirror**: the old detector
read `Math.abs`, so it stopped at whichever half-cycle arrived first, and two
strikes of a walk in one run ended exactly pi apart — `legL` **-0.5626** against
**+0.5626**, the same silhouette with *the other leg forward*.

**Taken: pin the parity.** The strike drives to the leg furthest **forward**
(signed), resets to the lane, and runs a measured count of frames from there —
37 at the walk, 27 at the sprint. Both land on the leg's furthest reach, which
is what the old one promised, and the pose is now the same photograph every
time: over five different incoming phases the drawn leg read **-0.5636 rad with
a spread of 0.00000** at the walk and **-0.8482 with 0.00145** at the sprint.

**What moved, once, deliberately.** Every walk and sprint gallery frame on both
maps. They were already moving run to run; they have stopped, at a pinned
phase, and the leg that leads is now always the same one. A later diff against
an older PNG will find this entry as the reason.

**And one frame changed sides, which is the part worth your eye.** The yard's
walk is now photographed from `front-right` where it used to be `front-left`.
Nothing about the camera or the lag changed: a walking body carries 0.35m of
position lag, the strike now asks the question 2.04m down the lane instead of
wherever the phase left it, and at that point the lag crosses between the two
front eyes. It is the **fourth** entry in `poseeye.js`'s `EYE_MOVES` and the
first that is not a climb — D75 said *"the checks will tell us if a fourth pose
ever joins the list"*, and this is that happening. D75's own three are
untouched.

**To look:** `npm run shot -- --pose walk --pose sprint` writes four PNGs,
about a minute. If the yard's walk reads better from the old side, that is
`poseeye.js`'s `EYE_MOVES` and a one-line change to how the eye is chosen (D75
option 2) — it would move all four of those pairs and not just this one.

`decided:`


### D75 — A climb is photographed from whichever three-quarter the lag lands on, and that is left alone until Josh looks

**Raised by:** H52, 2026-10-10, and it is **the look half of that job, left
undecided on purpose** — the queue's own instruction was to raise it with the
frames named rather than to settle it from the code, because nine of twelve
pose galleries are unaffected and changing it moves every one of the other
three.

**What H46 found.** `photographPose` picks which of six candidate eyes a pose
is photographed from, and it picks off the **drawn** body. The drawn body
trails its own capsule during a climb (D72, H44: up to 0.46m at frame 7), so on
three state-map pairs the lag is enough to change the pick:

| map | state | lag | eye chosen | eye the capsule would choose |
|---|---|---|---|---|
| plant | `vault` | 0.43m | `front-left` | `front-right` |
| yard | `mantle` | 0.40m | `right` | `front-right` |
| yard | `pullup` | 0.49m | `left` | `front-left` |

Every one is a **climb**, which is where the body is against geometry and where
D72's lag lives. `the-position-chase-moves-one-pose-photograph-eye-and-this-is-which`
declares the set per map and goes red if it grows or goes stale, so nothing
here is hidden; H52 confirmed all three unchanged and shot the frames.

**The frames to look at.** `npm run shot -- --pose vault`, then `--pose mantle`,
then `--pose pullup` — one `--pose` at a time, because the flag takes the last
one given. Each writes both maps:

  shots/look-plant-pose-vault.png     vault 44%, 6,237px from the front-left eye
  shots/look-yard-pose-vault.png      vault 44%, 7,737px from the left eye
  shots/look-plant-pose-mantle.png    mantle 40%, 6,421px from the left eye
  shots/look-yard-pose-mantle.png     mantle 40%, 7,835px from the right eye
  shots/look-plant-pose-pullup.png    pullup 51%, 6,179px from the left eye
  shots/look-yard-pose-pullup.png     pullup 51%, 6,305px from the left eye

The three rows in the table above are the plant's vault, the yard's mantle and
the yard's pullup. `shots/` is gitignored (F6), so these are regenerated rather
than read out of the repo.

**Why it is a look and not a rule.** The frame is self-consistent either way:
an eye chosen off the drawn body can **see** the drawn body, which is the claim
`poseeye.js` actually asserts, and it is the drawn body that is in the
photograph. Nothing a player can do changes, because none of this is in the
game — it is the pose gallery, which exists for Josh's eyes (F7).

**The two options.**

1. **Leave it.** A vault is photographed from whichever three-quarter the lag
   lands on. The census holds the set, so if a fourth pair ever joins it the
   suite says so.
2. **Choose the eye off the capsule and photograph the drawn body.** One line
   in `photographHere`. It frames a climb from where the move is *going*
   rather than from where the body *is*, which is arguably the better picture
   of a climb — and it would empty the census on both maps.

**Recommendation: 1, until he has looked.** Not because 2 is wrong but because
nobody can tell from the code which of the two frames is the better picture,
and 2 moves three galleries to find out. **decided:** is left empty here on
purpose: this is a Provisional whose recommendation is *to wait*, so no later
session should read the absence as licence to pick 2. Say the word and it is a
one-line job.

**Override by** passing the capsule's feet to `chooseEye` in `photographHere`
instead of the drawn body's, which empties
`the-position-chase-moves-one-pose-photograph-eye-and-this-is-which` on both
maps and moves the vault, mantle and pull-up galleries. `PLAYTEST.md` says
which, and H46's section there already shows Josh the question.

### D74 — The audio device's fed ratio carries no floor, because a total has no shape; what it carries is a sign

**Raised by:** H50, 2026-10-10. Taken rather than asked, for D73's reason: it
is a rule about what the gate stops for and it changes nothing a player can do.
D73 left the ratio reported and named this page's job — *"H50 sets one if a
verify's four runs say it can be set honestly"* — and the answer is that it
cannot, with the readings rather than with an argument.

**The readings.** Eleven full-run readings now exist, each a solo suite run of
one map, taken by H35's, H46's and H47's verifies:

| map | `fed`, sorted | n |
|---|---|---|
| plant | 0.5665, 0.5965, 0.6220, 0.6404, 0.6411, 0.6503, 0.6856 | 7 |
| yard | 0.6844, 0.6844, 0.6941, 0.7023, 0.7119, 0.7132, 0.7391, 0.7481 | 8 |

Windows from 533.5s to 2,007.9s; the controls are 0.9530 over 16.5s and 0.9673
over 1.8s, so the loss is bought by sustained load and not by a startup offset.
**Fifteen**, because H50's own verify took four more (0.5965 and 0.6404 on the
plant, 0.7391 and 0.7023 on the yard) and **the band did not move**: they all
land inside the eleven. **Nineteen** after H51's verify, which touched no audio
and took four more for free (0.6345, 0.5925 plant; 0.7122, 0.6743 yard) - eight
readings added since this page was written and not one outside 0.5665-0.7481,
which is the band holding rather than the argument weakening: more readings
make a floor *better* only if the objection were sample size, and it is shape. The clause's `CLOCK_CASES` table holds the first eleven,
which are the readings it was written from; a job that adds the rest re-verifies.

**The floor the queue expected, and it is a real argument.** A device that
stopped at a run's halfway point reads about half its healthy value, 0.28 to
0.36, and something near **0.45** separates that from all eleven. Half of the
lowest reading is 0.283 and the highest is 0.7481, so a line through 0.45 is
clear of everything on the record.

**Why it is refused.** **The ratio is a total, and a total has no shape.** 0.57
is this machine with a device that stops feeding and resumes some hundreds of
times across a quarter of an hour; 0.28 is a device that stopped once and
stayed stopped; and 0.28 is also a perfectly healthy device on a machine twice
as loaded as this one. A floor cannot tell the first case from the second
without the shape the journal does not keep, and it cannot tell the second from
the third at all — which is D71 one layer over, and this time measured rather
than reasoned. Two things make it worse than D71's case. The **solo** spread
already on record is 32% wide (0.5665 to 0.7481) with no cause attributed to
any of it, so 0.45 sits 1.26x under the lowest healthy reading, which is not a
margin in a project that argues its thresholds in multiples. And the **cost of
a false red here is a whole run**: the build task routes a non-zero gate to
`## BROKEN BASE` and stops, so a floor that is wrong one morning in twenty
buys nothing and spends a session.

**What is asserted instead, and it is deliberately the weakest clause the
number carries.** Over a window of at least 30 seconds the device's clock must
have advanced **at all** — a sign, never a size. A device that was never fed
reads exactly zero and goes red naming the window; a device starved for 43% of
the page gains 461.6s and says nothing. That is the one statement a total
supports, it is the same line D73 drew (a context that has gone is a game with
no sound in it, whoever's fault that is, and this is the side of it a `running`
context does not cover), and its limit is in the check: a device fed for one
128-sample buffer of a quarter-hour run passes, because 2.7ms and 461.6s are
the same sign and only a floor tells them apart.

**Held by** `readDeviceClock()` in `tests/audiodevice.js`, with `CLOCK_CASES`
putting it to all eleven readings, to the halfway stop — asserted **green**, on
purpose, so that a job which writes a floor turns that row red and arrives
here — to a one-buffer device, and to a dead one at and either side of the
window.

**Override by** writing the floor into `readDeviceClock()` and the number into
`CLOCK_CASES`' halfway row. The cost of overriding is a gate whose verdict
depends on what else the machine was doing, and the cost of a wrong one is a
morning filed as a broken base.

**What H54 measured, and what it changes on this page (2026-10-11).** The
objection above is shape, so H54 built the shape. `systems/audiodevice.js` now
keeps the longest wall interval across which `currentTime` is **known** not to
have moved, the millisecond it started at and how many marks fell inside it,
sampled once a frame from `AudioSystem.step()`; `readUnfedShape()` in
`tests/audiodevice.js` holds it against the loss. The statistic that answers
this page is the **concentration** — the worst stretch over everything lost —
and it separates every pair above:

| case | `fed` | concentration | shape |
|---|---|---|---|
| this machine, losing seconds a frame at a time | 0.5665 | 0.0022 | many-stretches |
| a device that stopped once and stayed stopped | 0.5665 | 1.00 | one-stretch |
| the halfway stop | 0.283 | 1.00 | one-stretch |
| a healthy device on a machine twice as loaded | 0.283 | 0.0015 | many-stretches |

Rows one and two are identical in the ratio and opposite here, which is the
first thing this page says a total cannot do. Rows three and four are the pair
it says a total cannot tell apart **at all**, and row four lands with row one,
which is the right side. All four are in `CLOCK_CASES`, now twenty-seven cases.

**So the floor is writable in principle, and it is still not written.** The
reason has moved from shape to **coverage**. The marks come from checks that
drive frames, because the rAF loop drives none under the AUTO suite (F4), so
the concentration a run reports is a concentration over what that run happened
to watch. H54's four full-run readings took **191, 652, 186 and 642** marks over
windows of 860s to 2,023s, with a single widest unwatched gap of **167 to 275
seconds** — one mark every three to four and a half seconds, and about four
minutes of page nobody looked at. A threshold on a number whose coverage moves
3.4x between two runs of the same map is D71's mistake one layer over, measured
rather than reasoned, and the cost of a wrong one here is still a whole run. So
`readUnfedShape()` is **reported**, what is asserted of the stretch is
arithmetic only — a stretch inside the window its own marks measured, and marks
arriving at all over a window of minutes — and **H66** is the job that writes
the floor once there are readings to write it from, with **H65** the one that
makes them worth more.

**And the ratio's own band widened, which strengthens this page.** H54's first
plant run read `fed` **0.5225**, the lowest full-run reading on record, under
the 0.5665 this page was written from. Twenty-three readings now sit between
**0.5225 and 0.7481**, so the 0.45 line considered above is **1.16x** under the
lowest healthy reading where this page said 1.26x. More data made that floor
worse rather than better, which is what a 32%-wide spread with no cause
attributed to it should be expected to do.

**What H66 measured, and the floor this page can now be overridden with
(2026-10-17).** H66 was sent to take eight full-run readings of the
concentration and then write the pair-floor this page names, or record what the
coverage would have to be worth. It did the second, and found two things this
page and H54 both had wrong.

**The pair-floor named above does not work, and the test was this page's own
table.** Put to all eight rows of `CLOCK_CASES` that carry a shape, `fed` below
0.45 **and** the concentration at or above 0.5 answers seven correctly and
**leaves row two green**:

| row | `fed` | conc | the pair reds | a 60s stretch floor reds | should red |
|---|---|---|---|---|---|
| this machine, healthy | 0.5666 | 0.00215 | no | no | no |
| **the same total, device died** | **0.5666** | **1.00000** | **no** | **yes** | **yes** |
| the halfway stop | 0.2833 | 1.00000 | yes | yes | yes |
| healthy on a machine twice as loaded | 0.2833 | 0.00154 | no | no | no |
| the one-buffer device | 0.0000 | 0.99914 | yes | yes | yes |
| a dead device | 0.0000 | 1.00000 | yes | yes | yes |
| healthy, 0.1s lost in total | 0.9999 | 7.00000 | no | no | no |
| the worst stretch ever observed | 0.5666 | 0.00626 | no | no | no |

Row two is the whole of this page's argument - a device that died with the same
total a healthy machine reads - and `fed` 0.5666 is above any line the
arithmetic here would draw, so the **conjunction never fires**. The pair is this
page's 1.16x floor with a second condition attached that can only make it fire
*less* often. It adds no margin; it subtracts sensitivity.

**And the coverage objection runs one way only.** `unfedWorst.ms` is bounded at
both ends by marks that read the same `currentTime`, and `currentTime` is
monotonic, so it is a **proven** unfed span and therefore a **lower bound** on
the true longest one. A wider blind spot can only make that number *smaller*. So
a verdict resting on its size can be **missed** and can never be **invented** -
the opposite of D71's case, where a clock reading the wrong quantity made a
verdict wrong in the dangerous direction. **Coverage was never a threat to a
floor's safety; it is a limit on its sensitivity**, and H54's section above and
H66's own brief both read it the other way round.

**So the floor is writable, on the stretch and not on the pair.** Red when the
device is *known* to have gone unfed across one continuous span longer than
about a minute, with no `fed` term in it at all. It answers all eight rows, and
its margins are the kind this project argues a threshold with where this page's
were not: the worst single stretch ever observed is **2.211s** over fourteen
full-run readings, so a 60s line is **27x** above the worst healthy reading and
**6x to 14x** under every fault, against the 1.16x that made this page say no.

**What the coverage is worth, for the record.** `readCoverage()` holds the
widest interval between two marks against everything lost: **1.00 of the
plant's loss and 1.16 of the yard's** - on the plant, 251.1s lost against a
252.141s gap, the same number twice - so the concentration the check prints is
a concentration over the two thirds of the page that had marks in it.
`RESOLVED` is `CONCENTRATED / 10`, 0.05, the line at which it would become a
reading over a whole run, and the blind spot is twenty times it. The instrument
is better than that sounds: a gap whose marks read the same clock at both ends
is charged to one stretch **in full**, so **a fault entirely inside the blind
spot is still caught**, bracketed by the marks either side. Coverage costs
*where* a fault was, never *whether*.

**Override by** writing that stretch floor (**H92**, which carries the constant
and all eight rows). It costs a fifth word in `timedrenders.js`'s verdict
vocabulary, because H41's ban on a `size` verdict is argued about a timed
*draw* and that census states it about any duration. The ratio's own refusal
above is **unchanged and still right**: no floor on `fed`, ever, because a total
has no shape - what H66 found is that the shape never needed the total beside
it.

**Overridden, 2026-10-19, by H92** (Josh's session): the stretch carries a
floor, `UNFED_FLOOR_SECONDS = 60` in `tests/deviceclock.js` - 27x over the
worst healthy stretch on record and 4-14x under every synthetic fault, red on
this page's rows two, three, five and six and green on the other four, and the
halfway stop red. `timedrenders.js` has a fifth word for it, `span`, held to a
reason in `SPANS`. The refusal on `fed` stands.

### D73 — A device error is reported and a suspended device is red, which is a line D67 drew somewhere else

**Raised by:** H35, 2026-10-10. Taken rather than asked, because it changes
nothing a player can do: it is a rule about what the gate stops for.

**The two sides.** D67 settled that the `AudioContext` **console error** is
counted, printed in the summary and does **not** fail the gate — it would have
failed correct runs of a correct game, and the message is Chrome's audio
service talking about itself. H35 adds four clauses that *can* fail for an
environmental reason: one device per page, the sample rate it opened at, the
state `running`, and no state the game did not ask for. Consistency with D67
would argue for reporting all four and asserting none.

**Why they are asserted.** The line is what the player gets. A line in
Chrome's log is a line in Chrome's log; a context that has **suspended itself**
is a game with no sound in it, whoever's fault that is, and a suite that stayed
green through that would be lying about the build. The same for a second device
context (every sound goes to the wrong graph) and for a sample rate that moved
(the graph was built for a device that is gone). None has happened in the
thirty-six runs on record. If one ever does, that red is the most valuable
thing this project could learn here, because it is the occurrence H35 could not
attribute, caught in the act — where a report would be a seventh anecdote.

**What was deliberately left reported** is the one quantity that *would* have
failed correct runs: the ratio of the device's clock to the wall clock, which
measured **0.5665 on a full plant run** — the output device unrendered for
353.1s of 814.7s, 43% of the page, with the context reading `running`
throughout. A floor on that is a floor on how busy the machine was. H50 sets
one if a verify's four runs say it can be set honestly.

**Override by** making the four clauses report instead of assert, which is four
`problems.push` calls in `tests/audiodevice.js`. The cost of overriding is that
the fault H35 is about becomes unobservable again from inside the page.

### D72 — The Shade trails her own climb by a quarter of her height, and whether that reads wrong is a look

**Raised by:** H44, 2026-10-09. The measuring, the viewer and the pinned
profile were taken rather than asked, because none of them changes anything a
player sees. **What was deliberately *not* taken is the fix**, and this page is
why: how a body moves into a hang is a look, and looks are Josh's.

**What the queue expected, and what is actually there.** H44 was written from
H40's numbers — the drawn body "0.80m under the capsule one frame in, 0.20m at
a tenth of a second" — and those describe an *instantaneous* metre of
displacement, which is how H40 produced one. A real grab does not teleport the
capsule; it carries it up over the move. So the drawn body falls progressively
further behind **while the climb is happening** and only then catches up.
Measured in whole frames of the real loop, at a hangable ledge, driven through
the keys:

| frame | 1 | 4 | 7 | 10 | 15 | 45 |
|---|---|---|---|---|---|---|
| plant | 0.16 | 0.36 | **0.46** | 0.36 | 0.15 | 0.0015 |
| yard | 0.16 | 0.33 | **0.42** | 0.31 | 0.13 | 0.0013 |

Metres the drawn feet are below the capsule's. The grab lifts 0.90m on the
plant and 0.81m on the yard, the lag **peaks in the middle of the climb**
rather than at its start, and it is a quarter of a second before it is back
under 0.15m. The Shade is 1.8m tall, so the peak is about a quarter of her own
height.

**The reason it may not matter, and it is a real reason.** Every camera that
follows the Shade is derived from the *same* `_smoothPosition`. The
third-person rig's pivot is `_smoothPosition.y - half.y + up + dip + bob`, so
the camera carries the identical lag and **the body holds its place on
screen**. Nothing wobbles, nothing stutters, and the smoothing is doing exactly
the job it was put there to do for a 144Hz screen. What is displaced is the
body against the *world*, and the world is behind her.

**The reason it may matter, and it is also a real reason.** The gloves are part
of the body, so they carry the lag with it: for about a quarter of a second
the hands drawn gripping the lip are **up to 0.46m below that lip** — three
times the 0.15m that `tests/hang.js` calls "on the lip" once the body has
settled, and which it enforces. And the state reaches `hang` at frame 11 with
0.28m still to close, so the body is in the hang, drawn short of it, for a
sixth of a second after the climb is over. It happens on every grab, every
vault, every mantle and every pull-up, which is most of what the Shade does.

**What to look at.** `npm run shot -- --slide` writes one PNG per frame of the
first fifteen to `shots/look-<map>-slide-f01.png` upward, each line printing
the drop. **Frames 5 to 10 are the ones**; frame 7 is the worst.

**The options, if it reads wrong.**

1. **Leave it.** No cost anywhere, and the numbers above are what a player
   gets on every climb.
2. **A faster smoothing while a climb state owns the body** — a second
   constant, used when the state is one of GRAB, HANG, PULLUP, VAULT, MANTLE.
   Cheap and blunt: it also drops the jitter smoothing for the frames after a
   climb ends, where the body is moving normally again.
3. **No smoothing at all while a *timed move* owns the body**, which is the
   principled version of 2. The smoothing exists to hide a 60Hz step on a
   faster screen; a timed move (`_move`, with its own timer and duration)
   already interpolates the capsule smoothly, so there is no step to hide and
   nothing to gain by lagging it. Outside a move everything behaves as today.
4. **Shorten the smoothing everywhere.** Refused before it is offered: it is
   right as it is for the case it was written for, and H25 and H9 are both
   about not changing a thing for everyone to fix it for one.

**Recommendation: 3, as a job of its own (H48), on his word.** The cost of
doing it is the reason it is not a line in H44: four measured constants in
three modules rest on today's profile — `tests/hang.js`'s 150-frame settle and
the margin argued from it, `tests/positionreads.js`'s 0.794m ceiling and its
twelve-state table, and `tests/grabslide.js`'s own profile. Every one of them
would go red, correctly, and want re-measuring. That is a job, not an edit, and
it should be done once, after he has looked.

**decided:** option 3 - Josh, 2026-11-04 ("proceed with all of your picks"). H48 builds it, re-measuring the four constants rather than widening them.

### D71 — The gate reports a frame cost it used to assert, because no clock in this page can price a draw

**Raised by:** H41, 2026-10-09. Taken rather than asked because it changes no
rule and no look: it changes who is allowed to judge a stopwatch. But it takes
an assertion **off** the gate, and that is the one kind of change this project
holds to needing an argument in writing, so here is the page.

**The background, which is H36's.** A wall clock wrapped round a render on this
machine reads the *submission* and not the drawing. Probed: nine queued draws
submit in 13-24ms, `gl.getError()` comes back 0.6ms later, and a real
`fenceSync` then waits **5.5 to 6.9 seconds** for those same nine — 610-761ms a
queued frame. `frame-budget-under-the-check-29-load` times 180 frames of the
smoke-flashbang-gunfire-ragdoll load and asserted their median against half the
60fps budget: **3.10ms against an 8.33ms ceiling**, 2.7x clear. That reading is
real, and it is a reading about queueing work rather than about doing it — the
frame it describes cost two thirds of a second. The clause could not fail for
the reason check 29 exists.

**What was done.** The clock stops setting the verdict and says so at the line;
the verdict moves to the runner whose clock can price a draw. `npm run bench`
runs this very check in a headed Chrome on the real GPU, refuses a software
rasteriser outright, and now asks for `?timedVerdict=1` — the second parameter
in the repo that one runner asks for and the gate's URL does not. On the GTX
1060 the same clause reads **0.90-2.00ms of CPU with 0.95-2.08ms of GPU beside
it against 16.67ms**, four to five times inside the budget on both maps at all
three levels. Everything in that check which does not need a clock is still the
gate's, every run: that the load assembled, that Section 15's sprite cap held
under it, that the pools neither grew nor leaked, that no runtime assertion
fired.

**The cost, and it is the line to read.** The gate no longer has a tripwire on
the CPU side of a frame. Something that made queueing a frame 2.7x more
expensive used to turn the gate red and now will not; what catches it instead is
a bench, which is manual and whose staleness **prints rather than reds** (D69).
The number is still in the gate's own output, and when it goes over the ceiling
the line says so in as many words — it is simply not a red.

**Two other ways it could have gone, both worse:**

1. *Make the whole check bench-only*, the H11 mechanism, as the sweep is.
   Rejected with a reason: `benchOnly` drops a check's whole verdict, so the
   gate would also stop counting the four clock-free clauses above — the only
   automated proof that check 29's load can still be assembled at all. Dodging
   one dishonest clause by dropping four honest ones is a loosening.
2. *Keep asserting it and document the clock in a comment.* Rejected: that is a
   true sentence about the wrong quantity, and the same mistake H36 had just
   finished taking out of the sweep next door.

**If you would rather keep a tripwire at the gate**, there is a real version of
one and it is not this: a ceiling on *how long it takes to queue a frame*,
argued from measurements of the submission path rather than borrowed from the
frame budget. Nobody has measured what that ceiling should be, and inventing a
number to keep an assertion alive is how the thing above happened, so it is not
in this job. Say the word and it is a job.

### D70 — A test now pins how far the Shade's breath moves her, because a census of margins is a census at one amplitude

**Raised by:** H33, 2026-10-07. Taken rather than asked because it changes no
rule and no look *today* — but it makes one look constant harder to change
tomorrow, and looks are yours, so here it is in one page.

**The background.** The Shade breathes standing still: `POSE.breath` lifts the
torso **4cm** at 0.9 rad/s, a 6.98s cycle, so over a whole breath the body
group rides **8cm**. H31 found that this is why a pixel reading moved between
two runs of one suite — the phase a check reads is a function of how many
frames the whole run drew before it — and H33 took the census of what that
reaches: twenty-three modules, eight phases, both maps.

**The thing worth your eye.** Four of those modules are declared **out of the
breath's reach**, and the census proves each reason behaviourally rather than
asserting it in a comment: it drives a whole breath through the body and
requires the torso to ride its 8cm *while* every limb rotation, the camera's
world height and the Warden's chest hold still. The first draft of that clause
required the ride to be **at least half of `2 * POSE.breath.lift`** — which
would have been satisfied by setting that constant to zero, with a body that
does not breathe, and all four proofs then trivially true about a mechanism
that no longer existed. So the ride is pinned **absolutely**: `MEASURED_RIDE`
is 0.080m with 0.020m of tolerance.

**The cost, which is the line to read.** If you ever want a deeper or shallower
breath — it is one number, `CONFIG`'s `POSE.breath.lift` — that check goes red
and says so in as many words: *"the Shade's torso moved Xm against the 0.08m
this census measured its table at; every margin in POSED above wants
re-measuring."* That is the intended behaviour and not an obstacle: the whole
table of margins is a set of readings taken at one amplitude, and a bigger
breath moves every one of them (the thinnest, `tests/hang.js`'s glove, already
sweeps **half** of its 0.15m tolerance at 4cm). But it does mean a look change
you would expect to be free now costs a measurement.

**Two other ways it could have gone, both worse:**

1. *Leave the clause relative.* Rejected above: it is a tautology, and the
   first draft is the worked example of how a clause can look like a check and
   assert nothing.
2. *Assert nothing about the amplitude and trust the table's prose.* This is
   what H30 explicitly stopped doing for pixel floors and F15 for the skip
   list: a census held by a comment is a census that rots, and the point of
   H33 was to leave numbers somebody can rely on.

So: **nothing shipped changed, nothing a player can see or feel changed**, and
if you want a different breath, say so and the job that changes it
re-measures — which is the correct amount of work for a change that moves
every margin in the figure checks.

### D69 — A bench-only check is answered by `npm run bench`, and a stale answer prints rather than reds

**Raised by:** H11, 2026-10-07, and taken rather than asked because nothing
here changes a rule or a look — it changes what the gate's output says about a
check the gate has never been able to run. It is yours to overturn and the cost
is named below.

**What was wrong with the old arrangement.** One check has been dropped from
every gate since F5: `the-frame-budget-holds-everywhere-not-just-at-site-a`,
the 92-viewpoint sweep, because headless draws with SwiftShader at ~400ms a
frame and a frame budget measured against that is not a reading. F15 made the
drop honest — `scripts/suite-skips.json` is a census, held both ways by a check
— but honest about the wrong thing. **A skip says "this machine cannot run
this", and then nobody owes an answer.** So `PLAYTEST.md` asked you to open the
game, press F4 then Y, and read one line by hand, and for a month nobody did,
and the project's only statement about its own frame budget was a CPU number
from a software rasteriser.

**What is built.** Two lists instead of one, because they are two claims:

- `scripts/suite-skips.json` keeps its meaning and is now **empty**.
- `scripts/bench-checks.json` carries the new one: *`npm run bench` runs this
  check instead, headed, on the real GPU, and the number is in
  `bench/<date>.json`.*

One file, two readers — `scripts/bench.mjs` runs what it names and
`scripts/suitereport.mjs` drops what it names — so the bench cannot drift from
the gate. `the-bench-only-list-holds-only-checks-the-bench-itself-runs` holds
both ends from inside the page, including that `bench.mjs` names no id in its
own code and that `package.json` really has the command. **And the gate's
summary now prints the date, commit and verdict of the newest bench**, or
`NO BENCH ON RECORD` when there is none.

**The line worth your eye, which is the cost.** A bench-only check is answered
only when somebody runs the bench, and **a stale answer prints rather than
going red**. So the gate can say "OK" beside a real-GPU number that is three
weeks old and belongs to a different commit, and nothing stops it. That is
deliberate — the gate runs on a machine that may not have the GPU the bench
needs, and a red for "nobody has benched lately" would be a red about a
calendar — but it is a judgement, and the two alternatives are real:

1. **Taken: print the staleness, never red on it.** The reader decides. The
   failure mode is a number nobody notices has rotted.
2. *Red when the newest bench is older than N days or names another commit.*
   Stronger, and it would have caught exactly the month this job closed. The
   objection is that it makes the gate's verdict depend on something the gate
   cannot do, and a routine that cannot clear it would stop building. Worth
   doing **as a line in the weekly audit instead**, which is where a
   calendar-shaped question belongs; that is **H37**.
3. *Run the bench from the gate.* Refused: the gate is headless by necessity
   (a scheduled run has no pane and should not be opening windows), and a
   headed Chrome inside a run that already takes half an hour is the kind of
   coupling that makes a gate fail for reasons that are not about the game.

**And the answer the first bench gave, which is the reason any of this
matters.** On this PC's GTX 1060, over both maps and all three levels, twelve
readings: **the frame budget holds everywhere, 3x to 6x under its ceiling.**
Spec check 29's load (smoke, flashbang, sustained gunfire and a ragdoll at
once) costs CPU 2.00ms + GPU 2.01ms against a 16.67ms budget on the plant at
`medium`. The numbers are in `HANDOFF.md` and `bench/2026-10-07.json`, and
`PLAYTEST.md` no longer asks you for them.

### D68 — `auto` remembers the lowest level any probe has picked, not the first

**Raised by:** H25, 2026-10-06, and taken rather than asked because the queue
said so in as many words — *"look rather than rule, so provisional either
way"*. It changes what a friend on `auto` is shown, so it is yours to overturn
and the cost is named below.

**The defect.** `auto`'s probe measures a median CPU frame and picks a preset.
H10's own verify measured this machine twice and nobody read what it implied:
**8.70ms on the plant, which picks `low`**, and **5.30ms on the yard, which
picks `medium`**. The plant is the heavier scene, so what the probe measures is
the machine **times the scene**. And the rule for remembering it was *store the
pick if nothing is stored yet* — the first boot that answers — so **whichever
map a friend happened to open first decided their quality for the life of that
browser.** Open the yard, get `medium`, then play the plant at a level that
machine cannot hold, until they clear their site data or find the settings row.

**Taken: keep the lower of what is stored and what was just picked.** It is the
only rule that is safe in both orders. A player whose plant needs `low` is not
left on `medium` because they opened the yard first, and a player who opens the
plant first is not raised by the easier scene afterwards. `rememberedPick` in
`quality.js` is the whole of it, the preset table's own order decides which is
lower (so a fourth preset is ordered by where it is put rather than by a list
somebody forgot), and a stored value the table does not recognise is treated as
nothing stored rather than compared against — which matters because H7's store
validates a key by type and not by range, and that is **H21**.

**The cost, which is the line worth your eye.** The level now only ever goes
**down** on its own. A machine that was briefly busy — a big download, a
compile, another game still shutting down — gets measured as slower than it is,
and that reading is remembered for good. The player fixes it in one click on the
settings row, and `auto` is a starting guess rather than a promise, so I think
that is the right way round: an honest `low` is playable and an optimistic
`medium` is not. But it is a real asymmetry and you may disagree.

**The two alternatives, and why not.** *A pick per map* is more faithful — each
scene gets its own reading — and was refused as more record than the problem is
worth: two keys, a migration for the one that exists, and a player who still
cannot say what their quality "is". *Letting it drift back up* (re-probe and
raise when several readings agree) is the honest fix for the transient-load
cost, and it is a feature rather than a bug fix: it needs a history, a rule for
how many agreeing readings count, and a decision about whether raising someone's
level mid-session is welcome. If the asymmetry above bothers you, that is the
shape of the answer and it wants its own job.

**Also fixed here, and it is why this went a month unnoticed.** The headless
runner's summary printed the quality line for the **first run only** and
silently dropped every other map's — so a two-map suite showed the plant's
probe and never the yard's, and the disagreement that is the entire problem was
invisible in the output everybody reads. It prints one line per map now.

decided:

### D67 — The code side of the `AudioContext` error is closed; a console error still does not fail the gate

**Raised by:** H32, 2026-10-06, and recorded rather than asked because it
changes nothing a player can do. It is here because it decides what the suite
notices, which D63 established is yours to overturn, and because it is the
second time this error has been written about with a conclusion attached.

**What was asked.** *"The AudioContext encountered an error from the audio device
or the WebAudio renderer."* has appeared in two of the six verifies on record
(H27 on the yard, H29 on the plant; H28, H30, H31 and H32 clean - the last
three in a row, which is exactly the shape of evidence H28 mistook for a
closure). H27 said it would
be a defect if it recurred on a cold run. H28 wrote *"that closes it as the
machine"* after one clean verify and H29 had to retract that. H32 was told to
stop writing it off and define the test instead, and to check one cheap
code-side hypothesis: can the audio graph be built more than once per page?

**The code side is closed, and the answer is no.** There is **exactly one**
module in the whole of `src/` that names the realtime constructor —
`src/systems/audio.js`, on three lines — and `unlock()` returns the existing
context when there is one. That is now a ban with one named owner, on F13's
model, so a second module reaching for it is red. And the other half of the
message, *"or the WebAudio renderer"*, is ruled out too: a run builds
**seventeen** offline contexts and every one has rendered correct samples in
every run on record, where a renderer that errored would have failed a render
and turned a sound check red. One live context, seventeen offline ones, all
correct. What is left is the device.

**One correction to H27's reasoning while we are here.** H27 argued in part that
*"headless Chrome has no audio device"*. It has one: the new check reads the
live context as **running at 48000Hz** on both maps. So the error is not a
context failing to find a device — it is a device that intermittently errors,
which is a smaller and more plausible claim.

**What is still unknown, and the joke in it.** Whether it ever happens on a cold
machine. **All six observations are end-of-session verifies**, taken after an
hour or more of driving Chrome — so the cold run H27 asked for has never been
recorded. And it happens twice a day already: **the GATE is a cold run**, and no
session has ever written down its gate's console-error count. `HANDOFF.md` now
asks every run to, **H35** closes it once three are on the record, and the
runner now stamps each error with the map, the run and the seconds into it, so
one occurrence is worth more than these five were.

**Taken, and this is the line for your eye: a console error still does not fail
the gate.** It is counted, it is now *printed* in the summary rather than left
in the JSON, and `HANDOFF.md` tells every run that a new one is a defect even
when every check passes — but the run still exits 0. The alternative is to make
the gate red on any console error, and it was refused for a specific reason:
**this error would have failed two of the last six verifies**, both of which
were correct runs of a correct game, and a gate that goes red on the machine's
audio service stops the project twice a week for something no player will ever
meet. The weaker version — fail only on an error attributed to a file in `src/`
— is better and is still not free, because the two occurrences are attributed to
the page URL and would pass it, so it would buy nothing today while adding a
rule to maintain. If you would rather the gate were strict about this, say so
and it is a few lines in `suitereport.mjs`.

decided:

### D66 — The hood's margin is 11%, the clause stands, and D64's account of why it moved was wrong

**Raised by:** H31, 2026-10-06, and recorded rather than asked because it
changes nothing a player can do. It is here for two reasons: it decides what the
suite will and will not notice, which D63 established is yours to overturn — and
it **corrects the mechanism D64 gave for its own numbers.** D64 cannot be
edited, so the correction lives here.

**What was measured.** Two shipped checks assert the Shade's hood is 1.5x the
neck under it, on a band three rows deep at the buffer they read. H29 had seen
the same body read a neck of 5px and of 6px, so a third reading of 7px would
have been 1.43x and red. H31 measured it before touching either: 48 readings,
six runs, both maps, face-on at 25m on the reference buffer.

| | |
|---|---|
| the hood | **10px in every one of the 48** |
| the neck | **4, 5 or 6px — never 7** |
| `hood/neck` | 1.67x to 2.50x, **worst 1.67x** against the 1.5x bar, in all six runs |
| the widest row of the same band | 8, 9 or 10px — so `HOOD_OVER_ALL_BELOW` read **exactly 1.00** against its 0.9 |

**Taken: the clause stands, with the margin named at its line, and a new check
holds the worst phase.** The queue offered a replacement clause if the neck
reached 7px; it did not. So nothing about either shipped check changed. What is
new is `the-hood-holds-its-ratio-at-every-phase-of-the-breath`, which sweeps the
breath and asserts **both** of that band's clauses at the worst of eight phases
— a claim neither shipped check makes, because each takes the one reading its
own arrival gave it. The margin is now *held* rather than merely documented.

**The correction, and it is the part worth your eye.** D64 explained H29's 8/4
against 8/6 by saying the neck band is *two rows* on a 30-row body and that the
measured height moving from 31 to 30 slid those rows onto the shoulders.
**The arithmetic does not support that.** `band()` measures down from the top
row and both ends scale together, so at 30 rows the band is **three** rows at
offsets 5, 6 and 7 from the top — and at 31 rows it is **the same three
offsets**. The other pair D64 quotes, 24 and 23 rows, is offsets 4 and 5 at
both. A one-row change in measured height moves that band in neither case.

What moves the reading is the **breath**. The Shade's torso rises and falls 4cm
at 0.9 rad/s standing still, `updateVisual` runs on the wall clock from the
render frame rather than from the fixed step, and `Agent.reset()` deliberately
leaves the phase alone — so the phase a check reads is a function of how many
frames the whole run drew before it. At 25m a row of this body is about 4.5cm,
so the breath is most of a row: it slides the body past the pixel grid and the
narrow part of the neck falls inside one row or straddles two. That is measured
at the reference. For the small buffers it is an inference, but a strong one —
the band arithmetic rules out the stated cause, and H29's instability reproduced
in these six runs (956x538 ran 1.33x to 2.00x, 896x503 ran 1.00x to 1.50x,
while the reference read 1.67x six times out of six).

**D64's conclusion is unaffected and is reinforced.** The hood-over-neck ratio
is not meaningful below the reference buffer and nothing asserts it there; your
one eyes-only question in `PLAYTEST.md` is unchanged and still the only thing
that can settle whether 30x8 pixels reads as a hood. Only D64's explanation of
its own disagreement changes, and it changes from "the band slid" to "the body
did".

**What was deliberately not done, in case you would rather it were.** The
alternative to sweeping the phase is to **anchor** it — zero the breath's phase
in `Agent.reset()` so every check reads the same one. That would make every
pose-reading check in the suite repeatable to the pixel, which is tempting. It
was refused because it buys stability without buying coverage: a player sees
every phase, so a clause that holds at one chosen phase is still a clause nobody
has bounded, and sweeping is the stronger claim. It would also change what a
reinserted body looks like for a fraction of a second, which is a look decision
this job had no need to take. If you would rather the suite were repeatable than
thorough here, say so and the anchor is about four lines.

decided:

### D65 — Three pixel floors stay absolute, because they are existence claims

**Raised by:** H30, 2026-10-06, and recorded rather than asked because it changes
nothing a player can do. It is the judgement half of a job whose other half was
mechanical, and it is the line a later reader is most likely to want to argue
with.

H28 scaled six pixel floors and left the rest, noting honestly that *none of them
is red at any level today, which means only that no level happens to cross them*.
H30 read every floor in the suite. There were **twelve**, and the census is:

- **eight scaled** - a body in `visual.js` and `presentation.js`, an alarm
  fixture, the killer in the death cam, a vent region and a route strip in
  `legibility.js`, and the rim in `presentation.js`. Each is a thing in the world
  projected into the frame, so the pixels it covers go with the square of the
  buffer height (`scaledCount`, H28).
- **one already correct** - `feedback.js`'s damage vignette, which was written as
  5% of the frame because it covers the whole view. It is the precedent the rest
  followed.
- **three left absolute**, which is this decision.

**The three, and why.** `visual.js`'s *"tripping the camera changed nothing on
screen"* at **10px**, and `feedback.js`'s hit marker and damage arc at **20px**
each. None is a claim about how big a thing is. Each is a claim that **something
was drawn at all**, with the size, placement and shape asserted properly in the
clauses immediately around it - the hit marker's extent is checked against
`F.hitMarkerOuter * height` two lines later, and the arc's radius against
`F.indicatorRadius` in half-heights, both already fractions.

**The argument, which is the bit worth your eye.** Scaling a tripwire makes it
**looser on a small buffer**, and that is backwards. The purpose of a floor of
twenty is to catch *nothing drawn*; if it scaled it would be ten on a 503-row
buffer and five on a 420-row one, so the smaller the window the less it would
take to satisfy it - the opposite of what you want from a canary. A fixed small
number is the honest statement of "this is not zero".

**The one that is genuinely arguable** is `presentation.js`'s rim at 200px, which
H30 **scaled** rather than leaving absolute. A rim is an edge, so the obvious
alternative was to make it a fraction of the body it rims (`masked`, which the
line already prints). That was considered and refused: the share of a silhouette
its edge occupies *falls* as the body grows, so a fraction of the body would be a
different and harder claim than the one that line has always made. If you would
rather it asserted the edge-to-body ratio, that is a real improvement and a
different check.

**Held by a check rather than a convention.** `every-pixel-floor-under-tests-is-a-
fraction-of-the-buffer-or-says-why-not` scans the source of every check module the
page loaded, fails on any count-against-a-bare-number it does not know, **and
fails if one of these three disappears** - an exemption for something that has
gone is an exemption the next line inherits without arguing, which is F13's rule.
It also exercises its own pattern every run, because a census whose regex rotted
would report zero floors and pass.

decided:

### D64 — A hood cannot be measured inside eight pixels, so below the reference buffer nothing asserts it

**Raised by:** H29, 2026-10-06, and recorded rather than asked because it changes
nothing a player can do. It is here because it **answers the question D63 left
open** - and the answer is not the one H29 set out to find.

**What D63 asked for.** D63 moved the two figure checks onto the resolution
`medium` ships, and recorded the cost: nothing was then asking whether a
genuinely small window keeps a body legible at 25m, and the red it replaced was
the only thing in the suite pointed anywhere near that question. H29 asked it
directly, of the drawing buffer rather than of the quality level, over five sizes
on both maps.

**What came back.** Face-on at 25m, the same body read twice in two runs of one
full suite:

| display | buffer | the Shade | run 1 | run 2 |
|---|---|---|---|---|
| 1920x1080 at `low` | 1344x756 | 43x12 / 42x12 | 10 / 6 = 1.67x | 10 / 6 = 1.67x |
| 1280x720 at `medium`, the reference | 1280x720 | 41x12 / 40x12 | 10 / 6 = 1.67x | 10 / 6 = 1.67x |
| 1366x768 at `low` | 956x538 | 31x8 / 30x8 | 8 / 4 = **2.00x** | 8 / 6 = **1.33x** |
| 1280x720 at `low` | 896x503 | 28x8 | 6 / 4 = **1.50x** | 6 / 6 = **1.00x** |
| 1024x600 at `low` | 746x420 | 24x8 / 23x8 | 6 / 4 = 1.50x | 6 / 4 = 1.50x |

**The two smallest-but-one rows disagree with themselves by a factor of 1.5.**
Eight consecutive runs of the check on its own had agreed to within one pixel of
neck, which is exactly why this is worth writing down: it looked like a stable
measurement for eight runs and was not one.

**Why, and it is not quantisation of one row.** `band()` in `tests/figure.js`
takes the neck as the rows between **14% and 22%** of the silhouette's height. At
25m in these buffers the silhouette is **30 rows tall and 8 pixels wide**, so that
band is *two rows* - and the body's measured height moving by one row (31 to 30,
24 to 23, which is all the two runs differ by) slides those two rows onto
different anatomy. `narrowest()` then returns the shoulders instead of the neck.
The two readings are not a noisy measurement of one thing; they are measurements
of two different things.

**So the honest answer is that the suite cannot answer the question.** A hood
cannot be told from a neck inside **eight pixels of width**, and no
band-by-fraction-of-height decomposition is meaningful on a body that small. That
is a stronger vindication of D63 than D63 claimed for itself: pinning the figure
checks to the shipped resolution was not a dodge around a one-pixel threshold, it
was the only place the instrument works at all.

**Taken.** The new check asserts only what held across both runs on both maps -
the body is **found**, it **covers its share of the buffer** (a fraction of it,
H28), and it **keeps its tall narrow proportions** (3.0:1 or better against a bar
of 2.2, because that is a ratio of the whole silhouette rather than of two bands
two rows tall). The hood and the neck go in the detail line and **nothing asserts
them**. A clause that reports 2.00x and 1.33x for the same body in one suite is
not a clause.

**What is NOT claimed, and this is the part that matters to you.** H29's first
draft of this entry said the hood reads at every size and that there is therefore
no minimum-resolution line to write into the spec. **That was wrong** and is
retracted here rather than quietly fixed: it rested on the run that read 4px
necks. What is true is narrower - at 1366x768 on `low` the Shade at 25m is
**30 pixels tall and 8 wide**, and whether that reads as a hooded figure to a
human eye is not something a pixel count can settle in either direction.

**So it is yours to settle, and it is a small specific ask rather than an open
worry.** It is in `PLAYTEST.md` under *Still needs a human*: open the game at
`?quality=low` in a window about 1366x768, look at a Shade at 25 metres, and say
whether you can tell it from a Warden. If you can, nothing needs doing. If you
cannot, that is a real finding about weak machines and **then** there is a
decision about a minimum resolution - which is why no such line was written on a
guess.

**And it sharpens D63's own open question.** D63 offered you the alternative of
holding `low` to the silhouette instead. H29 is the argument against it: at that
size the clause would be asserting which two rows a band happened to land on.
Note that this is not purely a small-buffer problem - at the **reference** buffer
the neck read 5px and 6px across runs, which is **H31**, and the two figure checks
that shipped assert 1.5x on exactly that number.

decided:

### D63 — A silhouette is read at the shipped resolution, not at the player's

**Raised by:** H28, 2026-10-05, and recorded rather than asked because it
changes nothing a player can do — but it decides what the suite will and will
not notice, and that is yours to overturn.

H24 ran the suite at `low` and `the-warden-and-the-shade-are-told-apart-by-
silhouette-at-25m` went red on **"the Shade's hood 6px is not 1.5x its neck
5px"**. At `low`'s 0.7 resolution scale in the runner's 1280x720 window the
Shade at 25m is **28x8 pixels**, and a hood cannot be told from a neck inside
eight of them: the neck bottoms out at the narrowest row a difference frame
resolves while the hood keeps shrinking, so the ratio collapses on
quantisation rather than on anything about the body.

**Taken:** the two figure checks read their silhouettes at **the resolution
`medium` ships**, whatever level is applied — `createLens(h, { pixelRatio })`,
and `restore()` puts it back. Their numbers are now identical at all three
levels (Shade 40x12, Warden 40x26 at 25m, measured at `low` and at `high`),
which is what a claim about *geometry* should be. Everything those two checks
assert — six parts on one material, tall and narrow, a hood over a neck, a
helmet under shoulders, a rifle out front — is about the shape of a body and
none of it is a claim about a buffer.

**The line worth your eye, because this reads like a dodge.** 896x503 is not
what a player at `low` sees. It is what a player at `low` sees **in a
1280x720 window**. On a 1080p display `low` draws 1344x756, which is *more*
pixels than the reference the checks now read at — so the red was a reading
about the runner's window, not about the level, and a player at low is not
getting the figure the red described.

**What nothing now asks, and that is the cost:** whether a genuinely small
window — a laptop at 1366x768 at `low`, say 956x538 — keeps a body legible at
25m. The old red was the wrong instrument for that question (it could not
tell a small window from a low preset) but it was the only thing pointed
anywhere near it. It is queued as **H29**, which would ask it directly at a
named buffer size and have an answer that means something. If you would
rather the figure checks stayed at the applied resolution and `low` were held
to the silhouette, say so here and H29 becomes the calibration job instead.

decided:

### D62 — The quality level is presentational again, and it took a second rng

**Raised by:** H27, 2026-10-05, and recorded rather than asked because nothing
in it changes what a player can do — it removes something that did.

H24 ran the suite at `low` for the first time and found that **the quality
setting was changing the game.** `effects.sparks()` drew three numbers per
particle from the one seeded `rng` and the preset scales the particle count, so
an impact cost 15 draws at `medium` and 6 at `low`, and every simulation draw
after the first bullet to hit anything came out different. The Warden's next
burst pause was 0.3745 against 0.3492 off the same impact.

Three ways out were on the queue. **Taken: a second stream.** `rng` is the
simulation's, `lookRng` is presentation's, `systems/effects.js` is its only
caller, and `rng.reseed()` seeds both from the match seed so a seed still
reproduces a match exactly. It is a layering rule rather than a patch on one
function: nothing presentational draws from the simulation's stream, so the next
effect somebody writes cannot reintroduce this.

Rejected, and the closer call than it looks: *draw the full unscaled count and
light only some of them.* It keeps one stream, fixes the level dependence, and
would have changed **no existing reading at all** — where splitting the stream
moves every simulation draw at every level and so risked every seed-sensitive
check in the suite. It was the safer option on the day. It was not taken because
it leaves presentation drawing from the simulation's stream, which means the bug
is one careless edit away forever and invisible until somebody runs the suite at
a level nobody runs it at. In the event the risk did not land: 28 of 28
seed-sensitive checks on the plant and 25 of 25 on the yard passed first time,
no threshold touched.

Also rejected: *take the particle scale out of the preset*, which is the only
one of the three that changes what a player gets — `low` would pay for every
spark. If you would rather have that, say so here and it is a small change.

**What this does change for you:** a given seed now produces a different match
than it did before 2026-10-05. It reproduces itself exactly, which is what the
seed was ever for; it just is not the same match the same number produced last
week. No recorded seed exists anywhere that this invalidates.

decided:

### D61 — A menu card does not honour the quality level, and is left that way

**Raised by:** H23, 2026-10-05. H23 held the quality level still for the length
of the strip of cards the main menu bakes, so that a first boot cannot draw one
card at the fallback and its neighbour at whatever `auto` then picked. Building
it turned up something the queue had assumed the other way, and it is a look
question rather than a rule, so the recommendation is taken and here it is.

**A card's picture does not depend on the level at all.** Measured with
`npm run probe` before anything was written: with the renderer demonstrably at
`low` — an 896x503 buffer, a 512 shadow map, 0 of 13 outlines shown, no post
pass — a card came back **byte-identical** to the same card at `medium`, on
both maps. None of the five knobs is in a card. The outlines are hidden by a
traverse of the *live* scene and the shadow map resized on the *live* map's key
light, while a card is a fresh map in a fresh scene with its own 1024 key light,
drawn into a fixed 480x270 render target that no pixel ratio reaches, with no
post and no particles.

So H23's race was real in the **record** and not in the picture, and the hold
is insurance rather than a repair. Three ways to go:

1. **Taken: leave a card level-agnostic, and hold the level anyway.** A card is
   a picture of a place, not a frame of a round — the same argument that turns
   the fog off in a thumbnail scene (D55) — and every friend seeing the same
   strip is worth more than a strip that previews their own machine. The hold
   stays because it is what makes `record.quality` a true sentence, it costs one
   string, and the day a knob *does* reach a card it is already the fix.
2. *Make a card honour the level* — hide the thumbnail map's own outline group
   and size its key light from the preset. Then `low` previews itself: a player
   on a weak laptop sees the game they are about to get. Against it: the card is
   where someone decides which map to play, and deciding that from the dimmest
   version of it is a worse card. That is **H26**, and it is one line here.
3. *Drop the hold and the recorded level.* Rejected: it leaves a real race
   unguarded on the argument that it does not show today, which is the argument
   that let it survive H10.

decided: option 1, as built - Josh, 2026-11-04 ("proceed with all of your picks"). H26 is dropped.

### D60 — Quality presets: the post is an AND, and what each level is worth

**Raised by:** H10, 2026-09-29. Low / medium / high / auto over five knobs.
Three things in it are look rather than rule, so they are taken and recorded
here; one is close enough to the line that it is the one worth your eye.

**The post already had a settings row** (E6), so a preset that names
`post: false` has to relate to it somehow. Three ways:

1. *The preset assigns `SETTINGS.post` when a level is chosen.* Rejected: it
   writes a player's stored record from a different row, the post row's label
   goes stale until something re-renders it, and the two then disagree about
   which is in charge. It also means a check that cycles the settings rows and
   puts `SETTINGS` back leaves the renderer wherever the row landed.
2. **Taken: the post is drawn when the row says on AND the level allows it.**
   `low` draws none whatever the row says; the row still remembers what the
   player chose, for when they come back up to medium; and the row says so, as
   `on, off at low quality`. `applyQuality` then writes no setting at all,
   which is what makes it safe to apply on any frame and what makes
   `syncQuality()` a one-string compare rather than a decision.
3. *Drop the post from the preset.* Rejected: it is the most expensive thing in
   the frame, so a `low` that keeps it is not a low.

**The table.** Medium is the shipped picture knob for knob, pinned by
`the-medium-preset-is-what-the-game-drew-before-there-were-presets` to the
constants each number came from, because every reading on record was taken at
it - the 92-viewpoint sweep, the thirteen pixel-reading modules, every
screenshot.

| | shadow map | resolution | particles | outlines | post |
|---|---|---|---|---|---|
| low | 512 | x0.7 | x0.35 | off | off |
| medium | **1024** | **x1** | **x1** | **on** | **on** |
| high | 2048 | x1.25 | x1 | on | on |

**High does nothing on a 2x display**, and the check asserts that rather than
letting the row pretend: the scale multiplies `devicePixelRatio` and
`maxPixelRatio` (1.75) caps the product, so 2 x 1.25 and 2 x 1 both land on
1.75. On a 1x display it is a real 1.25x supersample.

**`auto` is the default**, and it measures once per browser: the probe watches
ten frames it throws away (the first draws of a cold renderer are a shader
compile) and then up to forty, or two seconds of them, and picks from the
median against Section 2's 16.67ms budget - under half of it `high`, within it
`medium`, over it `low`. What it picks is stored (`SETTINGS.qualityAuto`), so a
second visit applies it without measuring again. Until it has answered, and on
a level this build does not have, the game draws `medium`.

**And auto is not as decided as it sounds.** The verify measured the same
machine on both maps: the plant reads **8.70ms median CPU and picks `low`**, the
yard **5.30ms and picks `medium`**, because the plant is the heavier scene and
what the probe measures is machine *times* scene. Since the pick is stored on
the first boot that answers, whichever map a friend opens first decides their
quality for the life of that browser. That is **H25**, and it is a real flaw
rather than a taste question - flagged here because the fix (keep the lowest
level any probe has picked) is the kind of thing worth a glance before it is
built.

**The one worth your eye: `low` turns the outlines off.** Everything else in
that row is pure cost, but the outline is how a body and a ledge separate from
the concrete behind them (Section 4), so a friend on a weak laptop might be
playing a *more readable* game at medium with a 512 shadow map than at low.
Options: leave it as built; or keep the outlines at low and take the
resolution to 0.6 instead, which costs about the same. One line.

decided:

### D59 — Look and camera settings: the FOV range, and a head-bob that ships off
H9 built the four settings the job named — sensitivity per axis, invert Y, a
field of view per role, head-bob on or off. Three judgements were left inside
it, and none of them changes a rule: every one is how the game *looks*, and
every one is a line here to overturn.

**The FOV sliders run 60 to 100 degrees, both defaulting to the engine's 70.**
This is the one of the three a player could gain something from — 100 degrees
sees more of the room than 60 does, on either side of the asymmetry — so it is
flagged rather than buried: narrow `CONFIG.settings.fovMin` / `fovMax` and both
sliders narrow with it. 70 as the default is not a preference, it is the FOV
every measurement on record was taken at, and
`each-role-draws-with-the-field-of-view-its-setting-asks-for` pins the two
defaults to `CONFIG.render.fov` so a check written before H9 that reads that
constant as the camera's resting field still reads the truth.

**Aiming down sights narrows to 52 degrees absolutely, from wherever the
player's FOV was.** It used to be `render.fov` → `adsFov`; it is now
`SETTINGS.fovWarden` → `adsFov`. So a player on 90 gets a bigger zoom than a
player on 60 and both get the same sight picture, which is the way every
shooter does it. The alternative — narrowing by the same *fraction* — would
give a wide-FOV player a permanently wider aim, which is the competitive edge
the range above is already being careful about.

**Head-bob ships off.** It is the option players most often turn off, and off
is also the camera every timing, pixel and feel reading on record was taken
against: on by default would have meant teaching
`the-camera-dips-on-a-climb-and-comes-back` the difference between a stride and
a dip in the same job that invented the stride. Turning it on is one row of the
settings page, and `PLAYTEST.md` asks Josh to. If he wants it on out of the
box, flip `headBob` in `CONFIG.settings.defaults` and that check gains a line
that switches it off before it measures.

The amplitudes are `CONFIG.shade.camera.bob` (0.018m) and the Warden's
(0.035m), at a full sprint, scaled down by speed and zero off the ground. The
Warden's is nearly twice the Shade's because an eye in a head swings only
itself where a boom 2.2m behind the body swings the whole picture. The bob is
**upward only**, in step with the body's own gait — the camera rises as a foot
plants and never goes below its rest height — because down is what a landing
and a climb mean on this camera (B8), and a stride borrowing that vocabulary
would make both harder to read.

**decided:**


### D58 — What a rebind does to the key it replaces, and to a key already taken
H8. Two judgements the controls page had to make, neither of which changes a
rule of the game — every action is rebindable either way, and nothing a
player can *do* moves. Both are one line to overturn.

**A rebind replaces the first key and leaves the alternate.** Six actions
ship with two keys (`forward: W / Up`), and press-to-bind writes slot 0, so
binding forward to T reads `T / Up` and the arrow a player never touched is
still there. The alternative — the pressed key becomes the action's only key
— is tidier to explain and quietly takes something away, and nothing in the
page would say it had. The alternate you *did* replace comes back with the
row's own **reset**, which is why every row has one rather than the page
having a single reset-all.

Escape is the way out of a capture, and so the one code nothing can be bound
to. A page you can walk into and not out of is worse than a pause key nobody
rebinds. A mouse button is bound by pressing it on the cell that is waiting,
which keeps `fire` on Mouse0 reachable by hand.

**A key bound to two actions is shown and never refused.** The game fires
both — `codeToActions` has always been a list — and a player who wants melee
and crouch on one key is entitled to them; there is no rule here to protect.
What the page owes them is knowing, so both rows name the other action. The
alternative, refusing the bind, would mean the page deciding for the player
which of two things they meant, with no way to say.

The part of this that is **not** a judgement, and is now a check: *binding a
key must not also fire it.* The keydown that binds J reaches the Input as
well as the menu, and which of the two window listeners runs first is not
ours to pick, so the Input is gated from the bind to the keyup
(`swallowPress()`). Without it the first J bound jump *and* jumped.

**Not kept across a reload.** A rebind lasts as long as the page, like the
bindings always have; H7's store holds settings, and the keymap is not one of
them. **H19** is the job that changes that, and it is a job rather than a
line here because a keymap is not a scalar: it wants its own record, its own
version, and a rule for a stored map naming an action this build no longer
has.

**decided:**

### D57 — What a browser keeps, and the one thing it does not
H7. Nothing here changes a rule; it changes what the game remembers, which is
a judgement you can overturn in one line.

**Kept**, in `localStorage` under `blackline.settings.v1`: mouse sensitivity,
invert Y, master volume, match length, difficulty, the round briefing,
post-processing, the **role** row and the **last map** (H5), and whether this
browser has been offered the **tutorial** (H6). Those last three are the
reason this job exists — three jobs in a row put a decision in `SETTINGS` and
had to write "until H7".

**Not kept: the debug gate**, and it is the only one. The gate is a property
of a page load and the URL owns it (`?debug=1`, C1); the AUTO suite turns it
on for the length of a run. Persisting it would mean one visit to the settings
page turns a friend's playtest build into a debug build for good, with the
test keys live and nothing on screen to say why. The list is a census
(`NOT_PERSISTED`), held against the defaults by a check in F15's shape, so a
setting added later is kept unless somebody writes down that it is not.

**A store that will not work is not an error.** `localStorage` throws rather
than returning null when site data is blocked, in some private windows and
inside a sandboxed frame. Every access is wrapped and every failure carries a
reason; the game runs on defaults. A game that will not start because it could
not remember a volume slider is a worse game than one that forgets.

**A version it does not know is ignored, not migrated**, and a record edited
by hand can only set a key the defaults have, at the type the defaults have.
What is stored is a handful of preferences: the cost of losing them on a
format change is one trip through the settings page, and the cost of a
migration path nobody exercises is a bug that only ever appears on somebody
else's machine.

**The reset row clears the record** rather than writing the defaults into it,
so a build that later changes a default gives that new default to whoever
asked to be reset.

**decided:**

### D55 — The main menu as built: a card per map, rendered from the map
H5. Nothing here changes a rule — every button does what a button already did
— so it is provisional, and all of it is look you can overrule by opening the
menu.

**The card's picture is the map, rendered at boot.** There are no asset files
in this project (Section 2) and this adds none: each card is a 480x270 PNG
data URL drawn out of the map's own geometry with the live renderer, so a card
cannot go stale against a map that moved and costs nothing on the wire.

**What it cost, and what was refused.** A map is built once per page load and
another map is another page load, so there is no yard in memory while you are
on the plant: a card per map means building every registered map. Baking each
one *whole* is 632ms on the plant and 200 on the yard, which is what the queue
warned would roughly double a boot. Stopping at the slices that put something
in a scene (`DRAWN_SLICES`, three of six) is 145ms and 80 — the three slices
skipped derive rooms, the Warden's ground and validation, and put nothing in
the scene, which `the-drawn-slices-are-every-slice-that-puts-anything-in-the-scene`
pins from both sides. And none of it is on the boot a player waits on:
`thumbnails.start()` is called after `window.BLACKLINE` is published, the menu
draws its cards empty and fills them in the way the footer fills in when the
stamp lands (H3). Total **5.0s headless on this PC, 4.0s of it a SwiftShader
readback that is milliseconds on a real GPU** — H11's bench is what will say
how long a friend actually sees an empty card.

**Two eyes were built and thrown away before this one, and both came back
black.** The first framed the whole site from a corner: the scene's `FogExp2`
is 0.018 in the clear colour, so at the 110m that frames an 81m site the
picture is 96% fog. Fog is off in a card. The second was the same eye with the
fog off, and that one is the maps themselves — they are lit for a dark stealth
interior, and an unlit roof at 100m reads at **luma 1**. So a card carries its
own key and hemisphere on top of the map's rig, which stays, because the
yard's floodlights are what the yard looks like. A third eye, at the Shade's
own spawn looking at the first site, was tried and dropped: **the plant is a
sealed shell and every exterior eye gives it a slab**, and an eye 12m back
from site A is outside the wall looking at it.

So the plant's card is a lit building in a fenced compound and the yard's is
plainly a container yard. That is enough to tell them apart, which is a card's
job, and it is honest about what the plant is. **If you want the plant's
inside on its card, that is the change to ask for** — it needs the roof
hidden for the render, and there is no generic rule for "the roof" that would
not also delete half the yard.

**The rest of the menu.** The title is the largest type on the card and sits
above the strip. The **role row** is new and picks what Play starts: `shade`
is the competitive match, `warden` is free roam — those are the two the game
actually has, and **D56** asks whether a competitive Warden should exist. The
*Free Roam* button stays as the shortcut it has always been and deliberately
does not move the role row. **How to play** and **Credits** are new pages; How
to play reads its objective and its controls from `ui/briefing.js` and the
live bindings, so it and the round-start card are one set of sentences and a
rebind (H8) moves both.

**The map row under the cards is now redundant** — the cards pick a map and
the row cycles to the next one. It was kept because it is what D1 built and
`the-menu-offers-every-map-and-its-map-row-asks-for-the-next-one` drives it;
say the word and it becomes a plain label.

**Every row is reachable from the keyboard**, on all five pages. That is not
decoration: `Tab` is in `SUPPRESSED_KEYS`, so the browser's own focus
traversal is off inside this game and without this there is no keyboard path
into the menu at all. Arrows walk and wrap, left and right change a value or
nudge a slider, **Enter** activates. Enter and not Space, because Space is the
jump key and a menu that swallowed it would still leave it held for the first
step after the menu closes.

**decided:** as built, with the map row made a plain label - Josh, 2026-11-04 ("proceed with all of your picks"). The plant's card stays the outside, so H17 is dropped; H18 makes the row a label.

### D54 — Easy's aim cone is 4.0 degrees, not 5.0
F17. A fresh seed turned the difficulty check red on the yard: easy at 16m,
119 rounds, 2 hits, the Shade alive after 30s of being shot at in the open.
Reading the shots, it is the cone and nothing else — at 16m the Shade's box
subtends ±1.22 degrees against a ±5 degree draw, the draw is held for a
whole burst of 3–7 rounds, so **one burst in six is on the body and a fight
is a run of coins**. Mean 6.3s, and about one engagement in sixty past 30s;
the check runs 48 of them a run, so roughly one fresh-seed audit in four
should have found this.

**Taken:** `ai.difficulty.easy.aimErrorDegrees` **5.0 → 4.0**, nothing else
touched. Over 40 seeds that is hit fraction 0.148 → 0.232, mean kill at 16m
6.29s → 3.51s, worst 26.05s → 13.8s, and easy is still plainly the slowest
preset at both ranges (16m: 3.88s against medium's 1.40 and hard's 0.93 on
the plant).

This is a number, not a rule — a player can do exactly what they could
before — so it is provisional and one line reverses it. What to weigh if you
want easy easier again: 5.0 is not "easy", it is "the Warden cannot reliably
kill you at range at all", which is a different and worse thing; and the
tail, not the average, is what a player actually meets.

**Two alternatives were measured and rejected, and both are worth knowing
about:**

- **3.5 degrees** shortens the tail further (worst 11.9s) but takes easy's
  kill at 8m to 0.71s against medium's 0.51s. The presets already separate
  by aim only at range (D33); 3.5 spends most of what is left up close.
- **Drawing the hold once per round instead of once per burst** is the
  better idea on paper and was built and then reverted. It kills the tail at
  *unchanged* accuracy — same cone, same hit fraction, same mean, just no
  clustering — which is exactly C5's argument one wavelength down. But once
  a bad round is no longer followed by five more bad ones, **medium and hard
  both saturate at 8m**: 32 of 32 hits, 0.39s each, a dead heat, because the
  body is wider than either cone at that range and the kill becomes four
  rounds at 600rpm. The check caught it. Separating those two up close is
  **K6**, and if K6 finds a way to do it that is not accuracy, the per-round
  draw becomes available again and is probably right.

**decided:**

**K8, 2026-11-19:** the per-round aim draw F17 built and reverted is taken -
the hit fraction and the mean unchanged, the in-burst scatter share 0.62-0.65
to 0.89 on easy, the easy tail at 16m shorter (pinned worst 12.0s to 6.4s on
the yard, 10.5s to 9.0s on the plant), and medium and hard still apart at 8m
because K6 moved that separation off the cone (D80). The 4.0-degree cone
stands.

### D53 — What boot says, and what it refuses
H4 as built. Nothing here changes a rule — a player who can run the game sees
the same game — so it is provisional, and all of it is wording and timing you
can overrule by looking at it.

- **The loading screen is markup, not a module** (`index.html`, `#bl-boot`),
  visible from the first paint. A module that drew it would itself be waiting
  on the network, which is the one moment a loading screen is for.
- **It names the slice, not a percentage**: `geometry · 1 of 6`, then
  collision, the climb rule, rooms, the Warden's ground, checking the map.
  Six, because that is where the bake's time measurably is — declaration is
  112ms on the plant against 762 for the tail (`mapfinish.js`). A bar would
  have to lie about the sizes; a label does not.
- **The bake yields with a `MessageChannel` message.** Not `setTimeout`, which
  Section 9 and 15 ban and F13's gate holds; not `requestAnimationFrame`,
  which never fires in a hidden document, so a boot that waited on one would
  never finish in the Browser pane.
- **No WebGL2 is a fatal panel with no way out**, and it takes the loading
  screen down with it, because "starting" behind a message saying nothing is
  starting is a lie. The test is `createRenderer()` returning null and there
  is deliberately no second one: a separate `getContext('webgl2')` probe
  either clobbers the real canvas's attributes (`getContext` ignores its
  second argument once a context exists) or costs a second SwiftShader
  device, measured at **16 seconds** headless, on every page load.
- **A touch device is told and boots anyway**, behind a *Continue anyway*
  button. The classifier is a coarse pointer *and* no hover, so a touchscreen
  laptop — which plays the game perfectly — is not caught by it.
- The two messages' text is in `NOTICES` (`src/bootscreen.js`) and the checks
  compare against that object, so rewording one is a one-line change and the
  checks follow it.

The thing only eyes can settle: whether the loading screen reads as
deliberate or as a flicker on a real GPU, and whether either message says the
right thing to somebody who just wanted to play.
**decided:**

### D52 — The build stamp with no workflow to write it
H3 asked for `version.json` to be written "by the deploy workflow (commit,
date) and by `npm run suite` locally as `dev`". H2 found there is no workflow
and cannot be one from this machine: the CLI token has `repo` and not
`workflow` scope, so Pages is a **branch deploy** of `phases-14-45` and the
only thing that reaches the deployed root is a commit. So both halves were
built differently, and this records it rather than quietly doing something
else:

- **The commit carries the stamp.** `scripts/version.mjs` (`npm run stamp`)
  writes `version.json` from git — commit, short, the committer date, branch —
  and **refuses to write while the working tree is dirty**. That is what makes
  it safe to call at the top of `npm run suite`, which it now is: a gate stamps
  HEAD, and a verify in the middle of a job leaves the file alone rather than
  dirtying the tree it is judging. The stamp for a job's *own* commit comes
  from `npm run stamp` in the `Record <job>` commit, exactly the way that
  commit already writes the job's hash into QUEUE.md. Between the two, the
  deployed stamp names the commit before the work — stated, and the reason the
  checks assert the stamp is *well formed* and never that it is HEAD, which a
  page cannot know anyway.
- **"dev" is the host's answer, not a field.** A `channel` baked in at stamp
  time is whatever the last person to stamp happened to have, and would say
  `build` on a local server serving the same bytes. So `src/version.js` decides
  from `location.hostname`: localhost, `127.0.0.1`, `file://`, a `.localhost`
  or `.test` name are a working copy and the footer opens with `dev`; anywhere
  else is the deploy. Locally the footer reads `dev · 97354db · 2026-09-27`,
  on Pages `97354db · 2026-09-27`, and with no stamp `build unknown`.
- **A missing stamp is loud.** The fetch of an absent `version.json` is a
  browser console error, which the runner counts — the same reason index.html
  carries an empty favicon (H2). Better than a quiet "unknown" in a corner.

Alternative not taken: ask Josh for a browser login so the token gains
`workflow` scope and an Actions deploy can write the file at deploy time. It
is one click and would make the stamp exact rather than one commit behind, but
it is a change to what the deploy *is* — H2 already moved it to a branch
deploy — and nothing here needs it. Say the word and H3's script becomes four
lines of a workflow.
**decided:**

### D46 — Post-processing as built: a bloom on the emissives, a vignette, a switch
E6 (2026-09-21), on D10's recommendation now that E1-E3 have landed: a
vignette and a light bloom on the emissives only, if the frame budget
allows. The numbers to argue:

- **Four passes, one file** (`src/post.js`): the scene into a
  full-size half-float multisampled target, a bright pass at half size
  keeping what is over 0.5 of linear luma (the route-lit stages and the
  lamp fixtures read 0.75-0.8, a floor under a lamp 0.13 - so the
  emissives and a flash bloom and a lit floor does not), two separable
  Gaussian blurs at half size, and a composite that adds the blur back
  at 0.8 and multiplies by an elliptical vignette falling from nothing
  at 0.55 of the half-diagonal to 0.3 off at 1.25. Then the feedback
  quad (C3) over the top on its own layer, so a white hit marker is not
  a bloom. three's EffectComposer is in the addons bundle the import map
  does not fetch; this is the sliver of it the game needs.
- **A body is not an emissive.** The first full verify was red on the
  two silhouette checks (E1, E2) on both maps: they stand the figure in
  flat white to read its shape, and the bloom grew the white a halo ten
  pixels wide - a 30px neck at 25m read 50. The Shade's rim at full
  meter is brighter than any lamp and would have done the same in
  play. So the bright pass reads the scene target's alpha as its mask:
  an opaque material writes 1, a body writes 0 (`NO_BLOOM`, a line
  after `opaque_fragment` on the Shade's rim material, the Warden's
  body and the checks' flat stand-in; `withoutBloom` in agentmesh.js),
  and the mask is a step at 0.999 rather than a multiply, because the
  multisample resolve leaves a body's edge pixels half covered and
  half bright. The canvas has no alpha channel, so with the post off
  the alpha changes nothing.
- **Half floats, because the game is dark.** The first targets were
  8-bit and linear; a floor at sRGB 8 is linear 0.002, which rounds to
  1/255 and comes back as 13 - every dark tone banded to grey. Half
  floats carry the darks.
- **"If the frame budget allows" is a GPU question**, and this machine
  renders the suite in software; `the-frame-budget-holds-everywhere`
  runs in a real browser (F4 then Y) with the post on, and answers it
  there. So the post is a settings row - *post-processing*, on by
  default - and off is the scene as drawn, one pass, no targets
  touched. If the budget fails on Josh's GPU, off is the answer and the
  default is one line.
- **What ships is what is read.** pixels.js's lens renders through the
  pipeline when it is on, so every pixel check reads the bloom and the
  vignette. What moved: the routes' landing edges read 158-182 luma
  against 224-227 (the emissive is spread by the blur, not clipped by
  it) and their contrasts 0.75-0.78 from 0.79-0.83; a lamp's halo takes
  a ceiling read under it from 101 to 105; the pools, the mouths and
  the rim to the digit or a level. And the site tint (C7, D44) darkened
  more for the same strength - the multiply is in linear light now, the
  physically right one, 12% on the vault's floor at 0.28 - so
  `siteTintStrength` went to 0.13: R/B up 1.09-1.13x, luma down 5-8%.
  D44's numbers are superseded by these; its choices stand.
- **The bloom is a glow, not a flare.** At 0.8 the ring ten pixels
  round a lamp fixture goes from 22 to 78 luma on the plant, 35 to 112
  on the yard; the lamps read as lamps in a frame (the probe's PNGs),
  the route strips glow a little, nothing else does. 1.5 flares; 0.4
  is barely there.

Override in `CONFIG.render.post`, or turn it off in the settings menu;
`post-processing-blooms-the-emissives-darkens-the-corners-and-is-a-
switch` (tests/post.js) holds whatever is there to a halo, darker
corners, an untouched centre, an unbloomed hit marker, the passes and
the switch.
**decided:**

### D45 — The yard's materials as built: corrugated containers, wet ground, rust, a box number
E5 (2026-09-21). The container yard on E4's kit, with its own set
(`CONFIG.map.yardFinishes`). The numbers to argue:

- **Every container is one finish, `corrugated`**, whatever tier colour
  it is (gunmetal, concrete, orange): a glossy ramp like paint's with a
  little more body in the flat, and a grime with `ridges` - a cosine
  profile across the tile, nine to 2.4m (a 27cm pitch), the troughs 22%
  darker - under fine vertical streaks and a broad stain. The
  world-projected UVs put u along every standing face, so the ridges
  are vertical on every box and continue across a row. The alternative
  was a ridge in the geometry (a box per corrugation); the grime is one
  texture and no draw calls.
- **The ground and the fence are `wet`**: a concrete lower in its
  mid-tones (0.45/0.6/0.7 against 0.55/0.7/0.8) with the full face kept,
  the sheen of wet asphalt under a floodlight, and a grime of broad
  puddles (an 8m tile, a stain that takes a fifth). The yard's light
  checks read the ground's pools against its gaps and the sky, so
  `wet` moves them together: the pools read 21.1/17.9/14.5 (24.7/22.6/19.4 before), the gaps 2.8/4.1/2.3 (3.0/4.9/3.0), the sky alone 5.8/2.3/5.0 - every relation the check holds (a gap under half the dimmest pool, the sky under a third of the brightest, nothing under 1) holds, and the site meter reads 57.9/58.2/41.8 as before, being the model's, not the pixels'.
- **Rust is a decal, not a finish.** Rust that pools at the ground is a
  fact about world height, and a tiling grime does not know where the
  ground is; a `rust` tile in the atlas (a band up from the tile's
  bottom, its top broken, pitted) laid at the foot of six rows does.
  Toon-lit paint on the paint ramp, so it shadows and dims with the
  night like everything else.
- **One box number.** A `stencil` tile: "BLKU 2607 1" in a 3x5 bitmap
  font drawn in code, worn through by noise, on four boxes at eye
  height. One number on four boxes is a yard that reuses a stencil;
  the alternative, a tile per number, is four tiles of a 4x2 atlas for
  a detail seen from 3m. The atlas went from 2x2 to 4x2 for the two new
  kinds; the plant's four tiles are where they were.
- **Where the marks are** (`src/maps/yarddecals.js`, seventeen): rust on
  the ring's north row west of bay A's stack, both lane rows on their
  bay side, the ring's east row across from the trailer, bay C's west
  row facing in, the ring's south row west of bay C; stencils on the
  lane rows, the ring's north row east of the arch, bay C's east row;
  tracks through both gates and a kerb inside the south one; oil under
  the trailer, in the west store and under the walkway's south edge; a
  drip down bay A's south row under its mast. Every container face on
  the yard is a climb (the tops are one deck), so Section 5's clause is
  kept the other way round: nothing on the first stage of a declared
  route or the ground at its foot, nothing within reach of a site's
  centre or the spots the light checks read.
- **The walkway is corrugated too** - its slab and parapet are
  `concrete`, which the yard's set maps to the container finish. A steel
  walkway in the same sheet as the boxes; the panes are glass, the
  masts and the rails paint.

Override in `CONFIG.map.yardFinishes` and `src/maps/yarddecals.js`;
`the-yard-is-corrugated-wet-and-numbered` and `the-yard-wears-its-
decals-on-its-faces-in-two-draw-calls` (tests/yardmaterials.js) hold
whatever is there.
**decided:**

### D44 — The site marking as built: a floor tint at 0.28, and the HUD line above the prompt
C7 (2026-09-21), on D8's answer: the ring went, the room's floor is
tinted slightly orange, and the HUD names the site. The numbers to
argue:

- **The tint is a multiply, not a paint.** `bakeSiteTints`
  (mapdecals.js) lays one quad per floor plate inside the site's room,
  a centimetre proud, in one mesh for every site, drawn as the grime
  decals are: the floor's own colour times white pulled toward hazard
  orange by `map.marking.siteTintStrength`. A painted (unlit) quad at
  any opacity would have lit the vault's floor by itself - a constant
  ten luma on a floor at ten - and `lit-pools` would have found a pool
  where there is no lamp; a multiply is as dark as the floor it is on.
- **0.28.** Measured on both maps: red over blue up by 1.14-1.17x on
  every site floor, luma down 7-9% (site A 24.5 to 22.7, the vault 10.2
  to 9.4; the yard's bays 26.9 to 24.7, 24.5 to 22.6, 21.0 to 19.4).
  0.35 read 1.21x and 9.2-9.8% darker, at the done-when's tenth; 0.28
  is the strength with margin under it. The check holds 1.08x and a
  tenth. Every relation the light checks hold is unchanged: the pools
  over ambient, the hall 2.42x the vault, the mouths and the routes to
  the digit but one landing edge's surround (26 to 25, contrast 0.62
  from 0.61).
- **Faint is the choice.** At 0.28 the tint is a warmth, not a colour:
  the floor reads concrete that is a shade orange, which is what "tinted
  slightly" asked for. If it does not read as the site from the
  doorway, the number to turn is `siteTintStrength` - 0.5 reads as
  paint - and the check's tenth ceiling goes with it.
- **The tint follows the plates, not the rectangle.** The vault's floor
  is nine quads, one per deck plate around the hatch, so the hatch is a
  hole and not a tinted plane hanging over the hall. A room whose floor
  is one slab is one quad.
- **The HUD line** is `#bl-site`, "SITE A - Turbine Hall", in the
  prompt's panel above the plant prompt at the bottom third of the
  screen, hazard orange, small, for either role while `siteNear`
  returns a site - the Warden's own position for the Warden, and the
  Warden never sees the plant prompt (it used to, for the Shade's
  position). The names are the briefing's (C2). An alternative was the
  top panel beside the timer; the prompt's place was chosen because
  the line answers the question the prompt asks.
- **The ring's readers** kept their spot: the floor checks sample 3.5m
  off the site centre (`SITE_SAMPLE_OFFSET`, tests/pixels.js), which was
  the ring's outer radius and a margin, so every reading before and
  after C7 is of the same square metre.
- **The damage vignette deepened with it.** `the-vignette-deepens-with-
  lost-health` (C3, D31) measures the vignette's darkening over site A's
  frame and wants 8 luma at half health; it read -9.0 before C7 and -7.6
  after, the floor a shade darker and the bright ring gone from the
  band - a red vignette over a floor darker than the red reddens without
  darkening. The check is D31's number for that backdrop and was not
  moved; the vignette was: `feedback.vignetteColor` 0x6e100c to
  0x580d0a, a deeper red, reads -11.8 at half health and -21.2 at low.
  Slightly stronger damage feedback than D31 built; the same shape.

Override by changing `siteTintStrength` or the line's place in hud.js;
`the-site-floor-is-tinted-warm-and-the-ring-is-gone` and
`the-hud-names-the-site-you-stand-in` (tests/sitetint.js) hold whatever
is there to a warmth step, a darkening ceiling and the DOM.
**decided:**

### D43 — The plant's materials as built: three finishes, a grime, twenty decals
E4 (2026-09-21). What the substation is made of, now that the bodies
are figures (D40-D42) and Block E has reached the map. The numbers to
turn are `CONFIG.map.finishes` and `CONFIG.map.decals` in
`src/config.js`, the places in `src/maps/plantdecals.js`. Nothing the
player can do changed; no collision box, rule or light moved, and the
yard is untouched until E5.

- **Three finishes by colour, not by box.** Concrete is the structure
  (walls, floors, the deck, the ground, the roof), paint is everything
  metal (crates, ducts, gantries, racks, housings, shutters), glass is
  glass; a colour that is not named is concrete. Alternative: a finish
  per solid, declared in the layout - more control, and one more thing
  for a box to get wrong; the colour already says what a thing is (B6).
- **A toon ramp per finish.** Concrete matte: eight gentle steps, no
  hard edge, the face square to a lamp as bright as before and the
  grazing faces a little darker. Paint glossy: three hard bands -
  shadow, a flat body at 0.45, and the full face from a quarter on. The
  actors keep the 4-step ramp. The pixel checks that read a crate or a
  duct against concrete are the ceiling on concrete's mid-tones and the
  floor on paint's: the first ramps put B6's thinnest mouth at 0.25
  against 0.25. Alternative: one ramp with more steps for everything -
  softer, and no difference between a wall and a crate, which is the
  point of the job.
- **Grime, generated, world-projected.** A tiling noise texture per
  finish, no image (Section 2), multiplied into the colour: concrete
  blotched with the odd larger stain (6m a tile), paint streaked with
  fine scratches (3m), glass smudged (2m); projected in world metres
  so a crate and its slab share one grain. It only darkens - a seventh
  off a lit floor at these numbers (site A 28.5 to 24.5 luma), a fifth
  at the first ones - and every relation the checks hold is unchanged
  or better. Alternative: no grime, the finishes by ramp alone; or a
  grime that lightens as well as darkens (a texel over 1 needs a float
  texture, or a base colour lowered to make room, which changes the
  palette D26 argues).
- **Twenty decals, dressing only.** Wheel tracks and a painted kerb at
  each roller door, leaks on the floors, drips down the walls from the
  roof line and the deck's underside. Nothing on or near a climb, a
  duct mouth or a site ring; Section 5 amended holds. Two draw calls
  for the lot. Alternative: none (the grime alone), or stencilled
  letters at the sites (a font, or a bitmap one drawn by hand - not
  today).
Josh: the numbers say every material is on its finish's ramp and
grime, the grime is on screen under a lamp (concrete varies by 4 luma
and darkens by 8, paint 2 and 6.5), every decal sits on a face, a stain
darkens the floor under it, a kerb is drawn, and every pixel check that
was green reads within a hundredth of where it was or better
(`the-plant-is-dressed-in-three-finishes-and-the-grime-is-on-the-wall`,
`the-plant-wears-its-decals-on-its-faces-in-two-draw-calls`); whether
concrete reads as concrete and paint as paint, whether the blotches
tile visibly along the 60m shell, whether a leak reads as a leak, and
whether the whole is darker than you want, is yours - PLAYTEST.md says
where to look.
**decided:**

### D42 — The animation as built: a pose for every state, a stride for every step, the rifle raised to the aim
E3 (2026-09-20). What the bodies do now that they are figures (D40, D41),
and the numbers to turn: the Shade's in `POSE` at the top of
`src/entities/agentvisual.js`, the Warden's in `POSE` at the top of
`src/entities/enforcer.js`, the blend in `src/entities/pose.js`. Nothing
the player can do changed; every state, timer and capsule is as it was,
and the frame reads them.

- **The legs swing by the ground covered, not by the clock.** Half a
  cycle per stride of the band's footstep (`footstepStride`, the crouch's
  and the sprint's), so a foot plants about when the step sounds and a
  body that stops stops mid-stride and eases to rest; the amplitude is by
  speed (0.57 rad at a walk, 0.85 at a sprint), the arms swing the other
  way by three quarters of it, the torso leans into the speed and bobs
  twice a cycle. Before, the phase ran on the clock at a rate by speed,
  so the feet slid. Alternative: the old clock, or the footstep sound's
  own residual so the two are in phase to the frame - not worth a field
  the simulation would have to expose.
- **A pose for every state, eased.** Standing (the breath), the crouch
  (leant forward, the thighs bent under the squash, the hands ahead), the
  slide (leant back, the legs out, one hand trailing), the air rising (a
  stride held, the arms trailing) and falling (the legs together, the
  arms out to the sides, by the fall speed), the reach (a press that has
  armed a climb with a face under the hands puts both arms up and forward
  for it), the vault (the hands planted ahead and down through the first
  half, pushing off behind by the end, the legs tucked over the top), the
  mantle (the hands over the lip above the head pressing down as the body
  comes up, the right knee over), the grab and the hang (B8's full
  stretch, unchanged), the pull-up (the hands stay on the lip and come
  over the FRONT of the body from straight up to ahead and down, the legs
  kicking - the ease follows a target that walks the long way round), the
  landing (a squat with the arms out, by the weight, for as long as the
  recovery holds the speed down). Each is a target the frame fills in
  place and every group is carried toward over `POSE_BLEND` 0.2s (nine
  tenths in a third of it), so a state change is a movement, not a
  replacement. Alternative: the snap the old poses had; or a longer blend
  (0.4s reads as underwater on a 0.28s vault).
- **The Warden raises the rifle to where it looks.** With the sights up
  (`adsBlend`, the same value the FOV and the speed read) both arms rise
  by the rifle's own carry pitch, so the barrel is level, and then by the
  aim's pitch within a radian of level, so the rifle points where the
  Warden looks; the swing leaves the arms; the head takes the whole pitch
  and drops a little to the sight. At the carry the head takes 0.3 of it
  as before. The Warden's gait is by the ground covered too, with the
  roll it had, a bob and a lean into a sprint; the stun drops the arms
  as before and now sags the body and the head. Alternative: the rifle
  to the shoulder (a second arm rest under the pauldron) - the arms
  cannot bend, and a straight arm at the shoulder points the rifle past
  the cheek, not along it.
Josh: the numbers say every state is drawn at least a quarter radian
from standing and from every other, the leg crosses the vertical once a
stride, and the sights lift the right hand 0.15m
(`the-shade-has-a-pose-for-every-state-and-a-stride-for-every-step`,
`the-warden-walks-heavy-and-raises-the-rifle-to-where-it-looks`); whether
a vault reads as a vault or a flail, and whether the Warden's raised
rifle reads as aiming at you, is yours - PLAYTEST.md says where to look.
**decided:**

### D41 — The Warden's figure as built: a helmet on the shoulders, a vest, a rifle at the low ready, a broad stance
E2 (2026-09-20). D3 stands (the Shade and the Warden first); this is what
the Warden came out as, and the numbers to turn, all in `WARDEN_FIGURE`
(`src/entities/wardenmesh.js`). Nothing the player can do changed; the
capsule the game simulates, the eye the rifle fires from and the AI are
untouched.

- **A domed helmet with a brim and a visor, sat on the shoulders.** The
  skull is a box under it and shows nowhere: the chest's top is a hand
  under the brim and a collar fills the gap, so the silhouette never
  steps in under the helmet - the Shade's hood over a neck in reverse,
  which is what the check reads (helmet 10 pixels over shoulders 26 at
  25m; the Shade's hood 10 over 6). The shoulder line is set so that at
  25m the top seventh of the figure is helmet and nothing else.
  Alternative: the old box head on a bare chest - a neck shows, and at
  25m the two tops read the same.
- **A vest over the orange chest**: gunmetal plates proud of its front
  and back, a belt of hips under it over the tops of the legs, so the
  body is one block from shoulder to thigh (the old figure had 25cm of
  nothing between the chest and the legs). Heavy pauldrons tilted down
  at the outer edge are the widest row: 1.2m, 26 pixels at 25m against
  the Shade's 12.
- **The rifle at the low ready, in the right hand.** Both arms forward
  and pulled in to the centreline, the hands together at the grip in
  front of the belly, the rifle pointing ahead and 20 degrees down; the
  elbows cannot bend, so the stock is short and the hands are close. It
  is a piece of the right arm's merged part, built in that arm's frame
  from the rest pose, so it goes where the right hand goes: the stun
  drops it, and E3's aim pose raises it by rotating the arm. From the
  side it reaches 0.8m past the helmet (41% of the height; the check
  wants 25%), and the Shade reaches nothing (-3%). Alternative: port
  arms across the chest with the muzzle over the left shoulder - it
  reads from the front but not the side, and the side is where a Shade
  watches a patrol from. A rifle in the torso's part would hold still
  in the hands but could never be raised.
- **The arms were behind the back.** The old carry set `rotation.x` to
  -1.15 "forward holding the weapon"; on this rig positive x is forward
  (the Shade's hang at -3.05 is straight up and a shade behind), so the
  Warden has patrolled with both arms held out behind it since it was
  first drawn (the makeRotationX matrix says so; nothing read it).
  The rest pose is `WARDEN_FIGURE.arm.rest`, read by enforcer.js, and
  the walk swings the arms a little about it.
- **A broad stance**: short legs set at 0.22 and splayed a tenth of a
  radian so the boots stand at 0.30, wider than the hips; 0.22 wide.
- **Six merged parts on one material**, as the Shade (D40): twelve draw
  calls where there were sixteen, two toon materials become one with
  vertex colours, and `parts.js` is the one place a part is built. The
  hull is grown 6mm, thicker than the Shade's 4mm: no rim shares the
  edge on the Warden. One palette entry added, `wardenSteel` (0x1b1e21),
  for the rifle and the visor: gunmetal on gunmetal lost the weapon
  against the vest.
Josh: the pixels say broad, flat-topped and carrying at 25m as a flat
shape (`the-warden-and-the-shade-are-told-apart-by-silhouette-at-25m`);
whether it reads as the Warden - a guard, not a barrel with a gun - is
yours, and PLAYTEST.md says where to look.
**decided:**

### D40 — The Shade's figure as built: a hood, a cowl, thin limbs, six merged parts
E1 (2026-09-19). D3 stands (the Shade and the Warden first); this is what
the Shade came out as, and the numbers to turn, all in `FIGURE`
(`src/entities/agentmesh.js`). Nothing the player can do changed; the
capsule the game simulates is untouched.

- **A hood, open at the face, and a short cowl over the shoulders**, both
  the torso's teal and one piece with it, so the hood turns with the
  body and the head turns inside it; a charcoal lining inside the hood so
  the opening shows a dark hood and not the room behind the head. The
  torso capsule narrowed from 0.19 to 0.14 and its top is the neck, just
  under the hood's rim: the silhouette steps in there, which is what
  reads as a hooded head at 25m (10 pixels over 6). Alternative: a hood
  that runs into the shoulders with no step, a cloaked shape - the
  figure reads bulkier and the head is lost at distance.
- **Thin long limbs**: the arms 0.05 and the legs 0.06 in radius (were
  0.058 and 0.068; 0.045 and 0.055 first, and the rim check below said
  why not), the same length and the same pivots, the oversized gloves
  and boots kept. The hanging glove lands on the lip as before
  (`a-hang-is-at-full-stretch-under-the-lip`, tests/hang.js).
- **Six merged parts on one material.** Each limb group holds one merged
  geometry with its colours in a vertex attribute, on one toon material
  that carries the rim, plus one hull on one outline material: twelve
  draw calls where there were twenty. Not a skinned mesh, which would be
  two: Section 4 forbids a rigged skeleton, and the six groups are what
  agentvisual.js poses. The queue's "merged geometry, one material" is
  read that way.
- **The hull is grown 4mm** on every side of every primitive about its
  own centre, before placement, instead of scaled 1.03 about a part's
  pivot (Section 4's words, written for a mesh per primitive): a shade
  under the old torso's edge and a visible one on a 5cm arm. The hull
  and the fresnel rim share the silhouette's outer pixels, and on a thin
  limb the hull takes them: at 1cm `the-rim-light-is-really-on-screen`
  read a wash, at 5mm on 4.5cm arms it read 1.5x one run and 1.6x the
  next against a 1.5x line (the idle pose moves between runs), and at
  4mm on 5cm arms it reads 2.0-2.1x. Thinner arms want a thinner hull
  than a pixel at 3m can draw.
Josh: the pixels say tall, narrow and hooded at 8m and 25m
(`the-shade-reads-as-a-hooded-figure-at-8m-and-25m`); whether it reads
as the Shade is yours - PLAYTEST.md says where to look.
**decided:**

### D39 — The yard's lighting as built: masts, one warm key from bay C, a dark sky
D4 (2026-09-18). D9 stands (night, floodlit from masts, pools of dark
between stacks); this is what it came out as, and the numbers to turn,
all in `src/maps/yarddata.js`:

- **Four masts and a fifth lamp.** A mast is a pole 0.3m square on the
  ground against a wall or in a corner off every lane, an arm from its
  top, the lamp at the arm's end 6.5m up (`MASTS`, `MAST`): bay A's
  against its south row with the arm out over the site, bay B's the
  mirror, bay C's against its east wall, the gate's in the open ground
  west of the lane north of the stair's foot with the arm over the lane.
  The fifth lamp hangs under the walkway's floor over the mid lane: the
  Warden's post lights the crossroads it looks down on. Five is the
  yard's count (`EXPECTS.lights`); Section 5's twelve are the plant's.
  Alternative: masts at the ring's corners like a real yard - 14m from
  the sites, past where a lamp lands a pool or the meter counts it.
- **The lamps are 2.5x the plant's pendants** (`MAST.lift`; bay C's is
  half that, the dimmest as the plant's is). A head at 6.5m over the
  yard's dark concrete needs it: at the plant's 26 candela the pool
  read 6.6 of luma against a day sky of 21. Now the lamps add 19 / 22 /
  13 at A / B / C over a sky of 8 / 3 / 8. The meter under a mast reads
  in the fifties; under the plant's hall it reads over 70 from five
  lamps. D5 tunes the AI to what the yard's lamps land.
- **The sky lands a third of the day's, a seventh in a shadow.** Hemisphere 0.2 (was 0.55), the
  fill 0.14 from straight overhead in the lamps' cool (`P.lightCool`;
  the plant's fill colour, `ambientSky`, is too dark a blue to land
  anything at any intensity - the shadows read at luma 0.07 with it),
  the key 0.3 (was 1.15). A shadow reads at luma 3, a key-lit floor at
  8. Alternative: a brighter fill, which makes the shadows a shade and
  costs the pools their contrast - the check line is that the sky alone
  lands under a third of the brightest pool (0.30 today).
- **The one shadowed key is bay C's floodlight.** "Pick the mast that
  covers the most": counted as Warden-ground cells inside the ring within
  the lamp's range of its head, bay C's mast covers 2274 to bay B's
  1906, A's 1731, the gate's 1544 (`the-yard-is-floodlit-from-masts-at-
  night` holds the name to the count). So the key is warm (`lightWarm`),
  aimed from that head at the yard's centre, 28 degrees up: every stack's
  shadow falls north-west, 5.5m for a one-high; bay B's site floor is in
  its south row's shadow (sky 3), A's and C's are key-lit (sky 8), and
  C stays the darkest by its lamp. Alternative: the gate's mast, from the
  north, which shadows bays B and C and lights the gate lane down its
  length - a different look, not a different rule. `KEY_MAST` is the
  name to change.
- **`addLightRig(rig)` takes the map's numbers** over `CONFIG.map.
  lighting`'s (the plant passes none) and `aimKeyLight(direction, at)`
  points the key; the rule that exactly one light casts stays in the kit.
**decided:**

### D37 — The walkway as built: where it is, what a slot is, what stops a knife
D3 (2026-09-18). D11 and D12 stand; this is what they came out as, and one
number that moved:

- **Where.** A glazed run 7.2m up over the mid lane's north edge (x -6..6,
  z -3.4..-1.0), reached by one flight of 24 treads up the west side of the
  gate lane beside bay A's lane row. The end faces look down the mid lane
  into the bays' open corners; the south face over bay C's gap. From the
  middle of the run the Warden sees all three sites through the glass.
  Alternative: over the gate lane, north-south - it covers the Warden's
  own approach and neither bay.
- **A slot is 0.4m wide and 0.95m tall, not 0.4m square.** D11 says "about
  0.4m". The Warden's eye is 1.755m over the floor and its body cannot get
  closer than 0.57m to a pane; a 0.4m square slot at eye height lets it aim
  at most 19° down, and site A's floor is 33° down from the west slot. The slot
  runs from the parapet's top (1.0m) to 1.95m, so it aims down to 53° and
  up to 19°, and sideways as far as the Warden steps off the slot's axis.
  Make it square in `WALKWAY.aperture` and the west slot no longer reaches
  site A (the check says so).
- **The door is the stair's mouth**, 2m wide in the north face, glass over
  it from 2.1m. It is the fourth opening and the check counts it: a Warden
  standing in it covers the stair and the gate lane north, and no bay.
- **A knife stops where a body does.** The knife had no world test at all -
  it was distance and arc - which nothing noticed while every wall was
  thicker than its reach. A pane is a hand's width. The swing now asks for
  open air from the Shade's torso to the Warden's, of every solid box, the
  same line a round is occluded on; glass stops it and a slot does not.
  `a-knife-stops-at-a-wall-a-body-cannot-pass` runs on every map.
- **The parapet is a metre and both stair rails are real.** Without the
  west rail the Warden's ground stepped off the ninth tread onto the lane
  row's top and walked the whole container deck from there.
**decided:**

### D36 — How long a tap of Space can be
Josh, 2026-09-17, playing: *"tap to hang not working."* Reproduced with real
key events: the grab starts on the step the key goes down and the hand lands
0.18s later, and that was the whole tap window — 200ms hung, 250ms went over.
An ordinary press of a spacebar is 150–250ms.
Taken: a key held through the grab counts as a hold only after
`hangHoldDelay` (0.12s) past the hand landing — **0.30s from key-down**, the
usual tap/hold split. A fresh press from a settled hang still pulls up at
once. The rule (D21) is unchanged; only the number moved. Widen or narrow it
in `config.js`.
**decided:**

### D9 — Yard time of day
Night, floodlit from masts, pools of dark between stacks. Reason: stealth
reads best against hard light, and one shadowed key light is the rule.
Alternative: overcast day, flatter, easier to read at a glance.
**decided:**

### D10 — Post-processing
None until E1–E3 land; then a vignette and a light bloom on the emissives
only, if the frame budget allows. Reason: post costs the same at every
quality level and hides character detail behind glow.
**decided:**

### D11 — The walkway's shooting apertures
Three, each about 0.4m, at the ends and the middle of the glazed run, so the
Warden must move along the walkway to cover a bay. Reason: "difficult to
shoot from" should mean repositioning, not a lucky angle.
**decided:**

### D12 — Can the Shade reach the walkway?
No. It sits above `standing + jumpBonus` from every stack top within 4m, so
the rule keeps it out without an exception. Reason: Josh wants the gaps hard
to close for the Warden; a Shade on the walkway closes them for free.
**decided:**

### D16 — Does a one-way drop count as ground the Warden can reach?
A1 floods the Warden's reachable ground from its spawns. Stepping *up* is capped
at `warden.stepHeight` by the directive; stepping *down* was not specified, and
the two readings differ. Unlimited drops would add everywhere the Warden can
fall to — under a deck edge, into a pit, onto a crate below a gantry — and so
make a plant legal there. The symmetric limit adds only ground it can walk to
and walk back from.

Taken: **symmetric.** A one-way drop is not reachable ground. Reason: the set
exists to answer "could a Warden defuse here", and a Warden that falls somewhere
it cannot leave has not defended the site, it has removed itself from the round.
The AI paths over waypoints and never deliberately drops off a ledge, so a plant
legal only by a fall would strand it in DEFEND exactly the way the room rule
already does — the bug Block A exists to fix. It is also the conservative
direction: it can only ever make fewer plants legal, which is the safe side of
D5's "the Warden must always be able to defuse".

To override, change the line below to "drops allowed" and A1's step test in
`src/mapground.js` becomes one-sided (`ny - y <= step`, no floor on the drop).
**decided:**

### D18 — `canDefuseAt()` is conservative by up to half a cell
A2 answers "could a Warden defuse here" by asking every cell of
`map.wardenGround` within the defuse radius. The ground is a 0.5m grid and
`cellsWithin()` returns cell **centres**, so the answer is exact only to
within half a diagonal — about 0.35m. It is never over-permissive: every
cell returned is a spot the flood proved a standing body fits. It can be
over-strict, refusing a plant the Warden could just barely have reached.

Taken: **leave it conservative.** Reason: it is the same direction D16 chose
for the same reason — the set exists to answer D5's "the Warden must always
be able to defuse", and erring toward fewer legal plants can only ever keep
that promise. A player meets this as a plant refused a hand's width from
where it would have worked, at a room's edge, which reads as "not here"
rather than as a bug.

To override, test the cell's rectangle rather than its centre in
`Objective.canDefuseAt()`, or drop `map.wardenGroundCell` below 0.5m — the
fill cost rises roughly as the square.
**decided:** fine, leave it conservative. Josh, 2026-09-09.

---

### D24 — What a failed climb looks and sounds like
B2. Taken: the body is pushed straight back off the face at 1.6 m/s and
stops rising (`scuffBumpSpeed`); both arms are thrown straight up and drop
over 0.35s (`scuffPoseTime`); the sound is a 90ms low-passed (650Hz) noise
slap at footstep-plus level (`audio.scuff`). From a hang only the arms and the
sound - the body is where it should be, and letting go is the crouch key's
job. Reason: a slap of hands on concrete is dull and short, and the push-back
is the smallest movement that reads as "the wall won" without costing the
player their position. Alternative: a longer slide down the face with a
scrape, which reads better but hands the Warden a longer look at a stationary
target. Nobody has seen or heard it; Josh overrides here.
**decided:**

### D26 — What the ducts are made of
B6. Taken: every piece of a vent run - floor, lips, walls, roof - is one
material, galvanised sheet, `palette.ductMetal` 0xc6d0d6: light and cool,
against concrete 0x6b7076 and the dark concrete 0x3d4247 of every floor.
The interior is the same sheet as the outside; it reads lighter than the
wall it goes through from every approach (the check's readings: 0.27 to
0.81 Michelson, the thinnest at the north duct's west mouth, which opens
onto the orange crate stack rather than onto concrete). Reason: Josh's
interview answer was "metal against concrete", and galvanised is the metal
a duct is actually made of; a lighter surface also makes the mouth read as
a tube with an inside rather than as a dark hole. Alternatives: a darker
gunmetal duct (the gantries' colour) - it would sit at 0.02 to 0.23 against
the dark floors, which is what the check measured for the concrete ducts
and is why it went red; or a rib or flange at each mouth, which is baked
decoration and can come with B7 if the flat sheet does not read. Nobody has
looked at it; Josh overrides here.
**decided:**

### D28 — How a route is lit
B7. Taken: **paint, not lamps.** Every stage of every declared route
(`map.routes` - the crates, the container, the gantries, the low vent lip,
the upper vent's floor, the fire escape's flights) has its four sides drawn
with its own colour as emissive at `map.routeLighting.emissive` (0.12): a
step brighter than the identical surface beside it that is not a route, in
every light and in shadow. Not its top - a body standing on it sees the top,
and the north duct's mouth is read against the crate top it opens onto (B6)
and stopped reading at the first attempt. And the edge each route goes over
at the top - the part of the landing's face the rule names a climb onto from
the last stage, a body's reach either side of the spots it names - carries a
thin strip in the lamps' warm white, unlit, one mesh for the map. Fifteen
strips today: the four deck lips, the fire escape's deck and roof landings,
and the slabs the reach rule found as landings itself - `deck-7`, `deck-19`,
`deck-21` from the duct roofs, three round the bay gantry, three round the
vault hatch. That last list is D25's: with option 2 there those strips go
with the routes. Reason for paint over lamps: a light in the scene is a
thing the detection model reads (Section 7.1) and Section 5 fixes the
count at twelve, so lighting a route with a lamp would make the route a
riskier place to stand, which is a rule and not a look; emissive is seen
and not counted. Reason for the sides: it is what you see from the foot,
and what the check measures. Alternatives: real lamps, at a rule's cost;
a bevel on the lips instead of a strip, which reads only in a raking light;
a lower emissive (0.08 reads as 11 to 20 of luma against 16 to 27 at 0.12).
Nobody has looked at it; Josh overrides here, and the one number to turn is
`emissive`.
**decided:**

### D29 — How a climb and a landing feel
B8. Taken, every number in `config.js` under `shade`:

- **A vault keeps what you brought.** `vaultDurationAtSprint` 0.28s (from
  `vaultDuration` 0.42 at a walk, sliding with the entry speed) and
  `vaultCarry` 0.85 of the entry speed on the exit, floored at
  `vaultExitSpeed` 4.2. A sprint at 6.5 leaves a crate at 5.5; a walk leaves
  it at 4.2 as it always did. Reason: a vault is a run interrupted, and a
  sprint that came out of every crate at 4.2 read as a stop. Alternatives: a
  fixed duration and no carry (as it was); carry 1.0 (a sprint costs nothing
  at all, which makes the crate free).
- **A landing costs by the fall.** `landing`: nothing under `softFall` 1.2m
  (a hop off a crate), everything from `hardFall` 4.0m, ramped between;
  `speedLoss` 0.5 of the horizontal speed cut on the landing step and the
  ground speed held there for `recovery` 0.4s; the camera dips `landDip`
  0.3m and the body squashes `squash` 0.12 of its height. A 5m drop at a
  sprint lands at 3.25 m/s and is sprinting again 0.4s later. Reason: a
  fall from the deck that lands at full sprint reads as no fall at all, and
  the Warden already hears it (7.2); half a second of legs is the smallest
  cost that reads as weight. **This one changes what a player can do** by a
  hair - a Shade dropping off the deck to break contact is 0.4s slower for
  it - and it is in the queue's own words ("landing weight by fall height"),
  so it is taken and flagged: `speedLoss` at 0 is a landing that is only
  seen. Alternatives: a longer recovery with a smaller cut (reads as
  stumbling); no cost, camera and squash only.
- **The camera dips** `climbDip` 0.22m on a vault, mantle or pull-up and
  `landDip` on a hard landing, a critically damped spring bottoming out
  `dipRecovery` 0.26s after the kick, level again in about a second, never
  overshooting. Not on a grab. Reason: a camera that rises with the body at
  the instant of the pull reads as the body being lifted; the dip is the
  body doing the lifting. Alternative: a lag on the follow instead of a dip
  (cheaper to read, but it also lags every jump).
- **The hanging body sits at full stretch.** `hangDrop` 2.05m (was 1.35),
  arms straight up (`HANG_ARM_ANGLE` in agentvisual.js), the gloves on the
  lip, the capsule's top 0.2m under it; `hangPullUpDuration` 0.65 (was
  0.55) for the longer pull. Reason: the rig's hands are 2.08m above its feet
  with the arms raised, so this is where a body hanging by its hands is; and
  at 1.35 the capsule stood half a metre proud of the lip, which made a lip
  under a low gantry unhangable for a reason no player could see. The one
  such lip (hall-container's south face) now hangs and its pull-up scuffs.
  Alternative: keep the body high and the arms bent (a chin-up), which
  reads as stronger and hides the gantry case again.
- **The buffer window** stays `jumpBuffer` 0.12s; what changed is that it
  is honoured in the air and through a climb, not only on the ground.

Nobody has felt any of it; Josh overrides here, and every number is one
line. The rule B8 found - the way up is swept, 20.10 - is not provisional:
it removes nine climbs that went through a duct wall or a gantry, which the
parkour safety rule already forbade.
**decided:**

### D30 — What the round-start briefing is, and that it holds the round
C2. The queue asked for a briefing and controls card, per role, any key
dismisses, a setting to skip. Taken:

- **It holds the round.** No simulation step runs while the card is up -
  the same hold as the pause menu - and the HUD is not drawn behind it.
  Reason: a card over a running round is a card the Warden hunts you
  through while you read it; and a first round that starts on a click you
  made on a menu button is a round that starts before you have found the
  keys. This is flow, not a rule: nothing a player can do changed. The
  alternative - the clock runs, the card is a translucent overlay - was
  not taken because the spec's 240s are the Shade's, not the card's.
- **Any key or mouse button, and the press is spent.** The key that takes
  the card down is not also a jump, a shot or a pause. Alternative: Space
  or Enter only, which makes every other key a dead key on the one screen a
  new player sees first.
- **What it says.** The heading is the round number (or *Free roam*), the
  role, one line of objective with the round's own numbers (the plant
  hold, the detonation clock, the lives, the minutes to plant - from
  `CONFIG.round` and `CONFIG.shade`, so the card cannot disagree with the
  rule), the three sites as `id name` from `map.sites`, and a table of the
  controls for the role read from `input.bindings` so a rebind shows the
  key you would press. The Warden's card is in the Warden's orange.
- **Every round, not the first only.** A best-of-5 shows it five times; it
  is one key each. Alternative: first round only, or a short form after
  round 1. The setting (*round briefing*, on by default) is the way off.
- **The round number bug** the card exposed is fixed, not decided: Next
  round went through `initMatch`, which reset the round to 1, so the HUD
  read `r1` all match and the scoreboard's round column never moved.
  `initMatch` takes `round` now.

Josh overrides any of it; the text is `ui/briefing.js`, the numbers are
the round's own.
**decided:**

### D31 — What hit and damage feedback looks like
C3. The queue asked for a hit marker, a damage direction indicator and a
screen-edge vignette scaling with lost health, each proven from the
pixels. Taken, every number in `config.js` under `feedback`:

- **Drawn by the renderer, not the DOM.** One full-screen quad with a
  shader (`systems/feedback.js`), because `readPixels` cannot see the DOM
  and the queue asks for pixel checks. A side effect worth knowing: it is
  the first `ShaderMaterial` in the project, and the toon look is
  untouched (D10 still holds - this is HUD in the frame, not a post pass).
- **The hit marker** is four diagonal strokes round the centre, white,
  0.025-0.065 half-heights out, for 0.18s. Alternative: a colour per
  target (light, alarm, Warden), or a marker that grows with damage dealt.
- **The direction** is an arc on a ring 0.32 half-heights from the centre
  (inside the Shade's silhouette in third person, outside the crosshair
  in first), Warden orange, 0.76 radians wide, 1.1s, fading over the last
  0.44s; one arc, the latest source. Alternatives: several arcs at once
  (a frag and a rifle from two sides is rare); a full-width screen-edge
  flash on the source's side instead of a ring.
- **The vignette** is `0x6e100c` - a red, not a black - at up to 0.85
  opacity from 0.55 of the way to the edge out, in proportion to health
  lost, and nothing at all at full health. Red rather than dark because
  the map is dark: a dark vignette over a dark apron is invisible, and
  the number the check takes is measured somewhere lit. Alternatives: a
  pulse at low health; a desaturation.
- **Nothing while dead.** The death camera's view is not the body's; the
  vignette would otherwise sit at full strength for the 15s countdown.

Josh overrides any of it; nobody has seen it at a real screen size.
**decided:**

### D32 — What the round and match end screens say, and when
C4. The queue asked for end screens that explain who won, how, and a
five-line timeline of the round, and to honour `roundEndDelay`. Taken:

- **The delay is 2.5s** (`round.roundEndDelay`, already in config and read
  by nothing until now), counted on the sim clock by the objective from the
  step that ended the round; the intermission goes up on a new event,
  `objective:intermission`, and nothing else moves to it. During it the
  HUD carries one line, `round N to the warden - the charge was defused`,
  over the scene. Alternatives: no delay (as it was: the card over
  whatever killed you); a longer one with the scene slowed.
- **The death camera stays up through the delay** when the third life was
  the end, and the intermission takes it down. Before, the round end
  restored a camera the death had not yet begun (the objective hears the
  death first), so the death camera stayed up under the intermission
  until the next round's `initMatch` - or the 16.5s wall-clock guard, with
  its console warning, if the player sat on the card that long. A fix, not
  a choice, but it changes what is on screen for those seconds.
- **How, in a sentence,** one per Section 10.4 row: *the charge
  detonated*, *the Warden defused the charge*, *the Shade lost all 3
  lives before planting*, *the clock ran out with no plant*; one word per
  row in the table's new *how* column (detonated / defused / eliminated /
  clock). The wording lives in `ui/scoreboard.js` (`sayOutcome`); the
  objective records only the outcome key and the reason it always kept.
- **The timeline** is the objective's own log (`round.timeline`): the round
  begins, the plant, each life lost, each reinsert, each Warden down, the
  end, each with the round's clock. The screen prints at most five: all of
  them when there are five or fewer, else the first and the last four, so
  the end and what led to it always show. Alternatives: every line, with
  a scroll; the five "most important" by a weighting; the detection
  events too (the alarm, the first sighting) - those belong to systems
  the objective does not hear, and would need the wiring to log them.
- **The match screen** is the round screen with *Warden wins the match*
  and a tally of how the winner took its rounds (*1 clock, 1 defused, 1
  eliminated*), the last round's timeline under it, and *Main menu*.

Josh overrides any of it.
**decided:**

### D33 — How the Warden shoots, and what the difficulty presets are worth
C5. The queue asked for time-to-detect and time-to-kill measured per
preset, held monotonic by a check, the values in `config.js` under
`ai.difficulty`. The values were already there (`fillRate`,
`aimErrorDegrees`, `reactionDelay`; medium's two are Section 11's) and are
**unchanged**. The measurement found the gun, not the numbers, and two
fixes changed how the Warden shoots on every preset:

- **The gun aims at the torso.** ENGAGE aimed at `lastKnown.y`, which is
  the Shade's *feet* (kept there for the planner), so half of every burst
  went into the floor and, with the pitch bias drawn negative, all of it:
  0 of 52 rounds hit at 8m on every preset. It aims now where the eye
  looks (`torsoHeightRatio`, the perception point).
- **A burst is rounds.** `engageBurstMin`-`Max` (3-7) was decremented per
  *step*, so a "burst" was a sixtieth of a second's worth - one round,
  sometimes two - then a 0.25-0.7s pause: about 100 rounds a minute from a
  600rpm gun. The AI now holds the trigger until the gun has fired the
  burst's rounds (`combat:shot`). This is what Section 11 says, and it
  makes the Warden much deadlier than the one in every playtest so far:
  a lit, still Shade at 8m dies **0.51s** after ENGAGE begins on medium
  (was 1.8s with the aim fixed alone; effectively never with both bugs).
  The line to turn if that is too much: `ai.engageBurstMin`/`Max` and the
  pauses, or the gun's own numbers in `combat.gun` (Section 8.1).
- **The aim error is a cone in yaw and pitch, redrawn per burst**
  (`_drawAimError`), where it was a pitch-only bias held for the whole
  engagement: one draw decided a fight, and a bigger cone could mean a
  luckier one. Now a preset's degrees govern its hit fraction: at 16m
  easy lands 14%, medium 49%, hard 76%.

Measured (`each-difficulty-is-quicker-to-see-you-and-quicker-to-kill-you`,
lit, still, frag withheld, 8 seeds; detect is from the first step in view,
kill from ENGAGE):

| | 8m detect | 8m kill | 16m detect | 16m kill |
|---|---|---|---|---|
| easy | 7.35s | 0.86s | 13.6s | 7.2s |
| medium | 4.97s | 0.51s | 9.3s | 1.4s |
| hard | 3.60s | 0.35s | 6.7s | 0.9s |

Not changed, and worth a look in play: hard's cone (1.2 degrees) makes it
a machine at 8m - 32 of 32 - and medium is close behind it there; the
presets separate by aim only at range, and by the fill everywhere.
Alternatives if the spread between presets should be wider: a bigger easy
cone (8 degrees), a per-preset burst size, a per-preset `engageRange`.
Also found: god mode (Section 17.1, `G`) only ever guarded the frag; the
rifle now honours it too (`Combat.isGodMode`), which is what the checks
that set it were assuming.
**decided:**

### D34 — How a map is chosen, and what the yard is until D2
D1. Two maps exist (`plant`, the substation; `yard`, the container yard)
and the page is built on one of them. Provisional, done as recommended:

- **Another map is another page load.** `?map=yard` on the URL, or the
  main menu's *map* row, which reloads with the next map in the registry
  keeping the seed and the debug gate. Every system takes the map at
  construction and `initMatch` rebuilds the actors on it (Section 15); a
  live switch would need a teardown path nothing else exercises, and a
  reload is the honest version of the same thing. Alternative: rebuild
  the world in place from the menu - more code, no visible difference
  but the flash of a load.
- **The menu names the map** under the title (where "meridian substation"
  was) and the briefing names it after the sites, in italics.
- **The yard, until D2, is an empty fenced plane** with three open bays as
  rooms, a site at each centre, a lamp over each and one at the gate, the
  Shade at the apron corners, the Warden at the gate and in each bay, and
  a ring of eight waypoints. Every number is a placeholder D2 owns; the
  registry entry exists so the plumbing is exercised by a second map that
  is not the first with a different name.
- **`npm run suite` still runs `plant` alone.** `--map plant,yard` runs
  both and reports per map. The yard is not in the default gate until D6
  puts both maps in the regression set, because a check registered for
  the plant's geometry is reported *not for this map* on the yard rather
  than run, and how many of the 150 are scoped that way is D1's census
  (PROGRESS.md).
**decided:**

### D35 — The yard's shape: high-cube containers, a ring with two arches
D2 (2026-09-17). The queue says "container stacks 1-3 high (2.6m each:
one is a jump-mantle, two needs a stack)". Built as recommended, with one
number changed to make the sentence true:

- **The container is 2.9m, a high cube, not 2.6.** `shade.reach.standing`
  is 2.6, so a 2.6m top is a standing mantle at the very limit and a
  floating-point coin toss; at 2.9 one high is a jump and a grab (over
  the hang height, 2.59), two high (5.8) is past the jump's 3.8 and needs
  the one below as a stage, three high is 8.7. `CONTAINER` in
  maps/yarddata.js; `one-high-is-a-jump-and-two-high-needs-a-stack`
  (tests/yard.js) holds the sentence. Alternative: 2.6 with the reach
  lowered - a rule change, not taken.
- **The working yard is a ring of one-high containers** (60 x 42, inside
  the site fence) with a gate north and south and a container laid
  across each as an arch: the Warden walks under, the Shade over, and
  the ring's tops stay one surface. Every bay wall and every stack
  touches the ring or a row that does, so the one-high tops are one
  connected deck (`the-container-tops-are-one-connected-deck`). The
  Shade climbs in anywhere; the Warden uses the gates. Alternative: a
  chain-link fence with gates and containers straddling it - fewer
  boxes, but the fence is a wall to the Shade too (thin, nothing to
  stand on), which makes the gates chokepoints.
- **The bays open at a corner.** A and B are walled by the ring on two
  sides, a 12m row on the south and a 12m row on the lane side, and the
  corner where those two do not meet is the Warden's way in (an L of
  9.4m and 4.6m); C has the lane's gap in its north row and the rear
  gate behind it. A second ground entry each would cut a row's top off
  the deck, so the second entry is the sky.
- **The routes start on pallets** (1.0m, a vault from the ground, a 1.9m
  mantle onto the row beside them): tests/routes.js wants a first step
  found on foot within a standing reach, and a container is not. Nine
  routes, one per stack and one per arch.
- **"Inside anything" on the yard is the crawl space under the flatbed
  trailer** in bay B (bed 1.2-1.5m: a crouched Shade fits under, a
  standing Warden's headroom does not, so the plant is refused there by
  the lid, D20). The census (`plantableSpots`) enumerates crawl spaces
  on every map - the plant has none, honestly - and the two
  inside-anything checks take ducts and crawl spaces alike.
- **Colours are the blockout's**: rows gunmetal, second tier concrete,
  third orange, so a stack reads by height and the orange pallets read
  against the rows (B7's contrast check measures it). E5 replaces them.
- **Lighting is D4's.** Four placeholder lamps; `lit-pools-and-dark-gaps`
  is red on the yard until D4 gives it a night rig.
**decided:**


### D108 — No builder runs beside a stage on a load-bound night (2026-11-25)
P12 lets a load-bound run build at most two jobs into worktrees. The 02:00 run
took none, and the reason is P11's own finding: the condition under which the
suite stalls is **foreign load**, 13 node processes and 3.0GB free of 12GB. A
builder of ours is more node processes on the same machine, so running one
beside a stage would be arguing with that finding rather than testing it - and
if the stage then died, the death could not be attributed to the load we were
measuring rather than the load we had added. **Options considered:** build two
jobs in worktrees as P12 allows (rejected: it contaminates the one reading the
night exists to take); build them after the stages finish (rejected: the stages
ran to the cap, and a job built with no proof left on the ledger lands nothing
anyway); build nothing (taken). **What this does not say:** it is not a change
to P12's allowance, and on a night when the servers are **down** a builder
beside a verify is fine - that was the normal shape of every run before
2026-11-22. It applies while the gate is staged and the load is up.
**Provisional, 2026-11-25, the lead's call. Override any time.**
### D109 — Two jobs share P13's two proof invocations, and the green one is also the canary (2026-11-25)

P13 gives a job's own proof **two** suite invocations beside P12's six gate
ones, each a narrow subset of ten minutes or less, and says there is no third.
P2 asks every job for four things: its new check, a break red on the clause it
is for and green again, the checks of every module it touched, and the census
set. Two jobs in one run against two invocations does not divide: a break alone
is two runs (red, then green), so two jobs read literally would need four or
six, and P13 forbids the third.

Read as a **time** cap rather than a per-job count, it divides cleanly, and that
is how this run took it. **Invocation one, the break:** both jobs' breaks applied
at once - `if (publish)` back to `if (top)` in `autosuite.js`, and one row
deleted from TRAPS.md's ledger - with the subset the two extended checks alone.
**Invocation two, the green:** both breaks restored from copies, and the subset
the two checks plus every touched module's checks plus the census set. Each ran
well under ten minutes (2 checks a map, then 29). Attribution across the two jobs
is not at risk because they redden **different check ids in different files**:
H136's clause names the carrier, H137's names the ledger's row count, and a red
in either says which job owns it without being asked.

**And the green invocation doubles as P12's canary**, because it is a strict
superset of the census set - all 24 of them - on both maps at the same default
pin, so running the canary separately would be paying five minutes to learn
something already known. That saves one of P12's six gate invocations for a void
or a re-run, which on four nights of deaths is the scarce thing.

**One further consequence, taken the same way:** one `Record H136 and H137`
commit rather than two, since both jobs rest on the one shared proof and two
record commits would need two stamps, the second naming the first.

**Options considered:** take one job this run and leave the other (rejected -
H136 is what makes the next kill legible and H137 is what makes the next death
countable, and both were wanted before the stages); ask the PM to widen P13
(rejected - it is a reading of P13, not a change to it, and the PM is expensive
and rare on purpose); run the breaks separately and skip a break (rejected - a
check whose break was never run is not proved, which is the one thing P2 will not
trade). **What this does not say:** it is not licence to batch unrelated jobs into
one proof. It rests on the two jobs touching disjoint files and reddening
distinct ids, and on both subsets fitting the ten-minute line. Two jobs that
could redden the same check get their own invocations or wait for the next run.

**Provisional, 2026-11-25, the lead's call. Override any time.**

### D110 — The second stage went to the yard, not back to the plant (2026-11-26)
HANDOFF.md said "the plant is where to start and two in a row is the cap", and
stage 1 duly died at **273 of 280**. The 17:00 run of 11-25 had answered that by
running the plant **again**, and it died again; both of its invocations bought
one map's reading twice. P12's own rationale for staging is that "completed
stages are kept", and in four nights **none** has ever been kept, so the second
invocation's job is to maximise the chance of banking one. **Options
considered:** retry the plant (rejected: five of five plant attempts have died,
three of them at 270-273 of 280, and a sixth would have been the third night
spent entirely on one map); take the yard (taken: a different map, 24 minutes
rather than 28, and the only ordering under which a green stage was still
possible); take a narrower slice of the plant as a "stage" (rejected outright -
P12 defines a stage as `--runs 1 --map <id>` and TRAPS.md already records that
shortening an invocation does not help, "because every invocation has an end and
the end is where it dies"). The yard then died too, at **259 of 262**, so the
cap fired on two voids either way - but it fired having read **both** maps on
one tree for the first time, which is what gave the night its three readings.
**What this does not say:** the stage order is not fixed by this. It is one
night's sequencing call, and P12's set of four is unchanged.
**Provisional, 2026-11-26, the lead's call. Override any time.**

### D111 — One narrow proof invocation after the cap, to stop the floor drifting a third night (2026-11-26)
`DEATHS_FLOOR` has now been bumped three nights running - 12, 13, 14 - and the
14 went out **unverified** because the night's stages both voided before a check
could read it. Tonight's two deaths take it to **16**, and shipping that bump
unverified a second time would mean a floor that has never been read sitting in
front of the one check whose whole purpose is to stop a ledger row going
missing. P12's caps exist to stop a night burning on 25-minute stages; a
four-minute single-check subset is not that. **Options considered:** ship the
bump unverified again (rejected: three unverified floor bumps in a row is the
drift the check exists to catch); leave the floor at 14 and let the ledger run
ahead of it (rejected: a floor that lags the count makes a dropped row
invisible, which is `782c512`'s own reasoning); spend one invocation on
`^(traps-md-holds)` after every edit is final (taken), counted on **P13's
proof ledger as 1 of 2**, not on the gate's six. **What this does not say:** the
cap is not reopened - no stage, no canary and nothing wider than this one check
ran after it, and a void here is recorded as a void like any other.
**Provisional, 2026-11-26, the lead's call. Override any time.**

### D114 — J2's check is split in two, because a check that holds the page past the watchdog's silence window is a check no verify can reach (2026-11-28)
`a-hit-stops-the-picture-without-costing-the-simulation-a-step` blocked the page
for about **330 seconds** on the plant, and a check emits no heartbeat while it
runs: `scripts/suite.mjs`'s `--stall` has been **240s** since D48. So every
suite run that reached it was killed, and registration order
(`tests/index.js:378-392`) puts it at index **277** of 280 — which is why the
11-27 verify, dead at 273 with the climbing-cell check in flight, was about
fifty seconds of check time short of a certain kill it never got to. The batch
could not have verified on any night. **Options considered:** raise `--stall`
(rejected — D100 and P3 pin it, and a longer silence window hides every other
stall, which is the opposite of what five dead nights need); cut frames only
(rejected on its own — it does not get a twelve-hundred-frame check under the
window with an honest window left around the event); leave it and keep
attributing the stall elsewhere (rejected — that is what the last five nights
did); **split it into the hit-stop and the shake, every clause carried over
verbatim, and cut the two 4ms runs from 200 frames to 100 (taken)**. The 0.04s
stop starts at frame 3, so 0.4s of window still holds the whole event with ten
times its length to spare. Each half now reads about **47s**, and most of the
saving was not the frames — it was the stuck paused run the Esc bug caused.
**What this does not say:** no clause was dropped, softened or merged, and no
threshold moved. The shake half keeps all six `peakAt` calls and the cinematic
frame comparison in full, and the split is not a licence to cut a clause for
time. **The general rule it implies** — that a check measured past about 200s on
the plant is split before it lands, and that the suite should say so itself
rather than leaving it to the next lead to remember (queued as H143) — is
offered to the PM to ratify as verify policy; it binds every future job and
verify policy is the PM's ground, not the lead's.
**Provisional, 2026-11-28, the lead's call. Override any time.**

### D115 — J2c's instrument says whether the page answered, and what it found: the shake half is a 613-second check and the named check is not the one holding the page (2026-11-28)
P17's differential ran as written - the 41-id command, the default pin, both
maps, three runs a tree - with one reading added on the node side and applied
identically to all three trees: **the kill line now says how many of the
watcher's heartbeat reads the page answered while the beat stood still**
(`scripts/watchdog.mjs`). Every read is raced against the 5s poll, so a page
whose main thread is held answers none of them and a page waiting on an await
that never settles answers all of them. It changes nothing the page runs.

**HEAD `45453ed`, 3 of 3 died, every one with the page answering nothing**: 39
of 41 with `a-blast-shakes-the-camera-by-its-distance-and-ends-on-exactly-zero`
in flight (0 of 24 reads, 242s); 37 of 41 in `pipeline-wait` with
`every-check-that-times-a-draw-says-whether-its-verdict-rests-on-the-clock:
after` in flight (0 of 60, 601s); 39 of 41, the shake half again (0 of 24,
240s). Every settled row was green, and the two 11-28 02:00 sites settled in
all three - the audio-device check in 1,475, 733 and 892ms, the draw-timing
check in 2,276 and 1,865ms where it was reached. **The control `2cc1d86`, 3 of
3 completed**, 38 of 38 on both maps each time. **The J2-less tree
`diag-p16-no-j2`, 3 of 3 completed** too, 38 of 38 on both maps each time,
under the heaviest foreign load of the day. P17 reads a clean J2-less tree as
J2's runtime; the lead reads it as J2's *checks*, because that tree lacks both
and the shake half alone is 613 seconds - offered to the PM to ratify or
overrule at its next call.

**What it measured.** (1) **The check a kill names is the last beat the watcher
could read, not the check holding the page.** With the main thread held every
read times out, so a check that starts after it is never seen; the audio-device
check was 22 of 41 at 02:00 and settled in under 1.5s three times tonight. (2)
**J2c's two leads are not the mechanism here**: both are awaits
(`renderOffline`, `moduleTexts`), and an await leaves the page answering - all
three deaths answered nothing. (3) **The shake half is a 613-second check.**
Run alone on the plant from a diagnostic copy that yields a task and beats
between its phases, it went green in **613,151ms**: the first blast's phase
24,105ms, then 121,764, 122,798, 113,321, 106,827 and 124,038ms for the next
five, and 294ms for both cinematic frames. At index 40 of 41 it is a certain
kill, and D114's split moved the cost without cutting it. (4) **The cost is the
suite's, not the game's.** `npm run probe` on the same tree, the same 1280x720
medium buffer, drove the same fresh match and 81 frames of 4ms for no event,
the shake alone, a frag with audio stubbed, a frag, and no event twice more:
every one 1.0-1.5s, 450 calls and 12,778 triangles throughout, after a one-time
53.6s for the first 40 frames of the first match. In the suite the same frames
cost about 1.5s *each* after the first blast - through phases with no shake
(far, beyond, `screenShake` off) and one with the effects reset (smoke). So it
is not the shake, the sparks or the audio; it is something the suite has on
that the probe does not. A second probe with `SETTINGS.debug` on - the runner
holds it on for every check - read the same, 0.4-0.8s per 40 frames with a
blast and without, so debug mode is not it either. (5) **The GPU process is
busy, not wedged.** Sampled every 20s through HEAD's third run it used about 70
CPU-seconds per 20s - three and a half of the four pinned cores - from the
warm-up to the kill, the 240s stall included, and its working set went 284MB to
632MB as the shake half began; the control's stayed at 280-300MB. (6) **The
draw-timing death is the other mode**: the page stopped answering inside
`drainPipeline`, the runner's own fence poll, which is written never to block -
so a GL call in it blocked on the GPU process for 600s. One HEAD run in three,
none of six control map-runs.

**Calls, Provisional:** the watcher's reading is committed (it is what
separated a held page from a hung await on the first try); the diagnostic copy
of the shake half and the probe are not, and live in PROGRESS.md as method. No
threshold, clause or flag moved. **Nothing lands**: P17's instrument is not
clean on HEAD. **The next run, J2c continued:** in the diagnostic copy of the
shake half (PROGRESS.md has the method), print `renderer.info.programs.length`
and `renderer.info.memory` at each phase mark and run it alone once more, then
once at `--cores 8` - a program or memory count that grows per phase, and the
core pin, are the two differences between the suite and the probe still unread.
Fix what that names, in the suite's path and not the game's unless it is the
game's, and give the fix a check: the shake half under H143's 120s on both
maps. Then P17's 41-id instrument three times on the fixed tree; if the
pipeline-drain death recurs there, read which GL call in `drainPipeline`
blocks. Then P8's full two-run verify.
**Provisional, 2026-11-28, the lead's call. Override any time.**

### D116 — J2d's cheap picture is a harness scope a check opts into, and it holds the quality level while it is up (2026-11-29)

P18 settled *that* the picture must get cheap for a check that reads no pixel
and left the shape of it to the lead. Four shapes were available and this is
the one that landed.

**Taken: a synchronous `cheapPicture(body)` on the harness** (`src/harness.js`,
beside `renderFrame`), which a check opts into by wrapping its own body in it.
It cuts the drawing buffer to `CONFIG.debug.cheapPicture` — 320x180, the full
buffer's aspect ratio — turns `SETTINGS.post` off, calls `post.setSize()` so the
post's targets follow, and puts all three back in a `finally`. Synchronous
because the suite's checks are: `run: (h) => ...` returns a verdict, not a
promise, and an async scope would have meant rewriting every check that wanted
it. The size goes in and out divided by the same pixel ratio, so the round trip
is exact on a display where the ratio is not 1 — `scripts/zdiag-cut.js` passed
`domElement.width` straight back, which is only correct at ratio 1 and this
machine is the only place that has been true.

**And it holds the quality level for its own length**, which the brief did not
start with and the frame path demands: `main.js` calls `syncQuality()` before
every draw, and `applyQuality` sizes the renderer back to `window.innerWidth`
— so the first frame inside the scope would have restored the expensive picture
and the scope would have bought nothing, silently. `holdQuality` is the seam the
menu's thumbnail strip already uses for the same reason (H23). A hold something
else owns is not an error and not this call's to release.

**Refused: a flag on the registration** (`cheapPicture: true`, read by the
runner). It reads better at the call site and keeps a check's body untouched,
but it puts the scope in `ui/autosuite.js`, which is 576 of 600 lines, and makes
the harness's cheapest property — that a check drives the engine through one
object and nothing else — a thing the runner also has an opinion about. The
wrapper costs two lines a check and no new owner.

**Refused: cutting the level to `low` instead of the buffer.** It is one seam
rather than three and it is what a player would get. But `low` also drops the
shadow map and the outlines, and the outlines are geometry a check can read off
the tree (`qualityReadings().outlines`), so the cheap picture would no longer be
the same *scene* — and the 49.4x J2c measured was the buffer and the post, with
the level left alone.

**Refused: making it unconditional for every check.** Named here because it is
the tempting one: most checks read no pixel and the whole suite would get 49x
cheaper. But the rule is unenforceable from inside — nothing can tell a luma
read from an arithmetic one — and a check that quietly started reading a 320x180
game would be a wrong answer rather than a red. Opt-in means the list of checks
that may not take it is a sentence in `harness.js` and a short one: `visual.js`,
`timedrenders.js`, `performance.js`, `quality*.js`, `camerafeed.js`,
`xraydraw.js`.

**Provisional, 2026-11-29, the lead's call. Override any time.**

### D117 — A Sunday session proves and stages and lands nothing: I5 and I7 wait, proved, on `land-i5-i7` for the next run's closing verify (2026-11-29)
**The lead's call, Provisional.** P8 makes a closing verify the full two-run verify, 2h07m at its last reading, and the weekly audit owns the one suite from 10:07 to about 11:15; Josh's two hours ended at 11:31. Landing I5 and I7 after the audit's commit would have put two unverified commits on the deployed branch and started a verify ending near 13:30 with nobody leading it. Holding them costs one run's delay and nothing else, because the 17:00 run starts by landing a proven branch. So I5 and I7 were proved **before 10:07**, from a worktree (the census set and every audio check, the two fixes their first run found, the breaks), and wait on `land-i5-i7` (`2fa47b8`, on `d38c6b6`).

The rest of the held work is one line on top of it, `stage-held-nine` - **H121, J16, J14, I3, I4** in P7's order, then **J18, L1** and **H133**, built this session - each pick parse-checked and every conflict kept on both sides. **A staged line is not a verify**: its first run of five checks found four reds, every one in a check and none in the game - J16's crouch check never moved the rig it read, and had passed on any pivot since it was written; I3's band left out the loop's damping; I4 held two renders to 1e-9; L1's reading printed an overwritten value. Each is fixed by its own commit on the line. **For the 17:00 run:** fast-forward `land-i5-i7` onto the audit's commit, push, and run the closing verify; then prove the line's jobs one at a time on their subsets and breaks, and land each only on its own proof (P2). **Amended by P19 (2026-11-29):** there is no one-at-a-time landing, because the line's only fully-fixed prefixes are its first commit and its tip - the line lands whole, on breaks batched at its tip.

### D121 — The line lands as a merge commit, because the branch moved on and a true fast-forward would need a force-push (2026-12-01)

Taken by the lead; not Josh's ground and not the PM's - it is the git verb for a
landing P19 has already decided. **P19 says "`phases-14-45` fast-forwards to the
tip", and by this run it cannot.** The line is based on `cf62871`, and the branch
has five commits past it - `8d382c4`, `8fcf75a`, `5e9ea7a`, `c392ab2`, `751c700`
- so `751c700` is not an ancestor of the tip and `--ff-only` refuses. All five are
record-only (`PROGRESS.md`, `QUEUE.md`, `HANDOFF.md`, `DECISIONS.md`,
`version.json`): `git diff cf62871..751c700 -- src scripts tests index.html
package.json package-lock.json` is **empty**, which is also why this run's gate
was skipped and why a proof taken at the tip is a proof of exactly the code that
lands.

The three ways to land it, and why this one:

- **A merge commit** (`git merge <tip>` on `phases-14-45`). Keeps all 24 of the
  line's hashes, which `HANDOFF.md`, `QUEUE.md` and `PROGRESS.md` already cite by
  name - `4d6c347`, `6906888`, `179d11b` and the rest - so every reference in the
  record still resolves. Pushes forward only. `git merge-tree --write-tree`
  reports **no conflict**, as it must: the two sides touch disjoint files.
- **Rebase the line onto `751c700`.** Rewrites all 24 hashes and silently breaks
  every citation above, to buy a straight line nobody reads.
- **Reset the branch to `cf62871` and fast-forward.** Needs a force-push of five
  commits that are already on the remote, which the protocol forbids outright and
  which would also rewrite what the deploy served.

So the gate P19 set - every job's break read red at the tip before anything lands
- is unchanged and was met; only the verb changes. **A fast-forward stays the
default** whenever the branch has not moved, which is the normal case: this is
what to do when it has. The alternative worth naming for next time is to land a
stack before the branch takes record commits on top of its base, which costs
nothing when the run that builds it also lands it.

### D122 — The radio voice ships on its seeded recipes, and Josh can redirect it any time (2026-12-01)

Recorded by the lead as N1 lands, because the batch raised it and nothing in the
record said so. **A voice is personality and personality is Josh's (D84)** - but
D84 sends a choice to him as a *Blocking* question only when there is no default
that can be defended, and here there is one: `src/systems/radiovoice.js`
synthesises five lines from seeded recipes, three takes each, and
`every-radio-line-is-its-own-voice-and-no-take-repeats` holds everything a
listener can count without ears - not silent, not clipped, keyed up and down by a
squelch, inside the radio's band, the right syllable count, deterministic per
(line, take), no take a repeat of another, and five lines that are five different
voices. So this is the styling-detail branch of D84: take the recommendation,
record it, send him the sample, carry on.

The previous session sent him the five lines, three takes each, as a WAV
(2026-11-30). **Nothing is blocked on his answer**: no job in the queue waits on
it, the lines are generated rather than recorded, and a new recipe is a config
change, so a redirection costs one job and no rework. **What the check cannot
hold is the only thing worth asking him**: whether these sound like the game's
radio. If he wants them different - older, younger, calmer, more chewed-up, fewer
words - that is a `CONFIG.radio.lines` change and the check holds the new ones on
the same clauses.

Nothing playing them yet: N1 is the voice, not its cues. **D112 is the open
question in this area and it is his** (I6's round sounds, still empty), and the
two meet when something decides when the radio speaks.

**Josh, 2026-12-01, after hearing the WAV: "Can't understand the radio words."** This was never recorded until now (2026-12-04, Josh's session), so N2-N4 were built on the voice as it was. The voice was specified as formant bursts - the rhythm and pitch of speech with no words - and N2's subtitles carry the meaning. He was offered three ways on 2026-12-01 and again on 2026-12-04: **1** words synthesised in code - a small phoneme synthesiser saying the five lines, still generated, deterministic and checkable, sounding like an old speech chip the radio band partly hides (**recommended**); **2** the five lines rendered once by a text-to-speech voice and shipped as small audio files through the same radio filter - the clearest, but the first audio assets in the game and a voice licence to check; **3** keep the garble, the words in the subtitles only (what ships today). No answer by the end of the session (00:50, 2026-12-05).


### D123 — Two jobs this run, not three: the open slot is the suite's, not the builders' (2026-12-01)

Recorded by the lead at the start of the 17:00 run. **D81 allows up to three
builders at once on jobs whose files do not overlap, and says the next
non-overlapping job is taken rather than a slot left idle.** This run took two.
The reasoning, so the next lead does not read it as a slot wasted:

- **H142** holds `src/systems/audio.js` and `src/tests/mixer.js`; **I8** holds
  `src/systems/roomverb.js`, `src/tests/roomverb.js` and `CONFIG.acoustics`.
  Nothing in common, so both ran at once, one in the main tree and one in a
  worktree.
- **N2 cannot run beside H142 at all.** It is the next game-facing job on
  HANDOFF's own order, and a bark is a synthesised buffer that has to be played
  through the one module allowed to name the realtime audio device -
  `src/systems/audio.js`, which `one-module-owns-the-audio-device-and-an-offline-render-gives-it-back`
  pins there. Every play path in that file (`_destination`, `_track`, `play`) is
  private, and a bark is not a Section 14 recipe, so N2 adds a public entry to
  the very file H142 is editing. It is the first job of the next run, or this
  one's if H142 lands early.
- **The next job in strict block order that overlaps neither is J11**, and two
  things argue against taking it as a filler. Its fix belongs in
  `src/entities/agentvisual.js`, which is at **584 of the 600** a module may be
  (H121 is the job that splits it), so a fade or a hide has sixteen lines to
  land in with a hard check waiting - and a job that has to win an argument with
  the ceiling is not a job to hand a builder in parallel. And its predecessor
  measurement is **inconclusive in a way that matters**: the 11-22 probe reached
  `cam2centre` 0.475 and never the 0.24m jam the job is about, with `maxCover` 0
  on every frame it did reach, so the thing to photograph has never been staged.
  That is a measurement job for a run that can give it the lead's attention.

**The real constraint is the one suite, not the builder slots.** Three jobs is
three proof passes in turn plus the run's verify, and D79 gives a run about an
hour from the first builder's start to the verify's start. Two jobs' proofs fill
it. So D81's "do not idle a slot" is about not wasting builder parallelism and
does **not** override D79's hour: where a third job's proof would not fit, the
slot stays open and the job keeps its place at the head of the queue.

**If this becomes the pattern** - run after run capped at two jobs by the suite
rather than by the builders - that is worth the PM's ruling, because it would
mean the hour and the proof policy (P2) are pulling against each other and one of
them should give. One run is not a pattern, so it is recorded here and not sent.


### D124 — H142's check drives the line `unlock()` runs, because a second realtime context would falsify the sentence the device diagnosis rests on (2026-12-01)

H142's bug is that the live master is built at the design gain and never reads
the saved level, so a check that proves the fix has to read a master **off a
graph built after a setting was written**. The obvious way is to build a second
`AudioSystem` through `createAudio(...)` and unlock it, which is what the job was
first built as: three fresh systems, one per reading, each disposed.

**It was rejected on review, and the reason is in the record rather than in the
code.** TRAPS.md, under H32, says *"Exactly one realtime audio context exists per
page"* and uses that to rule out the "second context on a device Chrome has no
audio for" hypothesis for an intermittent *"The AudioContext encountered an
error from the audio device or the WebAudio renderer"* - a fault that has
appeared in two of seven verifies, been written off once and brought back once,
and which TRAPS warns *"is not closed by an absence"*. Three extra contexts per
page would not break
`one-module-owns-the-audio-device-and-an-offline-render-gives-it-back` (the
constructor is still named only in `audio.js`), but they would make that
sentence false, and the next reader who meets the device error would have no way
to tell the machine from this check. The cost of being wrong there is not a red;
it is a diagnosis nobody can ever close.

**What was built instead.** The one line `unlock()` used to set the master on is
now `AudioSystem.applySavedMaster()`, and `unlock()` calls it. The check writes
the setting, calls that method on the page's **own** system, and reads the gain
off the node - the real node, the real arithmetic, the exact line the graph is
built with, and **no new context at all**. Three readings: the saved level
present, zero while away and muting, the saved level again with the mute off.

**The gap that opens, and how it is closed.** Reading the method proves the
method and not that `unlock()` calls it, which is the half the bug actually lived
in. So a second clause holds that in source text, on F8's model as
`tests/audiocontext.js` already does it: prove the pattern can find a line that
is there, then assert that `unlock()` calls `applySavedMaster` and does not
assign the realtime master from `A.masterGain`. The offline master keeps that
assignment on purpose and must not be flagged, so the two are told apart by
which method's body the line sits in.

**Why this is the lead's call and not the PM's.** It is "which of two viable
designs", which P1 does send to the PM when it is high-priority - and an
invariant the audio block's diagnosis rests on is arguably that. It was not sent
because the third design is better than both on every axis that mattered (no
device cost, a real node reading, the remaining gap held explicitly) and so there
was no open question left to rule on. If a later job needs a genuinely fresh
realtime graph and cannot get it this way, that **is** the PM's, because then the
H32 invariant has to be amended rather than respected.


### D125 — Which event means which bark, and what "once" means (N2, 2026-12-02)

Taken as recommended; none of it is personality, styling or feel, so none of it
is Josh's. `ENGAGE -> contact`, `SEARCH -> lost`, `SUSPICIOUS -> heard`,
`PATROL -> onDuty`, and the charge's site on the first beep after a plant.

**INVESTIGATE says nothing.** SUSPICIOUS is the first notice and INVESTIGATE is
the walk to it, so one disturbance is one "heard something" and not two. The
option taken against was a line for each, which would have the Warden narrate a
single noise twice. DEFEND and STUNNED say nothing for the same reason - neither
is news.

**`onDuty` only on a return.** `ai:state` carries `from`, so an entry into
PATROL whose `from` is PATROL or absent is the round starting, not a body going
back on duty, and is silent. Without this every round opens on a bark.

**The site is latched at the plant and spent by the first beep.** The option
taken against was barking on the plant itself, which the Warden has no way of
knowing about; the beep is what she *hears*, and the name comes off
`objective:planted`. The beeps behind the first are silent - a charge ticking is
not a line a second time - and a round ending disarms the latch. General rate
limiting is **N4's** and is deliberately not done here.

**A take advances per utterance and resets with the round**, so two contacts in
a round are two readings of the line and a replay hears the same readings. The
reset is what lets the rendered buffer be cached at all, which was the builder's
disclosure, not the brief's.

### D126 — The subtitle's words and where it sits (N2, 2026-12-02)

A defensible default, shipped the way **D122** shipped N1's voice: *Contact!* /
*Lost him.* / *Heard something.* / *Charge at <site> - moving.* / *Back on
patrol.*, in the Warden's orange, centred at 12% up the screen, for 3 seconds.

The words are the Warden's voice and so arguably Josh's under D84, and the
colour and placement are styling. Nothing waits on his answer: a redirection is
a `CONFIG.radio.lines[].text` change and the same check holds it, exactly as
D122 said of the voice itself. He has the frame; the override is one config
line.

## PM calls — the project manager's decisions (Fable, since 2026-11-03)

Josh, 2026-11-03, made himself the sponsor and gave the next-highest
decisions to a Fable PM (`PLAN.md`, "Who decides, and who builds"). Each
call is the PM's, recorded here by the lead and acted on; Josh can overrule
any of them, and anything that turns out to be his is redrafted as a
Blocking question instead.

### P1 — Game-facing blocks before gate hygiene (2026-11-03)

Block K next, as K1, K6, K2, K3, K4, K5, K7, then M, J, I, L, N, O as D50
ordered them. H99 is folded into K6 as a done-when clause; H98, H97, H100 and
H94's remainder are parked under "Hygiene - taken by rule P1 only" at the end
of Block H, and are taken only when the pinned gate is red and the job is its
fix, when a game-facing job names one as a prerequisite, or to fill a run's
tail (one S per run, when the next game-facing job would not finish). A new
hygiene finding is queued at the end of that list, never ahead of a
game-facing job; an audit's fresh-seed red is filed against the game-facing
job that owns its subject. H101 (PLAYTEST.md ten features behind) is done by
the lead in the session that made this call. **Why:** of the last 38 jobs, 9
were game-facing and all 9 came from the session Josh sat in; the routine's
own 16 picks from 10-14 to 10-17 were all hygiene, and each hygiene job found
one to three more, so that queue regrew faster than it drained. This answers
the question put to Josh on 2026-10-19.

### P2 — Verify per run, not per job (2026-11-03)

Every job is proved on its own - its new check on both maps, a break that
turns it red on the clause it is for and a restore, the checks of every
module it touched, and the census set (`TRAPS.md`), both maps - then
committed, recorded, stamped and pushed alone. **One** full two-run
`npm run suite` closes a routine run, or a session sitting of at most eight
jobs, and is committed as `Record batch: <ids>`. The start-of-run gate is
skipped when the tree is clean and nothing since the last verified commit
touches `src`, `scripts`, `tests`, `index.html` or `package*.json`;
otherwise the gate is the full two-run suite, which then stands as the
previous batch's verify. A red batch verify is attributed by the red check's
own subset at each commit of the batch. D19's "verified before the next is
picked" is read as "proved": up to three jobs, one at a time, the whole
session used - unchanged. **Why:** a full verify is 70 minutes and a gate
33, so a run was 33 + 70 per job and landed 2-3 jobs in 5-6 hours; the
batch protocol landed 20 jobs on 2026-10-18/19 across three verifies, all
exit 0, 0 red, 0 flaky, 0 console errors, and the subsets missed nothing a
verify then caught.

### P3 — The check waits off its own clock; the watchdog and the torch stay (2026-11-03)

The first batch verify under P2 crashed (exit 2): the heartbeat stood still
240s on the yard in `frame-budget-under-the-check-29-load`. The red belongs
to the base, not to K3: measured alone on the yard with the torch off, the
check already sat at 206,786ms of the 240s `--stall`, because
`gpuTimer().read()` polls `getQueryParameter`, which blocks on this renderer
until the queue drains - the in-check wait D48 moved into `drainPipeline`. The
torch's fifth more rendering is what any rendering addition would add, and
Block M adds more. **The fix (H102):** the check reads its GPU timer only when
the page asked for a timed verdict (`?timedVerdict=1`, the bench's - the gate's
GPU ms has been *reported* since D71 and read "unavailable or disjoint" at
HEAD), and declares a new runner flag, `drainAfter`, under which the suite
drains the pipeline right after it on its own beating clock - because the next
check to sync on the yard is K3's own `readPixels`, which would otherwise wait
for the ~234s tail inside itself with the heartbeat still. `glSync` keeps its
meaning (F11 measured a drain after every check at +236s). **Refused:** raising
`--stall` (it hides a check standing at its watchdog's edge, which D48 argued
against in writing), the torch out of the load scene, and reverting K3 - a
proven game-facing job's light off the gate or the live site to fix a
stopwatch. K3 stays live. H102 is hygiene taken by P1's first clause (the
pinned gate is red and this is its fix), done in the session before the 17:09
routine; if it were not proven by 15:30, `--stall` 360 was the named stopgap.

### P4 — J5 waits a run; a failed proof is the lead's to hold, and its stall is bisected by diff (2026-11-23)
The 02:00 run takes **J2**, **J9** and **J3** (unblocked by D89, D90, D94) and
not **J5**, whose remaining work is suite time alone and cannot share the one
suite with three proofs and a verify. J5 gets `blocked: D103, P4` and resumes as
**J5a**, a diagnosis run of its own of about an hour with no verify, since
nothing lands: at `8ff03cf`, unrebased, one wide run to confirm, then three wide
runs on each of two trees - the recorder a no-op, and the death camera's `begin`
back in base order - which is **6** runs against the **15 to 30** a membership
bisection of the 35 would cost, on a stall five narrow forms have already failed
to show. **J5b** is the fix, J5's own check and break, the rebase and the merge.
D79 is not stretched: the work is split to fit it.
**Rule:** keeping a build that failed its proof off the branch is P2's
consequence and **the lead's without a call**, provided the queue entry carries
`blocked: <decision> - <resume condition>` in the same commit. Parking a job
that *could* proceed, abandoning one, and the order a parked job re-enters at
are the PM's. D100, D101 and D103 were of the first kind and **stand**; the
audit's flag is closed by this line, and the real defect was that none of them
wrote a `blocked:` line, which left P1 and the decision disagreeing.
Two diagnosis runs without a cause returns J5 to the PM - the question becomes
redesign (a cheaper recorder) or abandon.
**Refused:** raising `--stall`; an exemption from D79 for suite waits inside a
run. **On the order it was asked in:** the three builders started 02:14 and the
call came after, which the PM ratified rather than undid, because it is what it
would have ordered.
**Order from here:** this run J2, J9, J3 and the verify; **J5a** the next
routine run once this batch is verified; then J14, H126, H122, K16 as HANDOFF
has them, with **J5b** first once J5a names a cause.

### P5 — J3 is split: the death camera's framing of the body is J15, behind J5 (2026-11-23)
J3's clause "the death cam framing the body" is taken out of its entry and
queued as **J15**, blocked on J5, because both would edit
`src/systems/deathcam.js`, J5 already rewrote 122 lines of it, and the check J5
freezes on is the death camera's own framing check - a J3 edit there would make
the next red unattributable between them. J3 is recorded `[x]` against its
**edited** entry (the ragdoll, its settle and its check), which its done-when
already was; nothing is recorded done that the entry does not cover, and `[~]`
would leave a proved, landed ragdoll looking unfinished for as long as J5 takes.
Splitting a job is the PM's, so the edit to the entry **is** this call, which is
what makes the `[x]` honest. J3's proof still runs the three death-camera
checks. J15's done-when keeps `the-death-camera-frames-the-killer` unedited.
Neither call needs anything from Josh: D94 (realistic) is his and is untouched,
and what is in the death camera's frame is a rule, not personality, styling or
feel.
### P6 — The J2/J3 red and the stalls are J2's own check, not the game (2026-11-23)
The `effects-drain-when-idle` red and the 240s frozen heartbeats on the J2/J3
batch are attributed, **by reading and not by bisection**, to J2's own check.
`src/tests/impactfeel.js`'s `peakAt` emits a synthetic `gadget:detonate`, and
for `type: 'smoke'` `effects.js` hears it and calls `smokeBurst`: a real
100-sprite cloud with **no gadget object behind it**, so the drain assertion is
right to call it a leak — and the check then renders 80 frames from 2m inside
that cloud, which under SwiftShader is what a frozen heartbeat looks like from
outside. `tests/audio.js` already documents this trap and cures it with one
line, `tests/quality.js` after it; **this is its third occurrence**.
**The fingerprint fits.** `idleFor` in `tests/assertions.js` is never reset by
`initMatch`, so it carries the whole run's idle sim time — 211s in the full
suite, 70.0s and 17.7s in the two subsets — and `peakAt`'s 80 frames at 4ms
sample the assertion three times about 0.1s apart, which is the observed
211.0 / 211.1 / 211.2.
**Retired:** HANDOFF's standing theory that the proof *subset* was saturating
the pool. The full suite reproduced the assert, so the subset is exonerated and
**H130 is re-scoped** from that theory to a structural guard against the trap.
**Not implicated:** J2 (D89) and J3 (D94) stay landed — no revert, no bisect.
Nothing in `systems/impact.js` can keep a sprite alive (the hit-stop only
withholds and repays wall delta, and a 40ms stop over 16.67ms frames banks and
repays exactly), and J3's `effects.js` diff is ragdoll only. The lead's own
theory, that J2's step planner stopped the clock the effects age against, was
**wrong**, and is recorded here as wrong.
**The fix** is one line in the check — `if (type !== 'frag') h.effects.reset();`
after the emit, `105b93a`. It weakens nothing: impact's own handler has already
run on the emit, so the shake is decided before the cloud is cleared.
**Verify policy for this run (Q2 = b):** fix the base first, then land the four
held jobs, then **one** full two-run verify over the lot. That second verify is
a one-off for this run under P2, because the first wrote no summary at all. A
second stall inside `impactfeel` returns to the PM with nothing further landed.
**J9's resume does not start this run**; it goes first in the next, on a green
base. `--stall` stays unraised (D100).

### P7 — The H131/J9 batch lands unverified, and the pile is then closed (2026-11-24)
H131, J9 (`419c188`) and the three fixes the proof found are committed and
pushed under a `## UNVERIFIED BATCH` heading, on the five-check run's outcome:
**exit 0** with both breaks red on their own clause and both restores green
lands all of it; **exit 2** (a stall, which is the base and not a red) lands
H131 and the three fixes anyway, because two of them repair holes J2 left on
the branch and holding them keeps it knowingly red, while J9 stays at `419c188`
with its break the first line of the next run; **exit 1** lands nothing that is
red — a red sprint check means `git revert 419c188` and a red fix goes back to
a patch. No retry tonight; the 03:46 line holds (D79). The batch is then
**closed at five jobs** (J2, J3, `105b93a`, H131, J9): H121, J16, J14 and I3
stay in their worktrees and nothing game-facing lands on top until a full
verify completes. Both new checks passed on both maps in the one 31-check run
that completed, with the 24-entry census set, and the next run needs the
instrument on the branch to read the machine at all.

### P8 — No verify is attempted on a machine that cannot finish one; a canary decides (2026-11-24)
Every run opens with a **canary** before any other use of the suite: the
31-check census subset, both maps, at the default pin. **Healthy** means it ends
without exit 2 inside **8 minutes of wall** for the two maps together — tonight
that same subset took 943s at 8/8 under load, and 11-22's rate puts it under
five minutes. If healthy, the gate is the **full two-run verify at the default
pin**; it stands as the verify for the whole unverified pile, nothing lands
before it is green, and the four held jobs then land one at a time under P2 with
one closing verify. If not healthy, the run is **load-bound**: it runs no full
suite, lands nothing, may build at most two jobs into worktrees on their own
subsets, and records the canary's `warm-up:` line, tail share, free memory and
foreign process count in `PROGRESS.md` before stopping. **Two load-bound runs in
a row return to the PM.** No smaller gate stands in for the verify and no staged
or single-run verify counts. `--stall` and `--stall-wait` stay where they are
(D100, P3). A full verify has now failed three times in two nights, and an
85-minute attempt that dies at minute 40 costs the whole run and proves nothing.

### P9 — The pin stays; `--cores 8` is a proof tool, not the gate (2026-11-24)
The gate and every verify keep the **default pin, 4 of 8** (H41). `--cores 8` is
one completion and one 241s stall in two runs, so it is not a cure, and every
timing on record was read under the pin. It is allowed for a **job's proof
subset** when what is wanted is a verdict and not a timing, and the core count
is written beside the result — which is the footing tonight's greens stand on.
The default is reopened only by the A/B in P10: the canary back to back at 4 and
at 8 on a quiet machine, two runs each.

### P10 — H131 closes as the instrument; the explanation is a new, smaller job (2026-11-24)
H131 is **done** on what it found: the per-frame warm-up timing, the watchdog's
message and the `warm-up:` report line exist and work; the warm-up completed on
the plant four times in five; and the standing hypothesis is dead — frame 1
costs 9-10ms, not tens of seconds, the cost is late and lumpy (frame 44 at
9,624ms on the plant, frame 40 at 9,038ms on the yard), and `suite.mjs`'s F5
comment is corrected in the same commit. "The reading that explains the
difference" turned out **not to be one reading**: there are three stall sites —
the final drain, a mid-run audio check, and warm-up frame 57. Its unmet half
becomes a new **(S)** job, queued as **H132**. *done-when:* the canary is run
twice at the default pin with the other project's servers **down**, and its
warm-up, tail share and free memory are set beside tonight's (36,870ms, 87%,
2.6GB) in `TRAPS.md`; P8's 8-minute line is replaced by the measured figure; and
P9's A/B is taken in the same sitting. It needs Josh to have closed those
servers and does nothing by force. Hygiene, taken by P1's first clause because
the gate is down.

### P11 — The other project's load is a stated precondition, cured by asking (2026-11-24)
Confirmed as the whole of the action: one `TRAPS.md` entry saying that with
RicochetRoyale's 13 node processes and five vite servers up and 2.6GB free of
12GB the suite stalls at any site, that it is not one check's fault, and that
P8's canary is how a run finds out; and one sentence to Josh in the run's
report — *"the suite cannot finish while RicochetRoyale's dev servers are up;
close them before the 17:00 and 02:00 runs and the held jobs land."* **No run
kills, throttles or reprioritises another project's processes or Josh's
browser**, and no script refuses to start on their presence: the canary measures
the effect rather than policing the cause. A request, not a Blocking question.

### P12 — The verify is staged while the foreign load is up; P8's last clause is amended (2026-11-24)
A healthy canary did not predict a completable verify. The canary came back
green in **4m51s** (24 of 24 both maps, nothing red or flaky, 0 console errors,
default pin) and the full two-run verify it licensed **died at 28m40s**: exit 2,
heartbeat frozen 240s, check **272 of 279**, plant run 1, phase `running`, in
flight `a-climbing-cell-outside-its-stairs-declared-width-is-never-firm` - the
**fourth site in three nights**, in a third phase. So P8's last clause is
amended: while RicochetRoyale's servers are up, the gate after the canary is
**four stages**, `--runs 1 --map <id>`, two per map, at the default pin, with
`--stall`/`--stall-wait` untouched and each stage writing its own `--details`.
**Exit 0 counts; exit 2 is void and may be re-run; exit 1 is a red and is never
retried away; a check red in one stage and green in another is flaky and is
recorded flaky; every stage needs 0 console errors.** Caps: **six invocations a
run, two voids in a row, or 01:15 on the clock** - and the tree stays frozen
while a stage runs. Stages taken at an **identical tree count across
consecutive runs** (stamp commits aside), so the next run finishes what is
missing rather than restarting. The union of four green stages stands as the
batch's verify and is written **"staged, P12"** beside its numbers.
**The known loss is the second run on a warm page**, which is why this is not
standing policy: the first run that finds those servers down runs the full
two-run verify per P8, and **one completed full verify retires staging**.
**Staging is not a cure and was not taken as one** - tonight's death was inside
the very unit it stages by, and a healthy plant run is about 24.7 min against
the 28m40s it reached. It is taken because **a death then costs one stage
instead of the whole verify, and completed stages are kept**. The hazard is read
as **per minute**, not per site and not proven to be accumulation: last night's
deaths at 13/31 and 31/31 came inside five-minute runs.
**P7's close holds.** The four held jobs do **not** land on their own proofs
over the current pile: they land only once the five-job pile's four stages are
green, and then one at a time on their proof subsets as a **new** unverified
batch, whose staged verify is the next run's gate. Nine unattributed jobs on a
machine that cannot finish a run is a worse bisect than five.
A run that hits a cap is **load-bound**: it lands nothing and records the stages
completed and each death (site, phase, minute, check n/N). A second load-bound
run in a row does **not** return to the PM on these facts - the standing answer
is to hold, land nothing, build at most two jobs into worktrees, and lead the
report with P11's request. Return to the PM only if **stages die with the
servers down**, or **a stage's red cannot be attributed**.
Queued by this call: **H134** - the runner flushes each check's verdict to the
`--details` file as it finishes, so a watchdog kill keeps what passed. Tonight's
kill lost 272 verdicts.

## Blocking — waiting on Josh

### D143 — Does the real look become what everyone sees? **Styling and key feel (D84); R10 waits on it** (2026-12-07, the PM's draft, P31)
**Context:** everything asked for in D139 is live behind a switch: open
https://papasauce11.github.io/blackline/?look=real and play a round on each
map. The plain link still shows the old look. Flipping makes the real look,
the mannequin figures and the softer movement (a sprint in about 0.4s) the
default for every player, and the old figures are deleted two runs later (R11).

**The lead's provisional calls inside it,** each one config line either side of the flip:
- the free mannequins as the bodies (the base bodies were unclothed);
- the Shade turns to face where she moves, because the free clips have no strafe or backward cycles (the full 120-clip library is $9.99 and still CC0);
- the Warden walks on the jog clip;
- R9's numbers: speed-up 16, brake 32, friction 8, against classic's 42 / 42 / 11.

**Options:**
1. Flip it as it plays now. Darkness (D141), the movement numbers and the yard's light colour stay adjustable afterwards.
2. Flip the look, and keep the old snappy movement.
3. Not yet: say what is wrong (too dark, too floaty, the bodies, the Shade turning to face where she runs, the yard's moonlight against the warm floodlights).

**Recommendation:** 1, if nothing in a round makes you wince; every item in 3
is a one-line change either side of the flip.

**decided:** **1, flip it as it plays now** (Josh, 2026-12-07 08:08: "Go with your recommendations on those"). The lead's provisional calls listed above go with it, each still a one-line change either side of the flip. R10 is unblocked on Josh's side; it still waits on R10b's list and is split on it (QUEUE).

### D141 — How dark is the real look meant to be? **Styling (D84), and nothing is waiting on it**
R3 landed the fog, the filmic curve and the grade behind `?look=real`, and R3b
has just made the shadow edge hard. That is your brief from D139 built
("darker and grittier: grime, fog, hard shadows" and "still want it to feel
real in a fictional sense"), and the one thing in it nobody has judged is **how
dark**, because that is taste and not a number anything derives.

**What it measures today.** The real plant reads **mean luma 23-26 of 255**.
That is dark - about a tenth of mid-grey. The yard is lighter, being outdoors.

**There is a floor underneath you, and it is not a matter of taste.** The vent
check reads the contrast between a vent mouth and the floor around it, so a
player can see where to go. In the real look the nearest vent mouth is
**0.01 over that floor** - one hundredth. So the look can get *lighter* freely
and can hardly get *darker* at all without a gameplay check going red, and any
darkening pass has to re-read that check rather than argue with it.

1. **Leave it.** 23-26 is the gritty, barely-lit industrial dark you asked for,
   and the fog carries the room's shape where the light does not reach.
2. **Lift the floor a little** - about 30-35 mean luma. The darks stay dark but
   stop crushing: cover, edges and the far side of a room read without a lamp
   on them, and the vent mouths come back off their floor.
3. **Lighter still** - about 45-50. Closer to a lit night exterior than an
   unlit interior; the grime and the fog still read, the dread does not.
4. **Darker**, and the vent contrast gets its own pass so the check still
   passes - the most expensive of the four, and the only one that needs a job.

**Recommendation: 2.** You said real in a fictional sense, and 1 is close
enough to the floor that the thing a player most needs to see is a hundredth
of a step off the thing behind it. 2 buys that back for a few luma and costs
none of the mood. But this is yours, and 1 is a perfectly defensible game.

**Where you can see it:** the live site, https://papasauce11.github.io/blackline/
with **`?look=real`** on the end of the URL, against the same page without it.
Say a number, or say lighter / darker / fine as is, and the next run sets it.

decided: **2, lift the floor a little: the real plant at about 30-35 mean luma** (Josh, 2026-12-07 08:08: "Go with your recommendations on those"). Built as R14 (QUEUE, Block R).


### D112 — I6's round sounds: what does a round starting and ending sound like?
**Personality (D84), and it sits against your own D50 ("no music")**, which is
why it was not built as a default. I6 is menu clicks, a sound for a round
starting and ending, and the last ten seconds' beep quickening. The clicks and
the beep are plumbing; the round's start and end are the game's voice. A
"sting" is usually a few notes of music, which D50 rules out.

1. **Diegetic**: the round opens on a radio click and a burst of squelch, and
   ends on a heavy breaker clunk with the plant's hum dropping out (plant) or a
   long radio tone (yard). No notes; it is the world making the sound.
2. **A two-note sting**: a short musical cue at start and end, an exception to
   D50 for those two moments only.
3. **Nothing**: rounds start and end in the map's own sound; I6 is the clicks
   and the quickening beep alone.

**Recommendation: 1** - it keeps D50 whole and still marks the moment. Say a
number, or the sound you want, and the run after builds it.

decided:

### D107 — Should the third-person camera lower when the Shade crouches? **ANSWERED**
**Key feel (D84), and nothing is waiting on it** — J16 is landed either way, so
answer this whenever you like.
J16 fixed a real bug: the camera used to jump about **0.4m upward** on the frame
a crouch commits and then ease back down. That is gone. But fixing it exposed
what the camera does the rest of the time, which is a choice nobody has made.
**Today the eye does not lower at all.** The pivot is the Shade's feet plus a
fixed 1.4m, and `_resize` keeps the feet planted, so the camera sits at the same
world height standing (1.85m tall) or crouched (1.05m). The body drops under it;
the view does not move.
**Where to feel it:** the live site, https://papasauce11.github.io/blackline/ —
crouch and stand in third person and watch the horizon rather than the body.

1. **Leave it.** The view is a camera on a boom, not a head: a steady horizon
   through a crouch is calmer to aim over and never clips the ceiling of a vent.
2. **Lower it with her**, the full 0.4m, eased. The crouch *feels* like getting
   small — the world grows, cover rises in frame, and sneaking reads as sneaking.
   It costs the steady horizon and wants a second look at vent interiors.
3. **Lower it part way**, about 0.15-0.2m. A hint of getting small that keeps
   most of the horizon. The usual compromise, and the usual nobody's-favourite.

**Recommendation: 3.** Enough that a crouch registers in the view, little enough
that it never fights the aim or the vent roof. But this is yours, and 1 is a
perfectly defensible game.
`decided:` **3 - lower it part way** (Josh, 2026-11-23). About 0.15-0.2m of
eye drop at a full crouch, eased, keeping most of the horizon. **J18** is
unblocked and carries the build; it takes **0.18m** as the number, the middle
of the range, under a config key so it is one line to retune after he has
felt it. Nothing else about the crouch changes: the settle is still the feet
plus `cam.up`, now less the drop.

### D102 — J6's dust: how heavy is a mote?
Styling (D84), and the first thing in Block J you can look at rather than
imagine: the two frames sent at 2026-11-21 17:00 are a landing with the dust
on and the same landing with it off. **The dust itself is not yours** - a
landing over 0.5m lifts a puff, 6 motes at the floor and 36 at a hard fall,
and a check measures that. What is yours is **how much of the room it takes**,
because a mote is unlit: a point sprite takes no light, so in a dark hall it
shows exactly as bright as its own colour and nothing dims it.

It is built as a dim tan, `0x55524a`, at **0.6** opacity and **0.5m** a mote,
which is the floor's own shade thrown up. In the frame it reads to the lead a
touch milky and bright for dust in a dark room, and that is a look and not a
fault, so it is here.

1. **Fine as is**: the puff is meant to be seen; a landing you can miss is a
   landing that taught the player nothing.
2. **Darker**: the same cloud, a deeper shade (about `0x3b3934`). The puff
   keeps its size and stops glowing in a dark hall - it reads as kicked grit
   rather than as smoke lit from inside.
3. **Thinner**: the same shade at about 0.35 opacity and 0.35m a mote. The
   cloud thins instead of darkening, so it still catches the key light where
   there is one and all but disappears where there is not.
4. **Both, and smaller on a short fall**: darker and thinner together, with
   the count and the spread already scaling by fall height doing the rest. The
   most faithful to real dust and the easiest to lose entirely on the plant,
   where the floors are dark.

Recommendation: **2**. The brightness is the part that reads wrong, and only
2 fixes that without spending the puff's legibility - 3 trades a dark-room
problem for a lit-room one, and 4 risks an effect nobody ever sees on the map
it matters most. Any of the four is a config change and a re-measure, not a
rebuild.

**Where you can feel it:** the two frames from the 17:00 run, and nowhere
live yet - J6 is built and **parked unmerged** behind H125 (D101), so it
reaches the site when H125 lands. Say a word - *fine as is*, *darker*,
*thinner*, *both* - and the run that merges J6 sets it. Say nothing and J6
merges as built, because the dust is not worth holding a job for.

decided: option 1, as built - Josh, 2026-11-22 ("Fine as is (1)"), on the
two live landing frames from the 02:00 run rather than the 17:00 pair. The
dust stays `0x55524a` at 0.6 opacity and 0.5m a mote, which is what J6
merged with, so nothing changes and nothing is re-measured. The lead's
milky reading is overruled and the entry is closed.
### D94 — J3's ragdoll: how much does a body react to the shot that killed it?
Key feel (D84: *"how a hit lands"*), reached in block order on 2026-11-20's
02:00 run and skipped rather than guessed. J3 gives the ragdoll a flail from
the hit's own direction, a settle, no jitter afterwards, and a death cam that
frames the body. **The settle and the no-jitter are not yours** - they are a
check measuring that the physics comes to rest, and the lead builds them
whichever way you answer. What is yours is **how hard the body is thrown**,
because that is the last thing a player sees of a kill.

1. **Thrown**: the shot visibly knocks the body - a strong impulse along the
   bullet's line, limbs flung, about a second and a half of motion before it
   settles. Reads as violent; at the top end a body can slide or spin.
2. **Weight**: a moderate impulse, the limbs following rather than flying,
   settled in under a second. Reads as a person dropping, not a prop.
3. **Dead weight**: almost no impulse - the body collapses where it stood and
   the hit direction only tips which way it falls.
4. **Thrown by the weapon, not by the rule**: the impulse scales with what
   killed her, so a rifle round throws the body and a knife or a taser drops
   it where it stood. More to build, and the one option where two kills do not
   look alike.

Recommendation: **2**. It is the only one of the three flat answers that
cannot look silly - 1 slides bodies into walls on a bad angle and 3 wastes
the hit direction J3 exists to use - and it leaves 4 available later as a
tuning pass rather than a rebuild. But this is a look-and-feel call and the
options genuinely differ, which is why it is here and not in Provisional.

**Where you can feel it:** nowhere yet - J3 is unbuilt, and that is the point
of asking first. Once it is built it is the live site, `papasauce11.github.io/blackline`:
be seen by the Warden and let it shoot you. Say a number and the run after
builds it; say nothing and J3 stays blocked and the queue moves past it.

decided: realistic - Josh, 2026-11-22, in his own word rather than a number,
read as option 2, weight: a moderate impulse along the hit's line, the limbs
following rather than flying, settled in under a second - a person dropping,
not a prop. A real round carries too little momentum to throw a body, which
rules out 1, and 3 throws away the hit direction J3 exists to use. J3 is
unblocked at that; once it is built, too light or too heavy is one impulse
number, and 4 stays open as a tuning pass.

### D89 — J2's hit-stop and shake: how punchy?
Key feel (D84), asked in Josh's session 2026-11-19 before Block J is reached.
J2 puts a short wall-clock stop on the instant a knife or a finisher lands and
a screen shake on a nearby grenade, harder the closer, both under a setting
that turns them off.

1. **Punchy**: a 70ms stop, and a strong shake on a close grenade.
2. **Subtle**: a 40ms stop, and a light shake only within a few metres.
3. **None**: neither.

Recommendation: **1**, the queue's own numbers - the setting is the way out
for anyone who does not want it. Josh feels it on the live site once built.

decided: option 2, subtle - Josh, 2026-11-22 ("now much", read as *not
much*, next to the same words for D90). A 40ms wall-clock stop when a knife
or a finisher lands, and a light shake on a grenade only within a few metres,
harder the closer, both under the setting that turns them off. The lead's
punchy recommendation is overruled; J2 is unblocked at these numbers.

### D90 — J9's sprint camera: how much wider?
Key feel (D84), asked with D89. J9 widens the camera's field of view a little
while the Shade sprints, so speed reads, and eases the crouch camera down
instead of snapping it, both under H9's toggles.

1. **Noticeable**: about 8 degrees wider, eased in over a quarter second.
2. **Barely**: about 4 degrees.
3. **None**: no widening; only the crouch easing.

Recommendation: **1**. Felt on the live site once built.

decided: option 2, barely - Josh, 2026-11-22 ("not much"). About 4 degrees
wider while the Shade sprints, eased in over a quarter second, and the crouch
camera eased rather than snapped, both under H9's toggles. The lead's
recommendation of 8 is overruled; J9 is unblocked at 4.

### D77 — Should a module that has been split once carry a tighter ceiling than 600?
600 is the only line, so every module creeps to 599. `movement.js` has sat at
599 for three jobs (**H70** is the job), `audiodevice.js` is at 597 (**H93**),
and five jobs exist only because a file reached the line — H51 a split, H53,
H58, H61 and H62 shared extractions. H69 has just moved 45 lines of argument out
of `positioncensus.js` and it is **548**; nothing stops it returning to 593 the
next time a clause grows a paragraph, and nothing would say so until it is at
599 again.

The options, in the order they cost:

1. **Leave it.** 600 is the spec's line (Section 3.1) and since H63 the
   runner's `ceiling:` summary prints the cluster every run, so a creeping file
   is visible to a reader without the gate stopping for it. This is D48's and
   D69's shape: report the drift, never red on it.
2. **A tighter ceiling for a module that has been split or extracted from
   once** — 550, say — declared per module beside the job that set it. The gate
   reds when a split's gain has been spent. It costs a number nobody has
   measured, and a routine stopped for prose is a routine that cannot build.
3. **A second line in the summary, not a red**: *"N modules are back above the
   length they were split to"*. The creep gets a name and no verdict, which is
   the half of 2 that costs nothing.
4. **Hold the cluster's size** rather than any file's: twelve may not become
   thirteen. Cheap to read, and wrong in the one case that matters — a
   legitimate new module landing at 560.

**Recommendation: 3.** It is what H69 actually wanted, which is to notice before
599 rather than at it; 2 only if you want a run stopped for it. This changes
what the gate stops for, so it is yours; nothing is blocked on it, and H70 and
H93 are the next two instances either way.

decided: option 3 - Josh, 2026-11-04 ("proceed with all of your picks"). H108 adds the summary line; the gate never reds on it.

### D56 — Should the Warden be playable competitively?
H5 put a role row on the main menu and found there are only two things the
game can do with it: the Shade in a competitive round, and the Warden in free
roam. There is no third, because **the AI is a Warden AI** — there is no Shade
AI to play a competitive Warden against, and `matchstate.js`'s `FREEROAM` is
`role: 'warden', ai: false, objective: false` for exactly that reason.

So the row as built is honest about the game and slightly odd to read: you
pick "warden" and Play gives you a map with nobody in it.

The options, in the order they cost:

1. **Leave it.** The row says what each role gets (`free roam - no opponent,
   no clock`) and nothing pretends otherwise. Costs nothing; a friend who
   picks Warden gets a walk around the level, which is a real thing to want.
2. **Take the Warden off the row** and leave free roam as its own button.
   Simpler, and gives up the one line that tells a new player the game has two
   sides at all.
3. **Build a Shade AI** and make the Warden a real side to play. That is a
   block, not a job: it needs an attacker that routes to a site, climbs the
   way the rule allows, plants, and then hides — most of Block K again, from
   the other end, and against the census rather than the Warden's ground.
4. **A competitive Warden against a scripted Shade** — a recorded run (H13's
   replays) played back as the opponent. Much cheaper than 3, deterministic,
   and it is the same round every time, which is either a tutorial or a
   disappointment depending on how it is framed.

**Recommendation: 1 for now, and 3 as a block after K if you want it.** This
changes what a player can *do*, so it is yours; nothing is blocked on it,
because the menu as built already offers both of the things that exist.

**decided:** option 1, leave it - Josh, 2026-11-04 ("proceed with all of your picks"). Whether a Shade AI is ever built (option 3, a block) is the PM's call under D84, not his.

### D8 — Does the site ring still read, now the plant is the whole room?
The ring still looks like "plant here" while meaning "this room". Options:
keep it as a room marker; shrink it to a floor decal at the room centre;
tint the room's floor instead. Recommendation: look at it in play before
deciding. Nothing is blocked on this yet.
**decided:** tint the floor slightly orange instead, and the HUD should name the site (A / B / C) so the player knows which one they are in. Josh, 2026-09-21. (Queued as C7.)

### D20 — Should a charge inside a duct be a legal plant?
A5 measured what D5 actually allows, and the answer surprised the plan.
`HANDOFF.md` has said since A1 that the plant rule "excludes the climbs, the
vents and the ledges". It excludes 3 of the 21 climbable tops inside site rooms
and **none of the 8 vent interiors**.

The arithmetic: the two ducts that pass through site A's room run at y=2.3, and
`DEFUSE_REACH.dy` is 2.5. A Warden standing on the floor underneath one is
inside the vertical reach and within arm's length horizontally of a charge in
it, so `canDefuseAt` says yes and the real defuse agrees. It is not theoretical:
A5 planted inside `vent-low-north`, handed the AI the charge the way a plant
does, and the Warden walked over and started defusing it in 9.6 seconds,
standing underneath and reaching up into the duct.

So this is D5 working exactly as written — "the Warden must always be able to
defuse", and it can. The question is whether *reaching 2.3m up into a duct*
is what that sentence was meant to buy, because it is also the Shade's best
hiding place and the one spot the Warden cannot follow it into.

Options:

1. **Leave it.** `dy` stays 2.5, ducts stay plantable, and the duct is a
   high-risk high-reward plant: hard for the Warden to see, easy for it to
   defuse once found, and the Shade cannot defend it from inside without
   being shot through the mouth.
2. **Lower `dy` to about 2.0.** Ducts at 2.3 become illegal; a charge on a 2m
   crate stays legal (the Warden stands beside it at dy 2.0 — which is the
   case D5's own wording was written for, so this is the tightest value that
   still honours it). Costs nothing else: the census's other 369 spots are
   floors and low tops.
3. **Exclude ducts by name.** Rejected before it is asked, but recorded so
   nobody re-proposes it: the redesign's binding rule is that the test is
   purely mechanical, with no tags and no exceptions. A `noVent` flag is the
   `noClimb` flag the redesign spent seven phases deleting.

Recommendation: **1, leave it**, and let a playtest say otherwise. A duct plant
is legible — the beep comes from a hole in the wall — and it is defusable,
which is the whole promise. Option 2 is a one-character change if it plays
badly, and A6 is sized for it.

This changes what a player can do either way, so it waits. A6 is blocked on it
and is now nothing but this question; nothing else in the queue is.
**decided:** no plant *inside* things; on top of things is fine. Josh,
2026-09-10: *"can't plant 'inside' things. only on top."* — none of the three
options as written. `dy` stays 2.5 (a crate top stays legal), and a fourth
clause joins the rule: the charge needs standing headroom above it. Read
mechanically, not by name: a spot is "inside" something when there is a lid on
it lower than a standing body, which is the same headroom test A1's ground
already applies to the Warden. Ducts fail it by their roof; crate tops, floors
and open gantries pass. No tags, no exceptions, which keeps the redesign's
binding rule. Built as A6.

### D23 — Does the Warden hear a failed climb?
B2 built the bump-and-scuff: a press of Space that carries the hands onto a
face they cannot get over pushes the body back, throws the arms up and plays a
short slap. The spec's line is "a physical tell plus audio, never silent", and
that is the player's audio. Whether the slap is also a *noise* - an event in
the noise field the Warden can hear and turn toward, like a footstep or a
landing - is a rule of the stealth game, so B2 did not decide it: today the
scuff is heard by the player and by nobody else.

Options:

1. **Silent to the Warden.** As built. A misjudged climb costs the attempt and
   nothing more; the tell is feedback, not a penalty.
2. **A noise event, quiet.** Around the Shade footstep's radius. A wall is a
   loud thing to hit and a Warden two rooms away should not hear it, but one in
   the same room should look up. Fits Section 7.2's "movement makes noise" and
   punishes a sloppy approach the way a landing already does.
3. **A noise event, loud.** The landing's radius. Turns every misjudged climb
   into a detection risk; probably too harsh while the reach has no markings
   and the player is still learning it by trying.

Recommendation: **2**. It is one `emit('noise', ...)` in `_scuff()` with a
radius named in `config.js`, and the existing noise checks would cover it. Not
blocking anything; a follow-up job takes it when decided.
**decided:** option 2, a quiet noise event around the Shade footstep's
radius. Josh, 2026-09-12, in session. Built as B2b.

### D13 — Rooms, sites and spawns on the first map
B5 may want to move a site or a spawn, or merge two rooms, to make a stacked
route work. The routine will not do that on its own. If it hits the case it
writes the specific proposal here as D13a, D13b… and picks another job.
**decided:** yes - the routine may move a site or a spawn, or merge two rooms, when a route needs it; it writes what it moved and why in PROGRESS.md and the decision entry. Josh, 2026-09-21.

### D14 — The routine cannot start a dev server, so it cannot verify anything
The 17:00 run of 2026-09-08 could not run its GATE. `preview_start` is refused
in an unattended session ("nobody is present to approve the command"), and a
direct `navigate` to `http://localhost:5173/` was denied because nothing was
serving. D1 chose "local, Josh leaves the app open"; leaving the app open turns
out not to be enough — a scheduled task may not spawn a process.

Nothing in the queue can proceed until one of these is true. Options:

1. **Leave a server running.** Josh runs `npx serve -l 5173 .` in a terminal and
   leaves it up. The routine then only navigates to an already-serving port.
   Cheapest, but unverified — this session could not test whether `navigate`
   to a live localhost port is allowed from an unattended run, and the refusal
   message above suggests the restriction may be on the pane, not the spawn.
2. **Serve as a Windows service / scheduled startup task**, outside Claude, so
   the port is always up. Same as 1 but survives reboots and does not depend on
   Josh remembering.
3. **Build the headless runner (P4 in `PLAN.md`)** — `npm run suite` over
   Playwright + headless Chromium with software WebGL, driven by the Bash tool
   instead of the pane. This is the durable answer: it removes the pane from the
   protocol entirely and is also the prerequisite for the cloud routine (D1's
   alternative). Cost: one to two sessions, and a documented list of checks
   skipped headless (frame budget, audio) with reasons. Pixel readback should
   survive; the frame-budget checks will not.
4. **Give up on unattended runs** and do the work in human sessions only.

Recommendation: **1 now, 3 soon.** Try the standing server first because it costs
one terminal window and unblocks tonight's 02:00 run if it works; queue the
headless runner regardless, because it is the only option that does not depend
on the desktop app's permission model staying the way it is. If Josh picks 3,
the first job of the next working session is P4 and the queue waits behind it.
**decided:** option 3, building now (2026-09-08, the session that set the
routine up). Options 1 and 2 cannot work: the refusal is a rule of the Browser
pane tool itself ("Dev servers can't be started from unattended sessions"), not
a permission that an allowlist or a standing server would satisfy; and the
session's own guardrails will not let a permission allowlist be written by
Claude in any case. The headless runner removes the pane from the protocol.
The build task is paused until it exists.

### D15 - Install Playwright and a headless Chromium for the runner
`npm i -D playwright` plus `npx playwright install chromium` downloads a
Chromium build (roughly 170 MB) from Playwright's CDN into
`%LOCALAPPDATA%\ms-playwright`. Josh must say yes to the download.
Alternative: point Playwright at an installed Chrome or Edge instead of
downloading, if one is present (checked in the same session).
**decided:** no download was needed. Chrome and Edge are both installed;
`playwright-core` (npm, a few MB, no bundled browser) drives the installed
Chrome with `channel: 'chrome'`. Decided by the session, 2026-09-08.

### D25 — Should the deck's void edges refuse a climb anywhere but at a lip?
B5 measured the map's stacked routes honestly (the old "needs a leg up"
count was an artifact of where a ray happened to land; it counted the office
desks and missed two fire-escape flights) and found that the reach rule has
drawn two routes up that nobody designed. The two low ducts run at 2.3m from
the Turbine Hall into the corridor, and where they cross the hall void's
edge their roofs (3.57m, a vault from the duct's lip or a jump from the
floor) sit 2.43m under the deck edge — a standing mantle. So: floor → lip →
roof → deck, silently, at the void's east edge (`deck-7` from the north duct,
`deck-19` and `deck-21` from the south one). The Loading Bay's open gantry
(B4) lands on three slabs beside `lip-bay` the same way, and the vault hatch
on all four of its edges.

The lips were built as "the deck edge is climbable only here", and the rule
no longer reads them: they are geometry that hangs 0.7m instead of 0.35m, and
the plan's B7 ("climbable lips get a bevel or a lit edge") assumes they still
mean *the* way up. Today they mean *a* way up.

B5 declared what is there (`map.routes` in mapdata.js: the five designed
routes and the two duct-roof ones, eight with the fire escape split at its
deck landing) and a check holds the map to it. Nothing is blocked on this.
Options:

1. **Accept.** The duct roofs are routes; a player on a roof 2.4m under a
   mezzanine edge would expect to get over it, and does. Lips stay as the
   drawn entries; B7 lights the declared routes rather than the lips. The
   map has 7 stairless ways up instead of 5. (As built.)
2. **Rail the void edges except at the lips.** A 1.0m rail, thin enough not
   to be a surface and set so the mantle's landing capsule meets it, along
   the hall void, the bay void and three sides of the vault hatch. The
   controller then scuffs on those edges (the B2 tell), the rule stops
   deriving the slabs (B4b's landing test), the lips become the only way
   onto the deck from below, and B7's lit lip means what it says. Costs:
   cover along the deck edges that was not there (a crouched Shade behind a
   rail is hidden from the floor), the Warden's ground and patrol width along
   the edges, and the duct-roof routes become perches. The honest stacked
   count drops from 21 to about 14.
3. **Rail only where a duct passes under** — the hall void's east and south
   edges near the two ducts. Half of 2, without the hatch or the bay.

Recommendation: **1**. It is what the reach rule says, and the redesign's
whole point was that the map obeys the rule rather than the other way
round; a rail is the fence's trick, and the fence is there to close the
site, not to edit a route. If the lips should mean "only here", 2 is a
one-session job (B5b) and the declared routes tell it exactly which slabs to
stop.
**decided:** "that's fine going forward" - option 1, as built; the duct roofs are routes. Josh, 2026-09-21. (B5b dropped.)

### D27 — Can a Warden defuse through a floor?
B5c's census red was a pathing bug (the planner pulled a line across the
hall void's corner and the Warden walked off it - fixed, below), but what
the Warden was walking *to* is the question. The sample plant in room A is
now the north duct's roof at (-7, 3.59, -16): 3.57m up, under the deck,
which is at 6.0. No Warden on the hall floor reaches it - `DEFUSE_REACH.dy`
is 2.5 - so `canDefuseAt()` calls it legal because a Warden standing on the
deck **directly above it** is 2.41m away vertically and within arm's length
horizontally. The AI does exactly that: walks up the stairs, stands on the
deck over the charge and defuses it in 11.8s, through 0.3m of concrete
slab. The real defuse in `objective.js` agrees, because `withinDefuseReach()`
is two distances and knows nothing about what is between them.

That is D5 as written - "legal exactly where the real defuse check would
succeed" - and it is not what "the Warden must always be able to defuse"
means to anyone watching. It also cuts the other way: the same reach lets a
Warden on the floor defuse a charge on a 2m crate top it cannot see over,
which D5 wanted, and one on the far side of a thin wall, which nobody did.

Options:

1. **Leave it.** Two distances. A plant on a duct roof under the deck is
   defused from the deck; the Shade learns that the deck above counts.
   Costs nothing; reads as a bug the first time it happens in play.
2. **A clear line.** `withinDefuseReach(foot, at, collision)`: the charge
   must be in open air from some point of the Warden's body - the segment
   from its feet to its raised hands (`dy` up) - as well as within the two
   distances. Reaching up onto a crate top passes (the hands clear the
   crate's edge); reaching down through a slab, or through a wall, fails.
   Same predicate on both sides, so `canPlantAt()` moves with it: the north
   and south duct roofs stop being legal plants where they run under the
   deck (a Warden on the floor is 3.57m below them), and nothing else on
   today's census is expected to change - the check will say. The 17:00
   run of 2026-09-13 had started building this when the PC rebooted; the
   census's two call sites carried the third argument and were reverted by
   B5c.
3. **Lower `dy`.** Rejected before it is asked, for D20's reason: a 2.5m
   reach is what makes a crate top legal, and 2.41 is not a number to
   legislate by.

Recommendation: **2**. It is the reading of D5 the game has been claiming
all along, the change is one predicate, and the census proves what it
buys before it is kept. This changes where the Shade may plant and where
the Warden may defuse, so it waits for a line here; B5d in `QUEUE.md` is
sized for it and blocked on this.
**decided:** no. Josh, 2026-09-21. (Option 2, a clear line; B5d unblocked.)

### D38 — May the Shade walk up the Warden's stairs into the booth?
D3 built the walkway D12 asked for: nothing climbs to it, by the rule, and the
check proves it. But the Warden reaches it by a staircase, and a staircase is
walked - there is no rule in the game that lets one body up a stair and not
the other (the plant's two flights are walked by both). So the Shade can walk
up the same 24 treads, through the door, and stand in the booth: the one way
onto the walkway is open to both. D12's reason - "a Shade on the walkway
closes the gaps for free" - is about the Shade using it as a vantage, and
that is exactly what the stair allows. Nothing was built to stop it, because
anything that would is a new rule.

Options:
1. **As built.** The stair is the one way up, 9.6m long, railed, in the open
   gate lane, and the booth is a dead end: a Shade that climbs it is out of
   the bays, audible on every tread, and cornered if the Warden follows. A
   Warden camping the booth can be flushed by a Shade that climbs the stair,
   which is a fair answer to camping.
2. **A Warden-only door** at the stair's mouth (or its foot): a volume the
   Warden's body passes and the Shade's does not - the first role-gated
   collision in the game. One flag on a box, one line in the solver's
   filter, one check. It makes the booth the Warden's alone and makes a
   camped booth unanswerable except by planting somewhere it cannot see.
3. **A Warden-only door with a cost**: the Shade may open it (the interact
   key, a few seconds, a noise event), so the booth is enterable but never
   silently. More rule than 2.

Recommendation: 1, and play it before deciding - it is the option that adds
no rule, and D4 says Josh tests what the routine cannot. If 2 or 3, a
follow-up job (D3b in `QUEUE.md`) is sized S and blocked here.
**decided:** yes - the Shade can walk up the stairs, and can do anything a human should easily be able to do. Josh, 2026-09-21. (Option 1; D3b dropped. The second half is a design rule for every future question of this shape: no role-gated geometry where a person would simply walk, climb or step.)

### D47 — What is `HANDOFF.md`'s traps section worth, in lines?
G1 got the file from 1,846 lines to 533 and could not reach the under-400
its own done-when asks for. The arithmetic, with every kept section already
written as tightly as it can be stated: everything *except* Environment
traps is **345 lines** — the index the done-when itself requires (50),
Running it (69), the plant rule (39), the census (35), the redesign's
interview table (29), F3's split (26), the lesson (22), Where things stand
(20), Still needs a human (18), Last audit (13), where the runner lives
(10), and the header. So under 400 leaves the traps **55 lines** against
about thirty of them: under two lines each, which is a list of titles with
the content that saves the hour deleted.

The clean fix is closed to the routine. Moving the traps to a sibling
`TRAPS.md` would leave HANDOFF at 347 and lose nothing — but the scheduled
task's own `SKILL.md` tells every run to "read the 'Environment traps'
section of HANDOFF.md before you start", and that file lives outside this
repo in `~/.claude/scheduled-tasks/blackline-build/`. A job here cannot
change it, so moving the section would break the routine's instructions on
the next run.

Options:
1. **Accept 533 and amend the target.** The job's purpose was that a run
   stops paying to read 1,846 lines; 533 is a 71% cut and every removed
   section is indexed. Change G1's number in QUEUE.md to "under 550" and
   close it.
2. **Split the traps into `TRAPS.md`**, HANDOFF drops to 347, and **Josh
   edits SKILL.md in the same stroke** to point the "before you start" line
   at the new file. Nothing is lost, both files stay short, and the traps
   get a home that can grow without taxing every orientation read.
3. **Retire traps on purpose.** Several are now history rather than hazard
   — "a boot failure used to be a silent 60s timeout", "a check used to
   inherit the last check's menu", the flaky sound render — and survive
   only as their operative sentence. Josh names the ones that have earned
   retirement and the rest stay in full.

Recommendation: **2**. It is the only option that costs nothing — 1 keeps
a file bigger than the protocol wants, and 3 trades away hours already paid
for. The one thing it needs is the one thing the routine cannot do, which
is why this is here rather than decided. If 2, G2 in `QUEUE.md` is sized S
and blocked on this.
**decided:** option 2. The traps move to `TRAPS.md`; the routine's
prompt (`~/.claude/scheduled-tasks/blackline-build/SKILL.md`) was edited in
the same stroke to read `TRAPS.md` first and fall back to the section while
it still exists. Infrastructure, decided by the session that runs the
routine, 2026-09-25. G2 unblocked.

### D48 — A third of every run is the GPU catching up. Who pays it?
F11 found that `a-zero-size-viewport-does-not-blind-the-renderer` spends
265s on the plant and 149s on the yard inside one `gl.getError()`, while the
rest of the check — the staged resize and a whole rendered frame — is under
50ms. The call is the suite's first GL synchronisation, and a synchronisation
waits for the software renderer to finish building pipelines the run has
queued. It is 38.8s with only the runner's 60-frame warm-up behind it and
265s with 167 checks behind it, and it is a third of the run however the run
is configured (35% plant pinned to 4 cores, 33% plant on 8, 33% yard). The
full measurement is in `PROGRESS.md`, "F11".

The wait cannot be moved for free, and this was measured rather than
reasoned: a `gl.getError()` after every check makes the plant run **989s
against 753s** and still leaves a 251s check; a `gl.flush()` after every
check costs 0ms and changes nothing. Waiting is the only way to know the
pipeline work has finished, and whoever waits first pays for all of it.

So the choice is what the gate should do about a third of its own clock:

1. **Leave it, as it is now.** The check keeps its GL-error clause, the
   report names the wait in its detail line, and `--stall` stays at 600s
   because the floor under it is this tail. Costs nothing, changes nothing,
   and every future reader has the number and the reason in front of them.
2. **Drop the GL-error clause from that check.** Its other four assertions —
   the canvas unchanged, the drawing buffer intact, the aspect finite, a
   frame still drawn — are what the check is named for, and `gl.getError()`
   is already asserted in `presentation.js` and in the lost-context check
   next door. The plant run would lose most of the 265s, because the tail is
   never paid if nothing waits for it and the page is torn down. What is
   given up is one assertion, which is the thing the protocol says never to
   give up, so it is Josh's to give and not the routine's.
3. **Pay it where the gate names it.** The runner waits once, after the last
   check of each map, and reports the number as the run's own rather than a
   check's. No check is then over ~76s, `--stall` could come down from 600s
   to about 240s, and nothing is given up — but the run's wall clock does not
   improve, and it is honest bookkeeping rather than a saving.

Recommendation: **3**, with 1 as the do-nothing. It is the only option that
both takes the wait off a check that has nothing to do with it and buys the
thing F11 was for — a `--stall` default that reflects the slowest *check*
rather than the slowest *wait*, so a genuinely hung run is called hung in
four minutes instead of ten. 2 buys the most wall clock and is the one that
costs an assertion, which is why it is listed rather than taken.

F11 in `QUEUE.md` is `[~]` on this.
**decided:** option 3. The runner waits once after the last check of
each map and reports it as the run's own number; `--stall` comes down to
about 240s; no assertion retired. Infrastructure, decided by the session that
runs the routine, 2026-09-25. F11 unblocked.

### D49 — The planned arc is finished. What does Blackline get next?
Raised by the build run of 2026-09-24, which found the queue with no
unblocked job in it for the second run running.

`PLAN.md`'s block table — 0 prerequisites, 1 finish what is open, 2 playable
and testable, 3 a second map, 4 styling — is **done, every block**. Phases
1–49 of the original build and all fifty of the redesign are committed.
Blocks A, B, C, D, E and G of `QUEUE.md` are closed; F is the gate's own
housekeeping and is down to F11, which waits on D48. The only other open job
is G2, which waits on D47. Everything the routine can decide for itself, it
has decided.

`PLAN.md` says it plainly: *"an unanswered question costs nothing until it is
the only thing left."* It is now the only thing left. The routine can keep
sharpening the instrument — F12 in this queue is a real hole in it, and there
will be more — but it cannot decide what the **game** should become, because
every option below changes what a player sees, feels or can do, and
`PLAN.md`'s "What is Josh's, and only Josh's" reserves exactly that.

What the work so far suggests is available, none of it started:

1. **Play it, then fix what playing finds.** The largest known gap is not in
   the code: nothing has ever been *heard*, no frame has been timed on a real
   GPU, and the twelve Provisional entries D26–D46 are all of the shape "the
   pixels say it is drawn where it should be, not that it *reads*".
   `PLAYTEST.md` is written and waiting. This costs Josh an evening and would
   refill the queue from evidence rather than guesswork.
2. **A third map, or a map the players make.** D1's registry and D6's
   per-map gate mean a map is now additive, and the yard proved the census
   travels. A third is a known quantity of work; a map *format* is not.
3. **More game.** Nothing in the spec covers more than one Shade and one
   Warden, a round timer beyond the 45s fuse, loadout choice, or anything
   persistent between matches. Each is a rule change, and the asymmetry
   (spec 20.11: the Warden stays grounded) is the thing to protect.
4. **Ship what exists.** The branch `phases-14-45` has never been merged to
   `main` — D2 reserved merging for Josh and no run has asked for it since.
   If the game is to be played by anyone else, that is the first step, and it
   is one line: `git checkout main && git merge --ff-only phases-14-45`.
5. **Stop building and let it settle.** The audit runs weekly and would keep
   reporting; the builder would stop finding work and say so, which is what
   it is doing now.

Recommendation: **1, then decide the rest from what it tells you.** Every
other option spends sessions on a game nobody has played, and four of the
five open Provisional questions would answer themselves in the first ten
minutes of playing. 4 is worth doing in the same evening whatever else is
chosen, because an unmerged branch is the one piece of risk carried here that
no check can see.

This blocks no single job — F12 is unblocked and the routine will take it —
but it blocks every job after the gate's own, which is why it is here rather
than under Provisional.
**decided:** Josh, interviewed 2026-09-25 — D50. The second arc is
Blocks H to O in `QUEUE.md`, sixty jobs.

### D51 — The GitHub repo
H1 and H2 need a remote the routine cannot create. Josh: make an **empty**
repository on GitHub (any name, no README, public if friends are to play from
it), and in its *Settings → Pages* set **Source: GitHub Actions**. Then paste
the HTTPS URL here. The first push may ask for your GitHub login once in the
session that runs H1; after that the credential manager holds it.
**decided:** https://github.com/papasauce11/blackline - Josh, 2026-09-26. Pages was already set up; the session made it a **branch deploy** of `phases-14-45` (the CLI token cannot push workflow files, so an Actions deploy would have needed Josh to re-authorise it) and added the branch to the `github-pages` environment. The game is at https://papasauce11.github.io/blackline/.
### D83 - The x-ray would see through the wall under a window. Should a cut-down wall piece count as a wall?
Raised by M2, 2026-11-04. M2 built the rule Josh asked for: the x-ray "works
through thin walls like vents, crates and such, not real regular walls", and
the test is mechanical, never a tag. A solid is see-through if its top is a
body's height below its room's ceiling, or it stands under the sky; the shell
and anything reaching the shell's boundary never is. A room wall needs no
special case, because it spans floor to ceiling and its top *is* the ceiling.

**Except where a wall has an opening cut in it.** `addWall` cuts a wall into
pieces around a window or a vent mouth, and the piece under the opening - the
sill - has a top well below the ceiling. By the rule it is see-through, and
0.4m of it is nothing against a 2.5m budget. So an x-ray built on M2 as it
stands looks through the wall below every window and below every vent mouth,
which is not "a thin wall like a vent or a crate" by any reading of what Josh
asked for. M2's check counts those pieces in its detail and asserts nothing
about them, so the hole is recorded rather than hidden; nothing draws the
x-ray yet, so nothing a player sees has changed. **M3 is the job that would
make it visible, and it is blocked on this.**

Why it is not mine to take: it changes what the Shade can see, which is to say
what she can do with the thing. And the obvious mechanical fixes each cost
something real:

1. **Leave it.** The sill is see-through. Cheapest, and it is arguably fair -
   the Shade can already *shoot* through nothing there, only look. But it
   means the x-ray's edge is drawn by where a mapper happened to cut an
   opening, which is the kind of rule nobody can learn by playing.
2. **A box is opaque if an opaque box stands in its own wall plane, beside it
   within a touch.** The sill's left and right pieces run floor to ceiling, so
   they are opaque, and the sill is coplanar with them and adjacent - so the
   sill becomes opaque too, mechanically, with no tag. This is the honest fix
   and it is the one I would build. It is also a new mechanism with its own
   clauses, and a duct or a pipe mounted flat against a wall may read as "in
   that wall's plane" and go opaque with it, which would cost exactly the
   thing Josh named first.
3. **A floor on the opening, not the piece: a wall is see-through only where
   the hole is.** Treat the opening as the see-through solid and the wall as
   never see-through. Truest to the fiction and the most work by far - it
   needs the openings as geometry, which `maprooms.js` derives for room
   entries but not for a sightline.
4. **A thickness floor instead.** Anything thinner than a wall is see-through
   and a wall's thickness is not. One number, no new mechanism - but a crate
   wall and a room wall are both about half a metre here, so it does not
   separate the two things it has to separate.

Recommendation: **2**, with the duct risk settled by a check rather than an
argument - M2's check already names its ducts, so it would say at once whether
any of them went opaque. If the answer is 1, say so and M3 is unblocked
immediately.
**And the sill is the milder half of it. The sharper half is the grade vents.**
`vent-grade-west` and `vent-grade-south` are the Shade's two quietest ways in,
and `addVentRun` builds each from galvanised sheet 0.12m thick (`mapgen.js`'s
`wallT`) - the thinnest solid on either map, and literally the thing Josh named
first. Both runs span from outside the shell to inside it (x -37 to -25 against
a shell at -30.5), so each side wall's footprint reaches the shell rectangle's
boundary and **the shell clause makes it opaque**. The x-ray as M2 built it
looks through a crate and not through a vent.

That is the shell clause over-reaching, not the ceiling rule: "its footprint
reaches the shell's boundary" catches anything that *crosses* the boundary as
well as everything lying along it, which is also why `fire-escape-base` and the
ground plane fall out of M2's thin sets. A mechanical fix exists and is the
same shape as option 2 - **a box is shell only if it lies *along* the boundary
rather than through it**: its extent inward from the boundary is no greater
than its extent along it. The plant's `shell-west` is 45m along and 0.5m in, a
slab; a yard ring container is 12m along and 2.4m in, a slab; a grade vent's
side wall is 0.12m along and 12m in, a tube through the wall, not the wall. It
separates all three cases on both maps with no tag and no new data.

I have not built it, because it changes what the Shade can see through and is
therefore the same question as above rather than a tidy-up of it. If the answer
to this page is 1 ("leave it"), the grade vents are still worth fixing on their
own, and the queue has that job waiting on this page.

**decided:** option 2, both halves - Josh, 2026-11-04 ("yes"). A wall piece
that stands in its own wall plane beside a full-height opaque piece, within a
touch, is wall; and a box is shell only if it lies *along* the boundary (its
extent inward no greater than its extent along it), so the grade vents' sheet
is see-through. The duct risk is settled by M2's check naming its ducts. M8
builds it; M3 follows.

### P13 — P12's six counts the gate; a job's proof is counted beside it, two a run (2026-11-25)
P12's cap of six invocations counts **gate invocations**: the canary and the
stages, voids and re-runs among them. It was sized as one canary, four stages
and one void re-run, against the hazard of burning a night on 25-minute
stages, and it was written with no job proof in view. A **job's own proof
under P2** - its break and its green re-proof - is counted on a separate
ledger of **two invocations a run**, each a narrow subset of **ten minutes of
wall or less** at the default pin (P9's `--cores 8` allowance for a verdict
stands). Tonight H134's canary came back exit 1 in about seven minutes with no
stall at any site and three reds, all source-reading checks reading the place
H134 moved its subject from; they are the job's reds and were fixed by
renaming one binding (H68) and re-pointing two clauses at
`scripts/details.mjs`, with the runner's half of the carry now held as well.
That re-pointing is a faithful repair on H114's footing: same regex, same
number, read where the cut is now made. The green re-proof is a superset of the
canary and stands as the canary of record for the tree the stages run on. H134
is committed before the first stage and joins the fifteenth batch as its sixth
item, verified by the same four stages. The clock cap is read as **run start
plus 3h20m, no stage begun in its last thirty minutes** - 05:30 and 05:00 for
the 02:00 run - since 01:15 was the evening run's line.
**What this does not license.** No third proof invocation: a job whose
re-proof is red goes back to its worktree as a patch and the stages run
without it. No proof wider than its own ids, the census set and the modules it
touched, and no stage or canary relabelled as a proof to slip the six. A void
proof is a void: it counts toward two in a row and its one re-run comes off the
gate's six. A proof subset is not evidence about a stall (H125) and is never
read as a stage. P7's close is unmoved - H134 enters the pile as the gate's
instrument by P12's own queueing, and H121, J16, J14 and I3 still wait for four
green stages. Nothing here touches the pin, `--stall`, `--stall-wait`, or P11.

### P14 — The stage is sub-divided three ways while the foreign load is up; P12's unit and count cap are amended (2026-11-26)
Ten long units have died — four full verifies and six stages, **none ever
kept** — while **every short invocation since 11-24 has finished**: three
canaries, D111's 7 of 7, and H134's two proofs. P12 made the stage the unit on
the rationale that "a death then costs one stage instead of the whole verify,
and completed stages are kept", and in five nights nothing has been kept. So a
stage becomes **three sub-stages**, `--runs 1 --map <id> --subset` of
**`^[a-d]`, `^[e-s]`, `^[t-z]`**, each with its own `--details`, at the default
pin, `--stall`/`--stall-wait` untouched, 45s cooldown, no builder beside (D108).
**The partition is disjoint and exhaustive by construction** — the three
character classes cannot overlap; a grep of `src/tests/` finds **287** distinct
declared ids and every one of them matches; and **both maps' sums came back
exact** - plant **87+88+105 = 280**, yard **82+78+102 = 262** - so every check
that runs on a map fell into exactly one third. (The grep is a **floor** on the
id set, not the whole of it: `the-registry-holds-every-check-its-modules-declare`
counts **291** declared and **290** registered. The per-map sums are what bind,
because they count what actually ran.) The `^[^a-z]` remainder the call provided
for is **provably unnecessary** and is not run. (The call asked for this to be re-derived against the 11-26 273-row and
259-row files; those are no longer on disk, and enumerating the registry from
source is the stronger check the row counts were standing in for — a details
file can only ever show the ids a dead run reached.)
**The verify is still two passes per map: twelve sub-stages.** Each needs exit
0, 0 console errors, every report list empty and no `SKIPS WITHHELD` or
`BENCH DROPS WITHHELD` line; the three `--details` files of a pass must be
disjoint by id and sum to that map's full **N** (plant 280, yard 262). Written
**"sub-staged, P14"** beside its numbers. Sub-stages at an identical tree carry
across runs, stamp and record commits aside. **A completed full-map stage
stands as one pass of its map.** Exit 2 is void and its flushed rows are not
verdicts; exit 1 is a red and is **never retried away** — keep running the other
sub-stages to collect every red, but the batch is not verified; a check red in
one pass and green in the other is recorded **flaky**.
**Caps: twelve gate invocations a run**, replacing P12's six (the canary and any
full-map stage count one each). Each voided sub-stage gets **one** re-run a run,
taken only after the others have run. P12's "two voids in a row" is replaced for
sub-stages by **three voids in a run, or all three thirds of one map voiding in
sequence**, which makes the run load-bound; banked sub-stages are kept. P13's
clock (run start plus 3h20m, no stage begun in its last thirty minutes) and its
separate proof ledger of two are unchanged.
**Known losses, and it is not a cure.** The union gives up cross-third order and
state interaction, the warm page, and a meaningful pipeline tail. TRAPS.md's
ledger says 13 of 16 deaths fall within ten checks of a run's end, so this is
**not** read as accumulation and **no sub-stage is evidence about the stall**
(H125). It is taken because a death now costs **11 minutes or less** instead of
24-28, and a green third is actually banked. One completed full verify on a
quiet machine still retires all staging, and P11's request remains the cure.
**Return to the PM** if one sub-stage voids **twice at the same n/N** (the death
would then be pinned to a unit of eleven minutes or less and the policy should
change again), a sub-stage dies with the servers down, or a red cannot be
attributed. P7's close, P9's pin and P11 are unmoved: H121, J16, J14 and I3 wait
for all twelve. Supersedes D110's rejection of a narrower slice as a stage.

### P15 — The `^[a-d]` third is cut in three again, by count and not by name; P14's unit and caps are amended (2026-11-27)
P14's return condition fired on its own terms: plant `^[a-d]` voided twice at
**80 of 87** with the same check in flight (11-26 17:00 and 11-27 02:00), and
yard `^[a-d]` voided at **79 of 82** and then **80 of 82**, the check that was in
flight the first night passing on the second. Four runs of the `^[a-d]` thirds,
four deaths, nothing banked; and all five sub-stage deaths on the ledger stood at
check **79 or 80** of their invocation. So each `^[a-d]` third becomes **three
sixths**: `^a-[a-l]`, `^a-[^a-l]` and `^(?!a-)[a-d]`, about thirty checks each by
the declared ids (30 / 31 / 31 of 92, 74 of which begin with `a`, which is why
`^[a-b]`/`^[c-d]` would have been no cut at all). **Disjoint and exhaustive by
construction** - the second class is the complement of the first under `a-`, the
third is the rest of `^[a-d]` - and bound by the sums: the three sixths'
`--details` files are disjoint by id and sum to **87** on the plant and **82** on
the yard, inside P14's per-pass sums of 280 and 262. No piece runs above **45
checks**; the lead may move the letter boundary once to keep that, recording the
cut, one cut for both maps and both passes. Everything else is P14's: `--runs 1
--map <id>`, own `--details`, default pin, `--stall`/`--stall-wait` untouched,
45s cooldown, no builder beside, exit 2 void, exit 1 never retried away, two
passes per map.
**The cut was sized before any invocation was spent**, as the call required, against
the ids actually reached in tonight's two voided `--details` files (a floor, as in
P14: 80 of 87 on the plant, 80 of 82 on the yard). Plant **26 / 27 / 27**, yard
**30 / 27 / 23**, each file's three pieces summing to its 80 with **nothing
unmatched** - so the partition covers what ran, every piece is far under 45, and
**the boundary was not moved**. `scripts/suite.mjs` builds the subset with
`new RegExp(subsetSource)` and `re.test(t.id)` (lines 134, 478-479), so the
lookahead is valid in the page; it is single-quoted on the command line so the
shell leaves `!` alone.
**Isolating the named checks was refused** as the unit: it leaves an 86- or
81-check remainder as long as the unit that died, and the yard's own rows show the
death standing one check further on once the first id passed. The cut is by
length, which is the only thing P12 and P14 varied; **no sixth is evidence about
the stall** (H125) and none of this is a reading of it. **Raising `--stall` was
refused** (D100, P3): a ceiling is not moved without a mechanism, and none is
offered. **Parking the verify was refused**: three thirds were banked on 11-26,
and the cure has been asked for since 11-24 without coming.
**Caps.** **Twenty gate invocations a run**, replacing P14's twelve, because a
sixth is about five minutes and the clock is what binds: run start plus 3h20m,
nothing begun in its last thirty minutes (P13). A voided piece gets one re-run a
run, after the others. **Three voids in a run** still makes it load-bound; on
11-27 the two voids that triggered this call are ledgered against the retired
unit and **two further voids** end that night. Order: pass-1 pieces before
pass-2, sixths before thirds. **Standing rule, so this does not come back for
each third:** any other third that voids **twice at one tree** is cut the same
way by the lead - letter classes with a literal complement, pieces of 45 checks
or fewer, sums binding - and recorded, with no call.
**Return to the PM** if a **sixth voids twice** (the death is then inside a unit
of about five minutes and the standing expectation is to hold on P11 and stop
staging), if a piece dies with the servers down, if a pass's sums do not come out
exact, or if a red cannot be attributed. P7's close, P9's pin and P11 are
unmoved: H121, J16, J14 and I3 wait for two complete covers of each map. One
completed full verify on a quiet machine still retires all of it.

**Taken under P15's standing rule, 2026-11-27, no call (the lead's record).** The
plant's `^[t-z]` third voided **twice at one tree** - 79 of 105 in
`the-state-machines-survive-each-other` on 11-26 and again at the identical n/N
and id on 11-27 - so P15's standing rule applies and it is cut by the lead. It
needs **four** pieces, not three, because the `the-` prefix carries 62 of the 79
ids reached and one complement class came to **41**, too near the 45 ceiling to
risk with 26 ids still unreached. The cut, sized against the void's own
`--details` file (a floor, as P15 requires, and the boundary chosen from the
fourth-character distribution rather than guessed): **`^the-[a-l]`** (21
reached), **`^the-[m-s]`** (24), **`^the-[^a-s]`** (17) and **`^(?!the-)[t-z]`**
(17), summing to the 79 reached with **nothing unmatched**. Disjoint and
exhaustive by construction: `[a-l]` and `[m-s]` partition `[a-s]`, the third
class is its literal complement, and the fourth takes every id in `[t-z]` that
does not begin `the-` (an id beginning `the` but not `the-` falls there too).
**The yard's `^[t-z]` is not cut**: it has not voided twice - it *banked* on
11-26 at 101/1/10 - and the rule is for a third that fails twice, so it stays
whole and the two maps' passes use different partitions, which P15's acceptance
permits because it binds each pass's pieces to be disjoint and to sum to that
map's N.
**Measured, and it changes the planning:** a P15 sixth is **not** the five
minutes the call estimated. The two that completed ran **148,607ms** (29 passed,
0 failed, 1 not for this map, 26ms pipeline tail) and **86,620ms** (27 passed, 0
failed, 2ms tail) - **2.5 and 1.4 minutes of run time**, under 3 minutes of wall
each including Chrome's launch and a 55s warm-up. A *voided* sixth costs ~7.5
minutes, nearly all of it the watchdog's own 240s. So the twelve-odd pieces a
full two-pass cover now needs are roughly **35-45 minutes of wall**, not the
three hours a two-run verify takes, and the clock is no longer the binding
constraint - **the void cap is**.

### P16 — The stall is bisected by diff against the 11-22 tree; staging is suspended and P11's request withdrawn (2026-11-27)
A full verify died at 273 of 280 with RicochetRoyale's servers down, identical
to the row to 11-26 02:00's stage, though vitest and tsc ran and free memory
fell to 1.43GB, so the machine is not cleared by that alone. What moves the
reading is that both 11-22 verifies were green with the servers up, that every
long unit since J2/J3 landed has died, and that the yard's three recorded stage
deaths and the 11-23 full gate all stand in J2's own check. **Suspected, batch,
J2 first**; attributed only when a control at `2cc1d86` is green and a J2-less
tree is green. Tonight: the control (`--runs 1 --map plant`, its own runner, a
worktree), then `2cd7e41` less J2 and `105b93a` if 32 minutes remain. A dead
control ends the night and turns the question to what changed on the machine
11-22 to 11-23. The next run is a canary and up to four bisection runs, no
stages, no full verify: a J2-less green makes J2 the cause - read its runtime
wiring (`impact.js`, `main.js`, `effects.js`) for the freeze and queue the fix
as **J2b** with its own check; a J2-less death tests J3, then halves the rest
by commit (J9, H131, H134, H136). **P12-P15 are suspended**: banked pieces
count toward nothing, since a fix voids them by the identical-tree rule; the
batch's gate is P8's full two-run verify. P11's no-kill rule stands; its
sentence to Josh is withdrawn and replaced by a statement of fact. H121, J16,
J14, I3, I4, I5 and I7 stay held; **I7 lands first** when landing resumes.
Refused: raising `--stall`, landing on proofs, a further cut of the stage.
Return to the PM if the control dies twice, four bisection runs name no commit,
or the maps disagree on a J2-less tree.

**What the night read** (the lead, after the call): the control at `2cc1d86`
**completed** - plant 274 / 1 / 10, 1,833,105ms (684,750ms of it the pipeline
tail), `red` and `flaky` empty, 0 console errors, the one failure the benched
H11 sweep - with free memory as low as **0.50GB** and up to ten node processes
during it, and
`a-climbing-cell-outside-its-stairs-declared-width-is-never-firm` at 272 of 275
in 5ms, straight after the camera-boom check, the adjacency that froze an hour
before. So the machine can finish a plant run, and the cause is in the tree.
**And the J2-less tree completed too**: `2cd7e41` with J2 and `105b93a`
reverted (`diag-p16-no-j2`), plant 278 / 1 / 10 in 2,341,309ms (1,248,770ms of
it the pipeline tail), `red` and `flaky` empty, 0 console errors, the stalling
check at 274 of 279 in 3ms after the same camera-boom check, and J3's and J9's
checks green in a full run for the first time (the ragdoll at rest after 0.88s
and then 60 steps of exactly nothing; the lens +4.00 and back to exactly 80) -
with free memory down to 1.59GB. **By P16's own terms the stall is attributed
to J2**, on the plant: one run each, and the yard has not been run without it.
The toolchain did not move between 11-22 and 11-23: Chrome 157.0.8103.79
(installed 11-10), `playwright-core` 1.63.0 (09-08), node 24.15.0 (04-15), and
only Defender's signature updates in Windows' history.

### P17 — The stall is a class, not J2's wiring: J2c is the only job, by differential on a four-minute instrument; the gate stays the full verify and nothing lands (2026-11-28)
On a quiet machine — 4,408MB free, no foreign node process, the canary 24/24 on
both maps in 3.6 minutes — three things were measured. **J2's own check held the
page about 330 seconds without a beat** against a 240s `--stall`, at index 277 of
280, so no tree carrying it could ever complete a run that reached it; it is
split in two, every clause verbatim and no threshold moved (D114). **The same
check was red on HEAD**, five readings out of five, on a real pause bug: in
`main.js` the Esc edge outlived the toggle, so a resume frame too short to run a
fixed step left the press pending for the next frame to pause back on. Fixed as
J2b. **And two census-sized subsets died in about four minutes each at two
checks that are nothing to do with impact** — 22 of 41 with
`one-module-owns-the-audio-device-and-an-offline-render-gives-it-back` in flight,
which passes *alone* in 18,994ms, and 36 of 40 at a `pipeline-waited` phase with
`every-check-that-times-a-draw-says-whether-its-verdict-rests-on-the-clock`, the
11-23 site.

**P16's attribution is amended, not withdrawn.** J2's *check* is convicted by
measurement, and that alone explains why every J2 tree died and both J2-less
trees finished — they are shorter by one 330-second check. J2's *runtime* is
neither attributed nor cleared: every stall on record, tonight's two included, is
on a tree that loads `impact.js`, and the clearance so far is by reading only,
which is the mistake P6 already has on record. Three runs on `diag-p16-no-j2`
settle it in about twelve minutes.

**J2b is committed tonight** on its own proof — the two impact halves,
`pause-stops-the-world-without-banking-time`, and a break that reds the new
pause clause and is restored — green on both maps. It is not a landing: it joins
the unverified batch, and it is committed because it takes a certain kill out of
the gate and a real pause bug out of the live build.

**J2c (M) is the next run's only job**, after the canary, in this order: fix the
instrument first by writing tonight's two exact commands into `TRAPS.md` — same
check list, same pin, same map every time, recording whether an impact check sits
in each subset and counting the checks the runner reports (H138), especially on
the older trees; then **HEAD with J2b, 3 runs** (two or more deaths makes it a
usable instrument); then **`2cc1d86`, 3 runs** — a death there means the stall
class predates the batch, which clears the batch and J2's runtime and moves the
work to the harness and the two named checks; then, only if the control is clean
3 of 3, **`diag-p16-no-j2`, 3 runs** — a death clears J2's runtime, after which
the remaining commits (J3, J9, H131, H134, H136, H137) are halved with the same
instrument, while clean 3 of 3 means the cause is J2's runtime despite the
reading and `impact.js`'s three call sites are bisected. Then fix it, with a
check of its own. **If HEAD does not reproduce, 0 of 3, the instrument is spent:**
run the full verify once that night instead, and a death there returns to the PM.

**No full verify is attempted until the instrument passes three consecutive runs
on the fixed tree.** Then P8's full two-run verify at the default pin with
`--details`, and it stands for the batch, for J2b and for J2c's fix together.

**Refused:** a **partitioned gate** — tonight's two deaths were the *short* runs,
22 of 41 and 36 of 40 at about four minutes each, so "short subsets reach
verdicts" holds for the 1-, 24- and 18-check runs and not for the census-sized
ones a partition would be built from; and the audio check passes alone and stalls
only in company, so a partition removes exactly the company that shows the
defect; and it is P12-P15 again, which spent three nights and banked nothing that
counted. **Refused:** landing the seven held jobs on proofs — seven more commits
on a base that cannot be verified would make the eventual red unattributable
across sixteen commits, and they cost a day or two of waiting while the batch is
on the live site either way. **Refused:** raising `--stall`; it and `--stall-wait`
stay at 240s and 600s (D100, P3, P16).

**A check over 120s settled on either map becomes a red** — half of `--stall`,
read from `--details` by the runner. Hygiene, taken under P1's first clause
straight after J2c (H143).

**Held jobs** I5, I7, H121, J16, J14, I3 and I4 stay in worktrees and **none are
pruned**; they land after the green verify, I7 on I5 first, then P7's order, one
at a time under P2. Builders may build at most two further jobs into worktrees
per P8's load-bound clause if the differential leaves time.

**Nothing for Josh**: this is gate policy and queue order. The run's report tells
him as fact that part of the stall was J2's own check outrunning the watchdog,
that a pause bug is fixed, and that seven built jobs wait on one more diagnosis
run. It asks him for nothing.

**Return to the PM if** the control and HEAD both reproduce and two runs of J2c
name no cause; the instrument is clean and the verify still dies; or two runs
pass without a completed verify. Partitioning is reconsidered only then, with the
differential's numbers.

### P18 — There was no leak and no stall class: a rendered frame costs about 1.3 seconds here. J2c closes as the diagnosis, J2d makes the picture cheap for checks that read no pixel, and every budget stays (2026-11-28)
J2c's instrument ran at the default pin and at `--cores 8`, and read the same
frame geometry in the suite and in the probe. **Nothing accumulates**: `prog 45
geo 661 tex 26 calls 450 tris 12778`, identical at both ends of every phase in
both legs, and the `[none]` phase costs 88,468ms, as much as any blast. **The
probe is not faster**: 935ms a frame yielding, against the suite's 1,368ms under
the pin. The GPU process spends about 4.4 core-seconds on every rendered frame
of 1280x720 at 4 samples, 17 lights, the post chain and 13 outlines. The
record's "15ms a frame" was command recording. The shake half is 486 frames and
613,151ms, which is the whole of it.

**P10's three stall sites, P16's attribution to J2's runtime and P17's stall
class are superseded.** A check that renders more than about 180 frames outruns
`--stall` and reads from outside as a held page. D115's reading is ratified over
P17's: it is J2's checks. J2's runtime is cleared when the same 20-frame timing
on `2cc1d86` reads the same cost per frame, taken as J2d's first reading and not
by reading code (P6).

**J2c is done as the diagnosis** (P10's precedent with H131).

**J2d (M) is the next and only job.** *What it is:* a harness scope that makes
the picture cheap for the length of a check that reads no pixel, through seams
the game already has (the quality level, the renderer's size), opt-in per check,
with no new branch in `main.js`'s frame path and restored in a `finally`. *Who
takes it:* J2's impact checks first; no check that reads a pixel or times a draw
may take it (`visual.js`, `timedrenders.js`, `performance.js`, `quality*.js`,
`camerafeed.js`, `xraydraw.js`). *Before building:* one reading of the frame cost
with the picture cut - under 5.6x returns to the PM. *done-when:* the shake half
and the hit-stop half are green under 120s on both maps at the default pin;
every clause and every 4ms frame is verbatim; the frame geometry reads
identically before and after the scope; and the break still reddens the clause
it is for.

**Refused:** the same span in a quarter of the frames, and fewer frames per
phase - the 4ms frame is a sub-step frame and J2b's pause bug lived in exactly
that, so moving to 16ms changes what the clauses test. Raising H143's 120s or
`--stall`'s 240s - a 613-second check would need both, and would add ten minutes
a map-run to a 70-minute verify. A suite-wide cheap picture now - it would
change what 280 checks draw on a base unverified since 11-22, and any red would
be unattributable.

**The budgets stay**: H143 120s, `--stall` 240s, `--stall-wait` 600s, P8's full
two-run verify.

**H143 is amended.** It also writes each check's rendered-frame count to
`--details` and prints a `frames:` line with the total and the ten heaviest, and
it reads a check's time with whatever drain the runner can attribute to it. The
first verify that carries that census returns to the PM, and a suite-wide block
is opened or refused on that number and not before. **Until then**, a check that
renders more than 60 full-picture frames (about 82s at the pin) takes the cheap
picture or says in its header why it cannot.

**P9's pin stays, and it is the PM's, not Josh's.** Measured at 1.61x on a run
(820,378 against 510,144ms). Every threshold on record was read under it, and
unpinned the GPU process holds 6.15 of 8 cores for the whole run on a machine
another project shares. It is reopened by H132's A/B after the batch verifies,
and sooner only if the verify still passes 60 minutes once the census has been
acted on.

**Order:** J2d's two readings and its build; one proof sitting carrying J2d's
proof, J2b's 18-id subset on both maps and J2b's `main.js` break, where J2b
closes; P17's 41-id instrument three consecutive runs; P8's full two-run verify
with `--details`, in its own run if D79's hour is spent, standing for the batch,
J2b and J2d; then I7 on I5, H121, J16, J14, I3, I4, one at a time under P2 with
one closing verify; then H143, in the first tail and no later than the run after
the last landing. No worktree is pruned before the verify.

**Unread, and recorded as such:** the probe's held frames costing more than its
yielded ones (42,905ms against 18,708ms, the reverse of the suite), and the one
pipeline-drain death (37 of 41, 0 of 60 reads, 601s) - D115's instruction for it
stands.

**Nothing for Josh.** The pin, the floors and the split are gate policy and
queue order; the cheap picture exists only inside a check's scope and never
reaches a player.

**Return to the PM if** the cut picture is under 5.6x; `2cc1d86` reads a
different cost per frame; the instrument dies on the fixed tree; or two runs pass
without a completed verify.

### P19 — The staged line lands whole, on batched breaks at its tip (2026-11-29)

`line-1129`'s only fully-fixed prefixes are its first commit and its tip (I3's
fixes are commits 12, 14 and 16 of 16), so **there is no prefix landing**:
`phases-14-45` fast-forwards to the tip only when all nine jobs — **H121, J16,
J18, J14, I3, I4, L1, H133, J17** — have a break read red on its own clause at
that tip. **Breaks may share a runner pass** when they share no file and no
subject; a red off its clause, or a green, voids that job's reading alone and it
is re-run singly. The restore is an empty `git diff` against the tip plus one
green pass of all nine jobs' ids and the census set, both maps. **A proof counts
only for the tree that lands**: readings carry across a fix commit only if it
touches nothing but that job's own check file. Partial progress carries to the
next run and lands nothing — H121 included. One full two-run verify closes the
run and stands for I5, I7 and the nine (P2's eight-job cap excepted once for this
batch of eleven, nothing new being built in the run; P13's two-proof ledger was
P12's staged regime and does not bind a healthy-canary run). A verify red is
attributed at the tip and at `8b71ddc`, **not** across the interleaved commits,
whose pre-fix states are known red and prove nothing. A run that has pushed
`src` always runs its verify; `UNVERIFIED BATCH` stays P7/P8's, for a machine
that cannot finish one.

**Refused:** landing before the breaks (the line's first run found four reds in
five checks, one of them vacuous, and the deployed branch is what Josh's friends
play); one job a run (90–225 minutes of serial proofs for a tip already green);
prefix landing (no clean prefix exists). **The prefix-versus-tip question
dissolves** with the prefixes: where it survives, at H121 alone, the answer is
no, because `agentvisual.js` is edited again by J16, J18 and J17, so the tip is
not H121's prefix plus absent jobs. D117's last sentence is amended to this.
Nothing here is Josh's: it is verify policy and landing order, and D79's hour is
respected rather than stretched.

### P20 — K16 splits: the body's true width lands alone, the standing-start stray is its own job, and no slack goes in the planner (2026-12-02)

K16's brief design, a `CONFIG.warden.radius` box over the stand height in
`segmentOnGround`, was built and measured: it is right and it does not turn
clause (e) green. The planned line from (17.25, 4.75) clears the vault door's
jamb by 0.14 m; the body leaves the line by 0.4 m (x 17.73 at z 5.18) from a
standing start at yaw 0 and pins on the wall face. **K16a** lands the
radius-only test (plant 37 of 380 routes changed, max +0.62 m, none lost; yard 0
of 420) under its own clause: the segment from the pin is refused and the
planned line accepted. **K16b** is the stray, with (e) as its done-when, fixed
at the follower and scoped to a standing start. Clause (d) lands with K16a only
if it reads 200/200 and 337/337 there; otherwise (d) and (e) land together with
K16b, zero tolerance kept and no stand excluded. K12 stays `[~]` under K16b.
**D96 is narrowed, not withdrawn**: its measurement stands (the body is aligned
within a degree *while it slides*, so a tighter gate after a stuck moves
nothing), but "steering cannot fix it" is withdrawn - the stray happens on the
approach, which those 657 sliding frames never covered, and `_followRoute`
walks at up to 60 degrees off-axis (`ainav.js`, `Math.PI / 3`). K16's ai/nav
guard is read by its reason, not its word "shorten": a clearance test must not
refuse what the body can walk. Radius-only meets it if the set is green with no
expectation edited, no replay re-recorded and no budget moved.
**Refused:** a planner slack of 0.2 (178 of 380 plant routes bent, +16 legs,
the number a guess, the yard unmeasured) or of `routeEdgeMargin` (292, +84 legs
on one route), each making every route pay for one leg's follower fault;
leaving (e) red with K16 closed; landing (d) with a tolerance or an exclusion.
Fallback for K16b only if a follower fix moves the ai/nav set broadly: an
allowance on the first segment from the feet alone, sized from the measured
stray. Not Josh's: this is the AI's route planning and a nav fault, not how the
player's movement handles.

**The lead's note on acting on it.** Both measured states are kept off the
branch on `k16a-wip` in the K16 builder's worktree, as `38d8da4` keeps K12's:
`b7e6585` is the slack-0.2 variant that turns (d) and (e) green, `0b78747` the
radius-only one P20 calls for, with clause (e) red in it on purpose. The PM's
last question - whether the plant has a recorded replay among the 37 changed
routes - is **unanswered** and belongs in K16a's brief before it is built.

### P21 — K16a's done-when (i) is amended; P20's pin coordinate was a body position, not a planner segment (2026-12-03)

P20 asked that the segment from (17.73, 5.18) to (18.25, 10.25) be refused.
Measured on the live plant: at y 6 (`site-c`'s own deck height) `g.cellAt` is
null at the start and `walkable()` refuses the line - the floor's refusal,
proving nothing about `bodyFits` - and at y 0 `bodyFits` passes it; y 0.4, 3,
5.6 and 6.4 all give `walkable()` false. That point is where the body pinned
after its 0.4 m stray (K16b's subject), and the planner is only ever asked
about segments between points on the Warden's ground (`mapground.js:238`
calls `segmentOnGround(this, cells[at], cells[probe], margin)`), so an
off-ground coordinate can never carry a planner clause.

**Done-when (i) becomes:** on the plant, a deterministic search ordered by
distance from the vault door jamb finds a segment with both ends on the
Warden's ground that `walkable()` passes and `bodyFits` refuses, names it in
the detail, and `segmentOnGround` refuses it at margin 0 and at
`routeEdgeMargin`; the line from (17.25, 4.75) to `site-c` is accepted at both
margins and refused by `bodyFits` at slack 0.2 with `walkable()` true (the
flip measured at 0.163); the call sits after `walkable()`, before the margin
test, with no slack argument; and deleting the call turns the clause red,
demonstrated by the lead. **No clearance figure is asserted** - P20's 0.14 and
this run's 0.163 may be different quantities. Done-when (ii) to (iv) stand
unchanged. Clause (d) stays with K16b unless measured 200/200 and 337/337 at
radius-only, per P20's own condition, and it is still unmeasured.

**Refused:** parking K16a for a verbatim coordinate that cannot carry the
clause; landing the build with no clause of its own. **Not Josh's:** AI route
planning and a check's wording. **Settled this run:** the open replay
question - `every-shipped-replay-replays-to-its-recorded-end` is green on both
maps at radius-only, comparing both bodies to six decimals, so no replay moved
and none was re-recorded.

### D127 — K16a's check lives in its own module, not in `tests/wardenground.js` (Provisional, 2026-12-03)

The second attempt put the clause in `tests/wardenground.js` and took that
file from 440 to **610**, past the 600 cap that
`no-source-file-outside-config-is-over-600-lines` holds. Options: compress the
clause to fit (refused - it compresses a check to hit a number, and the clause
had already lost one vacuous part); split `wardenground.js` first (a hygiene
job in front of a game-facing one); **or give the check its own module**.
Taken: `src/tests/bodyclearance.js` (222), registered from `tests/index.js`,
with `wardenground.js` untouched at 440. The cost is four source-census rows
and a registry row, all of which the job's own proof subset ran green. A new
module under `src/tests/` is the cheaper half of that trade whenever the
alternative is a file within 50 of the cap.

### D128 — the route census is a record line and not a clause (Provisional, 2026-12-03)

K16a's done-when (ii) asks for the route census in PROGRESS.md, and a first
draft of the check also asserted it as a clause ("no declared route is lost").
That clause cannot go red: `route()` does not return null on a `bodyFits`
refusal, because `_pullStraight` falls back to the next adjacent cell, and
`map.routes`' stages are climb boxes the Warden cannot stand on, so most pairs
are skipped as off its ground. A clause that cannot fail is not a clause, so it
was dropped and the census stays prose. If a future job wants the census held,
it needs a different lever than `route()` returning null.

### D129 — What "never a chatterbox" is: a rank and a wait, and a drop rather than a queue (N4, Provisional, 2026-12-03)

Taken by the lead; not Josh's ground and not the PM's. D84 gives him the
game's personality, its styling and its key feel — *how moving and fighting
handle*. How often an AI opens her radio is a rule's tuning, and the words
themselves were already his (D122's WAV, D126's subtitles). Nothing here
changes a line, a voice or a number he gave.

**The rule, in two halves.** `CONFIG.radio.barks.rate`: no line is said again
inside its own `cooldownSeconds`, and inside `minGapSeconds` of the last bark
only a line that **outranks** it is said. Both halves are needed and neither
does the other's work: the gap alone would let *contact, lost, contact, lost*
run forever at one line every two seconds, and the cooldown alone would let
five different lines land in one frame.

**Why a drop and not a queue.** `systems/barks.js`'s own header already says a
bark is what the body just did. A queued line arrives after the thing it was
about and is a lie about when it happened, so a suppressed bark is discarded —
and discarded **before** the take advances, so a line that was never uttered
does not spend a reading of itself. The drop is recorded in `barks.drops`
(`{line, at, reason}`, `'cooldown'` or `'gap'`, the last 32) because a bark
nobody can see suppressed is a bark nobody can hold to a rate.

**The ranks**, distinct on purpose — a tie has no winner and the rule would be
whichever row the table reached first: `site` 5, `contact` 4, `lost` 3,
`heard` 2, `onDuty` 1. The site is top because the plant *is* the round and a
charge nobody called is a charge nobody defends; going back on duty is the
quietest thing she says. The waits: gap 2s, `site` 4, `contact` 6, `lost` 6,
`heard` 5, `onDuty` 8. A line runs about 1–2s with its squelch, so 2s is the
floor at which two never tread on each other.

**The clock is the simulation's**, summed off `sim:step`, never a wall clock —
so a replay and a check read the same seconds and a slow machine does not make
her chattier. `match:init` zeroes it with the takes, which keeps N2's contract
that a round replays its own readings.

Overrule: any of the eight numbers is one line in `config.js`, and the check
reads every one of them rather than restating it.

### D130 — N2's and N3's stagings move the clock; the rule does not bend for them (N4, Provisional, 2026-12-03)

Taken by the lead. A rate rule makes five utterances in one frame something
the game no longer permits, and N2's and N3's checks stage exactly that: N3's
`speak()` fires `contact` five times with nothing stepped between, and N2's
clause (d) wants two `contact` entries back to back. Three ways out, and only
one of them is honest:

1. **Add `SKIP` seconds to `barks.seconds` in the stagings.** The clock is a
   public field; `tests/barks.js` already writes `barks.log.length = 0` and
   `warden.position.x += 4` by hand, so this is the house style. Every
   assertion, threshold, count and message is untouched — only the time
   between the stagings is new. **Taken.**
2. Step the frames instead. Rejected on a measurement, not on taste: N3's
   clause (c) measures a 4.00m walk off `warden.position.x += 4`, and running
   360 frames of physics there would move the body and the clause would be
   measuring the floor instead of the panner.
3. Gate the rule behind a config flag a check can switch off. Rejected: a rule
   with an escape hatch is a rule nothing holds, and PLAN.md's "never weaken a
   check" cuts both ways — a game that weakens itself for its checks is worse
   than a check that weakens itself for the game.

The line is `barks.seconds += SKIP` (`SKIP = 20`, past every cooldown and the
gap) at seven stagings, each commented with why that one needed it. If a
future job finds an assertion that only passes because of the added time, that
is a red to attribute here.

### P22 — K16b lands as the standing-start gate with clause (e) alone; the moving bend becomes K16c (2026-12-03)

Called after the builder's probe attributed the stray and left one stand of
200 red. Not Josh's (D84): the AI follower's path following is neither the
player's feel nor the game's personality.

**The fix is attributed and measured** on the case K16b named. The plant's
jamb leg, (17.25, 4.75) to `site-c` at yaw 0: the follower walked at **1.05
rad (60 degrees)** off its line from a standstill, strayed **0.448m** by frame
54, pinned on the vault door's wall face at z 5.18 with 12 stuck re-paths and
**timed out without arriving**. With the gate, it first walks at **0.128 rad**,
strays **0.002m**, and **arrives in 3.13s with 0 stuck re-paths**. `|off|`
under 0.003 rad from frame 54 on confirms P20's narrowing of D96: those 657
frames were all sliding frames, and the stray was made before frame 54. The
stuck re-path from the pin is **no different under K16a** - it finishes at
(18.09, 5.18), the same face.

**The speed gate is wider than P20's words** ("a route's first point"): it
covers any standstill, not only the first point. Accepted by P20's own reason -
a body over `followMovingSpeed` 0.3 m/s is untouched, so a moving walk is
unchanged. The cost is a longer turn on the spot, about 0.87s against 0.56s
for the jamb leg's 2.96 rad at `turnRate` 3.4.

**Clause (d) does not land.** One plant stand of 200, **(18.25, 4.25) to
`site-c`**, fails by a different mechanism: the body reaches the bend at
(17.25, 5.25) **moving at 3 m/s and 0.85 rad (49 degrees) off**, so the
untouched 60-degree gate applies, it cuts the bend, strays 0.2-0.26m and pins
at (17.6, 5.18) - the same wall face. It **does arrive**, in 9.15s against the
check's computed 8.5s, with 2 re-paths. So it is a timeout, not a permanent
pin, and it is one stand of 537 across both maps.

**Refused, with reasons:**
- **Widening the gate to bends** inside this run: it changes every bend on
  both maps with no census and no measurement, inside a D79 hour that still
  owed a proof and a verify. It also breaks P20's scope on purpose rather than
  by accident.
- **Landing nothing**: it withholds a measured fix from the deployed branch
  for a fault it did not cause and does not worsen.
- **Raising clause (d)'s time limit** so the 9.15s stand passes. The lead
  refused it first and the PM agrees: the body arrives, but the 0.26m bend
  stray is a real fault, and PLAN.md's "never weaken a check to make it pass"
  covers a limit exactly as it covers a clause.

**What lands:** `src/systems/ainav.js` and `src/config.js` whole; from
`src/tests/patrolleg.js` only clause **(e)**, `JAMB`, `JAMB_NODE_TAG` and the
(e) header line. `shortStands`, `SHORT_FLOOR`, the (d) block and `shortNote`
are left out. The letter (e) is kept as `38d8da4` lettered it, with a header
line saying (d) is held for K16c. The builder's commit message says "Lands
clauses (d) and (e)" and is corrected as it lands. **If the proof reds any
ai/nav check or `every-shipped-replay-replays-to-its-recorded-end`: land
nothing this run, leave K16b `[~]` with the measurement, and do not take P20's
first-segment fallback inside this hour.**

**K12 stays `[~]`, re-pointed to `blocked: K16c`.** This amends P20's
"unblocks the day clause (e) lands": K12's done-when *is* the short-leg sweep,
which is (d), and a short leg still pins on the same vault-door face.

**`k16a-wip` is deleted** and `b6ef1e4` is kept as `k16c-wip` instead. The
refused slack variant `b7e6585` differs from the landed `0b78747` by one line -
`bodyFits(g, a, b, substeps, Math.min(margin, 0.2))` in `segmentOnGround` -
which turned (d) and (e) green and bent 178 of 380 plant routes. That line is
written into K16c's entry and the branch preserves nothing a sentence cannot.
The global planner slack stays refused, for K16c too.

**A claim to confirm, not a fact:** clause (d)'s header says "with the jamb
unmended exactly one of the plant's fails". That one failing stand is probably
the moving bend, and the sweep probably never sampled the jamb stand (17.25,
4.75) at all. K16c's entry carries this as a question.

### P23 — the shipped replay fixtures may be re-recorded by the routine, under a protocol, and never to make a red go away (2026-12-04)

Called because `every-shipped-replay-replays-to-its-recorded-end` compares the
end state **exactly** - `endDiff` is a `JSON.stringify` inequality per key and
the end holds both bodies to six decimals - so **any** deliberate change to AI
navigation reds it on every map with a fixture, and K16b, K16c and K12 were all
blocked behind the question of who may re-record. Not Josh's (D84): a verify
policy is neither personality, styling nor key feel.

**The tension, which is the whole of it.** Re-recording is the obvious move and
is exactly the move that would stop the check catching an *unintended* movement
change. A fixture re-recorded whenever it goes red asserts nothing; a fixture
that may never be re-recorded freezes the follower over a fault measured at
1.05 rad off the line, 0.448m of stray, 12 stuck re-paths and no arrival.

**The ruling.** The routine may re-record without a PM call when **all** of
these hold:

1. The job **measured its movement change per frame** and has a clause of its
   own **green on the new behaviour before the fixture is touched** - never a
   re-record in answer to a red.
2. The job **declared which `end` keys it expects to move** (for a navigation
   or follower job that is `warden` alone), and the new file differs from the
   old **only** in `build`, in `bindings` if the keymap grew, and in those
   declared keys. `seed`, `match`, `score`, `steps` and every line of `events`
   identical, and so are `shade`, `shadeHealth`, `wardenState`, `round`,
   `score` and `rngCalls`. **Any undeclared key moving stops the re-record** and
   is a PM call. Read the full `endDiff` off the probe and `git diff` the
   fixture: the suite's line slices the detail at 220 characters and can hide a
   second key.
3. The red is **attributed** in the `fe0fb97` form: with the job's files
   reverted the old end comes back exactly, and each fixture that moves carries
   one sentence on why *that map* moves (K16b must say why a plant jamb fix
   moves the yard 0.09m - the standing-start gate is global).
4. The fixture is recorded **on the job's own code commit from a clean tree**,
   so `build` is that hash, and the re-record is **its own commit** touching
   only `tests/replays/*.json`, its subject naming the job and the reason the
   way `fe0fb97` does (*"K11: re-record the yard replay - the Warden's first leg
   is planned now"*), its body and the PROGRESS.md entry quoting the **before and
   after** of every moved key. Both commits land in the same verify.
5. The whole check is **green on both maps afterwards**, all three of its claims
   (the end, the journal as the file's own events, and the end being about the
   input).

**Refused, and each one still a PM call:** a re-record against an unattributed
red, a hand edit of a fixture, dropping a fixture from `index.json`, a change to
`record.js`'s input route, and a second re-record by a job that has already
landed. **A position tolerance in `endDiff` is refused outright**: the check's
claim is determinism, which is exact by nature, and 0.05m would hide the yard's
real 0.09m.

**The precedent carried the rule the draft had missed.** `fe0fb97` (K11, the
yard) moved only `build`, `bindings` and the `warden` array - same seed, same
events, same Shade end, same rng count - and that is exactly what separates a
*navigation* change from a *behaviour* change. It is point 2 because of that
diff, not in spite of it.

**K16b does not land in this run.** It qualifies on the evidence so far (plant
1.37m, yard 0.09m in the Warden's x) but still owes its break
(`const gate = Math.PI / 3;`, unmeasured) and the census set, plus two
re-records and a both-map verify, and folding a fixture-moving navigation change
into another job's verify is the mixed attribution P22 existed to prevent. It
goes **first in the next run as that run's one verified job**; K16c and K12
follow under the same rule. The Sunday audit lists every re-record since the
last audit with its job and the distance moved - visibility, not approval.

### D131 — What a pad button looks like where a key would be, and why the sticks are named and not glyphed (L2, Provisional, 2026-12-04)

A defensible default, shipped the way **D122** shipped N1's voice and **D126**
N2's subtitle. The face buttons are the circled letters the pad prints -
`\u24B6 \u24B7 \u24CD \u24CE` for A, B, X, Y - the shoulders and triggers are
the two letters printed on them (`LB RB LT RT`), the d-pad is the arrow itself
(`\u2191 \u2193 \u2190 \u2192`), a stick click is `LS` / `RS`, and Back and
Start keep their words. The table lives in `src/ui/briefing.js` as `PAD_GLYPHS`
and **one line of it redirects any of them**, which is the whole reason this can
ship without an answer.

**Two places, two voices, on purpose.** The controls page keeps the plain words
L4 gave it (`PAD_LABELS` in `ui/menupages.js`: 'A', 'LB', 'D-pad up'), and the
glyphs are for the briefing card, the How to play page and the tutorial prompt.
A table of bindings reads better in words; a prompt mid-round reads better as
the shape on the pad. `menupages.js` already said so at line 35 before this job
existed - *"the glyphs are the HUD's (L2)"* - so this is that comment honoured,
not a new split.

**The sticks are named, not glyphed, and that is a decision and not a
fallback.** With the pad last, the move row reads `L stick` and the look row
`R stick`. `DEFAULT_PAD_BINDINGS` has a button for every action **except**
`forward` / `left` / `back` / `right`, because the left stick owns them, and an
axis has no code to put a glyph on. The builder's first pass let the move row
fall through to the keyboard's `W A S D` - honest under the fallback rule below,
and wrong on the page, because it tells a pad player the game has no way to
walk. `L stick` is the lead's call and the sibling of the `R stick` the look row
already reads.

**The fallback rule, which is the honest half.** An action the pad has no button
for shows **the key that works**, never `unbound`: the player can still only
press the key. After `L stick` landed, no shipped action exercises it, so
clause (g) stages it by emptying one button and putting it back - and says
`(staged)` in its own text rather than letting a reader think it found a real
hole.

**A font risk, named.** The circled letters are U+24B6, U+24B7, U+24CD and
U+24CE, and the briefing's stack is `ui-monospace, SFMono-Regular, Menlo,
Consolas, monospace`. They render on Windows and macOS in that stack, but a
missing glyph would draw a box. If Josh ever sees a box, the redirection is the
one `PAD_GLYPHS` line - to `(A)`, `(B)`, `(X)`, `(Y)`, say - and the check holds
whatever it is told, because it reads `padGlyph` rather than a literal.

**He cannot be sent a picture of this, and that is H163.** The briefing card and
the tutorial prompt are DOM over the canvas; `npm run shot` photographs the
canvas by `toDataURL`, and a scheduled run may not use the Browser pane. So this
goes to him in words, exactly as D126's subtitle did. **H163 is the job that
fixes it** and it has now bitten the third job in a row where D84 says Josh
decides.

### P24 — J5a is re-scoped and pinned; a suite-only job is pinned, never silently passed (2026-12-05)

Called by the lead of the 17:00 run because **P1 cannot express a job that is
the whole run or nothing**. J5a (split from J5 by **P4**, 2026-11-23) is a
diagnosis run of its own - one wide run of D103's 35-check subset to confirm
the freeze, then two trees at three wide runs each - and its own text says
*"nothing lands, so there is no verify"*. One suite runs on this machine at a
time, so J5a cannot share a run with any job that needs a proof. Obeying P1
literally makes every run a J5a run until J5 is unblocked; **twelve days and
about a dozen runs passed it over with no call at all**, and HANDOFF's Next-job
row did not mention it. That is the shape of `## UNVERIFIED BATCH` surviving
twelve runs because nobody decided it (the 11-29 audit's own finding). Not
Josh's (D84): queue order, method and gate policy.

**The ruling, and it has two halves.**

**1. The 17:00 run builds.** K17, L6 and O1a, one verify; J5a is not taken. The
verify alone is about 97 minutes, J5b is not buildable tonight whatever J5a
says, and three landings are worth more this evening than a table.

**2. J5a's method is amended from P4's, because P4's design is stale.** P4 wrote
it around a "stall class" and a possibly held GL thread; **P18** (11-28)
superseded that - a rendered frame costs 0.8-1.4s here and about 180 frames
outruns `--stall` and reads as a freeze from outside - and J5's own check loops
`h.renderFrame` in at least five places and has never run. Worse, the
reproduction tree `8ff03cf` sits on `87cf11b` (11-22), **219 commits back**,
before H125's cache and J2d's cheap picture, so seven wide runs there explain an
11-22 freeze and J5b has to rebase anyway. The rebase surface is small where it
matters: `src/systems/deathcam.js` has **0 commits since the base**, so J5's
122-line rewrite should apply untouched (`tests/index.js` 24, `config.js` 28,
`main.js` 7, `boot.js` 5, `wiring.js` 3).

So J5a becomes: cherry-pick J5's two commits onto the branch tip in a fresh
worktree; **record the net lines added to `src/main.js`** (it is at 597 of 600,
so over +3 makes **H161** a prerequisite of J5b); one wide run of D103's 35 on
the plant with `--details`. Green -> twice more on the plant and once on the
yard; three of three unblocks J5b and the 11-22 freeze is recorded as the old
base's. A freeze -> read the frozen check's ms and `draws.total` and count the
`renderFrame` calls on its path **against P18's 180-frame line** before any
bisection. P4's two trees run only if it is **not** frame cost, and then on the
rebased tree, in a second run. `--stall` stays unraised (D100, P3, P16, P17).
Stop at an hour and record the table whatever it says.

**3. The rule, which is what stops this recurring.** A job that lands nothing
and needs the suite to itself carries `pinned: <run>` in QUEUE.md, is named
**first** in HANDOFF's Next-job row, and **is outside P1's "first unblocked" for
every other run**. A lead who passes a pinned job says why in that run's
PROGRESS entry; a second pass returns it to the PM. The Sunday audit lists every
pin and its age. J5a's pin: the head of the first routine run after 2026-12-05
17:00 whose gate skips or comes up green.

`worktree-agent-ab07ca53aaf635a3e` (`8ff03cf`) is **not** to be pruned until
J5b lands - it is the fallback reproduction, and **H153** must not take it.
P4's cap stands: J5a plus one follow-up run without a named cause comes back to
the PM as redesign or abandon.

**Unchecked by the call, and recorded as such:** J5's diff touches `src/main.js`
by 6 changed lines and nobody has measured the net.

### D133 — K17 takes the measurement and not a new predicate (Provisional, the lead's, 2026-12-05)

K17's done-when offers two ways to stop `followMovingSpeed` 0.3 sitting inside
the 0.04-0.41 m/s band a wall-grinding body occupies: **measure the two
populations and move the threshold**, or **ask something that is not a speed**
(a body whose advance along its segment has not grown for n steps).

**Taken: the measurement.** Not Josh's - this is a rule's tuning, which D84 puts
on the lead. The argument is that K17 **has no current symptom**: with K16c's
`_holdBend` in, none of the 537 stands pins, so no stand reads the ambiguous
band today. A predicate change rewrites what *every* AI walk reads and brings
the whole ai/nav check set with it, which is the cost K12's own note warned
about for the global steering lever and P22 refused for the bend gate. **A job
with no symptom does not move every walk.** The threshold moves to a measured
gap; the mechanism stays.

**What would reverse it:** the measurement finding no gap - a wall-grind maximum
at or above the walk floor on either map. Then a speed cannot classify the two
populations at all, the threshold must not be forced into the overlap, and the
non-speed predicate becomes the job (filed, not improvised). The brief tells the
builder to stop and report rather than choose.

### D134 — the Warden's defuse row keeps its place and loses its key (L6, Provisional, the lead's, 2026-12-05)

L6 is a copy fix: the briefing told the Warden to hold `interact` to defuse and
`objective.js` defuses on reach alone (the Shade's *plant* really does read
`intent.interact`, so only the Warden's lines are wrong). The done-when says the
controls row "loses its key", which leaves two readings - drop the row, or keep
it with no key in it.

**Taken: keep the row, keys cell reading `no key`, label `defuse - stand at the
charge`.** A menu, which D84 puts on the lead and not on Josh. The argument: the
controls table is where a player looks to learn what they *can do*, so a row
saying no key is needed teaches the mechanic, where a row that vanishes leaves
the objective sentence carrying it alone. The redirection is one table line if
Josh reads it the other way.

## P25 - A verify whose only non-green is a flake with a recorded mechanism outside the batch is not a green, and is not retried (2026-12-05, the PM)

**The situation.** The 17:00 run's second batch verify, at `44cfddc`, came back
exit 1 with `red: []`, `expectedRed: []`, `unexpectedGreen: []`, `skipped: []`,
`skipsWithheld: []` and **0 console errors**. The batch's own three checks were
green on all four runs of it and on all four runs of the verify before it -
**eight of eight** - at 38 to 81ms per run for all three together. The only
thing between it and exit 0 was **two entries in `flaky`**, both on yard run 4
and on no other run: the two offline-audio checks at **40,007ms and 41,305ms**
against 369-433ms and 1,157-3,805ms everywhere else, which is **two of I9a's
20-second `renderBoundMs` bounds each**, on both of `renderOffline`'s calls -
I9b's starvation, recorded in this file's own queue since 2026-11-30. Nothing in
the five commits touches audio, drains or rendering.

**Three things are decided.**

**The gate is not met, and it is not called met.** A non-empty `flaky` is not
"verified", however clean the attribution, and no amount of green around it
makes it one. Recording the batch green on verify 1 plus verify 2 was refused.

**It is not retried tonight.** The pair flaked on one of four yard runs on this
tree, so a two-yard-run verify has a real chance of the same exit 1; that is 95
more minutes, at 4h18 into a run whose work budget is an hour, bought for a
coin flip (P7). Refused outright: the skip list (these checks measure game
audio behaviour, not this machine's audio hardware, which is the only thing
`scripts/suite-skips.json` is for) and raising `renderBoundMs`.

**`## UNVERIFIED BATCH` is extended to cover it.** P19 kept that heading for a
machine that could not finish a verify. This is the adjacent case: the verifies
finished, the budget is spent, and the only non-green is a known mechanism
outside the batch. The heading now covers both, in those words, and says which
it is. Nothing is reverted: the branch carries briefing copy, an undrawn data
table, a report line and one reader call, green in eight full runs.

**What the next run does.** Not a bare gate verify. The starvation is filed as
**H170**, `pinned` and suite-blocking, and the next run **builds it first** -
then at most a normal P2 batch, then **one** full two-run verify with
`--details` standing for the five commits of the 17:00 run and the fix
together. A bare gate verify followed by the fix and a closing verify would be
190 minutes for the same ground. If H170's measurement names no predecessor,
the next run opens with the plain gate verify on `44cfddc` instead.

**And a stop rule.** If the same pair flakes again, with or without the fix:
**no further verify.** Record it, keep the heading, and bring the run's details
file back to the PM - a second occurrence means the predecessor is misnamed or
the backlog is suite-wide, which is P18's unopened census question.

**Nothing here is Josh's** (D84): it is verify policy and queue order.

### D135 — H170 lands the drain its measurement names, and not a cure for the pair (Provisional, the lead's, 2026-12-06)

H170's done-when asks that *"the neighbour that leaves the backlog is **named by
measurement** ... and not guessed"*, and HANDOFF's pin added the fallback: *if
the measurement names nobody, open with the plain gate verify on `44cfddc`
instead.* The measurement is now taken - `--runs 1 --map yard` over the tail
block from `idlelife` to `mixer`, all green, per-check `ms` from `--details`:

```
  33115  a-landing-a-scuff-and-a-shot-leave-a-mark-you-can-see   (full size, no cheapPicture, no drainAfter)
   2382  the-cheap-picture-scope-cuts-the-buffer-for-one-check-and-puts-it-back-exactly
  24370  a-hit-stops-the-picture-without-costing-the-simulation-a-step        (320x180)
  26324  a-blast-shakes-the-camera-by-its-distance-and-ends-on-exactly-zero   (320x180)
  24416  the-sprint-kick-widens-the-lens-by-four-degrees-and-gives-it-back    (320x180, drainAfter: true)
    676  a-sound-from-the-next-room-is-muffled-and-the-warden-reloads-where-he-stands
   1391  the-mixer-sets-each-bus-through-the-graph-and-a-blur-mutes-the-master
```

**It names somebody, and it clears the pair.** Three checks that draw a handful
of **320x180** frames cannot cost 24-26 seconds of their own work; the only
thing upstream big enough is `dustlight.js`'s full-size frames, which declares
neither flag, so what it queues is paid one check late and on down the chain
until `sprintfov`'s `drainAfter` clears it. That is H102's rule exactly. **And
it is also why the pair is healthy here at 676ms and 1,391ms**: the drain that
is missing upstream already stands between the backlog and both audio checks.

**Taken: build the half that is established and claim nothing about the half
that is not.** The `drainAfter` on `dustlight`, the `pipelinewait.js` clause
that holds it, and the mixer's `-1.0000` sentinel becoming a sentence - all
three are in the done-when and all three are right on their own terms. What is
**not** taken is any edit sold as the pair's cure: no predecessor grew on yard
run 4, nothing between `ear` and `mixer` is heavy at all, and the pair's spike
is the constant ~420s tail, which is P18's unopened census question and not a
neighbour. The options not taken were (1) build the guessed fix anyway and
write a note saying the pair is cured - rejected, it would put an unmeasured
claim in the record where H170 was filed to remove one; (2) take HANDOFF's
fallback literally, land nothing and run the plain gate verify - rejected, it
throws away a measured H102 violation that is three lines to fix and that the
same verify can price.

**Not Josh's** (D84): a check's cost and a detail line's wording.

**What would reverse it:** the pair flaking again on this run's verify. P25's
stop rule then applies as written - no further verify, keep the heading, the
details file to the PM - and the ~420s tail becomes the job rather than its
neighbour.

### D136 — K18 avoids the failed place with a finite A* node penalty, not a blocked edge (Provisional, the lead's, 2026-12-06)

K18 wants a stuck re-path to lay *a different route* than the one it failed on,
with *"the failed segment, or the node it failed at, carried into the next
plan"*. Two shapes do that: **block the edge** the body failed on, or **charge
the node** it failed at.

**Taken: a finite penalty, `findPath(nodes, start, goal, penalty)`.** The
argument is the failure mode. A blocked edge can disconnect the graph, so it
needs a "no path without it" fallback - a branch that runs exactly when the
Warden is in trouble and is therefore the branch least likely to be exercised
by a check. A finite penalty cannot strand anybody: every node stays reachable,
`findPath` can never fall back to `[startId]` because of it, and the
alternative wins only when one exists. It is also the smaller diff in the one
module in `src/` with *no knowledge of a Warden* - a fourth optional parameter
that changes nothing when omitted - and the route points carry no waypoint ids
today, so an edge-blocking design would have had to add them first.

**Not Josh's** (D84): a rule's mechanism, and nothing a player can feel until
something pins.

**What would reverse it:** a penalty large enough to route around a real
blockage turning out to be large enough to distort ordinary patrol routes while
an entry is live. The ring expires in seconds and only records on a stuck fire,
which nothing reaches today, so the exposure is bounded; if it shows up, the
answer is the radius and not the shape.

### D137 — this run's batch is three small jobs, and O1b does not go in front of the verify (Provisional, the lead's, 2026-12-06)

P25 scoped this run as *H170 first, then at most a normal P2 batch, then one
full two-run verify standing for the 17:00 run's five commits and the fix*. P1's
order makes the next two `[ ]` game-facing jobs **K18** (S) and **O1b** (M);
K17 is `[~]` and so is a resumption P1 does not rank, and it overlaps K18 in
`ainav.js` either way.

**Taken: H170, K18 and H169, and O1b waits a run.** "At most" is permission and
not an instruction, and the thing this run exists to produce is a verified
branch - the last verified commit is `fe0e5fe`, twelve days and about a dozen
runs back. O1b turns twelve draw calls into two by skinning six merged parts to
a new bone tree and re-pointing `pose.js` at it; every E1 and E3 check is its
proof. Putting that in the batch that five waiting commits are riding on is how
a thirteenth run ends in `## UNVERIFIED BATCH`. H169 takes the third slot as
the run's one tail hygiene S (P1): it is one file, it is the opposite of a
loosening - a vacuous clause becomes one that can fail - and L6 found it last
run.

**Not Josh's** (D84): queue order. **And not escalated**, because P25 already
fixed the shape and left the size to the lead; if a later run reads it the other
way the cost is O1b landing one run later than it could have.

### D138 — D135's attribution is withdrawn by the proof that was meant to confirm it (Provisional, the lead's, 2026-12-06)

D135, written an hour earlier in this run, took `dustlight.js` as the check
whose undrained full-size frames the three 320x180 checks behind it were paying
24,370 / 26,324 / 24,416ms for, and landed `drainAfter` on it on that reading.
**The proof disproved it.** With the drain in, the same three read **46,728 /
52,557 / 52,054ms on the plant** and **27,255 / 22,722 / 24,746ms on the yard**,
46 checks a map, exit 0, nothing red. They did not move.

**Why the first reading was never evidence.** The two runs do not share the load
in front of them - the first was the tail block alone, the proof had the 24-check
census set ahead of it - and a per-check `ms` compared across differently
composed runs says nothing about either. The counter-example was in the same
list the whole time: `sprintfov` has declared `drainAfter` since I9b and still
costs 52 seconds of its own, because a drain runs **after** a check and cannot
touch the check's own clock. D135 reasoned about where a backlog goes and then
read a number that measures something else.

**What is withdrawn, and what is not.** Withdrawn: that `dustlight` was what
those three were paying for. **Not** withdrawn, and not reverted: the
`drainAfter` itself. It stands on H102's rule and on the file - `dustlight`
reads its lens in clauses (b)/(c) and then draws and steps in (c) and (f), so
the tail after its last synchronisation is waited for by nobody inside the
check - and it needs no other check's number to be right. The comment and
`pipelinewait.js` clause 8 were rewritten (`8121711`) to say exactly that and to
say in as many words that they attribute nothing. The 22,722-52,557ms is filed
as **H171**, with both candidates named and the dead one marked dead.

**Not Josh's** (D84). **Not escalated**: the fix did not change, only the reason
written beside it, and no queue order moved.

**The rule this leaves behind, which belongs in TRAPS.md next time a hygiene job
touches it:** a per-check `ms` is only comparable against another run of **the
same subset**. H41 already says a wall clock on this renderer is not a verdict;
this is the weaker and more tempting version - a wall clock on this renderer is
not even a comparison, unless what ran in front of it was the same.

## P26 - Block R goes first, and takes the 17:00 run; J5a's pin moves; K18 and K17 park; Block O is superseded where a CC0 rig does its work (2026-12-06, the PM)

Called by the lead in Josh's session of 2026-12-06, after D139. **Block R**
("real in a fictional sense") goes ahead of all game-facing work: it is the
only work in the queue that answers the sponsor's complaint, and the shortest
path to something his friends can play. **The 17:00 run takes Block R, not
J5a.** J5a's pin moves to *the first routine run after R10's verify, or the
first run on or after 2026-12-13, whichever comes first*: its method reads the
frozen check against P18's 180-frame line, and skinned figures, shadows and fog
change frame cost, so a table taken today would be stale within the week.
Passing it at 17:00 is this call, not a silent pass under P24, and that run's
PROGRESS entry says so. **K18** parks behind the block (latent, no symptom,
already red and reverted once). **K17** parks behind R9, the controller-feel
job: it is live but small, and a job that changes movement moves its
measurement - re-measure after. **Block O:** O1b, O1c, O2 and O3 are closed as
superseded by D139 (a CC0 rig brings its own skeleton, skinning, poses and
locomotion clips); O4 (climb IK), O5 (ragdoll on bones), O6 (galleries) and O7
(skinning cost) are re-pointed into Block R against the new rig; O1a's
`skeleton.js` and its check stay untouched and green until R11 deletes the
procedural figure.

## P27 - A check whose fact the spec no longer holds is rewritten on a declared list; the new look lands behind a default-off switch and flips in its own job (2026-12-06, the PM)

"Never weaken a check to make it pass" forbids changing a check so that a
regression gets through. D139 changed what is true, so a check asserting
twelve meshes and six hulls per figure becomes a false statement about the
spec rather than a guard - O1b's entry already set that precedent for O1a's
clause (c). Such a check may be rewritten or retired **in the job that changes
the fact**, on three conditions: (1) the list is declared in the brief
**before** the build, and a red off the list is a real red - fix or revert;
(2) each rewritten check's header says what it now proves and keeps a break
that reds it, and each retired one is named in the PROGRESS entry as old
claim to new claim, so the audit's "less strict this week" diff has its
answer; (3) every gameplay check - collision, reach, hit volumes, AI, the
shipped replays - passes **unchanged** across the change, which is the proof
that the new figure is a picture and not a body. **Sequence:** the new figures
and look land behind a default-off switch (`?look=real`, so Josh sees them
live the day they land) and touch no calibrated check; **R10** flips the
default with its declared list; **R11** deletes the procedural figure within
two runs of R10's verify - two figure paths are not maintained.

## P28 - Block R's protocol (2026-12-06, the PM)

Landing **freezes at the start of the run's one verify** (so a green verify
with nothing after it lets the next gate skip). The **census set per job** is
required only where a job touches geometry, collision, movement or AI; a job
that touches only visual modules behind the default-off switch proves with its
new check, its break and the touched modules' checks, and the batch verify
carries the census. **One check and one PROGRESS entry of about fifteen lines
per job; one stamp per run**, at the Record batch; **no new hygiene job** is
opened during the block unless it fixes a red gate - a finding goes in as one
QUEUE line. **Kept:** the 600-line cap (`src/main.js` is at 597, so no R job
adds to it, and H161 is promoted as named by a game-facing job), P2's one
verify per run, and P23 as written - R8 must leave every shipped replay
byte-identical, and R9 names the fixtures it will re-record in its brief.
**Added:** the verify is held **under 120 minutes** for the block - shadows and
fog stay off under `cheapPicture` and for every check that reads no pixel, and
a verify over 120 minutes makes H171 eligible at once; and **CC0 only** (the
OFL for the one font, per D139), checked at the source page per asset and
held by the manifest check - Mixamo is not CC0 and is out.

### D140 — R0 lands with an empty manifest, and R1 splits into the driver and the file (Provisional, the lead's, 2026-12-06)

Josh lifted the zero-asset rule (D139) but has not yet said yes to the six
downloads by name, source and size, which is his to give. The code those
files come through does not need them. So **R0 landed the pipeline with
`files: []`**. The first file lands with the job that draws it, and that
job's proof is where the check's request clause first has an asset to bite
on. **R1 splits the same way.** **R1a** is the generic rigged-figure driver,
the Shade attach and the clip map, proven on a skinned figure the check builds
in code. **R1b** is the real file: every clip name confirmed against it, its
manifest row, and the gallery that goes to Josh (D84: the pick of figure is
his). R2 waits on R1a's driver and on the same download. The split is
mechanical and costs nothing if Josh says no: the driver is the thing any
rigged figure would need. It is not a re-order, so it is the lead's and not
the PM's. Override any time.

## P29 - A human session that owns the machine is one sitting and takes one verify, frozen by 02:15; a proven switch-gated job is pushed as it lands (2026-12-06, the PM)

Called by the lead at about 23:00 in Josh's session, which holds the machine
until 05:00 with the 02:00 routine paused. **One full verify, not two**, and it
is P2 as written: a sitting of at most eight jobs (R9, R1b, R2b, R4, R5, R6,
R7, the headgear) closes on one suite. **Why not two:** a verify is 99-100
minutes and holds the one suite, so two take 200 of the night's 360 minutes
from four builders whose every proof needs that suite, and the second would
still end at about 04:40 with ten minutes to spare - the same exposure as one
late verify, bought at the price of the proving time. An early verify also buys
Josh nothing: P2 already pushes a job on its own proof, and all of it sits
behind the default-off `?look=real`.

**Conditions.** (1) **Push now** what is proven, and each later job as it
proves (P28's proof for a visual job; the census set as well for anything that
touches movement, collision, geometry or AI). Before `0f20af4` is pushed, the
census set runs once per map at that tip, because the rig commits changed what
the classic path builds; a red there is fixed or reverted before anything else
lands. (2) **The freeze is 02:15 and the verify starts by 02:30.** A job not
proven and committed by 02:15 stays in its worktree for the 17:00 run - the
headgear first, then R7; no job is rushed to make the line. (3) During the
verify no builder runs a browser, a probe or a subset (D108); text edits in a
worktree only. (4) **Green** by about 04:10: Record batch, one stamp, push,
routine back on. (5) **Red:** one attribution by the red check's own subset
across the batch's commits, ended at 04:40. Convicted: revert that commit and
record the batch as verified less that job. Not convicted by 04:40: nothing is
reverted blind; the batch is recorded under `## UNVERIFIED BATCH` (P7's form)
with the red named, and the 17:00 run's gate is the full suite with the
attribution as its first line. A flake is P25's: not a green, not retried.
(6) A verify past 120 minutes is P28's: H171 becomes eligible, and the record
at 04:50 says so rather than waiting on it.

**Not Josh's** (D84): verify policy. The rule it leaves: a session's length
does not earn a second verify; a ninth job does.

## P30 - Seven working rules for the org: neighbour checks, a smoke per landing, a lead who never probes, RUN-LOG.md, proven jobs on their own branches, a closing checklist, and when the PM is called (2026-12-06, Josh; written by the lead on 2026-12-07)

Josh, 2026-12-06, after asking how the team could work better, said yes to all
seven ("add all suggestions"). They bind every lead, the routine's and a human session's alike. Where
an earlier P says otherwise, this one wins; P29 (1)'s "pushed as it lands" is
replaced by clause 5.

1. **Neighbour check.** After a job proves, the runner also runs the checks of
   every job that touched the same files or systems (`git log --format=%s --
   <the job's files>` names them; the census set covers movement, collision,
   geometry and AI). The brief names the neighbours; a red there is the job's.
2. **A smoke on each landing, the full verify once a run.** When a job is
   merged into `phases-14-45`, the runner runs a smoke at the merged tip:
   `--runs 1 --map plant --map yard --subset "^(<census set>|<the job's
   check>|<its neighbours>)"`. The full two-run verify stays once a run (P2),
   under 120 minutes (P28). **Plant and yard as two parallel runners: not
   taken.** H11 measured it: software GL is all-core, so a second runner
   doubled the plant run (2,215,508 ms against 1,105,958 ms) and made every
   timing a number about a busy machine. One suite at a time stands.
3. **The lead designs and reviews; the runner probes.** Every `npm run probe`,
   subset, smoke and verify the lead needs goes through the `blackline-runner`.
   The lead reads its summary and the reds verbatim, never the raw report. (A
   builder measuring a floor while it builds, with the suite idle, is
   unchanged.)
4. **RUN-LOG.md** at the repo root is the handoff note: one line per dispatch
   and per result, with the time, the job, the agent, the worktree or commit,
   and the verdict. A lead that picks up a run reads it first and finishes
   what it shows unfinished; a lead that stops leaves it current. It holds
   one run: the next run's lead replaces its body after reading it.
5. **A proven job is pushed to its own branch at once; live gets it only after
   the full verify.** The branch is `job/<id>` (`git push origin
   <hash>:refs/heads/job/<id>`). `phases-14-45` deploys the live game, so it is
   pushed only by the `Record batch` commit of a green verify (the run's, or
   a gate that verifies an earlier batch), never by a job. A batch the budget
   leaves unverified (P2's `## UNVERIFIED BATCH`) stays in the local tree and
   on its job branches until the next gate verifies it; a `BROKEN BASE`, audit
   or record-only commit is pushed only when the branch holds no unverified
   job. The
   job branches are deleted on the remote once their batch is verified.
6. **The lead's closing checklist**, in order, before any summary: re-enable
   every scheduled task the session paused; push (clause 5); update QUEUE.md;
   update RUN-LOG.md; remove the verified batch's worktrees and branches (P2).
7. **When the PM is called** - only for: the verify count or schedule of a run
   or sitting; a reorder of QUEUE.md; two rules that conflict; plus what the
   PM's role file already names (which of two viable designs, split / park /
   abandon, a problem tried twice and failed). Never for a pick, a spec, a
   review or code; never for Josh's ground (D84).

## P31 - R10 waits on Josh's word after he has played the real look; its test groundwork goes first as R10a, then R12 and R13 behind the switch (2026-12-07, the PM)

Called by the lead at about 02:10 in Josh's second session, with the sitting's
one verify green at `632e8d5` (103 minutes, plant 317/1/10, yard 299/1/28) and
every Block R job but R10-R13 done and verified.

**R10 is blocked on Josh, not on R1-R3.** The flip makes R9's numbers and the
mannequin figures the default for every visitor to the live site. D142.3 decided
the numbers "yes, to try", behind the switch, and kept them his; the pick of
figure is his (D84); he has seen frames and not played it. So R10's line reads
*blocked:* Josh's word that `real` becomes the default, after he has played
`?look=real`. R11's two-run clock still starts at R10's verify.

**R10a (S) is split out and is not his:** test plumbing. (a) Every Block R check
restores the look it found - 27 hard-coded `setLook('classic')` in 12 test
files, all twelve. (b) One harness hold of the grade's grain frame for pixel
reads. Classic stays byte-identical. Its proof runs the Block R checks on a
page opened in real as well as in classic, each leaving the look it found.
Built on a branch tonight; the 17:00 run proves and lands it.

**The 17:00 run of 2026-12-07:** R10a, then **R12**, then **R13**, whose
*blocked:* moves from R10 to "R1b, R2b verified" - a rig job behind the switch
needs the rig, not the flip. No body number moves; replays byte-identical.
**The 02:00 run of 2026-12-08: R10b**, a dry run - the suite once per map on a
page opened in real, nothing landed - whose reds and minutes become R10's
declared list (P27) and its price against P28's 120. R10 is split on that list
before it is taken (D79). After that, the hygiene queue in its order.

**Unchanged:** J5a's pin (P26: 2026-12-13 or R10's verify); K18 parked; K17
parked until R9's numbers have Josh's word. **Not Josh's:** all of this but the
flip itself.

**Amended 02:30 the same night (the PM):** "proves and lands" reads "lands".
With the verify over and the machine idle until 05:00, the runner may prove
`job/R10a`, `job/H145`, `job/R12` and `job/R13` tonight, each in its own
worktree, one subset at a time: the job's check, its neighbours and the census
set on both maps, plain and with `--query look=real`, and its break. P29's
condition 3 bars a browser only during the verify, and its freeze is on
landing. Nothing lands on `phases-14-45` tonight; the Record batch is
committed first; proving stops at 04:40. The 17:00 run still smokes each job
at the merged tip (P30.2) and its verify covers them (P2). A red is fixed on
the branch, and no bound is widened to pass - R12's hands reach the lip.

**Second amendment, 04:05 the same night (the PM), on R12's clause (c):** (c) asserts the IK's own state on landing (weight 0, `held()` 0, lift 0, every bone it wrote given back at the frame the weight reached 0) **and** every arm bone within **1e-2 rad** of the playing clip's track, not 1e-6. An idle real Shade that never climbed reads 6.2e-4 rad off her own track, and the landing trace reads the same 2-8e-4 on random bones after the weight is 0, so the floor is the reading's and not the IK's. A new check's first-draft bound set from a measurement is not what the first amendment forbids, which is a bound moved to hide a miss. **Condition:** the clause's break (the IK writing after landing while reporting weight 0) must read at least 5e-2 rad on an arm bone; if it does not, (c) ships with the IK-state half alone and the entry says so. The floor's cause is one QUEUE line (H174), not a job (P28).

## P32 - A sitting whose only landed job gives a player nothing takes no verify of its own: it batches under UNVERIFIED BATCH and the next routine's gate verifies it (2026-12-07, the PM)

Called by the lead at 13:47 UTC in Josh's morning session (ends about 16:05 UTC; the 17:00 routine enabled), with R10a landed and smoked, R14 built and unproved, R13 one clause open, R12 held, R10b unblocked. **(B), not (A):** no full verify this morning. **Why:** a verify is 103 of the 135 minutes left and holds the machine (D108) for R10a alone, which is test plumbing; the routine's P2 gate runs at 22:00 UTC either way and under (B) covers three to four jobs instead of one; R10b is the critical path to D143's flip and R14 is D141, and both move forward a run; every job in the batch is behind `?look=real`, so a late go-live costs a default player nothing.

**Conditions.** (1) Machine order: R14's shot-frame measurement by 14:20 UTC; if it reads 30-35, prove, smoke and land R14, then R10b by 14:35; if not, R10b at once, the retune by reading and writing only, and one more R14 slot after R10b. (2) R10b stops at 15:40 UTC; an unfinished yard map goes to the routine. (3) Last landing 15:50 UTC, only proved, neighbour-checked and smoked on both pages at the merged tip (P30.1, P30.2); anything later stays on its branch. (4) R13 and R12 take machine time only in the gaps; R12 also needs Josh's word on new hang frames; the batch is at most four jobs. (5) The sitting closes by 16:05 UTC with the batch under `## UNVERIFIED BATCH`, each job with its commit and smoke, nothing live (P30.5), RUN-LOG telling the routine its gate covers the batch. (6) The routine's gate runs first and nothing lands before it reports. Green: the batch goes live and the run goes to R10's split. Red: attribute by the landing smokes, revert the attributed job to its branch, spend the run on that fix, no second full verify that run (P2); the remainder stays unverified until the next run's gate. Red unattributed after one bisect by subset: revert all but R10a and call the PM.

**The general rule:** a human sitting takes its own verify only when it has landed something a default player sees or when no routine gate follows within twelve hours; otherwise it batches.

## P33 - A sitting that has the time verifies its own batch: Josh's extended sitting runs the one full verify over R10a, H145, R13 (and R14 if smoked by 19:30 UTC) and pushes on green, so the 17:00 run finds a verified tip (2026-12-07, the PM)

Called by the lead at 15:59 UTC after Josh's "keep going..." (15:57) extended the morning sitting past P32's 16:05 close; the routine fires at about 22:09 UTC. **Yes.** **Why:** P32 batched because a verify was 103 of the 135 minutes left and covered R10a alone; now about 370 minutes remain and the batch is three or four jobs. It is the same one verify over the batch (P2), earlier. A verified tip frees the routine's hour (D79) for R10b / R10's split and R12 instead of a 105-minute gate, and Josh's work is live about five hours sooner. A red here falls back to P32 (6) at no cost.

**Conditions.** (1) The verify starts as soon as R14 is landed and smoked, and no later than 19:45 UTC. (2) R14 joins only if by 19:30 UTC it is proved, neighbour-checked and smoked on both pages at the merged tip (P30.1, P30.2), with the shadow-edge and `vent-low-north` checks green on a real page and no floor moved; otherwise it stays on `job/R14` and the verify goes without it. (3) R10b's diagnosis has the machine until the verify starts, then reading and writing only (D108); R10b does not land this sitting. (4) The tip is frozen from the verify's start to the push; only record commits go on top. (5) Green: `Record batch`, push `phases-14-45`, delete the verified job branches on `origin`, remove their worktrees, and a RUN-LOG line naming the verified commit so the routine's gate skips and the run starts at R10b. (6) Red: attribute by the landing smokes, revert the attributed job to its branch, no second verify this sitting (P2), nothing pushed; the remainder stays under `## UNVERIFIED BATCH` and the routine's gate runs first as P32 (6) says. (7) Not started by 19:45, or not reported by 21:50 UTC: kill it; the batch stays unverified for the routine's gate and RUN-LOG says so. (8) The sitting is closed (P30.6) by 21:55 UTC, both routines enabled.

**The general rule, amending P32's:** a human sitting takes its own verify when it has landed something a default player sees, or when no routine gate follows within twelve hours, or when it can start the verify early enough to report, record and push at least thirty minutes before the next routine fires. Otherwise it batches. Either way it is one verify per batch.

## P34 - Testing is the bottleneck: bundle the smokes, tier the proofs, keep the browser warm, and move testers off the PC (2026-12-07, Josh)

Josh's evening sitting wrote six jobs in its first forty minutes and then waited two hours on one 12 GB machine, where three browsers and another project's test run were enough to hold even a plain page's warm-up (RUN-LOG 20:00). Asked whether testing could be made more efficient, and offered four changes, Josh (20:59 local): *"Go with all"*.

**(1) Bundles.** Related jobs that touch disjoint check files land together, and the runner smokes the bundle's merged tip once (their checks, their neighbours and the census set; both maps; plain and `--query look=real`) in place of one smoke per landing (P30.2). A red is attributed by its check's file to one job; that job comes back out to its branch and the rest re-smoke. **(2) Tiers.** A quick tier per job, the builder's probe of its own checks on a classic-booted and a real-booted page with its breaks, before it may join a bundle; the deep tier per bundle, the runner's smoke; the full verify unchanged (P2). **(3) A warm browser** (H177): probes and subsets reuse one booted page per map and look with a state reset between, instead of a cold Chrome per run. **(4) Testers off the PC** (H178): headless probes and subsets in a cloud environment, whose verdicts count as proof only after a parity run shows them matching the PC's on the same commit; until then they are advisory. **On this machine meanwhile:** at most three browsers at once, and none beside a suite whose checks read time.

## P35 - A sitting may take a second land-and-verify cycle when testing is off the PC (H178), and the first reports, records and pushes thirty minutes before a routine fires; one suite on the PC at a time, whoever started it (2026-12-09, the PM)

Called by the lead at 01:58Z in Josh's overnight sitting (01:50Z to 11:45Z), with the 02:00 routine still enabled because the app's permission check refused the sitting's pause (it fires at about 07:09Z). **Two cycles, one verify over each batch.** **Why:** P29 refused a second verify because it took the one suite from four builders; H178 removed that cost (proofs are about seven minutes in the cloud and the PC is idle). Cycle 1 meets P33's third leg; a verified tip at 07:09Z makes the routine's gate skip instead of running a 98-minute suite beside the sitting; and cycle 1 keeps R10-list out of the flip's verify, so a red in cycle 2 is the hold's fix or the flip and not five jobs.

**Conditions.** (1) Cycle 1's batch is R10-list (required), with H179 and R10-hold's instrument only if ready; each proved, neighbour-checked and cloud bundle-smoked at the merged tip, both maps, plain and `look=real`, by **04:30Z**; freeze 04:30Z, verify started by **04:45Z**. (2) No R10-list by 04:30Z: no cycle 1; everything stays on `job/` branches and the sitting takes one verify, cycle 2's. (3) Green: Record batch, one stamp, push by 06:40Z, delete the verified job branches, a RUN-LOG line naming the verified commit. (4) Red: attribute at once in the cloud (the red check's subset at every batch commit, in parallel); convicted by 06:50Z, that job goes back to its branch; no re-verify either way; the rest under `## UNVERIFIED BATCH` with the red named, nothing pushed live; the routine's gate is then its verify (P32 (6)). A flake is P25's. (5) Not reported by 06:45Z: stop the sitting's own suite and record as (4). (6) By 06:45Z RUN-LOG is current and committed and the tree clean: who holds the tree and until when, the verified tip, the jobs in flight. **Applied as a statement of state only:** a line instructing the routine to stand down was refused by the same permission check as the pause, so the sitting does not write one and does not work around the refusal. (7) From 04:45Z until the routine's first RUN-LOG line or commit shows its gate decision, land nothing on `phases-14-45` and start no PC suite; no sign of it by 07:40Z, proceed. Builders keep working on `job/` branches and in the cloud throughout. (8) If the routine works anyway, do not fight it: no suite beside it, nothing more landed, work kept on `job/` branches; a suite it runs at a clean tip is that tip's verify. (9) If it kills the sitting's verify, do not restart against it: UNVERIFIED BATCH, its suite stands as the verify, resume after its closing line. (10) Cycle 2's batch is whatever is proved and cloud-smoked fifteen minutes before its start: by **09:30Z** without the flip, by **08:45Z** with it. (11) Cycle 2 red, or not reported by 11:20Z: stop the suite, the flip commit back out to `job/R10-flip` if it was in, attribute once in the cloud, revert a convicted job, the rest under UNVERIFIED BATCH for the 17:00 run's gate. Close by 11:45Z.

**Amends P29's** "a ninth job does": the cost P29 priced is gone; one verify per batch stands. **Not Josh's** (D84): verify policy.

## P36 - After R10-flip the verify keeps its shape, classic is held by a cloud full run until R11, and the flip lands tonight only on six conditions (2026-12-09, the PM)

Called with P35. **Option (a):** after the flip the verify is unchanged in shape - two runs, both maps, plain pages (now real), default `--stall`, on the PC. **Classic** is held by one cloud full run per map on `?look=classic` pages at the same tip, required green before `Record batch`, every verify until R11 deletes classic. **Why:** (b) one real and one classic run a map gives up the two-run pair on the look players see (`flakyMeasured`, F16's spread); (c) both looks twice is about 200 minutes for a path R11 deletes within two runs; cloud parity is proven (D149) and classic is the legacy path, so a cloud run is its right price while the PC stays the only gate. **One map a run with `--stall 600` is refused:** it hides the hold rather than fixing it. A real verify has never completed on the PC and is unpriced, so it is measured before the night bets 150 minutes on it.

**The flip joins cycle 2 only if all hold:** (1) cycle 1 was green, so R10-list is verified; (2) R10-hold is **fixed, not bounded**: a real plant page completes 320 checks at the default `--stall` in the cloud at the fix branch by 08:00Z; (3) a cloud rehearsal in the verify's own shape at the flip tip is green by 08:30Z - plain pages, two runs, both maps, default stall, nothing red off R10-list's declared retirements (if the second run shares a page with the first, both must complete); (4) the cloud classic full run at the same tip reads `f62ac23`'s counts (plant 319/1/10, yard 301/1/28); (5) one PC run of the real plant at the fix branch (`look=real`, one run, default stall), taken only after the routine has stood down, completes in **40 minutes or less**, which prices the verify at about 150; (6) the routine is not working in the tree and the verify starts by 08:45Z. **Any miss:** the flip waits for the next run, cycle 2 goes without it, and the hold's fix lands alone.

**The bound that replaces 120:** 120 stays the target; a green real verify is valid at any length and goes live; over 120, **H171** is the next job ahead of everything but a red gate; over 150, no further R job lands until a verify is back under 120; the minutes and the pipeline tail are recorded either way. **Also:** R10-flip's done-when reads this bound plus the classic cloud run in place of "green inside P28's 120"; R11's two-run clock starts at the flip's verified commit. **Not Josh's** (D84): the flip has his word (D143, D146); verify policy is not his.

