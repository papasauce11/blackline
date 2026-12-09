/**
 * BLACKLINE — config.js
 *
 * Single source of truth for every tuning number in the game.
 * This module imports NOTHING (Section 3.1 layering rule).
 *
 * Rules enforced here:
 *  - No magic numbers anywhere else in src/. If a number matters, it lives here.
 *  - Math.random() must not appear anywhere in src/. All randomness goes
 *    through the seeded `rng` exported below (Section 2, Section 15).
 *
 * Section references in comments point at BLACKLINE_SPEC.md.
 */

// ---------------------------------------------------------------------------
// Debug gate (Section 17.1, amended - 20.12, C1). The F3 overlay, the F4
// panel and every test-mode key are inert unless `SETTINGS.debug` is true.
// It is OFF by default - a playtest build is what you get by opening the
// page - and `?debug=1` on the URL or the settings menu's "debug tooling"
// row turns it on. The live value is `SETTINGS.debug`, below with the other
// settings; `CONFIG.settings.defaults.debug` is only its seed. The AUTO
// suite turns it on for the length of a run (`ui/autosuite.js`), so the
// harness works whichever way the page was opened.
// ---------------------------------------------------------------------------

/** Does this URL query ask for the debug tooling? `?debug=1` or `debug=true`. */
export function debugRequested(search) {
  const query = typeof search === 'string' ? search : '';
  return /(?:^|[?&])debug=(?:1|true)(?:&|$)/.test(query);
}

// ---------------------------------------------------------------------------
// Seeded PRNG (Section 2, Section 15)
//
// mulberry32, and **two streams off one seed** (H27). `rng` is the simulation's
// and is the one the F3 overlay counts; `lookRng` is presentation's, and
// `systems/effects.js` is its only caller.
//
// Why there are two. Until H27 there was one, and `effects.sparks()` drew three
// numbers per particle from it with a particle count the quality preset scales
// - so `?quality=low` lit two sparks where `medium` lit five, took 6 draws
// where medium took 15, and every simulation draw after the first impact came
// out different. H24 measured it: the next burst pause the Warden would draw
// was 0.3745 at medium and 0.3492 at low, off the same impact. That made the
// quality setting a thing that changes the game rather than how it looks, made
// `?seed=N` reproduce a match only at the level it was recorded at, and would
// have made H13's replays wrong by construction.
//
// Splitting the stream is the fix that also covers the effect nobody has
// written yet: presentation cannot reach the simulation's draws because it is
// not drawing from them. The alternative considered was to draw the full
// unscaled count and light only some of them, which keeps one stream and fixes
// the level dependence, but leaves every future presentation draw one careless
// edit away from the same bug.
//
// Both streams are seeded from the match seed in one place - `rng.reseed()`,
// called once per match from `initMatch` - so a seed still reproduces a match
// exactly, which is what Section 16 check 28 promises. The look stream is
// salted so the two never hand out the same sequence.
// ---------------------------------------------------------------------------

const MULBERRY_INC = 0x6d2b79f5;
const MULBERRY_DIV = 4294967296;
const DEFAULT_SEED = 0x424c4b4c; // "BLKL"
/** Keeps the look stream from being the simulation's stream over again. */
const LOOK_SALT = 0x9e3779b9;

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a = (a + MULBERRY_INC) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / MULBERRY_DIV;
  };
}

const rngState = {
  seed: DEFAULT_SEED,
  next: mulberry32(DEFAULT_SEED),
  calls: 0,
  drawn: 0,
};

const lookState = {
  next: mulberry32((DEFAULT_SEED ^ LOOK_SALT) >>> 0),
  calls: 0,
  drawn: 0,
};

/**
 * The derived helpers, over whichever state is handed in. Both streams get the
 * same surface from one definition, so `lookRng.unit()` cannot drift from
 * `rng.unit()` and a caller moved from one to the other needs no rewriting.
 *
 * @param {{next: () => number, calls: number, drawn: number}} state
 */
function streamOver(state) {
  const stream = {
    /** How many values have been drawn. Determinism canary. */
    get calls() {
      return state.calls;
    },

    /**
     * How many values have been drawn since the page loaded, across reseeds.
     *
     * `calls` is the match's count and is what makes it a canary - a reseed
     * zeroes it, so two matches from one seed can be compared draw for draw.
     * That is exactly what makes it unable to answer "how many numbers did
     * something other than this check draw while it ran" (H77): a check that
     * opens a match of its own reseeds in the middle of the span being
     * measured, and the count the question needs is the one no reseed touches.
     */
    get drawn() {
      return state.drawn;
    },

    /** Float in [0, 1). */
    next() {
      state.calls++;
      state.drawn++;
      return state.next();
    },

    /** Float in [min, max). */
    range(min, max) {
      return min + (max - min) * stream.next();
    },

    /** Integer in [min, max] inclusive. */
    int(min, max) {
      return min + Math.floor(stream.next() * (max - min + 1));
    },

    /** Uniform element from a non-empty array. */
    pick(array) {
      return array[Math.floor(stream.next() * array.length)];
    },

    /** True with probability p. */
    chance(p) {
      return stream.next() < p;
    },

    /** -1 or +1. */
    sign() {
      return stream.next() < 0.5 ? -1 : 1;
    },

    /** Float in [-1, 1). */
    unit() {
      return stream.next() * 2 - 1;
    },

    /**
     * Fisher-Yates shuffle, in place, using this stream.
     * Used for the randomised patrol circuit (Section 11).
     */
    shuffle(array) {
      for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(stream.next() * (i + 1));
        const tmp = array[i];
        array[i] = array[j];
        array[j] = tmp;
      }
      return array;
    },
  };
  return stream;
}

/** The simulation's stream, plus the two match-level members only it has. */
export const rng = streamOver(rngState);

/**
 * Re-seed **both** streams. Called once per match from initMatch(), and it is
 * deliberately the only way either is seeded: two reseed functions is one a
 * caller can forget, and a look stream nobody reseeded would hand every match
 * the same sparks (H27).
 *
 * `calls` is zeroed here and `drawn` deliberately is not: one is the match's
 * count and the other is the page's (H77).
 */
rng.reseed = function reseed(seed) {
  const s = (seed >>> 0) || DEFAULT_SEED;
  rngState.seed = s;
  rngState.next = mulberry32(s);
  rngState.calls = 0;
  lookState.next = mulberry32((s ^ LOOK_SALT) >>> 0);
  lookState.calls = 0;
  return s;
};

// Defined rather than written into an object literal, because a literal that
// spread the factory's result would copy `calls` as the number it was at that
// moment instead of the getter - which is exactly what the first draft of H27
// did, leaving `rng.calls` frozen at 0 and the F3 overlay's determinism canary
// reading zero draws for the life of the page.
Object.defineProperty(rng, 'seed', {
  /** Current seed, for the debug overlay and the scoreboard. */
  get() {
    return rngState.seed;
  },
  enumerable: true,
});

/**
 * Presentation's stream (H27). Sparks, smoke puffs, a footprint's yaw, a
 * ragdoll's tumble - anything whose draw count can depend on a quality preset
 * or on how many of something the renderer felt like drawing. Seeded from the
 * match seed by `rng.reseed`, so it is as reproducible as the simulation's and
 * as unable to disturb it.
 *
 * Layering: if a value drawn here ever decides something a player can lose to,
 * it belongs on `rng` instead. `the-quality-level-cannot-move-the-simulation`
 * is what notices.
 */
export const lookRng = streamOver(lookState);

/**
 * The seed `?seed=<n>` names in a query string, or null when it names none.
 * Split out of deriveSeed so tests/seeds.js can tell "no seed in the URL" from
 * "a seed of zero" without keeping a second copy of the pattern.
 */
export function seedInQuery(search) {
  const query = typeof search === 'string' ? search : '';
  const match = /(?:^|[?&])seed=(\d+)/.exec(query);
  return match ? parseInt(match[1], 10) >>> 0 : null;
}

/**
 * Derive a match seed. Prefers ?seed=<n> in the URL so a human can reproduce a
 * reported bug (Section 16 check 28), otherwise time-derived.
 * Deliberately not Math.random().
 */
export function deriveSeed(search) {
  const named = seedInQuery(search);
  return named === null ? Date.now() >>> 0 : named;
}

// ---------------------------------------------------------------------------
// CONFIG
// ---------------------------------------------------------------------------

