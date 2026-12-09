// BLACKLINE - tools/cloud/send.mjs
//
// H178: send a commit to the cloud tester without touching the PC's tree.
//
//   node tools/cloud/send.mjs --ref <commit-ish> --name <label> --subset "<regex|all>"
//        [--maps plant,yard] [--looks classic,real] [--runs 1]
//        [--patch <file.patch> --expect-red "<regex over check ids>"]... [--probe <map>:<look>:<file>]...
//        [--tooling <commit-ish>] [--dry-run]
//
// It builds ONE commit - the ref's tree, the cloud tooling laid over it, each
// --patch applied on top, and tools/cloud/request.json saying what to run - and
// pushes it to origin as test/<name>, which .github/workflows/cloud-test.yml
// answers. Every step goes through a temporary index (GIT_INDEX_FILE in the OS
// temp dir) and plumbing (read-tree, apply --cached, hash-object, write-tree,
// commit-tree), so the checkout this is run from keeps its branch, its index and
// every file in it: a scheduled routine shares that checkout and must not be
// able to tell this ran. The tooling comes from --tooling (default this
// checkout's HEAD), so a job branch cut before H178 still carries the workflow.
//
// A --patch is a deliberate break (the thing a check must turn red for); one
// that does not apply is refused, exit 2, and nothing is pushed. A break says
// what it must red (D153): --expect-red is a regex over check ids, written into
// request.json as expectRed, and the cloud judges the run green only when the
// suite reds a check it matches (tools/cloud/judge.mjs). --patch without it, or
// it without a --patch, is refused: a plain run carrying known reds is not a break. A test/<name>
// that already exists on origin is refused too, and nothing is ever forced.
// --dry-run builds the commit and prints it and its diff, and pushes nothing.

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const REPO_URL = 'https://github.com/papasauce11/blackline';
// What the tester needs that a job branch older than H178 lacks, laid over the ref.
const TOOLING = ['.github/workflows/cloud-test.yml', 'tools/cloud', 'tools/parity.mjs', 'tools/meta.mjs'];
const REQUEST = 'tools/cloud/request.json';

// process.exit skips `finally`, so a refusal clears the temp index itself (the
// catch is for a refusal before TMP_INDEX exists).
const die = (msg, code = 2) => {
  process.stderr.write(`send: ${msg}\n`);
  try { fs.rmSync(TMP_INDEX, { force: true }); } catch { /* nothing made yet */ }
  process.exit(code);
};

const REPEAT = new Set(['patch', 'probe']);
const SCALAR = new Set(['ref', 'name', 'subset', 'maps', 'looks', 'runs', 'tooling', 'expect-red']);
const opts = { patch: [], probe: [] };
const argv = process.argv.slice(2);
for (let i = 0; i < argv.length; i++) {
  const a = argv[i];
  if (a === '--dry-run') { opts.dryRun = true; continue; }
  const key = a.startsWith('--') ? a.slice(2) : null;
  if (!key || !(REPEAT.has(key) || SCALAR.has(key))) die(`unknown argument ${a}`);
  const value = argv[++i];
  if (value === undefined) die(`--${key} needs a value`);
  if (REPEAT.has(key)) opts[key].push(value);
  else if (opts[key] !== undefined) die(`--${key} given twice`);
  else opts[key] = value;
}
if (!opts.ref || !opts.name || opts.subset === undefined) {
  die('usage: node tools/cloud/send.mjs --ref <commit-ish> --name <label> --subset "<regex|all>" [--maps plant,yard] [--looks classic,real] [--runs 1] [--patch <file> --expect-red "<regex>"]... [--probe <map>:<look>:<file>]... [--tooling <commit-ish>] [--dry-run]');
}
if (opts.patch.length && !opts['expect-red']) die('--patch needs --expect-red "<regex over check ids>": every break says which check it must red');
if (opts['expect-red'] && !opts.patch.length) die('--expect-red needs a --patch: it judges a deliberate break, and a plain run is judged as before');
if (opts['expect-red']) { try { new RegExp(opts['expect-red']); } catch (e) { die(`--expect-red is not a regex: ${e.message}`); } }
if (!/^[A-Za-z0-9._-]+$/.test(opts.name)) die(`--name ${opts.name}: letters, digits, . _ - only (it becomes the branch test/<name>)`);
const list = (s, fallback) => (s ?? fallback).split(',').map(x => x.trim()).filter(Boolean);
const maps = list(opts.maps, 'plant,yard');
const looks = list(opts.looks, 'classic,real');
for (const look of looks) if (!['classic', 'real'].includes(look)) die(`--looks: ${look} is classic or real`);
const runs = Number(opts.runs ?? 1);
if (!Number.isInteger(runs) || runs < 1) die(`--runs ${opts.runs}: a whole number of 1 or more`);

