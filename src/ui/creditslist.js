/**
 * BLACKLINE - ui/creditslist.js
 *
 * The asset half of the Credits page (R0, D139): one line per file in
 * `assets/manifest.json` - what it is, who made it, its licence and a link to
 * the page it came from. The page reads the manifest through `assets.js`
 * (the same fetch boot made, not another), so the list on screen is the list
 * the loader enforces and the check `every-asset-is-listed-credited-cc0-and-
 * sized-and-the-page-fetches-no-other` holds to CREDITS.md. It is its own
 * module because `menupages.js` is near the line cap and this is a page's
 * worth of its own.
 *
 * Built with `textContent`, never markup: an author's name is data.
 *
 * Layering (Section 3.1): `assets.js` and nothing from systems.
 */

import { loadManifest } from '../assets.js';

/** A source link only when it is a web page: the manifest is data, not trusted markup. */
function isWebUrl(url) {
  return typeof url === 'string' && /^https?:\/\//i.test(url);
}

/**
 * Fill `host` with the asset list. Resolves once drawn; a manifest that will
 * not load leaves the page's own prose standing and says so in one line.
 * @param {HTMLElement} host
 * @returns {Promise<number>} how many rows it drew
 */
export async function renderAssetCredits(host) {
  let manifest;
  try {
    manifest = await loadManifest();
  } catch {
    host.textContent = 'The asset list could not be read.';
    return 0;
  }
  host.textContent = '';
  const files = manifest.files || [];
  if (!files.length) {
    host.textContent = 'No asset files yet.';
    return 0;
  }
  const list = document.createElement('ul');
  for (const f of files) {
    const item = document.createElement('li');
    item.append(`${f.what} - ${f.author}, ${f.licence}. `);
    if (isWebUrl(f.source)) {
      const link = document.createElement('a');
      link.href = f.source;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.textContent = 'source';
      item.append(link);
    }
    list.append(item);
  }
  host.append(list);
  return files.length;
}
