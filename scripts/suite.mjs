// The headless suite runner. `npm run suite`.
//
// Serves the repo from an in-process static server, launches the installed
// Chrome headless with software WebGL, waits for the harness, warms 60 frames,
// runs the AUTO suite N times (default 2), and prints one JSON report.
// Exit 0 only if nothing is red outside QUEUE.md's "Deliberately red" list
// and every run agrees. Checks listed in scripts/suite-skips.json are
// reported but never counted, either way - but only on a map where
// SKIP_GUARD below ran and passed (F15), so the one line of JSON that drops
// a check cannot be used to drop the check that polices the list.
//
// One tiebreak, and it is the page's, not this script's: a check that ran
// while the WebGL context was lost (Chrome kills a starved GPU process on a
// loaded machine and restores the context a moment later; every draw in the
// window is a no-op and every readPixels reads black) is re-run once the
// context is back, by the suite runner in src/ui/autosuite.js. The report
// carries `contextLosses` and `rerun` per run so that is never invisible.
//
//   node scripts/suite.mjs [--runs 2] [--subset <regex>] [--regression]
//                          [--pre "<js>"] [--map plant,yard]
//                          [--channel chrome|msedge] [--timeout 600000]
//                          [--cores N] [--cooldown SECONDS] [--details FILE]
//                          [--stall SECONDS] [--stall-wait SECONDS]
//                          [--url https://papasauce11.github.io/blackline/]
//                          [--allow-other-runners]
//
// It REFUSES to start beside another suite.mjs (H45) and exits 3 naming the
// other pid and the flag above. `npm run bench` has refused the same way
// since H11, with the same argument: a sustained all-core software-GL load
// next door makes every timing in the report a number about a busy machine,
// and the warning this replaced had been read past twice, each time for a
// doubled plant run (2,215,508ms against 1,105,958ms, with `auto` calling for
// `low` off a 10.30ms probe where this machine reads 5-7ms). The verdicts are
// still honest beside another runner; no timing is, and a run that cannot tell
// the difference should not be writing numbers into PROGRESS.md.
//
// It stamps `version.json` first (H3, scripts/version.mjs) and says what it
// did on stderr. That only ever writes from a clean tree, so a gate stamps
// HEAD and a verify in the middle of a job leaves the file alone.
//
// --url points the run at a deployed copy instead of serving this checkout:
// no local server is started and every map is loaded from that origin (H2).
// The Deliberately-red list and the skip census are still read from this
// checkout, so the live site is judged by the rules of the commit you are on.
//
// --map names the registered maps to run on (src/maps/index.js), comma
// separated; the page is loaded once per map with `?map=<id>` and the suite
// run N times on each. The default is every map the registry lists, read
// from that file, so a map added there is in the gate the day it lands
// (D6; until then the default was `plant` alone). The report carries `map`
// on every run and every red, flaky or skipped entry, and a run's
// `notForMap` is the checks registered for other maps only, which are never
// counted either way (D1).
// --regression runs the regression set (Section 16's numbers and the
// redesign's checks by id, `runRegressionSet()` in the page) instead of the
// whole suite: the quick gate, per map, with its time on the run line.
// --pre runs in the page before the suite, e.g. to reseed the rng.
// --details writes every check's id, outcome, detail line and ms, per run,
// to FILE as JSON - the readings a PROGRESS.md entry quotes (B8). The report
// on stdout carries only what is red, flaky or skipped.
//
// A hung run dies, and says so (F10, scripts/watchdog.mjs). The run below is
// one `page.evaluate`; it takes no `timeout` option and `setDefaultTimeout`
// does not cover it, so a check that hung in the page used to wedge this
// script with no output and leave node and a SwiftShader Chrome spinning for
// days. So the run is raced against the heartbeat the page publishes
// (`beat()` in src/ui/autosuite.js): when it stands still for --stall
// seconds the run is abandoned with `suite: crashed: run timed out` naming
// the check in flight, and exit 2. Against the beat standing still, never
// against wall-clock total: a cold plant run is legitimately 850s.
// --stall 0 disables it. SIGINT and SIGTERM close the browser and the server
// the same way, so stopping a backgrounded run stops the tree.
// --stall is 240s since D48 (it was 600s): the floor under it used to be the
// renderer's pipeline tail waited for inside one check, and that wait is the
// suite's own now, beats while it waits, and gets --stall-wait (600s) instead.
// Every run line carries how much of it was that wait.
//
// Heat. This PC renders the suite with SwiftShader, so every pixel of every
// rendered check is drawn on the CPU, and a run is a sustained all-core load
// on a 4-core i7-2600 whose fans are owned by OEM firmware Windows cannot
// reach (no ACPI thermal zone, no Win32_Fan). Two levers, both defaulted on:
//
//   --cores N     pin the browser and its children to the first N logical
//                 CPUs. Contiguous on purpose: on a hyperthreaded part the
//                 logical CPUs are enumerated in sibling pairs, so the low
//                 half of the mask leaves whole physical cores idle rather
//                 than merely idling their second thread. 0 disables.
//   --cooldown S  pause between runs so the heatsink catches up instead of
//                 taking one continuous soak. Does not apply after the last.
//
// Neither changes what any check answers - they cost wall-clock, nothing
// else. Windows exposes no temperature here, so the effect is not measurable
// from this script; watch it in SpeedFan if you want the number.
//
// The server and the launch below are also scripts/headless.mjs's, which
// shot.mjs and probe.mjs import (F9); this file runs the suite on import
// and adds the throttle token to the launch, so it keeps its own. Keep the
// two in step: a MIME type or a Chrome flag added here is added there.

