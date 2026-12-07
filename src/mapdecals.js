/**
 * BLACKLINE - mapdecals.js
 *
 * Decals (E4): the marks a place picks up. A stain where something leaked,
 * a drip down a wall from the slab above it, the scuff a trolley's wheels
 * leave through a door, and a painted hazard kerb across a threshold. Each
 * is a quad laid a centimetre proud of a solid's face, its UVs into one
 * tile of an atlas this file draws in code from the same hashed noise as
 * the grime (mapmaterials.js) - no image, no rng. Every decal on a map is
 * merged into at most two meshes, one per material, so the lot costs two
 * draw calls:
 *
 * - The grime kinds (stain, drip, scuff) are a multiplier: `MeshBasicMaterial`
 *   with `MultiplyBlending`, so the surface's own lighting shows through
 *   the mark and a stain in the dark vault is as dark as the vault. Fog
 *   is off on it - a fogged multiplier would darken the whole quad at a
 *   distance, mark or no mark.
 * - The paint kinds (hazard; E5's rust and stencil, the yard's) are
 *   toon-lit paint on the paint finish's ramp, cut out by `alphaTest`, so
 *   they need no sorting and shadows fall on them.
 *
 * Section 5, amended, has no affordance markings: nothing here is laid on
 * or near a climb, a vent mouth or a site, and nothing here is read by
 * the collision world or the rule. Where they go is the map's list
 * (`maps/plantdecals.js`); this file only knows how to lay one.
 *
 * The site tint (C7, D8) is the one marking that is not a mark a place
 * picked up: `bakeSiteTints` lays a multiply quad over every floor plate
 * inside a site's room, white pulled toward hazard orange, so the whole
 * room reads as the site - which since 20.1 it is - in place of the 2m
 * ring that said "plant here". One mesh for every site on the map.
 *
 * Layering (Section 3.1): imports config, mapbake and mapmaterials. The map
 * is handed in.
 */

import * as THREE from 'three';
import { CONFIG } from './config.js';
import { mergeGeometries } from './mapbake.js';
import { hash2, valueNoise } from './mapmaterials.js';

const D = CONFIG.map.decals;
const P = CONFIG.palette;

/** The atlas is `ATLAS_COLS` x `ATLAS_ROWS` tiles. */
export const ATLAS_COLS = 4;
export const ATLAS_ROWS = 2;
/** Tile of the atlas each kind draws from, as [column, row]. */
export const DECAL_TILE = {
  stain: [0, 0],
  drip: [1, 0],
  scuff: [0, 1],
  hazard: [1, 1],
  rust: [2, 0],
  stencil: [2, 1],
};
/** Kinds drawn as a multiplier over the surface; the rest are paint. */
export const GRIME_KINDS = new Set(['stain', 'drip', 'scuff']);

/** A face name to its outward normal. */
export const FACE_NORMAL = {
  up: [0, 1, 0],
  down: [0, -1, 0],
  east: [1, 0, 0],
  west: [-1, 0, 0],
  south: [0, 0, 1],
  north: [0, 0, -1],
};

const smoothstep = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

// ---------------------------------------------------------------------------
// The atlas
// ---------------------------------------------------------------------------

/** The stain tile: a blotch with a noise-broken edge, darkest in the middle. */
function stainAt(u, v) {
  const dx = u - 0.5;
  const dy = v - 0.5;
  const r = Math.sqrt(dx * dx + dy * dy) * 2;
  const angle = (Math.atan2(dy, dx) / (Math.PI * 2)) + 0.5;
  const edge = 0.62 + (valueNoise(angle, 0.5, 6, 1, D.seed) - 0.5) * 0.5;
  const inside = smoothstep(edge, edge - 0.3, r);
  const inner = valueNoise(u, v, 5, 5, D.seed + 1);
  return 1 - (0.35 + 0.2 * inner) * inside;
}

/** The drip tile: streaks hanging from the top edge (v = 1), each its own length. */
function dripAt(u, v) {
  const columns = 24;
  const col = Math.floor(u * columns);
  const strength = hash2(col, 0, D.seed + 2);
  if (strength < 0.45) return 1;
  const length = 0.25 + 0.7 * hash2(col, 1, D.seed + 2);
  const across = u * columns - col;
  const width = smoothstep(0, 0.3, across) * smoothstep(1, 0.7, across);
  const down = (1 - v) / length;
  if (down > 1) return 1;
  const fall = Math.pow(1 - down, 1.5);
  return 1 - 0.45 * width * fall * ((strength - 0.45) / 0.55);
}

