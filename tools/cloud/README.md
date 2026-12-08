# Testers off the PC (H178, P34 (4))

A cloud environment runs `npm run probe` and suite subsets on its own
SwiftShader Chromium and hands back a details file. Until a parity run is clean
(below), its verdicts are advisory.

## Make the environment (once)

Linux, Node 20+, git, network to GitHub. As the environment's setup script:

    BRANCH=phases-14-45 bash tools/cloud/setup.sh

It clones the branch to `~/blackline`, `npm ci` (the one dependency is
`playwright-core`, which bundles no browser), installs Playwright's Chromium,
and proves the page gets a WebGL context from SwiftShader (the probe prints the
renderer string). If that proof fails nothing else is worth running.

## Run a subset

    bash tools/cloud/run.sh --subset "<regex over check ids>" --look both --runs 2 --out artifacts --pull

Leaves `artifacts/details-classic.json`, `details-real.json`, each with a
`.meta.json` (commit, subset, look, Chromium, node, cores), the stdout
`report-*.json` and stderr `log-*.txt`. The `artifacts/` folder is the thing to
download. A probe is `npm run probe -- --channel chromium --map plant <file.js>`.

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
- **The browser**: `--channel chrome` (installed Chrome) is the default; the
  cloud passes `--channel chromium`. Same flags (`--use-angle=swiftshader`),
  possibly another version: the sidecar records it, and a parity difference is
  read with both versions in hand.
- Paths use `path.join` and `fileURLToPath` throughout; nothing else is
  Windows-specific. A VM with fewer cores than the PC moves the checks that
  race a wall clock and the benched frame budget; parity never compares timings.

## The parity run (the done-when)

Same commit, same subset (the census set plus the Block R checks), both maps,
plain and real, on the PC and in the cloud.

On the PC, after each suite (`--query look=classic` or `look=real`):

    node scripts/suite.mjs --subset "<regex>" --runs 2 --details pc/details-<look>.json --query "look=<look>"
    node tools/meta.mjs pc/details-<look>.json --subset "<regex>" --look <look>

Then, for each look:

    node tools/parity.mjs pc/details-<look>.json artifacts/details-<look>.json

It lists every check whose verdict differs (and any present in one file only),
then every reading that moved beyond that check's own noise (twice its spread
across a file's repeated runs, never under 0.5 or 2%), then differing wording
and checks unstable inside one file. It exits 1 on a verdict difference or an
absent check, 2 when the sidecars say the files are not one commit or subset
(`--force` overrides), 0 when verdicts are equal. Readings never fail it: they
are the differences to list. Timings (`ms`, `fps`) are not compared.
