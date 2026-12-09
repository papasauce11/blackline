// What a long run grew, read from a --details file (R10-hold).
//
//   node tools/resgrowth.mjs <details.json> [--map plant]
//
// Each result carries `res` (src/ui/resourcecount.js). Per map: the reading at
// the 1st, 50th, 150th, 250th and 290th check and at the last one settled,
// then, per numeric field, the growth first to last and the five checks that
// added the most over the check before them.
import { readFileSync } from 'node:fs';

const args = process.argv.slice(2);
const only = args.includes('--map') ? args[args.indexOf('--map') + 1] : null;
const file = args.find((a, i) => !a.startsWith('--') && args[i - 1] !== '--map');
if (!file) { console.error('usage: node tools/resgrowth.mjs <details.json> [--map plant]'); process.exit(2); }

const flat = (res) => {
  const out = {};
  for (const [k, v] of Object.entries(res || {})) {
    if (v && typeof v === 'object') for (const [k2, v2] of Object.entries(v)) { if (typeof v2 === 'number') out[`${k}.${k2}`] = v2; }
    else if (typeof v === 'number') out[k] = v;
  }
  return out;
};

const runs = JSON.parse(readFileSync(file, 'utf8'));
for (const run of runs) {
  if (only && run.map !== only) continue;
  const rows = run.results.map((r, i) => ({ i: i + 1, id: r.id, f: flat(r.res) })).filter(r => Object.keys(r.f).length);
  console.log(`== ${run.map}: ${run.results.length} checks settled, ${rows.length} with a reading`);
  if (!rows.length) continue;
  const names = [...new Set(rows.flatMap(r => Object.keys(r.f)))];
  const marks = [1, 50, 150, 250, 290].map(n => rows.find(r => r.i >= n)).filter(Boolean);
  marks.push(rows[rows.length - 1]);
  const shown = [...new Map(marks.map(m => [m.i, m])).values()];
  console.log(['field'.padEnd(14), ...shown.map(m => `#${m.i}`.padStart(9))].join(' '));
  for (const n of names) console.log([n.padEnd(14), ...shown.map(m => String(m.f[n] ?? '-').padStart(9))].join(' '));
  console.log(shown.map(m => `#${m.i} ${m.id}`).join('\n'));
  console.log('\ngrowth first to last, and the five checks that added most:');
  for (const n of names) {
    const have = rows.filter(r => typeof r.f[n] === 'number');
    if (have.length < 2) continue;
    const total = have[have.length - 1].f[n] - have[0].f[n];
    const gains = have.slice(1).map((r, k) => ({ r, d: r.f[n] - have[k].f[n] })).filter(g => g.d > 0).sort((a, b) => b.d - a.d).slice(0, 5);
    console.log(`  ${n.padEnd(14)} ${total >= 0 ? '+' : ''}${Math.round(total * 10) / 10}`
      + (gains.length ? `  <- ${gains.map(g => `+${Math.round(g.d * 10) / 10} #${g.r.i} ${g.r.id}`).join('; ')}` : ''));
  }
  // The state that is not a count: every change, in order, with the check that made it.
  console.log('\nstate changes (numbers under st.* and the text and flags):');
  const kept = (res) => {
    const out = {};
    for (const [k, v] of Object.entries((res && res.st) || {})) out[`st.${k}`] = v;
    return out;
  };
  const states = run.results.map((r, i) => ({ i: i + 1, id: r.id, s: kept(r.res) })).filter(r => Object.keys(r.s).length);
  let before = null;
  for (const r of states) {
    if (before) for (const [k, v] of Object.entries(r.s)) {
      if (before[k] !== v) console.log(`  ${k} changed at check #${r.i} (${r.id}): ${before[k]} -> ${v}`);
    }
    before = r.s;
  }
  console.log('');
}