import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';
import { createGuard, otherRunners } from './watchdog.mjs';
// The verdict and the printing (H10): the half of this file with no Chrome in it.
import { judge, summary } from './suitereport.mjs';
import { stampVersion, VERSION_FILE } from './version.mjs';
// H134: what --details holds, and the one place it is written.
import { shapeResult, writeDetails } from './details.mjs';
// The command line, shared with headless.mjs and the three runners (H58).
import { parseArgs, listArg, scalarArg } from './args.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const args = parseArgs(process.argv.slice(2));
// Every flag says at the line whether it collects or takes one value (H58).
// `--map` is the only one here that repeats; the rest refuse a second value
// rather than keeping one of two silently. `--subset` is the one that would
// have hurt most: two regexes, one of them used, and a report naming the
// checks the other one would have run.
const one = (key) => {
  try { return scalarArg(args, key); } catch (err) {
    process.stderr.write(`suite: REFUSED: ${err.message}\n`);
    process.exit(2);
  }
  return undefined;
};
const RUNS = Number(one('runs') ?? 2);
const CHANNEL = one('channel') ?? 'chrome';
const TIMEOUT = Number(one('timeout') ?? 600000);
const SUBSET = args.subset ? new RegExp(one('subset')) : null;
const PRE = one('pre') ?? null;
const QUERY = one('query') ?? null; // e.g. "seed=20260908", appended to the page URL
/** A deployed origin to test instead of this checkout, always ending in a slash. */
const BASE_URL = args.url ? String(one('url')).replace(/\/*$/, '/') : null;
const REGRESSION = !!one('regression');
// H45: the one way past the refusal below. Named once and read once, so the
// check that holds the refusal can hold that too - a second reader, or a
// second condition on that exit, is a second way past it.
const ALLOW_OTHER_RUNNERS = !!one('allow-other-runners');
// The one repeatable flag here, and it had the comma-split written out by
// hand rather than calling the shared reader - which is how the two parsers
// came to disagree in the first place (H58).
const MAPS = listArg(args.map) ?? registeredMapIds();
const DETAILS = one('details') ?? null;
// Half the logical CPUs by default, never fewer than two - one core cannot
// run a browser and a compositor without the page timing out.
const CORES = Number(one('cores') ?? Math.max(2, Math.floor(os.cpus().length / 2)));
const COOLDOWN_MS = Number(one('cooldown') ?? 45) * 1000;
// How long the page's heartbeat may stand still before the run is called
// hung. A check runs to completion without yielding to the watcher, so the
// gap between two beats is one whole check, and the slowest single check is
// the floor under this number: `every-route-reads-lit-from-its-foot` at 76s,
// which four minutes clears three times over. It was ten minutes until D48,
// because the real floor was not a check at all but the renderer's pipeline
// tail waited for inside one - 265s, and rising with the run. That wait is
// the suite's own now (F11), it polls a fence so it beats while it waits, and
// it carries its own budget below. Read the per-check ms in --details before
// tightening this.
const STALL_MS = Number(one('stall') ?? 240) * 1000;
// And the budget while the beat says the suite is waiting on the renderer
// rather than running a check. Separate because the two are different things:
// this one is a wait that is allowed to be minutes long and says so, and it
// is still bounded, so a GL call that never returns is still called hung.
const WAIT_STALL_MS = Number(one('stall-wait') ?? 600) * 1000;

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

// Playwright's Browser, unlike Puppeteer's, does not hand back the OS process.
// So the launch carries a switch Chrome does not know and therefore ignores,
// and the browser process is the one whose command line contains it. Only the
// root has to be found this way - the renderers are its children.
const TOKEN = `blackline-suite-${process.pid}-${Date.now()}`;

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json',
  '.css': 'text/css',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.wav': 'audio/wav',
  '.mp3': 'audio/mpeg',
  '.ogg': 'audio/ogg',
  '.woff2': 'font/woff2',
  '.glb': 'model/gltf-binary',
  '.gltf': 'model/gltf+json',
  '.bin': 'application/octet-stream',
  '.jpeg': 'image/jpeg',
  '.ttf': 'font/ttf',
};

/** Every file under assets/, recursively, as `{path, bytes}`; R0's `?list`. */
function assetListing() {
  const out = [];
  const walk = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) { walk(full); continue; }
      const rel = path.relative(ROOT, full).split(path.sep).join('/');
      if (rel === 'assets/manifest.json' || rel === 'assets/CREDITS.md') continue;
      out.push({ path: rel, bytes: fs.statSync(full).size });
    }
  };
  if (fs.existsSync(path.join(ROOT, 'assets'))) walk(path.join(ROOT, 'assets'));
  return out.sort((a, b) => (a.path < b.path ? -1 : 1));
}

