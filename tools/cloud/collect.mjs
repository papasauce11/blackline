// BLACKLINE - tools/cloud/collect.mjs
//
// H178: bring a cloud test home and read it.
//
//   node tools/cloud/collect.mjs --name <label> --out <dir> [--keep] [--from <dir>]
//
// Finds the cloud-test.yml run on test/<name> (waiting up to 10 minutes for one
// to appear), waits for it to finish, downloads its artifacts into <dir>, merges
// each look's per-map details into <dir>/details-<look>.json (plant's runs, then
// yard's: the shape scripts/details.mjs writes and tools/parity.mjs reads) with a
// sidecar naming the TEST commit, and prints one report:
//
//   RUN: <url> <conclusion>
//   <map> <look>: EXIT <n> | suite: OK|FAIL ... | run N (...) ...
//   RED: <map> <look> <id> :: <detail, verbatim>      (or RED: none)
//   FLAKY: <map> <look> <id> :: <detail of the failing run> (red in N of M runs)
//                                                      (or FLAKY: none)
//   BENCHED: <map> <look> <id> :: <detail>             (only when one fails; not red)
//   CONSOLE: <console-errors block, or none>
//   FILES: <dir>/details-classic.json ...
//
// Exit 0 all green, 1 any red or flaky, 2 a job crashed or an artifact is missing.
// A run that carries a break (request.json has patches, so no flag to remember)
// is read the other way round (H179, D153), by judge.mjs as the workflow does:
// each job prints `CAUGHT: <map> <look> <id>` or `MISSED: <map> <look> <why>`
// beside the RED lines, and the exit is 0 when every job caught its break, 1
// when any missed, 2 on a crash or a missing artifact.
// After a download that was not a crash it deletes test/<name> from origin,
// unless --keep. `--from <dir>` skips gh and reads a folder already downloaded,
// for a second reading and for testing this without a cloud.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { judge } from './judge.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const die = (msg, code = 2) => { process.stderr.write(`collect: ${msg}\n`); process.exit(code); };

const opts = {};
const argv = process.argv.slice(2);
for (let i = 0; i < argv.length; i++) {
  const a = argv[i];
  if (a === '--keep') { opts.keep = true; continue; }
  const key = ['name', 'out', 'from'].find(k => a === `--${k}`);
  if (!key) die(`unknown argument ${a}`);
  if (argv[i + 1] === undefined) die(`${a} needs a value`);
  if (opts[key] !== undefined) die(`${a} given twice`);
  opts[key] = argv[++i];
}
if (!opts.name || !opts.out) die('usage: node tools/cloud/collect.mjs --name <label> --out <dir> [--keep] [--from <dir>]');
const BRANCH = `test/${opts.name}`;
const DIR = path.resolve(opts.from ?? opts.out);
const sleep = ms => new Promise(r => setTimeout(r, ms));
const say = line => process.stdout.write(`${line}\n`);

function run(cmd, args) {
  const r = spawnSync(cmd, args, { cwd: ROOT, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  if (r.error) die(`could not run ${cmd}: ${r.error.message}`);
  return r;
}
const gh = (...args) => {
  const r = run('gh', args);
  if (r.status !== 0) die(`gh ${args.join(' ')} failed: ${(r.stderr || r.stdout).trim()}`);
  return r.stdout;
};

let runInfo = null;
if (!opts.from) {
  // The run appears a few seconds after the push, not with it.
  const deadline = Date.now() + 10 * 60 * 1000;
  while (!runInfo) {
    const list = JSON.parse(gh('run', 'list', '--branch', BRANCH, '--workflow', 'cloud-test.yml', '--json', 'databaseId,status,conclusion,url', '--limit', '1') || '[]');
    if (list.length) runInfo = list[0];
    else if (Date.now() > deadline) die(`no cloud-test run appeared on ${BRANCH} in 10 minutes (was it pushed? does the workflow file reach origin?)`);
    else await sleep(15000);
  }
  let last = '';
  for (;;) {
    const v = JSON.parse(gh('run', 'view', String(runInfo.databaseId), '--json', 'status,conclusion'));
    const now = `${v.status}${v.conclusion ? ` ${v.conclusion}` : ''}`;
    if (now !== last) { say(`collect: run ${runInfo.databaseId} ${now}`); last = now; }
    if (v.status === 'completed') { runInfo.conclusion = v.conclusion; break; }
    await sleep(30000);
  }
  fs.mkdirSync(DIR, { recursive: true });
  // A run whose jobs all failed before uploading has no artifact: gh says so
  // and the missing files are counted below, so the download is not fatal.
  const dl = run('gh', ['run', 'download', String(runInfo.databaseId), '-D', DIR]);
  if (dl.status !== 0) process.stderr.write(`collect: gh run download: ${(dl.stderr || dl.stdout).trim()}\n`);
  fs.writeFileSync(path.join(DIR, 'run.json'), JSON.stringify(runInfo, null, 2) + '\n');
} else {
  if (!fs.existsSync(DIR)) die(`--from ${opts.from}: no such folder`);
  runInfo = readJson(path.join(DIR, 'run.json')) ?? { url: '(from a folder; no run.json)', conclusion: 'unknown' };
}

function readJson(file) {
  try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch { return null; }
}
// gh puts each artifact in a folder of its own; --from may be flat. Either way
// a file is found by name, wherever under <dir> it sits (the merged outputs sit
// at the root and are skipped on the way, so a second reading starts clean).
function walk(dir, depth = 0) {
  const found = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) { if (depth < 4) found.push(...walk(p, depth + 1)); } else found.push({ name: e.name, path: p, depth });
  }
  return found;
}
const files = walk(DIR).filter(f => !(f.depth === 0 && /^details-(classic|real)\.json(\.meta\.json)?$/.test(f.name)));
const byName = new Map(files.map(f => [f.name, f.path]));
let request = readJson(byName.get('request.json') ?? '') ?? null;
// A run with no artifact at all still says what it carried, in the test commit.
if (!request && !opts.from) {
  const f = run('git', ['fetch', '--quiet', 'origin', BRANCH]);
  if (f.status === 0) request = (() => { try { return JSON.parse(run('git', ['show', 'FETCH_HEAD:tools/cloud/request.json']).stdout); } catch { return null; } })();
}
const isBreak = Array.isArray(request?.patches) && request.patches.length > 0;