export const CONFIG = {
  // -------------------------------------------------------------------------
  // Timing (Section 15: fixed timestep at 60Hz with an accumulator)
  // -------------------------------------------------------------------------
  time: {
    /** Fixed physics step. Never integrate with a raw frame delta. */
    fixedDt: 1 / 60,
    /** Frame deltas above this are clamped (tab-switch, breakpoint, GC hitch). */
    maxFrameDelta: 0.25,
    /** Hard cap on physics steps per frame. Prevents the spiral of death. */
    maxStepsPerFrame: 5,
    /** F4 "T" cycles through these (Section 17.1). */
    timeScaleCycle: [1, 0.25, 4],
  },

  // -------------------------------------------------------------------------
  // Renderer and art direction (Section 4, Section 4.1)
  // -------------------------------------------------------------------------
  render: {
    fov: 70,
    /**
     * The sprint kick (D90, Josh 2026-11-22: "about 4 degrees, eased over a
     * quarter second"): a body at a sprint widens the lens this many degrees
     * and gives them back, on top of the role's resting FOV (H9) and never on
     * top of an aim. `the-sprint-kick-widens-the-lens-by-four-degrees-and-gives-it-back`
     * holds it to 3..5, so a later tune cannot make it a lurch. Under
     * `SETTINGS.sprintFovKick`.
     */
    sprintFovKick: 4,
    /** Seconds the kick takes to come in, and to go out (D90). Wall clock, so a slow frame does not stretch it. */
    sprintFovEase: 0.25,
    near: 0.1,
    far: 160,
    /** Capped so integrated graphics are not asked to draw a 4K buffer. */
    maxPixelRatio: 1.75,
    antialias: true,
    /** Toon shading is destroyed by filmic tone mapping. Keep it off. */
    toneMappingExposure: 1.0,
    clearColor: 0x0a0d10,
    fogColor: 0x0a0d10,
    /** Exponential, low density (Section 4). */
    fogDensity: 0.018,
    /** Section 4.1: exactly one shadow-casting light, 1024x1024. */
    shadowMapSize: 1024,
    shadowBias: -0.0006,
    shadowNormalBias: 0.02,
    /**
     * Tight frustum fitted to the play area (Section 4.1). Sized to the v2 site
     * (80 x 65 exterior, 11m tall) rather than the building alone, or the
     * approach apron and the fire escape fall outside the shadow map.
     */
    shadowFrustum: { left: -52, right: 52, top: 46, bottom: -46, near: 1, far: 150 },
    /** Section 4: 4-step gradient map generated in code via DataTexture. */
    toonSteps: 4,
    /** Section 4: inverted-hull outline scale. */
    outlineScale: 1.03,
    /**
     * Post-processing (E6, D10): a bloom on the emissives and a vignette,
     * `SETTINGS.post` the switch (post.js). The bright pass keeps what is
     * over `bloomThreshold` of linear luma - the route-lit stages and the
     * lamp fixtures read 0.75-0.8 linear, a floor under a lamp 0.13 - and
     * the blur is `blurPasses` separable Gaussians at half size, added
     * back at `bloomStrength`. The vignette falls from nothing at
     * `vignetteInner` of the half-diagonal to `vignetteStrength` off at
     * `vignetteOuter`. `samples` is the scene target's multisampling, the
     * canvas's antialias carried over. Costs the same at every quality
     * level (D10), so the switch is the player's; the frame-budget check
     * on a real GPU is where the budget clause is answered. Argued under
     * D46.
     */
    post: {
      samples: 4,
      bloomThreshold: 0.5,
      bloomStrength: 0.8,
      blurPasses: 2,
      vignetteInner: 0.55,
      vignetteOuter: 1.25,
      vignetteStrength: 0.3,
    },
    /** The layer the feedback quad draws on, over the post-processed frame (E6). */
    overlayLayer: 1,
    /** The layer the x-ray's silhouettes are drawn from (M3): a body keeps layer 0 and gains this one while it is seen; the charge's marker has this one alone, so the main camera never draws it. */
    xrayLayer: 2,
  },

  // -------------------------------------------------------------------------
  // The real look's atmosphere (R3, D139, spec 20.37): fog, hard shadows,
  // filmic tone mapping and a grade, on while `look()` is `real` and gone,
  // value for value, in `classic` (lookatmos.js). Sponsor's brief: darker and
  // grittier, grime and fog and hard shadows, real in a fictional sense.
  //
  // Darker is a mood and not permission to hide (20.37): the route strips and
  // the vent mouths still have to read, which is why the key is raised as the
  // ambient is cut - the shadows get darker, the lit ground does not.
  // -------------------------------------------------------------------------
  lookAtmosphere: {
    /**
     * The shadow filter: `Basic` is one tap, a hard texel step. three r180 draws
     * `PCF` and `PCFSoft` the same edge, so the filter was never the lever (R3b).
     */
    shadowType: 'Basic',
    /**
     * The texel is the lever: the key's frustum is 104m x 92m, so a 1024 map is a
     * 0.1m texel and that is the edge's width. The real look's map is the live
     * preset's size times this, never over `shadowMapMax`.
     */
    shadowMapScale: 2,
    shadowMapMax: 4096,
    /** Filmic roll-off and desaturation: the grit Section 4 refused for the toon look and D139 retires for this one. */
    toneMapping: 'ACESFilmic',
    /** ACES takes about a third off a mid grey, so a little over 1 keeps the lit floor where the lamps left it. */
    exposure: 2.5,
    /**
     * Post's composite, after the filmic curve and in linear light. `saturation`
     * is the grime (a quarter of the colour gone), `contrast` a power about the
     * 18% grey (a line would crush the dark game to black), `lift` a hair of black so a shadow is dark and not a hole,
     * `shadowTint` the cool the darks lean to (it multiplies below `tintBelow`
     * linear luma), and `grain` the fine multiplicative noise - a fraction of
     * the pixel's own value, so it does not read in the darks where an additive
     * one would be a staircase.
     */
    grade: {
      saturation: 0.75,
      contrast: 1.1,
      lift: 0.002,
      shadowTint: [0.88, 0.97, 1.08],
      tintBelow: 0.08,
      grain: 0.05,
    },
    /**
     * The plant: a cold grey-green key, fog the colour of the concrete dust.
     * `fogDensity` is FogExp2's: a body 20m off is a third gone, 40m is nearly
     * the fog's own colour - felt, with the far side of a room still read.
     * `keyScale`, `hemisphereScale` and `fillScale` multiply the map's own
     * intensities, so the rig's balance (`maps/*data.js`) stays the map's.
     *
     * D141 option 2 (R14): lighter, the plant's shot frames (the mean of the
     * five eyes of `npm run shot`) from 24.1 to about 33 of 255, which is
     * D141's 30-35, and the stand eye of the R3 check from 10.35 to 22.2, from
     * the fill alone - the key, the exposure and the grade's lift are the hard
     * edge and the dark, and stay. The map's own ambient is small beside its
     * lamps (a 0.25 hemisphere and a 0.21 fill against lamps of 26), so the
     * scales are large, and the lift is not proportional to them (4.5 and 6.0
     * gave only 27.2): 0.45 and 0.6 became 12 and 16.
     */
    plant: {
      fogColor: 0x141a18,
      fogDensity: 0.035,
      background: 0x141a18,
      keyColor: 0xa4bdb0,
      keyScale: 1.25,
      hemisphereScale: 12,
      fillScale: 16,
      /**
       * R10d: the lamps in the real look, over the map's own. The ambient is
       * lifted (D141) and the vault's one lamp is a fifth of a pendant, so in
       * real it added 1.2 of luma over an ambient 6.8 and the loading bay 5.2:
       * `lit-pools-and-dark-gaps-are-actually-contrasty` wants every pool to
       * out-light the sky it stands in, and the vault to stay the darkest room.
       * The ambient is not touched (R14's 30-35 stands).
       *
       * A lamp scaled up by intensity alone widens its pool as much as it
       * brightens it, and the bays' scale 3 lit a route's surround as much as
       * its strip (`every-route-reads-lit-from-its-foot`, lip-bay 0.45). So the
       * reach is cut too: `pointDistanceScale` over the lamp's classic 18m, and
       * per tag where a lamp lights something it should not. The bay's one lamp
       * that carries the pool is the exception that needed the third lever: its
       * floor is farther from it (6.3m) than the walls the strip stands on, which
       * are nearer, so it takes no fall-off at all (`pointDecayByTag`, three's
       * 0 is a flat lamp to its reach) and a tenth of the intensity; the first
       * bay lamp lights the fire escape's first flight and is raised for that.
       * The plant's real shot mean stays 30-35 (31.5; 32.8 with the lamps as
       * the map has them).
       */
      pointScale: 1,
      pointScaleByTag: {
        'vault-1': 4.4,
        'bay-1': 8, 'bay-2': 0.1, 'bay-3': 1,
        'hall-1': 1, 'hall-2': 2.3, 'hall-3': 1, 'hall-4': 2.3, 'hall-site-a': 2.3,
      },
      pointDistanceScale: 0.6,
      pointDistanceScaleByTag: { 'bay-1': 0.7, 'hall-1': 0.5, 'hall-3': 0.5 },
      pointDecayByTag: { 'bay-2': 0 },
    },
    /**
     * The yard: floodlit from masts, so the key keeps the floodlights' warm
     * (D4, D146: believable - the yard is lit by lamps, not by a moon; the fog
     * and the grade stay the night's). The sky's fill is cut harder because the
     * masts, not the sky, are what light a site, and R10d raises the masts: with
     * every lamp off a site read 6.8-7.6, over a third of the brightest pool, so
     * the ambient is lowered and the pools lifted until it is night between them.
     */
    yard: {
      fogColor: 0x0f1521,
      fogDensity: 0.03,
      background: 0x0f1521,
      keyColor: 0xffe6bd,
      keyScale: 1.3,
      hemisphereScale: 0.35,
      fillScale: 0.4,
      pointScale: 1.8,
      pointDistanceScale: 0.7,
      /**
       * R10-list, the corrugation under its floodlight (D146): bay A's lane
       * row, the face `the-yard-is-corrugated-wet-and-numbered` reads, stands
       * 11.6m from bay A's mast and the 0.7 reach (12.6m) left it at the
       * window's very edge - the face read luma 7.8, grime 0.58 against a
       * bound of 1.0, darkens 0.5 against 2.0, the sky's ambient and not a
       * floodlight. The rule is the game's (a container under a lamp shows its
       * corrugation) and the look meets it: this one mast keeps 0.9 of its
       * classic reach (16.2m: grime 2.1, darkens 6.4, luma 15), the other
       * three stay at 0.7. Nothing on a classic page moves.
       */
      pointDistanceScaleByTag: { 'bay-a': 0.9 },
    },
  },

  // -------------------------------------------------------------------------
  // The real look's surfaces (R4, R5, D139, D142, spec 20.37)
  //
  // A finish (`map.finishes`, E4) is a toon ramp and a procedural grime; under
  // `real` the grime's `map` is swapped for a CC0 colour map and a normal map
  // through the same world-projected UVs, so a 38m slab and a 1.5m crate still
  // wear one grain (maptextures.js). The ramp is untouched: the Section 4 read
  // is the ramp's. A toon material has no roughness input, so the roughness
  // maps stay on disk (preloaded, in the manifest) and are not read.
  // -------------------------------------------------------------------------
  lookTextures: {
    /** Each file set: a colour map and a normal map, manifest paths. */
    sets: {
      damagedConcrete: {
        colour: 'assets/textures/damaged_concrete_floor/damaged_concrete_floor_diff_1k.jpg',
        normal: 'assets/textures/damaged_concrete_floor/damaged_concrete_floor_nor_gl_1k.jpg',
      },
      paintedConcrete: {
        colour: 'assets/textures/painted_concrete_02/painted_concrete_02_diff_1k.jpg',
        normal: 'assets/textures/painted_concrete_02/painted_concrete_02_nor_gl_1k.jpg',
      },
      rustyGrate: {
        colour: 'assets/textures/metal_grate_rusty/metal_grate_rusty_diff_1k.jpg',
        normal: 'assets/textures/metal_grate_rusty/metal_grate_rusty_nor_gl_1k.jpg',
      },
      corrugatedSteel: {
        colour: 'assets/textures/CorrugatedSteel005/CorrugatedSteel005_1K-JPG_Color.jpg',
        normal: 'assets/textures/CorrugatedSteel005/CorrugatedSteel005_1K-JPG_NormalGL.jpg',
      },
      asphalt: {
        colour: 'assets/textures/Asphalt015/Asphalt015_1K-JPG_Color.jpg',
        normal: 'assets/textures/Asphalt015/Asphalt015_1K-JPG_NormalGL.jpg',
      },
    },
    /**
     * Per map, per finish: the set and `tile`, the metres one repeat covers
     * (the finish's own `grime.tile` is 6, 3, 2.4 and 8 - these are the
     * photographs' real scale: a Poly Haven sheet is 4 to 4.5m, a tread plate
     * is 0.5m). A finish with no row (glass) keeps its grime. `byPalette`
     * overrides by palette name where one finish is two surfaces the finishes
     * cannot tell apart: the plant's `concrete` is the floors and roofs when
     * the colour is `concreteDark` and the walls when it is `concrete`, and a
     * second material is cheaper than reading a face's orientation.
     * The yard's `paint` is the plant's steel, so it shares the rusty grate.
     */
    maps: {
      plant: {
        concrete: { set: 'paintedConcrete', tile: 4, byPalette: { concreteDark: { set: 'damagedConcrete', tile: 4.5 } } },
        paint: { set: 'rustyGrate', tile: 0.5 },
      },
      yard: {
        corrugated: { set: 'corrugatedSteel', tile: 2 },
        wet: { set: 'asphalt', tile: 3 },
        paint: { set: 'rustyGrate', tile: 0.5 },
      },
    },
    /** The normal map's strength: a grain on the ramp's bands, not a new light, so well under 1. */
    normalScale: 0.35,
    /**
     * The colour map is multiplied into the palette colour, and a photograph's
     * mean is not the grime's (a wet asphalt's is a fifth of it). Each material's
     * colour is scaled so the mean of colour map x colour equals the grime's -
     * the surface is no darker and no brighter than classic's on average, and
     * the detail is the texture's. `tint` is how much of the photograph's hue
     * survives (0 keeps the palette's, 1 is the rust's orange): a duct stays a
     * cool grey with rust in it. `maxGain` is a ceiling and not the working gain: the
     * dark photographs (the damaged floor, a fifth of the grime's mean) need about 10, and a
     * ceiling under that (it was 4) leaves the surface darker than classic, which flattened the
     * lit/shadow step and the vent mouths' surround; the albedo is also held at or under 1 at the map's
     * brightest cell, so nothing is brighter than paint could be.
     */
    tint: 0.35,
    maxGain: 16,
    /**
     * R14, a styling detail (the lead's, provisional): a box's colour scaled
     * under `real`, by map and tag, for the one surface a vent mouth is read
     * against. The plant's north duct opens off the top of the route crate
     * `stack-hall-mid`, so that crate is the mouth's whole surround; at D141's
     * lighter fill its photograph-gained yellow reads 130 where classic's is 65,
     * and the duct (214) sits 0.24 from it. 0.12 brings the surround to 89 and the
     * duct to 0.41, the crate a dark olive that still reads as a lit route stage
     * by its own emissive. Classic is untouched (the crate's materials are put back).
     */
    dim: { plant: { 'stack-hall-mid': 0.12 } },
    /** Anisotropic filtering asked for, clamped to the GPU's: a floor seen at a grazing angle. */
    anisotropy: 8,
  },

  // -------------------------------------------------------------------------
  // What a real page may download (R19)
  //
  // Per map, in bytes, on a fresh real page (tests/assetmanifest.js reads
  // Resource Timing for every `assets/` request). Each bound is the total
  // rounded up to the next MiB, plus one MiB for R15-R17, which fetch
  // nothing (they are procedural). A figure past it is a file added to the
  // dressing, and the number to argue with before the bound is raised.
  //   R19 measured (cloud, d3e2223) 22212696 bytes in 35 files on either
  //   map: each fetched the other's photographs and a barrel nothing draws.
  //   R20 narrowed the page to the figures, the font and the booted map's
  //   own surfaces and props, so the two now differ. Set from the manifest's
  //   sizes of the files each fetches (the cloud's re-reading is the
  //   lead's): plant 12590106 bytes in 21 files (its three surface sets, the
  //   crate and the cabinet) = 12.01 MiB, ceil + 1 = 14 MiB; yard 13863782
  //   in 16 files (its three sets and the crate) = 13.22 MiB, ceil + 1 =
  //   15 MiB. Classic reads 0.
  // -------------------------------------------------------------------------
  assets: {
    realPageBytes: { plant: 14680064, yard: 15728640 },
  },

  // -------------------------------------------------------------------------
  // The real look's figures (R1a, D139, P27)
  //
  // Nothing here moves a simulation number: the figure is a picture on the
  // Shade's root, its clips stepped by the frame and never by the fixed step
  // (entities/rigfigure.js, entities/shaderig.js).
  // -------------------------------------------------------------------------
  look: {
    /**
     * The one font (R7, D142 point 3): Big Shoulders Stencil, a variable TTF
     * (wght 100-900, opsz), loaded as a FontFace under `real` only. The stack
     * keeps classic's monospace behind it, so a face that fails to load, or a
     * glyph it lacks (the menu's arrows), falls to what the page drew before.
     * The weights are per role because the face is condensed: a stencil at 300
     * breaks its bridges up at 10-11px, so the small labels and body text sit
     * at `body` (500, the lightest that reads at that size) and only the
     * headings and the big numerals - the title, the timer, the ammo, the
     * countdown - take `heading` (800), where the size can carry the weight.
     */
    font: {
      path: 'assets/fonts/BigShouldersStencil.ttf',
      family: 'Big Shoulders Stencil',
      fallback: 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace',
      heading: 800,
      body: 500,
    },
    /**
     * The ragdoll's limbs on the rigged figures' bones (R13): which bone of the mannequin trails
     * for each procedural limb group `ragdolllimbs.js` writes. The Shade's; the Warden's own map is
     * `realWarden.ragdollBones`. The side is read off the file, not the name: the model faces +Z, so its
     * `_l` bones sit at +x, and the rig's half turn onto the mesh's -Z puts them at the mesh's
     * -x, which is where the procedural `armL` and `legL` hang.
     */
    ragdollBones: { head: 'Head', armL: 'upperarm_l', armR: 'upperarm_r', legL: 'thigh_l', legR: 'thigh_r' },
    realShade: {
      /**
       * The manifest path of the rigged model, or null: with null nothing
       * attaches and the real look still draws the procedural Shade. R1b names
       * Quaternius's female mannequin (D142: the base bodies are anatomical and unclothed; the mannequin, provisional, Josh may swap it):
       * 65 bones, no animations.
       */
      model: 'assets/models/quaternius-mannequin-female.glb',
      /**
       * The clips file: no mesh, the body's own skeleton as a node tree and 27
       * clips, bound to the body by bone name. null takes the body's own.
       */
      clips: 'assets/models/quaternius-clips.glb',
      /** The capsule's standing height (`shade.standHeight`), which the skinned bounds are scaled to; a check holds the two together. */
      height: 1.85,
      /** Seconds one clip crossfades into the next. */
      fadeSeconds: 0.2,
      /** Seconds the landing clip is held after the fall ends, before the ground's own state takes over. */
      landSeconds: 0.45,
      /** Seconds a flinch fades in over the state's clip and out again (R1d); the clip's own length is Hit_Chest's 0.33s. */
      flinchFade: 0.08,
      /** Metres the inverted-hull outline stands off the skinned body, along the normal after skinning: `FIGURE.outline`'s width, 4mm. */
      outlineWidth: 0.004,
      /**
       * The state to the clip it plays, every name read off the clips file
       * (R1b; `createRigFigure` throws on a name the file does not hold, so a
       * wrong one is a red boot and never a T-pose). A string is a looping
       * clip; `{ clip, loop: false, clamp: true }` plays once and holds its
       * last pose. `fallback` stands in for any state with no row.
       *
       * The free pack is short of climbing, so **stand-ins**: `vault`,
       * `mantle` and `pullup` play `ClimbUp_1m`, from its start on the pull-up;
       * `grab` and `hang` play `Idle_Loop`, a straight body that `rigreach.js`
       * hangs from the lip (its first frame leaned the head into the wall, R12).
       * `walk` is the jog, because `walkSpeed` is 3.5m/s; `Walk_Loop` is in
       * the file for a slower gait nobody asks for yet. `slide` is
       * `Slide_Loop` alone: `Slide_Start` and `Slide_Exit` need the edges the
       * state machine does not give a picture. R1d: `interact` is the plant's
       * hold (the Shade plants, the Warden defuses; `rigcues.js` says when) and
       * `hit` is played once over whatever plays when she takes damage.
       */
      clipMap: {
        idle: 'Idle_Loop',
        walk: 'Jog_Fwd_Loop',
        sprint: 'Sprint_Loop',
        crouch: 'Crouch_Idle_Loop',
        crouchWalk: 'Crouch_Fwd_Loop',
        jump: { clip: 'Jump_Start', loop: false, clamp: true },
        fall: 'Jump_Loop',
        land: { clip: 'Jump_Land', loop: false, clamp: true },
        slide: 'Slide_Loop',
        vault: { clip: 'ClimbUp_1m', loop: false, clamp: true },
        mantle: { clip: 'ClimbUp_1m', loop: false, clamp: true },
        grab: 'Idle_Loop',
        hang: 'Idle_Loop',
        pullup: { clip: 'ClimbUp_1m', loop: false, clamp: true },
        death: { clip: 'Death01', loop: false, clamp: true },
        hit: { clip: 'Hit_Chest', loop: false, clamp: true },
        interact: 'Fixing_Kneeling',
        fallback: 'Idle_Loop',
      },
      /**
       * Feet that do not skate: a locomotion clip plays at the Shade's
       * horizontal speed over the speed the clip was made at, clamped. Each
       * natural speed is a first guess (metres a second the clip's stride
       * covers at timeScale 1) for a person to tune by eye; the jog, sprint
       * and crouch-walk it is paired with run at 3.5, 6.5 and 1.6.
       */
      locomotion: {
        speeds: { Walk_Loop: 1.4, Jog_Fwd_Loop: 3.4, Sprint_Loop: 6.2, Crouch_Fwd_Loop: 1.3 },
        minScale: 0.6,
        maxScale: 1.6,
      },
      /**
       * The body turns to face where it moves (presentation only: the
       * capsule's `yaw`, camera-locked, is untouched). The free clips have no
       * strafe or backward cycle, so a sideways or backward move with a
       * forward cycle would read as fake; the rig turns instead, and a
       * backward step turns it round.
       */
      turn: {
        /** The fastest the rig turns, radians a second; nearer its target it eases (rate x the angle left). */
        rate: 12,
        /** Horizontal metres a second below which the rig faces where the mesh does. */
        minSpeed: 0.5,
        /**
         * At rest the camera's turn does not carry the body (R1d): it keeps its world
         * facing and then eases round at `rate`. A flick that leaves it within this many
         * radians of the camera is held where it stands and the body does not follow.
         */
        restDead: 0.35,
        /** Metres in one frame past which a move is a respawn and not a walk: the yaw it carries is not the camera's turn. */
        teleport: 0.5,
        /** The rig's yaw on the mesh at rest: the model faces +Z and the Shade's forward is -Z (the file's ball_l sits 0.14m in front of foot_l, in +z). */
        facing: Math.PI,
      },
      /**
       * The hood on the figure's head bone (R1c, `entities/headgear.js`). The
       * fit is measured, not written here: at attach the head's width and
       * crown are read off the skinned vertices the bone owns, the hood's own
       * geometry is scaled to `fit` times that width, and its crown set `lift`
       * metres above the skull's top (R1d: the first fit scaled by the bone's
       * height, which runs into the neck, and came out twice the head). These
       * are the trims on that fit: `offset` in metres at the procedural scale (x to the character's
       * left, y up, z along the model's forward), `rotation` the hood's whole
       * orientation in the model's frame as Euler x, y, z (the mannequin faces
       * +Z and the hood's opening is its -Z, so a half turn), `scale` a
       * multiplier on the measured one.
       */
      headgear: { bone: 'Head', offset: { x: 0, y: 0, z: 0 }, rotation: { x: 0, y: Math.PI, z: 0 }, scale: 1, fit: 1.2, lift: 0.03 },
      /**
       * Climb IK (R12, `entities/rigreach.js`): her hands on the lip through the grab,
       * the hang and the pull-up. The lip point is where the probe met the face at the
       * lip's height; the two palms sit `spread` either side of it along the edge and
       * `inset` onto the top, and the wrist is set back from each palm along the
       * fingers (`finger`: the horizontal share toward the wall, and the share up), by
       * `palm` of the hand's measured length (wrist to the middle knuckle), so the
       * palm and not the wrist is on the edge. `pole` bends the elbows: `back` away
       * from the wall, `out` away from the body's middle, `down` below the arm's line.
       * `stretch` is the share of full reach a too-far target is clamped to, so the
       * arm points straight at it and never locks. `ease` is the seconds the weight
       * takes to go 0 to 1 and back; `letGo` is the metres of overreach (the wrist target
       * past the arm's full stretch) the hands let go over, as a pull-up carries the
       * shoulders up past the lip. Presentation only: no body number reads any of it.
       */
      reach: {
        spread: 0.18,
        inset: 0.05,
        palm: 0.6,
        finger: { over: 1, up: 0.6 },
        pole: { back: 0.6, out: 0.8, down: 0.2 },
        stretch: 0.995,
        /** Metres the drawn rig may rise, by the IK weight, when the arms are short of the lip: the arms at full reach set the lift, this caps it. */
        lift: 0.35,
        ease: 0.08,
        letGo: 0.15,
        /**
         * The hold-off: the drawn body (each bone's flesh, measured off the skinned mesh)
         * is moved out of the solid it climbs, back from the face or up over the top,
         * whichever is shorter, to `margin` metres clear; never more than `most` metres.
         * Josh, 2026-12-07, on R12's frames: "the body is inside the crate".
         */
        hold: { margin: 0.02, most: 0.6, swing: 1.2, steps: 12 },
      },
    },
    /**
     * The Warden's twin of `realShade` (R2a, D139, D140, P27): the rigged
     * figure under the Warden's root, a rifle of its own (wardenmesh.js's
     * `buildRifle`; the classic Warden's merged one is never touched) carried
     * on its hand bone, and the muzzle flash drawn at that rifle's muzzle. With
     * `model` null the real look draws the procedural Warden, rifle and all,
     * as it always did.
     *
     * R2b (D142) names the files: the body, the clips (a file of their own,
     * the same skeleton's node tree, bound by bone name) and the rifle.
     * **The body is the lead's provisional pick** (Quaternius's male mannequin, no
     * textures: it takes the Warden's orange as a tint); Josh may swap it.
     */
    realWarden: {
      model: 'assets/models/quaternius-mannequin-male.glb',
      clips: 'assets/models/quaternius-clips.glb',
      /** Seconds a flinch fades in and out over the state's clip (R1d); Hit_Knockback is 0.83s. */
      flinchFade: 0.08,
      /** The capsule's standing height (`warden.standHeight`); a check holds the two together. */
      height: 1.95,
      fadeSeconds: 0.2,
      /** Metres the hull stands off the skinned body: `WARDEN_FIGURE.outline`, 6mm, as the procedural Warden's. */
      outlineWidth: 0.006,
      /**
       * The bone the rifle is carried on, and where the rifle sits on it: the
       * rifle's own frame (origin at the right hand, z along the barrel,
       * `buildRifle`) in the bone's frame, `rotation` as Euler x, y, z in
       * radians. **R2b tunes both against the real file** - a bone's axes are
       * the rig's to say, and these are a guess that puts the barrel along the
       * UE-style hand bone's x axis. The rifle keeps its metres: the bone's
       * world scale is divided out when it is lifted on. `rifleOffset` and
       * `rifleRotation` are the PROCEDURAL rifle's seat (the synthetic figure
       * R2a's check poses); the file's rifle sits by `rifle` below.
       */
      handBone: 'hand_r',
      /**
       * The ragdoll's limbs on his bones (R13), sides crossed: his file (the male mannequin) faces the
       * mesh's -Z as it is, and its `_l` bones hang at +x, so the bone that sits where the procedural
       * `armL` and `legL` do (-x) is the `_r` one. A map by name would turn the opposite limb.
       */
      ragdollBones: { head: 'Head', armL: 'upperarm_r', armR: 'upperarm_l', legL: 'thigh_r', legR: 'thigh_l' },
      rifleOffset: { x: 0, y: 0, z: 0 },
      rifleRotation: { x: 0, y: Math.PI / 2, z: 0 },
      /**
       * The file's rifle (R2b): Quaternius's AssaultRifle_1, whose barrel runs
       * along the model's +x (raw bounds x -0.188..2.917, 3.1 long) and whose
       * 1,256 triangles are four flat colours. `length` is metres butt to
       * muzzle (about 0.95: a rifle in a 1.95m figure's hands). `grip` is the
       * pistol grip's middle in the model's own units - the point the hand
       * holds. `offset` and `rotation` seat it on `hand_r`, in the bone's frame
       * in the model's units (the bone's y runs wrist to fingers, its z is up
       * in the aim pose, x to the character's left): the rifle's z (the barrel)
       * on the bone's y and its y (up) on the bone's z, which the free clips'
       * two-handed pistol grip (Pistol_Aim_Neutral: the hand's y is the
       * character's forward, 11 degrees up) points where the sights are. The
       * offset is the palm's middle, 0.06 along the hand. **Provisional until
       * Josh has seen it in a frame.**
       */
      rifle: {
        model: 'assets/models/quaternius-rifle.glb',
        length: 0.95,
        grip: { x: 0.85, y: 0.15, z: 0 },
        offset: { x: 0, y: 0.06, z: 0 },
        rotation: { x: -Math.PI / 2, y: 0, z: Math.PI },
        outlineWidth: 0.004,
      },
      /** Metres a check allows between the flash's lamp and the rifle's muzzle in the real look. */
      flashTolerance: 0.15,
      /**
       * The helmet and visor on the figure's head bone (R1c): the Shade's twin,
       * fitted the same way (width and crown, so the old -2cm trim for the
       * skull box's centre is gone).
       */
      headgear: { bone: 'Head', offset: { x: 0, y: 0, z: 0 }, rotation: { x: 0, y: Math.PI, z: 0 }, scale: 1, fit: 1.2, lift: 0.03 },
      /**
       * A locomotion clip's own pace, metres a second (R2b): the playback rate
       * is the Warden's ground speed over this, clamped to `timeScaleClamp`.
       * Walk_Loop 1.4, Jog_Fwd_Loop 3.4 and Sprint_Loop 6.2 are the free
       * library's, measured by the lead; a clip not listed plays at 1.
       */
      naturalSpeed: { Walk_Loop: 1.4, Jog_Fwd_Loop: 3.4, Sprint_Loop: 6.2 },
      timeScaleClamp: { min: 0.6, max: 1.6 },
      /**
       * The state to the clip it plays, every name confirmed against the real
       * clips file (R2b). `createRigFigure` throws on a name the file does not
       * hold, so a wrong one is a red boot and never a T-pose. `walk` is the
       * Warden's walking band (up to `warden.walkSpeed` + 0.4, 3.4 m/s): a
       * jog, so Jog_Fwd_Loop, whose own pace (3.4) is hers (Walk_Loop's 1.4
       * would be played at the clamp's 1.6 and still skate). `aim` is the
       * sights up (`ads`): Pistol_Aim_Neutral, and Pistol_Aim_Up/Down by pitch
       * are left out because the clip does not blend by pitch and a swap at a
       * threshold would pop. `stunned` is the taser's reeling, Hit_Chest.
       * `death` is also what a ragdolled body names (the ragdoll moves the
       * procedural limbs, which the look hides). The Warden has no reload or
       * search state of her own (the clock is `combat`'s), so Pistol_Reload
       * and a search jog have no row: a state with no clip plays `fallback`.
       */
      clipMap: {
        idle: 'Pistol_Idle_Loop',
        walk: 'Jog_Fwd_Loop',
        sprint: 'Sprint_Loop',
        aim: 'Pistol_Aim_Neutral',
        fall: 'Jump_Loop',
        stunned: { clip: 'Hit_Chest', loop: false, clamp: true },
        // R1d: combat's reload clock (1.67s of clip against reloadTime 2.2: the last pose holds), and the flinch played once over any state.
        reload: { clip: 'Pistol_Reload', loop: false, clamp: true },
        // R1e: the defuse, the kneel the Shade's plant plays.
        defuse: 'Fixing_Kneeling',
        hit: { clip: 'Hit_Knockback', loop: false, clamp: true },
        death: { clip: 'Death01', loop: false, clamp: true },
        fallback: 'Pistol_Idle_Loop',
      },
    },
  },

  // -------------------------------------------------------------------------
  // Quality presets (H10). The five things that cost a frame, three settings
  // of them, and the numbers the probe picks a setting from.
  //
  // `medium` is exactly what the game drew before there were presets, and must
  // stay so: every reading on record was taken at these numbers - the
  // 92-viewpoint sweep, the thirteen pixel-reading test modules, every
  // screenshot. `the-medium-preset-is-what-the-game-drew-before-there-were-presets`
  // pins each one to the constant it came from, the discipline H9 used to keep
  // `fovShade` at `render.fov`.
  //
  // `resolutionScale` multiplies `devicePixelRatio` and `maxPixelRatio` still
  // caps the product, so on a 2x display `high` asks for the same pixels as
  // `medium`: 2 x 1.25 and 2 x 1 both land on 1.75. Said plainly, and asserted,
  // rather than left as a row that quietly does nothing.
  //
  // What each level does with them is `quality.js`; the switch is
  // `SETTINGS.quality`, and `?quality=` pins a page load over it.
  // -------------------------------------------------------------------------
  quality: {
    presets: {
      /** The level that stops paying: no post, no outlines, a third of the sparks. */
      low: {
        shadowMapSize: 512,
        resolutionScale: 0.7,
        particleScale: 0.35,
        outlines: false,
        post: false,
      },
      /** The shipped picture. Every number here is the constant it came from. */
      medium: {
        shadowMapSize: 1024,
        resolutionScale: 1,
        particleScale: 1,
        outlines: true,
        post: true,
      },
      /** A sharper shadow and a supersampled frame, where the cap leaves room. */
      high: {
        shadowMapSize: 2048,
        resolutionScale: 1.25,
        particleScale: 1,
        outlines: true,
        post: true,
      },
    },
    /**
     * What `auto` measures. The probe watches frames the game was drawing
     * anyway, so none of this costs a draw.
     */
    probe: {
      /**
       * Frames discarded before the first sample. The first draws of a view
       * this renderer has not seen compile shaders - tens of seconds headless -
       * and a machine judged by its compile is judged wrongly.
       */
      warmFrames: 10,
      /** Samples before a pick is allowed: one frame is not a machine. */
      minFrames: 8,
      /**
       * The ceiling, under the 60 warm-up frames the headless runner drives, so
       * the pick is in the run's record by the time the first check runs.
       */
      maxFrames: 40,
      /** ...or two seconds of measured frame cost, whichever comes first. */
      budgetMs: 2000,
      /**
       * Of the CPU's share of the frame budget - `performance.frameBudgetMs`
       * times `cpuBudgetFraction`, 8.33ms - because what the probe samples is a
       * CPU reading and that is the budget a CPU reading is judged against.
       * Under half of it, this machine affords `high`.
       */
      highFraction: 0.5,
      /** Within it, `medium`. Over it, `low`. */
      mediumFraction: 1.0,
    },
  },

  // -------------------------------------------------------------------------
  // Palette (Section 4). Faction teal / hazard orange / concrete grey.
  //
  // The material language (B6, Section 5 amended): concrete is structure you
  // do not pass through - walls, floors, the deck, the ground. Metal is what
  // you pass through or climb - ducts in galvanised sheet, gantries, lips and
  // the fire escape in gunmetal. A duct says it is passable by being visibly
  // not the wall it goes through; nothing is painted on it to say so.
  // -------------------------------------------------------------------------
  palette: {
    shadeTeal: 0x2fd6c3,
    shadeCharcoal: 0x232a30,
    wardenOrange: 0xf07a25,
    wardenGunmetal: 0x4a5158,
    /** Blued steel (E2): the Warden's rifle and visor, darker than the gunmetal so the weapon reads against the vest. */
    wardenSteel: 0x1b1e21,
    concrete: 0x6b7076,
    concreteDark: 0x3d4247,
    /** Galvanised sheet: the ducts. Light and cool against every concrete. */
    ductMetal: 0xc6d0d6,
    hazardOrange: 0xf28c1a,
    hazardStripe: 0x1c1f22,
    signageTeal: 0x2fd6c3,
    outline: 0x08090b,
    ambientSky: 0x33414d,
    ambientGround: 0x14181c,
    lightWarm: 0xffe6bd,
    lightCool: 0xbfd9ff,
    brokenGlass: 0x191c1f,
    /** Glazing (D3): the walkway's panes, pale and cool, drawn translucent. */
    glass: 0xa9d6e8,
  },

  // -------------------------------------------------------------------------
  // Shade — human player, third person (Section 6.1)
  // -------------------------------------------------------------------------
  shade: {
    health: 100,
    lives: 3,
    /** Capsule dimensions. Radius drives the swept AABB half-extents. */
    radius: 0.34,
    standHeight: 1.85,
    crouchHeight: 1.05,
    /** Slide and vent-crawl height. Section 6.1: slide lowers to vent height. */
    slideHeight: 0.85,
    eyeHeightRatio: 0.92,

    walkSpeed: 3.5,
    crouchSpeed: 1.6,
    sprintSpeed: 6.5,
    jumpSpeed: 4.5,

    /** Ground and air handling. */
    groundAccel: 42,
    airAccel: 9,
    groundFriction: 11,
    /** The softer ground handling `?look=real` uses (D139, R9). Josh's to tune: first-guess numbers, judged by playing. `brakeAccel` bites when the step slows the body or turns it against its travel. */
    realFeel: { groundAccel: 16, brakeAccel: 32, groundFriction: 8 },
    airDrag: 0.4,
    gravity: -22,
    /** Terminal fall speed, keeps the swept solver well conditioned. */
    maxFallSpeed: 45,
    /** Grace window after leaving ground where a jump still registers. */
    coyoteTime: 0.11,
    /** Jump buffered this long before landing still fires. */
    jumpBuffer: 0.12,
    /** Max step-up height handled silently without a vault. */
    stepHeight: 0.32,

    /**
     * Reach (Section 6.1, amended). What the Shade can climb is a property of
     * its body, not of three authored height bands.
     *
     * The bands were `vault 0.4-1.2 / mantle 1.2-2.4 / hang 2.4-4.2`, and they
     * decided BOTH what was possible and what the map painted a stripe on. With
     * the markings gone the map has to explain itself, so the only question
     * left is the honest one: can this body get up there?
     *
     * Athletic, and a jump extends it. Standing, the Shade mantles anything up
     * to `standing`; at the apex of a jump it gets `jumpBonus` more. A rise
     * under `stepOver` is not a climb at all, the solver just carries it.
     *
     * The consequence worth knowing: 6m is the upper deck and 4.5m is the site
     * fence, so both stay out of reach and the vertical layout still enforces
     * the one-way routes that `noClimb` used to fake.
     */
    reach: {
      standing: 2.6,
      jumpBonus: 1.2,
      stepOver: 0.32,
      /**
       * At or below this it reads as a vault - you plant a hand and swing
       * over. Above it you pull yourself up. Chest height on a 1.85m body,
       * which puts the classic 1.0m crate on the vault side where it
       * belongs; at 0.95 it read as a mantle and felt wrong.
       */
      vaultTop: 1.15,
    },
    /** Above this cosine the surface counts as ground, not wall. */
    groundNormalY: 0.6,

    /** Vault: obstacles 0.4m to 1.2m, sprint + forward into a flagged ledge. */
    vaultMinHeight: 0.4,
    vaultMaxHeight: 1.2,
    vaultReach: 1.1,
    /**
     * Momentum carries into a vault (B8). The duration slides from
     * `vaultDuration` at a walk (and below) to `vaultDurationAtSprint` at
     * `sprintSpeed`, and the body leaves with `vaultCarry` of the speed it
     * arrived with - never less than `vaultExitSpeed`, never more than a
     * sprint. A vault taken at a walk is exactly what it was.
     */
    vaultDuration: 0.42,
    vaultDurationAtSprint: 0.28,
    vaultCarry: 0.85,
    vaultExitSpeed: 4.2,

    /** Mantle: the climb over a ledge above vault height. Starts with a grab; see hangGrabDuration. */
    mantleMinHeight: 1.2,
    mantleMaxHeight: 2.4,
    mantleReach: 0.95,
    mantleDuration: 0.62,
    /** Headroom required above the destination before the move commits. */
    mantleClearance: 0.12,

    /** Slide: from sprint + crouch, 8.0 m/s decaying over 0.8s. */
    slideSpeed: 8.0,
    slideDuration: 0.8,
    /**
     * How far short of a vent mouth a slide has to start to carry you in. A
     * duct is crouch-height, so a standing sprint at one stops dead against the
     * wall above it.
     */
    slideLead: 2.5,
    /** Sprint speed must be at least this to start a slide. */
    slideMinEntrySpeed: 5.2,
    slideCooldown: 0.5,

    /**
     * Ledge hang (Section 6.1, amended 20.3). Every mantle-height climb starts
     * with a GRAB: a short reach to hanging position below the lip. Tap Space
     * and you stay there; hold it and the body carries on over. The grab's
     * duration is therefore the tap window — a key still down when it ends is
     * a hold. Longer than a human tap (about 0.1s), shorter than reads as a
     * pause.
     */
    hangGrabDuration: 0.18,
    /**
     * How long Space has to stay down AFTER the hand lands before a key held
     * through the grab counts as a hold. The grab starts on the step the key
     * goes down, so grab + this is the tap window from key-down: 0.30s. With
     * the grab alone as the window a 250ms tap went over (Josh, 2026-09-17,
     * "tap to hang not working"). A fresh press from a settled hang ignores
     * this and pulls up at once.
     */
    hangHoldDelay: 0.12,
    /**
     * Josh: "shouldn't be able to hang on anything shorter than 1.4x the height
     * of the shade from the vault position." A ledge lower than this many
     * Shade-heights above the surface the climb started on is not grabbed; it
     * goes straight over. 1.4 × 1.85 = 2.59m, so a hang is for a ledge you had
     * to jump for.
     */
    hangMinHeightRatio: 1.4,
    hangMaxHeight: 4.2,
    hangReach: 0.85,
    /**
     * Feet below the grabbed edge while hanging. The hanging body sits at
     * full stretch, arms straight up and the gloves on the lip (B8): on this
     * rig the hands are 2.08m above the feet with the arms raised, so the
     * capsule's top is 0.2m UNDER the lip and a lip with a gantry 0.3m over
     * it (hall-container's south face) can be hung from - the pull-up is
     * what the gantry blocks, and it scuffs. At 1.35 the capsule stood 0.5m
     * proud of the lip, and that face went over instead, or nowhere.
     */
    hangDrop: 2.05,
    /** The pull is a body-length now, so it takes a little longer. */
    hangPullUpDuration: 0.65,
    /**
     * A settled hang ignores everything but Space for this long, so a crouch
     * still held from a crouch-jump does not let go on the frame the hand
     * lands.
     */
    hangInputGrace: 0.18,
    /** Lateral shimmy speed along a grabbed ledge. */
    hangShimmySpeed: 1.15,
    /**
     * The bump-and-scuff (B2; Section 6.1, amended: a failed climb is never
     * silent). A press of Space that carries the hands onto a face they
     * cannot get over - too high for the reach the body has, or a lip with
     * no room above it - pushes the body back off the face at this speed,
     * stops it rising, holds the hands-up pose for `scuffPoseTime` and
     * sounds `audio.scuff`. A hang whose pull-up is blocked gives the pose
     * and the sound without the push; letting go is the crouch key's job.
     */
    scuffBumpSpeed: 1.6,
    scuffPoseTime: 0.35,
    /**
     * The airborne auto-climb probes along the direction the Shade is FACING,
     * which is not necessarily where it is going. Without an approach test,
     * stepping backwards off a ledge while still looking at it re-grabs the
     * face you just left and hauls you back up. A climb therefore needs either
     * forward input or this much velocity into the ledge.
     */
    mantleApproachSpeed: 0.6,

    /** Fall above this distance emits the landing noise (Section 7.2). */
    landingNoiseFallHeight: 2.0,
    /**
     * Landing weight (B8). A fall costs something to land. Below `softFall`
     * nothing - a hop off a crate - and from `hardFall` up the whole cost,
     * ramped between. The cost is `speedLoss` of the horizontal speed cut on
     * the landing step and the ground speed held to that fraction for
     * `recovery` seconds (both scaled by the ramp) while the legs take it;
     * the camera dips `camera.landDip` and the body squashes `squash` of
     * its height, scaled the same way. `speedLoss` at 0 is a landing that
     * is only seen.
     */
    landing: {
      softFall: 1.2,
      hardFall: 4.0,
      speedLoss: 0.5,
      recovery: 0.4,
      squash: 0.12,
    },
    /** Cadence of footstep noise/audio events, in metres travelled. */
    footstepStride: 2.1,
    crouchFootstepStride: 1.6,
    sprintFootstepStride: 2.6,

    /** Third-person rig (Section 6.1). */
    camera: {
      back: 2.2,
      up: 1.4,
      /**
       * Metres the eye sinks on a full crouch (D107, Josh 2026-11-23: lower it
       * part way, 0.15-0.2m, keep most of the horizon). Scaled by how far the
       * eased half-height has come down, so it rides J16's smoothing and cannot
       * pop; a tune of this is a decision, not a drift.
       */
      crouchDrop: 0.18,
      /** Lateral offset so the body does not sit under the crosshair. */
      side: 0.45,
      /** Collision-aware pullback. */
      collisionRadius: 0.22,
      minDistance: 0.55,
      /** Seconds for the boom to ease back out after an obstruction clears. */
      pullOutSmoothing: 0.18,
      pullInSmoothing: 0.0,
      followSmoothing: 0.08,
      /**
       * What the `real` look changes about the camera (R8, D139); `classic`
       * reads none of it.
       */
      realEase: {
        /** Seconds a timed move takes to hand the drawn body from its lag to the capsule; under the grab's 0.18 so the gloves are on the lip when they are drawn there. */
        takeoverSeconds: 0.15
      },
      /**
       * The dip (B8): a critically damped spring on the pivot's height,
       * kicked down `climbDip` metres when a vault, mantle or pull-up
       * commits and `landDip` (scaled by `landing`'s ramp) when the body
       * lands hard; it bottoms out `dipRecovery` seconds after the kick and
       * is back to rest in about four times that. The camera's weight; the
       * body's is `landing`.
       */
      climbDip: 0.22,
      landDip: 0.3,
      dipRecovery: 0.26,
      pitchMin: -1.15,
      pitchMax: 1.05,
      /**
       * Head-bob (H9): metres the boom's pivot rides UP with the stride at a
       * full sprint, scaled down by speed and zero off the ground. Upward
       * only, in step with the body's own `POSE.gait.bob`, so the rest height
       * stays the floor of the reading and a dip is still only ever a dip.
       * Off unless `SETTINGS.headBob` (D59). Smaller than the Warden's: a
       * boom two metres behind the body swings the whole picture, where an
       * eye in a head only swings itself.
       */
      bob: 0.018,
    },

    /**
     * Night vision (M1, D50): `V` toggles a post effect on the Shade's view -
     * an exposure lift, a green phosphor cast, grain and a vignette (nightvision.js).
     * It costs the body nothing: the Shade's problem is being seen, not seeing,
     * so detection never reads it. PROVISIONAL - Josh asked for it by name
     * and the numbers are a first guess to be tuned against the yard (D82).
     */
    nightVision: {
      /** Linear multiplier on the frame: the yard sits between its pools at a few hundredths linear, and this is what brings it to a picture. */
      gain: 4,
      /** Linear light added after the gain, so the black floor lifts off zero instead of staying a hole. */
      lift: 0.03,
      /** The phosphor: the lifted frame's luma times this, so the picture is one green and the hue of the scene is gone. */
      tint: [0.35, 1.0, 0.45],
      /** Peak-to-peak linear noise, a hash of the pixel and the step count: it moves with the simulation and is the same on every run of a seed. */
      grain: 0.06,
      /** How much the edge of the view goes dark, 0 none to 1 black: the goggles' tube, on top of the post's own vignette. */
      vignette: 0.35,
      /** Where that falls, as shares of the half-diagonal: the same radii as `render.post`'s, so the two vignettes start and end together. */
      vignetteInner: 0.55,
      vignetteOuter: 1.25,
    },

    /**
     * The x-ray (Block M, M2): what it will look through. Josh: it "works
     * through thin walls like vents, crates and such, not real regular
     * walls". PROVISIONAL - Block M says the parameters are, and M3 draws it.
     * The rule is mapxray.js: a solid is see-through if its top is a body
     * lower than its room's ceiling (or it stands under the sky), and a room
     * wall or the shell never is; this is the budget on top of that.
     */
    xray: {
      /** Metres of see-through solid a sightline may cross in total. 2.5 because a 40ft container is 2.4m across its short axis: one is seen through and a second is not, and a duct or a crate is well under half of it. */
      maxThickness: 2.5,
      /** Metres from the Shade's eye past which a target is not looked for. 20 because it is about the length of a plant hall and a yard lane: far enough to find the Warden through the next crate or two, near enough that the whole map is not a lit-up diagram. */
      range: 20,
      /** The silhouette's colour: a cool white-hot. Clear of the plant's orange crates (an orange silhouette had no contrast on them), of the Shade's own teal (a cyan Warden would read as her) and of night vision's green. PROVISIONAL, a styling detail Josh is shown. */
      color: 0xf4f8ff,
      /** Its opacity: most of the way to solid so it reads against a lit floor, short of it so the crate it is behind still shows through it. */
      opacity: 0.85,
      /** Edge of the cube that stands for the planted charge, which has no mesh in the world: about the size of a satchel, so a silhouette is the thing she is looking for and not a landmark. */
      chargeSize: 0.35,
    },
  },

  // -------------------------------------------------------------------------
  // Warden — AI-controlled, human-controlled in free-roam only (Section 6.2)
  // -------------------------------------------------------------------------
  warden: {
    health: 100,
    /** Respawns 12s after death, furthest spawn from Shade's last known pos. */
    respawnDelay: 12,
    radius: 0.42,
    standHeight: 1.95,
    eyeHeightRatio: 0.9,

    walkSpeed: 3.0,
    sprintSpeed: 5.0,
    adsSpeed: 1.8,
    /** Crouch is not available. Wardens are heavy (Section 6.2). */
    canCrouch: false,

    groundAccel: 30,
    airAccel: 7,
    groundFriction: 10,
    gravity: -22,
    maxFallSpeed: 45,
    stepHeight: 0.35,
    groundNormalY: 0.6,

    footstepStride: 2.0,
    sprintFootstepStride: 2.4,

    camera: {
      /**
       * First person. The FOV the eye sits at is the player's
       * (`SETTINGS.fovWarden`, H9); aiming down sights narrows it to this,
       * absolutely rather than by a fraction, so the sight picture is the
       * same however wide the hip-fire view was set.
       */
      adsFov: 52,
      fovSmoothing: 0.09,
      pitchMin: -1.4,
      pitchMax: 1.4,
      /** Head-bob (H9), as the Shade's — see `CONFIG.shade.camera.bob`. */
      bob: 0.035,
    },

    /**
     * The rifle-mounted torch (K3): on the night map only (`night` in the
     * registry, maps/index.js) and nowhere else. A spot with no shadow -
     * Section 4.1 keeps the one shadowed light - and a cone you can see; the
     * Shade inside it counts as lit for detection (Section 7.1) whatever the
     * dark between the pools would have said.
     */
    torch: {
      /** Metres the beam reaches: the light's own distance, the cone's length and how far a Shade is caught. */
      range: 18,
      /** The beam's half-angle in radians (about 18 degrees): the light, the cone and the detection test are cut by this one number. */
      angle: 0.32,
      /** How much of the beam's edge is soft, 0 hard to 1 all the way in; the light only - detection is hard at `angle`. */
      penumbra: 0.4,
      /** Candela, as the yard's lamps are (26 x 2.5 = 65 each): a pool on the floor a few times a lamp's, read in a probe (K3) at 150, 400 and 800 - 150 is hard to find in the dark, 800 starts to blow out. */
      intensity: 300,
      /** `palette.lightCool`, a cool white against the masts' warm; `the-torch-casts-a-visible-cone-on-the-night-map` holds the two together. */
      color: 0xbfd9ff,
      /** The meter a Shade in the beam is raised to (Section 7.1): above a lamp's pool (the yard's masts land in the fifties) and not crouched out of. */
      litLevel: 60,
      /** Where it sits on the rifle, in the camera rig's frame: metres right, up and forward of the eye - by the muzzle, low and to the right. */
      mount: { x: 0.22, y: -0.24, forward: 0.85 },
      /**
       * The visible cone, one additive mesh with no shadow. `opacity` is the
       * linear light each wall of it adds at the brightest, so it is small:
       * the yard is dark and hundredths read. 0.006 was a wedge you had to
       * look for (+3 luma over a 35 background); 0.02 is a plain beam (+8)
       * and 0.04 a solid one (+15). `peak` is the fraction of the length it
       * brightens over, and from there it fades to nothing at the far end.
       */
      cone: { opacity: 0.02, peak: 0.12, radialSegments: 20, lengthSegments: 6 },
    },
  },

  // -------------------------------------------------------------------------
  // Detection: light and visibility (Section 7.1)
  // -------------------------------------------------------------------------
  detection: {
    /** Sample every 100ms, not every frame. Cached between samples. */
    sampleInterval: 0.1,
    /** Maximum 5 short rays from the torso toward each light. */
    raysPerLight: 5,
    /** Only lights within this radius are considered. */
    lightRadius: 20,
    /** Smooth toward the target over 250ms so the meter does not flicker. */
    smoothingTime: 0.25,
    /** Crouching applies a 0.75 multiplier. */
    crouchMultiplier: 0.75,
    /** Inside a vent the Shade is unlit regardless of nearby fixtures. */
    ventMultiplier: 0.0,
    meterMin: 0,
    meterMax: 100,
    /**
     * Section 7.1 scores each light as
     *   intensity * (1 - distance/range) * unobstructedRayFraction
     * Three.js r155+ light intensity is physical (candela), so raw values are
     * in the tens and the summed score would peg at 100 permanently. This
     * scalar maps the physical sum into the 0-100 meter range.
     *
     * Fitted in Phase 5 against the measured light sums on the v2 map, not
     * guessed: site A sums to 68.0, site B to 28.3, site C to 5.0. At 1.2 that
     * reads 85 / 37 / 9, which clears Section 16 checks 8 and 9 (>70 and <25)
     * and — the reason it is not higher — leaves the Turbine Hall 15 points of
     * headroom below the clamp. Pegged at 100 the meter cannot show a light
     * going out, which is check 10 and half the point of destructible lights.
     */
    scoreScale: 1.2,
    /** Ray origin height on the torso, as a fraction of capsule height. */
    torsoHeightRatio: 0.62,
    /** Lateral spread of the sample rays around the torso, in metres. */
    torsoSpread: 0.22,
    /** Ambient floor. The Shade is never perfectly invisible in the open. */
    ambientFloor: 3,

    /**
     * Section 4.2 feedback. The meter and what is on screen must never
     * disagree, so both are driven from the smoothed value by one function.
     * At visibility 0 the body sits at `silhouetteDarkness` of its palette
     * colour with a faint teal edge; at 100 it is fully lit with a bright rim.
     */
    feedback: {
      silhouetteDarkness: 0.14,
      rimMin: 0.2,
      rimMax: 1.0,
      /**
       * The fresnel rim itself (Section 4.2: "rim light intensity"). Driven by
       * the same smoothed value as everything else, so it cannot disagree.
       * `power` tightens the band to the silhouette edge; higher is narrower.
       */
      rimPower: 2.6,
      rimStrengthMin: 0.18,
      rimStrengthMax: 1.35,
    },
  },

  // -------------------------------------------------------------------------
  // Detection: noise (Section 7.2)
  // -------------------------------------------------------------------------
  noise: {
    /** Noise events live for 0.4s then expire. */
    lifetime: 0.4,
    /** Hard cap on simultaneously tracked events. */
    maxEvents: 48,
    radii: {
      shadeCrouchWalk: 0,
      shadeWalk: 4,
      shadeSprint: 12,
      shadeLanding: 10,
      /**
       * A failed climb's slap on the wall (D23): a footstep's worth, so the
       * Warden in the room looks up and the one two rooms away hears nothing.
       */
      shadeScuff: 4,
      shadeSlide: 6,
      shadeVent: 0,
      wardenWalk: 8,
      wardenSprint: 18,
      gunfire: 45,
      gadgetDetonation: 30,
      lightDestroyed: 20,
      plant: 15,
      knifeSwing: 12,
    },
    /** Planting emits 15m on a 1s interval. */
    plantInterval: 1.0,
  },

  // -------------------------------------------------------------------------
  // Footsteps underfoot (I2; Section 7.2, Section 14)
  // -------------------------------------------------------------------------
  /**
   * What a foot lands on changes how it sounds and how far it carries. The
   * class is read off the finish `mapbake` wrote on the box under the feet
   * (E4, E5; `CollisionBox.surface`), at each step either actor takes.
   */
  footsteps: {
    /** The class a finish is, where it is not the fallback. Painted and corrugated plate ring; wet asphalt splashes; glass is a pane and a floor of it is not a surface anyone walks. */
    materials: { paint: 'metal', corrugated: 'metal', wet: 'wet' },
    /** What a finish this table does not name - or a map drawn flat, with no finish at all - sounds like. Today's step, so nothing that never named a finish moves. */
    fallback: 'concrete',
    /**
     * The multiple of the Shade's footstep radius a class carries to the
     * Warden (PROVISIONAL, the lead's: to be played, not derived). A grate
     * rattles into the room under it; a plate is a drum. Concrete is 1.0 so the
     * floor the radii were tuned on is the floor they still are, and **wet is
     * 1.0 too**: the yard's whole ground is wet, so anything above 1 would make
     * every step on that map louder, which is a rebalance of the yard and not
     * what I2 asked for - a wet step sounds different and carries no further.
     * The Warden's own steps are not scaled: the Shade already hears her
     * coming, and a louder Warden is not this job.
     */
    noiseScale: { concrete: 1.0, wet: 1.0, grate: 1.3, metal: 1.5 },
    /**
     * What each class adds to the step's own recipe (audiosounds.js), which
     * concrete leaves exactly as it was. Numbers in the style of `audio`'s
     * rows: a frequency, a duration, a gain, and a line on why.
     */
    sounds: {
      /** A plate takes the thud and answers it: a sine partial well above the thud, ringing for a fifth of a second where the thud lasts a few hundredths. */
      metal: { ringFreq: 1650, ringDuration: 0.22, ringGain: 0.07 },
      /** A grate is bars over a void: three bright ticks a few ms apart, each too short to be a note, over the step's own tick. */
      grate: { clicks: 3, clickSpacing: 0.014, clickBand: 3200, clickDuration: 0.012, clickGain: 0.09 },
      /** Wet is the thud under a low-passed hiss that outlasts it by a hundred ms: water pushed out from under a sole. */
      wet: { splashLowpass: 1400, splashDuration: 0.16, splashGain: 0.1 },
    },
  },

  // -------------------------------------------------------------------------
  // Combat (Section 8)
  // -------------------------------------------------------------------------
  combat: {
    gun: {
      magazine: 30,
      /** 600 rpm. */
      roundsPerMinute: 600,
      damageNear: 25,
      damageFar: 12,
      damageNearRange: 15,
      damageFarRange: 30,
      headshotMultiplier: 2.0,
      /** Degrees. */
      spreadBase: 0.6,
      spreadPerShot: 0.25,
      spreadMax: 4.0,
      spreadRecovery: 3.0,
      /** Recoil: vertical climb with mild horizontal drift. */
      recoilVertical: 0.42,
      recoilHorizontal: 0.16,
      recoilRecoveryRate: 5.5,
      /** Fraction of accumulated recoil that recovers between bursts. */
      recoilRecoveryFraction: 0.7,
      reloadTime: 2.2,
      range: 90,
      /** Vertical fraction of the capsule counted as head. */
      headHeightRatio: 0.86,
    },
    knife: {
      /** Front or side arc: 2 hits to kill, 0.5s between swings. */
      damage: 50,
      swingInterval: 0.5,
      range: 1.9,
      /** Front/side arc half-angle, degrees, measured from attacker forward. */
      arcDegrees: 100,
      /** Rear takedown: within a 100 deg cone behind the target, range 1.8m. */
      rearConeDegrees: 100,
      rearRange: 1.8,
      /**
       * How long the swing animation reads for. Shorter than swingInterval so
       * the arm is back at rest before the next swing is allowed - a knife
       * with no visible swing looks like a knife that does not work.
       */
      swingAnimTime: 0.28,
    },
  },

  // -------------------------------------------------------------------------
  // Takedown finisher cinematic (Section 8.3)
  // -------------------------------------------------------------------------
  finisher: {
    duration: 1.2,
    hitStopEnd: 0.08,
    slowMoEnd: 0.9,
    hitStopTimeScale: 0.05,
    slowMoTimeScale: 0.25,
    /** Camera detaches and orbits 40 deg around the pair at 1.8m. */
    orbitDegrees: 40,
    orbitRadius: 1.8,
    orbitHeight: 1.25,
    /**
     * Hard wall-clock timeout (Section 8.3, Section 15). On expiry, force
     * restore camera parent, FOV, time scale and input regardless of progress.
     */
    wallClockTimeout: 1.5,
  },

  // -------------------------------------------------------------------------
  // Gadgets (Section 9). All effects live in one registry, no setTimeout.
  // -------------------------------------------------------------------------
  gadgets: {
    /** Throw physics shared by all thrown gadgets. */
    throw: {
      speed: 13,
      upBias: 0.22,
      gravity: -18,
      restitution: 0.32,
      friction: 0.7,
      radius: 0.09,
      /** Below this speed a resting grenade stops integrating. */
      sleepSpeed: 0.35,
      /** Fuse from release to detonation. */
      fuse: 1.6,
    },
    smoke: {
      count: 2,
      duration: 8,
      radius: 5,
      /** Hard cap of 200 sprites, one shared material, pooled (Section 15). */
      spriteCap: 200,
      spriteSizeMin: 1.5,
      spriteSizeMax: 3.2,
      spriteOpacity: 0.34,
      growTime: 1.2,
      fadeTime: 1.5,
      driftSpeed: 0.18,
    },
    flashbang: {
      count: 2,
      duration: 4,
      /** Radius within which the detonation can blind. */
      radius: 12,
      /** AI perception is hard-disabled if it had line of sight. */
      aiBlindDuration: 4,
      /** Player screen white-out fade. */
      playerWhiteoutHold: 0.35,
      ringFrequency: 4000,
    },
    taser: {
      /** 1 charge, recharges over 25s. */
      charges: 1,
      rechargeTime: 25,
      range: 6,
      stunDuration: 3,
      /** Also permanently destroys a targeted light. */
      destroysLights: true,
      /** Aim cone half-angle in degrees for target acquisition. */
      aimConeDegrees: 12,
    },
    stunGrenade: {
      count: 2,
      duration: 2.5,
      radius: 7,
      /** Slows the Shade to 40% speed and blurs the screen. Non-lethal. */
      speedMultiplier: 0.4,
      blurPixels: 6,
    },
    frag: {
      count: 2,
      /** 60 damage at the centre, falling to 0 at 6m. */
      damageCentre: 60,
      radius: 6,
      /** Damage multiplier when line of sight to the centre is blocked. */
      noLineOfSightMultiplier: 0.35,
    },
    alarmCamera: {
      /** 1 per round. A proximity alarm, and (M5) a live feed on the Warden's HUD while it stands: `cameraFeed`. */
      count: 1,
      radius: 8,
      coneDegrees: 100,
      /** Shade is marked on the Warden HUD for 2s after a detection. */
      markDuration: 2,
      health: 1,
      placeRange: 3.0,
      /** Re-trigger interval so the siren does not machine-gun. */
      retriggerInterval: 1.5,
      /** Hit sphere for gunfire and the knife. The fixture is small. */
      hitRadius: 0.26,
      /** Fixture dimensions, built from primitives (Section 2). */
      bodyLength: 0.34,
      bodyRadius: 0.1,
      mountRadius: 0.09,
      mountDepth: 0.08,
      lensRadius: 0.055,
      /** How far off the wall the fixture floats, so it does not z-fight. */
      surfaceOffset: 0.06,
      /**
       * The lens's own light (M7). **PROVISIONAL**, like every number in Block
       * M. Without it the lens is a flat orange dot in a dark room and the
       * fixture reads as nothing; with it the wall around the lens warms, so a
       * Shade can find the camera from across the room and taser it. It is the
       * same kind of light as a map fixture (`lighting.pointIntensity` 26,
       * `pointDistance` 18, `pointDecay` 2) at a fraction of the size: it
       * should read from 6m and must not light the room.
       */
      lensLight: {
        /** Candela. 0.4m off the wall that is about 12 on the wall, a lamp's worth at a metre and gone by three. */
        intensity: 2,
        /** Metres to nothing. A fixture's is 18; this one reaches a wall's width and no further. */
        distance: 4,
        /** The map fixtures' inverse square, so it falls off the way the eye expects. */
        decay: 2,
      },
      /**
       * The lens's live feed on the Warden's HUD (M5). **PROVISIONAL**, like
       * every number in Block M: the look is Josh's to retune (D82/D55), and the
       * numbers that are not look say where they came from. A second, small
       * render of the world from the lens through the one borrowed camera, laid
       * over the finished frame as a panel (camerafeed.js).
       */
      cameraFeed: {
        /** The target: 16:9 and low, a fifth of 720p a side, so a render is a small share of the frame's pixels. */
        width: 256,
        height: 144,
        /** The lens's own field of view, vertical. A wall camera is a wide angle; the player's is 70 (`render.fov`) and this matches it until someone looks. */
        fov: 70,
        near: 0.1,
        /** Metres. Fogged to 10% well before this on both maps (`render.fogDensity`), so it is a cull and not a look. */
        far: 40,
        /**
         * Where the panel sits: its top-left corner as shares of the screen's
         * width and height, and its width as a share of the screen's. The
         * top-left is the one corner the Warden's HUD leaves empty (the Shade's
         * meters live there and are hidden for her). The height follows from
         * the target's aspect, so the panel is never stretched.
         */
        anchor: { x: 0.02, y: 0.03 },
        widthShare: 0.22,
        /** 1: the panel is opaque. Under it the world would read through a dark feed as a ghost, and a pixel check could not tell the feed from the room behind it. */
        opacity: 1,
        /** What the panel shows once the camera is destroyed: nearly black, a screen that has lost its signal. */
        deadColor: 0x050506,
        /**
         * What the feed may add to a frame, as a share of the frame's own draw
         * calls and triangles, counted and not timed (a wall clock cannot price
         * a draw on the gate's renderer, H36/H41). **Its parent is what was
         * measured**: the feed added 81 of a 203-call, 4080-triangle frame on
         * the plant (0.40 of the calls, 0.34 of the triangles) and 88 of a
         * 172-call, 3598-triangle one on the yard (0.51 and 0.42), so 0.75
         * leaves about half again over the worst reading and still reds a feed
         * that costs most of a second frame. The ceiling behind it is
         * `performance.cpuBudgetFraction` of 16.67ms, 8.33ms, against the
         * check-29 median of 3.10ms: a feed at the full 0.75 of the calls
         * would put the frame near 5.4ms, inside it.
         */
        budgetShare: 0.75,
      },
    },
  },

  // -------------------------------------------------------------------------
  // Objective and round flow (Section 10)
  // -------------------------------------------------------------------------
  round: {
    /** Base timer 240s. */
    duration: 240,
    plantHoldTime: 4,
    detonationTime: 45,
    defuseHoldTime: 8,
    /** Defuse progress is retained for 5s, then decays. */
    defuseRetainTime: 5,
    defuseDecayRate: 0.5,
    /**
     * How far above or below its feet a Warden can work on a charge. With
     * `siteRadius`, the whole defuse reach; `DEFUSE_REACH` in
     * systems/objective.js is where it is measured, and the AI reads it here
     * to know where to walk to. 2.5m is decided (A6, D5): a Warden beside a
     * 2m crate reaches up to a charge on top of it.
     */
    defuseReachY: 2.5,
    /** Plant/defuse interaction radius around a site. */
    siteRadius: 2.0,
    /** Milestones (Section 10.3), each fires at most once per round. */
    plantExtension: 45,
    takedownExtension: 30,
    /** Delay between round end and the intermission scoreboard. */
    roundEndDelay: 2.5,
  },

  reinsert: {
    /** 15s countdown with a free-look death camera on the killing Warden. */
    delay: 15,
    /** Hard wall-clock guard, mirrors the finisher (Section 15). */
    wallClockGuard: 16.5,
    /** Death camera orbit distance from the killer. */
    deathCamDistance: 3.4,
    deathCamHeight: 1.9,
    deathCamOrbitSpeed: 0.18,
    /** Free-look pitch: starts slightly above and is clamped either side. */
    deathCamPitch: 0.24,
    deathCamPitchMin: -0.35,
    deathCamPitchMax: 1.1,
    /** Reinsert restores full health, does NOT refill gadgets (Section 10.2). */
    restoreHealth: true,
    refillGadgets: false,
    /** Spawn scoring: candidates are ranked by distance from the Warden. */
    excludeLastUsedSpawn: true,
    /** Brief invulnerability so a reinsert cannot be instantly punished. */
    spawnProtection: 1.5,
  },

  match: {
    /** Best of 5 by default (first to 3). Best of 11 selectable (first to 6). */
    lengths: { 5: 3, 11: 6 },
    defaultLength: 5,
    /** The human is always the Shade. No side swap. */
    humanRole: 'shade',
  },

  // -------------------------------------------------------------------------
  // Warden AI (Section 11)
  // -------------------------------------------------------------------------
  ai: {
    /** Perception: 90 deg cone, 25m range, requires an unobstructed ray. */
    fovDegrees: 90,
    viewRange: 25,
    /** Detection accumulator drains at 15/s with no line of sight. */
    drainRate: 15,
    /** Accumulator thresholds. */
    suspicionThreshold: 40,
    /**
     * K5, **provisional**: each search the Warden gives up scales the next
     * suspicion threshold by `reAlertFactor`, never below `reAlertFloor` of it.
     * A Warden that has lost her once is not so easily talked out of it.
     */
    reAlertFactor: 0.7,
    reAlertFloor: 0.4,
    engageThreshold: 100,
    accumulatorMax: 100,
    /** Movement multiplier applied to the fill rate. */
    movementMultiplier: { crouch: 1.0, walk: 1.6, sprint: 2.4, still: 0.8 },

    /** State timings. */
    patrolPauseMin: 2,
    patrolPauseMax: 4,
    /**
     * K7: a low round clock sends a patrolling Warden to look at each plant
     * site's room (systems/aipatrol.js). `siteCheckAt` is the seconds left
     * below which it does - a quarter of `round.duration` (240s), the last
     * minute, when a Shade that has not planted yet has to.
     */
    patrol: {
      siteCheckAt: 60,
    },
    patrolScanDegrees: 55,
    patrolScanSpeed: 0.9,
    suspiciousHold: 1.5,
    investigateScanTime: 4,
    investigateTimeout: 12,
    engageLoseSightTime: 2.5,
    /** Seconds of SEARCH before giving up; a difficulty preset may override it (K5). */
    searchDuration: 15,
    searchWaypointCount: 3,
    /**
     * K2: hearing has a memory, kept per room (systems/aihearing.js). Every
     * noise the Warden hears in a room adds to that room's attention, the
     * attention fades, and when a room's reaches `investigateAt` the Warden
     * goes at once, without the suspicious hold a single noise waits out: to
     * the sound if it is in that room, to the room's waypoint if it is not.
     * What it is worth, measured with a Shade walking a ring round a held
     * Warden on the plant (tests/hearing.js is that scene): a
     * walking footstep 1.8m off adds 0.34 and the third crosses the line, 1.2s
     * after the first; 1m off takes two; 2.6m off takes the hold's 1.5s before
     * it takes the attention. A sprinting one 3m off adds 0.52 and the second
     * crosses it, 6m off the third. One footstep never does, nor can one noise
     * of any radius: `gain` is under `investigateAt`.
     */
    hearing: {
      /** Seconds for attention to fall to 1/e: a room is forgotten in about twenty, half-forgotten in 4.2. */
      decayTau: 6,
      /** Attention one noise adds at the Warden's feet, falling to nothing at the edge of its radius. */
      gain: 0.7,
      /** The ceiling: more noise than this in a room is no more certain than this much. */
      max: 1,
      /** Attention at which PATROL or SUSPICIOUS stops wondering and goes to the room: above one noise's gain, so one is never enough. */
      investigateAt: 0.8,
    },
    /**
     * K1: SEARCH sweeps the places a person would look, not the nearest nodes.
     * From the last-known position it walks the `searchSpotCount` best hiding
     * spots within `searchSpotRadius` - ranked by distance, less
     * `searchHiddenBonus` metres for a spot that position cannot see, which is
     * what cover is - and looks up at the `searchLookUpCount` nearest
     * climbable tops within `searchLookUpRadius` that it cannot climb to.
     * Read by systems/aisearch.js; tests/aisearch.js reads a few to place its scenes.
     */
    searchSpotCount: 4,
    /** A spot farther than this from the last-known position is not searched. */
    searchSpotRadius: 25,
    /** Metres knocked off a spot's distance when the last-known position cannot see it. */
    searchHiddenBonus: 6,
    /** Only this many times `searchSpotCount` of the nearest spots are asked whether they are hidden: each ask is a ray. */
    searchRankPool: 6,
    /** A box this far above its floor hides a crouching Shade behind it (a crate to a container). */
    searchCoverMinHeight: 0.9,
    searchCoverMaxHeight: 3.2,
    /** The longest side of a box worth walking round, and of a top worth aiming at its centre: longer is a wall or a deck. */
    searchMaxSide: 8,
    /** How far off its floor a box's base may be and still be standing on it, not hung in the air (a vent lip). */
    searchCoverLift: 0.3,
    /** Metres between the Shade's body and the face she hides behind. */
    searchSpotMargin: 0.35,
    /** Two spots closer than this are one: a flight of stair treads is one place to hide, not twenty. */
    searchSpotSpacing: 1.5,
    /** The most hiding spots a map keeps. */
    searchSpotCap: 400,
    /** Geometry overhead within this of the floor makes shelter (under a gantry, a walkway), and the floor beneath it is a spot. */
    searchOverheadMax: 3.5,
    /** Ground cells between samples of the under-an-overhang grid (6 cells of 0.5m is a spot every 3m). */
    searchOverheadStride: 6,
    /** A sweep point this close, flat, is reached; the gaze starts there. */
    searchArriveRadius: 1.5,
    /** Seconds the gaze rests on a hiding spot once it is on it, or longer while the Shade is in view. */
    searchSpotHold: 1.0,
    /** A top must stand this far above the ground beside it to be looked up at: lower is in plain view. */
    searchLookUpMinRise: 1.6,
    /** How far from the last-known position a top is looked up at, and how far from the top the Warden will go to see it. */
    searchLookUpRadius: 12,
    /** The most tops looked up at in one search. */
    searchLookUpCount: 2,
    /** Seconds the gaze rests on a top once it is on it, or longer while the Shade is in view. */
    searchLookUpHold: 1.2,
    /** Radians off its target, in yaw and pitch, at which the gaze counts as on it. */
    searchAlign: 0.15,
    /** One ground cell in this many near a top is tried for a line up to it, once per top (each try is a ray). */
    searchVantageStride: 6,
    /** A vantage on another floor counts this many metres of walking per metre of height: a deck is a staircase away. */
    searchFloorWeight: 4,
    /** Metres below the perch a vantage must also have a line to, so it is not a place a step short of loses the top. */
    searchVantageMargin: 0.3,
    /** Walking the last of the way to a vantage, the check is spent this close to it with no line to the top. */
    searchApproachDone: 0.25,
    /** Throw a frag if the Shade is static for 2s (Section 11, ENGAGE). */
    fragStaticTime: 2,
    /** Effective firing range the AI closes to before shooting. */
    engageRange: 18,
    /** Rounds per burst (Section 11), and the pause between bursts, seconds. */
    engageBurstMin: 3,
    engageBurstMax: 7,
    engageBurstPauseMin: 0.25,
    engageBurstPauseMax: 0.7,
    /** One stun grenade thrown into a likely hiding spot during SEARCH. */
    searchStunGrenades: 1,
    /**
     * "Use cover" in ENGAGE. Sampled on a ring around the Warden between
     * bursts rather than read from authored cover points, so it works anywhere
     * and cannot go stale when the map changes. Kept small: this is a handful
     * of rays, and only while a burst is paused.
     */
    coverProbeCount: 8,
    coverProbeDistance: 2.2,

    /** Stuck handling: <0.3m over 2s in a moving state forces a re-path. */
    stuckDistance: 0.3,
    stuckTime: 2,
    /** Distance at which a waypoint counts as reached. */
    waypointArriveRadius: 0.9,
    /**
     * How far off a floored route point's height the feet may be and still
     * have reached it. PROVISIONAL: a little over the Warden's `stepHeight`
     * (0.35), so a body mid-stride on a step is on the point's floor, and a
     * body a storey beneath a stair's head is not.
     */
    waypointArriveRise: 0.5,
    /**
     * How far the AI may have to walk from its last waypoint to a goal with
     * only the solver to steer it - the one leg nothing plans (Block A8). A
     * bound on the waypoint graph's density, measured from the ground a
     * Warden would defuse on for every legal plant: past it, a crate between
     * the last node and the charge is a DEFEND stall.
     */
    maxUnpathedLeg: 6,
    /**
     * How far from a Warden whose feet are on no cell of its ground - wedged
     * against a crate in a pocket the flood left out (K11) - the nearest cell
     * is looked for, to plan the walk back onto it from. A cell is half a
     * metre, so this is a couple of them: a pocket is the body's width and
     * the free side of it is the nearest ground.
     */
    leadSnapRadius: 1,
    /**
     * A goal this close, flat, is walked to over the ground planner from
     * the Warden's own feet, and the waypoint graph is not consulted (D5).
     * The graph is for the long haul; routed through it, a goal eight
     * metres up a lane was reached by way of the node nearest it, which on
     * the yard stood a metre and a half beyond it, so the Warden walked
     * past the noise it was investigating - and past the Shade making it,
     * out of its cone - and came back. Past this range the graph's route
     * ends at that node as before and the planner does the last leg.
     */
    directRouteRange: 10,
    /**
     * How far off a planned line the Warden actually walks, and so how much
     * ground a pulled segment of `WardenGround.route()` keeps to either side
     * of itself (B5c). The follower advances to the next point from
     * `waypointArriveRadius` away and turns at `turnRate`, so a bend is cut
     * on the inside by about a third of a metre at a walk (a 0.9m turning
     * circle) and by more at a sprint. A line that grazed the hall void's
     * corner by a footprint's sliver had the Warden off the deck.
     */
    routeEdgeMargin: 0.6,
    /** Turn rate, radians per second. */
    turnRate: 3.4,
    /**
     * PROVISIONAL (K16b). How far off the line a body standing still may be
     * and walk (radians, 0.12 is about 7 degrees). Standing it has no
     * momentum to bring it back on to the line, so the follower's moving gate
     * of 60 degrees walked the plant's jamb leg 0.43m off its line while it
     * turned, and the stray pinned it. Moving, the gate is still 60 degrees.
     */
    followStartAlign: 0.12,
    /**
     * PROVISIONAL (K16b). Metres per second above which a body is "moving"
     * for that gate: low enough that any real walk (1.8) is moving and a body
     * shuffling against a wall at a tenth of a metre a second is not.
     */
    followMovingSpeed: 0.3,
    /**
     * PROVISIONAL (K16c). A bend whose heading change is over this many
     * degrees, and whose cut from the feet to the next point is not walkable,
     * is not cut: the follower keeps aiming at the vertex (`bendReachRadius`).
     * Measured over the short-leg sweep (200 plant stands, 337 yard): the
     * failing bend is 55 degrees, the plant's three 52-degree bends are held
     * too, 4 plant and 44 yard bends are held at 50 and 6 and 76 with no angle
     * at all. The angle trims; the blocked-chord test is what fixes it.
     */
    bendHoldDegrees: 50,
    /**
     * PROVISIONAL (K16c). Metres from a held bend's vertex at which the
     * follower moves on regardless: close enough that the next segment, which
     * the planner fitted the body to, is the line it is on.
     */
    bendReachRadius: 0.3,

    /**
     * Directions swept looking for a wall to hang the alarm camera on, and so
     * the fan's resolution: 360/16 = 22.5 degrees between rays. At 8 (45) the
     * fan walked past covering walls that were there - K10 measured it against
     * a 5-degree sweep and found 21% of the stands that sweep covers a route's
     * foot from unreachable on plant, 17% on yard, which 16 cuts to 13% and
     * 9%. No count reaches the sweep's parity: the fan is centred on the foot,
     * the sweep is not, and they never share a ray. What the check holds is
     * therefore the gain, not a share - 16 rays must cover more stands than 8.
     */
    alarmPlacementProbes: 16,
    /** How often that sweep runs while searching or defending. */
    alarmPlacementInterval: 0.5,
    /**
     * How often DEFEND, arrived somewhere the defuse cannot run from (the
     * reach itself says, line and all - B5d), plans its way again.
     */
    defendRepathInterval: 1.5,

    /**
     * Three difficulty presets (Section 11), listed easiest first: the
     * accumulator's fill per second at point-blank on a lit, sprinting
     * Shade; the aim error cone, degrees either way in yaw and in pitch,
     * drawn afresh for every burst; the delay before a sighting starts to
     * fill. Default is medium. What each is worth (C5, D33), a lit, still
     * Shade in plain view: engaged 7.35 / 4.97 / 3.60s after it is first
     * seen at 8m and dead 0.86 / 0.51 / 0.35s after that; at 16m, 13.6 /
     * 9.3 / 6.7s and 7.2 / 1.4 / 0.9s.
     * `each-difficulty-is-quicker-to-see-you-and-quicker-to-kill-you`
     * holds the order.
     *
     * **Easy's cone was 5.0 until F17** (D54), and 5.0 at 16m is wider than
     * the body is: the Shade's box subtends 1.22 degrees either way there
     * against a 5 degree draw, so one burst in six was on it, and because
     * the draw is held for the burst's 3-7 rounds a burst is one trial and
     * not seven. That makes the time-to-kill geometric - mean 6.3s, and a
     * 30s engagement about once in sixty - and the 2026-09-27 audit drew
     * one: 23 bursts, 119 rounds, 2 hits, alive. At 4.0 the same measure
     * over 40 seeds reads hit fraction 0.148 -> 0.232 and worst 26.1s ->
     * 13.8s, while easy stays clearly the slowest preset at both ranges.
     * Narrowing it further buys a shorter tail with the thing this preset
     * is for: at 3.5 easy kills at 8m in 0.71s against medium's 0.51s, and
     * the two are no longer telling a player much apart.
     *
     * **The fourth number, `aimSettle`, is seconds spent getting the gun onto
     * the target before the first round of a sighting** - once per ENGAGE, not
     * per burst. Hard is 0 on purpose: a professional's gun is already up, so
     * hard's clock does not move and the separation is bought by the easier
     * presets taking a beat, not by making hard slower. It had to be additive
     * and not another draw from the cone, because at 8m the body is wider than
     * either of the two harder cones (it subtends 2.43 degrees either way
     * against medium's 2.5 and hard's 1.2, so both put every round on it), a
     * kill is four rounds of `combat.gun.damageNear` against 100 health and so
     * 0.3s at 600 rpm, both presets sit on that floor (0.49s and 0.49s on the
     * yard), and `reactionDelay` is spent before the kill clock starts - it
     * gates the detection fill. The kill column of the table above is the
     * pre-`aimSettle` one and is left as published (F17, D54); the beat is
     * what parts it now.
     *
     * **The fifth, `searchDuration`, is seconds of SEARCH before the Warden
     * gives up (K5); 10, 15 and 22 are provisional.** Medium keeps the number
     * it always had.
     */
    difficulty: {
      easy: { fillRate: 26, aimErrorDegrees: 4.0, reactionDelay: 0.28, aimSettle: 0.42, searchDuration: 10 },
      medium: { fillRate: 38, aimErrorDegrees: 2.5, reactionDelay: 0.12, aimSettle: 0.16, searchDuration: 15 },
      hard: { fillRate: 52, aimErrorDegrees: 1.2, reactionDelay: 0.05, aimSettle: 0.0, searchDuration: 22 },
    },
    defaultDifficulty: 'medium',
  },

  // -------------------------------------------------------------------------
  // Map: "Meridian Substation" (Section 5)
  // -------------------------------------------------------------------------
  map: {
    /** Building footprint, roughly 60m x 45m, two floors (Section 5). */
    width: 60,
    depth: 45,
    /**
     * Exterior site. The Shade starts outside and infiltrates, so the ground
     * plane extends past the shell to give an approach apron on every face.
     */
    siteWidth: 80,
    siteDepth: 65,
    /**
     * Vertical layout. Every height in the map derives from these, so the
     * traversal chains stay inside the Section 6.1 bands by construction.
     *
     * Level 1 is 6m to the underside of the upper deck and level 2 is 5m to
     * the ceiling. A 6m rise is above hangBand, so the Shade cannot reach the
     * deck in one move and the intermediate tiers below are mandatory, not
     * decorative:
     *
     *   ground -> 1.0 crate  (vault  1.0)
     *          -> 2.3 stack  (mantle 1.3)
     *          -> 4.0 gantry (mantle 1.7)
     *          -> 6.0 deck   (mantle 2.0)
     *
     * and the vent chain, which is the silent version of the same climb:
     *
     *   ground -> 2.3 lower vent (mantle 2.3)
     *          -> 4.3 upper vent (mantle 2.0)
     *          -> 6.0 deck       (mantle 1.7)
     */
    groundY: 0,
    catwalkY: 6.0,
    ceilingY: 11.0,
    ventFloorY: 2.3,
    ventUpperY: 4.3,
    /** Intermediate mantle tier between the crate stacks and the deck. */
    gantryY: 4.0,
    /**
     * Route lighting (B7, D28). Every stage of every declared route
     * (`map.routes`) is drawn a step brighter than the same surface would be
     * unlit - its own colour as emissive, so it holds in shadow and in the
     * dark vault alike - and the edge each route goes over at the top, the
     * part of the landing's face the rule names a climb onto from the last
     * stage, carries a thin unlit strip in the lamps' warm white. Paint,
     * not lamps: nothing here is a light the detection model reads
     * (Section 7.1), so a lit route is no riskier to stand on. The check
     * `every-route-reads-lit-from-its-foot` (tests/legibility.js) measures
     * both from the pixels. `edgeReach` is how far past the support's own
     * span the strip runs, a body radius either side, so a landing edge is
     * lit where you arrive at it and not along a 38m slab.
     */
    routeLighting: {
      emissive: 0.12,
      edgeThickness: 0.06,
      edgeHeight: 0.05,
      edgeReach: 1.0,
    },
    groundFloorHeight: 6.0,
    upperFloorHeight: 5.0,
    wallThickness: 0.4,
    floorThickness: 0.35,
    /**
     * Deck edges are climbable only where the level design puts a lip, and a
     * lip hangs deeper than the floor slab so the Shade's forward ledge probe
     * (which samples six fixed heights) gets more than one ray into its face.
     */
    deckLipWidth: 1.2,
    deckLipDepth: 0.7,

    /** Ledge classification bands. These drive BOTH collision and markings. */

    /**
     * Vent runs are crouch-only and silent. Interior height must clear the
     * crouch capsule (1.05m) but not the standing one (1.85m), or the run is
     * impassable rather than crouch-only.
     */
    /**
     * Staircases. The Warden has walk, sprint and ADS and nothing else
     * (Section 6.2) — no crouch, no climb — so walking up is its only route to
     * the upper floor. Step rise must stay below BOTH actors' step-up heights
     * (Shade 0.32, Warden 0.35) or the solver will not carry them over the lip.
     */
    stairSteps: 20,
    stairRise: 6.0 / 20,
    stairRun: 0.4,
    stairWidth: 2.0,
    /**
     * Headroom a staircase needs under the deck it climbs through. The stairwell
     * opening is derived from this rather than authored: the first step whose
     * tread plus this clearance breaks the deck underside is where the hole
     * starts. Sized to the taller actor.
     */
    stairHeadroom: 1.95,
    /** How much of a glazed pane is pane (D3): enough to read as glass, not enough to hide the yard behind it. */
    glassOpacity: 0.3,

    /**
     * Material finishes (E4, D43). A map that opts in (`plant` does; the
     * yard waits for E5) draws every solid in the finish its palette colour
     * names here - concrete, painted metal or glass - and a finish is a
     * toon ramp of its own and a grime texture (mapmaterials.js).
     *
     * `ramp` is the Section 4 gradient map with its steps tuned: eight
     * texels, each a quarter of dotNL from -1 to 1, so `ramp[4]` is the
     * light just on the surface and `ramp[7]` the light square to it.
     * Concrete is matte: eight gentle steps, a roll-off with no hard edge,
     * the face square to a lamp as bright as the shared 4-step ramp had it
     * and the grazing faces a little darker. Paint is glossy: three hard
     * bands - shadow, a flat body at 0.45, and the full face from a quarter
     * on - the cel look a painted crate has and a wall does not. Glass
     * never falls to black; a pane catches the sky from both sides. The
     * pixel checks that read a crate or a duct against concrete
     * (tests/legibility.js) are the ceiling on the concrete's mid-tones
     * and the floor on paint's: B6's thinnest mouth sits at 0.26 against
     * a 0.25 threshold.
     *
     * `grime` is the tiling multiplier: `tile` metres per repeat of the
     * world-projected UVs, `layers` of value noise (`cells` per tile in u
     * and v - unequal cells stretch the grain into streaks) mapped onto
     * [`low`, `high`], and an optional `stain`, a low-frequency blotch that
     * darkens by `depth` above `threshold`. Every value is below 1, so grime
     * only darkens - and by more on screen than the texel says, since the
     * texel is sRGB and the multiply is linear: concrete's mean texel of
     * 0.94 took a fifth off a lit floor at 0.88, a tenth at this. `seed`
     * feeds the hash, not the rng (Section 2).
     */
    finishes: {
      fallback: 'concrete',
      byPalette: {
        concrete: 'concrete',
        concreteDark: 'concrete',
        ductMetal: 'paint',
        wardenGunmetal: 'paint',
        wardenSteel: 'paint',
        hazardOrange: 'paint',
        hazardStripe: 'paint',
        glass: 'glass',
        brokenGlass: 'glass',
      },
      concrete: {
        ramp: [0.0, 0.2, 0.4, 0.55, 0.7, 0.8, 0.9, 1.0],
        grime: {
          size: 128, tile: 6.0, seed: 11, low: 0.86, high: 1.0,
          layers: [{ cells: [4, 4], weight: 0.5 }, { cells: [9, 9], weight: 0.3 }, { cells: [23, 23], weight: 0.2 }],
          stain: { cells: [3, 3], threshold: 0.62, depth: 0.1 },
        },
      },
      paint: {
        ramp: [0.0, 0.0, 0.45, 0.45, 0.45, 1.0, 1.0, 1.0],
        grime: {
          size: 128, tile: 3.0, seed: 23, low: 0.86, high: 1.0,
          layers: [{ cells: [32, 3], weight: 0.6 }, { cells: [7, 7], weight: 0.4 }],
        },
      },
      glass: {
        ramp: [0.4, 0.4, 0.6, 0.6, 0.8, 0.8, 1.0, 1.0],
        grime: {
          size: 64, tile: 2.0, seed: 37, low: 0.9, high: 1.0,
          layers: [{ cells: [3, 3], weight: 1.0 }],
        },
      },
    },

    /**
     * The yard's finishes (E5, D45): the same kit, its own set. Every
     * container is `corrugated` - a glossy ramp like paint's and a grime
     * with `ridges`: a cosine profile across the tile (`count` ridges per
     * `tile` metres, the troughs `depth` darker) under fine vertical
     * streaks and a stain - so the world-projected UVs (u along the face)
     * draw the same corrugation on every box, 2.4m a repeat, 9 ridges
     * to it. The ground and the fence are `wet`: a concrete a step lower
     * in its mid-tones with a hot band near square-on - the sheen of wet
     * asphalt under a floodlight - and a grime of broad dark puddles.
     * Glass and paint are the plant's. The yard's checks
     * (tests/yardlight.js) read the ground's pools and gaps against each
     * other and the sky, so `wet` moves them together.
     */
    yardFinishes: {
      fallback: 'corrugated',
      byPalette: {
        wardenGunmetal: 'corrugated',
        concrete: 'corrugated',
        hazardOrange: 'corrugated',
        concreteDark: 'wet',
        wardenSteel: 'paint',
        ductMetal: 'paint',
        hazardStripe: 'paint',
        glass: 'glass',
        brokenGlass: 'glass',
      },
      corrugated: {
        ramp: [0.0, 0.0, 0.4, 0.45, 0.5, 1.0, 1.0, 1.0],
        grime: {
          size: 128, tile: 2.4, seed: 41, low: 0.84, high: 1.0,
          layers: [{ cells: [48, 2], weight: 0.5 }, { cells: [5, 5], weight: 0.5 }],
          stain: { cells: [2, 2], threshold: 0.6, depth: 0.12 },
          ridges: { count: 9, depth: 0.22 },
        },
      },
      wet: {
        ramp: [0.0, 0.15, 0.3, 0.45, 0.6, 0.7, 0.8, 1.0],
        grime: {
          size: 128, tile: 8.0, seed: 43, low: 0.78, high: 1.0,
          layers: [{ cells: [3, 3], weight: 0.6 }, { cells: [11, 11], weight: 0.4 }],
          stain: { cells: [2, 2], threshold: 0.5, depth: 0.45 },
        },
      },
      paint: {
        ramp: [0.0, 0.0, 0.45, 0.45, 0.45, 1.0, 1.0, 1.0],
        grime: {
          size: 128, tile: 3.0, seed: 23, low: 0.86, high: 1.0,
          layers: [{ cells: [32, 3], weight: 0.6 }, { cells: [7, 7], weight: 0.4 }],
        },
      },
      glass: {
        ramp: [0.4, 0.4, 0.6, 0.6, 0.8, 0.8, 1.0, 1.0],
        grime: {
          size: 64, tile: 2.0, seed: 37, low: 0.9, high: 1.0,
          layers: [{ cells: [3, 3], weight: 1.0 }],
        },
      },
    },

    /**
     * Decals (E4): the marks a place picks up, as quads a centimetre proud
     * of a face, drawn from a 2x2 atlas mapdecals.js paints in code (a
     * stain, a drip, a wheel scuff, a hazard kerb). `lift` is that
     * centimetre; `seed` feeds the atlas's noise. Where they go is each
     * map's own list (`maps/plantdecals.js`), and Section 5 amended still
     * holds: none of them marks a climb.
     */
    decals: {
      atlasSize: 256,
      lift: 0.012,
      seed: 53,
    },

    /**
     * A box this wide AND this deep casts a shadow however thin it is. Roofs,
     * floor plates and decks are thin slabs; without this they sat out of the
     * shadow pass and the key light lit the building's interior as if it had
     * no roof (Section 4.1).
     */
    shadowCasterMinSpan: 2.0,

    ventHeight: 1.15,
    ventWidth: 1.1,
    /** Thickness of the duct floor where it spans a room. */
    ventFloorDepth: 0.2,
    /**
     * A mouth the Shade mantles into thickens to this, over this length. The
     * ledge probe samples six fixed heights above the feet and a thin slab can
     * fall between two of them, which made every v1 vent lip unclimbable
     * despite being correctly classified and marked.
     */
    ventLipDepth: 0.9,
    ventLipLength: 1.0,
    /**
     * The roof is inset this far from each end, so the mouth of a run has full
     * standing headroom. Without it a mantle onto the vent lip can never commit
     * — the destination capsule is standing height and would not fit — and the
     * vents would be unreachable.
     */
    ventMouthLength: 1.3,

    /** Counts, asserted at build time so the map cannot silently drift. */
    destructibleLightCount: 12,
    /**
     * Section 5 specifies 14. The v2 redesign grew the map to an 80x65 site
     * with a single continuous upper deck, and 14 nodes cannot express a graph
     * whose every link is a route the Warden can actually walk — which is the
     * failure Phase 4 flagged. See PROGRESS.md deviation 13.
     */
    waypointCount: 20,
    wardenSpawnCount: 4,
    /**
     * Section 5 specifies 1 fixed Shade spawn; Section 10.2 and Section 15
     * require multiple candidates to score for reinsert. Index 0 is the fixed
     * round-start spawn, 1..3 are reinsert-only insert points.
     */
    shadeSpawnCount: 4,
    plantSiteCount: 3,
    /**
     * Declared rooms, and the minimum number of independent Shade entries each
     * must have. A single-door room is a chokepoint the Warden can simply stand
     * in, so the requirement is enforced rather than trusted: entries are
     * derived from geometry by sampling the room boundary and floor.
     */
    roomCount: 5,
    roomMinEntries: 2,
    /**
     * v2 requirement 4: ways up that are not the Warden's staircases,
     * declared as `map.routes` (B5) and asserted at build. A minimum, not a
     * count: the reach rule finds routes the designer did not draw, and a
     * found route is declared, not deleted (D25).
     */
    stairlessRouteMin: 5,
    /** Spacing used when walking a room boundary looking for openings. */
    roomEntrySample: 0.3,
    /**
     * Sill heights above a room floor tested for a crouch-height opening, so a
     * window counts as an entry and not only a doorway. Capped well below the
     * ceiling: an opening the Shade cannot reach is not a way in.
     */
    roomEntrySillStep: 0.5,
    roomEntrySillMax: 4.0,
    /**
     * Grid spacing used when looking for holes in a room's floor or ceiling.
     * Finer than the boundary walk: a vertical shaft can be as narrow as a vent
     * (1.1m), and a coarse grid puts every sample point close enough to a duct
     * wall that the capsule clips it, hiding a hatch that is genuinely usable.
     */
    roomVerticalSample: 0.3,

    /**
     * Grid spacing for the Warden's reachable ground (`mapground.js`). Half a
     * metre: a third of the narrowest doorway, so a corridor is always several
     * cells across, and coarse enough that probing a column is cheap. Finer
     * buys nothing - the body it carries is 0.84m wide, so the grid is already
     * the more precise of the two.
     */
    wardenGroundCell: 0.5,

    /** Section 4.1: contact darkness faked with baked vertex tint. */
    vertexTintStrength: 0.45,
    vertexTintHeight: 1.2,

    /** Affordance markings (Section 5). Generated from the collision flags. */
    marking: {
      /**
       * Section 5, amended: there are no affordance markings.
       *
       * The stripes, chevrons, dashed hang edges and self-illuminated vent
       * panels are gone. A ledge is climbable because the geometry says so and
       * the body can reach it, and it has to LOOK climbable for the same
       * reason. Painting a hint on a shape that does not read is treating the
       * symptom.
       *
       * The plant site is marked, because a bomb site is information about
       * the objective, not a hint about traversal - but as the room (C7,
       * D8): the 2m pulsing ring said "plant here" while the plant is
       * anywhere in the room (20.1), so it went. The room's floor is tinted
       * instead: a multiply quad over every floor plate inside the site's
       * room (mapdecals.js, `bakeSiteTints`), white pulled toward
       * `hazardOrange` by this much. A multiply, so the tint is as dark as
       * the floor it is on - a dark vault stays dark, a lit hall reads
       * warm - and the lit-pools numbers move by a few percent, not by a
       * pool. 0.28 measured through the plain renderer: R over B up
       * 1.14-1.17x, luma down 7-9%. E6's post pipeline multiplies in linear
       * light, which darkens more for the same strength (0.2 read 12% on
       * the vault's floor), so 0.13: R over B up 1.09-1.13x, luma down
       * 5-8% on the plant's site floors. Argued under D44.
       */
      siteTintStrength: 0.13,
    },

    /** Lighting rig (Section 4, Section 4.1). */
    lighting: {
      hemisphereIntensity: 0.55,
      /** 12 destructible point lights. castShadow is false on all of them. */
      pointIntensity: 26,
      pointDistance: 18,
      pointDecay: 2,
      /** 2 directional fills; exactly one of them casts shadows. */
      keyIntensity: 1.15,
      fillIntensity: 0.35,
      keyDirection: [-0.45, -1.0, -0.35],
      fillDirection: [0.6, -0.55, 0.5],
      /** Emissive fixture mesh brightness, and its broken state. */
      fixtureEmissive: 1.4,
      fixtureEmissiveBroken: 0.0,
    },
  },

  // -------------------------------------------------------------------------
  // Audio (Section 14). All synthesized, three buses.
  // -------------------------------------------------------------------------
  audio: {
    masterGain: 0.7,
    busGain: { sfx: 0.85, ambience: 0.35, ui: 0.6 },
    /**
     * The player's mixer (I4): which setting multiplies each bus's design gain
     * above. 1 on all three is exactly the mix every audio check measures, and
     * the offline render never reads these (audio.js says why).
     */
    busSetting: { sfx: 'effectsVolume', ambience: 'ambienceVolume', ui: 'interfaceVolume' },
    /**
     * How fast the master follows a window losing or regaining focus, as a
     * `setTargetAtTime` time constant: 0.03s is inaudible inside a tenth of a
     * second and a few hundredths to full - quick enough to be a mute, slow
     * enough not to click.
     */
    blurTimeConstant: 0.03,
    /** Spatialisation defaults for PannerNode. */
    panner: { refDistance: 2.5, maxDistance: 55, rolloffFactor: 1.15 },
    /**
     * A one-shot whose straight line to the listener's ear a wall breaks is heard
     * through it (I5): a lowpass, and a drop in level. First guesses for Josh to
     * hear (D84). `sourceLift` lifts a source off the floor it is reported on,
     * so the ray is not asked to graze a floor plate.
     */
    occlusion: { cutoff: 700, gain: 0.5, sourceLift: 0.5 },
    /**
     * How far above a body's position (its centre) the ear is, metres (I5, I7).
     * One number for the two things that mean "the ear": the point an occluding
     * wall is asked about, and the point the live Web Audio listener stands at.
     */
    earRise: 0.6,
    /**
     * How long an offline render may take before `renderOffline` gives up and
     * answers null, wall-clock milliseconds (I9). Measured: 300 calls of
     * `renderOffline('lightBreak', 0.3)` had a median of 3.1ms and a worst of
     * 704.8ms (the first, the context's first use), so 20s is some
     * twenty-eight times the worst reading. It is a bound on a hung device and
     * not on a slow render, and it exists because an unbounded await here holds
     * a whole verify: this machine's audio device has been caught unfed for
     * 43% of a page while the context still read `running`.
     */
    renderBoundMs: 20000,
    /** The Warden's rifle reloading (I5): the click the player's own reload has always been, now placeable. */
    reload: { freq: 320, duration: 0.06, gain: 0.12 },
    /** A human Warden's torch key (I5): the armour click's square wave, brighter and shorter. */
    torchClick: { freq: 3600, duration: 0.018, gain: 0.14 },

    shadeFootstep: { highpass: 800, duration: 0.025, gain: 0.11 },
    wardenFootstep: { lowpass: 400, duration: 0.06, gain: 0.34, clickFreq: 2200, clickGain: 0.09 },
    gunfire: { duration: 0.09, sweepFrom: 5200, sweepTo: 380, gain: 0.42, tailCount: 3, tailDelay: 0.055, tailFalloff: 0.45 },
    knifeSwing: { duration: 0.13, bandpass: 1800, gain: 0.2 },
    takedown: { subFreq: 55, subDuration: 0.5, crackDuration: 0.09, gain: 0.6 },
    taser: { freq: 120, duration: 0.35, amRate: 42, gain: 0.3 },
    smoke: { duration: 1.5, sweepFrom: 4200, sweepTo: 260, gain: 0.22 },
    flashbang: { transientDuration: 0.06, ringFreq: 4000, ringDuration: 4, gain: 0.5 },
    grenade: { duration: 0.4, sweepFrom: 900, sweepTo: 60, gain: 0.5 },
    alarm: { freqLow: 660, freqHigh: 880, toneDuration: 0.3, gain: 0.28 },
    plantBeep: { freq: 1200, duration: 0.05, gain: 0.25, intervalStart: 1.2, intervalEnd: 0.12 },
    /** Low sine pad fading in as the detection accumulator rises above 50. */
    tension: { freq: 58, threshold: 50, maxGain: 0.22, fadeTime: 0.6 },
    lifeLost: { freqStart: 320, freqEnd: 90, duration: 0.9, gain: 0.4 },
    /** Hands slapping a face they cannot get over (B2): a dull, short thud. */
    scuff: { lowpass: 650, duration: 0.09, gain: 0.26 },
  },

  // -------------------------------------------------------------------------
  // Ambience (I1; D50: no music, the map's own sound carries it). One looping
  // bed per map, synthesised once from a private seeded generator (never the
  // simulation's streams - tests/rngdraws.js holds that count) and played
  // through the audio system's ambience bus. Every number is a first guess for
  // Josh to hear on the live site (D84), with its one-line why beside it.
  // -------------------------------------------------------------------------
  ambience: {
    /** Long enough that a drip or a gust is not a metronome, short enough to build in one click's idle. */
    loopSeconds: 12,
    /** The generator's seed; each bed adds its own salt so two maps are not the same noise. */
    seed: 0x414d4231, // "AMB1"
    /** Headroom of the bed's own level under the ambience bus, which the mixer (I4) will own. */
    bedGain: 1.0,
    /** Seconds for the bed to settle on a new room's level; the filter's time constant is a third of it. */
    easeSeconds: 1.0,
    /**
     * Louder in bigger rooms: log volume (m^3) from `smallVolume` to
     * `largeVolume` maps floor -> 1; outdoors and unroomed space count as larger
     * than the largest. 500 is the plant's offices, 4500 its Turbine Hall.
     */
    roomGain: {
      floor: 0.3,
      smallVolume: 500,
      largeVolume: 4500,
      /** The least a map's smallest room and its largest (outdoors, on the yard) may differ by; the yard's bays are the tightest case. */
      minRatio: 1.15,
    },
    beds: {
      plant: {
        salt: 0x504c4e54, // "PLNT"
        hum: {
          /** Twice the mains, as a transformer's core sings; 60 x 12s is a whole number of cycles. */
          fundamental: 60,
          /** Relative amplitude of partials 1..4: the second is strong in a real core, so it is here. */
          harmonics: [1, 0.55, 0.3, 0.15],
          /** The second partial has a near neighbour this far off it, and the two beat at this rate. */
          beatHz: 0.5,
          gain: 0.12,
        },
        drips: {
          count: 6, gain: 0.22,
          /** Seconds of ring-out kept; a drip's tail past the loop's end wraps into its start. */
          ring: 0.12, decay: 0.012,
          lowHz: 1500, highHz: 3200, q: 6,
          /** One drip lands this long before the loop's end so its tail always crosses the seam. */
          seamLead: 0.004,
        },
        vent: {
          /** Ducting is a low roar, not a hiss. */
          centre: 420, q: 0.7, gain: 0.07,
          /** A swell of this depth, this many whole times per loop. */
          depth: 0.45, swellCycles: 3,
        },
      },
      yard: {
        salt: 0x59415244, // "YARD"
        wind: {
          /** Two low-passes at this corner; the energy test reads it back. */
          cutoff: 320, q: 0.707, gain: 0.1,
          /** The wind never drops below this fraction of its level, and gusts ride on top. */
          base: 0.45,
          gusts: 4, gustMin: 2.0, gustMax: 4.5, gustHeight: 0.45,
        },
        horn: {
          /** A far ship's horn, a rare one: starts this fraction of the way round, so it is the one that crosses the seam. */
          at: 0.93, freq: 98, harmonics: [1, 0.55, 0.3, 0.15], gain: 0.1,
          attack: 0.4, hold: 1.3, release: 1.1,
        },
        clanks: {
          /** Soft metal on metal, a long way off. Inharmonic partials are what make it metal. */
          count: 2, gain: 0.05, decay: 0.35, partials: [830, 1290, 2010],
        },
      },
    },
  },

  // -------------------------------------------------------------------------
  // The radio voice (N1; the barks N2 wires to events). Formant bursts between
  // two squelches, one recipe per line, seeded within the recipe so a line is
  // never said exactly the same twice. Synthesised offline from a private
  // generator (never the simulation's streams). Every number is a first value
  // on Josh's ground (D84: a voice's character is personality), with its why.
  // -------------------------------------------------------------------------
  radio: {
    /** The generator's seed; each line adds its own salt, and each take its own index, so no two utterances share a stream. */
    seed: 0x52414431, // "RAD1"
    /** The cheap-radio channel: a two-pole high-pass and low-pass. Telephone-ish; it is what makes a synthetic voice read as a handset. */
    band: { low: 300, high: 3000 },
    /** tanh drive ahead of the band: a handset's mic amp clipping. Gentle, so the grit is felt and the words are not lost. */
    drive: 1.8,
    /** The last gain: under 1 so the filters' overshoot after the soft clip still stays inside full scale. */
    gain: 0.7,
    /**
     * The key-up and key-down. Both are noise through a band-pass at `centre`,
     * and both start (or end) on a hard edge, because the click is what a
     * listener hears as a radio. `level` is against the voice's peak of 1;
     * the gaps are the quiet either side of the words.
     */
    squelch: {
      inSeconds: 0.075, outSeconds: 0.05, level: 0.45,
      centre: 1800, q: 0.7,
      gapInSeconds: 0.07, gapOutSeconds: 0.05,
    },
    /**
     * The voice. Glottal saw through three band-pass formants; `q` and `weight`
     * are per formant (F1 widest, F3 faintest). The consonant is a short noise
     * burst at the head of a syllable.
     */
    voice: {
      formantQ: [6, 8, 10], formantWeight: [1, 0.7, 0.4],
      attackSeconds: 0.02,
      /** Syllable's decay exponent: under 1 so it keeps a body before it falls. */
      decay: 0.7,
      consonantSeconds: 0.018, consonantLevel: 0.35,
      /** Each syllable is between this and 1 of full stress. */
      stressFloor: 0.75,
    },
    /**
     * What a take may move, as a fraction either way, and never what a line
     * is: the recipe's counts, vowels and lengths stay. 15% on a syllable is
     * enough to hear two readings of one line.
     */
    take: { pitch: 0.04, length: 0.15, gap: 0.25, formant: 0.03 },
    /**
     * Formant triples (F1, F2, F3 Hz) after Peterson and Barney's adult male
     * means, rounded. Five vowels give the five lines vowel sequences that
     * differ by ear without a table of dozens.
     */
    vowels: {
      a: [800, 1200, 2500],
      e: [500, 1900, 2500],
      i: [300, 2300, 3000],
      o: [500, 900, 2400],
      u: [320, 800, 2300],
    },
    /**
     * A line's shape. `vowels` is one entry per syllable: a letter, or an
     * array of letters from which the take picks. `pitch` is the line's
     * starting Hz and `fall` the share of it lost by the end (negative rises,
     * as a question does). `consonant` is the chance a syllable has a noise
     * head. Counts differ (2, 3, 4, 3, 5) and so do length and pitch, so the
     * lines differ in more than one way a listener can hear. `text` is the
     * subtitle (N2): what a Warden would say on a handset, short; `site`'s `%s`
     * is the site's name, put in by the system that knows it.
     */
    lines: {
      contact: { salt: 0x434f4e54, syllables: 2, vowels: ['o', 'a'], pitch: 175, fall: 0.15, syllableSeconds: 0.13, gapSeconds: 0.06, consonant: 0.9, text: 'Contact!' },
      lost: { salt: 0x4c4f5354, syllables: 3, vowels: ['o', 'i', 'i'], pitch: 105, fall: 0.35, syllableSeconds: 0.2, gapSeconds: 0.09, consonant: 0.5, text: 'Lost him.' },
      heard: { salt: 0x48454152, syllables: 4, vowels: ['e', ['a', 'e'], 'u', 'i'], pitch: 150, fall: -0.1, syllableSeconds: 0.09, gapSeconds: 0.05, consonant: 0.7, text: 'Heard something.' },
      site: { salt: 0x53495445, syllables: 3, vowels: ['a', ['e', 'i'], 'o'], pitch: 135, fall: 0.2, syllableSeconds: 0.15, gapSeconds: 0.07, consonant: 0.6, text: 'Charge at %s - moving.' },
      onDuty: { salt: 0x4f4e4459, syllables: 5, vowels: ['o', 'u', 'u', 'i', 'a'], pitch: 160, fall: 0.25, syllableSeconds: 0.1, gapSeconds: 0.055, consonant: 0.4, text: 'Back on patrol.' },
    },
    /**
     * Where the lines are said (N2). A subtitle stays for `subtitleSeconds`:
     * long enough to read four words at a glance in a fight, short enough
     * that it is gone before the next thing is said. `bus` is the line's
     * place in the mix - a world sound, so it is placed at the Warden's body.
     */
    barks: {
      subtitleSeconds: 3,
      bus: 'sfx',
      /**
       * Never a chatterbox (N4). Two rules, both in seconds of simulated time:
       * no two barks closer than `minGapSeconds` unless the later line
       * *outranks* the earlier one, and no line said again inside its own
       * `cooldownSeconds`. A suppressed bark is dropped, never queued: a bark
       * is what the body just did, and a line that arrives late is a lie about
       * when it happened.
       *
       * The ranks are the order a listener needs them in: the site is the
       * round (a charge nobody called is a charge nobody defends), contact is
       * the next loudest, and going back on duty is the quietest thing she
       * says. Every rank is distinct, because a tie has no winner and the rule
       * would be whichever row the table happened to reach first.
       *
       * PROVISIONAL (the lead's, D84: a rule's tuning is not Josh's). The
       * numbers are a first fit to the lines' own lengths - a line runs about
       * 1-2s with its squelch, so 2s between any two is the floor at which
       * they never tread on each other.
       */
      rate: {
        minGapSeconds: 2,
        lines: {
          site:    { priority: 5, cooldownSeconds: 4 },
          contact: { priority: 4, cooldownSeconds: 6 },
          lost:    { priority: 3, cooldownSeconds: 6 },
          heard:   { priority: 2, cooldownSeconds: 5 },
          onDuty:  { priority: 1, cooldownSeconds: 8 },
        },
      },
    },
    /**
     * The check's thresholds (tests/radiovoice.js). Derived from the recipe,
     * not yet measured: the lead fits them to the first run's readings.
     */
    check: {
      minPeak: 0.05,
      /** RMS floor a squelch window must clear, against a voice of peak ~0.7. */
      squelchRms: 0.01,
      /** The gap's RMS must be under this share of the squelch-in's. */
      gapShare: 0.25,
      /** Share of energy under band.low / 2 and over band.high * 1.5; two poles at the corners leave little. */
      outOfBandShare: 0.1,
      /** Envelope cosine between two takes of a line; identical takes read 1. */
      sameTakeCeiling: 0.995,
      /** Takes of one line differ in length by under this share: twice take.length, since each syllable moves either way. */
      lengthShare: 0.3,
      /** Distance between two lines' features (see the check for its terms, each scaled so 1 is a clear difference). */
      minLineDistance: 1.0,
      frameSeconds: 0.01,
    },
  },

  // -------------------------------------------------------------------------
  // Effects and pools (Section 15)
  // -------------------------------------------------------------------------
  effects: {
    /** Fixed pool of 60 footprint decals, oldest recycled, fade over 6s. */
    footprintPoolSize: 60,
    footprintFadeTime: 6,
    footprintSize: 0.16,
    footprintLift: 0.012,
    /**
     * Ragdoll, realistic (D94): a moderate impulse along the hit's line, the
     * limbs trailing the tumble rather than flying, settled inside a second.
     * `ragdollDuration` is the hard cap the older checks read and is the same
     * number as `ragdollSettleSeconds`; the motion is tuned to reach the floor
     * just inside it, so the cap is a backstop and not what stops the body.
     */
    ragdollDuration: 0.9,
    ragdollSettleSeconds: 0.9,
    ragdollImpulse: 2.5,
    /** Upward part of the launch, m/s: a stumble, not a throw. */
    ragdollLift: 1.2,
    /** Tip-over speed about the axis across the hit, rad/s, and the random twist about the spine. */
    ragdollTumble: 7,
    ragdollTwist: 1.2,
    /** Roll about the hit's line as the body goes over, rad/s, signed by the twist. */
    ragdollRoll: 1.5,
    ragdollAngularDamping: 0.89,
    ragdollLinearDamping: 0.91,
    ragdollGravity: -18,
    /** Per-step motion (m or rad) under which the body is at rest: snapped and no longer stepped. */
    ragdollSettleFloor: 0.0006,
    /** Limbs trail the tumble: fraction of the gap closed a step, damping a step, lean per rad/s, and the cap. */
    ragdollLimbLag: 0.15,
    ragdollLimbDamping: 0.96,
    ragdollLimbGain: 0.17,
    ragdollLimbMaxDegrees: 35,
    /** Grounding blob under each actor (Section 4.1). */
    groundBlobRadius: 0.45,
    groundBlobMaxHeight: 3.0,
    groundBlobOpacity: 0.42,
    /** Generic particle pool shared by impacts and sparks. */
    particlePoolSize: 120,
    particleLifetime: 0.7,
    /** Sparks per bullet impact. Small: a burst of 30 must not flood the pool. */
    impactSparks: 5,
    /** Sparks per gadget detonation. */
    detonationSparks: 18,
    /** Section 17 assertion: active effects must return to 0 within 10s. */
    idleAssertionWindow: 10,

    /**
     * Dust (J6): the mark a landing and a failed climb leave on the air. One
     * fixed pool and one draw call, like the sparks; **`lookRng` draws only**
     * (H27), so a puff can never move what the Warden does next.
     */
    dust: {
      /** Cap on live motes for the whole game. A 4m landing is 36 and three of those stacked is the most a player makes in a lifetime of the pool. */
      poolSize: 96,
      /** Seconds a mote lives. Long enough to be seen settle, short enough that the 10s idle assertion is never close. */
      lifetime: 0.8,
      /**
       * Metres of fall under which a landing leaves nothing. Above the 0.35m
       * `stepHeight` so a kerb or a stair never smokes, below `softFall`
       * (1.2m) so a hop off a crate still lifts a faint puff - the landing
       * weight and the dust begin to say something at about the same place.
       */
      minFall: 0.5,
      /** Motes at the floor height, and at `shade.landing.hardFall` and past it; the count is a straight line between. A scuff is the floor's puff. */
      countMin: 6,
      countMax: 36,
      /** Outward speed in m/s of the same two ends: a puff that sits against the boots, and a ring that spreads about a body's width. */
      spreadMin: 0.8,
      spreadMax: 2.6,
      /** Upward speed in m/s a mote starts with, scaled up to half again by the fall. Dust lifts; it does not fly. */
      rise: 0.5,
      /** Metres from the contact point a mote starts at. A few centimetres, so a scuff's puff reads as the hands' and not as the wall's. */
      spawnRadius: 0.03,
      /** Velocity kept each fixed step, so the ring spreads fast and hangs. Air, not a thrown thing. */
      drag: 0.96,
      /** World size of one mote in metres at full scale; it grows in over `growTime` and shrinks out over the last `fadeTime`. */
      size: 0.5,
      growTime: 0.1,
      fadeTime: 0.4,
      /** Dim tan. A mote is unlit - a point sprite takes no light - so in a dark hall it shows exactly as bright as its colour, and a pale one is a lantern; this is the floor's own shade, thrown up. */
      color: 0x55524a,
      opacity: 0.6,
    },

    /**
     * The muzzle flash (J6): one point light that lives in the scene and is
     * switched, never added and removed - three recompiles every lit material
     * when the light count changes. It casts no shadow (Section 4.1: only the
     * key does) and is lit for the one frame the shot is drawn in.
     */
    muzzleFlash: {
      /** Candela. A fixture is 26 at 18m; this is a fixture's worth gone in a frame, so it lights a wall at 3m and the floor under the gun and means nothing past them. */
      intensity: 60,
      /** Metres to nothing: a room's width, the length of a firing lane's first bay. */
      distance: 9,
      decay: 2,
      /** Hot white-orange: it is flame, and the Warden's orange is the colour the game already uses for what is dangerous. */
      color: 0xffc27a,
      /** Metres along the aim, and down, from the eye to the muzzle of a rifle held at the shoulder. */
      forward: 0.7,
      drop: 0.14,
      /** The most fixed steps the flash outlives a frame that never starts. A frame clears it; this is for the steps a harness runs without one, so a flash is never left lit in a picture it was not drawn for. */
      maxSteps: 3,
    },

    /** Sparks a hand-plant throws on a metal surface (J6): the burst of a placed charge's detonation, a third of it - a palm on a rail, not a blast. */
    metalSparks: 6,
    /** The finishes (`map.finishes`, E4) that are metal. Concrete, wet asphalt and glass are the rest, and they do not spark. */
    metalFinishes: ['paint', 'corrugated'],
  },

  // -------------------------------------------------------------------------
  // Performance budget (Section 2 target, Section 16 check 29)
  // -------------------------------------------------------------------------
  performance: {
    /** "60fps on integrated graphics at 1080p" (Section 2). */
    targetFps: 60,
    /** The frame budget that target implies, in milliseconds. */
    frameBudgetMs: 1000 / 60,
    /**
     * How much of the budget the CPU side may take before the frame is at
     * risk. Integrated graphics are usually GPU-bound, so a CPU frame that
     * eats most of the budget on a dev machine will miss on Josh's.
     */
    cpuBudgetFraction: 0.5,
    /**
     * Frames the benchmark measures, and untimed frames it discards first.
     * 180 frames is 3s, which at 600rpm is exactly one magazine downrange.
     */
    benchmarkFrames: 180,
    benchmarkWarmupFrames: 30,
    /** Rounds that must actually be fired during the check-29 stress load. */
    stressRounds: 25,
  },

  // -------------------------------------------------------------------------
  // HUD and UI (Section 13)
  // -------------------------------------------------------------------------
  hud: {
    visibilityBarHeight: 190,
    killFeedMaxLines: 4,
    killFeedLineDuration: 5,
    /** Crosshair spread scale, pixels per degree. */
    crosshairPixelsPerDegree: 9,
    crosshairMinGap: 4,
    /** Lives pips (Section 13). */
    livesPips: 3,
    /** Objective prompt appears within this distance of a usable site. */
    promptRange: 3.0,
    /** Colour thresholds for the visibility bar. */
    visibilityHiddenBelow: 25,
    visibilityExposedAbove: 70,
  },

  // -------------------------------------------------------------------------
  // Hit and damage feedback (Section 13, amended - C3). One screen-space
  // quad drawn over the scene in the frame (systems/feedback.js), so the
  // pixel checks can see it where a DOM overlay would be invisible to them.
  // Sizes are in half screen heights (1 = from the centre to the top edge);
  // times are wall-clock seconds.
  // -------------------------------------------------------------------------
  feedback: {
    /** The hit marker: four diagonal strokes round the centre, on a landed knife, taser or round. */
    hitMarkerTime: 0.18,
    hitMarkerInner: 0.025,
    hitMarkerOuter: 0.065,
    hitMarkerThickness: 0.007,
    hitMarkerColor: 0xffffff,
    /** The damage direction: an arc on a ring round the centre, toward where it came from. */
    indicatorTime: 1.1,
    indicatorRadius: 0.32,
    indicatorWidth: 0.045,
    /** Half the arc, radians. */
    indicatorArc: 0.38,
    indicatorColor: 0xf07a25,
    /**
     * The vignette: the screen edge, from `vignetteInner` out, at
     * `vignetteMax` opacity when health is gone. The red is dark on
     * purpose: it takes light away from what it covers, and over a floor
     * darker than the red a vignette reddens without darkening. It went
     * from 0x6e100c to this with C7 (D44) - the site floors are a shade
     * darker and the bright ring left the frame, and the darkening the
     * check measures over site A (-9.0 luma at half health) fell to -7.6
     * against its 8; the vignette deepened rather than the check.
     */
    vignetteInner: 0.55,
    vignetteOuter: 1.35,
    vignetteMax: 0.85,
    vignetteColor: 0x580d0a,
  },

  // -------------------------------------------------------------------------
  // Room acoustics (I3). A parallel send off the sfx bus into a delay with
  // feedback, sized by the volume of the room the listener is in (the same
  // volume `ambience.js` reads): a small office keeps a sound a moment, the
  // Turbine Hall holds it, and anywhere outdoors is dry with one slap off the
  // ring. The dry path is untouched. Every number is a first guess for Josh to
  // hear on the live site (D84), with its one-line why beside it.
  // -------------------------------------------------------------------------
  acoustics: {
    /** The two volumes (m^3) the tail is pinned at, the plant's offices and its Turbine Hall, as `ambience.roomGain` pins its level. */
    smallVolume: 500,
    largeVolume: 4500,
    /** Seconds for the level to fall 60 dB (the RT60): a small office, and the Hall. Straight in log of volume between. */
    shortTail: 0.35,
    longTail: 1.8,
    /** The delay line's length at each end, seconds; the feedback is derived from it and the tail, never set by hand. */
    shortDelay: 0.03,
    longDelay: 0.085,
    /**
     * Samples in one Web Audio render block. A DelayNode's read is quantised to it, so a trip round the feedback loop
     * takes `delayTime + renderQuantum / sampleRate`, not `delayTime` (the Hall's 3721.7-sample line returns taps 3850
     * apart): the feedback is sized to that period. It is the renderer's constant, not a tuning knob - changing it
     * changes nothing the browser does.
     */
    renderQuantum: 128,
    /** How much of the sfx bus is sent in when indoors. */
    wet: 0.28,
    /** Outdoors: the one echo comes off the ring (the yard's perimeter wall); 0.22 s is 38 m there and back. It is sent in at `outdoorWet` and comes out at `outdoorSlapGain`. */
    outdoorSlapSeconds: 0.22,
    outdoorSlapGain: 0.35,
    outdoorWet: 1.0,
    /** The lowpass on the wet, Hz: air and plaster take the top off a room. It sits on the output tap, outside the feedback loop, so it colours and levels the wet once and does not set the decay. */
    damping: 3500,
    /**
     * The share of its amplitude the line loses on each pass round the loop, which `tailForVolume`'s feedback does not
     * count: `delayTime` is rarely a whole number of samples (the Hall's is 3721.68), so every pass the DelayNode reads
     * between two samples, linear interpolation is a lowpass, and the pulse the check reads its peak from flattens
     * a little more each time round. Measured 2026-12-01 off offline renders of an impulse at damping 3500, the tap
     * train's amplitude ratio per pass over `g` (the ladder: 500 m3 1.0000 at a whole 1323 samples, 800 0.9865, 1500
     * 0.9816, 2800 0.9827, 4392 0.9807, 4500 0.9781 at a half sample, the worst); the Hall with its delay forced to
     * 3722 whole samples took ratio exactly `g` and held 1.833s against the 1.784s aimed at; the 1.659s is the fractional read.
     * 0.022 is that worst, 1 - 0.9781. **It is tied to `damping` 3500 without being caused by it.** The lowpass is on
     * the output tap, so the signal going round the loop never passes through it and it cannot change what the loop
     * interpolates; what it changes is the *reading*, because a tail is measured from the peak to the last sample 60 dB
     * under it and a heavier lowpass lowers each tap's peak while raising its skirt, moving that crossing later. Swept
     * on the live node, the Hall reads 1.833s at 500 Hz, 1.746s at 2000, 1.659s at 3500, 1.571s at 8000 and 1.484s at
     * 16000 Hz and bypassed - the same decay read five ways. So 0.022 is a figure fitted at 3500 Hz: move `damping` and
     * re-measure it. (Sweeping `CONFIG.acoustics.damping` from a probe instead reads flat at 1.659s and is an artifact -
     * the change never reaches the module's own config object.)
     */
    lossPerPass: 0.022,
    /** Seconds for the verb to settle on a new room's values; the filter's time constant is a third of it, as the ambience's is. */
    easeSeconds: 1.0,
    /** What the check reads (tests/roomverb.js). A tail is measured from its peak to its last sample above -60 dB. */
    check: {
      /** The tail rendered at `largeVolume` over the one at `smallVolume`, at least (the curve says 5.1x); also the cap on what a map's own largest and smallest rooms are held to, since the yard's three bays are within 3% of one another. */
      minTailRatio: 3,
      /** The slap's peak is at least this share of `outdoorSlapGain` (the dry impulse is 1, and the lowpass takes some of an impulse's peak). */
      slapFloor: 0.1,
      /**
       * A measured tail may sit one delay line plus this far below the target less the shortfall `lossPerPass`
       * accounts for (the last tap above -60 dB is a whole number of taps). It no longer sits above: the feedback is
       * sized to the loop's period, the delay plus one `renderQuantum` (3850 samples for the Hall's 3721.7), and until
       * I10 that quantum lengthened every tail by up to 3.4% at the Hall and 9.7% at 500 m3, inside a slack this size
       * above the target that hid it.
       */
      slackSeconds: 0.03,
      /**
       * The flat share below its target the check let a tail sit before the shortfall was derived (2026-11-29: the
       * Hall 7.0% short, the yard's Bay C 2.7% and Bay B 3.0%). The derived shortfall has to stay inside it: a
       * derived allowance wider than the guess it replaced explains nothing.
       */
      shortfallCeiling: 0.1,
      /** Samples either side of the slap's time the second peak may be found in: one render block. */
      slapBlock: 128,
      /** After twice the slap's time nothing is above the slap's peak less this much, dB. */
      quietDb: -50,
      /** The ease is settled when the live value is within this share of the whole move. */
      settledShare: 0.05,
      /** Real seconds the check waits for the context's clock to run the ease; past it the context is not playing and the clause says so. */
      waitSeconds: 4,
      /**
       * Clause (d) holds a tone this loud (-80 dB) on the effects bus while it reads the live verb: the send is fed by
       * that bus alone, and a node whose every input is idle is not processed, so its gain's `.value` stands still
       * however far the clock runs (2026-11-30, the yard's red). Far under anything heard; enough to be a live input.
       */
      keepAliveGain: 1e-4,
    },
  },

  // -------------------------------------------------------------------------
  // Debug tooling (Section 17, 17.1)
  // -------------------------------------------------------------------------
  debug: {
    /** Overlay DOM refresh rate, Hz. Refreshing every frame is wasteful. */
    overlayRefreshHz: 10,
    /** FPS is averaged over this many frames so the readout is stable. */
    fpsSampleFrames: 30,
    /** Lines kept in the test-mode command log. */
    testLogLines: 6,
    /** Each distinct assertion message is logged at most this many times. */
    assertionLogLimit: 3,
    /** Assertions run every Nth fixed step rather than every step. */
    assertionInterval: 6,
    /** Floor plane tolerance: player Y is never below floorY minus this. */
    floorTolerance: 0.5,
    /**
     * Values a check may draw from the simulation's stream under a live AI
     * without declaring `drawsUnderAi` (H86). Measured, not picked: a full run
     * of each map on 2026-10-19 drew 1 to 9 under the AI in every check but
     * five - the gunfight, 71 to 19,513 - and H77's four runs put the worst of
     * the rest at 10. 25 is 2.5x over the trickle and 2.8x under the lightest
     * of the five. A check over it says why at its registration, or the runner
     * reds it.
     */
    /**
     * Characters of a check's detail line the headless runner keeps; past it
     * the line is cut with no ellipsis (TRAPS.md). A check registered
     * `census: true` that passes with a longer line is red (H91), because a
     * census is read for its readings and the cut takes the end of a line.
     * `scripts/suite.mjs` cuts at this number and `runnerguard.js` holds it.
     */
    detailBudget: 400,
    /**
     * The drawing buffer a check that reads no pixel may draw into for its own
     * length (J2d, `harness.cheapPicture`): measured at 49.4x the full 1280x720
     * picture on this machine's software renderer (J2c, P18) - 2,653ms a frame
     * to 54ms. It is not smaller because 320x180 keeps the full buffer's aspect
     * ratio, so nothing a check reads off the camera or the projection changes
     * shape; a smaller picture would buy time nobody is short of.
     */
    cheapPicture: { width: 320, height: 180 },
    /**
     * The bug report (H12): how far back the input journal reaches, in
     * simulation seconds, how many console lines it keeps, and how much of
     * each - a report is pasted into a message, so a stack trace is cut.
     */
    report: { inputSeconds: 30, logLines: 20, lineChars: 200 },
    drawsUnderAiBudget: 25,
    /** Frames the AUTO suite advances per stepFrames() unit of work. */
    autoTestMaxFrames: 2400,
    /**
     * Animation frames the suite waits for a lost WebGL context to be handed
     * back before giving up on re-running the checks it spoiled. Chrome
     * restores in well under a second once its GPU process is up again.
     */
    contextRestoreFrames: 600,
    /**
     * Wall-clock bound on the suite's pipeline drain (F11, D48). The drain
     * polls a fence so it can publish the heartbeat while it waits, and the
     * bound is only there so a fence that never signals cannot wait forever;
     * the blocking `getError` behind it finishes the job either way. Ten
     * minutes, which is twice the worst reading on record (265s).
     */
    pipelineWaitBudgetMs: 600000,
    /** Number of PRNG values compared in the determinism check. */
    prngCompareCount: 2000,
    /**
     * Section 16: "Regression set after any patch: 1, 3, 9, 13, 17, 20, 22,
     * 23, 27." Verbatim, so the runner is the spec rather than a paraphrase.
     */
    regressionSet: [1, 3, 9, 13, 17, 20, 22, 23, 27],
    /**
     * The redesign's contract, by check id, run with the set above (spec
     * 20.11, B9). Section 16's numbers were written for marked bands; these
     * are what a climb is now - the census, the rule with no exceptions,
     * the declared routes, a mantle through nothing, the tap and the hold,
     * the tell, the Warden on its ground, and the traversal fuzz. Every id
     * here runs on every map (D7): the mantle clauses and the cover clause
     * are tests/anymap.js, which searches the map it is on; the plant's
     * named checks stay in the full suite and out of the set.
     */
    regressionChecks: [
      'every-climbable-surface-can-actually-be-climbed',
      'the-climb-rule-has-no-exceptions',
      'every-approach-the-rule-names-is-a-climb-the-controller-makes',
      'every-stacked-climb-is-a-step-of-a-declared-route',
      'no-climb-the-rule-names-rises-through-a-solid',
      'tap-space-grabs-the-ledge-hold-space-climbs-it',
      'a-climb-beyond-reach-bumps-poses-and-sounds',
      'the-warden-never-leaves-its-ground',
      'traversal-fuzz-ten-thousand-steps-never-sticks',
      'a-round-stops-at-cover-and-reads-the-head-line',
    ],
    /** How many Section 16 checks there are, for coverage reporting. */
    specCheckCount: 29,
    /**
     * Cell size for the upper-deck flood fill. Small enough to find a Warden-
     * width gap, large enough that a 60x45 deck is a few thousand cells.
     */
    deckFloodCell: 0.6,
    /** Spacing used when sampling a waypoint link for walkability. */
    linkWalkSample: 0.3,
  },

  /**
   * L1: the pad. Every number here is a first guess - how the sticks and the
   * deadzone feel is movement and combat feel, and Josh owns that (D84). They
   * are here so he can turn them; the shipped values are only somewhere
   * sensible to start. No aim assist (Section 20.34): nothing here bends a
   * stick toward a target.
   */
  pad: {
    /** First guess. Radial; the stick is rescaled so it leaves the deadzone at zero. */
    deadzone: 0.15,
    /** First guess. Exponent on the left stick's rescaled magnitude; 1 is linear, so a half push walks at half pace. */
    moveCurve: 1,
    /** First guess. Exponent on the right stick's; above 1 gives fine aim near centre and a quick turn at the rim. */
    lookCurve: 2,
    /** First guess. Radians per second of yaw at full right-stick deflection (about 183 degrees a second). */
    lookYawRate: 3.2,
    /** First guess. Pitch at full deflection, slower than yaw because the view is wider than it is tall. */
    lookPitchRate: 2.2,
    /** First guess. How far an analog trigger must travel to count as held. */
    triggerThreshold: 0.5,
    /** The longest frame the look integrates, so a tab that slept does not spin the camera on waking. Not a feel number. */
    lookMaxDelta: 0.1,
    /** First guess. The left stick as a d-pad in the menus: fires once past `press`, again only after it falls under `release` - hysteresis and not auto-repeat, so a held stick is one step and a wobble near the line is not a burst. */
    menuStick: { press: 0.6, release: 0.3 },
  },

  settings: {
    /** Bounds and fixed scalars. Not user-adjustable, so they live here. */
    mouseSensitivityMin: 0.0004,
    mouseSensitivityMax: 0.008,
    /** The pad's look multiplier's ends (L4): a quarter to three times the shipped rates in `CONFIG.pad`. */
    padLookScaleMin: 0.25,
    padLookScaleMax: 3,
    adsSensitivityMultiplier: 0.65,
    /**
     * The field-of-view slider's ends (H9, D59). Both roles share them, and
     * `render.fov` sits inside them because it is what the defaults are.
     * This is the one range in here a player could gain something from: 100
     * degrees sees more of the room than 60 does. Narrow it and both sliders
     * narrow with it.
     */
    fovMin: 60,
    fovMax: 100,
    /** The volume slider's ends, which the settings page draws as 0 and 1. */
    volumeMin: 0,
    volumeMax: 1,
    /**
     * Which settings have ends, by the names of the two constants above that
     * are them (H21). Beside the defaults so the store finds a setting's
     * range from its key, and by name so no number is written twice. A stored
     * value outside its range is clamped to the nearer end and the rest of
     * the record kept - a hand-edited `fovShade: 500` is a wide camera, not a
     * reset - and `bounded-settings-load-clamped-and-keep-the-rest` holds it.
     */
    bounds: {
      mouseSensitivity: ['mouseSensitivityMin', 'mouseSensitivityMax'],
      mouseSensitivityY: ['mouseSensitivityMin', 'mouseSensitivityMax'],
      padLookScale: ['padLookScaleMin', 'padLookScaleMax'],
      fovShade: ['fovMin', 'fovMax'],
      fovWarden: ['fovMin', 'fovMax'],
      masterVolume: ['volumeMin', 'volumeMax'],
      effectsVolume: ['volumeMin', 'volumeMax'],
      ambienceVolume: ['volumeMin', 'volumeMax'],
      interfaceVolume: ['volumeMin', 'volumeMax'],
    },

    /**
     * Seed values for SETTINGS, nested deliberately.
     *
     * These used to sit at this level, next to the bounds, and two call sites
     * read `CONFIG.settings.difficulty` / `CONFIG.settings.matchLength` when
     * they meant the LIVE value. Both compiled, both looked right, and both
     * returned the default forever — so the Section 13 difficulty and match
     * length controls moved a label on screen and changed nothing in the game.
     *
     * Under `defaults` there is no name left to read by accident: a stale site
     * now reads `undefined` and fails loudly instead of quietly.
     */
    defaults: {
      /**
       * Look sensitivity, per axis (H9). `mouseSensitivity` is the
       * horizontal and stays the name it has had since Section 13 - it is in
       * a player's stored record already, and renaming it would throw their
       * setting away on the version bump H7's store does not do. Both are
       * radians per device unit, both inside the bounds above, and the ADS
       * multiplier scales both.
       */
      mouseSensitivity: 0.0022,
      mouseSensitivityY: 0.0022,
      /**
       * The pad's look sensitivity (L4): a multiplier on both axes of
       * `CONFIG.pad.lookYawRate`/`lookPitchRate`, which stay Josh's feel
       * numbers (D84). A scale and not a rate, so the player turns a dial and
       * the shipped feel stays what 1 means.
       */
      padLookScale: 1,
      invertY: false,
      /**
       * The field of view each role's camera sits at (H9). Two, because the
       * two are different pictures: a boom 2.2m behind the body and an eye in
       * a head. Both default to `CONFIG.render.fov`, which is what lets every
       * check written before H9 keep reading that constant as the camera's
       * resting FOV - `each-role-draws-with-the-field-of-view-its-setting-asks-for`
       * pins the two together so the agreement cannot rot quietly.
       */
      fovShade: 70,
      fovWarden: 70,
      /** The sprint's FOV kick (D90), `CONFIG.render.sprintFovKick` degrees: the feel Josh asked for, so on. */
      sprintFovKick: true,
      /**
       * Head-bob (H9): the camera riding with the stride. Off by default
       * (D59) - it is the option players most often want off, and off is
       * also the camera every measurement on record was taken against. The
       * amplitudes are `CONFIG.shade.camera.bob` and the Warden's.
       */
      headBob: false,
      /**
       * Hit-stop and screen shake (J2, D89 - "subtle"): the picture holds for
       * a beat on a knife or a finisher, and the camera shivers on a grenade
       * a few metres off. Both on by default, both cheap to turn off; the
       * sizes are `CONFIG.impact`.
       */
      hitStop: true,
      screenShake: true,
      masterVolume: 0.7,
      /**
       * The mixer under the master (I4): a multiplier on each bus's design
       * gain, so 1 is the mix the game was tuned at. There is no voice row
       * because the game has no voice lines for it to move.
       */
      effectsVolume: 1,
      ambienceVolume: 1,
      interfaceVolume: 1,
      /** Mute the master while the window or tab is not the one being played (I4). */
      muteUnfocused: true,
      /**
       * The Warden's radio lines as words on the HUD (N3). The sound is the cue
       * and the words are the option: a bark is a positional cue the Shade can
       * hear and place at her body, so off takes the text off the screen and
       * changes nothing about what is played, where, or whether the `bark` event
       * fires. On by default: the words are the only cue a player who cannot
       * hear the game gets.
       */
      subtitles: true,
      matchLength: 5,
      difficulty: 'medium',
      /** The debug gate (Section 17.1, amended): off is the playtest build. */
      debug: false,
      /**
       * The round-start briefing and controls card (C2). On, it goes up on
       * every route into a round - Play, Free roam, Next round - and holds
       * the round until any key; off, the round starts on the click.
       */
      briefing: true,
      /** Post-processing (E6): the bloom and the vignette. Off is the scene as drawn. */
      post: true,
      /**
       * Quality (H10): `low`, `medium`, `high`, or `auto`. `auto` is the
       * default because a friend opening the page has told us nothing about
       * their machine and the probe can ask it; until it has answered, and on
       * a level this build does not have, the game draws `medium` - the
       * picture every measurement on record was taken at. `?quality=` pins a
       * page load over this and is not stored.
       */
      quality: 'auto',
      /**
       * What `auto` last measured on this browser, or null for never. Null is
       * the whole record of "not probed yet": a second flag could disagree
       * with this one, and the probe always picks something. Typed
       * string-or-null like `lastMap`, which is why H7's store accepts it.
       */
      qualityAuto: null,
      /**
       * Which role Play starts you in (H5). `shade` is the competitive
       * match; `warden` is free roam, because a competitive Warden would
       * need a Shade AI and there is none - D56 asks whether there should
       * be. The menu's role row sets this and Play reads it.
       */
      role: 'shade',
      /**
       * The map the menu opens on when the URL names none (H5). A map is a
       * page load, so this is read by `requestedMapId` as the fallback
       * rather than applied to a map already built. It survives a reload
       * only once H7 puts SETTINGS in a store; until then it is the
       * last map of this page load, which is what the card highlights.
       */
      lastMap: null,
      /**
       * Whether this browser has been offered the first-run tutorial (H6).
       * Set when it is finished *or* skipped, because what it records is
       * "offered", not "passed". It survives a reload once H7 puts SETTINGS
       * in a store; until then the tutorial is offered once per page load.
       */
      tutorialSeen: false,
    },
  },

  // -------------------------------------------------------------------------
  // The first-run tutorial (H6). Thresholds for "the move happened", not for
  // what the move is - every one of these is read by `systems/tutorial.js`
  // against the controller's own state, never against a key press.
  // -------------------------------------------------------------------------
  tutorial: {
    /** Metres walked on the ground before the move prompt is satisfied. */
    walkDistance: 4,
    /** Of `shade.sprintSpeed`, so the prompt clears at a real sprint and not a brisk walk. */
    sprintFraction: 0.95,
    /**
     * Seconds after the last slide step that being inside a duct still counts
     * as having slid into it. A slide is about a second and a duct run is
     * several metres, so the body is usually still sliding when it is inside -
     * but a slide that ends a step after the mouth taught the move all the
     * same, and failing it would be a lie about what the player just did.
     */
    slideGrace: 1.5,
    /**
     * Metres the feet must end above where a climb began. A climb you fall out
     * of has taught nothing, and touching a ledge is not climbing it.
     */
    climbRise: 0.4,
  },

  // -------------------------------------------------------------------------
  // The main menu (Section 13, H5). Numbers for the card thumbnails, which are
  // rendered from the game's own geometry at boot - there are no asset files
  // in this project and a card does not add one.
  //
  // Every one of these is look rather than rule (D55) and was measured before
  // it was chosen: see `thumbnails.js` and the H5 entry in PROGRESS.md.
  // -------------------------------------------------------------------------
  menu: {
    /**
     * The window a page must fit without scrolling (H20): 720p, the smallest
     * a desktop player is likely to run in and the suite's own viewport.
     */
    fitHeight: 720,
    thumbnail: {
      /** 16:9, big enough to read a container stack and small enough to be a card. */
      width: 480,
      height: 270,
      /**
       * The eye, as fractions of the map's own longest horizontal extent: out
       * along a corner and up. These frame the whole site with a margin - out
       * at 0.95 left it in the middle third of the card and the rest black,
       * and much closer than this clips the far corner off a square site.
       */
      out: 0.72,
      up: 0.28,
      fov: 34,
      /**
       * The card's own light, on top of the map's rig. The maps are lit for a
       * dark stealth interior: unlit, the plant's roof at 100m reads at luma 1
       * and the whole card is black.
       */
      keyIntensity: 12,
      hemisphereIntensity: 5,
    },
  },

  /**
   * Idle life (J8): what a body does when nothing is asked of it. Presentation
   * only - it runs on the wall clock inside `updateVisual`, writes the two
   * arm groups' height and one group's yaw, and nothing the simulation reads -
   * and is still wherever no round is on screen (a menu, the briefing, a
   * pause). `entities/idlemotion.js` is the one reader.
   */
  idle: {
    /**
     * The breath: the shoulders rise this far (metres) above their built height
     * and fall as far below it, once a `period` of seconds. 2cm is what the
     * Warden's broad shoulders need to read at ten metres and is the most the
     * Shade's narrow ones carry before the arm looks to be shrugging; the
     * period is slow enough to read as lungs and not as a twitch - a rested
     * adult takes about four - and short enough that a few seconds of watching
     * a stopped body sees it come round twice. The Shade's own torso lift
     * (`POSE.breath`, 7s) is older and is left as it is: tests hold its
     * numbers, and the two together are a slow rise and a quicker shrug.
     */
    breath: { rise: 0.02, period: 3.4 },
    /**
     * Speed (m/s) at which the sway has gone to nothing, falling linearly from
     * full at a standstill. Under a walk (3.5 and 3.0) on purpose: a body
     * that is walking has a gait to read and a sway on top of it only
     * muddies the stride, and a crouch-walk (1.6) is already past it.
     */
    fadeSpeed: 1.2,
    /**
     * The neck: the head is on the new facing at once and the body comes round
     * to it with this time constant (s), so the helmet leads by about a third
     * of a second's worth of turn. `clamp` is the most the head may be off the
     * body (rad, about 52 degrees): a flick past it drags the body along
     * behind the head rather than twisting the neck round.
     */
    neck: { tau: 0.16, clamp: 0.9 },
    /**
     * The yard's wind on the Shade's hood: the hood turns this far about the
     * vertical (rad, about 3.4 degrees, which swings the rim of its opening
     * 1.3cm) once a `period` of seconds, with a faster gust (`gust`, a share
     * of the amplitude, at `gustRate` times the rate) on top so it never reads
     * as a pendulum. A yaw and not a roll because it is the one motion that
     * leaves the hood's width face-on alone, and `breathcensus.js` holds that
     * width. Only where the registry says the map is `outdoor`; the plant is
     * a closed building.
     */
    wind: { yaw: 0.06, period: 2.6, gust: 0.35, gustRate: 2.7 },
  },

  /**
   * Impact (J2): the picture holding for a beat on a blow and the camera
   * shivering on a blast. **These numbers are D89's "subtle", Josh's call of
   * 2026-11-22**, and `a-hit-stops-the-picture-without-costing-the-simulation-
   * a-step` holds them to it: a later tune that makes either heavy is a red
   * check and not a drift. `systems/impact.js` is the one reader.
   *
   * The hit-stop is **wall clock and it is banked, never dropped**: while it
   * runs the planner is fed nothing, and the time withheld is fed back on the
   * frames after, so the fixed step count across the window is exactly what it
   * would have been without it. The picture stops; the world loses nothing.
   */
  impact: {
    /** Seconds of wall clock the picture holds on a knife hit or a finisher's commit. */
    hitStopSeconds: 0.04,
    /**
     * A frag's shake, by the distance from the camera to the blast: full at
     * `shakeNearMetres`, nothing at `shakeFarMetres` and beyond, linear
     * between. A grenade across the yard is a sound, not a shiver.
     */
    shakeNearMetres: 2,
    shakeFarMetres: 8,
    /** The shake at full strength: metres on the camera's own position, degrees of roll. */
    shakeMetres: 0.012,
    shakeRollDegrees: 0.4,
    /** How long it takes to die away, and how fast it oscillates meanwhile. */
    shakeSeconds: 0.25,
    shakeHz: 18,
  },

  /**
   * Reactions (J7): how a body is drawn when it is hit. Presentation only, on
   * the wall clock inside `updateVisual`, and still behind a menu: it writes
   * the head, the arm groups and (a stagger only) the Warden's chest, and
   * nothing the simulation or either camera reads - a screen shake is a
   * different job. `entities/reactions.js` is the one reader. Every number is
   * a look, the lead's default until a picture says otherwise.
   */
  reactions: {
    /**
     * The Warden's flinch from damage, radians at full strength, decaying to
     * nothing over `time` seconds. The head moves most because it is what
     * reads at ten metres; the arms carry the rifle, so a smaller swing is
     * enough to jolt it. A quarter of a second is long enough to see and
     * short enough that the second knife hit of a two-hit kill lands on a
     * body that has finished the first.
     */
    flinch: { head: 0.18, arms: 0.15, time: 0.25 },
    /**
     * The stagger on a taser: the chest rocks back `lean` radians, peaking at
     * `peak` seconds and gone by `time`, over the stunned pose it is easing
     * into. The stun used to be a pose change and nothing else; a body that
     * has just been shocked goes back before it sags, and 0.35 is enough to
     * cross the sag's own 0.2 forward and show a lean the other way.
     */
    stagger: { lean: 0.35, peak: 0.12, time: 0.45 },
    /**
     * The Shade's flinch from a round or a frag: smaller than the Warden's,
     * because her body is slighter and the third-person camera frames it
     * small, and a shorter 0.2s so a burst reads as a run of jolts and not
     * one long wobble. A second hit restarts it rather than adding.
     */
    shade: { head: 0.15, arms: 0.10, time: 0.2 },
  },
};

