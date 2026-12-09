# Testers off the PC (H178, P34 (4))

A push to a `test/**` branch runs a suite subset (and optional probes) on a
GitHub-hosted `ubuntu-latest`: 4 vCPU, 16 GB, Google Chrome stable preinstalled,
so `--channel chrome` works as on the PC. The repo is public, so the minutes are
free. Two node scripts on the PC drive it and never touch a working tree.
**Until the parity run below is clean, a cloud verdict is advisory.**

## Josh's one-time step

The gh token needs the `workflow` scope to push a workflow file:

    gh auth refresh -h github.com -s workflow

## The flow

    node tools/cloud/send.mjs --ref <commit-ish> --name <label> --subset "<regex|all>"         [--maps plant,yard] [--looks classic,real] [--runs 1]         [--patch <file.patch> --expect-red "<regex over check ids>"]... [--probe <map>:<look>:<file>]... [--tooling <commit-ish>] [--dry-run]
    node tools/cloud/collect.mjs --name <label> --out <dir> [--keep] [--from <dir>]
    node tools/parity.mjs pc/details-<look>.json <dir>/details-<look>.json

`send.mjs` builds one commit in a temporary index (`GIT_INDEX_FILE` in the OS
temp dir; plumbing only, so no checkout, add, commit, stash or real-index
change): the ref's tree, the cloud tooling from `--tooling` (default this
checkout's HEAD, so a job branch older than H178 still carries the workflow),
each `--patch`, and `tools/cloud/request.json`. It pushes that as
`test/<label>`, refusing if the branch exists on origin and never forcing.
**The tooling must be committed in the checkout you send from**; an
uncommitted `send.mjs` edit is not in the run. `--dry-run` prints the commit and
its `git diff --stat` against the ref, and pushes nothing.

`.github/workflows/cloud-test.yml` reads `request.json` and runs one job per
(map, look): `tools/cloud/run.sh --channel chrome --map <map> --look <look>`,
uploading `suite-<map>-<look>` (details, sidecar, report, log, exit code,
versions) even when red. Probes, if requested, run in a last job and upload
`probe-results`; a failing probe never turns the suite red.

`collect.mjs` waits for the run, downloads it, merges plant's and yard's details
into `<dir>/details-<look>.json` (sidecar `sha` = the test commit), prints
`RUN` / per-job `EXIT` and summary / `RED` / `FLAKY` (red in some runs, not
all) / `BENCHED` (a report.benched check failing; not red) / `CONSOLE` /
`FILES`, and deletes `test/<label>` from origin unless `--keep`. Exit 0 green,
1 a red or flaky check, 2 a
job crashed or an artifact is missing (the branch is kept then). A run that
carries a break is read the other way round, below. `--from <dir>`
re-reads a downloaded folder.

### A break

A check's red is proven by a deliberate break: put the one-line change in a
patch (`git diff > break.patch` in a scratch worktree, or by hand) and
`send.mjs --patch break.patch`. It is applied to the index only and lands in
the test commit, so no working tree ever holds it.

**Every break says what it must red** (H179, D153): `--expect-red "<regex over
check ids>"` is written into `request.json` as `expectRed`. `--patch` without
it, or it without a `--patch`, is refused (exit 2); a plain run carrying known
reds is not a break and goes red as before. The verdict is `tools/cloud/judge.mjs`,
which the workflow and `collect.mjs` share:

- **A run with no patch is judged as before**: green when the suite exits 0.
- **A run with a patch is green only when it was caught**: the suite exited 1
  (not 2, a crash or a hold; not 3, a second runner) and the details hold a
  failing check whose id matches `expectRed`. Other checks red beside it are
  fine. It is **red** when the break went unnoticed (exit 0, or no failing id
  matches), when the suite crashed or held, or when the exit or details file
  is missing. The job step prints `BREAK CAUGHT: <map> <look> <id>` (a line per
  matching id) or `BREAK MISSED: <why>`, and the artifact uploads either way.
