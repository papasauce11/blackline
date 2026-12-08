# Blackline — environment traps

Each of these has cost a session about an hour. A run reads this file before it
starts, by its own instructions; `HANDOFF.md` points here and keeps two of them
for the reader who only has that page.

They lived in `HANDOFF.md` until G2 (D47, option 2), where they were 206 lines
of 578 — two thirds of the file every run pays to read, against a section a run
needs once and deliberately. Here they can grow without taxing an orientation
read.

**Nothing in here is deleted quietly.** A trap that has become history rather
than hazard — the fault is fixed, the tool is gone — is retired in a
`PROGRESS.md` entry that names it and says on whose word, exactly as a check is.
Several below are already written that way: the sentence that still holds, with
the history that produced it kept because it is the part that makes it
believable.

---

**The runner serves the live tree, so editing `src/` while a gate runs changes
what the gate is measuring — and two checks read the tree rather than the
page.** H9 started the gate in the background, by the book, and then wrote its
code while it ran, reasoning that the page had already loaded. The page had;
`the-registry-holds-every-check-its-modules-declare` had not, because it
`fetch`es `src/tests/index.js` and every module's text from the origin **at the
moment it runs** and compares what they declare against what the loaded page
registered. A module registered in a file the page loaded before the edit is a
check declared and not held, which is the exact hole F14 exists to report, and
it reported it. `tests/donedef.js` reads source text the same way for the line
counts and the two bans. So the gate's verdict was about a tree that no longer
existed, and the run — forty minutes of it — proved nothing either way.

**Do the ORIENT and GATE steps on a clean tree and write nothing until the gate
is back.** If a gate has already been compromised this way, say so rather than
reading it: the VERIFY at the end of the job, two runs on the finished tree, is
the only reading that was ever load-bearing, and a gate is there to stop you
building on a base somebody else broke. The base's own proof is the previous
job's VERIFY, which is what step 8 of the protocol already says stands as the
next job's gate.

**A number of pixels is a reading about the drawing buffer, not about the thing
you are measuring.** The buffer is 896x503 at `low`, 1280x720 at `medium` and
1600x900 at `high` in the runner's window, and it is whatever the player's window
is times their pixel ratio everywhere else. So a floor of 2,000 pixels fails a
figure that is drawn perfectly, and a fixed rectangle of the frame reads
somewhere else entirely. H28 found five checks doing one or the other, and the
nastier half is the coordinate: **columns 700 to 1270 of an 896-wide buffer are
the end of one row and then part of the row above it**, because the index is
`y * width + x` and nothing bounds-checks `x`. That check had been written up
twice — once by the job that found it and once by the queue — as a shadow-map
effect, because the staircase it assembled out of two rows looked exactly like
one. Use `scaledCount`, `scaledColumn` and `scaledRow` from `src/tests/pixels.js`
for anything measured on the reference buffer, and remember that a count scales
with the **square of the buffer height** (the vertical field of view is fixed and
the horizontal follows the aspect), not with its area. The two agree on 16:9 and
nowhere else.

**A check about geometry should pin the buffer it reads in; a check about the
picture should scale its floors.** The corollary of the trap above, and the line
between them is worth getting right before you reach for either tool. The shape
of a hood is the same shape at every resolution, so reading it in a buffer the
preset shrank is reading the resolution — at `low` in a 1280x720 window the Shade
at 25m is 28x8 pixels and its hood and its neck are the same two of them, which
is a fact about 8 pixels and not about the body. `createLens(h, { pixelRatio })`
pins it and restores it. But the outline's rim, the post's bloom and a pose
photographed *are* the live picture, and those scale their floors instead, or
they stop reading what the player sees.

**A count can be a reading about the shadow map, the same way.** F8's wall check
proves its own instrument by taking the fix off and requiring the stripes back,
and the stripes are the shadow map's texel staircase: 14/9/6 crossings at a 512
map, 23/21/12 at 1024, 50/44/25 at 2048. Halve the map and you halve the count,
so a floor in crossings silently becomes a floor on the quality level. The
amplitude does not move (0.81/0.43/0.30 luma at 512 against 0.76/0.58/0.47 at
2048), so measure how deep a thing is rather than how many of it there are.
This is the third time the same shape of bug has turned up since H10 made the
shadow map a preset knob — see `exactly-one-shadow-caster` in H24.

**A check that hides something must put it back the way the preset wants it, not
the way it found it written.** `the-outline-darkens-the-silhouette-edge` ended
`hull.visible = true` for every hull, unconditionally. At `low` the preset has
the outlines off, so that check *turned them on* and left them on for every check
after it in the run. Nothing caught it and nothing would have: the suite was
pinned to `medium`, where the restore happens to be correct. Restore to
`qualityPreset()`, and if a check changes something the preset owns, say so in
its detail line so the next reader can see it was deliberate.

**A check's detail line is cut at 400 characters, and the cut is invisible.**
`scripts/suite.mjs` does `detail: String(x.detail ?? '').slice(0, 400)` where it
collects a run's results, so it applies to the report's red lines **and to the
`--details <path>` file alike**. H29's check reads five drawing-buffer sizes and
prints one reading each; three of the five vanished, and because a failing check
puts its problems first and its readings last, what came back was a complaint
followed by two readings that did not support it - which reads exactly like a
check that broke out of its own loop early. If a check has more than three or
four numbers to report, make each reading terse (`956x538 body 31x8 hood
8/4=2.00x` is twenty-eight characters and says everything) and count the line
before trusting what came back. There is no warning and no ellipsis.

**A passing check's numbers are not in the report at all.** The report carries a
`detail` only for a check that went red or flaky, which is right for a gate and
wrong for writing up a job: the measurements a PROGRESS entry needs are usually
from checks that **passed**. Run `npm run suite -- --runs 1 --map <one>
--details <path> --subset "^<id>$"` - about a minute - and read the file.
Do not copy a number out of an earlier entry instead: H28 did, from notes that
disagreed with each other, and the time went on deciding which was a typo when
the answer was that two instruments had been quoted in one sentence.

**And a job whose own finding *is* a number runs its VERIFY with `--details`.**
H35 is the worked example and it cost an extra pair of runs. Its whole result
was a ratio the new check measures, it ran the verify the way every other job
runs it, all four runs passed - and because a passing check's detail is not in
the report, **the four readings the verify took do not exist**. Only the fact
that they were inside a band nothing asserted. The follow-up the job wrote
asked the next session to read numbers that had never been written down, which
is worse than not having them, and a second map's pair had to be run
afterwards to make that follow-up answerable. The verify is the only reading
this project takes on a finished tree; if what the job found is a quantity,
that is the run to capture it from, and `--details <path>` costs nothing.

**A new module under `src/tests/` is a new row in four censuses, so run the
censuses and not only the new check.** `breathcensus.js`, `breathdrawn.js`,
`positioncensus.js` and `timedrenders.js` each decide membership by fetching
every test module's source, so a module lands in all four the day it is
written - and `breathcensus.js` and `timedrenders.js` test the **raw** text,
comments included (H53). H52 ran its new check as a subset, twice, on both
maps, and paid **seventy minutes** of verify to learn that three comments
naming `updateVisual` had enrolled it in the breath census. The cheap version
is a few minutes, and since P2 (2026-11-03) it is part of every job's proof:
**the census set** - every check that decides membership by reading the tree
or the record files, widened from the nine this paragraph first named to the
twenty-four that exist after H67, H68, H83, H87, H88, H91, H95 and H96 added
source-reading censuses. Run it on both maps,
`npm run suite -- --runs 1 --map plant --map yard --subset "<the census set>"`:

```
every-runner-reads-one-command-line|one-module-owns-the-audio-device|the-bench-only-list|every-check-that-poses-a-body|every-check-that-draws-a-body|every-check-that-reads-a-world-position|every-check-that-times-a-draw|every-check-that-resets-an-actor|every-pixel-floor-under-tests|a-check-that-drives-the-world-after-a-quiesce|only-sourcetext-owns|the-registry-holds-every-check|the-simulations-stream-is-drawn|the-settle-is-a-function-of-the-circuit|a-reading-grouped-or-compared|the-solvers-read-only-queries|no-network-beyond|no-source-file-outside-config|no-source-file-calls-math-random|the-regression-set-resolves|playtest-md-exists|traps-md-holds|the-suite-refuses-to-run-beside|the-runners-own-summary
```

A new census joins this list the job it is written in. This is H46's lesson (*"run the check the moved
code came out of, not only the new one"*) in the currency a new file pays in.

**A job that adds no module still owes the set.** The paragraph above is read
as a rule about new files, and it is not: `only-sourcetext-owns` - the
eleventh name in the list - enrols an existing module on a single **binding**,
and its third clause on a single hand-typed **phrase**. H162 (2026-12-05) added
no module under `src/tests/` or `scripts/`; it added one line,
`const code = uncommented(report.body)`, inside a module that was already in
every census, and that line reddened all four runs of a **95-minute** verify
with *"binds the reader that reads the wording to `code`, a name that says
code"*. Its own seven-check subset was green and could not see it. The set is
part of **every** job's proof, including a job whose whole diff is inside files
the suite already reads.

**And a new module under `scripts/` is a row in a fifth census, which the list
above did not say and H79 paid a verify for.** `tests/args.js`'s
`every-runner-reads-one-command-line-and-a-flag-given-twice-is-kept` walks the
import graph from `package.json`'s commands and requires **every** `.mjs` it
reaches to have a `FLAGS` entry - including one that reads no command line at
all, because H64 made an entry saying zero a claim the clauses hold both ways
and absence was not. So `scripts/detaildrift.mjs`, a pure comparison function
imported by `suitereport.mjs`, reddened a verify on both maps with *"is
reachable from package.json and is in no FLAGS entry, so the 0 flag(s) it reads
are unclassified"*. The fix is the one row. The census id is in the subset
above now, so the two-minute version covers a new file under either directory.

**A backgrounded `npm run suite … ; echo "EXIT=$?"` reports exit 0 on a red
run.** The `echo` is the last command of the list, so its status is the list's,
and the tool's completion notice says **"exit code 0"** for a verify whose own
report says `"ok": false` - which is the one line a run is read by. H79 lost
the first reading of a sixty-minute verify to it and only caught it because
the report was parsed anyway. All three of the runner's non-zero codes vanish
the same way: 1 red, 2 crash, 3 another runner (H45). **Redirect, then branch
into the same file**: `npm run suite … > out.txt 2>&1 && echo GATEOK >> out.txt
|| echo "GATEFAIL=$?" >> out.txt`, and read the last line. A pipe through
`tail` loses the code the same way and loses the output too, which is the trap
two entries down.

**The gate reads the tree it is running against, live, so do not edit `src/`
while it is up.** `scripts/suite.mjs` serves the repo in-process and every page
load fetches from disk, so a file changed at minute ten is loaded by the second
map's run and **fetched as text by the three censuses that grep sources** even
in the run already in flight. A gate that half-measures the base and half
measures the job is a gate that proves neither, and a red in it cannot be
attributed. H50 started its gate in the background and began writing the job
beside it, which is the right instinct for an hour-long run and the wrong files
to spend it on: write the **markdown** while a gate is up, and touch `src/`
only once it has exited. It is also why the first thing a red gate wants is
`git status --short`.

**H62 is the third occurrence, and the advice above is half wrong.** It did the
same thing for the same reason — a thirty-minute run is a long time to sit still,
so the gate went into the background and the job was written beside it — which is
worth knowing about a trap recorded in **two** places by the time it bit again:
the note is not the control. What stops it is doing the ORIENT reading while the
gate runs and nothing else, or accepting that the previous job's VERIFY is the
base's proof and skipping the gate deliberately rather than compromising it by
accident. H62 killed its own gate once it was no use, which cost nothing it had
not already lost.

**H71 and H73 are the fourth and fifth, in one session, and they are the cheap
version — so here is the control that actually worked.** Both started a VERIFY
and then edited `src/` four minutes in, both times a comment and nothing else,
which is exactly the shape that tempts you to let it run: the edit cannot
plausibly change a verdict, and that is not the point, because a run is a proof
about **a tree** and after the edit there is no single tree it is a proof about.
What made these two cost four minutes instead of seventy was not resolve. It was
reading `git status --short` immediately after the edit — the habit the red-gate
note asks for, used on a green run — seeing a file that should not have changed,
and killing the runner at once (`Stop-Process -Id N -Force` on both the
`npm` wrapper and the `node scripts/suite.mjs` child; the Bash tool's own stop
does not reach either). **Kill it the moment you notice, and do not finish
reading the diff first:** every further minute is a minute of proof about
nothing, and the restart is only expensive in proportion to how long you waited.
The deeper fix is the order the three jobs of that session eventually settled
into — probe, subset, **settle the tree**, verify — where "settle" is its own
step with a `git status --short` and a `node --check` in it, and the VERIFY is
started by a turn that does nothing else.

**Stepping the simulation does not change the picture, so a check that
compares two framebuffers cannot see a `stepFrames`.** What moves the drawn
body is `updateVisual`, which neither `stepFrames` nor `fixedStep` is: measured
in H76, a frame stepped between two `lens.grab()`s leaves the two buffers
**byte-identical over all 3,686,400 bytes**, on both maps. The capsule has
moved, the clock has moved, and the picture has not. So *"this helper advances
nothing"* is **two guarantees with two different detectors** - the clock
(`clock.sim` for a step, `clock.frame` and `clock.wall` for a rendered frame)
and the drawn pose - and the obvious break for the second one trips only the
first. H76's queue entry asked for a clause that "goes red when a `stepFrames`
is put inside `grab()`", and a clause written as *the two pictures are the
same*, which is how the sentence it was holding is phrased, would have passed
that exact mutation. **When a clause is about a helper not advancing the world,
assert the clock as well as whatever the check was looking at** - and when you
break it to prove it, read *which* clause went red rather than that one did.
The demonstration is worth keeping because it is also a free re-measurement of
H73: three grabs with a `stepFrames` inside turned the Warden **0.170rad**,
which is three frames at 0.0567 rad a frame to the digit.