// ---------------------------------------------------------------------------
// Keybindings (Section 2: rebindable map)
//
// Values are KeyboardEvent.code strings, or Mouse0/Mouse1/Mouse2. An action may
// have several bindings. input.js consumes this and exposes rebind().
// ---------------------------------------------------------------------------

export const DEFAULT_BINDINGS = {
  forward: ['KeyW', 'ArrowUp'],
  back: ['KeyS', 'ArrowDown'],
  left: ['KeyA', 'ArrowLeft'],
  right: ['KeyD', 'ArrowRight'],
  jump: ['Space'],
  crouch: ['ControlLeft', 'KeyC'],
  sprint: ['ShiftLeft'],
  fire: ['Mouse0'],
  ads: ['Mouse2'],
  reload: ['KeyR'],
  interact: ['KeyE'],
  melee: ['KeyF'],
  // K3: the Warden's torch, on the night map. Nothing for the Shade.
  torch: ['KeyT'],
  // M1: the Shade's night vision (D50): a toggle on her view, and nothing for the Warden.
  nightVision: ['KeyV'],
  // M3: the Shade's x-ray: thin things drawn through, within a range. One lens, so it and night vision are never both on.
  xray: ['KeyX'],
  gadget1: ['Digit1'],
  gadget2: ['Digit2'],
  gadget3: ['Digit3'],
  gadget4: ['Digit4'],
  pause: ['Escape'],
};

