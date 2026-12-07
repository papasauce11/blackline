/**
 * BLACKLINE - post.js
 *
 * Post-processing (E6, D10): a bloom on the emissives and a vignette on the
 * frame's edge - the toon look is the scene's and this only adds light where
 * the scene already emits it and takes a little off the corners. Off,
 * `render()` is `renderer.render()` and nothing here costs a draw call.
 *
 * And, under the real look only (R3, D139), the renderer's filmic tone
 * mapping and a colour grade, both in the composite: the scene target is a
 * render target and three never tone-maps one, so the curve is applied here,
 * once, and `gradeAmount` 0 (classic) compiles to the composite this file
 * always had, pixel for pixel.
 *
 * Four passes over the scene's frame, all in one file because three's
 * EffectComposer lives in the addons bundle index.html deliberately does
 * not fetch (the import map pins one file):
 *
 *  1. the scene, into a full-size target (multisampled, so the edges are
 *     what the canvas had) - every object but the feedback quad;
 *  2. the bright pass: the frame thresholded on its luma, at half size,
 *     so what survives is the emissives - route-lit stages, lamp
 *     fixtures, a flash - and not a lit floor (a floor under a lamp reads
 *     0.4; the dimmest emissive 0.85);
 *  3. a separable Gaussian blur of that, `passes` times each way, at
 *     half size, ping-ponging between two targets;
 *  4. the composite to the canvas: the scene plus the blur times
 *     `strength`, times a vignette that falls from 1 at `vignetteInner`
 *     (of the half-diagonal) to `1 - vignetteStrength` at
 *     `vignetteOuter`; then the feedback quad (C3's hit marker and damage
 *     vignette) drawn over the top, on its own layer, so a white hit
 *     marker is not a bloom.
 *
 * The scene target is linear and the composite applies the output colour
 * space transform (`colorspace_fragment`), so the pixels on the canvas
 * are what they were plus the glow: every pixel check reads through this
 * when it is on (pixels.js's lens), because what ships is what is read.
 *
 * `postEnabled()` is the switch: `SETTINGS.post`, the settings row, **and**
 * the quality preset (H10, D60) - `low` draws no post whatever the row says,
 * and the row still remembers what the player chose. `CONFIG.render.post` is
 * the numbers. Layering (Section 3.1): as view.js - three and config.
 *
 * The Shade's night vision (M1) is a stage of the fourth pass when the post is
 * on - the composite, with the effect's shader spliced in - and its own two
 * draws (nightvision.js) when it is off. Off, none of it is in the frame.
 */

import * as THREE from 'three';
import { CONFIG } from './config.js';
import { postEnabled } from './quality.js';
import { NIGHT_VISION_GLSL, createNightVision } from './nightvision.js';

const PP = CONFIG.render.post;
/** The real look's grade numbers (R3); `gradeAmount` is what switches them on. */
const GR = CONFIG.lookAtmosphere.grade;

/** The layer the feedback quad draws on, over the composite (`render.overlayLayer`). */
const OVERLAY_LAYER = CONFIG.render.overlayLayer;

const VERTEX = /* glsl */`
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4( position.xy, 0.0, 1.0 );
}`;

// The scene target's alpha is the bloom mask: an opaque material writes 1,
// a body writes 0 (agentmesh.js, `NO_BLOOM`) - a body is not an emissive,
// and its rim at full meter is brighter than any lamp. A step, not a
// multiply: the multisample resolve leaves a body's edge pixels half
// covered - alpha 0.5, half the body's brightness - and a bright body's
// edge would bloom into a ring ten pixels wide round it.
const BRIGHT = /* glsl */`
uniform sampler2D tScene;
uniform float threshold;
varying vec2 vUv;
void main() {
  vec4 s = texture2D( tScene, vUv );
  float luma = dot( s.rgb, vec3( 0.2126, 0.7152, 0.0722 ) );
  float keep = smoothstep( threshold, threshold + 0.1, luma ) * step( 0.999, s.a );
  gl_FragColor = vec4( s.rgb * keep, 1.0 );
}`;

const BLUR = /* glsl */`
uniform sampler2D tSource;
uniform vec2 step;
varying vec2 vUv;
void main() {
  vec3 sum = texture2D( tSource, vUv ).rgb * 0.227027;
  sum += ( texture2D( tSource, vUv + step * 1.384615 ).rgb + texture2D( tSource, vUv - step * 1.384615 ).rgb ) * 0.316216;
  sum += ( texture2D( tSource, vUv + step * 3.230769 ).rgb + texture2D( tSource, vUv - step * 3.230769 ).rgb ) * 0.070270;
  gl_FragColor = vec4( sum, 1.0 );
}`;

