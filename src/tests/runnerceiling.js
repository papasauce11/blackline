/**
 * BLACKLINE - tests/runnerceiling.js
 *
 * The other end of the runner's summary (H63): the source-line ceiling's
 * cluster goes on the runner's stderr line, per run, and this holds the chain
 * that makes the printed number the check's own - the check hands its numbers
 * out beside its verdict, the runner carries them through without touching
 * them, and the summary quotes neither threshold of its own. It **runs** the
 * ceiling check and holds its prose against its own object, which is the only
 * way to prove that two outputs of one measurement still say the same thing.
 *
 * It lived in tests/runnerguard.js until H133, which was 590 of the 600-line
 * cap; the clause and its id are unchanged. Registered from tests/index.js
 * straight after it, so the suite's order is too. Nothing here imports main.js
 * (Section 3.1).
 */

import { uncommented } from './sourcetext.js';

/** The runner that carries the field through. */
const RUNNER = '/scripts/suite.mjs';

/**
 * H134 moved the shape of one result out of the runner into `details.mjs`,
 * whose source the runner hands the page. The clause below follows the field a
 * check's numbers ride out on there, and reds if it goes back; the detail cut
 * it also moved is held in tests/runnerguard.js.
 */
const SHAPER = '/scripts/details.mjs';

/**
 * H63's subject: the one check that hands the runner numbers beside its
 * verdict, the field it hands them in, and the report that prints them.
 */
const CEILING_CHECK = 'no-source-file-outside-config-is-over-600-lines';
const CEILING_FIELD = 'ceiling';
const REPORT = '/scripts/suitereport.mjs';

/**
 * The ceiling check's own detail line, read back. A census of one: the prose
 * and the object are two renderings of one measurement, and nothing else in
 * the suite can tell you they have stopped agreeing.
 *
 * Brittle on purpose. Reword the detail line and this goes red, which is the
 * clause working - the two are meant to move together, and the alternative is
 * a summary quietly quoting a number the check no longer reports.
 */
const CLUSTER_PROSE = /^(\d+) modules loaded; (\d+) within (\d+) of the (\d+) guidance, nearest \d+: (\S+) (\d+) \((-?\d+) left\)/;
const EMPTY_PROSE = /^(\d+) modules loaded; none within (\d+) of the (\d+) guidance/;

/**
 * The two numbers `suitereport.mjs` may not carry (H63). They arrive inside
 * the check's object, so a guidance or a band changed where the check
 * measures cannot leave the summary quoting the old one - and a literal in
 * the summary is exactly how that drift would be written. Scoped to the
 * summary's own block rather than the file, so an unrelated `50` elsewhere is
 * not this clause's business.
 */
const NOT_IN_THE_SUMMARY = [/\b600\b/, /\b50\b/];

/**
 * The expression that prints it, named rather than grepped for - `GUARD`
 * above and `positionreads.js`'s `snapper` patterns are the same idiom, and
 * the day it moves this reds and somebody reads this note.
 *
 * It is named because the obvious clause does not work, and H63 found that out
 * by breaking it: a substring test for `run.ceiling` inside the per-run loop
 * passes a loop that reads `run.ceilingButNotRead` and prints nothing, because
 * one name **contains** the other. That is H61's finding one job later and in
 * the same file-reading currency - a longer word that happens to start with
 * the one you are looking for - so what is held here is the whole shape: the
 * value is read off the run, the line is guarded on it, and the guard's body
 * pushes. A grep for the name alone cannot tell a live line from a dead one.
 */