/**
 * L1: the pad's buttons, by action, as pad codes (gamepad.js). A separate map
 * from `DEFAULT_BINDINGS` on purpose: the controls page, `bindingConflicts()`
 * and the saved-bindings store all read that one, and a rebind saved from it
 * would drop a code it had never heard of. Movement and look are the sticks
 * and are not here. Roles share buttons - the Shade's melee and the Warden's
 * fire are both the right trigger, the Shade's interact and the Warden's
 * reload both X - which is safe because each role reads only its own actions.
 * First guesses, like everything about how the pad feels (D84).
 */
export const DEFAULT_PAD_BINDINGS = {
  jump: ['PadA'],
  crouch: ['PadB'],
  sprint: ['PadLS'],
  interact: ['PadX'],
  melee: ['PadRT'],
  nightVision: ['PadY'],
  xray: ['PadLB'],
  fire: ['PadRT'],
  ads: ['PadLT'],
  reload: ['PadX'],
  torch: ['PadY'],
  gadget1: ['PadUp'],
  gadget2: ['PadRight'],
  gadget3: ['PadDown'],
  gadget4: ['PadLeft'],
  pause: ['PadStart'],
};

/**
 * The controls page's headings (H20), in the order the page draws them. The
 * groups are the bindings' own order cut four ways, so the ring walks the
 * rows exactly as it did before there were headings: grouping is look only.
 * Every action is in exactly one group, and
 * `every-main-menu-row-is-reachable-and-actionable-from-the-keyboard` holds
 * that, so an action added to the map without a heading here is a red check
 * rather than a row the page silently drops.
 */