**A split that takes one file out of the 600-line cluster can put another
one in, and the split file's own size is not the number to check.** H75 moved
`strike` out of `animation.js` - 593 lines to 309, with a 327-line
`strikedrive.js` beside it - and the runner's ceiling line still read **12
modules within 50 of 600**, exactly as it had before. The reason was the job
itself: holding the proxy criterion's file name needed a constant and a comment
in `breathcensus.js`, which was at **550**, one line outside the cluster, and
eleven lines put it **in**. One module out, one module in, and the only number
the ceiling reports had not moved - so a job whose entire purpose is that number
would have been recorded as done having achieved nothing. **Read the runner's
own `ceiling:` line after the edit and before the verify**, never the split
file's `wc -l`: the first is the claim the queue entry makes and the second is
the thing it is easy to feel good about. The fix was also the better design -
the constant went to `posecriterion.js`, which owns the membership question and
sits at 331 - so this is the usual shape, where the cheap way out of a ceiling
is to put a thing where it belonged anyway. Watch the threshold: "within 50 of
600" is **551 and up**, so 550 is outside it by one line and a one-line comment
is the difference between eleven and twelve.

**And a job that adds no code at all can do it, which H78 nearly did.** That
job was three lines of clause in `visual.js`; the prose around them - a
constant with a docstring, the argument for the tolerance, why the distance is
horizontal - took the file from 526 to **558**, and nothing in the job was a
split, so there was no reason to look. It took three passes of cutting
comments to land at **550**, which is now where `breathcensus.js` sits too, so
**two modules are one line from the cluster and either will join it on the next
sentence anybody adds**. The rule is not about splits: read the `ceiling:` line
after any edit to a file over about 520, including one that only explains
itself. And the cut is not free - what came out of H78 was the sentence saying
the clause is A1 and A3's shape in full, kept only as a clause of another
sentence, so the file that carries the argument is `PROGRESS.md` and the code
points at it.

**Exit 2 is not always a broken base: Chrome can fail to launch and take the
gate with it.** H80's first gate died about forty seconds in with
`browserType.launch: Target page, context or browser has been closed`, a
`<launched> pid=8328` in the call log and that pid gone by the time Playwright
tried to close it — Chrome started and exited with code 0 before the first page
existed. The build prompt routes a non-zero gate to `## BROKEN BASE`, and filing
this one there would have put a wrong verdict in the record and spent the run:
nothing was broken, the browser just did not come up. **The check that separates
them costs ten seconds**, which is the whole of this entry: a two-attempt
`chromium.launch({ executablePath })` against the same Chrome from a scratch
script, with `playwright-core` imported by absolute `file:///` URL out of the
project's own `node_modules` because a script outside the repo cannot resolve
it. Both attempts came up; the re-run of the gate went green and took twenty-six
minutes. So **read an exit 2 against a launch probe before calling the base
broken** — an exit 2 whose message is about the *browser* is a machine fault
like the audio device's, and the answer is to run the gate again rather than to
write the report. It is the same shape as H45's exit 3 and the audio thread: the
runner has three ways to fail that are not the game, and a verdict that does not
tell them apart is worse than no verdict.

A thing worth knowing before the re-run: **the crashed gate had already stamped
`version.json`**, so the tree was dirty when the second gate started and it said
so (`suite: version.json: the working tree is dirty`) and carried on. That line
is not a problem and not this trap — the gate stamping HEAD and the `Record`
commit stamping the job is D52 — but it is the first thing a `git status --short`
shows after a gate dies, and it is not evidence of anything.

**And "write the markdown while a gate is up" is only true of two files.** Four
markdown files are `fetch`ed as text **at check time**, so a half-written one
reds a check that has nothing to do with the job:

- `HANDOFF.md` — read twice. A hard limit of **400 lines**
  (`HANDOFF_LINE_LIMIT`, and the file sits at 399), and it must contain the
  strings `PLAYTEST.md` and `TRAPS.md`. An edit that crosses the limit for one
  minute reds `traps-md-holds-the-traps-and-handoff-points-at-it`.
- `TRAPS.md` — read twice. A floor of **25** traps counted as `^\*\*` openers
  (`TRAPS_FLOOR`; this file has 86), and it must name
  `--allow-other-runners`, which `runnerguard.js` holds because the orphan entry
  is where a reader of an exit-3 refusal is sent.