/** The scuff tile: two wheel tracks along v, broken by noise, trailing off at both ends. */
function scuffAt(u, v) {
  let band = 0;
  for (const centre of [0.32, 0.68]) band = Math.max(band, smoothstep(0.1, 0.05, Math.abs(u - centre)));
  const grain = valueNoise(u, v, 3, 12, D.seed + 3);
  const fade = smoothstep(0, 0.15, v) * smoothstep(1, 0.85, v);
  return 1 - 0.4 * band * (0.6 + 0.4 * grain) * fade;
}

/** The hazard tile: a kerb of orange and dark blocks along v, aged, with a clear margin. Returns [r, g, b, a] 0..1. */
function hazardAt(u, v) {
  const margin = 0.06;
  if (u < margin || u > 1 - margin || v < margin || v > 1 - margin) return [0, 0, 0, 0];
  const block = Math.floor(v * 8) % 2 === 0;
  const colour = new THREE.Color(block ? P.hazardOrange : P.hazardStripe);
  const age = 0.75 + 0.25 * valueNoise(u, v, 6, 6, D.seed + 4);
  return [colour.r * age, colour.g * age, colour.b * age, 1];
}

/** Rust, brown-orange in linear light: what a container's foot goes when the rain sits at it. */
const RUST = new THREE.Color(0x6a3414);

/**
 * The rust tile (E5): a band up from the bottom edge (v = 0), its top
 * edge broken by noise, pitted within. Returns [r, g, b, a] 0..1.
 */
function rustAt(u, v) {
  const margin = 0.04;
  if (u < margin || u > 1 - margin) return [0, 0, 0, 0];
  const top = 0.45 + (valueNoise(u, 0.5, 7, 1, D.seed + 5) - 0.5) * 0.5;
  if (v > top) return [0, 0, 0, 0];
  const pits = valueNoise(u, v, 12, 6, D.seed + 6);
  if (v > top - 0.12 && pits < 0.55) return [0, 0, 0, 0];
  const tone = 0.7 + 0.3 * pits;
  return [RUST.r * tone, RUST.g * tone, RUST.b * tone, 1];
}

/** A 3x5 bitmap font for the stencil, rows top to bottom, 1 is paint. */
const GLYPHS = {
  0: ['111', '101', '101', '101', '111'], 1: ['010', '110', '010', '010', '111'], 2: ['111', '001', '111', '100', '111'],
  3: ['111', '001', '111', '001', '111'], 4: ['101', '101', '111', '001', '001'], 5: ['111', '100', '111', '001', '111'],
  6: ['111', '100', '111', '101', '111'], 7: ['111', '001', '001', '010', '010'], 8: ['111', '101', '111', '101', '111'],
  9: ['111', '101', '111', '001', '111'], B: ['110', '101', '110', '101', '110'], L: ['100', '100', '100', '100', '111'],
  K: ['101', '110', '100', '110', '101'], U: ['101', '101', '101', '101', '111'], ' ': ['000', '000', '000', '000', '000'],
};
/** What the stencil says: a box number, the way a yard paints one. */
const STENCIL = 'BLKU 2607 1';
/** The stencil's paint: a pale grey, worn. */
const STENCIL_PAINT = new THREE.Color(0xd8d4c8);

/**
 * The stencil tile (E5): `STENCIL` in the 3x5 font across the tile's
 * middle, each glyph a cell wide with a cell between, the paint worn
 * through by noise. Returns [r, g, b, a] 0..1.
 */
function stencilAt(u, v) {
  const cellsAcross = STENCIL.length * 4 + 1;
  const cell = 1 / cellsAcross;
  const rowHeight = cell * 1.2;
  const top = 0.5 + 2.5 * rowHeight;
  const row = Math.floor((top - v) / rowHeight);
  if (row < 0 || row > 4) return [0, 0, 0, 0];
  const column = Math.floor(u / cell) - 1;
  const glyph = Math.floor(column / 4);
  const within = column - glyph * 4;
  if (column < 0 || glyph >= STENCIL.length || within > 2) return [0, 0, 0, 0];
  const bits = GLYPHS[STENCIL[glyph]];
  if (!bits || bits[row][within] !== '1') return [0, 0, 0, 0];
  const wear = valueNoise(u, v, 9, 5, D.seed + 7);
  if (wear < 0.18) return [0, 0, 0, 0];
  const tone = 0.7 + 0.3 * wear;
  return [STENCIL_PAINT.r * tone, STENCIL_PAINT.g * tone, STENCIL_PAINT.b * tone, 1];
}

