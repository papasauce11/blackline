// BLACKLINE - scripts/probe.mjs
//
// A probe: run a piece of JS inside the game, headless, and print what it
// returns (F9).
//
//   npm run probe -- [--map plant] [--out shots] [--query "seed=N"] <file.js> [more.js ...]
//   npm run probe -- --warm [--maps plant,yard] [--looks classic,real] <file.js> [more.js ...]
//
// Serves the repo in-process and drives the installed Chrome headless with
// software WebGL (scripts/headless.mjs, as shot.mjs does), loads the page
// on the map (the first registered one unless `--map` names another; one
// map, a probe is a question about a place), stops the loop, warms 60
// frames, and runs each file's text as the body of an async function with
// `h` (the harness, `window.BLACKLINE`) and `THREE` in scope - so
// top-level `await` works, and so does
// `await import('/src/tests/pixels.js')` through the page's import map.
// What the file returns is printed as JSON; if it returns an object with
// `pngs: [{ name, dataUrl }]`, each is written to <out>/<name>.png first
// and the list is dropped from the print. A file that throws prints the
// error and exits 1; the launch failing exits 2.
//
// Every "look at this view" and "what does this number read" question of
// a scheduled run goes through here: E4 and F8 were diagnosed with a
// scratch copy of this, and a scratchpad is not where an instrument lives.
// A probe is a question, not a check: what it finds that should stay true
// becomes a check under src/tests/.
//
// `--warm` (H177, P34 (3)) keeps ONE booted page per map and look and runs
// every file against it in turn, with the state put back between them
// (scripts/warm.mjs says what that is and what it cannot do), each file's
// output under its own `// file on map/look` header. `--maps` and `--looks`
// take lists there (a page each, in order); `--looks` is `classic`, `real`
// or both, and refuses a `look=` already in `--query`. Put `--warm` after
// the files, or give it none: a bare `--warm` followed by a file name reads
// the name as the flag's value, which this takes as the first file. The
// default stays a cold page and a cold Chrome per invocation, and in it a
// second file sees what the first left, as before.

import fs from 'node:fs';
import path from 'node:path';
import { ROOT, parseArgs, scalarArg, listArg, registeredMapIds, serve, launch, openPage, loadMap, writePng } from './headless.mjs';
import { bootWarm, runScript } from './warm.mjs';

const args = parseArgs(process.argv.slice(2));
// Every flag here takes one value and refuses a second (H58). This runner
// asks one question of one map, so `--map` is deliberately scalar - and a
// deliberate scalar is exactly the kind that used to swallow the extra.
let CHANNEL;
let OUT;
let QUERY;
let MAP;
let MAPS = null;
let LOOKS = null;
const WARM = args.warm !== undefined;
try {
  CHANNEL = scalarArg(args, 'channel') ?? 'chrome';
  OUT = path.resolve(ROOT, String(scalarArg(args, 'out') ?? 'shots'));
  QUERY = args.query ? String(scalarArg(args, 'query')) : '';
  MAP = args.map ? String(scalarArg(args, 'map')) : registeredMapIds()[0];
  if (!WARM && (args.maps || args.looks)) throw new Error('--maps and --looks are for --warm; a cold probe is one page on --map');
  if (WARM) {
    scalarArg(args, 'warm');
    MAPS = listArg(args.maps) ?? [MAP];
    LOOKS = listArg(args.looks) ?? ['classic'];
    for (const l of LOOKS) if (l !== 'classic' && l !== 'real') throw new Error(`--looks names "${l}"; a look is classic or real`);
    if (args.looks && /(^|&)look=/.test(QUERY)) throw new Error('--looks and a look= in --query both choose the look; give one');
  }
} catch (err) {
  process.stderr.write(`probe: REFUSED: ${err.message}\n`);
  process.exit(2);
}
// `--warm file.js` parses as a value; it is the first file.
const FILES = typeof args.warm === 'string' ? [args.warm, ...args._] : args._;

if (!FILES.length) {
  process.stderr.write('probe: no file to run - npm run probe -- [--map plant] <file.js>\n');
  process.exit(2);
}

async function main() {
  const sources = FILES.map(file => ({ file, code: fs.readFileSync(path.resolve(file), 'utf8') }));
  const { server, port } = await serve();
  const browser = await launch(CHANNEL);
  let failed = false;
  try {
    fs.mkdirSync(OUT, { recursive: true });
    // One file's answer, printed: shared by the cold page and the warm ones.
    const report = async (page, file, code, where, warm) => {
      const t0 = Date.now();
      const outcome = await runScript(page, code, warm);
      if (outcome.leftLook) {
        process.stderr.write(`probe: ${file} on ${where}: ${outcome.leftLook} (put back before the next)\n`);
        failed = true;
      }
      if (outcome.error) {
        process.stderr.write(`probe: ${file} threw: ${outcome.error}\n`);
        failed = true;
        return;
      }
      let result = outcome.result;
      if (result && typeof result === 'object' && Array.isArray(result.pngs)) {
        for (const { name, dataUrl } of result.pngs) {
          if (!name || !dataUrl) continue;
          const png = path.join(OUT, `${name}.png`);
          writePng(png, dataUrl);
          process.stderr.write(`probe: wrote ${path.relative(ROOT, png)}\n`);
        }
        const { pngs, ...rest } = result;
        void pngs;
        result = rest;
      }
      if (warm) process.stdout.write(`// ${file} on ${where}\n`);
      process.stdout.write(`${JSON.stringify(result === undefined ? null : result, null, 1)}\n`);
      process.stderr.write(`probe: ${file} on ${where}, ${Date.now() - t0}ms\n`);
    };

    if (WARM) {
      for (const mapId of MAPS) {
        for (const look of LOOKS) {
          const page = await openPage(browser, `${mapId}/${look}`);
          await bootWarm(page, port, mapId, look, QUERY);
          for (const { file, code } of sources) await report(page, file, code, `${mapId}/${look} (warm)`, true);
          await page.close();
        }
      }
    } else {
      const page = await openPage(browser, 'page');
      await loadMap(page, port, MAP, QUERY);
      // The loop stopped and the shaders warmed once, as the suite does; then
      // each file in turn, in the same page, so a second probe sees what the
      // first left.
      await page.evaluate(() => {
        const h = window.BLACKLINE;
        h.loop.stop();
        for (let k = 0; k < 60; k++) h.renderFrame(1 / 60);
      });
      for (const { file, code } of sources) await report(page, file, code, MAP, false);
    }
  } finally {
    await browser.close();
    server.close();
  }
  process.exit(failed ? 1 : 0);
}

main().catch(err => {
  process.stderr.write(`probe: crashed: ${err && err.stack || err}\n`);
  process.exit(2);
});