- `PLAYTEST.md` — four `##` sections by name, and **every backticked kebab word
  of four or more parts must be a registered check id**. So writing a new
  check's id into it before the check is registered reds `playtest-md-exists-
  is-linked-and-names-real-checks`, and does it from a file that is not code.
- `PROGRESS.md` and `QUEUE.md` are read by **no check**. Those two are the
  genuinely safe ones, and they are where a run's writing mostly goes anyway.

**And do not pipe a background gate through `tail`.** `npm run suite … | tail
-60` buffers the whole run and shows **nothing** until the process exits, so a
thirty-minute gate is thirty minutes with no idea whether it has reached the
yard. Redirect to a file, or let the tool capture it, and read the tail of that.

**A subset of one is not a cheap rehearsal of a check that has a wall-clock
guard in it.** H78 ran `--subset "the-death-camera-frames-the-killer"` twice to
take a before and an after, and the check reported warming its view in **18.6s
on the plant and 14.0s on the yard**. In the full suite the same check warms in
**1.1s and 0.7s**, because an earlier check at site A has already paid for the
compile. The death camera's guard is **16.5s**, and it sits between those two
numbers: the F5 comment above that warm frame exists because the first grab
once fired the guard, force-reinserted the Shade and left the check reading a
camera at the origin. So a subset run of a guarded check is the *worst* case
for it and the full run is the easy one, which is the reverse of the usual
intuition that a subset is a smaller version of the same thing. Two
consequences: a timing read off a subset is not the timing the gate sees, and a
check that passes in a subset has cleared a harder bar than the one the queue
entry is about - so a *green* subset is good news and a red one may be about
the subset.

**And the same thing happens to a source census, with no guard in sight.** H83
ran a one-check subset of `resetcensus.js`'s census and read **16.5s**, wrote
that number into its entry as the check's cost, and found in the verify that
the check takes **278-322ms** - a factor of **59**. Nothing in the check
changed: a census that fetches every module under `src/tests/` is the only
thing loading the tree in a subset of one, and in a full run ninety-six checks
have already pulled the same files and every fetch is served from the browser's
cache. So **the only honest reading of a source census's cost is a full run**,
the way the only honest reading of a drifting number is both runs of a map
(H75). The same arithmetic is why H96 is worth doing and why it will not show
up as a saving in the gate.

**A loaded machine can take the GPU away mid-suite.** One verify came back
with *eight* pixel checks flaky at once and never reproduced. F1 found it: a
**lost WebGL context**. Chrome kills a starved SwiftShader GPU process and
hands it back a moment later; in the window every draw is a no-op, every
`readPixels` reads black, and the drawing buffer reports 0x0 against a
1280x720 canvas. The suite now counts losses, tags the checks that ran in the
window and re-runs them once; the runner prints `GL CONTEXT LOST Nx`. Read
that line before believing any red pixel check. A check that needs to lose the
context on purpose registers `losesContext: true`.

**A slow check may be a wait, not work — look before you optimise it.** A GL
synchronisation waits for SwiftShader to finish building the pipelines the
whole run has queued, so whichever check calls one first pays for all of it:
`a-zero-size-viewport-does-not-blind-the-renderer` read 265s on the plant and
5ms run alone. It cannot be moved for free — `getError` after every check
takes the plant run 753s → 989s and `flush` after every check costs 0ms and
changes nothing — so F11/D48 named it instead: the suite waits, a check
declares `glSync: true` to be waited for, and the ms is on the run line. That
one is handled; the lesson is not. Before reading a check's ms as that
check's cost, put the suspect call on its own clock — `--details` gives the
total and nothing else. And two runs of a map share a page, so a tail one run
leaves behind is a tail the next one pays (F16).

**Timing `renderOnly()` measures submitting a draw, not drawing it, and a
budget built on it bounds nothing.** H36 gave the viewpoint sweep a
per-viewpoint wall-clock budget so it would take nine samples where nine were
affordable and one where they were not. Under SwiftShader it took nine, queued
nine times the commands, and the pipeline tail ran past the 600s `--stall-wait`
and killed a verify forty minutes in. The reason is F11's tail seen from the
inside: **a draw submits in about 1.7ms and the work lands later**, at whichever
check next synchronises, so a clock wrapped round `renderOnly()` reads the
submission and the budget is spent in microseconds however expensive the frame
really is.

Two false starts are worth as much as the fix. **The GPU timer extension is
present under this SwiftShader build**, so gating the sample count on
`getExtension('EXT_disjoint_timer_query_webgl2')` gated nothing - H11's claim
was that it returns *usable* timings on a real driver, not that it is absent on
a software one, and presence is not usefulness. The second false start was to
believe `glError()`. This entry used to say that it **waits for everything
queued, not for the draw just issued**, so that timing a draw behind a backlog
measures the backlog - which is how a probe reading "eight seconds a draw" came
to be dismissed as really being sixty warmed frames of somebody else's queue.
That reading was the right order of magnitude and the dismissal was wrong.

And the third false start, which is the one worth the whole entry: **drain,
then time one synced draw, then decide** does not work either, because
`glError()` is **not a barrier on this renderer**. Measured with `npm run
probe`, at three viewpoints of the plant: nine queued draws submit in 13-24ms,
`getError()` returns **0.6-0.8ms** later, and a real `fenceSync` /
`clientWaitSync` wait then takes **5,480-6,834ms** for those same nine, which
is **610-761ms a queued draw**. So a sweep that drained and timed one "synced"
draw read 2.6-3.6ms of submission and bought all nine samples over again. H36's
first explanation was that the probe never called `lens.look()` and so timed an
empty camera; looking at a real viewpoint reads **lower**, not higher (2.6-3.6ms
against 5.1ms), so the camera was never it. The barrier was.

What works is **not timing it at all**. The only barrier in this page that
really waits is `drainPipeline()`'s fence, and it must **yield to the event
loop** to poll - so it cannot live inside a synchronous per-viewpoint timer,
and there is no honest wall clock here to decide affordability with. A count
that has to be affordable is therefore **declared and not measured**: H36 put
the frame-budget sweep's sample count in the URL, `?viewpointSamples=9`, which
only `npm run bench` asks for and nothing else does. A check that genuinely
wants the renderer drained still declares `glSync: true` so the wait lands on
the run's clock rather than in its own ms (D48) - without the flag the drain
stands the heartbeat still and `--stall` kills the run instead of
`--stall-wait`. The general rule survives in a stronger form: **before timing
anything on this renderer, ask whether the thing you are timing has finished -
and do not believe `getError()` when it says it has.**

**A second WebGL context costs sixteen seconds here, and `getContext` will not
give you a first one twice.** H4 needed to know whether this browser has WebGL2
and probed a throwaway canvas for it. That probe measured **16,240ms**: under
SwiftShader a context is a whole software device, and the cost is paid again for
every one. The real boot would have paid it and then the renderer would have
paid it again, on every page load, inside the runner's 60s harness timeout. And
the obvious fix is worse than the bug: probing the *real* canvas hands three
back the context that canvas already has, because `canvas.getContext('webgl2',
attributes)` **ignores its second argument once a context exists** — so
`antialias`, `powerPreference` and `stencil: false` vanish from `createRenderer`
silently, and nothing fails. The way out was to stop asking separately:
`createRenderer()` returns null when three's own constructor throws, which costs
nothing and cannot disagree with itself. Before adding any WebGL query to this
project, ask whether the renderer already answers it.

**A batch of queued tasks is one turn of the event loop, not many.** H4's first
measurement of "the bake lets go of the main thread between slices" posted ten
`MessageChannel` messages up front and counted how many had arrived at each
slice. Messages queued together are *delivered* together, so one turn read as
five and the check reported "the page got a turn in 2 of the 5 gaps" — a real
number measuring the wrong thing. Queue one marker per gap and require that at
slice N exactly N have run. The same caution applies to any "did something else
get a chance" test: what you are counting is turns, and a batch is one.

**A per-run number printed once is a per-run number nobody can compare, and a
`break` in a summary loop hides a whole map.** The runner's quality line - the
one that says what `auto` *would* have picked on this machine - ran over
`r.runs` and `break`ed after the first. The suite runs two maps, the probe reads
the machine **times the scene**, and the two maps disagree: 8.70ms and `low` on
the plant against 5.30ms and `medium` on the yard. The summary showed one of
them. So the fact that one machine gets two answers - which turned out to be a
real defect in what a friend's browser remembers, **H25** - sat invisible in the
output every session reads for a month, while `HANDOFF.md` dutifully quoted the
single number it was shown. When a measurement is per map or per run, print it
per map or per run; the whole value of two readings is in their difference, and
a loop that stops at the first one throws that away while still looking like it
reported something.

**One `AudioContext` device error per run pair is the machine, and the code
side of it is closed — do not re-litigate it from the count alone.** *"The
AudioContext encountered an error from the audio device or the WebAudio
renderer."* has turned up in two of the seven verifies on record (H27 on the
yard, H29 on the plant; H28, H30, H31, H32 and H25 clean - the last **four in a
row**, which is the exact shape of evidence H28 mistook for a closure once
already, and a longer streak is not a different kind of evidence). It has been written off once
and brought back once, which is the real trap: **an intermittent fault is not
closed by an absence**, and H28's entry said "that closes it as the machine"
after a single clean verify. What H32 established, so that nobody measures it
again:

- **Exactly one realtime audio context exists per page.** `AudioSystem.unlock()`
  returns `this.context` when one exists, and it is the **only** place in the
  whole of `src/` that names the constructor — one module, three lines, held now
  by `one-module-owns-the-audio-device-and-an-offline-render-gives-it-back` on
  F13's model. The "second context on a device Chrome has no audio for"
  hypothesis is **false**.
- **The "WebAudio renderer" half is ruled out too.** A run builds **seventeen**
  `OfflineAudioContext`s (sixteen sounds in `tests/soak.js`, the scuff in
  `tests/scuff.js`), and every one has rendered correct samples in every run on
  record. A renderer that errored would have failed a render, and
  `every-sound-renders-to-samples-that-match-section-14` would be red. It never
  has been.
- So what is left is the **device**: one live context, resumed, in a headless
  Chrome launched with `--mute-audio` and `--autoplay-policy=no-user-gesture-required`,
  on a Windows box whose audio endpoint is nobody's business here.

**And H74 is the fourth, and the first to red a check rather than only log a
line.** 2026-10-15, plant run 1, **336s in** - the same second of a run as
H39's, which is the most interesting thing about it. What was new is the shape:
every occurrence before this was the device being *starved* (H54: thousands of
blinks, a fed ratio and no floor on it, D74), and this one was the context
**suspending itself under a running page** - `running@0ms -> running@6ms ->
suspended@268825ms -> running@583057ms`, unfed 612.4s of 850.2s, fed 0.2798 -
which `the-audio-device-keeps-its-clock-and-journals-the-states-it-enters` calls
the device going away and reds. The verify before it and the verify after it
were both clean of it, so it is still the machine and still intermittent; what
it is not any more is invisible, and **a run that reds on this is not a broken
base and not a job's fault** - read the journal, say which occurrence it is, and
run the verify again. Two things worth knowing when you do. **Both runs of a map
report the same journal, to the millisecond, and that is one fault and not
two:** `suite.mjs` does one page load per map (D1), so both runs share one
`AudioContext`, and a suspension anywhere in that page's life reds both - which
is also why it arrives as `red` rather than as `flaky`. And **the second
verify's red is not evidence the first verify was wrong**: three hours of
headless SwiftShader is what the box had already done by then.

**And H39 is the third occurrence, which arrived the moment the record claimed
a streak.** 2026-10-07, plant run 1, **336s in** - the twelfth verify on
record, and the third to show it (H27 yard, H29 plant, H39 plant). What makes
it worth a paragraph is the timing of the *writing* rather than of the error:
one job earlier, H38 had updated `HANDOFF.md` to say the clean run was "eight
in a row, which is the exact shape of evidence H28 mistook for a closure once
already, so do not take it" - and the next verify showed the error. Nobody has
to argue the point again. **An intermittent fault is not closed by an absence,
and the length of the absence is not an argument**; eight in a row was not
evidence of anything except eight observations of the same condition. The
occurrence also fits the standing hypothesis rather than straining it: it is an
end-of-session verify, 336s into a run, on a session whose own cold GATE
reported **0** console errors that morning. H35 is still three gates, and this
is not one of them.

**And H35 asked the device, which turned out to be starved.** The cold-run
census closed at **six gates, every one at 0** (H11, H38, H36, H42, H43 and
H35's own), so the error sits at 3 of 36 runs with the clean ones no longer
concentrated anywhere - which does not confirm the warming story below so much
as dissolve the pattern it was built on. What H35 built instead is a journal the
device keeps from the unlock (`systems/audiodevice.js`), and the number it
produced is the entry worth remembering: **this machine does not feed its audio
device while the suite is rasterising.** On a full plant run the context's own
`currentTime` gained **461.6s of 814.7s** - the output device went unrendered
for **353.1s, 43% of the page** - with the state reading `running` the whole
way and no error event at all. A 16.5-second subset of the same tree lost 0.8s,
so it is not a startup offset: it accumulates with the run. Two consequences.
**A duration measured against this page's audio clock is a reading about four
pinned cores**, the same way a wall clock round a draw is (F11, D71), so no
verdict rests on it. **H50 asked whether one honestly could and the answer is
no** (D74): fifteen solo full-run readings now sit between `fed` 0.5665 and
0.7481, a band four more runs did not widen, a device that stopped at a run's halfway point would read 0.28-0.36,
and 0.45 would separate them — but **the ratio is a total and a total has no
shape**. 0.28 is a device that stopped once and stayed stopped, and 0.28 is
also a healthy device on a machine twice as loaded as this one, and the solo
spread is already 32% wide with nothing attributed. So the ratio is printed for
ever and judged never, and the one clause it carries is a **sign**: over a
window of thirty seconds the clock moved at all. Do not write a floor on this
number without reading D74 first; `CLOCK_CASES` in `tests/audiodevice.js`
asserts the halfway stop **green** so that writing one turns a row red and
sends you there. **H54 built the shape that page said the total had none of**,
and it carries two traps of its own. The journal is sampled a frame at a time
from `AudioSystem.step()`, and **the rAF loop drives no frames while the AUTO
suite runs** (F4) - so every mark comes from a check that drove one, they
arrive in bursts, and the widest gap between two of them in a full run is
**167 to 275 seconds**. A stretch therefore closes at the **last mark that
still read the stale clock** and never at the mark that saw it move, and a gap
with no unmoved mark in it is a stretch of **zero**: break that and the check
reports a 15.8-second stall on a device that was fine throughout, which is
exactly the statistic D74 is waiting for, invented. `samples`, `sampledToMs`
and `maxGapMs` are in the detail line for this reason - a concentration is a
concentration over what was watched. And **the window that check reports is
not the length of the run**: it is the wall clock between the audio unlock and
the read, so a 532-second subset run gave it **18.9s**, because the
237-second `frame-budget-under-the-check-29-load` and the 225-second pipeline
tail both land *after* it. Four subset runs went into finding one over the
30-second window, and the one that works is written down in H54's
`PROGRESS.md` entry. And the
starvation is now the leading candidate for the error itself, which fits every
property of the thing - intermittent, no stack, mid-run, invisible to code,
never in a cold gate's first seconds. It is **not** a closure, and the
paragraphs below stand as the account of why nobody should write that word.

**What was still unknown before H35, and it was cheap to settle.** Whether it
ever happens on a *cold* machine. All six recorded observations are **end-of-session verifies**,
taken after an hour or more of driving Chrome — so the cold run H27 asked for has
never been recorded. And the joke is that it happens twice a day already: **the
GATE is a cold run**, and no session has ever written its console-error count
down. HANDOFF.md now asks every run to, and **H35** closes the error or names a
new hypothesis once three are on the record.

Two things make a future occurrence worth more than these five. The runner
**stamps every console error with the map, the run and how many seconds into it
the error arrived** — a device error arrives asynchronously from Chrome's audio
service with no stack and is attributed to the page URL, so the Node end is the
only one that knows where the suite was. And the summary **prints the messages**
rather than only the count, which is how the first two got written off by
sessions that had seen a number and not a sentence.

**`npm run bench` must not run beside `npm run suite`, and it refuses to
(H11).** The bench opens a headed Chrome on the real GPU and times frames; the
suite is half an hour of sustained all-core software rasterising. A frame timed
beside one is a reading about a busy machine, and nothing in the number says
so. So `bench.mjs` calls `otherRunners()` before it launches anything and exits
2 naming the pid. The order in a run is: gate, build, **bench**, verify —
the bench goes in the gap, never alongside. It also refuses if the browser
comes up on a software rasteriser, because that is the gate's number wearing
the word bench, and it writes nothing in either case.

**And a cold gate's first seconds are not a reading about this machine.** H11's
gate recorded `auto would pick low here (215.40ms median CPU over 8 frames)` on
the plant. Twenty minutes later, on a byte-identical tree, a three-check subset
read **5.90ms over 9 frames** — and the real GPU reads 3.2-4.1ms. 215ms is a
reading about whatever else was starting on the machine while the page booted,
over eight frames, and the probe takes it once per page load with no way to
know. Two consequences: a probe median from a gate is not comparable with one
from a subset or a bench, and **a run's own timings are not comparable with the
numbers in `PROGRESS.md` unless the probe line looks sane**. This gate's plant
run took 1,078s against the 963s on record, and that is the same fact.

**A plant run can take 960s, and `npm run suite` is four runs.** Nothing of
that fits the Bash tool's 10-minute cap. Start it with `run_in_background`
writing to a file and wait on the file (`until grep -q "suite: " <file>`,
itself backgrounded or in a Monitor — a foreground wait hits the same cap).
Stopping a backgrounded run from the tool does not stop the runner.

**Writing to a file means `> file 2>&1`, and the background `timeout` is a
kill and not a wait.** H31 started its gate as `npm run suite -- --runs 1 2>&1
| tail -60` with `run_in_background` and a 15-minute `timeout`, on a gate that
takes 35. At fifteen minutes the tool killed the wrapper and the pipeline with
it, so **the whole run's output went nowhere**: `tail` buffers to the end by
design, there was no partial output to read, and the output file held the four
characters `[killed]`. The runner itself carried on exactly as the trap above
says, to the end of its run, with its stdout pointed at a pipe nobody was
holding — forty minutes of work with no verdict, and no gate for the job. Two
rules out of it: **redirect, never pipe** (`> out.txt 2>&1`, so a killed
wrapper still leaves everything the runner printed up to that moment on disk),
and **set `timeout` above the longest the run could take** — the cap is
7,200,000ms, a two-run `npm run suite` is about 3,000,000ms of it, and there is
no cost to asking for more than you need. Then wait on the file in a second
backgrounded command. And when waiting on the *process* instead, do not use
`tasklist /FI "PID eq N" | grep N` from the Bash tool: it matched nothing and
returned "exited" immediately on a process that had half an hour left.
`Wait-Process -Id N -Timeout <s>` in PowerShell is the one that answers. And
**`kill -0 <pid>` from the Bash tool lies the same way**: H41 used it as a
liveness guard inside a Monitor loop and it reported a `suite.mjs` with fifteen
minutes left to run as gone, because Git Bash's `kill` looks in its own process
table and not Windows'. One false alarm mid-gate, and it would have been a
wrong conclusion about a dead runner if the file it was watching had not
disagreed. Liveness is `Get-Process -Id N` or `Get-CimInstance Win32_Process
-Filter "ProcessId=N"`.

**And an orphaned runner never dies on its own — it has to be killed by hand,
and a scheduled session can do it.** *(F10 closed one way of making them: a run
whose heartbeat stands still dies naming the check, and SIGINT/SIGTERM tear the
tree down. **H41 found the way that is still open, and paid for it** — the
session that launched a healthy runner simply ending. The 2026-10-08 17:10 run
started a gate at 09:01 and ended at 09:02 with it still drawing, so H41's own
plant gate ran beside a second full suite for 38 of its minutes and took
**2,215,508ms against the 1,105,958ms of the four runs before it**, with `auto`
picking `low` off a 10.30ms probe where this machine reads 5-7ms. **Since H45 the runner refuses
rather than telling you**: it exits **3** before launching anything, naming the
other pid, two ways to end it, and `--allow-other-runners`, which is the only
way past and exists for the reader who means it and will read the report
knowing. **Exit 3 is a refusal, 2 is a crash and 1 is red** - three different
mornings, and until H45 the third did not exist, so a run beside an orphan came
back green with its timings doubled. If you pass the flag you get the old
`OTHER RUNNERS ALIVE: pid N (started) - every timing above was measured against
them` in the summary, `otherRunners` in the report and `besideOtherRunners`
true; read that line before reading any timing. The warning alone was read past
twice before it became a refusal. The two pids below are from
2026-09-23, are no longer on this machine, and the history is kept because it
is what makes the sentence believable.)* The 09-18 17:00 build's runner was still alive
on 2026-09-23: `npm run suite` (pid **9608**) → `node scripts/suite.mjs` (pid
**4792**, a server still listening on 127.0.0.1:54315) → a headless Chrome
tree (pid **8920**) whose renderer had burned 1,975 CPU-seconds. Resist the
obvious inference: it does *not* follow that this is why a plant run went 450s
→ 850s, because E6's run and every gate since were measured with it alive.
Contention is a constant across every timing on record, not something that
separates them. The clean test is a gate run once the processes are dead, and
**H41 finally had one**: killed mid-gate, the yard run that followed came in 3%
over the four runs before it while the plant run taken beside the orphan was
**100% over**. So contention on this machine is worth a factor of two on a
plant run and nothing measurable on a run taken after it, and the paragraph
above is right that it does not explain 450s -> 850s - those two were measured
beside the same thing. F11's run stopped a verify from the tool and briefly
had a second pair (pids 10316 and 11820, 2026-09-23 18:55): stopping kills
the `npm` wrapper only, and `suite.mjs` carried on to the end of its four
runs — about forty minutes — before tearing its own tree down and exiting.
So **F10's teardown holds and nothing new leaked**, but a stopped gate is not
a stopped gate: it keeps the cores it had, and the next run measured beside
it is measured beside it. Let a backgrounded gate finish rather than stopping
it. Find them with

```powershell
Get-CimInstance Win32_Process -Filter "Name='node.exe'" | Select ProcessId,CreationDate,CommandLine
```

and end one with **`Stop-Process -Id <pid> -Force` in PowerShell**. This entry
used to say `taskkill /PID <pid> /T /F` and that **Josh had to run it himself**,
because a scheduled session's sandbox refuses `taskkill` as interfering with a
workload. That refusal is real and `Stop-Process` is **not** refused: H41
cleared a whole orphan tree with it in one call — the `npm` wrapper, the
`suite.mjs`, the Chrome parent and its eight children, eleven pids named
explicitly — and the yard run that followed came in at 790,979ms against
765,105ms, 3% over, which is how we know the contention was the whole of the
plant's doubled figure. Take the tree off `ParentProcessId` first
(`Get-CimInstance Win32_Process -Filter "Name='chrome.exe'" | Select
ProcessId,ParentProcessId,CreationDate`) and be sure of the pids: the ordinary
`chrome.exe` tree is Josh's own browser, the desktop app's renderers are in it,
and a stray `npx serve` from another chat is not a suite.

**A new setting must join H7's round-trip census, and a subset that does not
name it will not tell you.** `changedValues()` in `tests/settingsstore.js` builds
a non-default value for every key in `CONFIG.settings.defaults` and **returns the
name of any key it has none for**, so `a-setting-changed-now-is-the-setting-a-
reload-reads` goes red the moment a setting is added without one. That is the
census working; the trap is what it costs. H10 added two settings, ran three
green subsets first, and none of their regexes reached that check id — so the
failure arrived at the end of a **65-minute** verify instead of in the first
minute. **A job that adds a key to `CONFIG.settings.defaults` runs
`--subset "setting"` before it runs anything else.** H9 was caught by the same
census and got away with it by happening to look.

**A setting outlives the page now.** Since H7, `SETTINGS` is written to
`localStorage` whenever a player makes a decision - a settings row, the role
row, a map card, the end of the tutorial - and read once at boot. A check that
clicks one of those rows has made that decision: put the setting back in a
`finally` *and* save, or the next page load in the same browser context starts
somewhere nobody chose. The headless runner gives each map its own context
(`browser.newPage()` is a new context in Playwright, not a new tab), so the
blast radius today is one page and the two runs that share it - and the two
runs do not reload, so they never read it back. A check that ever reloads a
page widens this to everything after it. The list of what is kept is
`NOT_PERSISTED` in `settingsstore.js`, and the debug gate is deliberately
outside it.

**Two sessions in this repo will collide on decision numbers.** A5 raised its
question as D19 while, ten minutes earlier and unseen, another session had
committed a different D19. Before adding to `DECISIONS.md`, `git log --oneline
-5` and re-read the file — the number you are about to use may have been taken
since you loaded it.

**The routine may be running while you are.** `blackline-build` fires at 17:00
and 02:00 and a run can last hours. Before you commit from a human session,
look at `git status`: a file you did not touch is the routine's in-flight
work. Never `git add -A` then — add your own files by name.

**A scheduled run cannot use the Browser pane at all.** It refuses to start a
dev server unattended, by rule. `npm run suite` is the only gate a routine
has; for a look, `npm run shot`.

**The browser pane never composites.** `document.hidden` is always true,
`requestAnimationFrame` never fires, screenshots time out. Drive frames with
`h.renderFrame(1/60)`, never by waiting for rAF, and verify anything visual
with `gl.readPixels` — see `src/tests/pixels.js`. The one time this bit hard:
an emulated resize left the canvas 0×0 and *all eight* pixel checks went black
at once, and the obvious reading (the last commit broke rendering) was wrong.

**A check that awaits `h.nextFrame()` hangs where frames never fire**, and the
browser pane is such a place. Read `document.hidden` first and fail with a
reason instead. Since F10 the headless runner kills such a run rather than
hanging with it, but the check is still wrong.

**A run of checks never yields a task on its own.** `await` on an
already-settled promise is a microtask, so a stretch of synchronous checks
holds the main thread from the first to the last and nothing outside the page
can see how far it has got. Hence `yieldTask()` at every check boundary (F10);
anything observing a run from outside depends on it.

**The runner keeps 400 characters of a check's detail, and the F4 log is not
in the report.** A diagnostic that matters goes at the front of the failure
line, compact; D5 lost two runs to a trace cut off before the interesting
part. `debugTools.logResult()` reaches the F4 panel in a tab, never the runner.

**`git checkout -- <file>` reverts a break to HEAD, which is not where your
job is.** H63 ran five breaks in a loop - apply a break, run the check, revert -
and reverted with `git checkout --`, which threw away the **uncommitted job**
along with the break. Breaks B, C, D and E then ran against a tree that had
already lost the work they were testing, so every one of them reported the
*first* break's problem and three of the four readings were worthless. Nothing
was permanently lost, because every edit in this project is made by a python
patch script in the scratchpad and the scripts were still there - which is the
second reason to write patches to a file rather than type them.

**So snapshot before you break, and restore from the snapshot.** `cp` the files
you are about to break into the scratchpad, break, run, `cp` back, and `diff -q`
every one of them against the snapshot before the VERIFY. The alternative -
committing the job before breaking it - works too and costs a commit nobody
wants in the log. A `git stash` round trip is the third option and the worst:
one of these loops runs the suite in between, and a stash is exactly the state
a half-finished run should not be in.

**And read a break's output for the clause you broke, not for a red.** H63's
loop printed a red for all five and four of them were the same red. A break
that reds for the *wrong reason* is a break that proved nothing, and the way to
tell is the detail line: it must name the clause the break was aimed at.

**The working copy is mixed CRLF and LF**, with `core.autocrlf` true. A patch
script that assumes one fails silently on the other. Detect per file: read with
`newline=""`, note whether `\r\n` is in it, work in LF, write back the way it
was. A byte-exact match against `\n` content fails silently on a CRLF file.

**Put the arithmetic your write-up claims to a calculator before you write it,
and put it to the table the project already keeps.** H66 was sent to decide
whether a floor could rest on the audio device's `fed` ratio paired with the
concentration of its loss. It measured the readings, reasoned carefully about
the mechanism, wrote the refusal into `PROGRESS.md`, `QUEUE.md` and
`DECISIONS.md`, and **spent a full four-run verify on that tree** - and the
argument was wrong in both directions. One `node -e` loop over the eight shaped
rows of `CLOCK_CASES`, which have been sitting in the file since H54, settled
it in a second: the floor the brief named leaves a dead device green, and the
coverage objection the refusal rested on points the *safe* way rather than the
dangerous one, because a proven unfed span is a lower bound. Both are facts a
twelve-line script can establish. The rule the project already has for checks -
*"a check that reads the constant the derivation read can only ever agree with
it"* - applies to prose with the same force: **a paragraph that reasons about a
threshold is a derivation, and a derivation nobody ran is a guess.** Where a
table of cases exists, run the candidate against every row and paste the result
into the entry. The cheapest instrument in that session beat the most expensive
one by about seventy minutes.

**And the heredoc rule has a quiet failure one layer in: an escape does not
survive the trip.** The paragraphs below say to write a patch script to a file
rather than piping it in, for backticks and for `unexpected EOF`. H66 found a
third way it bites. A replacement string carrying `\'` - a python
double-quoted literal meaning *backslash, apostrophe*, which is how an
apostrophe is escaped inside a single-quoted JS string - arrived at python
through `python - <<'PY'` as a bare apostrophe. The script's anchor assertions
all passed, the file was written, and `src/tests/timedrenders.js` **stopped
parsing**: `Unexpected identifier 's'`, from an entry string closed early by
`plant's`. Cost was a `git checkout --` and a redo. Two rules out of it: write
the script to the scratchpad and run `python -I <path>`, always, and when a
replacement must carry an apostrophe into a single-quoted JS string, **assert
it** (`assert "'" not in replacement`) or write the prose without one.

