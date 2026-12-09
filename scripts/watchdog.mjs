// The gate's watchdog. F10.
//
// A run of the suite is one `page.evaluate` in scripts/suite.mjs. That call
// takes no `timeout` option and `page.setDefaultTimeout` does not cover it,
// so before F10 a check that hung in the page - one awaiting a promise that
// never settles, or `h.nextFrame()` where frames never fire - wedged the
// runner with no output at all: the `finally` that closes Chrome never ran,
// and node plus a SwiftShader Chrome were left spinning. One of those was
// found alive four days after the build that started it, its renderer 1,975
// CPU-seconds in and its in-process server still listening, competing for
// the pinned cores with every run timed since. A routine cannot clear one -
// the sandbox refuses `taskkill` - so the gate has to not make them.
//
// Three parts, and they are separate from suite.mjs because that file is at
// the ~600 line split guidance:
//
//   withDeadline   race a run against its own heartbeat standing still, and
//                  throw - naming the check in flight - rather than wait
//                  forever. The page publishes the heartbeat from
//                  src/ui/autosuite.js (`beat()`): a monotonic sequence, the
//                  count done, the run's total, the id running. The deadline
//                  is against that standing still and never against
//                  wall-clock total, because a cold plant run is
//                  legitimately 850s and slow must not be called hung.
//   teardown       close the browser and the server once, bounded, so a
//                  close that itself hangs cannot reproduce the bug.
//   otherRunners   name any older suite.mjs still alive at startup, because
//                  its Chrome invalidates every timing in the report.
//
// And the signal handlers: SIGINT and SIGTERM tear the tree down, so
// stopping a backgrounded run stops it instead of orphaning it.

// No import of a node builtin at the top: src/tests/detailflush.js imports
// `sayReads` into the page, where a `node:` specifier does not resolve. The one
// builtin this file needs is fetched where it is used, as details.mjs does.

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

/**
 * Other `suite.mjs` processes older than this one. Each owns a headless
 * Chrome competing for the same pinned cores, so every timing in a report
 * taken beside one is measured against it, and a report that does not say so
 * invites the wrong conclusion about what made a run slow.
 *
 * Best effort by design: a failure here costs a warning, not a run.
 *
 * @returns {{pid: number, started: string}[]}
 */
export function otherRunners() {
  if (process.platform !== 'win32') return [];
  const { execFileSync } = process.getBuiltinModule('node:child_process');
  const script = [
    '$ErrorActionPreference = "SilentlyContinue"',
    'Get-CimInstance Win32_Process -Filter "Name=\'node.exe\'" |',
    "  Where-Object { $_.CommandLine -like '*suite.mjs*' } |",
    '  ForEach-Object { "$($_.ProcessId)|$($_.CreationDate.ToString(\'s\'))" }',
  ].join('\n');
  try {
    const out = execFileSync('powershell.exe',
      ['-NoProfile', '-NonInteractive', '-Command', script],
      { encoding: 'utf8', timeout: 30000, stdio: ['ignore', 'pipe', 'ignore'] });
    const mine = Date.now() - process.uptime() * 1000;
    const found = [];
    for (const line of String(out).split('\n')) {
      const [pid, started] = line.trim().split('|');
      const id = Number(pid);
      // A blank line parses as 0, which is finite; a pid is never 0.
      if (!Number.isFinite(id) || id <= 0 || id === process.pid) continue;
      // Older than this process only: a run started after this one is
      // somebody else's business, one started before it is a leak from a run
      // that never reached its teardown. No timestamp means it is reported.
      if (started && Date.parse(started) >= mine) continue;
      found.push({ pid: id, started: started || 'unknown' });
    }
    return found;
  } catch {
    return [];
  }
}

