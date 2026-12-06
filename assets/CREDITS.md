# Credits

Every file under `assets/` is listed here and in `manifest.json`, with its
author, the page it came from and its licence (D139, spec 20.37). The check
`every-asset-is-listed-credited-cc0-and-sized-and-the-page-fetches-no-other`
holds the two lists to each other and to the disk.

**Licences:** `CC0`; `OFL` only for a font (`.ttf`, `.woff2`, `.otf`).
Nothing is hotlinked: each file is committed here and served from the page's
own origin.

**The manifest row**, one per file, in `files` in `manifest.json`:

```
{ "path": "assets/...", "what": "...", "author": "...", "source": "https://...", "licence": "CC0", "bytes": 12345 }
```

`path` is relative to the repo root and starts `assets/`; `bytes` is the
file's exact size; `capBytes` is the most the whole directory may weigh.
`manifest.json` and this file are not assets and are not listed.

| path | what | author | source | licence |
|---|---|---|---|---|
