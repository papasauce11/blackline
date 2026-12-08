// BLACKLINE - tools/parity.mjs
//
// H178: are two machines' suites the same suite? Given two `--details` files
// taken at the same commit on the same subset (the PC's and the cloud's), list
//
//   - every check whose VERDICT differs (and every check one file has and the
//     other lacks), which is the only thing that exits non-zero;
//   - every pixel reading that differs beyond that check's own noise, which is
//     listed and never fails the run: a number is a finding, a verdict is a fault.
//
//   node tools/parity.mjs <pc-details.json> <cloud-details.json>
//        [--abs 0.5] [--rel 0.02] [--noise 2] [--force] [--quiet]
//
// Exit 0 verdicts equal, 1 a verdict (or a presence) differs, 2 the two files
// are not comparable (unreadable, or their sidecars say another commit or
// subset; `--force` compares them anyway and says so).
//
// A details file is `[{ map, results: [{ id, pass, detail, ms, ... }] }]`, one
// entry per map per run (scripts/details.mjs). It names no commit, so
// `tools/cloud/run.sh` writes `<file>.meta.json` beside it with the sha, the
// subset and the look; two sidecars that disagree on sha or subset are refused.
// The PC's file has no sidecar unless `tools/cloud/meta.sh` was run for it; a
// missing sidecar is a warning, not a refusal, and the lead's word that the
// two are one commit stands in.
//
// What a "reading" is. A check's detail line is its words and its numbers. The
// numbers are the readings; the words are the skeleton. Two lines with the
// same skeleton are compared number by number in order; a number followed by
// `ms` or `fps` is a timing and is not compared (a timing is a number about
// the machine, and the parity question is about the picture). Two lines with
// different skeletons are listed as "wording differs" with both, because a
// differing sentence is usually a differing branch of the check.
//
// "Beyond its own noise". A reading may differ by the larger of
//   - `--noise` (default 2) times its spread across the repeated runs inside
//     either file (`--runs 2` gives one spread a reading; one run gives none),
//   - `--abs` luma/units (default 0.5), and
//   - `--rel` of the larger value (default 2%), the floor for a reading no
//     file repeated.
// A check whose runs disagree with themselves inside one file is called out as
// unstable there: its verdict is then the AND of its runs, and a difference
// against it is read with that in mind.

import fs from 'node:fs';

const argv = process.argv.slice(2);
const flags = new Map();
const files = [];
for (let i = 0; i < argv.length; i++) {
  const a = argv[i];
  if (a === '--force' || a === '--quiet') flags.set(a.slice(2), true);
  else if (a.startsWith('--')) flags.set(a.slice(2), argv[++i]);
  else files.push(a);
}
if (files.length !== 2) {
  process.stderr.write('parity: usage: node tools/parity.mjs <pc-details.json> <cloud-details.json> [--abs N] [--rel N] [--noise N] [--force] [--quiet]\n');
  process.exit(2);
}
const ABS = Number(flags.get('abs') ?? 0.5);
const REL = Number(flags.get('rel') ?? 0.02);
const NOISE = Number(flags.get('noise') ?? 2);
const QUIET = !!flags.get('quiet');
for (const [name, value] of [['abs', ABS], ['rel', REL], ['noise', NOISE]]) {
  if (!Number.isFinite(value) || value < 0) {
    process.stderr.write(`parity: --${name} must be a number of 0 or more\n`);
    process.exit(2);
  }
}

function load(file) {
  try {
    const runs = JSON.parse(fs.readFileSync(file, 'utf8'));
    if (!Array.isArray(runs)) throw new Error('not an array of runs');
    return runs;
  } catch (err) {
    process.stderr.write(`parity: cannot read ${file}: ${err.message}\n`);
    process.exit(2);
  }
}
function meta(file) {
  try {
    return JSON.parse(fs.readFileSync(`${file}.meta.json`, 'utf8'));
  } catch {
    return null;
  }
}

const [fileA, fileB] = files;
const metaA = meta(fileA);
const metaB = meta(fileB);
if (!metaA || !metaB) {
  process.stderr.write(`parity: warning: no sidecar for ${!metaA ? fileA : ''}${!metaA && !metaB ? ' or ' : ''}${!metaB ? fileB : ''}; the commit and the subset are taken on trust\n`);
} else {
  const same = [];
  for (const key of ['sha', 'subset', 'look']) {
    if (metaA[key] !== undefined && metaB[key] !== undefined && metaA[key] !== metaB[key]) same.push(`${key}: ${metaA[key]} against ${metaB[key]}`);
  }
  if (same.length && !flags.get('force')) {
    process.stderr.write(`parity: REFUSED: the two files are not the same run (${same.join('; ')}); --force compares them anyway\n`);
    process.exit(2);
  }
  if (same.length) process.stderr.write(`parity: warning: comparing unlike runs under --force (${same.join('; ')})\n`);
}