const PRINTS_THE_CLUSTER = /const c = run\.ceiling;\s*if \(c\) \{\s*lines\.push\(/;

/** Read a file from the origin the way benchlist.js and donedef.js do. */
async function text(origin, rel) {
  const response = await fetch(`${origin}${rel}`);
  if (!response.ok) return { error: `${rel}: ${response.status}` };
  return { body: await response.text() };
}

/** The body of the first `{ ... }` block opened by `open`, by brace depth. */
function blockAfter(source, open) {
  const at = source.search(open);
  if (at < 0) return null;
  const start = source.indexOf('{', at);
  if (start < 0) return null;
  let depth = 0;
  for (let i = start; i < source.length; i++) {
    if (source[i] === '{') depth++;
    else if (source[i] === '}' && --depth === 0) return source.slice(start, i + 1);
  }
  return null;
}

export function register(debugTools) {
  debugTools.registerAutoTest({
    id: 'the-runners-own-summary-prints-the-source-ceiling-from-the-checks-own-number',
    spec: 'Section 17.1 (the AUTO suite), H55, H63',
    name: "The runner's stderr summary prints the source-line ceiling cluster on every run with no flag, the number it prints is the ceiling check's own rather than a second measurement, and the check's prose and its object cannot drift apart",
    run: async (h) => {
      const origin = location.origin;
      const problems = [];
      const readings = [];

      // ------------------------------------------------------------------
      // 1. The check is registered and hands its numbers out beside its
      //    verdict. Run it rather than read it: a field that has stopped
      //    being returned is the one failure a grep of its source would
      //    report as fine, because the line building the object is still
      //    there either way.
      // ------------------------------------------------------------------
      const test = h.debugTools._autoTests.find((t) => t.id === CEILING_CHECK);
      if (!test) {
        return { pass: false, detail: `no module registers "${CEILING_CHECK}", and it is the one that measures the thing this summary prints` };
      }
      const result = await test.run(h);
      const ceiling = result && result[CEILING_FIELD];
      if (!ceiling) {
        problems.push(`"${CEILING_CHECK}" returned no ${CEILING_FIELD} field, so the runner's summary has nothing to print and prints nothing - silently, which is the state H63 found`);
      } else {
        for (const key of ['modules', 'guidance', 'within', 'count']) {
          if (typeof ceiling[key] !== 'number') {
            problems.push(`${CEILING_FIELD}.${key} is ${typeof ceiling[key]} and the summary quotes it as a number`);
          }
        }
        if (ceiling.count > 0 && (!ceiling.nearest || typeof ceiling.nearest.left !== 'number')) {
          problems.push(`${CEILING_FIELD}.count is ${ceiling.count} and ${CEILING_FIELD}.nearest carries no headroom; the summary names the nearest module and would print undefined`);
        }
        if (ceiling.count === 0 && ceiling.nearest) {
          problems.push(`${CEILING_FIELD}.count is 0 and ${CEILING_FIELD}.nearest is set; the summary chooses its sentence on the count and the two disagree`);
        }
      }

      // ------------------------------------------------------------------
      // 2. And the half that is the whole point: the prose and the object
      //    are one measurement rendered twice, so they are held against each
      //    other. Only where the check passed - a red one reports its
      //    problems instead of its report, and the suite is red anyway.
      // ------------------------------------------------------------------
      if (ceiling && result.pass) {
        const detail = String(result.detail ?? '');
        const full = detail.match(CLUSTER_PROSE);
        const empty = detail.match(EMPTY_PROSE);
        if (!full && !empty) {
          problems.push(`the ceiling check's detail line no longer reads as either of the two sentences this clause knows, so its prose and its ${CEILING_FIELD} object cannot be compared: "${detail.slice(0, 120)}"`);
        } else if (full) {
          const said = {
            modules: Number(full[1]), count: Number(full[2]), within: Number(full[3]),
            guidance: Number(full[4]), path: full[5], lines: Number(full[6]), left: Number(full[7]),
          };
          const want = {
            modules: ceiling.modules, count: ceiling.count, within: ceiling.within,
            guidance: ceiling.guidance, path: ceiling.nearest.path,
            lines: ceiling.nearest.lines, left: ceiling.nearest.left,
          };
          for (const key of Object.keys(want)) {
            if (said[key] !== want[key]) {
              problems.push(`the ceiling check says ${key} is ${said[key]} in its detail line and ${want[key]} in its ${CEILING_FIELD} object; the summary prints the second and a reader of --details reads the first`);
            }
          }
          readings.push(`${want.count} within ${want.within} of ${want.guidance}, nearest ${want.path} (${want.left} left), prose and object agree on ${Object.keys(want).length} numbers`);
        } else {
          if (Number(empty[1]) !== ceiling.modules || Number(empty[2]) !== ceiling.within || Number(empty[3]) !== ceiling.guidance) {
            problems.push(`the ceiling check's empty-cluster sentence and its ${CEILING_FIELD} object disagree`);
          }
          readings.push(`no cluster; prose and object agree that nothing is within ${ceiling.within} of ${ceiling.guidance}`);
        }
      }

      // ------------------------------------------------------------------
      // 3. The runner carries the field through without touching it. A
      //    result map that drops an unknown key is how this would stop
      //    working with nothing red: the check still measures, the summary
      //    still has its line, and the line never prints.
      // ------------------------------------------------------------------
      // H134 split this in two - the shaper carries the field, the runner maps
      // a run's results through it - and either going quiet is the silent stop.
      const carrier = await text(origin, SHAPER);
      if (carrier.error) problems.push(`${carrier.error}; it is what carries the field`);
      else if (!new RegExp(`${CEILING_FIELD}\\b`).test(uncommented(carrier.body))) {
        problems.push(`${SHAPER} does not carry ${CEILING_FIELD} out of a check's result, so the numbers never reach the summary`);
      }
      const runner = await text(origin, RUNNER);
      if (runner.error) problems.push(`${runner.error}; it is what maps a run's results through the shaper`);
      else {
        // The shaper by name, not any mapper, and the source the page is handed.
        const said = uncommented(runner.body);
        if (!/results:\s*res\.results\.map\(shape\)/.test(said)) problems.push(`${RUNNER} does not map a run's results through the shaper it was handed, so a field ${SHAPER} carries still never reaches the summary`);
        if (!/shapeResult\.toString\(\)/.test(said)) problems.push(`${RUNNER} does not hand ${SHAPER}'s shaper to the page as source, so the mapper it calls shape is some other function`);
      }

      // ------------------------------------------------------------------
      // 4. The summary names the check, reads the field off the run, and
      //    prints it **inside the per-run loop**. Per run and not per map:
      //    the cluster is read off the modules the page loaded and the two
      //    maps do not load the same set, so one answer for the suite is one
      //    map's answer printed twice - which is the `break` that hid a
      //    whole map, in a second currency (H25).
      // ------------------------------------------------------------------
      const report = await text(origin, REPORT);
      if (report.error) problems.push(`${report.error}; it is where the summary is built`);
      else {
        const reportSaid = uncommented(report.body);
        if (!reportSaid.includes(CEILING_CHECK)) {
          problems.push(`${REPORT} does not name "${CEILING_CHECK}", so it cannot find the result the numbers are on`);
        }
        const perRun = blockAfter(reportSaid, /for \(const \[i, run\] of r\.runs\.entries\(\)\)/);
        if (!perRun) {
          problems.push(`${REPORT} has no per-run loop in its summary, and the ceiling line belongs in one`);
        } else if (!PRINTS_THE_CLUSTER.test(perRun)) {
          problems.push(`${REPORT}'s per-run loop does not match ${PRINTS_THE_CLUSTER}, so nothing here holds that the cluster is read off the run and printed from it - either the line has left the loop, in which case one map's answer stands in for both, or it is still there and dead`);
        }
        const body = blockAfter(reportSaid, /export function summary/);
        if (!body) problems.push(`${REPORT} exports no summary() this clause can read`);
        else {
          for (const literal of NOT_IN_THE_SUMMARY) {
            if (literal.test(body)) {
              problems.push(`${REPORT}'s summary() carries ${literal} as a literal; both thresholds arrive inside the check's object, and a copy here is how the printed line comes to quote a guidance the check no longer measures against`);
            }
          }
        }
        readings.push(`${REPORT} names the check and reads the field per run`);
      }

      return {
        pass: problems.length === 0,
        detail: problems.length === 0 ? readings.join('; ') : problems.join('; '),
      };
    },
  });
}