const TMP_INDEX = path.join(os.tmpdir(), `blackline-send-${process.pid}-${opts.name}.index`);
function git(args, { index = false, input, allowFail = false } = {}) {
  const env = index ? { ...process.env, GIT_INDEX_FILE: TMP_INDEX } : process.env;
  const r = spawnSync('git', args, { cwd: ROOT, env, input, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  if (r.error) die(`could not run git: ${r.error.message}`, 2);
  if (r.status !== 0 && !allowFail) die(`git ${args.join(' ')} failed (${r.status}): ${(r.stderr || '').trim()}`, 2);
  return r;
}
const out = (args, o) => git(args, o).stdout.trim();
const cleanup = () => { try { fs.rmSync(TMP_INDEX, { force: true }); } catch { /* temp file; the OS clears it */ } };

const refSha = out(['rev-parse', '--verify', `${opts.ref}^{commit}`]);
const toolingSha = out(['rev-parse', '--verify', `${opts.tooling ?? 'HEAD'}^{commit}`]);
const branch = `test/${opts.name}`;

if (!opts.dryRun) {
  const r = git(['ls-remote', '--exit-code', '--heads', 'origin', branch], { allowFail: true });
  if (r.status === 0) die(`${branch} already exists on origin; pick another --name, or collect it and let collect.mjs delete it`);
  // 2 is "no such ref" for --exit-code; anything else is a network or auth fault.
  if (r.status !== 2) die(`could not ask origin about ${branch}: ${(r.stderr || '').trim()}`);
}

cleanup();
try {
  git(['read-tree', refSha], { index: true });

  // The tooling, laid over the ref. request.json is never copied from a tooling
  // commit: it is this send's own, written below.
  const tree = out(['ls-tree', '-r', toolingSha, '--', ...TOOLING]);
  let overlaid = 0;
  for (const line of tree.split('\n').filter(Boolean)) {
    const m = /^(\d+) blob ([0-9a-f]+)\t(.+)$/.exec(line);
    if (!m || m[3] === REQUEST) continue;
    git(['update-index', '--add', '--cacheinfo', `${m[1]},${m[2]},${m[3]}`], { index: true });
    overlaid++;
  }
  if (!overlaid) die(`${opts.tooling ?? 'HEAD'} carries none of the cloud tooling (${TOOLING.join(', ')}); pass --tooling <a commit that does>`);

  const patchNames = [];
  for (const p of opts.patch) {
    const file = path.resolve(p);
    if (!fs.existsSync(file)) die(`--patch ${p}: no such file`);
    const r = git(['apply', '--cached', '--whitespace=nowarn', file], { index: true, allowFail: true });
    if (r.status !== 0) die(`--patch ${p} does not apply to ${refSha.slice(0, 7)}: ${(r.stderr || '').trim()}`);
    patchNames.push(path.basename(file));
  }

  const probes = [];
  for (const spec of opts.probe) {
    // First two colons only: the file may be `C:\...` on the PC.
    const a = spec.indexOf(':'), b = spec.indexOf(':', a + 1);
    if (a < 1 || b < 0) die(`--probe ${spec}: want <map>:<look>:<file>`);
    const map = spec.slice(0, a), look = spec.slice(a + 1, b), given = spec.slice(b + 1);
    if (!['classic', 'real'].includes(look)) die(`--probe ${spec}: look is classic or real`);
    const rel = given.replace(/\\/g, '/');
    const inTree = !path.isAbsolute(given) && git(['ls-files', '--', rel], { index: true }).stdout.trim() === rel;
    let file = rel;
    if (!inTree) {
      const local = path.resolve(given);
      if (!fs.existsSync(local)) die(`--probe ${spec}: ${given} is neither in ${refSha.slice(0, 7)} nor on disk`);
      file = `tools/cloud/probes/${path.basename(local)}`;
      const blob = out(['hash-object', '-w', local]);
      git(['update-index', '--add', '--cacheinfo', `100644,${blob},${file}`], { index: true });
    }
    probes.push({ map, look, file });
  }

  const request = { name: opts.name, ref: refSha, subset: opts.subset, maps, looks, runs, patches: patchNames, ...(patchNames.length ? { expectRed: opts['expect-red'] } : {}), probes };
  const blob = out(['hash-object', '-w', '--stdin'], { input: JSON.stringify(request, null, 2) + '\n' });
  git(['update-index', '--add', '--cacheinfo', `100644,${blob},${REQUEST}`], { index: true });

  const newTree = out(['write-tree'], { index: true });
  const message = `cloud test ${opts.name}: ${refSha.slice(0, 7)} + tooling${patchNames.length ? ` + break ${patchNames.join(', ')}` : ''}`;
  const sha = out(['commit-tree', newTree, '-p', refSha, '-m', message]);

  if (opts.dryRun) {
    process.stdout.write(`send: DRY RUN, nothing pushed\nsha: ${sha}\nmessage: ${message}\n`);
    process.stdout.write(git(['diff', '--stat', refSha, sha]).stdout);
  } else {
    const push = git(['push', 'origin', `${sha}:refs/heads/${branch}`], { allowFail: true });
    if (push.status !== 0) die(`push failed: ${(push.stderr || '').trim()}`);
    process.stdout.write(`branch: ${branch}\nsha: ${sha}\n${REPO_URL}/actions?query=branch%3Atest%2F${encodeURIComponent(opts.name)}\n`);
  }
} finally {
  cleanup();
}