/** `Map<"map|id", [result per run]>`, in file order. */
function byCheck(runs) {
  const out = new Map();
  for (const run of runs) {
    for (const r of run.results || []) {
      const key = `${run.map}|${r.id}`;
      if (!out.has(key)) out.set(key, []);
      out.get(key).push(r);
    }
  }
  return out;
}

/** The detail with its numbers read out: `{ skeleton, numbers: [{ value, timing }] }`. */
function readings(detail) {
  const text = String(detail ?? '').replace(/\.\.\. \[cut, \d+ of \d+\]$/, '');
  const numbers = [];
  const skeleton = text.replace(/-?\d+(?:\.\d+)?(\s?(?:ms|fps)\b)?/g, (all, unit) => {
    numbers.push({ value: Number(unit ? all.slice(0, all.length - unit.length) : all), timing: !!unit });
    return '#';
  });
  return { skeleton, numbers, cut: text.length !== String(detail ?? '').length };
}

const verdict = (results) => results.every((r) => r.pass);

const A = byCheck(load(fileA));
const B = byCheck(load(fileB));
const verdicts = [];
const absent = [];
const unstable = [];
const wording = [];
const moved = [];
let compared = 0;
let numbersCompared = 0;

for (const key of new Set([...A.keys(), ...B.keys()])) {
  const [map, id] = key.split('|');
  const a = A.get(key);
  const b = B.get(key);
  if (!a || !b) {
    absent.push(`${map} ${id}: only in ${a ? fileA : fileB}`);
    continue;
  }
  compared++;
  for (const [name, runs] of [[fileA, a], [fileB, b]]) {
    if (new Set(runs.map((r) => !!r.pass)).size > 1) unstable.push(`${map} ${id}: its own runs disagree in ${name}`);
  }
  if (verdict(a) !== verdict(b)) {
    verdicts.push(`${map} ${id}: ${verdict(a) ? 'pass' : 'FAIL'} in ${fileA}, ${verdict(b) ? 'pass' : 'FAIL'} in ${fileB}\n`
      + `    ${fileA}: ${a[a.length - 1].detail}\n    ${fileB}: ${b[b.length - 1].detail}`);
  }

  const first = readings(a[0].detail);
  const other = readings(b[0].detail);
  // Only the runs worded like the first are read number by number.
  const ra = a.map((r) => readings(r.detail)).filter((r) => r.skeleton === first.skeleton);
  const rb = b.map((r) => readings(r.detail)).filter((r) => r.skeleton === other.skeleton);
  if (first.skeleton !== other.skeleton) {
    // A check that failed in one place and not the other words itself
    // differently by design: that is the verdict line's business already.
    if (verdict(a) === verdict(b)) wording.push(`${map} ${id}:\n    ${fileA}: ${a[0].detail}\n    ${fileB}: ${b[0].detail}`);
    continue;
  }
  // Spread of each reading across a file's own runs of the same skeleton.
  const spread = (set, index) => {
    const values = set.map((r) => r.numbers[index].value);
    return values.length > 1 ? Math.max(...values) - Math.min(...values) : 0;
  };
  first.numbers.forEach((n, index) => {
    if (n.timing) return;
    const x = ra.reduce((s, r) => s + r.numbers[index].value, 0) / ra.length;
    const y = rb.reduce((s, r) => s + r.numbers[index].value, 0) / rb.length;
    numbersCompared++;
    const noise = Math.max(spread(ra, index), spread(rb, index));
    const allowed = Math.max(NOISE * noise, ABS, REL * Math.max(Math.abs(x), Math.abs(y)));
    if (Math.abs(x - y) > allowed) {
      moved.push(`${map} ${id}: reading ${index + 1} is ${x.toFixed(2)} in ${fileA} and ${y.toFixed(2)} in ${fileB} `
        + `(off by ${Math.abs(x - y).toFixed(2)}, allowed ${allowed.toFixed(2)}; noise ${noise ? noise.toFixed(2) : 'not measured: one run a file'})`);
    }
  });
}

const section = (title, lines) => {
  if (QUIET && !lines.length) return;
  process.stdout.write(`\n${title}: ${lines.length}\n`);
  for (const line of lines) process.stdout.write(`  ${line}\n`);
};
process.stdout.write(`parity: ${compared} checks in both files, ${numbersCompared} readings compared (${fileA} against ${fileB})\n`);
section('VERDICTS THAT DIFFER', verdicts);
section('CHECKS IN ONE FILE ONLY', absent);
section('READINGS BEYOND THEIR NOISE', moved);
section('WORDING THAT DIFFERS ON THE SAME VERDICT', wording);
section('CHECKS UNSTABLE WITHIN A FILE', unstable);

const bad = verdicts.length + absent.length;
process.stdout.write(`\nparity: ${bad ? `NOT EQUAL (${verdicts.length} verdicts, ${absent.length} absent)` : 'verdicts equal'}\n`);
process.exit(bad ? 1 : 0);