/**
 * The sentence a kill line carries about what the watcher's heartbeat reads
 * saw while the beat stood still. Pure: no page, no clock, so the page can
 * drive it (src/tests/detailflush.js).
 *
 * A read resolves null for three different events, and until this existed the
 * kill line counted them as one number. On 2026-11-29 a verify died saying the
 * page answered 0 of 24 reads, and everything after was spent on the reading
 * "the main thread was held" - which that number cannot say. A read that loses
 * the race against the poll is a held thread; one that is refused is a page
 * that is gone, crashed or navigating, a different fault with a different fix;
 * one that resolves with no progress object is a page that is up and has not
 * published. So, in order of precedence:
 *
 *   crashed   Playwright said the renderer crashed. A timed-out read and a
 *             refused one cannot tell that from a hold on their own, and the
 *             check the line names is only the last beat this watcher read.
 *   refused   the page was gone, not held: the evaluate rejected, and the
 *             first refusal is quoted.
 *   held      nothing answered and every read timed out: the main thread was
 *             held.
 *   answering some read answered: the page kept answering, so the run is
 *             waiting on something and is not wedged.
 *   empty     every read resolved with no progress object: the page had no
 *             progress to report, as a page that has navigated or has not
 *             booted does.
 *
 * @param {{answered?: number, timedOut?: number, refused?: number, empty?: number, firstRefusal?: string|null, crashed?: boolean}} counts
 * @returns {string} the clause, without its closing full stop
 */
export function sayReads({ answered = 0, timedOut = 0, refused = 0, empty = 0, firstRefusal = null, crashed = false } = {}) {
  const total = answered + timedOut + refused + empty;
  const head = `the page answered ${answered} of ${total} heartbeat reads while it stood still`;
  if (crashed) return `${head}; the page crashed, so the check named above is only the last beat the watcher read`;
  if (refused > 0) return `${head}; the page was gone, not held: ${refused} read(s) were refused, the first with "${firstRefusal || 'no message'}"`;
  if (answered === 0 && timedOut > 0) return `${head}; the main thread was held`;
  if (answered > 0) return `${head}; the page kept answering, so the run is waiting on something and is not wedged`;
  if (empty > 0) return `${head}; the page had no progress to report, which is what a page that has navigated or has not booted looks like`;
  return head;
}

/**
 * The deadline, the teardown and the signal handlers, over one browser and
 * one server that the caller attaches as it creates them.
 *
 * Creating a guard registers process-wide signal handlers, so one run makes
 * one guard.
 *
 * @param {object} options
 * @param {number} options.stallMs how long the page's heartbeat may stand
 *   still before the run is called hung. 0 disables the deadline.
 * @param {number} [options.waitStallMs] the same, while the beat says the
 *   suite is waiting on the renderer rather than running a check
 *   (`phase: 'pipeline-wait'`, F11/D48). Defaults to `stallMs`.
 * @param {number} [options.heartbeatMs] how often the heartbeat is read
 * @param {(line: string) => void} [options.warn] where notices go
 */