**Bash heredocs fail on JS content** in this shell — `unexpected EOF` — and
sometimes even inside `python - <<'PY'`. Use the Write tool for new files, and
write a patch script to the scratchpad with the Write tool and run `python
<path>` rather than piping it in. **A patch script must take its root as an
argument and refuse to run without one:** G1's own predecessor defaulted it to
an empty string, which resolved to the current directory and patched the live
tree in the middle of a gate run.

**And the reason to reach for the file every time is what a backtick does on
the way there.** Markdown prose about this project is full of backticked
identifiers, and a backtick inside a double-quoted shell string is **command
substitution** — so an inline `python -c "…"` carrying a sentence about
`scripts/suite.mjs` makes bash *run* `scripts/suite.mjs`, and what comes back is
`//: Is a directory` and a syntax error at line 5 of a file nobody was editing.
H9 lost a few minutes reading that as the runner having broken. The edit itself
never happened, which is the one mercy: the script reached python with a mangled
string and its own anchor assertion refused. Write the script to the scratchpad
and run `python <path>`, and keep the anchor assertion that made the failure
loud.

**And H38 found the failure mode that has no mercy in it.** The paragraph above
describes the loud case, where what bash hands python is nonsense and the anchor
refuses. The quiet case is the common one: a backticked *identifier* with no
slash in it - `auto`, `medium`, `bench only` - is run as a command, the shell
prints `auto: command not found` to stderr among the rest of the output, and
command substitution replaces it with **the empty string**. The script then
succeeds. It patches the file, prints `ok`, and leaves prose with holes in it
reading "would have picked  on both" - which is exactly what a sentence looks
like when nobody reads it again. Nothing failed, the exit code was 0, and the
only sign was four `command not found` lines above a success message. So the
rule is not "write it to a file when the content looks dangerous"; it is to
write **every** markdown patch to a file, because the content that bites is
ordinary prose about this project, and then read the patched lines back.

**Python's default encoding here is cp1252.** A script that opens a markdown
file containing an em dash without `encoding='utf-8'` reads a different string,
and an `anchor in s` that should be true is false. Open with `encoding='utf-8'`
both ways.

**`git checkout --` does not revert a file git has never seen, so the loop
that proves a check load-bearing silently stops reverting the moment the check
is new.** H39 wrote a new module and proved it by breaking it three ways in a
loop - patch, run the subset, read the red, `git checkout --` the file, next
break. The first two breaks were in the new module, which was **untracked**:
`git checkout` printed `error: pathspec ... did not match any file(s) known to
git` on stderr, among a page of suite output, and the break stayed in. So the
second run was measured on a tree carrying the first break, and the third on a
tree carrying both. The reds still named their own lines, which is the only
reason this was recoverable rather than three proofs that proved nothing - the
misclassified entry's complaint was in every run after the one it belonged to,
which is what gave it away. Two rules. **`git add -N <file>` (or a first
commit) before a break-and-revert loop on a new file**, so checkout has
something to go back to. And **read `git status --short` between breaks, not
only at the end**: a revert that did nothing looks exactly like a revert that
worked, and a loop is where that costs the most.

**And `git checkout --` reverts to HEAD, which is not "before my break" when
the work is uncommitted.** The trap above is its mirror and H36 paid the other
side of it an hour later. The break-and-revert loop that proves a check
load-bearing was run against a file that was **tracked but modified**: the
break landed, the red was read, `git checkout -- <file>` ran - and took the
file back to the last commit, throwing away the whole job's implementation
along with the break. The next two breaks then failed to find their anchors,
which is the only reason it was noticed at all. So the rule for a
break-and-revert loop is **keep your own copy and restore from that**: `cp
<file> <scratchpad>/good.js` before the first break, `cp
<scratchpad>/good.js <file>` after each one, and diff the two at the end of
every iteration. `git checkout` is the right tool only when the thing you
want back is what is committed, which during a job it never is.
**And the copies ARE the revert, so a stale copy is a lost edit.** The third
side of the same trap, and H53 paid it inside the script written to avoid the
other two. It copied the seven files it was about to break, correctly - and
then found two more defects, fixed them in two of those files, and ran the
break-and-revert loop. Every restore reverted the two fixes, because the copies
predated them. The loss was loud by luck rather than by design: the fifth
break's anchor was in one of the reverted lines and the script refused, which
is the only reason it was not five proofs taken against a tree missing the
job's own last edits. **Re-copy after every edit, or assert it:** `prove.py`
now refuses to break anything unless every copy is byte-identical to the
tree's file, which is three lines and would have caught it before the first
run. The rule in one line: a break-and-revert loop is only as current as its
copies, and the copies do not notice you editing the tree.

**`cmd.exe` reads the `|` in a `--subset` regex as a pipe, and the exit code
reads like a crashed suite.** H53's proof driver ran `npm run suite` through
Python's `subprocess`, which on Windows runs `npm.cmd` through the shell. The
subset regex is eight check ids joined by `|`, so the shell took the first one
as a command and the rest as a pipeline: five runs exited **255** in under a
second each, having never launched a browser, and the log held
*"'every-check-that-times-a-draw' is not recognized as an internal or external
command"*. A non-zero exit from the runner means **red** (or 2 crashed, 3
refused, H45), so five instant 255s are easy to read as five broken runs of a
broken tree. From a script, call **`node scripts/suite.mjs`** directly with
`shell=False` - no npm, no cmd, and the `--` dance of `npm run` disappears with
it. From the Bash tool, `npm run suite -- --subset "..."` is fine: the quotes
hold, which is why this has never bitten an interactive run.

**And copy every file you intend to break, not only the new ones.** H43 obeyed
the entry above — it copied the two modules it had just written before the
first break — and then broke a *tracked* file it had edited that same hour and
reverted it with `git checkout --`, losing the job's own two edits to it. The
next proof run still reported that file carrying the thing the job had removed,
which reads like a second bug rather than like a lost edit. Partial compliance
with these two entries is the shape the trap takes now: the rule is about every
file the loop touches, whatever git thinks of it.

