// BLACKLINE - tools/cloud/judge.mjs
//
// H179 (D153): one job's verdict, shared by the workflow and collect.mjs so
// GitHub and the PC can never disagree about a break.
//
//   node tools/cloud/judge.mjs --request <request.json> --exit <exit-file>
//        --details <details.json> --map <map> --look <look>
//
// A run with no patch is judged as it always was: green only when the suite
// exited 0. A run that carries a patch is a deliberate break, and the point of
// it is that the suite goes red, so there it is green only when the suite
// exited 1 (a red; 2 is a crash or a hold, 3 a second runner) AND the details
// hold a failing check whose id matches request.expectRed. Other checks red
// beside the named one are fine: the spread of a break is often the finding.
// It prints `BREAK CAUGHT: <map> <look> <id>` per matching red id, or
// `BREAK MISSED: <why>`, and exits 0 for green, 1 for red.
//
// judge() says why a red is red, in `kind`: 'missed' is the break going
// unnoticed (the check is wrong or too narrow), 'crash' is the suite or its
// artifact not giving an answer (the run is wrong). collect.mjs exits 1 for
// the first and 2 for the second.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// exitText: the exit file's text or null; details: the parsed details array or
// null. Returns { ok, kind: 'green'|'caught'|'missed'|'crash', ids, why }.
export function judge({ request, exitText, details, map, look }) {
  const code = exitText === null || exitText === undefined ? null : Number(String(exitText).trim());
  const isBreak = Array.isArray(request?.patches) && request.patches.length > 0;
  const hasCode = Number.isInteger(code);

  if (!isBreak) {
    if (!hasCode) return { ok: false, kind: 'crash', ids: [], why: 'no exit file' };
    return { ok: code === 0, kind: code === 0 ? 'green' : code === 1 ? 'missed' : 'crash', ids: [], why: `suite exit ${code}` };
  }
  if (!hasCode) return { ok: false, kind: 'crash', ids: [], why: 'the exit file is missing' };
  if (code !== 0 && code !== 1) return { ok: false, kind: 'crash', ids: [], why: `the suite exited ${code}, not a red (2 is a crash or a hold, 3 a second runner)` };
  if (typeof request.expectRed !== 'string' || !request.expectRed) return { ok: false, kind: 'crash', ids: [], why: 'the request carries a patch but no expectRed' };
  if (!Array.isArray(details)) return { ok: false, kind: 'crash', ids: [], why: 'the details file is missing or unreadable' };
  let re;
  try { re = new RegExp(request.expectRed); } catch (e) { return { ok: false, kind: 'crash', ids: [], why: `expectRed is not a regex: ${e.message}` }; }
  if (code === 0) return { ok: false, kind: 'missed', ids: [], why: `the suite exited 0, so nothing went red for /${request.expectRed}/` };

  const failing = new Set();
  for (const run of details) for (const r of run.results || []) if (r.pass === false) failing.add(r.id);
  const ids = [...failing].filter(id => re.test(id));
  if (!ids.length) {
    const seen = [...failing];
    return { ok: false, kind: 'missed', ids: [], why: `the suite went red but no failing check matches /${request.expectRed}/ (red: ${seen.length ? seen.join(', ') : 'none in the details'})` };
  }
  return { ok: true, kind: 'caught', ids, why: '' };
}

// The workflow's lines for one verdict.
export function breakLines(v, map, look) {
  if (v.kind === 'caught') return v.ids.map(id => `BREAK CAUGHT: ${map} ${look} ${id}`);
  return [`BREAK MISSED: ${map} ${look}: ${v.why}`];
}

const readJson = file => { try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch { return null; } };
const readText = file => { try { return fs.readFileSync(file, 'utf8'); } catch { return null; } };

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url))) {
  const a = {};
  const argv = process.argv.slice(2);
  for (let i = 0; i < argv.length; i += 2) a[argv[i].replace(/^--/, '')] = argv[i + 1];
  const request = readJson(a.request ?? '') ?? {};
  const v = judge({ request, exitText: readText(a.exit ?? ''), details: readJson(a.details ?? ''), map: a.map, look: a.look });
  const isBreak = Array.isArray(request.patches) && request.patches.length > 0;
  if (isBreak) for (const l of breakLines(v, a.map, a.look)) process.stdout.write(`${l}\n`);
  else process.stdout.write(`suite exit: ${v.why.replace(/^suite exit /, '')}\n`);
  process.exit(v.ok ? 0 : 1);
}