export function createGuard({ stallMs, waitStallMs = stallMs, heartbeatMs = 5000, warn = line => process.stderr.write(line) }) {
  let browser = null;
  let server = null;
  let tearingDown = false;

  /** The browser and the server to close, as they come into existence. */
  function attach(parts) {
    if (parts.browser) browser = parts.browser;
    if (parts.server) server = parts.server;
  }

  /**
   * Close both, once, and never hang doing it. The orphan this file was
   * written for held its port open because nothing ever got this far; a
   * close that itself hung would do the same, so it is bounded.
   */
  async function teardown() {
    if (tearingDown) return;
    tearingDown = true;
    try { if (browser) await Promise.race([browser.close(), sleep(15000)]); } catch { /* going away */ }
    try {
      if (server) {
        server.close();
        // Keep-alive sockets outlive close() and would hold the port.
        if (typeof server.closeAllConnections === 'function') server.closeAllConnections();
      }
    } catch { /* going away */ }
  }

  /**
   * The heartbeat src/ui/autosuite.js publishes, copied out of the page.
   * Raced against the poll interval, so a page whose main thread is busy
   * counts as a beat that has not moved - rather than hanging this watcher
   * the way it hung the run. The answer is tagged, because a bare null was
   * three things (see sayReads): `{ beat }` when the evaluate resolved (the
   * beat is null if the page has no progress yet), `{ refused }` with the
   * first line of the message when it rejected, `{ timedOut: true }` when it
   * lost the race.
   *
   * And, when asked, the checks settled since `from` (H134): the page holds
   * a run's results until the run returns, so a run killed here would
   * otherwise take every verdict it had earned with it. Shaped in the page,
   * by the source the runner hands over, so what comes out is what a
   * finished run would have returned.
   *
   * @param {object} page
   * @param {number} [from] how many settled checks the caller already has
   * @param {string|null} [shapeSource] details.mjs's `shapeResult`, as source
   * @returns {Promise<{beat?: object|null, refused?: string, timedOut?: boolean}>}
   */
  function readBeat(page, from = 0, shapeSource = null) {
    const ask = page.evaluate(([skip, src]) => {
      const s = window.BLACKLINE && window.BLACKLINE.debugState;
      const p = s && s.suiteProgress;
      if (!p) return null;
      const beat = { seq: p.seq, done: p.done, total: p.total, inFlight: p.inFlight, last: p.last, phase: p.phase, frameMs: p.frameMs, warmMs: p.warmMs };
      if (src && Array.isArray(s.suiteSettled)) beat.settled = s.suiteSettled.slice(skip).map(new Function('return ' + src)());
      return beat;
    }, [from, shapeSource]).then(beat => ({ beat }), e => ({ refused: String((e && e.message) || e).split('\n')[0].trim().slice(0, 160) }));
    return Promise.race([ask, sleep(heartbeatMs).then(() => ({ timedOut: true }))]);
  }

  /**
   * The GPU process's cumulative CPU seconds, read from the browser and not
   * the page (R10-hold): when the beat stands still the page cannot be asked,
   * and whether the GPU process was busy or idle is the one thing a held main
   * thread leaves readable. Null when it cannot be had - no CDP session, no
   * GPU process listed, a call that does not answer - and never a throw, so a
   * run whose session will not open runs exactly as it did.
   */
  let cdp;
  async function gpuSeconds() {
    try {
      if (!browser || cdp === null) return null;
      if (cdp === undefined) {
        // One try: a session that will not open is not retried every poll.
        try { cdp = await browser.newBrowserCDPSession(); } catch { cdp = null; }
      }
      if (!cdp) return null;
      const got = await Promise.race([cdp.send('SystemInfo.getProcessInfo'), sleep(2000).then(() => null)]);
      const gpu = got && got.processInfo && got.processInfo.find(p => p.type === 'GPU');
      return gpu && typeof gpu.cpuTime === 'number' ? gpu.cpuTime : null;
    } catch { return null; }
  }

  /** The stall message's sentence about those readings: the still window and the last poll. */
  function sayGpu(base, prev, last) {
    if (!base || !last || base.cpu === null || last.cpu === null) return '; the GPU process could not be read';
    const over = (a, b) => `${(b.cpu - a.cpu).toFixed(1)}s of CPU in the ${Math.round((b.at - a.at) / 1000)}s`;
    return `; the GPU process used ${over(base, last)} the beat stood still`
      + (prev && prev.cpu !== null ? `, and ${over(prev, last)} of the last poll` : '');
  }

  /**
   * Race a run against its heartbeat standing still, and throw rather than
   * wait forever when it does. The throw reaches suite.mjs's catch, which
   * prints `suite: crashed: ...` and exits 2 - the runner-crashed code -
   * after the teardown above has closed the browser and the server.
   *
   * @param {object} page the Playwright page the run is driving
   * @param {Promise} work the run's own `page.evaluate`
   * @param {string} where map and run number, for the message
   * @param {{shapeSource: string, onSettled: (results: object[]) => void}} [carry]
   *   H134: called with every check the run has settled so far, each time the
   *   poll finds more. A throw in it is the caller's loss and not the run's.
   * @returns {Promise} whatever `work` returned
   */
  async function withDeadline(page, work, where, carry = null) {
    if (!stallMs) return work;
    let settled = false;
    const done = work.then(v => { settled = true; return v; }, e => { settled = true; throw e; });
    // The throw below leaves `work` pending until teardown rejects it.
    done.catch(() => {});

    // A crashed renderer is the one thing a timed-out read and a refused one
    // cannot tell apart on their own; Playwright says it outright. Removed
    // when the race is over: a stale handler stamping a crash after the run it
    // belonged to has ended would be a wrong answer for the next one.
    let crashedAt = null;
    const onCrash = () => { crashedAt = Date.now(); };
    page.on('crash', onCrash);

    const watch = (async () => {
      let seq = null;
      let movedAt = Date.now();
      let seen = null;
      // J2c: whether the page answered while the beat stood still. Every read
      // is raced against the poll, so a page whose main thread is held - a long
      // synchronous check, or a GL call waiting on the software renderer -
      // answers none of them, and a page waiting on an await that never
      // settles answers all of them. The kill line says which, because the
      // check it names is only the last beat this watcher managed to read.
      let answered = 0;
      let unanswered = 0;
      // Of the unanswered, which kind (sayReads): the poll won the race, the
      // evaluate was refused, or the page resolved with nothing published.
      let timedOut = 0;
      let refused = 0;
      let empty = 0;
      let firstRefusal = null;
      const have = [];
      // R10-hold: the GPU's CPU when the beat last moved, and the last two polls.
      let gpuBase = null;
      let gpuPrev = null;
      let gpuLast = null;
      while (!settled) {
        await sleep(heartbeatMs);
        if (settled) return null;
        const read = await readBeat(page, have.length, carry && carry.shapeSource);
        const beat = read.beat || null;
        if (settled) return null;
        gpuPrev = gpuLast;
        gpuLast = { at: Date.now(), cpu: await gpuSeconds() };
        if (!gpuBase) gpuBase = gpuLast;
        if (beat && beat.settled) {
          const fresh = beat.settled;
          delete beat.settled;
          if (fresh.length) {
            have.push(...fresh);
            try { carry.onSettled(have); } catch { /* the file is the caller's; the run is not */ }
          }
        }
        if (beat && beat.seq !== seq) { seq = beat.seq; seen = beat; movedAt = Date.now(); gpuBase = gpuLast; answered = 0; unanswered = 0; timedOut = 0; refused = 0; empty = 0; firstRefusal = null; continue; }
        if (beat) answered++;
        else {
          unanswered++;
          if (read.timedOut) timedOut++;
          else if (read.refused !== undefined) { if (!refused++) firstRefusal = read.refused; }
          else empty++;
        }
        const still = Date.now() - movedAt;
        // Two budgets, because two things are being told apart (D48). A check
        // that has stopped answering is a hang within four minutes. The suite
        // waiting on the software renderer's pipeline tail says so on the beat
        // (`phase: 'pipeline-wait'`, F11) and is allowed the old ten minutes -
        // it is a wait that can legitimately be 265s and rises with the run.
        // Still bounded: a GL call that never returns is still called hung.
        const budget = seen && seen.phase === 'pipeline-wait' ? waitStallMs : stallMs;
        if (still >= budget) return { still, beat: seen, budget, answered, unanswered, timedOut, refused, empty, firstRefusal, crashed: crashedAt !== null, gpu: sayGpu(gpuBase, gpuPrev, gpuLast) };
      }
      return null;
    })();

    let stall;
    try {
      stall = await Promise.race([done.then(() => null, () => null), watch]);
    } finally {
      page.off('crash', onCrash);
    }
    if (stall) {
      const b = stall.beat;
      const at = b
        ? `the check in flight was "${b.inFlight || b.last || '?'}" (${b.done}/${b.total}, phase ${b.phase})`
        : 'the page never published a heartbeat at all';
      // H131: a warm-up that froze says what it had cost up to the freeze.
      // Only while the beat still says `warming`: the fields stay merged on
      // every later beat, and a check that froze did not freeze a warm-up.
      const warm = b && b.phase === 'warming' && typeof b.warmMs === 'number' && typeof b.frameMs === 'number'
        ? `; the warm-up had spent ${b.warmMs}ms and the last frame it finished cost ${b.frameMs}ms` : '';
      const which = stall.budget === waitStallMs && waitStallMs !== stallMs ? '--stall-wait' : '--stall';
      throw new Error(`run timed out: the suite heartbeat stood still for ${Math.round(stall.still / 1000)}s`
        + ` on ${where}; ${at}${warm}; ${sayReads(stall)}${stall.gpu}. Raise ${which} if the run was merely slow.`);
    }
    return done;
  }

  // Stopping a backgrounded run must stop the tree, not orphan it. SIGTERM
  // is never raised by `taskkill /F` on Windows, but it is by every other
  // way of ending this process; SIGBREAK is Ctrl+Break's.
  for (const signal of ['SIGINT', 'SIGTERM', 'SIGBREAK']) {
    process.on(signal, () => {
      warn(`suite: ${signal}; closing the browser and the server\n`);
      teardown().finally(() => process.exit(2));
    });
  }

  return { attach, teardown, withDeadline };
}
