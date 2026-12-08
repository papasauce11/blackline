// BLACKLINE - scripts/h177-parity.mjs
//
// H177's done-when, as a command: a probe on a warm page reads the same as on
// a cold one. Three Block R checks, on both looks, each run twice - once on a
// page booted for it alone (cold) and once in turn on one page kept for all
// three, with the warm reset between (scripts/warm.mjs) - and the verdicts
// compared: pass and detail line, the milliseconds a check reports left out
// because they are the one thing a page's age is allowed to change.
//
//   node scripts/h177-parity.mjs [--map plant] [--check id,id,id] [--query "seed=N"]
//
// Exit 0 when every pair matches, 1 when any differs (each difference printed
// with both lines), 2 when it could not run. The default three are the Block R
// checks that read a number off the look: the weight of the real movement, the
// real fog/shadow/grade clause, and the real camera's easing. A check that is
// not for the map is said so and not compared.
//
// A mismatch is the finding, not a bug in this file: it names what a warm page
// carries that a cold one does not, and `warm.mjs` either resets it or says it
// cannot. Run it when the suite is idle (it launches Chrome); one map is two
// looks x (3 cold boots + 1 warm boot) pages.

import { parseArgs, scalarArg, listArg, registeredMapIds, serve, launch, openPage } from './headless.mjs';
import { bootWarm, runScript, CHECK_SRC } from './warm.mjs';

const DEFAULT_CHECKS = [
  'the-real-look-moves-with-weight-and-classic-moves-as-it-did',
  'the-real-look-is-foggy-hard-shadowed-and-graded-and-classic-comes-back',
  'the-real-look-camera-never-jumps-where-the-body-does-not',
];

const args = parseArgs(process.argv.slice(2));
let MAP;
let QUERY;
let CHECKS;
try {
  MAP = args.map ? String(scalarArg(args, 'map')) : registeredMapIds()[0];
  QUERY = args.query ? String(scalarArg(args, 'query')) : '';
  CHECKS = listArg(args.check) ?? DEFAULT_CHECKS;
} catch (err) {
  process.stderr.write(`parity: REFUSED: ${err.message}\n`);
  process.exit(2);
}

async function main() {
  const { server, port } = await serve();
  const browser = await launch(scalarArg(args, 'channel') ?? 'chrome');
  let differ = 0;
  try {
    for (const look of ['classic', 'real']) {
      const cold = {};
      for (const id of CHECKS) {
        const page = await openPage(browser, `cold ${look}`);
        await bootWarm(page, port, MAP, look, QUERY);
        // A cold page is a fresh one: no reset around it, as the probe's default.
        const out = await runScript(page, CHECK_SRC(id), false);
        cold[id] = out.error ? { error: out.error } : out.result;
        await page.close();
      }
      const page = await openPage(browser, `warm ${look}`);
      await bootWarm(page, port, MAP, look, QUERY);
      for (const id of CHECKS) {
        const out = await runScript(page, CHECK_SRC(id), true);
        const warm = out.error ? { error: out.error } : out.result;
        const a = JSON.stringify(cold[id]);
        const b = JSON.stringify(warm);
        const same = a === b && !out.leftLook;
        if (!same) differ++;
        process.stdout.write(`${same ? 'SAME' : 'DIFF'}  ${MAP}/${look}  ${id}\n`);
        if (!same) {
          process.stdout.write(`  cold: ${a}\n  warm: ${b}${out.leftLook ? `  (left look: ${out.leftLook})` : ''}\n`);
        }
        if (warm && (warm.missing || warm.notForMap !== undefined)) process.stdout.write('  (not run: unregistered or not for this map)\n');
      }
      await page.close();
    }
  } finally {
    await browser.close();
    server.close();
  }
  process.stdout.write(differ ? `parity: ${differ} pair(s) differ\n` : 'parity: every warm reading matches its cold one\n');
  process.exit(differ ? 1 : 0);
}

main().catch(err => {
  process.stderr.write(`parity: crashed: ${err && err.stack || err}\n`);
  process.exit(2);
});
