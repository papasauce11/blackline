# Blackline — plan for autonomous continuation

Josh, 2026-09-08: *"get this game in a more playable/testable state. more
polished, a couple maps instead of 1. more styling / visual elements. build a
way using a routine or two to continue with the project mostly yourself, except
save important/critical design questions for me to approve/decide. you will hit
session usage limits, so your routine/plan should account for this."*

This file is the shape of that. `QUEUE.md` is the work, `DECISIONS.md` is what
waits on Josh, `HANDOFF.md` is the live state. A routine session reads all four
and nothing else to get oriented.

---

## The problem being solved

Every session starts cold and ends when its budget does. It must verify the
way the last fifty phases were verified — driving frames in the Browser pane
and reading pixels back — which only a session on this machine can do. And it
must never make a call that changes what the player can *do* without Josh;
that is the one thing he has asked to keep. How things look and sound it may
decide provisionally, and he overrides.

So the design is three files and a protocol:

| File | Owned by | What it is |
|---|---|---|
| `QUEUE.md` | the routine | Ordered, bounded jobs. Each has a *done-when* a machine can check, a size, and optionally a decision it is blocked on |
| `DECISIONS.md` | Josh | Questions with context, options and a recommendation. Josh writes one line under `decided:`. Nothing else in the repo needs to change for a decision to take effect — the next session reads it |
| `HANDOFF.md` | the routine | Current state, traps, how to run. Rewritten at the end of every session |
| `PROGRESS.md` | the routine | Append-only history. One entry per job |

The routine never edits `DECISIONS.md` except to **add** a question. Josh never
needs to touch anything else.

---

## Where the routine runs

Two mechanisms exist, and they differ in one thing that matters:

| | Local scheduled task | Cloud routine |
|---|---|---|
| Runs | on this PC, inside the desktop app, **only while the app is open** (a missed run fires on next launch) | on Anthropic's machines, unattended, from a clone of a GitHub remote |
| Sees | this working tree, the Browser pane, everything this session had | a fresh clone; no pane; only what the runner script can prove |
| Needs | the headless runner (built 2026-09-08) | a GitHub remote |
| Verification | `npm run suite`: the Chrome on this PC, headless, software WebGL, driven from the Bash tool. The pane refuses to start a server in an unattended run, so the runner is the path either way | the same runner |

**Recommendation: start local.** It needs no new infrastructure and verifies
the way the project already verifies. The cost is that Josh must leave the app
open — overnight, or during the day — for runs to happen. If that proves a
nuisance, the cloud routine is the upgrade, and the headless runner below is
what makes it possible. (Decided: D1 in `DECISIONS.md`.)

---

## Prerequisites

| # | What | Who | Gates |
|---|---|---|---|
| P1 | **The dirty tree verified and committed** | me | everything. Phases 8–11 and the plant-room change are done but uncommitted; a routine must start from a clean, known base |
| P2 | **`QUEUE.md` and `DECISIONS.md` written**, seeded from this plan | me | everything |
| P3 | **The routine prompts written**, installed disabled, then one run watched by Josh before enabling | me → Josh | the routines |
| P4 | **A headless suite runner** — `npm run suite` | me | **done 2026-09-08**, and it turned out to gate the local option too: the first scheduled run found the pane cannot start a server unattended. `scripts/suite-skips.json` carries the one check skipped headless (frame budget) with its reason |
| P5 | **A GitHub remote** | Josh creates; me pushes | the cloud option only — but worth doing regardless, as the only off-machine copy of the work |

---

## The two routines

### `blackline-build` — twice daily

About an hour of work per run (D79, 2026-11-03), counted from the first
builder's start (amended 2026-11-04), up to three builders at once
on jobs whose files do not overlap (D81), each job proved and committed on its
own, and one full verify over the run (P2) whose wait is outside the hour. (Was one per run; Josh,
2026-09-10: *"not running long enough. maybe 2-3 subphases at a time"* - D19,
up to three, suspended by D79 while the four tiers are tested.)