// The parser used to be a second copy of headless.mjs's, right here, and a
// parser is exactly the part where headless.mjs's "keep the two in step" is
// not something a reader can see - the two had already drifted on whether a
// positional is kept. It is `scripts/args.mjs` since H58, imported by both,
// with no node builtin in it so the AUTO suite can test it (tests/args.js).

// Every map the registry lists, in its order: the `{ id: '...' }` entries of
// REGISTRY in src/maps/index.js, read as text because that module imports
// three.js through the page's import map and node cannot load it. One
// source of truth for what a map is, so the gate cannot forget one.
function registeredMapIds() {
  const src = fs.readFileSync(path.join(ROOT, 'src', 'maps', 'index.js'), 'utf8');
  const start = src.indexOf('const REGISTRY = [');
  const end = src.indexOf('];', start);
  if (start < 0 || end < 0) throw new Error('src/maps/index.js: REGISTRY not found');
  const ids = [];
  for (const m of src.slice(start, end).matchAll(/\{\s*id:\s*'([a-z0-9-]+)'/g)) ids.push(m[1]);
  if (!ids.length) throw new Error('src/maps/index.js: REGISTRY lists no maps');
  return ids;
}

/**
 * Pin the browser and every descendant to the first `cores` logical CPUs.
 *
 * Children inherit the parent's affinity mask on Windows, so setting it before
 * the first page is created is usually enough; it is re-applied once the
 * harness is up because Chrome spawns its renderer and GPU processes lazily
 * and a late one would otherwise run wide.
 *
 * Best-effort by design: a failure here costs heat, not correctness, so it
 * reports to stderr and the suite carries on.
 *
 * @returns {number|null} processes pinned, or null if unavailable
 */
function pinToCores(token, cores) {
  if (process.platform !== 'win32' || !cores || cores >= os.cpus().length) return null;
  const mask = (1 << cores) - 1;
  const script = [
    '$ErrorActionPreference = "SilentlyContinue"',
    '$all = Get-CimInstance Win32_Process | Select-Object ProcessId, ParentProcessId, Name, CommandLine',
    // Name-filtered: this very script's command line also contains the token.
    `$root = $all | Where-Object { $_.Name -in @("chrome.exe","msedge.exe") -and $_.CommandLine -like "*${token}*" }`,
    'if (-not $root) { Write-Output 0; exit }',
    `$want = New-Object 'System.Collections.Generic.HashSet[int]'`,
    'foreach ($r in $root) { [void]$want.Add([int]$r.ProcessId) }',
    '$grew = $true',
    'while ($grew) { $grew = $false; foreach ($p in $all) {',
    '  if ($want.Contains([int]$p.ParentProcessId) -and -not $want.Contains([int]$p.ProcessId)) {',
    '    [void]$want.Add([int]$p.ProcessId); $grew = $true } } }',
    '$n = 0',
    'foreach ($id in $want) { try {',
    `  (Get-Process -Id $id -ErrorAction Stop).ProcessorAffinity = [IntPtr]${mask}; $n++`,
    '} catch { } }',
    'Write-Output $n',
  ].join('\n');
  try {
    const out = execFileSync('powershell.exe',
      ['-NoProfile', '-NonInteractive', '-Command', script],
      { encoding: 'utf8', timeout: 30000, stdio: ['ignore', 'pipe', 'ignore'] });
    const n = Number(String(out).trim());
    return Number.isFinite(n) && n > 0 ? n : null;
  } catch {
    return null;
  }
}

function serve() {
  const server = http.createServer((req, res) => {
    const url = new URL(req.url, 'http://x');
    // R0: what is on disk under assets/, for the asset check to hold against
    // the manifest (a file the manifest forgot is invisible to a page that
    // only reads the manifest). The manifest and CREDITS.md are not assets.
    if (url.pathname === '/assets/' && url.searchParams.has('list')) {
      res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
      res.end(JSON.stringify(assetListing()));
      return;
    }
    let rel = decodeURIComponent(url.pathname);
    if (rel.endsWith('/')) rel += 'index.html';
    // No favicon in the repo; a 404 here would count as a console error.
    if (rel === '/favicon.ico') { res.writeHead(204); res.end(); return; }
    const file = path.normalize(path.join(ROOT, rel));
    if (!file.startsWith(ROOT)) { res.writeHead(403); res.end(); return; }
    fs.readFile(file, (err, data) => {
      if (err) { res.writeHead(404); res.end(); return; }
      res.writeHead(200, {
        'Content-Type': MIME[path.extname(file)] ?? 'application/octet-stream',
        'Cache-Control': 'no-store',
      });
      res.end(data);
    });
  });
  return new Promise(resolve => {
    server.listen(0, '127.0.0.1', () => resolve({ server, port: server.address().port }));
  });
}

/**
 * The deadline, the teardown and the signal handlers (F10). Made here rather
 * than inside main() so its signal handlers are up before the browser is.
 */
const guard = createGuard({ stallMs: STALL_MS, waitStallMs: WAIT_STALL_MS });

/**
 * Rewrite --details with what has settled. Never fatal: a locked file or a
 * full disk costs the file and not the run, and the heartbeat is read in the
 * same loop that calls this (H134).
 */
let detailsWarned = false;
function flushDetails(runs) {
  if (!DETAILS) return;
  try {
    writeDetails(DETAILS, runs);
  } catch (err) {
    if (!detailsWarned) process.stderr.write(`suite: could not write ${DETAILS}: ${err && err.message}; carrying on\n`);
    detailsWarned = true;
  }
}

/** What the page said before a crash, so a module that failed to load names itself. */
const bootErrors = [];

async function main() {
  // Before anything is launched: an older runner's Chrome invalidates every
  // timing below. This WARNED until H45 and now refuses, because the warning
  // was read past twice and each time cost a doubled plant run - the argument
  // `npm run bench` has made since H11, in the runner that produces the
  // numbers rather than the one that spot-checks them.
  //
  // A verdict is still honest beside another runner: a check that counts draw
  // calls counts the same number on a busy machine. No *timing* is, and the
  // report is full of them - so this refuses rather than annotating, and the
  // flag exists for the reader who means it and will read the report knowing.
  const leaked = otherRunners();
  if (leaked.length && !ALLOW_OTHER_RUNNERS) {
    for (const r of leaked) {
      process.stderr.write(`suite: REFUSED: another suite.mjs is still running (pid ${r.pid}, started ${r.started}).`
        + ` Its headless Chrome competes for the same cores, so every timing in this report would be measured against it.`
        + ` End it with: taskkill /PID ${r.pid} /T /F  (or Stop-Process -Id ${r.pid} -Force),`
        + ` or run anyway with --allow-other-runners.\n`);
    }
    process.exit(3);
  }
  for (const r of leaked) {
    process.stderr.write(`suite: WARNING: another suite.mjs is still running (pid ${r.pid}, started ${r.started}),`
      + ` and --allow-other-runners was given. Every timing below is measured against it.`
      + ` End it with: taskkill /PID ${r.pid} /T /F\n`);
  }

  // H3: the build stamp the page's footer reads. It writes only from a clean
  // tree, so a gate at the top of a run stamps HEAD and a verify in the middle
  // of a job leaves the file alone rather than dirtying the tree it is judging
  // - the stamp for the work itself comes from `npm run stamp` in the record
  // commit, where HEAD is the job. Never fatal: a checkout without git still
  // runs the suite, and the footer says so.
  const stamp = stampVersion(ROOT);
  process.stderr.write(`suite: ${VERSION_FILE}: ${stamp.reason}`
    + `${stamp.version ? ` (${stamp.version.short} on ${stamp.version.branch})` : ''}\n`);

  const { server, port } = BASE_URL ? { server: null, port: null } : await serve();
  if (server) guard.attach({ server });
  const origin = BASE_URL ?? `http://127.0.0.1:${port}/`;
  const consoleErrors = bootErrors;
  const browser = await chromium.launch({
    channel: CHANNEL,
    headless: true,
    args: [
      '--use-angle=swiftshader',
      '--enable-unsafe-swiftshader',
      '--ignore-gpu-blocklist',
      '--mute-audio',
      '--autoplay-policy=no-user-gesture-required',
      `--${TOKEN}`,
    ],
  });
  guard.attach({ browser });
  let report;
  const runs = [];
  let pinned = null;
  try {
    // Before the first page, so the renderers inherit the mask rather than
    // having to be caught afterwards.
    pinned = pinToCores(TOKEN, CORES);

    const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
    page.setDefaultTimeout(TIMEOUT);
    // Where the suite is when an error arrives, so that an error with no stack
    // of its own is still attributable (H32). The `AudioContext` device error
    // is the worked example: it has turned up in two of five verifies, is
    // reported against the page URL and not against any file, and nobody could
    // say which map, which of a map's two runs or how far in - so two
    // occurrences stayed anecdotes. A device error arrives asynchronously from
    // Chrome's audio service, so this is the only end that knows.
    const at = { map: null, run: null, since: null };
    const stamp = () => {
      if (!at.map) return 'before the first page: ';
      const into = at.since ? `, ${Math.round((Date.now() - at.since) / 1000)}s in` : ', before its first run';
      return `[${at.map} run ${at.run ?? '-'}${into}] `;
    };
    page.on('console', m => {
      if (m.type() !== 'error') return;
      const where = m.location && m.location().url;
      consoleErrors.push(`${stamp()}${m.text()}${where ? ` @ ${where}` : ''}`);
    });
    page.on('pageerror', e => consoleErrors.push(`${stamp()}pageerror: ${e.message}`));
    page.on('requestfailed', r => consoleErrors.push(`${stamp()}request failed: ${r.url()} (${r.failure()?.errorText})`));

    let renderer = null;
    // One page load per map (D1): the world is built on the map at boot and
    // a system never sees it change, so another map is another load.
    for (const [m, mapId] of MAPS.entries()) {
      if (m > 0 && COOLDOWN_MS > 0) await sleep(COOLDOWN_MS);
      // For `stamp()` above: a console error during the page load belongs to
      // this map and to no run of it yet.
      at.map = mapId;
      at.run = null;
      at.since = null;
      // H10: pinned to `medium`, the picture every reading on record was taken
      // at. Auto's probe picks `low` under software WebGL every time and would
      // run the gate with the post off, the outlines off and the resolution at
      // 0.7 - recalibrating thirteen pixel-reading modules, consistently rather
      // than flakily. It still records its pick. `--query` naming a level wins.
      const pin = /(^|&)quality=/.test(QUERY ?? '') ? null : 'quality=medium';
      const query = [QUERY, pin, `map=${mapId}`].filter(Boolean).join('&');
      await page.goto(`${origin}?${query}`, { waitUntil: 'load' });
      await page.waitForFunction(() => !!window.BLACKLINE, null, { timeout: 60000 });
      // The live loop plays the game between runs and under any check that
      // yields (F4 measured ~135 frames of the AI hunting an idle Shade in one
      // cooldown). Every frame this runner wants, it drives itself.
      await page.evaluate(() => window.BLACKLINE.loop.stop());
      // The registry falls back to the default map on an id it does not
      // know, so a typo here must not be a green run on the wrong map.
      const booted = await page.evaluate(() => window.BLACKLINE.map.id);
      if (booted !== mapId) throw new Error(`asked for map "${mapId}", the page booted "${booted}"`);

      renderer = renderer ?? await page.evaluate(() => {
        const c = document.createElement('canvas');
        const gl = c.getContext('webgl2') || c.getContext('webgl');
        if (!gl) return 'no webgl';
        const d = gl.getExtension('WEBGL_debug_renderer_info');
        return d ? gl.getParameter(d.UNMASKED_RENDERER_WEBGL) : 'unknown';
      });

      if (PRE) await page.evaluate(PRE);

      // The renderer and GPU processes exist by now; catch any that were spawned
      // after the mask was set.
      pinned = pinToCores(TOKEN, CORES) ?? pinned;
      if (m === 0 && CORES && CORES < os.cpus().length && pinned === null) {
        process.stderr.write(`suite: could not pin to ${CORES} cores; running wide\n`);
      }

      for (let i = 0; i < RUNS; i++) {
        if (i > 0 && COOLDOWN_MS > 0) await sleep(COOLDOWN_MS);
        const t0 = Date.now();
        at.run = i + 1;
        at.since = t0;
        const r = await guard.withDeadline(page, page.evaluate(async ([subsetSource, regression, shapeSource, waitStallMs]) => {
          const h = window.BLACKLINE;
          const shape = new Function('return ' + shapeSource)();
          // The last run's settled list is not this one's: the watchdog reads it
          // from the first poll, through the warm-up (H134).
          h.debugState.suiteSettled = null;
          // The warm-up beats and yields too, so the deadline's first gap is
          // one frame and not all sixty.
          // H131: what each of the sixty costs, on the beat and on the run. A
          // frozen warm-up (2026-11-23: 241s at frame 57, twice) was
          // indistinguishable from a slow one because nothing said what any
          // frame had cost. One beat and one yield per frame, as before.
          // And the first thing it measured retired what stood here: that "the
          // first draw of a cold map compiles shaders for tens of seconds"
          // (F5). It does not. Frame 1 costs 9-10ms on both maps; the expense
          // is late and lumpy, single frames of 8-9.6s in the second half,
          // 37,344ms over the plant's sixty and 20,693ms over the yard's. So
          // the gap this loop opens for the deadline is real, but it is not
          // the cold first frame it was written for.
          // H176: and each frame is waited for. `renderFrame` only queues GL
          // commands (5-27ms), and the real plant's frame then costs ~1.43s of
          // software rasterising in the GPU process; sixty queued ahead filled
          // Chrome's command buffer after ~16 frames (the 23s at frame 32) and
          // five of seven real plant runs then blocked the thread 240-600s with
          // no heartbeat answered. So the queue never runs more than one frame
          // ahead and `frameMs` below is a drawn frame's cost, not a queued one's.
          // WebGL2 waits on a fence, polled with a zero timeout and beating
          // every 250ms (the drain's own loop, src/ui/autosuite.js), so a frame
          // the GPU process stalls on keeps the heartbeat alive and is named;
          // that also means the watchdog cannot see it, so the loop carries its
          // own ceiling, the runner's --stall-wait. WebGL1 has no fence and
          // falls back to a synchronous 1x1 `readPixels`.
          const gl = h.renderer && h.renderer.getContext();
          const px = new Uint8Array(4);
          const warmFrames = [];
          let warmMs = 0;
          for (let k = 0; k < 60; k++) {
            const t = performance.now();
            h.renderFrame(1 / 60);
            if (gl && !gl.isContextLost()) {
              const sync = typeof gl.fenceSync === 'function' ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
              if (sync) {
                gl.flush();
                let announced = 0;
                while (gl.clientWaitSync(sync, 0, 0) === gl.TIMEOUT_EXPIRED && !gl.isContextLost()) {
                  const waited = performance.now() - t;
                  if (waitStallMs > 0 && waited > waitStallMs) {
                    throw new Error(`the GPU has not finished warm-up frame ${k + 1} for ${Math.round(waited / 1000)}s (--stall-wait ${waitStallMs / 1000}s); the main thread is not held, the GPU process is`);
                  }
                  if (waited - announced >= 250) {
                    announced = waited;
                    h.debugTools.suite.beat({ total: 60, done: k, inFlight: 'warm-up', phase: 'pipeline-wait', waitMs: Math.round(waited), warmFrame: k + 1 });
                  }
                  await h.debugTools.suite.yieldTask();
                }
                gl.deleteSync(sync);
              } else {
                gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
                gl.finish();
              }
            }
            const frameMs = Math.round(performance.now() - t);
            warmFrames.push(frameMs);
            warmMs += frameMs;
            h.debugTools.suite.beat({ total: 60, done: k + 1, inFlight: 'warm-up', phase: 'warming', frameMs, warmMs });
            await h.debugTools.suite.yieldTask();
          }
          let dearest = 0;
          for (let k = 1; k < warmFrames.length; k++) if (warmFrames[k] > warmFrames[dearest]) dearest = k;
          const loopFramesBefore = h.loop.frames;
          // runAutoTests takes `subset` as an array of registered checks.
          const opts = {};
          if (subsetSource) {
            const re = new RegExp(subsetSource);
            opts.subset = h.debugTools._autoTests.filter(t => re.test(t.id));
            opts.label = 'suite:' + subsetSource;
          }
          // The regression set is the page's own subset (F4 then U); the
          // runner asks for it the same way the key does.
          const res = regression
            ? await h.debugTools.runRegressionSet()
            : await h.debugTools.runAutoTests(opts);
          return {
            map: res.map,
            regression: !!regression,
            passed: res.passed,
            failed: res.failed,
            // Checks registered for other maps only; reported, never counted.
            notForMap: res.notForMap.length,
            // Times the machine took the WebGL context away mid-run (a check
            // that stages a loss on purpose is not counted). Each check that ran
            // in that window was re-run once the context came back; those are
            // listed so a green run that needed the tiebreak is never silent.
            contextLosses: res.contextLosses,
            // The software renderer's pipeline tail, waited for by the suite
            // and charged to the run rather than to whichever check
            // synchronised first (F11, D48). A third of a headless run, and
            // until now it appeared only as one check's ms.
            pipelineWaitMs: Math.round(res.pipelineWaitMs || 0),
            // H131: the warm-up's own curve. The first frame is the cold
            // draw (shader compiles, F5) and the rest are what a cliff
            // would show up in, so both halves are named, not only the sum.
            warmUp: {
              ms: warmMs,
              frames: warmFrames,
              firstMs: warmFrames[0],
              restMs: warmMs - warmFrames[0],
              slowest: { index: dearest + 1, ms: warmFrames[dearest] },
            },
            // H10: what this page is drawing, and what auto's probe picked
            // whatever the pin applied.
            quality: h.debugState.quality ?? null,
            rerun: res.results.filter(x => x.rerun).map(x => x.id),
            // Frames the rAF loop drove while the suite ran. Zero is the only
            // right answer (F4); a check that drives frames does so through
            // h.renderFrame, which this does not count.
            loopFrames: h.loop.frames - loopFramesBefore,
            // H134: shaped by details.mjs, whose source the page was handed, so
            // a finished entry and one the watchdog carried out are one shape.
            results: res.results.map(shape),
          };
        }, [SUBSET ? SUBSET.source : null, REGRESSION, shapeResult.toString(), WAIT_STALL_MS]),
          `map ${mapId}, run ${i + 1}`,
          // H134: each time the poll finds checks settled, the file is rewritten
          // with them, so a run that is killed keeps the verdicts it earned.
          { shapeSource: shapeResult.toString(), onSettled: settled => flushDetails([...runs, { map: mapId, results: settled }]) });
        r.ms = Date.now() - t0;
        runs.push(r);
      }
    }

    report = judge(runs, renderer, consoleErrors);
    report.otherRunners = leaked;
    report.besideOtherRunners = leaked.length > 0;
    report.throttle = {
      cores: CORES && CORES < os.cpus().length ? CORES : os.cpus().length,
      of: os.cpus().length,
      pinnedProcesses: pinned,
      cooldownMs: COOLDOWN_MS,
    };
  } finally {
    await guard.teardown();
  }

  flushDetails(runs);
  process.stdout.write(JSON.stringify(report, null, 2) + '\n');
  process.stderr.write(summary(report));
  process.exit(report.ok ? 0 : 1);
}

main().catch(async err => {
  process.stderr.write(`suite: crashed: ${err && err.stack || err}\n`);
  for (const line of bootErrors.slice(0, 5)) process.stderr.write(`  page: ${line}\n`);
  // main()'s own finally has usually run by now; this covers the path where
  // it has not - a throw before the try, or a teardown itself cut short.
  await guard.teardown();
  process.exit(2);
});
