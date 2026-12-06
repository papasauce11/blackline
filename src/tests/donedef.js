/**
 * BLACKLINE - tests/donedef.js
 *
 * AUTO suite: the Section 18 definition of done, for the lines a machine can
 * actually settle.
 *
 * Section 18 is a checklist and most of it has been asserted elsewhere — one
 * shadow-casting light in tests/map.js, the scoreboard in tests/objective.js,
 * the frame budget in tests/performance.js. Two items had nothing watching
 * them, and both are the kind that rot quietly:
 *
 *   - "No external asset requests in the network tab beyond the Three.js CDN"
 *   - "Zero console errors and zero warnings during a full match"
 *
 * and, since F3, Section 3.1's line guidance: a module that has grown past
 * ~600 lines is the kind of drift a weekly audit notices and a nightly build
 * does not. Since F13 two more of the same kind, and these are Section 18's
 * own words: "`Math.random()` appears nowhere in `src/`", and Section 9 and
 * 15's ban on `setTimeout` for anything that ticks.
 *
 * A stray font, a favicon, an analytics beacon or a deprecation warning added
 * three phases from now would not fail any other check in the suite.
 *
 * Registered from tests/index.js. Nothing here imports main.js (Section 3.1).
 */

import { CONFIG } from '../config.js';
import { moduleTexts, ranModules } from './moduletexts.js';

/** The one host Section 2 allows: the pinned Three.js CDN. */
const ALLOWED_HOST = 'cdn.jsdelivr.net';

/**
 * Section 3.1: "anything past ~600 lines gets split". F3 brought every module
 * under it and this is what keeps them there. The one exemption is written
 * down in PLAN.md: config.js is a table, and a table is read by key, not by
 * scrolling.
 */
const SOURCE_LINE_GUIDANCE = 600;
const EXEMPT_TABLE = 'src/config.js';

/**
 * How near the guidance a module has to be to get named, and how many get
 * named (H55). The check used to print *"the largest outside src/config.js is
 * src/physics.js at 600 lines (guidance 600)"* and had printed exactly that
 * for however long physics.js has been at 600 - zero headroom, one line from
 * a red gate, in a detail line every run writes down. **Nobody read it**,
 * because a number beside an identical number does not look like a warning,
 * and the line named one file where four were inside fifty of the ceiling.
 *
 * So the report is the **headroom** as its own number and the nearest few
 * rather than the leader. The guidance stays 600 and the verdict stays "over
 * 600 is red": this is a report and not a threshold (D71's line), and what
 * makes it worth its own job is that it is what makes the next H56 visible
 * before a verify finds it. H53 is the worked example of what it costs
 * otherwise - it wrote `tests/breathcensus.js` up to exactly 600 and found out
 * from `wc -l`, because the gate's own line was naming physics.js.
 *
 * Fifty, because that is roughly one paragraph of this project's prose plus
 * the clause it documents: near enough that the next job touching the file
 * would want to know, far enough that it is not a list of everything.
 */
const CROWDED_WITHIN = 50;
const CROWDED_NAMED = 3;

/**
 * G1 asked for `HANDOFF.md` under 400 lines and reached 533; the arithmetic
 * said the gap was the Environment traps and nothing else, so D47 moved them
 * to `TRAPS.md` and G2 carried it out. 390 lines the day it landed. Held here
 * because the file has drifted before and because pasting the traps back is
 * the one way to undo the move: a run pays for every line of this page.
 */
const HANDOFF_LINE_LIMIT = 400;
/**
 * A floor on the traps, 36 the day they moved. A hazard that has become
 * history is retired by name in a `PROGRESS.md` entry, never by deletion, so
 * the count does not fall on its own - and a `TRAPS.md` down to a handful of
 * titles is the shape D47 rejected when it turned option 3 down.
 */
const TRAPS_FLOOR = 25;
const DEATHS_FLOOR = 20;

/**
 * Section 18's checklist carries "`Math.random()` appears nowhere in `src/`";
 * Section 9 and the Section 15 risk register carry "no `setTimeout` for any
 * gameplay-affecting timer". Both are the reason the seeded rng in config.js
 * and the effect registry in gadgets.js exist, and until F13 both were counted
 * once a week by the audit's drift grep and gated by nothing. `setInterval` is
 * on the list because it is the same call with a repeat, and there has never
 * been one.
 *
 * Each ban carries the one file allowed to make the call, or null for none.
 * Those two are deliberate, touch no game state, and are argued in a comment
 * at their own line — which is asserted, because an exemption that lives only
 * in this table is one nobody reading the code can see.
 */