```
1. ORIENT   read HANDOFF.md, QUEUE.md, PLAN.md, git log -8; DECISIONS.md by
            grep for the ids the picked job names, not whole (P2's lever on
            the usage limit).
2. CANARY   before any other use of the suite, every run (P8): the 31-check
            census subset, both maps, at the default pin. Healthy is no exit 2
            inside 8 minutes for both maps together. Not healthy means the run
            is LOAD-BOUND - no full suite, nothing lands, at most two jobs
            built into worktrees on their own subsets, the canary's warm-up
            line, tail share, free memory and foreign process count recorded,
            stop. Two load-bound runs in a row return to the PM.
   GATE     skip it when the tree is clean and nothing since the last
            verified commit touches src, scripts, tests, index.html or
            package*.json (P2). Otherwise the full two-run suite at the
            default pin (P9: --cores 8 is a proof tool, never the gate), which
            then stands as the previous batch's verify. Red: STOP, write what
            broke to HANDOFF.md, commit, push, end.
3. PICK     the first unblocked job in QUEUE.md, game-facing blocks first
            (P1): a hygiene job only when the gate is red and it is the fix,
            when a game-facing job names it, or to fill a run's tail.
            A job that lands nothing and needs the suite to itself carries
            `pinned: <run>` in QUEUE.md and is named FIRST in HANDOFF's Next
            job row (P24, 2026-12-05). The run it names takes it first; under
            P1 it is not eligible for any other run, so no lead has to choose
            between it and the jobs that land. A lead who passes a pinned job
            says why in that run's PROGRESS entry, and a second pass returns
            it to the PM. The Sunday audit lists every pin and its age.
            Why: J5a sat first-unblocked for twelve days and about a dozen
            runs passed it in silence, because P1 could express a blocked job
            and a hygiene job but not a job that is the whole run or nothing.
4. DO       the lead (Opus) designs the job and writes the brief; a builder
            (Sonnet) implements it; the lead reviews the diff. A call on
            the game's personality, styling or key feel is Josh's (D84): write it to
            DECISIONS.md, mark the job blocked, pick the next one; any other
            call the lead takes and records under Provisional. A
            high-priority call that is not his, or a problem the lead has
            failed twice, goes to the PM (Fable).
5. PROVE    per job (P2): the new check on both maps; a break that turns it
            red on its own clause, restored; the checks of every module it
            touched; the census set (TRAPS.md), both maps. The runner
            (Haiku) runs each and reports.
6. RECORD   PROGRESS.md entry, the job's Done line, new questions. Commit,
            stamp, push - per job.
7. AGAIN    a builder's freed slot takes the next job that fits; no job
            is started 45 minutes after the first builder (D79). Up to three builders at
            once on jobs whose files do not overlap, five agents at most
            with the lead and the runner (D81).
8. VERIFY   the full two-run suite once, over the run's jobs (P2), committed
            as `Record batch: <ids>`. A red is attributed by the red check's
            subset at each of the run's commits; the job is fixed or
            reverted and the verify re-run.
9. SHOW     a snapshot per visible job as it lands, saved by its
            builder's probe (the cheaper way, Josh 2026-11-03: "send
            snapshots along the way ... especially if its less usage");
            a run that sent none sends `npm run shot` frames of its HEAD.
10. STOP.
```

**Budget rule.** While D79 holds, the budget is about an hour of work, a job not proved by about 90 minutes is committed as WIP, and an L job is split before it is taken. Sizes are fractions of one session (`S` = a third, `M` = most,
`L` = all of it), so three `S` jobs or one `M` plus one `S` is a full run. If the job is not done by the time most of the budget has gone:
commit as `WIP: <job>`, split the remainder into a new queue item with an exact
"resume from" note, update HANDOFF.md, push, stop. A half-done job with a
precise note beats a finished job that never got committed.

**Hard rules.**
- Never weaken a check to make it pass. Fix the game or revert the change.
- Never edit `BLACKLINE_SPEC.md` except to add to Section 20 (the changelog).
- Never add a feature that is not in `QUEUE.md`.
- Never merge to `main`. Everything lands on the working branch; Josh merges.
- Files over ~600 lines get split when touched, not ignored. The one
  exemption is `src/config.js`: it is a table, read by key, and splitting a
  table only hides which key lives where. Everything else is held to the
  line by the check `no-source-file-outside-config-is-over-600-lines` (F3).

### `blackline-audit` — weekly

Builds nothing. Reads the week's commits and answers, in a short report
appended to `PROGRESS.md` and mirrored to the top of `HANDOFF.md`:

