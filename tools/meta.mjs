// BLACKLINE - tools/meta.mjs
//
// H178: the sidecar a details file lacks. `--details` records checks and no
// commit, so `tools/parity.mjs` cannot know two files are one commit. This
// writes `<details>.meta.json` beside one, from the checkout it is run in:
//
//   node tools/meta.mjs <details.json> --subset "<regex>" --look classic|real [--note "..."] [--sha <commit>]
//
// `--sha` names the commit when HEAD is not the one the numbers belong to: the
// cloud runs a test commit (tools/cloud/send.mjs) and the PC's file for the
// parity run is stamped with that same sha, since parity.mjs refuses two.
//
// Run it on the PC straight after the suite (same checkout, same commit), and
// `tools/cloud/run.sh` runs it for the cloud. Nothing here touches the suite.

import fs from 'node:fs';
import os from 'node:os';
import { execFileSync } from 'node:child_process';

const argv = process.argv.slice(2);
const file = argv.find((a, i) => !a.startsWith('--') && !(i > 0 && argv[i - 1].startsWith('--')));
const flag = (name) => { const i = argv.indexOf(`--${name}`); return i >= 0 ? argv[i + 1] : undefined; };
if (!file || flag('subset') === undefined || !['classic', 'real'].includes(flag('look'))) {
  process.stderr.write('meta: usage: node tools/meta.mjs <details.json> --subset "<regex or all>" --look classic|real [--note "..."] [--sha <commit>]\n');
  process.exit(2);
}
const git = (...args) => {
  try { return execFileSync('git', args, { encoding: 'utf8' }).trim(); } catch { return null; }
};
const dirty = git('status', '--porcelain', '--untracked-files=no');
const sidecar = {
  sha: flag('sha') ?? git('rev-parse', 'HEAD'),
  branch: git('rev-parse', '--abbrev-ref', 'HEAD'),
  // A dirty tree is not the commit it says: parity refuses nothing for it, but
  // the lead reads it.
  dirty: dirty === null ? null : dirty.length > 0,
  subset: flag('subset'),
  look: flag('look'),
  platform: `${process.platform} ${os.release()}`,
  cpus: os.cpus().length,
  node: process.version,
  chrome: flag('chrome') ?? null,
  note: flag('note') ?? null,
  at: new Date().toISOString(),
};
fs.writeFileSync(`${file}.meta.json`, JSON.stringify(sidecar, null, 2) + '\n');
process.stdout.write(`meta: wrote ${file}.meta.json (${sidecar.sha ? sidecar.sha.slice(0, 7) : 'no git'}, ${sidecar.look}, subset ${sidecar.subset})\n`);
