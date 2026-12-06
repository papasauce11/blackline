/**
 * BLACKLINE - tests/assetmanifest.js
 *
 * AUTO suite (R0, D139, spec 20.37): every file under `assets/` is listed,
 * credited, CC0 (or OFL for a font), sized, under the cap, and the only
 * `assets/` requests the page made are the manifest and manifest paths.
 *
 * D139 admits free files into a game that had none, and admits them on four
 * promises that are each a place to cheat quietly: the file is on the disk
 * and nobody wrote it down; the credit says one thing and the manifest
 * another; the licence is whatever the download page said; the directory
 * grows past what a page load should carry. A page can only read the
 * manifest, and a manifest can only say what the author remembered, so the
 * disk side comes from the harness's own static server (`GET /assets/?list`,
 * the same in `scripts/suite.mjs` and `scripts/headless.mjs`) and the
 * credit side from `CREDITS.md` read as text.
 *
 *   (a) every file the listing returns is a manifest row;
 *   (b) every manifest row is a listed file and its `bytes` is that file's size;
 *   (c) every row has a CREDITS.md table row with the same path, author, licence;
 *   (d) every licence is `CC0`, or `OFL` on a `.ttf`, `.woff2` or `.otf`;
 *   (e) the total is within `capBytes`;
 *   (f) every Resource Timing entry under `<origin>/assets/` is the manifest
 *       or a manifest path - the request the loader made for a file the
 *       manifest forgot, which no listing of the disk can show.
 *
 * It holds with zero rows (R0 lands no file: downloads are Josh's to approve
 * by name, source and size). It renders nothing and leaves nothing behind.
 * Its own two fetches are taken out of (f) by name, and the entries are
 * snapshotted before it makes them, so a second run in one page is not
 * flagged for the first.
 *
 * Layering (Section 3.1): `assets.js` for the manifest the page itself read.
 */

import { loadManifest } from '../assets.js';

const FONT_EXT = /\.(ttf|woff2|otf)$/i;

/** The path, author and licence of each table row of CREDITS.md, by path. */
function creditRows(text) {
  const rows = new Map();
  for (const line of text.split(/\r?\n/)) {
    if (!line.trim().startsWith('|')) continue;
    const cells = line.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim());
    if (cells.length < 5) continue;
    const path = cells[0].replace(/^`|`$/g, '');
    if (!path.startsWith('assets/')) continue; // the header and the rule row
    rows.set(path, { author: cells[2], licence: cells[4] });
  }
  return rows;
}

export function register(debugTools) {
  debugTools.registerAutoTest({
    id: 'every-asset-is-listed-credited-cc0-and-sized-and-the-page-fetches-no-other',
    spec: 'Section 20.37, D139',
    name: 'Every file under assets/ is in the manifest and CREDITS.md, CC0 (OFL for a font), the right size, under the cap, and the page fetches no other asset',
    run: async () => {
      const problems = [];

      // Before this check's own fetches, so they are not in what it judges.
      const origin = location.origin;
      const seen = performance.getEntriesByType('resource')
        .map((e) => e.name)
        .filter((n) => n.startsWith(`${origin}/assets/`) && !/\/assets\/(\?list|CREDITS\.md)$/.test(n));

      const manifest = await loadManifest();
      const files = manifest.files || [];
      const listing = await (await fetch('assets/?list', { cache: 'no-store' })).json();
      const credits = creditRows(await (await fetch('assets/CREDITS.md', { cache: 'no-store' })).text());

      const rows = new Map(files.map((f) => [f.path, f]));
      const disk = new Map(listing.map((f) => [f.path, f.bytes]));

      // (a)
      for (const f of listing) {
        if (!rows.has(f.path)) problems.push(`(a) ${f.path} is on disk and is not a manifest row`);
      }
      let total = 0;
      for (const f of files) {
        // (b)
        if (!disk.has(f.path)) problems.push(`(b) ${f.path} is a manifest row and is not a file on disk`);
        else if (disk.get(f.path) !== f.bytes) problems.push(`(b) ${f.path} is ${disk.get(f.path)} bytes on disk and the manifest says ${f.bytes}`);
        total += disk.get(f.path) ?? 0;
        // (c)
        const c = credits.get(f.path);
        if (!c) problems.push(`(c) ${f.path} has no CREDITS.md table row`);
        else {
          if (c.author !== f.author) problems.push(`(c) ${f.path}: CREDITS.md says author "${c.author}", the manifest "${f.author}"`);
          if (c.licence !== f.licence) problems.push(`(c) ${f.path}: CREDITS.md says licence "${c.licence}", the manifest "${f.licence}"`);
        }
        // (d)
        if (f.licence !== 'CC0' && !(f.licence === 'OFL' && FONT_EXT.test(f.path))) {
          problems.push(`(d) ${f.path} is licensed "${f.licence}"; only CC0, or OFL for a font, is admitted`);
        }
      }
      for (const path of credits.keys()) {
        if (!rows.has(path)) problems.push(`(c) CREDITS.md lists ${path}, which is not a manifest row`);
      }

      // (e)
      if (total > manifest.capBytes) problems.push(`(e) ${total} bytes of assets is over the ${manifest.capBytes} byte cap`);

      // (f)
      let requests = 0;
      for (const name of seen) {
        const rel = name.slice(origin.length + 1).split(/[?#]/)[0];
        if (rel === 'assets/manifest.json') { requests++; continue; }
        if (!rows.has(rel)) problems.push(`(f) the page requested ${rel}, which is neither the manifest nor a manifest path`);
        else requests++;
      }

      const mb = (n) => `${Math.round(n / 1048576)} MB`;
      return {
        pass: problems.length === 0,
        detail: problems.length === 0
          ? `${files.length} assets, ${total} bytes of ${mb(manifest.capBytes)} cap; manifest and CREDITS agree; `
            + `${requests} assets/ request${requests === 1 ? '' : 's'} (${requests === 1 && !files.length ? 'the manifest' : 'the manifest and manifest paths'})`
          : problems.join('; '),
      };
    },
  });
}