**A gap between a drawn body and its capsule is a gap between two feet or two
centres, never one of each.** `agent.position` is the capsule's **centre**;
`agent.mesh.position` is written as `_smoothPosition.y - half.y`, which is its
**feet** (`positionreads.js`'s `feel.js` entry quotes the expression).
Subtracting the two raw vectors adds the capsule's half-height to every reading,
and the arithmetic is silent about it. H46 measured all twelve strike states
that way and got `hang` at **0.94m** where H43's table says 0.014m, with
`crouch` at exactly half the standing states - that halving is the tell, because
a crouched capsule is half as tall and nothing else in this model scales with
posture. The wrong numbers were the cheap half of it. The expensive half is that
the same check was placing six candidate eyes off that point to ask `isClear`
about them, so its eyes were 0.9m too high and it **found two states moving that
do not move**, which read exactly like a finding. `feetY` is the accessor the
entity already has. And the reason this was caught rather than shipped is worth
as much as the rule: the new reading was held against H43's independently
measured table and disagreed with it everywhere. **Measure something a previous
job measured, and compare, before you measure the thing nobody has.**

**A hand-rolled probe is not the suite, and the runner is callable from one.**
H57 built three probes of 150ms each that drove `strike()` exactly as
`strikerepeat.js` does - the same twelve states, twice each, in order - and
every one of them passed while the suite was red. What reproduced it was
running **the real checks through the real runner** inside a probe:
`h.debugTools._autoTests` is the live list, so

```
const want = h.debugTools._autoTests.filter((t) => IDS.includes(t.id));
const report = await h.debugTools.runAutoTests({ subset: want, label: 'PROBE' });
return report.results.map((r) => ({ pass: r.pass, detail: r.detail }));
```

reproduces a check's own verdict, with its detail line, in **42 seconds**
against a `--subset` run's 2.6 minutes - and it will run the checks *before* it
too, which is usually where the state that breaks things comes from. Reach for
this the moment a probe disagrees with the suite: the difference between them is
never nothing, and it is the difference that is the bug.

**`strike()` drives a body through a LIVE match, and the Warden will kill it.**
`tests/animation.js`'s `strike` walks the Shade several metres down a lit lane.
Four rifle rounds kill it, and `combat` lands them: H57 read
`combat:shot/warden`, `impact`, `damage/body`, `damage/headshot`,
`combat:death` - twenty-two events inside one sprint, `health` 0, `ragdolled`
true. **The failure does not look like a death.** `strike` reports what the body
did not do, so a killed Shade comes back as *"the sprint did not bring a leg
furthest forward (speed 0.0)"* or *"a crouch at 0.0 m/s did not slide"*, and an
afternoon goes on the gait. Three of its four callers open with
`initMatch({ ai: false })` and that is the whole defence; `strikerepeat.js` did
not, inherited `quiesce()`'s **`ai: true`** restore, and had been getting away
with it since H52 because every strike was short. **A longer strike, or a slower
machine, is a longer exposure** - so this is still a matter of time for the
other three, which is **H72**. Check `shade.health` before believing any
`strike` failure about speed.

**Two subsets of different sizes are not a before and an after.** H57 read a
check at HEAD with three ids in `--subset` and again after its change with
eleven, saw a state stop being reached, and could not tell its own regression
from a pre-existing skip the smaller subset had never exercised. The answer is
one more run, not more reasoning: `cp` the changed files aside, put HEAD's back
from the snapshot, run **the same subset**, and diff the detail lines. It cost
2.6 minutes and it is the only evidence that separates the two.

**A coverage check cannot see a connectivity fault.** Three times now: the A1
constant that stayed green with the step at 2m, the HUD check that was green
only because of who ran before it, and A1's ground that was two islands while
every spawn, waypoint and site sat happily on one of them. Before believing a
check on a *set*, ask whether it would notice the set being cut in half.

**`renderFrame` and a lens do not mix.** The frame re-parents the camera to the
actor's rig every time it runs, so a lens pointed at the floor is pointed at it
no longer after one `h.renderFrame()`. Press debug keys with
`debugTools.pollKeys()` while a lens is up, and do anything needing the frame
after `lens.restore()`.

**Never time `readPixels`.** It blocks on a GPU sync and copies megabytes; it
reported a 2ms frame as 14ms. Use `lens.renderOnly()`.

**Warm up before measuring — the AUTO suite counts as measuring.** The first
draw after a load compiles shaders. A run straight after a reload reported
`hall-north` at 17.80ms against an 8.33ms ceiling; warmed, the same viewpoint
is 1.22ms. Drive 60 frames of `renderFrame(1/60)` first.

**A wall-clock guard and a cold view do not mix.** The death camera's guard
(16.5s) is measured on the wall clock by design; the first draw of a view the
renderer has not seen compiles for tens of seconds headless (39s at site A),
and `readPixels` blocks until it is done. Such a check gets the guard, not the
picture — and red only when run alone, because in the full suite an earlier
check paid the compile. Warm the view first, and listen for `deathcam:guard`.

**Noise events come from a recycled pool of 48.** Copy the fields you need; a
retained event gets overwritten (a landing read 8m instead of 10m because a
Warden footstep reused the slot).

**A check may leave anything behind except presentation.** Since F2 the runner
calls `h.resetPresentation()` before every check, because one that rendered a
frame behind a menu used to leave every HUD-reading check after it reading a
stale DOM. Match state is still the check's own business, and `initMatch` at
the top remains the way to start clean.

**The pulsing site marking pollutes pixel samples.** Sample off it.

**Four rifle rounds kill the Shade, and since C5 the Warden lands them.**
God-mode it (`h.debugState.godMode = true`) in any long test or the AI ends
your measurement window — and put it back.

**Smoke blocks AI sight entirely and a seen flashbang blinds it** — so the
check-29 load only coexists with gunfire if the smoke is off the firing line.

**`SETTINGS.x` is the live value. `CONFIG.settings.defaults.x` is a seed.**
Reading the latter compiled fine and silently broke the difficulty and match
length controls for thirty phases.

**One console warning during the suite is expected** — the death-camera check
deliberately fires its own wall-clock guard.

**A check that emits half an event leaves the other half behind.** The audio
check emits a synthetic `gadget:detonate` for the sound; effects hears it too
and spawns a cloud with no gadget behind it, which
`effects-drain-when-idle` calls a leak. Pair the event with the registry
effect, or clean up after it.

**If a rendered sound ever answers differently between two runs, something is
random.** `every-sound-renders-to-samples-that-match-section-14` was flaky
until B2 found `renderOffline()` drawing its noise from `Math.random`; it
seeds a private `mulberry32` now.

**If the runner says `suite: crashed:` with no page error under it**, the
harness never loaded for a reason the page did not report — look at
index.html's import map first.

**A backtick inside a CSS template literal is valid JavaScript**, so
`node --check` says nothing and the page dies at load. `menucss.js` and
`briefing.js` hold their stylesheets in template literals; H8 wrote a CSS
comment mentioning two class names in backticks, the way every other comment
in the project names an identifier, and the first of them closed the literal.
What followed became a tagged template, and the browser reported
`hex(...)hex(...).value is not a function` from a file with no such call in
it — a minute of staring at the interpolations before the comment. **Never
put a backtick in a comment inside a template literal**, and read any
`is not a function` naming a helper twice over as a literal that ended early.

**Which of two `window` listeners runs first is not yours to choose, and
`preventDefault` does not unsend an event.** `Input` and `Menu` both listen
for `keydown` on `window`; whichever was constructed first runs first, and an
event dispatched straight at `window` — which is how a check presses a key —
runs both of them whatever phase they asked for, so `stopPropagation` does
not help either. H8's press-to-bind hit this: the key that bound jump was
also *pressed* as jump, and a `clearAll()` at the moment of the bind was
undone by the very event that caused it. The fix that works whichever way
round they run is a gate held open to the keyup (`Input.swallowPress()`).
Before writing "the menu swallows this key", check who else is listening.

**A moved method can reference a module constant that did not move.** Both F3
boot failures were this (`P`, `THREE` used in `mapgen.js` without an import);
`node --check` cannot see it and only the code path that runs at boot reports
it. After moving code between modules, grep the new file for every bare
identifier the old module declared at top level.

**And the mirror of it, which is what the subset misses.** H46 carved the eye
choice out of `photographHere` into `chooseEye`, inside the same file. `focus`
moved with it; `lens.look(eye, focus)` stayed behind, pointing a lens at an
undefined variable. Every check that photographs a pose threw *"Cannot read
properties of undefined (reading 'isVector3')"* - and the job's own subsets were
all green, because they ran the **new** check, which never calls the function
the code came out of. Two rules. **A function extracted from another is a change
to the caller**, so the identifiers to grep for are the ones the caller still
uses and the extraction took away - and if the extracted piece decides two
things together (where the eye is *and* what it was required to see), it returns
both or the second one is lost. And **the subset to run after moving code is the
one that exercises what you moved it out of**, not the one that exercises what
you wrote; it cost a 65-minute verify to learn which of those two is the real
test.

**`MultiplyBlending` needs `premultipliedAlpha: true` on the material in
r180.** Without it three logs a warning once a frame and draws the mesh with
normal blending — a white texel lands as opaque white. E4's first subset had
161 console errors; the runner's `consoleErrors` count is where it shows first.

**A dark surface hides its texture in a level or two.** Measure a texture under
a lamp (a surface at luma 80–100), and by difference — the frame with the map
minus the same frame with `material.map = null` — so the lighting's bands
cancel and what is left is the texture.

**An sRGB texture multiplies harder than its texel says.** A grey texel of 0.88
is 0.75 linear, and the surface it multiplies is lit in linear: E4's first
grime took a fifth off a lit floor where the texel promised a tenth. Budget the
darkening from the pixels, not the texel.

**`npm run suite --details out.txt` writes no details, and says nothing.** A
flag has to come after npm's own `--` to reach the script: without it npm reads
`--details out.txt` as its own config and `scripts/suite.mjs` is handed no
arguments at all. H23 lost a verify's worth of per-check readings that way -
the run itself was perfectly valid, four runs at the defaults, but the file it
was told to write never appeared and nothing complained, because a runner
cannot tell a flag it was never given from a flag nobody wanted. The same
swallow applies to `--runs`, `--subset`, `--map` and `--query`, where the cost
is worse: `npm run suite --runs 1` is a silent **four-run** suite. Every
example in `HANDOFF.md` has the `--` in it; copy one rather than typing it. And
when a run is meant to produce a file, check the file exists before reading the
run as the measurement you asked for.

**The import order in `tests/index.js` is not the registration order.** The
imports are grouped by subject and the `register...(debugTools)` calls at the
bottom set the order checks actually run in, and the two disagree. H54 read the
imports and concluded that `performance.js`'s 210-frame check ran *before*
`audiodevice.js` read its journal, because `audiodevice.js` is imported at 101
and `performance.js` at 88. The calls say the opposite -
`registerAudioDevice(debugTools)` at **84 of 86** and
`registerPerformance(debugTools)` at **85** - so the densest block of frames in
the whole suite lands *after* that read, which is the finding the job filed as
**H65**. Two subset runs were spent on the wrong model of the run. Any question
about what runs before what is answered by the calls:

```
node -e "const fs=require('fs');const i=fs.readFileSync('src/tests/index.js','utf8');const m=new Map([...i.matchAll(/import \{ register as (\w+) \} from '\.\/([a-z0-9]+\.js)';/g)].map(x=>[x[1],x[2]]));console.log([...i.matchAll(/^\s*(register\w+)\(debugTools\);/gm)].map(x=>m.get(x[1])).join(' '))"
```

**Three censuses read a Resource Timing buffer that is full, and the default is
250.** `performance.getEntriesByType('resource')` is the right instrument for
"what did this page really load" - `donedef.js`'s rule, *the modules that
actually ran, never a guess at the import graph* - and
`no-network-beyond-the-three-cdn`'s own detail line reads **"250 requests"**.
That is exactly the buffer's default size, nothing in `src/` calls
`setResourceTimingBufferSize()`, and nothing listens for
`resourcetimingbufferfull`, so the page sits at the cap and an entry past it is
dropped in silence. The three readings are intact today only because modules
load at boot and sit at the **front** of the buffer (181 of 181 under `src/`,
95 of 95 under `src/tests/`), which is luck. The census actually exposed is the
**network** one, whose whole job is to see every request. The reading in
`PROGRESS.md` used to be **47**, so the cap was crossed in the last forty jobs
and no line said so. **H67** raises it and holds it. Until then: a count of 250
in that detail line is not a measurement, it is a ceiling.

**An object spread copies a getter's value, not the getter.** H27 split the
seeded rng into two streams and built the simulation's as
`export const rng = { ...streamOver(rngState), reseed, get seed() {} }`. The
helpers came across fine, because they are functions closing over the state —
but `calls` is a **getter**, and spreading evaluates it once and writes the
number. `rng.calls` was therefore frozen at 0 for the life of the page, and
`debugState.rngCalls`, the determinism canary the F3 overlay shows, read zero
draws forever. **No check would have caught it**, because nothing asserts that
field: it exists to be looked at by a human. It was found by a six-line
`node -e` script run against the module before the suite ever saw it, asserting
the properties two streams owe each other. Use `Object.defineProperty`, or
build the object and attach, and keep the reason at the line. And the wider
lesson, which this project keeps meeting from the other side: **a field nothing
reads is a field that can die quietly** — if a value is a canary, something has
to assert it, or it is decoration.

**The strong source reader cannot read its own line, and a check that quotes
its subject reports itself.** `sourcetext.js`'s `codeOnly` empties quoted spans,
and its own first statement is a pattern *over* single-quoted text - so reading
`sourcetext.js` as code mangles the very line you went there to find. H68 hit it
building the clause that holds *only this module may spell either reader*: the
weak reader's line survives a code read and the strong reader's does not, so the
clause asks `uncommented`, where a regex literal comes back whole. That leaves
every module's **strings** standing, which is the second half of the trap - a
check that writes its subject out as a string literal and then greps the tree
for it finds **itself** first, and reds on a clean tree. The way out is the one
`grabworld.js` already used for a different reason: hold the pattern as **data**
and assemble it at load (`['/^[	 ]*(', ...].join('')`), so the whole spelling
appears nowhere in the file that is looking for it. The general rule, which
`quiescesites.js` states from the other end: **`codeOf` strips a string and
leaves a regex literal where it found it**, so which of the two you write your
needle as decides whether your own file is in your own census.

**A builder's worktree outlives its builder, and nothing removed one for
three weeks.** The Agent tool's `isolation: "worktree"` makes a full checkout
under `.claude/worktrees/` and a branch for it; the builder finishes, the lead
cherry-picks its commit, and the tree and the branch stay - seven of them by
2026-11-19, two with uncommitted files, every one making `git worktree list`
harder to read at exactly the moment a run checks a new builder's base (H109).
**The lead removes them once the batch is verified**: `git worktree remove
--force <path>` (`--force` twice for a locked one) and `git branch -D <branch>`,
which has to be `-D` because a cherry-picked commit is never an ancestor of
the branch. Before removing one with dirty files, diff them against the branch
- M1's four were the GL fix that had already landed, and that is the only
reason they could go unread.

**The two runs of a map share one page, so a check that breaks the game
breaks every check after it — in the next run.** `scripts/suite.mjs` calls
`page.goto` *outside* the `for (let i = 0; i < RUNS; i++)` loop, so run 2 of a
map inherits whatever run 1 left behind. M5's camera-feed check proves the feed
hands the one camera back across a render that fails, which means inducing a
throw inside `post.render` — and that throw unwinds past post.js's closing
`camera.layers.mask = mask`, leaving the one camera on layer 0 and blind to
`render.overlayLayer` for the rest of the page's life. The checks register
`post.js` (line 72) and `pixelfloors.js` (88) before `camerafeed.js` (131), so
run 1 of each map ran them clean and green, and run 2 ran them poisoned: the
post-OFF path draws the world with whatever mask the camera carries, the hit
marker is the feedback quad, the feedback quad is on the overlay layer, and the
clause read "the hit marker changed nothing". Four reds, two checks, two maps,
one leaked integer (H115). The tell was the shape: every one of them was in the
`flaky` list with outcomes `[true,false]`, failing only in the **second** run of
each map — a fixed check order plus a shared page, never a flake. **A check that
deliberately damages the game puts it back**, even where the damage is something
the game itself would restore in a frame that completed, and even where the
clause rightly declines to *assert* that value.

**A worktree has no `node_modules`, and the suite can run from one anyway.** To
prove or attribute a job without landing it, link the main checkout's
`node_modules` into the worktree (`mklink /J <worktree>\node_modules
<main>\node_modules`) and run `node scripts/suite.mjs` from the worktree: it
serves that tree's `src/`, and the one-suite-at-a-time rule still holds across
the machine. 2026-11-22 put J5 and J7 on separate trees this way and ran a base
control from a third, and the branch never moved (D103). **Take the link out
with `rmdir` before any `git worktree remove --force`**, so a forced remove has
no junction to walk into, and expect `version.json` stamped in the worktree -
which is why that remove wants `--force`. `node_modules` holds only
`playwright-core`; three is in the repo.

**A synthetic `gadget:detonate` is half an event, and for `type: 'smoke'` the
other half is a real cloud.** `effects.js` hears the emit and calls
`smokeBurst`: 100 sprites with **no gadget object behind them**, so
`h.gadgets.effects.count + h.gadgets.projectiles.length` stays 0 and
`effects-drain-when-idle` rightly calls them a leak - and `idleFor` in
`tests/assertions.js` is never reset by `initMatch`, so the number it names is
the whole run's idle sim time and tells you nothing about when the cloud was
made. **Reset the effects after any non-frag emit**: `h.effects.reset()`, one
line. `tests/audio.js` paid for this first and documents it, `tests/quality.js`
second, and `tests/impactfeel.js` third (P6, 2026-11-23) - where it also cost
**three verifies**, because the check then renders 80 frames from 2m inside the
cloud and a camera buried in 100 full-screen transparent sprites under
SwiftShader is what a 240s frozen heartbeat looks like from outside. The lesson
twice over: **a subset is not indicted until the full suite has been tried**,
and a trap cured by a comment in three files will happen a fourth time (H130).

**A stall is not one thing, and the warm-up's first frame is not the expensive
one** (H131, 2026-11-24). Three runs of one tree on one evening ended three
ways: a 31-check subset at the default **4 of 8 cores** died with the heartbeat
stood still **601s in `phase: pipeline-wait` at 31/31** - after every check had
passed, inside the final drain; the same subset **unpinned** (`--cores 8`)
**completed** both maps; and the same subset unpinned again, twenty minutes
later, died **241s in `running` at 13/31** on
`one-module-owns-the-audio-device-and-an-offline-render-gives-it-back`. On
2026-11-23 the same tree froze twice inside the **warm-up**, at frame 57 of 60.
Five attempts, four stall sites, one complete run with the same flags as a
crash. **So no single run tells you whether the base is sound**, and the shape
of the failure names nothing: the drain, a mid-run audio check and a warm-up
frame are all the same renderer running out of a budget it used to fit inside.

The instrument that made this readable is the `warm-up:` line
`scripts/suitereport.mjs` now prints per run, from `frameMs`/`warmMs` on the
beat, and the same two numbers in the watchdog's stall message. Its first
reading **kills `suite.mjs`'s own comment** that "the first draw of a cold map
compiles shaders for tens of seconds (F5)": the plant's **frame 1 costs 10ms**
and the other 59 cost **36,860ms**, with the dearest single frame **44, at
9,453ms**; the yard reads 9ms, 20,584ms and frame 38 at 8,078ms. The expense is
**late and lumpy**, not cold and front-loaded - which is why "frame 57" was
never a clue, and why a stall can land anywhere. On the same runs the **pipeline
tail was 434,012ms of 556,562ms (78%) on the plant and 291,204ms of 386,798ms
(75%) on the yard**, against the 78ms-to-13,569ms H125 measured six weeks of
commits ago. Read the `warm-up:` line and the tail together before blaming a
check.

**The background, measured and not guessed:** 8 logical cores, 12GB with
**2.6GB free**, and another project (RicochetRoyale) holding **13 node
processes and five vite dev servers** up, beside Josh's Chrome. No orphaned
headless Chrome existed. **Do not kill any of it** - the cure, if it is one, is
Josh closing the other project's servers, which is this line and a sentence to
him, not something a run does by force. And **`--stall`/`--stall-wait` stay
where they are** (D100, P3): a budget raised to cover a machine this loaded
stops being evidence about anything.

**Unproven since 2026-11-27** (P16). That night the servers were down and a
full verify died at 273 of 280 anyway, identical to the row to 11-26's stage,
while a plant run at `2cc1d86` - the 11-22 tree - completed on the same machine
an hour later with free memory down to 0.50GB. The load is not cleared, but it
is no longer the explanation the record leans on: the stall is bisected by diff
against the 11-22 tree.

**A healthy canary does not predict a completable verify, and the fourth stall
site is why** (2026-11-24, the 17:00 run). P8 made the census canary the opening
move on the theory that a subset which finishes cheaply says the machine can
finish a run. It cannot, and one night killed the theory: the canary came back
**green in 4m51s** - 24 of 24 on both maps, nothing red, nothing flaky, 0
console errors, the default pin - and the full two-run verify it licensed
**died 28m40s later**, exit 2, with the heartbeat frozen 240s in phase
`running` (the ledger's row for it). That is a
**fourth** stall site after the final drain, the mid-run audio check and
warm-up frame 57, in a third phase, with 272 checks already passed. So the deaths do not belong to one site or one phase. **But they are not accumulation either, and P12
corrected that reading the night it was written**: last night's two deaths came
at **13/31 and at 31/31 inside five-minute runs**, and tonight's came inside
*one map-run* (a healthy plant run is about **24.7 min** - 1,482,807ms on
11-22 - against the 28m40s this one reached), which is the very unit a staged
verify is built from. Read it as a **per-minute hazard**: a longer invocation
is likelier to die because it is exposed longer, not because it has piled
anything up, and no stage length is known to be safe. A green canary says the
suite starts, not that it ends - a floor and never a forecast. **And a killed
run leaves no `--details` file at all**: tonight's kill lost **272 verdicts**
that had already passed, which is what H134 is queued to fix. On the same machine, same hour: 8 cores,
**2.69GB free of 12GB** at the start and 3.41GB once the dead run let go, the
other project still holding 13 node processes and four or five vite servers,
and the gate running about **35% slower per run** than a healthy one (28m40s
for most of one run of four, against roughly 21 minutes a run). Warm-up that
night was **56,985ms** on the plant (frame 1 11ms, slowest frame 29 at
16,181ms) and 30,877ms on the yard - *dearer* than the 36,870ms H131 measured
the night before, on the same commit, which is the load moving and not the
code. **Subsets finish; long invocations do not.** Four full verifies have now
failed in three nights at four sites.

**The deaths are at the END of a run, and that is the fourth reading of the
same evidence in two days** (2026-11-24, the 17:00 run, three runs in one
evening). Two readings have now been wrong. H131's was "the warm-up is cold and
front-loaded" - dead, frame 1 costs 10ms. Mine was "the deaths are late, from
accumulation" - dead, P12 killed it with last night's deaths at 13/31 and 31/31
inside five-minute runs. P12's own was "a per-minute hazard, so a shorter
invocation is likelier to finish" - and **three stages run under it that same
evening said otherwise**:

**The ledger.** Every heartbeat kill on record from 2026-11-23, one row each,
oldest first, read by H137 out of the HANDOFF.md, PROGRESS.md, QUEUE.md and
DECISIONS.md of the runs that first wrote them. A cell the record does not hold
is the word `unrecorded` and never a guess; a death is counted here and never
dropped (`traps-md-holds-the-traps-and-handoff-points-at-it` holds the rows).

| date | run | map | died at | phase | elapsed | in flight |
|---|---|---|---|---|---|---|
| 2026-11-23 | 02:00 J2/J3 proof, first | unrecorded | 61 of 63 | `pipeline-wait` | ~26m | `every-check-that-times-a-draw-says-whether-its-verdict-rests-on-the-clock` |
| 2026-11-23 | 02:00 J2/J3 proof, second | unrecorded | 62 of 62 | `pipeline-wait` | ~26m | unrecorded |
| 2026-11-23 | 17:00 full gate | unrecorded | 275 of 277 | `running` | unrecorded | `a-hit-stops-the-picture-without-costing-the-simulation-a-step` |
| 2026-11-23 | 17:00 narrow, 17:49 | unrecorded | 57 of 60 | `warming` | ~5m | unrecorded |
| 2026-11-23 | 17:00 narrow, 18:00 | unrecorded | 57 of 60 | `warming` | ~5m | unrecorded |
| 2026-11-24 | 02:00 subset, pinned 4/8 | unrecorded | 31 of 31 | `pipeline-wait` | under 5m | unrecorded |
| 2026-11-24 | 02:00 subset, unpinned | unrecorded | 13 of 31 | `running` | under 5m | `one-module-owns-the-audio-device-and-an-offline-render-gives-it-back` |
| 2026-11-24 | 17:00 full verify | plant | 272 of 279 | `running` | 28m40s | `a-climbing-cell-outside-its-stairs-declared-width-is-never-firm` |
| 2026-11-24 | 17:00 stage | plant | 269 of 279 | `running` | ~28m | unrecorded |
| 2026-11-24 | 17:00 stage | yard | 258 of 261 | `running` | ~23.5m | unrecorded |
| 2026-11-25 | 02:00 stage | plant | 270 of 280 | `running` | 28m16s | `the-wardens-hud-carries-a-live-feed-from-its-camera-and-gives-the-one-camera-back` |
| 2026-11-25 | 02:00 stage | yard | 259 of 262 | `running` | ~24m | `a-hit-stops-the-picture-without-costing-the-simulation-a-step` |
| 2026-11-25 | 17:00 stage 1 | plant | 273 of 280 | `running` | ~27m | `a-climbing-cell-outside-its-stairs-declared-width-is-never-firm` |
| 2026-11-25 | 17:00 stage 1 retry | plant | 270 of 280 | `running` | ~28m | `the-wardens-hud-carries-a-live-feed-from-its-camera-and-gives-the-one-camera-back` |
| 2026-11-26 | 02:00 stage 1 | plant | 273 of 280 | `running` | ~27.7m | `a-climbing-cell-outside-its-stairs-declared-width-is-never-firm` |
| 2026-11-26 | 02:00 stage 2 | yard | 259 of 262 | `running` | ~23.5m | `a-hit-stops-the-picture-without-costing-the-simulation-a-step` |
| 2026-11-26 | 17:00 stage 1 | yard | 259 of 262 | `running` | ~23m | `a-hit-stops-the-picture-without-costing-the-simulation-a-step` |
| 2026-11-26 | 17:00 sub-stage `^[a-d]`, P14 | plant | 80 of 87 | `running` | ~4m past the beat | `a-warden-starting-a-patrol-leg-anywhere-reaches-its-node` |
| 2026-11-26 | 17:00 sub-stage `^[t-z]`, P14 | plant | 79 of 105 | `running` | unrecorded | `the-state-machines-survive-each-other` |
| 2026-11-26 | 17:00 sub-stage `^[a-d]`, P14 | yard | 79 of 82 | `running` | ~7-8m | `a-landing-a-scuff-and-a-shot-leave-a-mark-you-can-see` |
| 2026-11-27 | 02:00 sub-stage `^[a-d]`, P14 | yard | 80 of 82 | `running` | ~9.5m | `a-hit-stops-the-picture-without-costing-the-simulation-a-step` |
| 2026-11-27 | 02:00 sub-stage `^[a-d]`, P14 | plant | 80 of 87 | `running` | ~8.8m | `a-warden-starting-a-patrol-leg-anywhere-reaches-its-node` |
| 2026-11-27 | 02:00 sub-stage `^[t-z]`, P14 | plant | 79 of 105 | `running` | ~9.1m | `the-state-machines-survive-each-other` |
| 2026-11-27 | 02:00 sixth `^a-[a-l]`, P15 | plant | 30 of 31 | `running` | ~7.5m | `a-hit-stops-the-picture-without-costing-the-simulation-a-step` |
| 2026-11-27 | Josh's session, full verify (P12, the servers down) | plant | 273 of 280 | `running` | ~24.9m | `a-climbing-cell-outside-its-stairs-declared-width-is-never-firm` |
| 2026-11-28 | 02:00 J2b proof subset, 41 ids | plant | 22 of 41 | `running` | ~4m | `one-module-owns-the-audio-device-and-an-offline-render-gives-it-back` |
| 2026-11-28 | 02:00 J2b proof subset, that id removed, 40 ids | plant | 36 of 40 | `pipeline-waited` | ~4.5m | `every-check-that-times-a-draw-says-whether-its-verdict-rests-on-the-clock` |
| 2026-11-28 | Josh's session, J2c instrument at HEAD, run 1 | plant | 39 of 41 | `running` | ~8.1m | `a-blast-shakes-the-camera-by-its-distance-and-ends-on-exactly-zero` |
| 2026-11-28 | Josh's session, J2c instrument at HEAD, run 2, in the check's own drain after its timed frame | plant | 37 of 41 | `pipeline-wait` | ~13.4m | `every-check-that-times-a-draw-says-whether-its-verdict-rests-on-the-clock` |
| 2026-11-28 | Josh's session, J2c instrument at HEAD, run 3 | plant | 39 of 41 | `running` | ~7.6m | `a-blast-shakes-the-camera-by-its-distance-and-ends-on-exactly-zero` |

**The instrument (P17, 2026-11-28).** The two commands below are the ones that
died tonight, and J2c runs them **exactly as written** — same check list, same
default pin, same map — three times at HEAD, three at `2cc1d86`, and three at
`diag-p16-no-j2` if the control is clean. Change nothing in them between trees or
the differential means nothing, and **count the checks the runner reports against
the id count** (H138): on an older tree some ids do not exist, and a subset that
quietly runs twenty checks instead of forty is not the same instrument. Record,
for every run, whether an impact check sat in the subset at all.

```
npm run suite -- --runs 1 --map plant --map yard --details <path> --subset "^(a-hit-stops-the-picture|a-blast-shakes-the-camera|a-new-match-starts-off-the-shake|pause-stops-the-world-without-banking-time|the-rim-light-is-really-on-screen|effect-pools-are-fixed-and-drain|ragdoll-is-lite-and-freezes|hud-reads-the-meter-it-is-shown-beside|a-hud-check-answers-the-same-alone-and-after-a-frame-behind-a-menu|menu-is-the-audio-gate-and-the-only-entry|fixed-timestep-invariants|timescale-scales-feed-not-dt|the-loop-does-not-run-the-game-under-the-suite|f4-probe|single-camera-object|emitter-contract|no-nan-after-sustained-stepping|match-state-rebuilt-on-init|every-runner-reads-one-command-line|one-module-owns-the-audio-device|the-bench-only-list|every-check-that-poses-a-body|every-check-that-draws-a-body|every-check-that-reads-a-world-position|every-check-that-times-a-draw|every-check-that-resets-an-actor|every-pixel-floor-under-tests|a-check-that-drives-the-world-after-a-quiesce|only-sourcetext-owns|the-registry-holds-every-check|the-simulations-stream-is-drawn|the-settle-is-a-function-of-the-circuit|a-reading-grouped-or-compared|the-solvers-read-only-queries|no-network-beyond|no-source-file-outside-config|no-source-file-calls-math-random|the-regression-set-resolves|playtest-md-exists|traps-md-holds|the-suite-refuses-to-run-beside|the-runners-own-summary)"
```

That is **42 prefixes and 41 checks** (J2d, 2026-11-29, counted off a details
file): the 24-check census set plus the presentation and engine blocks and
J2b's three. **`f4-probe` among them is not a registered check** -
`tests/engine.js:185` hands it to `suite.runChecks()` from inside the F4 loop
check's own body, so no `--subset` can ever match it - and every other prefix
matches exactly one check. So **the check counts below are right**: 41 is what a
complete run reads, "39 of 41" really was two short, and the 40-id variant
really does read 40. What is wrong is only the word *ids*: the list holds 42 of
them, one of which can never match, so a reader who counts the list against the
count finds an off-by-one and cannot tell which number to doubt. **J2d's first
reading of this was wrong in the other direction** - it recorded 40 runnable
and the deaths as one short - because it reasoned from the prose instead of
counting the ids a run actually reported. Count them (H138), and **H144** is the
job that makes the suite name an unmatched prefix itself, in one line, instead
of leaving it to a script. It died at **22 of 41** on the plant with the
audio-device check in flight. Drop `one-module-owns-the-audio-device|` from it
for the **40-id** second command, which died at **36 of 40** with
`every-check-that-times-a-draw` in flight, phase `pipeline-waited`. Both in about
four minutes. **And the controls that did not die**, both on the same tree the
same night: that audio id **alone**, green in 18,994ms; and the 18-id subset with
every late census entry removed, which is where J2b's own checks were finally
read. A subset that passes once is not evidence (H125 still) — but a subset that
dies **is**, and that is the one direction this cuts.

**The check a kill names is the last beat the watcher could read (J2c, 2026-11-28).** Since that day the kill line says how many heartbeat reads the page answered
while the beat stood still. **None** means the main thread was held - a long
synchronous check, or a GL call waiting on the software renderer - and then
every read times out, so a check that starts after the held one is never seen
and the named check may be one or several before it. **All** means an await
that never settles, and then the named check is the one. Every J2c death on
HEAD answered none of 24, 60 and 24 reads. So read a `running` row as *at or
before* the check that held the page, not *the* check - the audio-device check
named at 22 of 41 by the 02:00 run settled in under 1.5s three times that
afternoon. **And the shake half of J2's check is a 613-second check** alone on
the plant (D115), green, and its cost is the suite's: a probe runs the same
frames at about 15ms each. Before blaming a site, sample the GPU process (the
suite's Chrome is the one whose command line names
`playwright_chromiumdev_profile`; its `--type=gpu-process` child): about 70
CPU-seconds per 20s is the software renderer working, not wedged.

**`npm run stamp` leaves a dirty `version.json` alone, and the commit chained behind it takes the stale stamp (2026-11-29).**
Every suite run stamps `version.json` in the tree it runs from, so after one
the file is already modified. `scripts/version.mjs` then prints
`version.json: left alone - the working tree is dirty` and writes nothing, and
a `git add version.json && git commit -m "Stamp <hash>"` behind it commits the
suite's stamp under the new hash's name: `09428f8` "Stamp 00f63b2" carried
`d38c6b6`'s, and `40df02b` corrected it. **`git checkout version.json` before
`npm run stamp`**, or read the line it prints before committing.

**A check that only steps the simulation reads a camera that never moves (2026-11-29).**
`h.stepFrames` runs the fixed step and nothing else; the camera rig, the
smoothed position and every pose are placed by `updateVisual`, which runs in
`main.js`'s frame. J16's crouch check stepped 90 frames and read the rig after
each, so it read the same height every frame and passed on any pivot - the pop
it was written to catch included - until J18's drop clause asked for a
difference and got 0.000m. **A check that reads anything drawn from a body
after stepping must call `updateVisual` itself** (no draw is needed), and a
clause that passes on a constant is worth one break before it is believed.

**A conflict resolver that keeps both sides can drop the comma between two rows,
and the file still parses (2026-11-29).** Two branches adding a row after the
same row of a list of objects (`breathdrawn.js`'s `DRAWN`) conflict on the lines
*between* the rows, and keeping both sides kept one `},` + `{` pair: the second
row's keys ran on inside the first, which JavaScript allows - a repeated key is
not an error - so `node --check` passed and the first row silently became the
second. **Read every resolved hunk in a list of objects**, and count the rows
(`grep -c "module: '"`) against what both sides added.

**Read the `in flight` column down the page (2026-11-28).**
`a-hit-stops-the-picture-without-costing-the-simulation-a-step` is in it **six
times** — 11-23's 17:00 full gate at 275 of 277, the yard at 259 of 262 on three
separate nights (11-25 02:00, 11-26 02:00, 11-26 17:00), 11-27's yard sub-stage
at 80 of 82 and 11-27's plant sixth at 30 of 31. A quarter of every death on
record, more than any other id, and on both maps. **It was not a victim of the
stall; it was the stall.** J2b measured it at about **330 seconds** on the plant,
a check emits no heartbeat while it runs, and `--stall` is 240s — so every subset
that reached it was killed, and it was reached last or near-last every time,
which is what the n-of-N columns say. Five nights of bisection went past this
column. The split (D113) takes it to about 47s a half. The two 11-28 rows above
are what is left after it: two census entries that stall only in company, each
reproducible in about four minutes, which is J2c.

The 02:00 pair of 11-23 were read by P6 as J2's own smoke cloud (fixed in
`105b93a`) and stay, because the gate kept dying after it; the first one's id is
the record's `every-check-that-times-a-draw...: after`, the one id in `src/` with
that prefix. The 11-24 17:00 stages are `unrecorded` because the record names the
HUD feed and the hit-stop for them *together* and never says which died on which.
Kills laid to a job's own code (K3, J12, J5, H122; D100, D103) are not here.

The four of 2026-11-27 are the night P14's own unit failed and P15 cut it again.
Two of them pinned a death **exactly**: plant `^[a-d]` voided at **80 of 87** with
`a-warden-starting-a-patrol-leg-anywhere-reaches-its-node` in flight, the
identical n/N and identical id as 11-26, which is the condition P14 named for
returning to the PM; and plant `^[t-z]` voided at **79 of 105** in
`the-state-machines-survive-each-other`, also identical to 11-26. The yard's
`^[a-d]` moved **one check on** - 79 of 82 on 11-26 in
`a-landing-a-scuff-and-a-shot-leave-a-mark-you-can-see`, then 80 of 82 tonight
with that id **passing** and the next one in flight. The last row is the first
death inside a **P15 sixth**, a unit of **31 checks and about five minutes**, and
it stood at **30 of 31** with the same id in flight as the yard's.
So `a-hit-stops-the-picture-without-costing-the-simulation-a-step` has now been
the in-flight id at a death on **both maps** and at three unit sizes - 262, 82
and 31. **None of that may be read as a mechanism** (P14, P15, H125) and it is
not offered as one: it is a count of rows. The P15 sixths that did *not* void
banked the plant's **first completed units in seven attempts**.

The four of 2026-11-26 are the first deaths taken inside a **P14 sub-stage**, and
their three in-flight ids were all new to this ledger when they were written. **None of that may be read as a
mechanism**: P14 says in terms that no sub-stage is evidence about the stall, and
H125 says a narrow subset is not evidence about a stall. They are rows, not a
reading. What the same run *did* bank is three completed thirds - the first
completed units of a verify in five nights - and the per-map sums that confirm
P14's partition against both registries: plant 87+88+105 = **280**, yard
82+78+102 = **262**.

**The count, per check:** `a-climbing-cell-outside-its-stairs-declared-width-is-never-firm` **4** (11-24, 11-25, 11-26 and 11-27 with RicochetRoyale's servers down - the night's full verify, 273 of 280, identical to 11-26's to the row); `the-wardens-hud-carries-a-live-feed-from-its-camera-and-gives-the-one-camera-back` **2** (11-25 twice); `a-hit-stops-the-picture-without-costing-the-simulation-a-step` **5**
(11-23, 11-25, 11-26, and **twice on 11-27** - the yard's `^[a-d]` third and the
plant's `^a-[a-l]` sixth, which is its first appearance on the plant);
`a-warden-starting-a-patrol-leg-anywhere-reaches-its-node` **2** (11-26 and
11-27, both at 80 of 87); `the-state-machines-survive-each-other` **2** (11-26
and 11-27, both at 79 of 105); `a-landing-a-scuff-and-a-shot-leave-a-mark-you-can-see` **1**;
`one-module-owns-the-audio-device-and-an-offline-render-gives-it-back` **1**; `every-check-that-times-a-draw-says-whether-its-verdict-rests-on-the-clock` **1**; and **6 `unrecorded`** - two warm-up
deaths before any check began, two in `pipeline-wait` at or after the last check
(62 of 62, 31 of 31), and the two unattributed 11-24 stages. **Thirty deaths,
twenty-four of them naming a check** (counted off the rows on 2026-11-28, Josh's session - and read the next entry before trusting what any of them names), the full verify of 11-27 with the servers down among them, and the four before it the 02:00 run of 11-27 -
three sub-stages and one sixth, every one of whose `--details` files reached the
check in flight (H136, below). (This paragraph read *"sixteen deaths"* against a
ledger of twenty rows until 11-27; the 11-26 17:00 run added its four rows and
left the prose behind. The rows are the record and the count is now taken from
them.) Two rows died in the **warm-up**, before any check began, so twenty-two
died inside the check list; **nineteen of those twenty-two are at or within ten
checks of a run's finish**, and the three that are not are the 13 of 31 and
**both** `^[t-z]` deaths at 79 of 105. Tonight's four stood at 80 of 82, 80 of
87, 79 of 105 and 30 of 31.
A per-minute hazard does not land nineteen times in twenty-two at the very end,
and shortening the invocation does not move the death **because every invocation
has an end and the end is where it dies**: P15's sixth is a unit of 31 checks and
about five minutes, and it still died at 30 of 31. What shortening the invocation
*did* buy, and this is the one thing five nights of staging has banked, is that a
unit short enough to finish **does** finish - two of the plant's three sixths came
back exit 0 on 11-27, its first completed units in seven attempts - so the cost of
a death fell from 24-28 minutes to about five, while its position did not move. So the honest statement is the narrow one:
**something in the closing stretch of a run stalls the heartbeat for 240s**, and
the foreign load (13 node processes, four or five vite servers, 2.11-3.41GB free - 2.11GB on 11-27, the lowest yet
of 12GB) is the condition under which it bites.

**The check in flight repeats - once on the strict count, twice at most on the
loose one - and this file said "a different one each time" until 2026-11-25 and
was wrong.** Strictly the hit-stop is named twice and nothing else is. If the two
unattributed stages are the HUD feed and the hit-stop, as that night's own text
says by naming three ids for three deaths, then the hit-stop is three, the HUD
feed two, and the five deaths of 11-24 and 11-25 land on three ids. The earlier
"three ids over eight deaths" was therefore also wrong in the other direction:
the record names five ids, not three. **What the ledger cannot say** is whether
the set is small - half of its rows are `unrecorded`. Two of the repeaters are
plausibly heavy work and that is all it is: the HUD feed stands up a second
render target, and `camerafeed.js`'s floors are on HANDOFF.md's
loose-but-declared list. A repeating victim set is **not** a fifth mechanism and
must not be read as one. **Do not write a fifth confident mechanism into this
file without a reading that distinguishes it from the fourth.**

**What 11-26 added, and what it killed.** Both of that night's stages died
where the same map had died before - the plant at **273 of 280** on the
climbing cell with the same last written row,
`the-third-person-boom-never-puts-the-camera-inside-the-world`, and the yard at
**259 of 262** on the hit-stop - so a death is reproducible to the check and
the index, twice over, and the two victims sit five positions apart in the same
stretch of the registry on both maps. Three readings came out of the
`--details` files, which carry each check's own `ms` since H134:
- **The plant's victim is a 4ms check.**
  `a-climbing-cell-outside-its-stairs-declared-width-is-never-firm` ran on the
  yard the same night in **4ms** and passed. "Plausibly heavy work" is
  therefore wrong for at least one of the three repeaters: a check costing four
  milliseconds on one map holds the beat still for 240s on the other. What
  bites is **not the cost of the check in flight**.
- **Check time is about 61% of a run's wall.** The plant's 273 rows sum to
  **805.1s** against ~1,409s from launch to the stall; the yard's 259 to
  **658.4s** against ~1,116s. So ~39% of each run - the two within a point of
  each other - is spent somewhere other than inside a check, and that is the
  stretch in which a 4ms check can go quiet. Nothing measures it: **H139** is
  the instrument, and until it lands this number is two hand sums.
- **The heavy checks are NOT clustered at the end, and that reading is dead
  before anyone writes it.** The last 40 positions hold **18.6%** of the
  plant's cost and **17.5%** of the yard's, against 14.7% and 15.4% of the
  checks - a point or two above even. The dearest check of each run is early or
  mid-run (plant #74 at 85.1s, yard #133 at 81.4s). The tail is ordinary.
None of this is a fifth mechanism and none of it may be written as one. It
narrows the fourth by one clause, and the clause is a negative.

**`--details` flushes as checks settle, and since H136 it reaches the check a
killed run died on** (H134, H136; it stopped dead at `pipelinewait.js` in between). Before H134 the file was one `fs.writeFileSync` at the very end,
so a tail death handed over **nothing**: the 17:00 run of 2026-11-24 threw away
272, then 269, then 258 verdicts that had already passed. H134 landed on
2026-11-25 (`464471d`) and the next two kills left **234** and **214** results on
disk, which is the whole case for having taken it first. **But both files stop at
the same place, on both maps**: the last id carried is
`the-state-machines-survive-each-other`, the final check in `fuzz.js`, and the
very next module registered is `pipelinewait.js` - whose line 158 calls
`suite._runChecks([tail], true)` directly, bypassing the depth counter that
`if (top) this.state.suiteSettled = results` relies on, and so replaces the
carrier with a one-element array. Every later poll then slices from index 234 of
a length of 1 and carries nothing. **So a dead run's file is an account of
everything up to `pipelinewait.js` and nothing after it** - about eleven minutes
short of the kill - and a reader who takes its last id for the run's last
settled check is wrong by thirty-odd checks. **H136 landed on 2026-11-25 (`54a28e0`) and the two stages that died after it measured it twice**: the watchdog named 273 of 280 and the file held **273**, ending on `the-third-person-boom-never-puts-the-camera-inside-the-world`; the retry named 270 of 280 and the file held **270**, ending on `a-warden-starting-a-patrol-leg-anywhere-reaches-its-node`. Both times the in-flight check was correctly absent and both times the count was **nought** off the counter the run died on, against a done-when asking for within five. Read a dead run's file as what it says it is again. `pipelinewait.js` was not the thing to change, and
`pipelinewait.js` is not the thing to change: its direct call is deliberate and
is the only way it can test a top-level tail.
before attempting another gate.**

## A rendered frame costs about 1.3 seconds here, and a 3ms frame is not a drawn one (J2c, P18, 2026-11-28)

**`h.renderFrame` records GL commands; the GPU process draws them behind a
queue.** So the number a check measures around a frame is the recording, not
the drawing, and the drawing's cost arrives later - in one block, when the page
next gives up a task. Measured on this i7-2600 with SwiftShader at
1280x720, 4x MSAA, 17 lights, the post chain and 13 outlines: **median frame
3-6ms, and one block of 7,100ms (unpinned) or 14,000ms (at the default 4-of-8
pin) per task boundary**, which works out at **0.8-1.4 seconds and about 4.4
CPU-core-seconds of real rasterization per frame**. The GPU process holds
**6.15 of 8 logical cores continuously** while the page sits idle: that is a
process rasterizing behind a queue, not a wedged or a spinning one.

**Four things follow, and each cost a night before P18.**

1. **Budget frames, not seconds.** About **180** rendered frames reach
   `--stall`'s 240s; about **90** reach H143's 120s. J2's shake half renders
   **486** (six `peakAt` phases of 81) and takes **613,151ms** - 486 x ~1.3s, to
   the arithmetic. There is no leak in it. P18 holds a check that renders more
   than **60** full-picture frames to J2d's cheap picture, or to a line in its
   header saying why it cannot.
2. **A probe is not faster than the suite, and never was.** Every frame
   geometry reads identically in both (`dpr 1 pixelRatio 1 canvas 1280x720
   buffer 1280,720 level medium post true shadowMapSize 1024 outlines 13/0
   targets sceneTarget 1280x720s4, calls 450 tris 12778 prog 45`), and the
   per-frame costs agree: 935ms a frame yielding in a probe against 1,368ms in
   the suite under the pin, which is the pin's 1.61x. The "about 15ms a frame in
   a probe" that stood for five days was command recording against a queue
   nothing flushed - **and the same entry's "one-time 53,563ms for the first 40
   frames" was 1,339ms a frame, the honest number, read as a warm-up.** If a
   probe and the suite disagree by an order of magnitude, suspect the
   measurement before the trees.
3. **Reread every `warm-up:` and pipeline-tail number in this light.** They are
   not anomalies; they are frames being drawn.
4. **The watcher's "the page answered none of its reads" means a frame is in
   flight.** It does not mean a hang, and the check the kill line names is the
   last beat read and may be several before the expensive one.

**The instrument** is `src/tests/zdiag.js` and `scripts/zdiag-cut.js` in the
`blackline-wt-j2c-diag` worktree: eight phases with a beat and a yield every
ten frames, every frame over a second by its frame number, the scene census at
every mark, and a 20-frame yielding timing with the picture cut. **Measure with
yielding frames**; held frames measure the recording. Cutting the picture to
320x180 with post off is **49.4x** (2,653ms a frame to 54ms), geometry restored
identically - which is what J2d is built on.

## `npm run stamp` refuses in silence, and exits 0 doing it

**Twice in two runs** (11-29 and 11-30). `scripts/version.mjs` writes only from
a clean tree, and when the tree is dirty it prints `version.json: left alone -
the working tree is dirty` and **exits 0** (`version.mjs:115`). So
`npm run stamp && git add version.json && git commit -m "Stamp <hash>"` commits
whatever version.json already held - on both days the closing verify's own
stamp, several commits stale - and the commit message says the hash it did not
write. The tell is that a verify leaves version.json dirty, so the stamp after
it is the one that refuses.

**Do this:** stamp only from a clean tree, and **read what it wrote** (`cat
version.json`) before `git add`. Not `&&`: a zero exit is not a written stamp.
**H148** makes it exit non-zero so the chain cannot ship a stale stamp.

## And "the page answered 0 of N reads" has two readings, not one

Item 4 above (J2c) says it means **a frame is in flight**. I9a's verify
(2026-11-30) adds the other half: since the kill line now names which silence it
saw, `the main thread was held` tells a held thread from a crashed page (`the
page crashed`, Playwright's own event), a dead one (`the page was gone, not
held`, the refusal quoted) and one merely waiting (`the page kept answering`).
**Held plus item 4 is a strong hint**: a rendered frame costs 0.8-1.4s here, so
240s of held thread is some 170 to 300 frames, and the question becomes which
line in the check's body draws them.

**And the frames need not be in the held check's own body.** I9b (2026-11-30)
asked "which line in that body draws them" for four hours and the answer was
**none of them**: the check the kill line named draws **zero** frames and its
whole body costs 833ms. The frames were the **previous** check's, recorded and
never flushed, and the held check was only the next one in line to meet them.
So read item 4 one step wider: `the main thread was held` plus a frame in flight
asks **which check recorded the queue**, not which line of the held one draws.
The `--details` file answers it - look back from the kill for a check with a
large ms and no pixel read, and count the frames its loops record.

## A probe that runs the predecessors as their own suite call hides exactly the bug it is hunting (I9b, 2026-11-30)

`runChecks` ends every `runAutoTests` with `drainPipeline('after the last
check')`. So a probe shaped as the obvious two steps -

```js
await h.debugTools.runAutoTests({ subset: predecessors });   // step 1
await target.run(h);                                         // step 2
```

- **inserts a drain between them that the real run does not have**, and step 2
measures the check on a drained page. That is how I9a came to write H102's
family down as "measured dead": its table queued frames in front of the check
and read `130,465ms of 131,242ms` landing *in the suite's own drain, which
beats* - which is true of a lone subset and false at position 284 of 285, where
the next drain is a check or more away. I9b's first probe repeated the shape and
read the check at **833ms** on a page its real 24 predecessors had just filled;
the 24 cost **598s** against some 250s of the same checks in the verify, and the
**350s difference was the drain** the probe had added. The bug was in the gap the
probe closed.

**Do this:** put the predecessors and the suspect in **one** `runAutoTests`
subset, in their registered order, and read each check's own ms out of
`results` and the run's `pipelineWaitMs` beside them. One call, one drain, at
the end, where the real run has it.

## A probe that mutates `CONFIG` reads flat, and flat looks exactly like a finding (I8, 2026-12-01)

**`CONFIG` is frozen and every module that reads it holds its own alias, so a
probe that assigns into `CONFIG.<section>.<key>` changes nothing the game can
see - and the sweep comes back identical at every setting, which is precisely
what a real null result looks like.** I8's builder swept
`CONFIG.acoustics.damping` from 500 Hz to bypassed with the volume pinned, read
**1.6586s at every single value**, and was one sentence away from reporting
"the damping does not affect the tail" as the measurement that cleared the
recorded hypothesis. It caught it, swept the **live node**
(`verb.nodes.damping.frequency.value`) instead, and got a table that moves from
1.833s to 1.484s across the same range.

Two things follow, and the second is the expensive one:

- **Sweep the node, not the config**, for anything a module has already read
  into a local (`const C = CONFIG.acoustics` at the top of
  `systems/roomverb.js` is the shape, and most systems here do it). A check that
  needs a config value to bite sets it on the live object the system is holding,
  the way `audio.js` exposes `this.renderBoundMs` for exactly that reason (I9a).
- **A flat sweep is not evidence of no effect until the instrument is shown to
  have an effect.** This is F8's model - prove it can see the thing before
  trusting it to report the thing's absence - arriving in a probe rather than in
  a check, where nothing enforces it. A sweep whose every row is the same number
  to four decimal places is a result to distrust first and believe second: real
  null results in this project are noisy, and 1.6586 four times running means
  the knob was never connected.

What it would have cost: the allowance I8 exists to remove would have been
re-justified by a measurement proving the opposite of what it appeared to prove,
and the real cause (the DelayNode's fractional-sample read) would have been
ruled out along with the false one.

## A check that fetches a module's text reds a check in another file, and the red names the file but not the clause (H142, H96, 2026-12-01)

**Nothing under `src/tests/` may `fetch` a path under `src/`: the text comes from
`tests/moduletexts.js`, which reads every module that ran once a page and hands
back the body with both readings.** H96 made that so and left a check holding it -
`the-resource-timing-buffer-has-room-for-every-request-the-page-makes` censuses
every module under `src/tests/` with `/fetch\([^)]*\bsrc\//` on the weak reader -
and H142's clause (h) in `tests/mixer.js` shipped with a bare
`fetch(`${location.origin}/src/systems/audio.js`)` anyway. It cost the run's whole
closing verify: **exit 1, 97 minutes, and two green jobs held back a commit.**

Three things make it easy to walk into, and the third is why this entry exists
rather than a line in the queue:

- **The red lands in a different file from the fault.** `requestbuffer.js` fails,
  `mixer.js` is at fault, and the detail names `mixer.js` but not which of its
  lines - so the reader starts by wondering what a mixer check has to do with the
  Resource Timing buffer. Grep the failing file for `FETCHES_SOURCE` and the
  needle is one line; grep the named file for `fetch(` and the fault is one line.
- **Reading the right model is not reading the right source.** Clause (h) was
  written *"on F8's model as tests/audiocontext.js does"*, and
  `audiocontext.js` does take its text from `moduleTexts` - the clause copied the
  reading and invented the source. A comment that names a file as its model is a
  claim to check against that file, not a citation that discharges it.
- **It never fails locally.** A fetch of an already-cached module is instant and
  correct; the only thing it breaks is a census of who fetched what. So a
  builder's own parse check, a dry run and a 37-prefix subset proof can all pass
  while the thing that reds is two files away and not in the subset.

**The cure is to put the resource-timing check in any subset that adds or edits a
module under `src/tests/`.** It is cheap (a source census, no frames), it is
map-independent, and it is the only check that will say so.

## A `node -e "..."` script with backticks in its text loses the backticked words, and writes the file anyway (N4/K16c, 2026-12-03)

**Git Bash reads the double-quoted string before Node ever sees it**, so every
backticked word inside it is command substitution. Writing K16c's queue entry
that way, bash printed `site-c: command not found`, `k16c-wip: command not
found` and `bodyFits: command not found` - and then **wrote the file**, with
each of those words replaced by nothing. Seven lines of the entry went in
missing their key terms, and `bodyFits(g, a, b, substeps, Math.min(margin,
0.2))` - the one line an unreferenced commit was being traded for - came out as
an empty gap between two commas.

Three things make this worse than an ordinary quoting slip:

- **The failure is on stdout and the success is on disk.** The error lines
  scroll past as *"command not found"*, which reads like noise from a shell
  that could not find a tool, not like a report that the file you just wrote is
  wrong. Exit code 0. Nothing in the written file marks the hole.
- **Markdown about this project is made of backticks.** Every file path, every
  check id, every config key, every branch name is backticked by house style,
  so a record file written through `node -e` is close to the worst case: the
  words most likely to be eaten are exactly the ones carrying the meaning.
- **Reading the file back does not catch it either**, unless you read it
  against what you meant to write. A gap where `` `site-c` `` should be still
  parses as a sentence.

**The cure is never to put record prose inside a shell-quoted script.** Write
it with a *quoted* heredoc (`<<'NAME'`, with the quotes - unquoted, bash
expands the body too) to a scratchpad file, then have Node read that file and
splice it. The same applies to `git commit -m "..."`: a backtick in a commit
message typed at the shell is substituted, and `git commit -F <file>` or a
quoted heredoc is the way. Grep a script for a backtick before running it: if
the script's own text contains one and it is not escaped, it is not the script
you wrote.

## A builder that hands back twice is wedged, and its measurements are gone

**2026-12-08, the 02:00 run, cost R10h a whole run's proof.** A builder started
a long probe, reported an **interim** hand-back ("not finished; ignore if a later
report arrives"), carried on measuring, and then tried to hand back again. The
harness refuses a second hand-back — *"one report per result"* — so **everything
it measured after the interim was unrecoverable.** Asking it twice by
`SendMessage` did not help: the reply never reaches the lead either, because the
agent keeps calling the hand-back rather than answering in the message, and each
attempt returns the same notification saying its newer findings "did not reach
you". Its branch was intact and its code reviewed, so nothing was lost but the
readings — which were the whole job.

**So, in every builder brief that includes a long probe:** say that the builder
gets **one** report, that it must therefore **report once, at the end, with
everything in it**, and that an interim hand-back spends that one report. If a
builder does send an interim, treat the run as having no verdict from it:
its job does not land, its branch is pushed for the next run, and the next
builder re-measures. Do not spend two `SendMessage` round trips finding this
out, as this run did.

A wedged builder is **not** a PM call (P30.7): it is harness plumbing, not a
decision the protocol leaves open, and the PM can no more extract the reading
than the lead can.

## A worktree beside the project cannot run the suite; one inside it can

**2026-12-08, the 02:00 run.** An attribution run was set up in
`../blackline-wt-attrib`, a worktree **beside** the project, and died at module
load in under a minute: *"Cannot find package 'playwright-core' imported from
...\scripts\suite.mjs"*. Nothing was wrong with the worktree or the commit. Node
resolves `node_modules` by walking **up** the directory tree from the importing
file, and a sibling of the project walks up into `Projects\` and finds nothing.

**A builder's worktree works for exactly this reason:** it lives at
`.claude\worktrees\agent-*` **inside** the project, so the walk reaches the
project root and its `node_modules`. That is why builders can `npm run probe`
in their own trees and why nobody had hit this before.

**So: a worktree that must run anything from `package.json` goes inside the
project** (`.claude\worktrees\<name>`), not beside it. The `../blackline-wt-*`
trees that already exist are fine for what they are used for - `git` work and
`node --check`, which need no packages - and `../blackline-wt-int`'s dry run on
2026-12-07 passed only because it checked syntax and never ran the suite. Do not
`npm install` in a worktree to work around this: it duplicates a large install
per tree.