const COMPOSITE = /* glsl */`
uniform sampler2D tScene;
uniform sampler2D tBloom;
uniform float strength;
uniform float vignetteInner;
uniform float vignetteOuter;
uniform float vignetteStrength;
uniform float aspect;
uniform float gradeAmount;
uniform float gradeSaturation;
uniform float gradeContrast;
uniform float gradeLift;
uniform vec3 gradeShadowTint;
uniform float gradeTintBelow;
uniform float gradeGrain;
uniform float gradeFrame;
varying vec2 vUv;
#ifdef NIGHT_VISION
${NIGHT_VISION_GLSL}
#endif
// R3: the real look's grade, on the tone-mapped linear frame. The grain's
// hash is the pixel and the frame counter post owns, never a clock.
vec3 grade( vec3 c, vec2 frag ) {
  float luma = dot( c, vec3( 0.2126, 0.7152, 0.0722 ) );
  vec3 g = mix( vec3( luma ), c, gradeSaturation );
  // A power about the 18% grey, not a line through it: a line crushes everything under a sixteenth to black, and this game lives there.
  g = 0.18 * pow( max( g, 1e-5 ) / 0.18, vec3( gradeContrast ) );
  g *= mix( gradeShadowTint, vec3( 1.0 ), smoothstep( 0.0, gradeTintBelow, luma ) );
  g += gradeLift;
  float h = fract( sin( dot( frag + gradeFrame * 17.0, vec2( 12.9898, 78.233 ) ) ) * 43758.5453 );
  g *= 1.0 + ( h - 0.5 ) * gradeGrain;
  return mix( c, g, gradeAmount );
}
void main() {
  vec3 c = texture2D( tScene, vUv ).rgb + texture2D( tBloom, vUv ).rgb * strength;
  #ifdef NIGHT_VISION
  c = nightVision( c, vUv, gl_FragCoord.xy, aspect );
  #endif
  vec2 p = ( vUv - 0.5 ) * 2.0;
  p.x *= aspect;
  float r = length( p ) / length( vec2( aspect, 1.0 ) );
  float edge = smoothstep( vignetteInner, vignetteOuter, r );
  c *= 1.0 - vignetteStrength * edge;
  gl_FragColor = vec4( c, 1.0 );
  #include <tonemapping_fragment>
  if ( gradeAmount > 0.0 ) gl_FragColor.rgb = grade( gl_FragColor.rgb, gl_FragCoord.xy );
  #include <colorspace_fragment>
}`;

/** One triangle over clip space, for the screen passes. */
function screenGeometry() {
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 2, 0, 0, 2], 2));
  return geometry;
}

/**
 * @param {THREE.WebGLRenderer} renderer
 */