- `collect.mjs` learns a run carried a break from `request.json` (the artifact,
  else the test commit) and prints `CAUGHT: <map> <look> <id>` /
  `MISSED: <map> <look> <why>` beside the `RED` lines, which stay for the detail
  to quote. Exit **0 every job caught its break, 1 any missed, 2 a crash or a
  missing artifact**; a collect exit 1 on a break run now means *missed*, not
  *caught*.

### Limits (free plan)

20 concurrent jobs, 6 hours a job (the workflow caps a suite job at 180
minutes). Two maps by two looks is four jobs. Artifacts are kept 7 days.

## Fallback: a Claude cloud container

`setup.sh` is the fallback for a Claude cloud container (Linux, Node 20+, git),
not the path in use: `BRANCH=phases-14-45 bash tools/cloud/setup.sh` clones,
`npm ci`s, installs Playwright's Chromium, and proves SwiftShader gives the page
a WebGL context. Then `bash tools/cloud/run.sh --subset "<regex>" --look both --runs 2 --out artifacts`
(`--channel chromium` by default). With `--map <map>` the files are
`details-<map>-<look>.json`, `report-...`, `log-...`.

## What in `scripts/suite.mjs` assumes Windows, and what the cloud does

- **Core pinning** (`pinToCores`, PowerShell `ProcessorAffinity`): returns
  `null` off `win32`. With the default `--cores` the run prints "could not pin;
  running wide" and `throttle.cores` in the report states a pin that did not
  happen. `run.sh` passes `--cores 0`.
- **The cooldown** (`--cooldown`, 45s between maps and runs) is heat
  management for the PC's i7. `run.sh` passes `--cooldown 0`.
- **The refusal beside another runner** (`otherRunners` in `watchdog.mjs`) is
  PowerShell and returns `[]` off Windows, so nothing stops two runs sharing a
  VM. Run one at a time; two make every timing a number about a busy machine
  (verdicts stay honest, as on the PC).
- **The hint text** names `taskkill`; on Linux read it as `kill`. SIGINT and
  SIGTERM close the browser and the server the same way on both.
- **The browser**: `--channel chrome` (installed Chrome) is the default, and
  GitHub's `ubuntu-latest` has Google Chrome stable, so the workflow passes
  `--channel chrome` as the PC does. Same flags (`--use-angle=swiftshader`),
  possibly another version: the sidecar records it, and a parity difference is
  read with both versions in hand. `run.sh` alone defaults to `chromium`
  (the Claude-container fallback).
- Paths use `path.join` and `fileURLToPath` throughout; nothing else is
  Windows-specific. A VM with fewer cores than the PC moves the checks that
  race a wall clock and the benched frame budget; parity never compares timings.

## The parity run (the done-when)

Same commit, same subset (the census set plus the Block R checks), both maps,
plain and real, on the PC and in the cloud.

On the PC, after each suite (`--query look=classic` or `look=real`):

    node scripts/suite.mjs --subset "<regex>" --runs 2 --details pc/details-<look>.json --query "look=<look>"
    node tools/meta.mjs pc/details-<look>.json --subset "<regex>" --look <look> --sha <the test commit send.mjs printed>

(`--sha` because the cloud ran a test commit, not the PC's HEAD, and parity
refuses two shas. The test commit's tree is the ref's plus tooling, so the game
code is the same.) Then, for each look:

    node tools/parity.mjs pc/details-<look>.json cloud/details-<look>.json

It lists every check whose verdict differs (and any present in one file only),
then every reading that moved beyond that check's own noise (twice its spread
across a file's repeated runs, never under 0.5 or 2%), then differing wording
and checks unstable inside one file. It exits 1 on a verdict difference or an
absent check, 2 when the sidecars say the files are not one commit or subset
(`--force` overrides), 0 when verdicts are equal. Readings never fail it: they
are the differences to list. Timings (`ms`, `fps`) are not compared.
