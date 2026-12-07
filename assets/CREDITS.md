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
| `assets/fonts/BigShouldersStencil.ttf` | Big Shoulders Stencil, variable TTF (licence text in licenses/BigShouldersStencil-OFL.txt) | The Big Shoulders Project Authors | https://github.com/google/fonts/tree/main/ofl/bigshouldersstencil | OFL |
| `assets/models/barrel_03/barrel_03.bin` | Barrel 03 (1K glTF) - barrel_03.bin | Serhii Khromov (Poly Haven) | https://polyhaven.com/a/barrel_03 | CC0 |
| `assets/models/barrel_03/barrel_03_1k.gltf` | Barrel 03 (1K glTF) - barrel_03_1k.gltf | Serhii Khromov (Poly Haven) | https://polyhaven.com/a/barrel_03 | CC0 |
| `assets/models/barrel_03/textures/barrel_03_arm_1k.jpg` | Barrel 03 (1K glTF) - barrel_03_arm_1k.jpg | Serhii Khromov (Poly Haven) | https://polyhaven.com/a/barrel_03 | CC0 |
| `assets/models/barrel_03/textures/barrel_03_diff_1k.jpg` | Barrel 03 (1K glTF) - barrel_03_diff_1k.jpg | Serhii Khromov (Poly Haven) | https://polyhaven.com/a/barrel_03 | CC0 |
| `assets/models/barrel_03/textures/barrel_03_nor_gl_1k.jpg` | Barrel 03 (1K glTF) - barrel_03_nor_gl_1k.jpg | Serhii Khromov (Poly Haven) | https://polyhaven.com/a/barrel_03 | CC0 |
| `assets/models/quaternius-clips.glb` | Animation clips (27): idle, walk, jog, sprint, crouch, jump, roll, death, hits, interact, pistol set, torch idle, slide, 1m climb-up, knockback; cut from Universal Animation Library and Universal Animation Library 2 (Standard): rotations, root and pelvis translation | Quaternius | https://quaternius.com/packs/universalanimationlibrary.html | CC0 |
| `assets/models/quaternius-mannequin-female.glb` | Mannequin_F from Universal Animation Library 2 (Standard), textures removed: the Shade | Quaternius | https://quaternius.com/packs/universalanimationlibrary.html | CC0 |
| `assets/models/quaternius-mannequin-male.glb` | The mannequin from Universal Animation Library (Standard), textures and clips removed: the Warden | Quaternius | https://quaternius.com/packs/universalanimationlibrary.html | CC0 |
| `assets/models/quaternius-rifle.glb` | AssaultRifle_1 from the Ultimate Gun Pack, converted from OBJ | Quaternius | https://quaternius.itch.io/50-lowpoly-guns | CC0 |
| `assets/models/utility_box_02/textures/utility_box_02_arm_1k.jpg` | Utility Box 02 (1K glTF) - utility_box_02_arm_1k.jpg | James Ray Cock (Poly Haven) | https://polyhaven.com/a/utility_box_02 | CC0 |
| `assets/models/utility_box_02/textures/utility_box_02_diff_1k.jpg` | Utility Box 02 (1K glTF) - utility_box_02_diff_1k.jpg | James Ray Cock (Poly Haven) | https://polyhaven.com/a/utility_box_02 | CC0 |
| `assets/models/utility_box_02/textures/utility_box_02_nor_gl_1k.jpg` | Utility Box 02 (1K glTF) - utility_box_02_nor_gl_1k.jpg | James Ray Cock (Poly Haven) | https://polyhaven.com/a/utility_box_02 | CC0 |
| `assets/models/utility_box_02/utility_box_02.bin` | Utility Box 02 (1K glTF) - utility_box_02.bin | James Ray Cock (Poly Haven) | https://polyhaven.com/a/utility_box_02 | CC0 |
| `assets/models/utility_box_02/utility_box_02_1k.gltf` | Utility Box 02 (1K glTF) - utility_box_02_1k.gltf | James Ray Cock (Poly Haven) | https://polyhaven.com/a/utility_box_02 | CC0 |
| `assets/models/wooden_crate_02/textures/wooden_crate_02_arm_1k.jpg` | Wooden Crate 02 (1K glTF) - wooden_crate_02_arm_1k.jpg | James Ray Cock & Jurita Burger (Poly Haven) | https://polyhaven.com/a/wooden_crate_02 | CC0 |
| `assets/models/wooden_crate_02/textures/wooden_crate_02_diff_1k.jpg` | Wooden Crate 02 (1K glTF) - wooden_crate_02_diff_1k.jpg | James Ray Cock & Jurita Burger (Poly Haven) | https://polyhaven.com/a/wooden_crate_02 | CC0 |
| `assets/models/wooden_crate_02/textures/wooden_crate_02_nor_gl_1k.jpg` | Wooden Crate 02 (1K glTF) - wooden_crate_02_nor_gl_1k.jpg | James Ray Cock & Jurita Burger (Poly Haven) | https://polyhaven.com/a/wooden_crate_02 | CC0 |
| `assets/models/wooden_crate_02/wooden_crate_02.bin` | Wooden Crate 02 (1K glTF) - wooden_crate_02.bin | James Ray Cock & Jurita Burger (Poly Haven) | https://polyhaven.com/a/wooden_crate_02 | CC0 |
| `assets/models/wooden_crate_02/wooden_crate_02_1k.gltf` | Wooden Crate 02 (1K glTF) - wooden_crate_02_1k.gltf | James Ray Cock & Jurita Burger (Poly Haven) | https://polyhaven.com/a/wooden_crate_02 | CC0 |
| `assets/textures/Asphalt015/Asphalt015_1K-JPG_Color.jpg` | Asphalt 015 texture, 1K - Asphalt015_1K-JPG_Color.jpg | ambientCG | https://ambientcg.com/view?id=Asphalt015 | CC0 |
| `assets/textures/Asphalt015/Asphalt015_1K-JPG_NormalGL.jpg` | Asphalt 015 texture, 1K - Asphalt015_1K-JPG_NormalGL.jpg | ambientCG | https://ambientcg.com/view?id=Asphalt015 | CC0 |
| `assets/textures/Asphalt015/Asphalt015_1K-JPG_Roughness.jpg` | Asphalt 015 texture, 1K - Asphalt015_1K-JPG_Roughness.jpg | ambientCG | https://ambientcg.com/view?id=Asphalt015 | CC0 |
| `assets/textures/CorrugatedSteel005/CorrugatedSteel005_1K-JPG_Color.jpg` | Corrugated Steel 005 texture, 1K - CorrugatedSteel005_1K-JPG_Color.jpg | ambientCG | https://ambientcg.com/view?id=CorrugatedSteel005 | CC0 |
| `assets/textures/CorrugatedSteel005/CorrugatedSteel005_1K-JPG_NormalGL.jpg` | Corrugated Steel 005 texture, 1K - CorrugatedSteel005_1K-JPG_NormalGL.jpg | ambientCG | https://ambientcg.com/view?id=CorrugatedSteel005 | CC0 |
| `assets/textures/CorrugatedSteel005/CorrugatedSteel005_1K-JPG_Roughness.jpg` | Corrugated Steel 005 texture, 1K - CorrugatedSteel005_1K-JPG_Roughness.jpg | ambientCG | https://ambientcg.com/view?id=CorrugatedSteel005 | CC0 |
| `assets/textures/damaged_concrete_floor/damaged_concrete_floor_diff_1k.jpg` | Damaged Concrete Floor texture, 1K (4.5m wide) - damaged_concrete_floor_diff_1k.jpg | Rob Tuytel (Poly Haven) | https://polyhaven.com/a/damaged_concrete_floor | CC0 |
| `assets/textures/damaged_concrete_floor/damaged_concrete_floor_nor_gl_1k.jpg` | Damaged Concrete Floor texture, 1K (4.5m wide) - damaged_concrete_floor_nor_gl_1k.jpg | Rob Tuytel (Poly Haven) | https://polyhaven.com/a/damaged_concrete_floor | CC0 |
| `assets/textures/damaged_concrete_floor/damaged_concrete_floor_rough_1k.jpg` | Damaged Concrete Floor texture, 1K (4.5m wide) - damaged_concrete_floor_rough_1k.jpg | Rob Tuytel (Poly Haven) | https://polyhaven.com/a/damaged_concrete_floor | CC0 |
| `assets/textures/metal_grate_rusty/metal_grate_rusty_diff_1k.jpg` | Metal Grate Rusty texture, 1K (0.5m wide) - metal_grate_rusty_diff_1k.jpg | Rob Tuytel & Dimitrios Savva (Poly Haven) | https://polyhaven.com/a/metal_grate_rusty | CC0 |
| `assets/textures/metal_grate_rusty/metal_grate_rusty_nor_gl_1k.jpg` | Metal Grate Rusty texture, 1K (0.5m wide) - metal_grate_rusty_nor_gl_1k.jpg | Rob Tuytel & Dimitrios Savva (Poly Haven) | https://polyhaven.com/a/metal_grate_rusty | CC0 |
| `assets/textures/metal_grate_rusty/metal_grate_rusty_rough_1k.jpg` | Metal Grate Rusty texture, 1K (0.5m wide) - metal_grate_rusty_rough_1k.jpg | Rob Tuytel & Dimitrios Savva (Poly Haven) | https://polyhaven.com/a/metal_grate_rusty | CC0 |
| `assets/textures/painted_concrete_02/painted_concrete_02_diff_1k.jpg` | Painted Concrete 02 texture, 1K (4m wide) - painted_concrete_02_diff_1k.jpg | Rob Tuytel (Poly Haven) | https://polyhaven.com/a/painted_concrete_02 | CC0 |
| `assets/textures/painted_concrete_02/painted_concrete_02_nor_gl_1k.jpg` | Painted Concrete 02 texture, 1K (4m wide) - painted_concrete_02_nor_gl_1k.jpg | Rob Tuytel (Poly Haven) | https://polyhaven.com/a/painted_concrete_02 | CC0 |
| `assets/textures/painted_concrete_02/painted_concrete_02_rough_1k.jpg` | Painted Concrete 02 texture, 1K (4m wide) - painted_concrete_02_rough_1k.jpg | Rob Tuytel (Poly Haven) | https://polyhaven.com/a/painted_concrete_02 | CC0 |