// The cells: every (map, look) the request asked for, so a job that left
// nothing behind is counted rather than unseen; else what the folder holds.
const cells = [];
const seen = new Set();
const addCell = (map, look) => { const k = `${map} ${look}`; if (!seen.has(k)) { seen.add(k); cells.push({ map, look }); } };
if (request) for (const map of request.maps) for (const look of request.looks) addCell(map, look);
const MAP_ORDER = ['plant', 'yard'];
const found = files.map(f => /^(?:details|report|log|exit)-(.+)-(classic|real)\.(?:json|txt)$/.exec(f.name)).filter(Boolean);
found.sort((a, b) => (MAP_ORDER.indexOf(a[1]) + 1 || 99) - (MAP_ORDER.indexOf(b[1]) + 1 || 99) || a[1].localeCompare(b[1]));
for (const m of found) addCell(m[1], m[2]);
if (!cells.length) die(`nothing to read under ${DIR}: no details, report, log or exit files`);
const looks = [...new Set(cells.map(c => c.look))];

let crashed = false, red = false, missed = false;
const redLines = [], breakLines = [], flakyLines = [], benchedLines = [], consoleLines = [], cellLines = [];
const detailsByLook = new Map(looks.map(l => [l, []]));
const metaByLook = new Map(looks.map(l => [l, []]));

