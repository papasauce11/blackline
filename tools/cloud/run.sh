#!/usr/bin/env bash
# BLACKLINE - tools/cloud/run.sh
#
# H178: one suite subset, headless, in the cloud, with its details file left as
# an artifact and a sidecar naming the commit it was taken at.
#
#   bash tools/cloud/run.sh --subset "<regex>" [--look classic|real|both]
#                           [--map plant,yard] [--runs 2] [--out artifacts] [--pull]
#                           [--channel chromium|chrome]
#
#   --subset  the suite's own `--subset` regex over check ids, or `all`
#   --look    which page to open: `classic` (the default today) or `real`
#             (`?look=real`); `both` runs classic then real
#   --runs    runs a map; 2 gives tools/parity.mjs a noise to read, 1 does not
#   --channel the browser Playwright launches: `chromium` (the default, the
#             cloud container's own) or `chrome` (GitHub Actions' ubuntu-latest
#             has Google Chrome stable, as the PC does)
#   --map     with a map named, the files carry it (details-<map>-<look>.json)
#             so two maps run as two jobs never collide in one folder
#   --pull    fetch and fast-forward to the branch's tip first
#
# Writes <out>/details-<look>.json, its .meta.json, the stdout report as
# <out>/report-<look>.json and the stderr as <out>/log-<look>.txt (all three
# `-<map>-<look>` when --map is given). Exits with
# the suite's own code of the last look run (0 green, 1 red, 2 crashed, 3 a
# second runner); a red subset still leaves its artifact.
#
# What differs from the PC (scripts/suite.mjs, read for this): nothing in it
# fails on Linux, but three things are Windows-only and are turned off here.
#   --cores 0     pinToCores() is PowerShell and `process.platform === 'win32'`;
#                 off Windows it returns null, and with the default CORES the run
#                 prints "could not pin; running wide" and the report's
#                 `throttle.cores` claims a pin that never happened. 0 says so.
#   --cooldown 0  the 45s pause between maps and runs is heat management for the
#                 PC's 4-core i7; a cloud VM has no heatsink to spare, so it is
#                 pure wall-clock.
#   the refusal beside another suite.mjs (watchdog.mjs otherRunners) is
#                 PowerShell and returns [] off Windows, so nothing here stops
#                 two runs sharing a VM. Run one at a time; a second is a
#                 second SwiftShader load and every timing in the report is
#                 a number about a busy machine.
# Timings are the cloud's own and are never compared by parity.mjs. A core count
# unlike the PC's moves the frame-budget checks (benched, scripts/bench-checks.json)
# and the checks that race a wall clock; those are the ones to read twice.
set -uo pipefail

SUBSET=""; LOOK="classic"; MAP=""; RUNS=2; OUT="artifacts"; PULL=0; CHANNEL="chromium"
while [ $# -gt 0 ]; do
  case "$1" in
    --subset) SUBSET="$2"; shift 2 ;;
    --look) LOOK="$2"; shift 2 ;;
    --map) MAP="$2"; shift 2 ;;
    --runs) RUNS="$2"; shift 2 ;;
    --out) OUT="$2"; shift 2 ;;
    --channel) CHANNEL="$2"; shift 2 ;;
    --pull) PULL=1; shift ;;
    -h|--help) sed -n 2,40p "$0"; exit 0 ;;
    *) echo "run: unknown argument $1" >&2; exit 2 ;;
  esac
done
[ -n "$SUBSET" ] || { echo "run: --subset is required (a regex over check ids, or all)" >&2; exit 2; }
case "$LOOK" in classic|real|both) ;; *) echo "run: --look is classic, real or both" >&2; exit 2 ;; esac

cd "$(dirname "$0")/../.."
if [ "$PULL" = 1 ]; then git fetch origin && git merge --ff-only "@{u}"; fi
mkdir -p "$OUT"
case "$CHANNEL" in
  chrome) CHROME="$(google-chrome --version 2>/dev/null | head -1)"; CHROME="${CHROME:-google-chrome ?}" ;;
  *) CHROME="$(npx --no-install playwright-core --version 2>/dev/null | head -1)"; CHROME="playwright-core ${CHROME:-?}" ;;
esac

STATUS=0
for look in $( [ "$LOOK" = both ] && echo "classic real" || echo "$LOOK" ); do
  TAG="$look"; [ -z "$MAP" ] || TAG="${MAP//,/+}-$look"
  ARGS=(--channel "$CHANNEL" --cores 0 --cooldown 0 --runs "$RUNS" --details "$OUT/details-$TAG.json" --query "look=$look")
  [ "$SUBSET" = all ] || ARGS+=(--subset "$SUBSET")
  [ -z "$MAP" ] || ARGS+=(--map "$MAP")
  echo "run: $look, subset $SUBSET, $(git rev-parse --short HEAD)"
  node scripts/suite.mjs "${ARGS[@]}" > "$OUT/report-$TAG.json" 2> "$OUT/log-$TAG.txt"
  STATUS=$?
  tail -5 "$OUT/log-$TAG.txt"
  [ -f "$OUT/details-$TAG.json" ] && node tools/meta.mjs "$OUT/details-$TAG.json" --subset "$SUBSET" --look "$look" --chrome "$CHROME"
done
exit $STATUS