/**
 * Draw the atlas: `D.atlasSize` texels a tile, `ATLAS_COLS` x `ATLAS_ROWS`
 * tiles. Grey multipliers with full alpha for the grime kinds; colour and
 * a cut-out alpha for the paint. `gamma` deepens the grime kinds (each texel
 * to that power, so the clear margin stays clear): the real look's, 1 is the
 * classic atlas unchanged (maptextures.js).
 */
export function createDecalAtlas(gamma = 1) {
  const tile = D.atlasSize / 2;
  const size = tile * ATLAS_COLS;
  const height = tile * ATLAS_ROWS;
  const data = new Uint8Array(size * height * 4);
  const painters = { stain: stainAt, drip: dripAt, scuff: scuffAt };
  const painted = { hazard: hazardAt, rust: rustAt, stencil: stencilAt };
  for (const [kind, [column, row]] of Object.entries(DECAL_TILE)) {
    for (let y = 0; y < tile; y++) {
      for (let x = 0; x < tile; x++) {
        const u = (x + 0.5) / tile;
        const v = (y + 0.5) / tile;
        const i = ((row * tile + y) * size + column * tile + x) * 4;
        if (painted[kind]) {
          const [r, g, b, a] = painted[kind](u, v);
          data[i] = Math.round(r * 255);
          data[i + 1] = Math.round(g * 255);
          data[i + 2] = Math.round(b * 255);
          data[i + 3] = Math.round(a * 255);
        } else {
          const level = Math.min(1, Math.max(0, painters[kind](u, v)));
          const value = Math.round((gamma === 1 ? level : level ** gamma) * 255);
          data[i] = value;
          data[i + 1] = value;
          data[i + 2] = value;
          data[i + 3] = 255;
        }
      }
    }
  }
  const texture = new THREE.DataTexture(data, size, height, THREE.RGBAFormat);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.generateMipmaps = true;
  texture.needsUpdate = true;
  return texture;
}

// ---------------------------------------------------------------------------
// Laying them
// ---------------------------------------------------------------------------

const xAxis = new THREE.Vector3();
const yAxis = new THREE.Vector3();
const zAxis = new THREE.Vector3();
const matrix = new THREE.Matrix4();

/**
 * One quad for a spec: `w` across (the tile's u), `h` along (its v), lying
 * on the face whose normal is `face`, its v axis pointing `along` in the
 * world - up on a wall unless told otherwise, north on a floor - lifted
 * `D.lift` off the surface. UVs are moved into the kind's atlas tile.
 */
function quadFor(spec) {
  const normal = FACE_NORMAL[spec.face];
  if (!normal) throw new Error(`decal ${spec.kind} at ${spec.at}: no face "${spec.face}"`);
  zAxis.set(normal[0], normal[1], normal[2]);
  const along = spec.along || (normal[1] !== 0 ? [0, 0, -1] : [0, 1, 0]);
  yAxis.set(along[0], along[1], along[2]).normalize();
  if (Math.abs(yAxis.dot(zAxis)) > 1e-6) throw new Error(`decal ${spec.kind} at ${spec.at}: "along" is not in the face`);
  xAxis.crossVectors(yAxis, zAxis);
  matrix.makeBasis(xAxis, yAxis, zAxis);
  matrix.setPosition(
    spec.at[0] + normal[0] * D.lift,
    spec.at[1] + normal[1] * D.lift,
    spec.at[2] + normal[2] * D.lift
  );

  const geometry = new THREE.PlaneGeometry(spec.w, spec.h);
  geometry.applyMatrix4(matrix);
  const [column, row] = DECAL_TILE[spec.kind];
  const uv = geometry.attributes.uv;
  for (let i = 0; i < uv.count; i++) {
    uv.setXY(i, (column + uv.getX(i)) / ATLAS_COLS, (row + uv.getY(i)) / ATLAS_ROWS);
  }
  return geometry;
}

/**
 * Lay every decal in `specs` on `map`: two merged meshes at most, added to
 * `map.root`, and a record per decal on `map.decals` for the checks -
 * `{ kind, position, normal, w, h, tag }`, the position being the point on
 * the surface, not the lifted quad.
 *
 * @param {import('./mapkit.js').GameMap} map
 * @param {object[]} specs `{ kind, at: [x, y, z], face, w, h, along?, tag? }`
 * @returns {{ atlas: THREE.DataTexture, meshes: THREE.Mesh[] }}
 */