- What landed, what got queued, what is blocked on Josh and for how long.
- Suite health: count, any check that got *less* strict this week (diffed).
- Drift: files over 600 lines, `TODO`/`FIXME` counts, `Math.random` and
  `setTimeout` in `src/`.
- A fresh-seed run of the fuzz and soak checks, since the builder always runs
  the same seeds - a red filed by P1, against the game-facing job that owns it
  or at the end of the hygiene list.
- Every `pinned:` job, with its age and the runs that passed it (P24).
- Whether the org kept its rules (since 2026-11-03): each PM call stayed off
  Josh's ground (D84: personality, styling, key feel), and no question off it was
  put to him as Blocking; each hygiene job was taken by P1's rule; every job commit is
  covered by a later green verify (P2); how many of the fourteen scheduled
  runs landed anything. Suite runs go through the Haiku runner.
- One recommendation, if any, for what Josh should look at.

If the builder has been stopping on a broken base for more than two runs, or
an `UNVERIFIED BATCH` has survived a run, the audit says so loudly at the top.

---

## The work, in blocks

Detail is in `QUEUE.md`. The shape:

| Block | What | Sessions (est.) |
|---|---|---|
| 0 | Prerequisites above | 2–3, the first being this one |
| 1 | **Finish what is open.** The plant-must-be-defusable directive (6 phases, planned). The traversal redesign, phases 12–50 — hang as a held option, the bump-and-scuff, area rebuilds until the census is green, legibility, feel, spec amendment | 12–16 |
| 2 | **Playable and testable.** A round-start briefing, a controls card, hit and damage feedback, round and match end screens that explain what happened, a difficulty pass driven by the AI checks, and a playtest build with `DEBUG=false` and the test keys inert | 5–7 |
| 3 | **A second map.** First the plumbing: `buildMap(id)`, a registry, menu selection, every check parameterised over every map. Then the map itself, to the same five requirements, through the same census, into the same regression set | 6–9 |
| 4 | **Styling.** Whatever Josh decides "more styling" means — the options are in `DECISIONS.md` — within the draw-call and frame budgets the checks already enforce | 4–8 |

**The second arc** — Josh, interviewed 2026-09-25 (D50), after the table
above was finished (D49):

| Block | What | Sessions (est.) |
|---|---|---|
| H | **Friends can play it.** GitHub Pages, a version stamp, boot and loading, the main menu, a first-run tutorial, settings that persist, rebinding, camera settings, quality presets, `npm run bench` on the real GPU, a bug report, replays, a crash guard, the pause menu, release notes | 8–10 |
| K | **The Warden as an opponent.** Search like a person, hearing with memory, the torch on the night map, alarm response, giving up, difficulty at range, patrol variety | 4–5 |
| M | **Vision.** The Shade's night vision and x-ray through thin things (a mechanical rule, never a tag), the alarm camera's live feed, the camera seen | 4–5 |
| J | **Feel and juice.** Camera collision, hit-stop and shake, ragdoll, an event feed, the killing shot replayed, dust and light, reactions, idle life | 4–5 |
| I | **Audio, ambience only.** Beds per map, footstep materials, room acoustics, a mixer, spatial polish, menu and round sounds | 3 |
| L | **Gamepad, no aim assist.** Input, glyphs, menus, rebinding | 2 |
| N | **Voice lines, synthesised.** A radio voice, the barks, heard by the Shade, never a chatterbox | 2 |
| O | **A skeleton under the figures.** A rig, poses on bones, locomotion, climb IK, ragdoll, galleries, cost | 4–5 |

Roughly thirty to forty sessions. Nightly, that is five to eight weeks; twice
a day halves it, if the app is open that long. The audit reports weekly either
way.

The second arc is another thirty to forty sessions — three to four weeks at
two runs a day. Blocks H and K first: the game should be in friends' hands
with a Warden worth hiding from before the rest is layered on.

Blocks 1 and 2 interleave: the game should be handed to a tester as early as
the second block allows, and the census work continues alongside.

---

## The frame budget for a check (P18, 2026-11-28)

A rendered frame costs **0.8-1.4 seconds** of software rasterization on this
machine, and a 3-6ms reading around `h.renderFrame` is the GL commands being
recorded, not drawn (TRAPS.md). So a check's cost is its **frame count**, and
about 180 frames reach `--stall`'s 240s. **A check that renders more than 60
full-picture frames takes J2d's cheap picture, or says in its header why it
cannot** - a check that reads a pixel or times a draw cannot, and says so.
Budget frames when designing a job; a check that renders twelve hundred is one
the watchdog kills, and a check that renders five hundred is ten minutes a map.