export const BINDING_GROUPS = [
  ['move', ['forward', 'back', 'left', 'right', 'jump', 'crouch', 'sprint']],
  ['fight', ['fire', 'ads', 'reload', 'interact', 'melee', 'torch', 'nightVision', 'xray']],
  ['gadgets', ['gadget1', 'gadget2', 'gadget3', 'gadget4']],
  ['system', ['pause']],
];

/**
 * The settings page's headings (H22), by the element id `_renderSettings`
 * gives each row, in the order the page draws them and the ring walks them.
 * The cut is the one H20 made on the controls page — look, audio, match,
 * system — and the same two rules hold it: a heading is not a control, so the
 * ring passes over it, and
 * `every-main-menu-row-is-reachable-and-actionable-from-the-keyboard` requires
 * the rows the page drew to be exactly these, in this order, so a setting
 * added without a heading is a red check rather than a row the page drops.
 *
 * Unlike `BINDING_GROUPS` this one *is* the draw order: the page reads it to
 * lay the rows out and reads it again to declare them, so the picture and the
 * keyboard cannot disagree about where a row is. Grouping stays look only —
 * every row does what it did (D55).
 */
export const SETTINGS_GROUPS = [
  ['look', ['bl-sens', 'bl-sensy', 'bl-pad-look', 'bl-fov-shade', 'bl-fov-warden', 'bl-bob', 'bl-sprint-fov', 'bl-stop', 'bl-shake', 'bl-inv', 'bl-post', 'bl-quality']],
  ['audio', ['bl-vol', 'bl-vol-fx', 'bl-vol-amb', 'bl-vol-ui', 'bl-mute', 'bl-subs']],
  ['match', ['bl-len', 'bl-diff', 'bl-brief']],
  ['system', ['bl-dbg', 'bl-reset']],
];