const BANNED = [
  { find: /Math\s*\.\s*random\s*\(/g, allowed: 'src/systems/audio.js', why: 'the one-second noise texture' },
  { find: /setTimeout\s*\(/g, allowed: 'src/tests/performance.js', why: 'a yield so a GPU fence can resolve' },
  { find: /setInterval\s*\(/g, allowed: null, why: '' },
];

/**
 * What a ban is called, read back off its own pattern rather than written
 * beside it — so this file never spells the call out and is scanned by the
 * check like every other. The same trick `checksCovered` plays with a spec
 * string: a second field is one more thing to forget.
 */
function callName(ban) {
  return ban.find.source.replace(/\\s\*/g, '').replace(/\\/g, '');
}

/** What an argument for a deliberate call reads like, and how far above it it may be written. */
const ARGUED = /deliberate/i;
const ARGUED_WITHIN = 8;

/**
 * 136 modules load today. The floor sits far above the line-count check's 40
 * so that an import graph collapsed to a handful reads as a failure rather
 * than as a clean sweep of nothing.
 */
const MIN_MODULES = 120;

export function register(debugTools) {
  debugTools.registerAutoTest({
    id: 'no-network-beyond-the-three-cdn',
    spec: 'Section 2 / Section 18',
    name: 'Every request is same-origin or the pinned Three.js CDN, and nothing else',
    run: () => {
      const problems = [];
      if (typeof performance === 'undefined' || !performance.getEntriesByType) {
        return { pass: false, detail: 'no Resource Timing API to inspect' };
      }

      const entries = performance.getEntriesByType('resource');
      const origin = location.origin;
      const external = [];
      const three = [];

      for (const entry of entries) {
        if (entry.name.startsWith(origin) || entry.name.startsWith('data:') || entry.name.startsWith('blob:')) continue;
        if (entry.name.indexOf(ALLOWED_HOST) !== -1) {
          three.push(entry.name);
          continue;
        }
        external.push(entry.name);
      }

      if (external.length) {
        problems.push(`external requests beyond the CDN: ${external.slice(0, 4).join(', ')}`);
      }
      // Section 2 says "pin ONE specific Three.js release", and D139 / spec
      // 20.37 admit our own CC0 files from our own origin (which is not the
      // CDN, so not counted here) and the release's glTF add-ons from the same
      // CDN path. So the CDN may serve exactly the module and the core it
      // re-exports, plus the three add-on files the asset pipeline and the
      // rigged figures need - the glTF loader and the two utils it and the
      // skeleton clones import - and nothing else. The version in the path
      // must be an explicit semver rather than a tag that could float
      // underneath us.
      const PINNED_BUILD = /\/three@\d+\.\d+\.\d+\/build\/three(\.module|\.core)\.js$/;
      const PINNED_ADDON = /\/three@\d+\.\d+\.\d+\/examples\/jsm\/(loaders\/GLTFLoader|utils\/BufferGeometryUtils|utils\/SkeletonUtils)\.js$/;
      let addons = 0;
      for (const url of three) {
        if (PINNED_ADDON.test(url)) { addons++; continue; }
        if (!PINNED_BUILD.test(url)) {
          problems.push(`the CDN served something other than a pinned Three build file or an allowed add-on: ${url}`);
        }
      }
      // And every one of them must be the SAME release.
      const versions = new Set(three.map((url) => (/three@(\d+\.\d+\.\d+)/.exec(url) || [])[1]));
      if (versions.size > 1) problems.push(`two Three versions loaded: ${[...versions].join(', ')}`);

      const local = entries.length - external.length - three.length;
      return {
        pass: problems.length === 0,
        detail: problems.length === 0
          ? `${entries.length} requests: ${local} same-origin, ${three.length} from ${ALLOWED_HOST} `
            + `(three@${[...versions][0]}: module and core${addons ? `, ${addons} allowed add-on${addons === 1 ? '' : 's'}` : ', no add-on'}; `
            + `the GLTFLoader, BufferGeometryUtils and SkeletonUtils paths are the only add-ons allowed, D139), 0 anything else`
          : problems.join('; '),
      };
    },
  });

  debugTools.registerAutoTest({
    id: 'no-source-file-outside-config-is-over-600-lines',
    spec: 'Section 3.1 (split past ~600 lines)',
    name: 'Every module the game loaded is under the split guidance, config.js excepted, and the detail line names how much headroom the nearest few have left',
    run: async () => {
      // The modules that actually ran, from the same Resource Timing list the
      // network check reads: nothing here guesses the import graph. H96 moved
      // both halves - the list and the text - into tests/moduletexts.js, which
      // does them once a page for the eight censuses that want them; before
      // that each of the seven fetched all 193 for itself.
      const origin = location.origin;
      const modules = ranModules(origin) || [];
      if (modules.length < 40) {
        return { pass: false, detail: `Resource Timing lists ${modules.length} modules under src/; expected the whole game` };
      }

      const sizes = [];
      for (const read of await moduleTexts(origin, modules)) {
        if (read.error) return { pass: false, detail: `${read.error}; the ceiling is a count of lines in every module that ran` };
        // A trailing newline is the end of the last line, not an extra one.
        sizes.push({ path: read.path, lines: read.body.replace(/\r?\n$/, '').split(/\r?\n/).length });
      }
      sizes.sort((a, b) => b.lines - a.lines);

      const over = sizes.filter((f) => f.lines > SOURCE_LINE_GUIDANCE && f.path !== EXEMPT_TABLE);
      const largest = sizes.find((f) => f.path !== EXEMPT_TABLE);
      const table = sizes.find((f) => f.path === EXEMPT_TABLE);

      // The cluster, nearest the guidance first, each carrying the one number
      // the old line never printed: how many lines it has left. `sizes` is
      // sorted longest-first, so this comes out nearest-first for free - and
      // the clause below holds that, because "nearest" is the whole claim.
      const crowded = sizes
        .filter((f) => f.path !== EXEMPT_TABLE && f.lines > SOURCE_LINE_GUIDANCE - CROWDED_WITHIN)
        .map((f) => ({ ...f, left: SOURCE_LINE_GUIDANCE - f.lines }));
      const named = crowded.slice(0, CROWDED_NAMED);

      // The report's own arithmetic, because a detail line nobody checks is a
      // detail line nobody reads - which is the whole of H55. Three things
      // have to agree: each module's headroom is the guidance minus its
      // measured length, the nearest is first, and a module **already over**
      // the guidance is inside the cluster rather than off the far side of
      // it, which is the mistake a band written as a distance invites and the
      // one that would hide the only files that matter.
      const problems = [];
      if (!table) problems.push(`${EXEMPT_TABLE} was not loaded, and it is the one module PLAN.md exempts`);
      for (const file of crowded) {
        if (file.left !== SOURCE_LINE_GUIDANCE - file.lines) {
          problems.push(`${file.path} is reported at ${file.lines} lines with ${file.left} left, and ${SOURCE_LINE_GUIDANCE} - ${file.lines} is ${SOURCE_LINE_GUIDANCE - file.lines}`);
        }
      }
      for (let i = 1; i < crowded.length; i++) {
        if (crowded[i].left < crowded[i - 1].left) {
          problems.push(`the cluster is reported nearest-first and ${crowded[i].path} (${crowded[i].left} left) is behind ${crowded[i - 1].path} (${crowded[i - 1].left} left)`);
        }
      }
      for (const file of over) {
        if (!crowded.some((f) => f.path === file.path)) {
          problems.push(`${file.path} is ${file.lines} lines and over the guidance, and the cluster the detail line names leaves it out`);
        }
      }

      const report = crowded.length
        ? `${sizes.length} modules loaded; ${crowded.length} within ${CROWDED_WITHIN} of the ${SOURCE_LINE_GUIDANCE} guidance`
          + `, nearest ${named.length}: ${named.map((f) => `${f.path} ${f.lines} (${f.left} left)`).join(', ')}`
        : `${sizes.length} modules loaded; none within ${CROWDED_WITHIN} of the ${SOURCE_LINE_GUIDANCE} guidance`
          + `, the largest outside ${EXEMPT_TABLE} being ${largest.path} at ${largest.lines}`;
      // The same numbers the line above is built from, carried as **data**
      // (H63). The runner's own summary prints the cluster from this, because
      // a passing check's detail reaches nobody without `--details` and every
      // run this month passing that flag is a habit rather than a guarantee -
      // the job that forgets it is exactly the job about to write a module up
      // to 600. The field and not a second count: two answers about a line
      // number is the defect this would otherwise introduce, and
      // `runnerceiling.js` holds this object against the prose above so the
      // two cannot drift.
      const ceiling = {
        modules: sizes.length,
        guidance: SOURCE_LINE_GUIDANCE,
        within: CROWDED_WITHIN,
        count: crowded.length,
        nearest: crowded.length
          ? { path: crowded[0].path, lines: crowded[0].lines, left: crowded[0].left }
          : null,
      };
      return {
        pass: over.length === 0 && problems.length === 0,
        ceiling,
        detail: [
          over.length ? `over ${SOURCE_LINE_GUIDANCE} lines: ${over.map((f) => `${f.path} (${f.lines})`).join(', ')}` : '',
          problems.join('; '),
          over.length || problems.length ? '' : `${report}; ${EXEMPT_TABLE} is ${table.lines} and is the table PLAN.md exempts`,
        ].filter(Boolean).join('; '),
      };
    },
  });

  debugTools.registerAutoTest({
    id: 'no-source-file-calls-math-random-or-sets-a-timer',
    spec: 'Section 18 (the seeded-rng line), Section 9 and Section 15 (no gameplay timer)',
    name: 'No module the game loaded draws from the unseeded rng or arms a timer but for the two the spec allows, and each of those is argued at its own line',
    run: async () => {
      // The same Resource Timing list the two checks above read: the modules
      // that actually ran, never a guess at the import graph. A file under
      // src/ that nothing imports never executes, so a draw or a timer hiding
      // in one cannot reach a match — the loaded set is the set the bans are
      // about, and today it is the whole tree anyway.
      const origin = location.origin;
      const modules = ranModules(origin) || [];
      if (modules.length < MIN_MODULES) {
        return { pass: false, detail: `Resource Timing lists ${modules.length} modules under src/; the whole game is ${MIN_MODULES}+` };
      }

      const problems = [];
      const calls = [];
      let prose = 0;
      for (const read of await moduleTexts(origin, modules)) {
        if (read.error) { problems.push(read.error); continue; }
        const path = read.path;
        const lines = read.body.split(/\r?\n/);
        for (let i = 0; i < lines.length; i++) {
          const line = lines[i];
          for (const ban of BANNED) {
            const hits = (line.match(ban.find) || []).length;
            if (!hits) continue;
            // Prose or code, decided line-locally and never by parsing. A call
            // cannot live on a line whose first character is a comment's, and
            // a scanner that told a string from a regex literal could desync —
            // on the code it then swallowed, this would read green.
            if (/^\s*(\/\/|\/\*|\*)/.test(line)) { prose += hits; continue; }
            const argued = ARGUED.test(lines.slice(Math.max(0, i - ARGUED_WITHIN), i).join('\n'));
            calls.push({ path, line: i + 1, ban, hits, argued });
          }
        }
      }

      // Every call that ran is the one the spec allows, argued where it is made.
      for (const call of calls) {
        const name = callName(call.ban);
        if (call.ban.allowed !== call.path) problems.push(`${call.path}:${call.line} calls ${name})`);
        else if (!call.argued) problems.push(`${call.path}:${call.line}: ${name}) is allowed, but no comment within ${ARGUED_WITHIN} lines above it argues for it`);
      }
      // And every allowance is still one call. An exemption for something that
      // has gone is an exemption the next call inherits without arguing.
      for (const ban of BANNED) {
        if (!ban.allowed) continue;
        const hits = calls.filter((call) => call.ban === ban && call.path === ban.allowed);
        const total = hits.reduce((sum, call) => sum + call.hits, 0);
        const name = callName(ban);
        if (total === 0) problems.push(`${ban.allowed} no longer calls ${name}) — ${ban.why}; drop it from the allowance`);
        else if (total > 1) problems.push(`${ban.allowed} calls ${name}) ${total} times; the allowance is one (line ${hits.map((call) => call.line).join(', ')})`);
      }

      const allowances = BANNED.filter((ban) => ban.allowed);
      return {
        pass: problems.length === 0,
        detail: problems.length === 0
          ? `${modules.length} modules read; ${calls.length} calls to ${BANNED.map((ban) => `${callName(ban)})`).join(' / ')}, each the one allowance and argued at the line `
            + `(${allowances.map((ban) => `${ban.allowed.slice(4)} ${ban.why}`).join('; ')}); ${prose} more named in prose`
          : problems.join('; '),
      };
    },
  });

  debugTools.registerAutoTest({
    id: 'the-regression-set-resolves-to-real-checks',
    spec: 'Section 16',
    name: 'Every check in the named regression set maps onto AUTO coverage',
    run: (h) => {
      const problems = [];
      const dt = h.debugTools;
      const wanted = CONFIG.debug.regressionSet;

      // Which Section 16 checks the suite claims, parsed from what each check
      // prints about itself — so the claim and the report cannot disagree.
      const coverage = new Map();
      for (const test of dt._autoTests) {
        for (const number of dt.checksCovered(test)) {
          if (!coverage.has(number)) coverage.set(number, []);
          coverage.get(number).push(test.id);
        }
      }

      const missing = wanted.filter((number) => !coverage.has(number));
      if (missing.length) {
        problems.push(`the regression set names check${missing.length > 1 ? 's' : ''} ${missing.join(', ')}, which nothing covers`);
      }

      // The subset must be a real, proper subset — not everything, and not
      // nothing. A "regression set" that runs the whole suite is not one.
      const subset = dt._autoTests.filter((test) =>
        dt.checksCovered(test).some((number) => wanted.indexOf(number) !== -1)
      );
      if (subset.length === 0) problems.push('the regression set resolved to no checks at all');
      if (subset.length >= dt._autoTests.length) problems.push('the regression set resolved to the entire suite');

      // Nothing may parse to a check number outside the spec's 29.
      const outOfRange = [...coverage.keys()].filter(
        (number) => number < 1 || number > CONFIG.debug.specCheckCount
      );
      if (outOfRange.length) {
        problems.push(`checks claim Section 16 number(s) ${outOfRange.join(', ')}, which do not exist`);
      }

      // And the redesign's contract, named by id (20.11): every id is a
      // registered check, so a renamed census cannot quietly leave the set.
      const ids = new Set(dt._autoTests.map((test) => test.id));
      const byId = CONFIG.debug.regressionChecks;
      const unknown = byId.filter((id) => !ids.has(id));
      if (unknown.length) problems.push(`the regression set names check id(s) that do not exist: ${unknown.join(', ')}`);
      const withIds = dt._autoTests.filter((test) =>
        byId.indexOf(test.id) !== -1 || dt.checksCovered(test).some((number) => wanted.indexOf(number) !== -1)
      );
      if (withIds.length >= dt._autoTests.length) problems.push('with the redesign checks the regression set is the entire suite');

      // And on THIS map (D6): what F4-then-U and `npm run suite --regression`
      // actually run here. The set the page resolves is the set above less
      // the checks registered for other maps; it must agree with this
      // check's own count, run more than nothing, and name every check it
      // leaves out - the map's regression run is only as honest as that
      // line. Since D7 the set is WHOLE on every map: a check in it that
      // is registered for another map, or a Section 16 number in it that
      // no check running here covers, is red - the clause belongs in
      // tests/anymap.js, searching the map it is on, not behind a tag.
      const here = dt.suite.regressionSet();
      const applicable = withIds.filter((test) => !test.maps || test.maps.indexOf(h.map.id) !== -1);
      if (here.subset.length !== applicable.length) {
        problems.push(`on ${h.map.id} the page resolves the set to ${here.subset.length} checks, this check counts ${applicable.length}`);
      }
      if (here.subset.length === 0) problems.push(`on ${h.map.id} the regression set runs nothing`);
      if (here.subset.length + here.notForMap.length !== withIds.length) {
        problems.push(`on ${h.map.id} ${here.subset.length} run and ${here.notForMap.length} are not for the map, but the set is ${withIds.length}`);
      }
      const elsewhere = here.notForMap.map((test) => test.id);
      const named = new Set(dt._autoTests.map((test) => test.id));
      if (elsewhere.some((id) => !named.has(id))) problems.push('the set names a check for another map that is not registered');
      if (elsewhere.length) {
        problems.push(`on ${h.map.id} ${elsewhere.length} of the set ${elsewhere.length > 1 ? 'are' : 'is'} for other maps only: ${elsewhere.join(', ')} (D7: the set is whole on every map)`);
      }
      if (here.uncovered.length) {
        problems.push(`on ${h.map.id} no check in the set covers Section 16 check${here.uncovered.length > 1 ? 's' : ''} ${here.uncovered.join(', ')}`);
      }

      const claimed = [...coverage.keys()].sort((a, b) => a - b);
      return {
        pass: problems.length === 0,
        detail: problems.length === 0
          ? `on ${h.map.id} the regression set runs all ${here.subset.length} of its checks, none for another map, every number covered here`
            + `; the suite claims ${claimed.length} of Section 16's ${CONFIG.debug.specCheckCount} checks `
            + `(${claimed.join(', ')}); the set ${wanted.join(', ')} resolves to `
            + `${subset.length} of ${dt._autoTests.length} checks, all of them present, and with the `
            + `${byId.length} redesign checks by id to ${withIds.length}`
          : problems.join('; '),
      };
    },
  });

  debugTools.registerAutoTest({
    id: 'a-live-match-logs-nothing',
    spec: 'Section 18',
    name: 'Minutes of competitive play produce no console errors and no warnings',
    run: (h) => {
      const problems = [];
      h.initMatch({ mode: 'competitive', role: CONFIG.match.humanRole, ai: true, objective: true });

      const captured = [];
      const realWarn = console.warn;
      const realError = console.error;
      console.warn = (...args) => captured.push(`warn: ${args.map(String).join(' ')}`);
      console.error = (...args) => captured.push(`error: ${args.map(String).join(' ')}`);

      let simulated = 0;
      try {
        // A real round's worth of every system running together: AI patrolling
        // and engaging, gadgets thrown and expiring, the Shade dying and
        // reinserting, the round clock running down.
        const seconds = 90;
        const steps = Math.round(seconds / CONFIG.time.fixedDt);

        const eye = { x: h.shade.position.x, y: h.shade.feetY + 1.4, z: h.shade.position.z };
        const forward = { x: 0, y: 0.2, z: -1 };
        for (let i = 0; i < steps; i++) {
          // Something happening every few seconds, rather than a quiet idle.
          if (i % 900 === 300) h.gadgets.throwGadget('smoke', eye, forward, 'shade');
          if (i % 900 === 600) h.gadgets.throwGadget('flashbang', eye, forward, 'shade');
          if (i % 1800 === 1200) {
            h.shade.health = 0;
            h.emitter.emit('combat:death', { target: 'shade', kind: 'test' });
          }
          h.stepFrames(1);
          simulated++;
        }
      } finally {
        console.warn = realWarn;
        console.error = realError;
      }

      if (captured.length) {
        problems.push(`${captured.length} console messages: ${captured.slice(0, 3).join(' | ')}`);
      }
      if (h.debugTools.assertionFailures > 0) {
        problems.push(`${h.debugTools.assertionFailures} runtime assertion failures`);
      }

      h.initMatch({ mode: 'competitive', role: CONFIG.match.humanRole, ai: true, objective: true });
      return {
        pass: problems.length === 0,
        detail: problems.length === 0
          ? `${(simulated * CONFIG.time.fixedDt).toFixed(0)}s of competitive play with the AI, gadgets, `
            + 'deaths and reinserts running: 0 warnings, 0 errors, 0 assertion failures'
          : problems.join('; '),
      };
    },
  });

  debugTools.registerAutoTest({
    id: 'playtest-md-exists-is-linked-and-names-real-checks',
    spec: 'Section 16 (the HUMAN checks are a checklist for Josh), C6',
    name: 'PLAYTEST.md has its four sections, HANDOFF.md points at it, and every check it names exists',
    run: async (h) => {
      // C6: the notes Josh plays from. A file nothing reads rots like a
      // comment; this reads it. The headings are the queue's four
      // questions, the checks it names in backticks must be registered
      // (a renamed check would leave him a line that runs nothing), and
      // HANDOFF.md must link it or a session never finds it.
      const origin = location.origin;
      const problems = [];
      const response = await fetch(`${origin}/PLAYTEST.md`);
      if (!response.ok) return { pass: false, detail: `PLAYTEST.md: HTTP ${response.status}` };
      const text = await response.text();

      const sections = ['Run it', 'What to look at', 'What cannot be verified without eyes', 'Known issues'];
      for (const title of sections) {
        if (!new RegExp(`^## ${title}`, 'm').test(text)) problems.push(`no "## ${title}" section`);
      }

      // A backticked kebab word of four or more parts is a check id.
      const ids = new Set(h.debugTools._autoTests.map((test) => test.id));
      const named = new Set();
      const missing = [];
      for (const match of text.matchAll(/`([a-z0-9]+(?:-[a-z0-9]+){3,})`/g)) {
        named.add(match[1]);
        if (!ids.has(match[1])) missing.push(match[1]);
      }
      if (named.size === 0) problems.push('names no check at all');
      if (missing.length) problems.push(`names checks that do not exist: ${missing.join(', ')}`);

      const handoff = await (await fetch(`${origin}/HANDOFF.md`)).text();
      if (handoff.indexOf('PLAYTEST.md') === -1) problems.push('HANDOFF.md does not mention PLAYTEST.md');

      return {
        pass: problems.length === 0,
        detail: problems.length === 0
          ? `${text.split(/\r?\n/).length} lines, the ${sections.length} sections, ${named.size} checks named and every one registered, linked from HANDOFF.md`
          : problems.join('; '),
      };
    },
  });

  debugTools.registerAutoTest({
    id: 'traps-md-holds-the-traps-and-handoff-points-at-it',
    spec: 'Section 18 (the lines a machine can read), G2',
    name: 'The environment traps live in TRAPS.md, HANDOFF.md points at it, and HANDOFF.md stays under its line limit',
    run: async () => {
      // G2, on D47. The traps were 206 lines of HANDOFF.md's 578 - two thirds
      // of the page every run reads to orient itself, against a section a run
      // reads once and deliberately. Moving them cost nothing and bought G1's
      // 400-line target; what it needed was a line in the scheduled task's own
      // prompt, outside this repo, which is why it was Josh's to decide.
      //
      // Two clauses, because there are two ways to undo it. Delete or empty
      // TRAPS.md and the traps are gone; paste them back into HANDOFF.md and
      // the page is 578 lines again. Either is red here. What this cannot see
      // is whether a trap is still true - that is retired by name in
      // PROGRESS.md, and nothing can gate a judgement.
      const origin = location.origin;
      const problems = [];

      const response = await fetch(`${origin}/TRAPS.md`);
      if (!response.ok) return { pass: false, detail: `TRAPS.md: HTTP ${response.status} - the traps have no home` };
      const traps = await response.text();
      // Every trap opens with its sentence in bold at the start of a line.
      const opened = [...traps.matchAll(/^\*\*/gm)].length;
      if (opened < TRAPS_FLOOR) {
        problems.push(`TRAPS.md opens ${opened} traps and the floor is ${TRAPS_FLOOR}; a trap is retired by name in PROGRESS.md, never by deletion`);
      }

      // H137: the stall deaths, a row each. Drop one and "the check differs every
      // time" is unfalsifiable again; blank its last cell and the count lies.
      const deaths = [...traps.matchAll(/^\| *20\d\d-\d\d-\d\d *\|.*\|$/gm)].map((m) => m[0]);
      if (deaths.length < DEATHS_FLOOR) problems.push(`TRAPS.md ledgers ${deaths.length} deaths and the floor is ${DEATHS_FLOOR}; a death is counted here and never dropped`);
      const thin = deaths.filter((r) => !/\d+ of \d+/.test(r) || !/`[a-z0-9-]{12,}`|unrecorded/.test(r.split('|').slice(-2)[0]));
      if (thin.length) problems.push(`${thin.length} ledger rows lack "n of N" or an in-flight id or "unrecorded"; first: ${thin[0]}`);

      const handoff = await (await fetch(`${origin}/HANDOFF.md`)).text();
      const lines = handoff.replace(/\r?\n$/, '').split(/\r?\n/).length;
      if (lines > HANDOFF_LINE_LIMIT) {
        problems.push(`HANDOFF.md is ${lines} lines against a limit of ${HANDOFF_LINE_LIMIT}; G1's target, reachable since the traps moved out`);
      }
      if (handoff.indexOf('TRAPS.md') === -1) {
        problems.push('HANDOFF.md does not point at TRAPS.md, so a session orienting from it never finds the traps');
      }

      return {
        pass: problems.length === 0,
        detail: problems.length === 0
          ? `TRAPS.md holds ${opened} traps and ${deaths.length} ledgered deaths in ${traps.replace(/\r?\n$/, '').split(/\r?\n/).length} lines, `
            + `HANDOFF.md is ${lines} of ${HANDOFF_LINE_LIMIT} and points at it`
          : problems.join('; '),
      };
    },
  });
}