## Who decides, and who builds (2026-11-03)

Josh, 2026-11-03: *"I'm going to be the project sponsor, so I make the most
game design affecting or crucial decisions, but I want Fable to make the next
high priority decisions. Opus should be making all the rest of the decisions
as needed and doing a lot of the work, but still using Sonnet for things that
don't require much thought process and are just implementing or writing code.
And then you can even use Haiku in very specific ways."* Four tiers, each with
an agent definition under `.claude/agents/`:

| Who | Model | Decides | Does |
|---|---|---|---|
| **Josh** | - | everything in the section below: the game's personality, its styling and its key feel - how movement and combat handle (D84) | answers Blocking questions in `DECISIONS.md`; overrides anything under Provisional |
| **PM** (`blackline-pm`) | Fable | the next-highest calls: queue and block order, verify policy, which of two viable designs, split / park / abandon a job, whether a red is the job's or the base's | reads and decides; never edits, commits or runs the suite |
| **Lead** | Opus (the routine, or the session) | every other decision; records the PM's | orients, picks, designs each job and writes its brief, reviews every diff, runs the proofs, records, commits, pushes |
| **Builder** (`blackline-builder`) | Sonnet | nothing a player sees | implements one briefed job - the code and its check - and proves it parses |
| **Runner** (`blackline-runner`) | Haiku | nothing | runs one suite command, waits, reports the summary and every red verbatim |

**When the PM is called, and only then.** (a) A high-priority decision the
protocol does not settle and that is not Josh's - since D84 that includes
what a player can do at large: a new block, a feature added or cut, a rule a
whole block rests on; (b) a problem the lead has
tried twice and failed - a red nobody can attribute, a check that will not
settle, a design that keeps collapsing. Never for a routine pick, a spec, a
review or code. The lead records each call in `DECISIONS.md` under **PM
calls** as `P<n>`, dated, and acts on it; a PM call that turns out to be
Josh's is redrafted as a Blocking question instead.

**What the lead keeps.** The design of every job and the brief that carries
it, the review of every diff before it is committed, and every proof: a
builder's word that a check passes is never a proof, the suite's is. One
suite runs on this machine at a time (the runner refuses a second, exit 3),
so builders never run it; the lead schedules the runner.

**How the work flows.** Builders can work in parallel on jobs whose files do
not overlap, each in its own git worktree; the lead merges each into the
branch in order, then the runner proves it (the job's subset on both maps and
the break-and-restore), then the lead records and commits it. While the runner
waits on the suite, the lead writes the next brief.

## What is Josh's, and only Josh's

**The game's personality, its styling and its key feel** (D84, 2026-11-04:
*"proceed with all of your picks. these type of decisions shouldnt be for me in
the future. none of these really effect the personality or the styling of the
game."*, and the same morning *"also ask me about key "feel" decisions like movement, combat etc.."*). Personality is its tone, its
characters, its voice, what kind of game it is; styling is the look it is
meant to have; key feel is how moving and fighting handle - speed, acceleration, jump, climb, weight, a weapon's handling, damage and time to kill, recoil, how a hit lands, aim. Everything else - what a player
can do, a rule's tuning, a fix that makes a move do what it already meant to,
a menu, scope inside the agreed arc, gate policy - is the lead's, or the PM's when it is high-priority, recorded
under Provisional or PM calls so Josh can override it, and it never blocks a
job on him. Until D84 the line was "anything that changes what the player
sees, feels or can do", and the questions seeded in `DECISIONS.md` at the
start were:

- Where the second map is set, how big, and what its hook is.
- What "more styling" means — post-processing, material detail, props, colour.
- Who the testers are and on what hardware, since that sets the performance bar.
- Whether a plant on top of a crate is legal if the Warden can stand beside it.
- What a refused plant looks and sounds like.
- Local or cloud; the cadence; whether the routine may ever merge to `main`.

All seven were answered on 2026-09-08 and are recorded as D1-D7.

The routine adds to that list whenever it hits a fork it should not take. It
does not wait for answers — it picks another job — so an unanswered question
costs nothing until it is the only thing left.