export function createPost(renderer) {
  const size = renderer.getDrawingBufferSize(new THREE.Vector2());
  // Half floats: the targets are linear, and the game is dark - a floor at
  // sRGB 8 is linear 0.002, which an 8-bit target rounds to 1/255 and hands
  // back as 13. Every dark tone would have banded to grey.
  const target = (w, h, samples = 0) => new THREE.WebGLRenderTarget(Math.max(1, w), Math.max(1, h), {
    minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: samples > 0, samples,
    type: THREE.HalfFloatType,
  });
  let scene = target(size.x, size.y, PP.samples);
  let bright = target(size.x >> 1, size.y >> 1);
  let blurA = target(size.x >> 1, size.y >> 1);
  const rebuild = (now) => {
    scene = target(now.x, now.y, PP.samples);
    bright = target(now.x >> 1, now.y >> 1);
    blurA = target(now.x >> 1, now.y >> 1);
  };

  const uniforms = {
    bright: { tScene: { value: null }, threshold: { value: PP.bloomThreshold } },
    blur: { tSource: { value: null }, step: { value: new THREE.Vector2() } },
    composite: {
      tScene: { value: null }, tBloom: { value: null },
      strength: { value: PP.bloomStrength },
      vignetteInner: { value: PP.vignetteInner }, vignetteOuter: { value: PP.vignetteOuter },
      vignetteStrength: { value: PP.vignetteStrength }, aspect: { value: size.x / size.y },
      gradeAmount: { value: 0 }, gradeSaturation: { value: GR.saturation }, gradeContrast: { value: GR.contrast },
      gradeLift: { value: GR.lift }, gradeShadowTint: { value: new THREE.Vector3(...GR.shadowTint) },
      gradeTintBelow: { value: GR.tintBelow }, gradeGrain: { value: GR.grain }, gradeFrame: { value: 0 },
    },
  };
  const material = (fragment, u) => new THREE.ShaderMaterial({ vertexShader: VERTEX, fragmentShader: fragment, uniforms: u, depthTest: false, depthWrite: false });
  const quad = new THREE.Mesh(screenGeometry(), material(BRIGHT, uniforms.bright));
  quad.frustumCulled = false;
  const passScene = new THREE.Scene();
  passScene.add(quad);
  const passCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const brightMaterial = quad.material;
  const blurMaterial = material(BLUR, uniforms.blur);
  const compositeMaterial = material(COMPOSITE, uniforms.composite);
  // M1: the same composite with the night-vision stage defined in, sharing the
  // composite's uniforms by reference. Compiled when first used, not before.
  const night = createNightVision({ renderer, vertex: VERTEX, geometry: quad.geometry });
  const nightMaterial = new THREE.ShaderMaterial({
    vertexShader: VERTEX, fragmentShader: COMPOSITE, uniforms: { ...uniforms.composite, ...night.uniforms },
    defines: { NIGHT_VISION: '' }, depthTest: false, depthWrite: false,
  });

  let frames = 0;
  // A pixel check's hold on the grain's frame: null while the game plays.
  let heldGrain = null;
  const pass = (mat, to) => {
    quad.material = mat;
    renderer.setRenderTarget(to);
    renderer.render(passScene, passCamera);
  };

  // The feedback quad over a composite, on its own layer, unbloomed. The
  // scene's background comes off for it: a Color background clears the canvas
  // whatever `autoClear` says, and took the composite with it.
  const overlay = (world, camera) => {
    camera.layers.set(OVERLAY_LAYER);
    const autoClear = renderer.autoClear;
    const background = world.background;
    renderer.autoClear = false;
    world.background = null;
    // A throw in the draw must not leave the scene without its background or
    // the renderer without its clear.
    try {
      renderer.render(world, camera);
    } finally {
      world.background = background;
      renderer.autoClear = autoClear;
    }
  };

  // M3: the silhouettes go on top of the finished frame, post included and the
  // feedback quad not - a hit marker over the Warden's outline, not under it.
  let xrayView = null;
  let feedView = null;
  const silhouettes = (world, camera) => {
    if (xrayView && xrayView.drawing) xrayView.draw(renderer, world, camera);
    // M5: the alarm camera's panel goes on at the same point, over the same
    // finished frame, so each of the three paths below carries it.
    if (feedView) feedView.draw();
  };

  const post = {
    uniforms,
    /**
     * Freeze the grade's grain at one frame, so two grabs of an unchanged scene
     * read the same bytes under the real look. The suite holds it around every
     * check; the game in play never does. A check that needs the grain moving
     * calls `releaseGrain()` and holds again when done.
     */
    holdGrain(frame = 0) {
      heldGrain = frame & 1023;
    },
    releaseGrain() {
      heldGrain = null;
    },
    /** The last frame's passes, for the checks: 0 when off. */
    passes: 0,
    /** The targets' sizes, for the checks: the scene's full, the blur's half. */
    get sizes() {
      return { scene: [scene.width, scene.height], bloom: [bright.width, bright.height] };
    },
    /** The scene target, for a check that reads it back. */
    get sceneTarget() {
      return scene;
    },
    get enabled() {
      return postEnabled();
    },
    /** The Shade's night vision (M1): the player's toggle, and what moves it. @see nightvision.js */
    get nightVision() {
      return night.on;
    },
    setNightVision(on) {
      return night.setOn(on);
    },
    /** One fixed step: the grain moves. */
    tickNightVision() {
      night.tick();
    },
    /** Hold it dark while `allowed()` says no. */
    setNightVisionGate(allowed) {
      night.setGate(allowed);
    },
    /** The night-vision module, for the checks: its uniforms and the target of the post-off path. */
    get night() {
      return night;
    },
    /** The Shade's x-ray (M3): handed in once it is built, drawn over the finished frame. @see xray.js */
    get xray() {
      return xrayView;
    },
    setXray(view) {
      xrayView = view;
    },
    /** The alarm camera's live feed (M5), handed in once it is built. @see camerafeed.js */
    get feed() {
      return feedView;
    },
    setFeed(view) {
      feedView = view;
    },
    /**
     * Draw the frame: the scene through the passes when on, straight to
     * the canvas when off. The camera's layer mask is borrowed and given
     * back.
     */
    render(world, camera) {
      // One frame, one count: the renderer's info is reset here and not per
      // pass, so `renderer.info.render.calls` after a frame is the frame's -
      // the scene's draws plus the passes - whichever path drew it.
      renderer.info.autoReset = false;
      renderer.info.reset();
      const goggles = night.active;
      if (!postEnabled()) {
        if (goggles) {
          night.render(world, camera, (w, c) => {
            silhouettes(w, c);
            overlay(w, c);
          });
          post.passes = 1;
          return;
        }
        renderer.setRenderTarget(null);
        renderer.render(world, camera);
        silhouettes(world, camera);
        post.passes = 0;
        return;
      }
      const mask = camera.layers.mask;
      // The mask goes back in a `finally`: a throw anywhere in the frame (the feed's
      // own render, say) used to skip the restore after `overlay()` and leave the one
      // camera blind to `render.overlayLayer` for every later frame (H115).
      try {
        camera.layers.set(0);
        renderer.setRenderTarget(scene);
        renderer.render(world, camera);

        uniforms.bright.tScene.value = scene.texture;
        pass(brightMaterial, bright);
        let from = bright;
        let to = blurA;
        for (let i = 0; i < PP.blurPasses; i++) {
          uniforms.blur.tSource.value = from.texture;
          uniforms.blur.step.value.set(1 / from.width, 0);
          pass(blurMaterial, to);
          uniforms.blur.tSource.value = to.texture;
          uniforms.blur.step.value.set(0, 1 / to.height);
          pass(blurMaterial, from);
        }
        uniforms.composite.tScene.value = scene.texture;
        uniforms.composite.tBloom.value = from.texture;
        // The grain's frame: wraps well inside a float's exact integers.
        frames = (frames + 1) & 1023;
        uniforms.composite.gradeFrame.value = heldGrain === null ? frames : heldGrain;
        pass(goggles ? nightMaterial : compositeMaterial, null);

        silhouettes(world, camera);
        overlay(world, camera);
        post.passes = 3 + 2 * PP.blurPasses;
      } finally {
        camera.layers.mask = mask;
        // A throw between `setRenderTarget(scene)` and the composite pass leaves the
        // offscreen target bound for whoever draws next. The happy path already ends
        // on null (the composite pass sets it), so the read is free and the write
        // never happens there - which is what keeps the frame's call count inside its
        // budget (M10 left the target alone for exactly that; the guard has both).
        if (renderer.getRenderTarget() !== null) renderer.setRenderTarget(null);
      }
    },
    /** The targets follow the drawing buffer. */
    setSize() {
      const now = renderer.getDrawingBufferSize(new THREE.Vector2());
      if (now.x === scene.width && now.y === scene.height) return;
      for (const t of [scene, bright, blurA]) t.dispose();
      rebuild(now);
      uniforms.composite.aspect.value = now.x / now.y;
    },
    /**
     * The context came back (`view:contextrestored`). A restored context is a
     * new one, and three's `dispose` listener on a render target is the closure
     * of the WebGLTextures that first drew into it - the one the restore
     * replaced. So disposing a target that outlived the loss runs that listener
     * as well as the new one, and it deletes GL objects the old context took
     * with it: an INVALID_OPERATION from every delete, left in the error flag
     * for whoever reads it next (M1's low-quality read, after a quality change).
     * So the targets are replaced and the old ones let go undisposed - what they
     * held is gone, and nothing else refers to them.
     */
    contextRestored() {
      rebuild(renderer.getDrawingBufferSize(new THREE.Vector2()));
      night.forget();
      if (feedView) feedView.contextRestored();
    },
    dispose() {
      for (const t of [scene, bright, blurA]) t.dispose();
      for (const m of [brightMaterial, blurMaterial, compositeMaterial, nightMaterial]) m.dispose();
      night.dispose();
      quad.geometry.dispose();
    },
  };
  return post;
}
