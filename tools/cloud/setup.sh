#!/usr/bin/env bash
# BLACKLINE - tools/cloud/setup.sh
#
# H178 (FALLBACK, not the path in use: that is GitHub Actions, see README.md):
# a Claude cloud container (Linux, no GPU) that can run `npm run probe` and
# suite subsets the way the PC does. Run once when the environment is made, as
# its setup script; idempotent, so it is safe to run again on a stale one.
#
#   BRANCH=phases-14-45 bash tools/cloud/setup.sh
#
# What the PC has that this must supply. scripts/suite.mjs and headless.mjs
# launch Playwright (playwright-core, no browsers bundled) with
# `channel: <--channel>`, default `chrome`, plus
# `--use-angle=swiftshader --enable-unsafe-swiftshader --ignore-gpu-blocklist`.
# So a browser has to be installed for Playwright to find, and it has to draw
# with SwiftShader on the CPU. On Linux that is Playwright's own Chromium
# (`--channel chromium`), whose software GL is SwiftShader; the repo's runs are
# then `--channel chromium`, which tools/cloud/run.sh passes.
#
# Parity is only as good as the Chromium version. The PC's Chrome is whatever
# is installed there; record both (tools/cloud/run.sh writes the version into
# the sidecar) and read a parity difference with the two versions in hand.
set -euo pipefail

REPO="${REPO:-https://github.com/papasauce11/blackline.git}"
BRANCH="${BRANCH:-phases-14-45}"
DIR="${DIR:-$HOME/blackline}"

command -v node >/dev/null || { echo "setup: node is not installed (want 20 or later)" >&2; exit 1; }
NODE_MAJOR="$(node -p 'process.versions.node.split(".")[0]')"
[ "$NODE_MAJOR" -ge 20 ] || { echo "setup: node $NODE_MAJOR is too old (want 20 or later)" >&2; exit 1; }

if [ -d "$DIR/.git" ]; then
  git -C "$DIR" fetch origin "$BRANCH"
  git -C "$DIR" checkout -B "$BRANCH" "origin/$BRANCH"
else
  git clone --branch "$BRANCH" "$REPO" "$DIR"
fi
cd "$DIR"

# The repo's only dependency is playwright-core. `npm ci` keeps the lockfile's
# version, which is what the PC runs.
npm ci

# Chromium and the shared libraries it needs on a bare Linux image. --with-deps
# uses apt and wants root; on an image without it, install the libraries by
# hand (libnss3, libatk-bridge2.0-0, libdrm2, libgbm1, libxkbcommon0, libasound2).
if [ "$(id -u)" = 0 ]; then
  npx playwright-core install --with-deps chromium
else
  npx playwright-core install chromium
fi

# SwiftShader is inside Chromium; there is no GPU to find. Prove the page gets
# a WebGL context from it before anyone trusts a verdict: the probe prints the
# renderer string, which must name SwiftShader.
PROOF="${PROOF:-$HOME/.blackline-cloud}"
mkdir -p "$PROOF"
cat > "$PROOF/renderer.js" <<'JS'
const c = document.createElement('canvas');
const gl = c.getContext('webgl2') || c.getContext('webgl');
if (!gl) return { renderer: 'no webgl' };
const d = gl.getExtension('WEBGL_debug_renderer_info');
return { renderer: d ? gl.getParameter(d.UNMASKED_RENDERER_WEBGL) : 'unknown', map: h.map.id };
JS
npm run probe -- --channel chromium --map plant "$PROOF/renderer.js" | tee "$PROOF/renderer.out"
grep -qi swiftshader "$PROOF/renderer.out" || { echo "setup: the page did not report SwiftShader; see $PROOF/renderer.out" >&2; exit 1; }

echo "setup: ready in $DIR at $(git rev-parse --short HEAD). Next: bash tools/cloud/run.sh --help"