/**
 * Keys the browser default is suppressed for while the canvas has focus.
 * Deliberately excludes F5, F12 and anything with a modifier so reload and
 * devtools keep working.
 */
export const SUPPRESSED_KEYS = [
  'Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab', 'F3', 'F4',
];

/** Debug tooling keys (Section 17, 17.1). Not rebindable. */
export const DEBUG_KEYS = {
  toggleOverlay: 'F3',
  toggleTestMode: 'F4',
  test: {
    siteA: 'Digit1',
    siteB: 'Digit2',
    siteC: 'Digit3',
    toWarden: 'Digit4',
    godMode: 'KeyG',
    killShade: 'KeyH',
    instantPlant: 'KeyJ',
    cycleAiState: 'KeyK',
    refillGadgets: 'KeyL',
    cycleTimeScale: 'KeyT',
    runAutoTests: 'KeyY',
    /**
     * Section 16's regression set only. Not in the Section 17.1 table — added
     * because the spec names a subset "to run after any patch" and the full
     * suite is now large enough that people stop running it.
     */
    runRegressionSet: 'KeyU',
    /**
     * Block A7: draw `map.wardenGround`, the set that decides whether a plant
     * is legal. A debugging view of map data, never a marking, so it lives
     * here with the other test-mode keys and is inert unless F4 is open.
     */
    toggleWardenGround: 'KeyN',
  },
};

// ---------------------------------------------------------------------------
// Deep freeze so a stray assignment cannot silently retune the game.
// Runtime state never lives in CONFIG; mutable settings live in SETTINGS.
// ---------------------------------------------------------------------------

function deepFreeze(object) {
  for (const key of Object.getOwnPropertyNames(object)) {
    const value = object[key];
    if (value && typeof value === 'object') deepFreeze(value);
  }
  return Object.freeze(object);
}

deepFreeze(CONFIG);
deepFreeze(DEFAULT_BINDINGS);
deepFreeze(DEFAULT_PAD_BINDINGS);
deepFreeze(DEBUG_KEYS);
Object.freeze(SUPPRESSED_KEYS);

/**
 * Mutable, user-adjustable settings (Section 13 settings menu). Seeded from
 * CONFIG.settings defaults. This is the only mutable export in this module.
 */
export const SETTINGS = { ...CONFIG.settings.defaults };

/** Restore every setting to its CONFIG default. */
export function resetSettings() {
  Object.assign(SETTINGS, CONFIG.settings.defaults);
}