export function bakeDecals(map, specs) {
  const atlas = createDecalAtlas();
  const grime = [];
  const paint = [];
  for (const spec of specs) {
    if (!DECAL_TILE[spec.kind]) throw new Error(`decal at ${spec.at}: no kind "${spec.kind}"`);
    (GRIME_KINDS.has(spec.kind) ? grime : paint).push(quadFor(spec));
    const normal = FACE_NORMAL[spec.face];
    map.decals.push({
      kind: spec.kind,
      position: new THREE.Vector3(spec.at[0], spec.at[1], spec.at[2]),
      normal: new THREE.Vector3(normal[0], normal[1], normal[2]),
      w: spec.w,
      h: spec.h,
      tag: spec.tag || spec.kind,
    });
  }

  const meshes = [];
  if (grime.length) {
    const material = new THREE.MeshBasicMaterial({
      map: atlas,
      blending: THREE.MultiplyBlending,
      // r180 refuses a multiply without it (a console error a frame, and
      // the quad drawn opaque white instead); the tiles' alpha is 1 anyway.
      premultipliedAlpha: true,
      transparent: true,
      depthWrite: false,
      fog: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    });
    const mesh = new THREE.Mesh(mergeGeometries(grime), material);
    mesh.name = 'decals-grime';
    mesh.castShadow = false;
    mesh.receiveShadow = false;
    meshes.push(mesh);
  }
  if (paint.length) {
    const material = new THREE.MeshToonMaterial({
      color: 0xffffff,
      map: atlas,
      // The paint finish's ramp where the map has one (E4's plant, E5's yard).
      gradientMap: map.finishes && map.finishes.get('paint') ? map.finishes.get('paint').ramp : map.materials.toon(P.hazardOrange).gradientMap,
      alphaTest: 0.5,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    });
    const mesh = new THREE.Mesh(mergeGeometries(paint), material);
    mesh.name = 'decals-paint';
    mesh.castShadow = false;
    mesh.receiveShadow = true;
    meshes.push(mesh);
  }
  for (const mesh of meshes) map.root.add(mesh);
  map.decalMeshes = meshes;
  return { atlas, meshes };
}

// ---------------------------------------------------------------------------
// The site tint
// ---------------------------------------------------------------------------

/** How close to a room's floor a solid's top has to be to be its floor. */
const FLOOR_TOLERANCE = 0.05;

/** The tint's colour: white pulled toward hazard orange by the strength. */
export function siteTintColor(strength = CONFIG.map.marking.siteTintStrength) {
  return new THREE.Color(0xffffff).lerp(new THREE.Color(P.hazardOrange), strength);
}

/**
 * Tint the floor of every site's room (C7): one quad per floor plate
 * inside the room's rectangle, clipped to it, `D.lift` proud of the
 * plate - the plates rather than the rectangle, so a void in the deck (the
 * vault's hatch) is not a tinted plane hanging over the hall below. Merged
 * into one mesh, `map.siteTintMesh`, replacing the last; each site's
 * `tint` lists its quads for the checks. A multiply (as the grime decals,
 * `premultipliedAlpha` and all), so the tint is as dark as the floor it
 * lies on and a room's pool is still its lamps'.
 *
 * @param {import('./mapkit.js').GameMap} map
 */
export function bakeSiteTints(map) {
  if (map.siteTintMesh) {
    map.root.remove(map.siteTintMesh);
    map.siteTintMesh.geometry.dispose();
    map.siteTintMesh.material.dispose();
    map.siteTintMesh = null;
  }
  const parts = [];
  for (const site of map.sites) {
    site.tint = [];
    const room = site.room;
    if (!room) continue;
    for (const box of map.collision.boxes) {
      if (!box.solid || Math.abs(box.max.y - room.floorY) > FLOOR_TOLERANCE) continue;
      const x0 = Math.max(box.min.x, room.min.x);
      const x1 = Math.min(box.max.x, room.max.x);
      const z0 = Math.max(box.min.z, room.min.z);
      const z1 = Math.min(box.max.z, room.max.z);
      if (x1 - x0 < 0.05 || z1 - z0 < 0.05) continue;
      const quad = { x0, z0, x1, z1, y: box.max.y };
      site.tint.push(quad);
      const geometry = new THREE.PlaneGeometry(x1 - x0, z1 - z0);
      geometry.rotateX(-Math.PI / 2);
      geometry.translate((x0 + x1) / 2, box.max.y + D.lift, (z0 + z1) / 2);
      parts.push(geometry);
    }
  }
  if (!parts.length) return null;
  const material = new THREE.MeshBasicMaterial({
    color: siteTintColor(),
    blending: THREE.MultiplyBlending,
    premultipliedAlpha: true,
    transparent: true,
    depthWrite: false,
    fog: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  });
  const mesh = new THREE.Mesh(mergeGeometries(parts), material);
  mesh.name = 'site-tints';
  mesh.castShadow = false;
  mesh.receiveShadow = false;
  map.root.add(mesh);
  map.siteTintMesh = mesh;
  return mesh;
}