for (const { map, look } of cells) {
  const tag = `${map}-${look}`;
  const exitText = byName.has(`exit-${tag}.txt`) ? fs.readFileSync(byName.get(`exit-${tag}.txt`), 'utf8').trim() : null;
  const log = byName.has(`log-${tag}.txt`) ? fs.readFileSync(byName.get(`log-${tag}.txt`), 'utf8').split(/\r?\n/) : null;
  const details = readJson(byName.get(`details-${tag}.json`) ?? '');
  const report = readJson(byName.get(`report-${tag}.json`) ?? '');
  const meta = readJson(byName.get(`details-${tag}.json.meta.json`) ?? '');
  const code = exitText === null ? null : Number(exitText);
  if (code === null || !Number.isInteger(code) || code >= 2 || !Array.isArray(details)) crashed = true;
  if (code === 1) red = true;
  if (isBreak) {
    const v = judge({ request, exitText, details, map, look });
    if (v.kind === 'caught') breakLines.push(...v.ids.map(id => `CAUGHT: ${map} ${look} ${id}`));
    else if (v.kind === 'missed') { missed = true; breakLines.push(`MISSED: ${map} ${look} ${v.why}`); }
    else crashed = true;
  }

  const parts = [`EXIT ${exitText ?? 'missing'}`];
  const summaryLine = log && log.find(l => /^suite: (OK|FAIL)/.test(l));
  parts.push(summaryLine ?? (log ? 'suite: no summary line (the run crashed before one)' : 'no log'));
  if (log) parts.push(...log.filter(l => /^\s+run \d+ \(/.test(l)).map(l => l.trim()));
  if (!Array.isArray(details)) parts.push('details file missing');
  cellLines.push(`${map} ${look}: ${parts.join(' | ')}`);

  // The suite's own judgement (report.red: unexpected reds, per map), else the
  // raw verdicts in the details when the report is unreadable.
  const reds = Array.isArray(report?.red) ? report.red.map(r => ({ id: r.id, detail: r.detail }))
    : Array.isArray(details) ? details.flatMap(run => (run.results || []).filter(r => r.pass === false).map(r => ({ id: r.id, detail: r.detail }))) : [];
  const dedup = new Map(reds.map(r => [r.id, r]));
  for (const r of dedup.values()) { red = true; redLines.push(`RED: ${map} ${look} ${r.id} :: ${r.detail}`); }

  // A check red in some runs and not all is the suite's `flaky` (a disagreement
  // between runs), which is not `red`: the job still exits 1, so it is read from
  // the details too, where a run's verdict is a plain pass:false. The benched
  // list (report.benched: checks the headless gate cannot ask) and the expected
  // reds are never red or flaky here; a benched check that fails shows as BENCHED.
  const idsOf = list => new Set((Array.isArray(list) ? list : []).map(x => (typeof x === 'string' ? x : x?.id)));
  const benched = idsOf(report?.benched), expected = idsOf(report?.expectedRed);
  const failing = new Map(); // id -> { runs: failing run count, detail: the first failing run's }
  const runCount = Array.isArray(details) ? details.length : 0;
  if (Array.isArray(details)) for (const run of details) for (const r of run.results || []) {
    if (r.pass !== false) continue;
    const f = failing.get(r.id) ?? { runs: 0, detail: r.detail };
    f.runs++;
    failing.set(r.id, f);
  }
  for (const [id, f] of failing) {
    if (benched.has(id)) benchedLines.push(`BENCHED: ${map} ${look} ${id} :: ${f.detail} (failed in ${f.runs} of ${runCount} runs)`);
    else if (!expected.has(id) && !dedup.has(id) && f.runs < runCount) { red = true; flakyLines.push(`FLAKY: ${map} ${look} ${id} :: ${f.detail} (red in ${f.runs} of ${runCount} runs)`); }
  }
  // The report's own flaky list, for what the details do not show (no details).
  if (Array.isArray(report?.flaky)) for (const f of report.flaky) {
    if (failing.has(f.id) || benched.has(f.id) || dedup.has(f.id)) continue;
    const o = Array.isArray(f.outcomes) ? f.outcomes : [];
    red = true;
    flakyLines.push(`FLAKY: ${map} ${look} ${f.id} :: ${f.detail} (red in ${o.filter(x => x === false).length} of ${o.length} runs)`);
  }

  if (log) {
    const at = log.findIndex(l => /^\s+console errors: \d+/.test(l));
    if (at >= 0) {
      let end = at + 1;
      while (end < log.length && /^ {4}\S/.test(log[end])) end++;
      consoleLines.push(`  ${map} ${look}:`, ...log.slice(at, end));
    }
  }
  if (Array.isArray(details)) detailsByLook.get(look).push(...details);
  if (meta) metaByLook.get(look).push(meta);
}

const outFiles = [];
for (const look of looks) {
  const file = path.join(DIR, `details-${look}.json`);
  fs.writeFileSync(file, JSON.stringify(detailsByLook.get(look), null, 2) + '\n');
  const metas = metaByLook.get(look);
  const shas = [...new Set(metas.map(m => m.sha))];
  if (shas.length > 1) { process.stderr.write(`collect: ${look}: the per-map sidecars name ${shas.length} commits (${shas.join(', ')})\n`); crashed = true; }
  const first = metas[0] ?? {};
  fs.writeFileSync(`${file}.meta.json`, JSON.stringify({
    sha: first.sha ?? null,
    ref: request?.ref ?? null,
    subset: first.subset ?? request?.subset ?? null,
    look,
    maps: cells.filter(c => c.look === look).map(c => c.map),
    platform: first.platform ?? null,
    cpus: first.cpus ?? null,
    node: first.node ?? null,
    chrome: first.chrome ?? null,
    note: `merged by tools/cloud/collect.mjs from ${metas.length} per-map file(s)`,
    at: new Date().toISOString(),
  }, null, 2) + '\n');
  outFiles.push(file);
}

say(`RUN: ${runInfo.url} ${runInfo.conclusion ?? ''}`.trimEnd());
for (const l of cellLines) say(l);
for (const l of redLines.length ? redLines : ['RED: none']) say(l);
for (const l of breakLines) say(l);
for (const l of flakyLines.length ? flakyLines : ['FLAKY: none']) say(l);
for (const l of benchedLines) say(l);
if (consoleLines.length) { say('CONSOLE:'); for (const l of consoleLines) say(l); } else say('CONSOLE: none');
say(`FILES: ${outFiles.join(' ')}`);

// A break is judged by the verdicts above, not by whether anything went red.
const code = crashed ? 2 : isBreak ? (missed ? 1 : 0) : red ? 1 : 0;
if (!opts.from && !opts.keep && code !== 2) {
  const del = run('git', ['push', 'origin', '--delete', BRANCH]);
  say(del.status === 0 ? `collect: deleted ${BRANCH} from origin` : `collect: could not delete ${BRANCH}: ${(del.stderr || '').trim()}`);
}
process.exit(code);
