/**
 * BLACKLINE — boot.js
 *
 * Building the world: the renderer, the scene, the one camera, the map, the
 * two actors and every system, in the order their dependencies dictate, and
 * the wiring between them. Split from main.js's `bootstrap()` (C3) for the
 * 600-line guard; the composition root keeps what runs the world - the
 * match, the loop, the fixed step and the frame - and destructures what is
 * built here into its own singletons.
 *
 * Layering (Section 3.1): this is the composition root's own code and may
 * import from anything, as main.js may. Nothing imports it but main.js.
 */

import { CONFIG, SETTINGS, rng } from './config.js';
import { createBugReport } from './bugreport.js';
import { createCrashGuard } from './crashguard.js';
import { createReplays, installReplayRoutes } from './replay.js';
import { VERSION } from './version.js';
import { Freefly } from './freefly.js';
import { Input } from './input.js';
import { Pad } from './gamepad.js';
import { PadMenu } from './padmenu.js';
import { bakeMap, listMaps, isNightMap, BAKE_SLICES } from './maps/index.js';
import { assetsReady } from './assets.js';
import { lookIsReal } from './look.js';
import { watchShadeRig } from './entities/shaderig.js';
import { watchWardenRig } from './entities/wardenrig.js';
import { wireRigCues } from './entities/rigcues.js';
import { createWardenGroundView } from './groundview.js';
import {
  createRenderer, createScene, createCamera, createToonGradient, resizeView, watchContextLoss,
} from './view.js';
import { createCameraOwnership } from './cameraowner.js';
import { createPost } from './post.js';
import { createXray } from './xray.js';
import { createCameraFeed } from './camerafeed.js';
import { installQuality } from './quality.js';
import { installLookAtmosphere } from './lookatmos.js';
import { installLookProps } from './mapprops.js';
import { installLookShafts } from './lightshafts.js';
import { installMapTextures } from './maptextures.js';
import { installLookFont } from './ui/lookfont.js';
import { saveSettings } from './settingsstore.js';
import { loadBindings } from './bindingstore.js';
import { wireMatchEvents } from './wiring.js';
import { Shade } from './entities/agent.js';
import { Warden } from './entities/enforcer.js';
import { createDetection } from './systems/detection.js';
import { createTorch } from './systems/torch.js';
import { createWardenAI } from './systems/ai.js';
import { createCombat } from './systems/combat.js';
import { createAudio } from './systems/audio.js';
import { createBarks } from './systems/barks.js';
import { createGadgets } from './systems/gadgets.js';
import { createObjective, CHARGE } from './systems/objective.js';
import { createEffects } from './systems/effects.js';
import { createDeathCam } from './systems/deathcam.js';
import { createFeedback } from './systems/feedback.js';
import { createPanels } from './panels.js';
import { createThumbnails } from './thumbnails.js';
import { createTutorial } from './systems/tutorial.js';
import { DebugTools } from './ui/debug.js';
import { registerAutoTests } from './tests/index.js';
import { registerAssertions } from './tests/assertions.js';
import { wireTestCommands } from './testcommands.js';

/**
 * @param {object} root what the composition root owns and the systems need
 * @param {object} root.emitter
 * @param {object} root.debugState the F3 field bag
 * @param {object} root.harness the AUTO suite's object, for the debug tools
 * @param {(options?: object) => object} root.initMatch
 * @param {(paused: boolean) => void} root.setPaused
 * @param {(value: number) => void} root.setTimeScale
 * @param {() => object} root.match the current match record, read live
 * @param {string} root.mapId which registered map to build (D1); the URL's, or the default
 * @param {(id: string) => void} root.goToMap reload the page on another map, for the menu's map cards
 * @param {(label: string, done: number, of: number) => Promise<void>} [root.onSlice]
 *   awaited between bake slices (H4), so the loading screen gets drawn. Absent,
 *   the bake runs straight through and this function still resolves.
 * @returns {Promise<object>} every singleton, by the name main.js keeps it
 *   under — or `{ unsupported: 'webgl2' }` when this browser cannot draw at all
 *   (H4), in which case nothing was built and nothing was added to a scene.
 */
export async function bootWorld({
  emitter, debugState, harness, initMatch, setPaused, setTimeScale, match, mapId, goToMap, onSlice, loop,
}) {
  const canvas = document.getElementById('bl-canvas');
  if (!canvas) throw new Error('bootstrap: #bl-canvas not found');

  // H12: what *Copy report* on the pause menu copies. Built and tapped first,
  // so the boot's own lines are in it; it reads the rest through the harness.
  // Not tapped under automation, whose console list names each line's caller.
  const bugReport = createBugReport({
    match, map: () => harness.map, seed: () => rng.seed, settings: SETTINGS,
    assertions: () => (harness.debugTools ? harness.debugTools.assertionFailures : 0),
    crashGuard: () => crashGuard,
  });
  if (!navigator.webdriver) bugReport.tapConsole();

  // H4: no WebGL2, no renderer, and nothing below this line can be built. The
  // refusal goes back up rather than throwing: main.js has a sentence for it,
  // and a stack trace on the index.html error panel is not one.
  const renderer = createRenderer(canvas);
  if (!renderer) return { unsupported: 'webgl2' };

  const scene = createScene();
  const camera = createCamera();
  scene.add(camera);
  // E6: the bloom and the vignette. The camera sees the overlay layer too,
  // so with the post off the feedback quad still draws in the one pass.
  const post = createPost(renderer);
  camera.layers.enable(CONFIG.render.overlayLayer);

  // Section 4: 4-step gradient map generated in code via DataTexture. Created
  // here in the composition root and passed down, because both the maps and
  // entities/ need it and neither may import the other (Section 3.1).
  const gradientMap = createToonGradient(CONFIG.render.toonSteps);

  // R0 (D139): the manifest, and in the real look the files it lists, before
  // the bake. Its own step with its own label so #bl-boot names it, and not a
  // bake slice: BAKE_SLICES, `bootBake.slices` and the bake's yields count the
  // bake's work and the checks that read them stay true with no asset on disk.
  await assetsReady(lookIsReal());
  if (onSlice) await onSlice('assets');

  // D1: one map per page load, from the registry. Every system below takes
  // it at construction; another map is another page load (maps/index.js).
  //
  // H4: a slice at a time, awaiting `onSlice` between them, because the bake is
  // ~900ms on the plant and a locked main thread means the loading screen the
  // page has been told to draw is never drawn. The slice count is recorded so
  // `the-bake-yields-the-page-a-frame-to-paint` can read what the real boot did
  // rather than only what a bake it drove itself does.
  const bake = bakeMap(mapId, { gradientMap });
  const bakeStart = performance.now();
  let label;
  let yields = 0;
  while ((label = bake.step()) !== null) {
    if (onSlice) {
      await onSlice(label, bake.slices, BAKE_SLICES);
      yields++;
    }
  }
  const map = bake.map;
  debugState.bootBake = {
    map: mapId, slices: bake.slices, yields, ms: Math.round(performance.now() - bakeStart),
  };
  scene.add(map.root);
  // Block A7: the Warden's reachable ground, drawable from the F4 panel.
  // Hidden by default; `test:toggle-warden-ground` shows it.
  const groundView = createWardenGroundView(map.wardenGround);
  scene.add(groundView.root);

  debugState.map = map.id;
  debugState.map = map.id;
  debugState.collisionBoxes = map.collision.boxCount;
  debugState.mapLedges = map.ledges.length;

  const shade = new Shade({ collision: map.collision, gradientMap, emitter });
  scene.add(shade.mesh);
  scene.add(shade.groundBlob);
  scene.add(shade.cameraRig);
  shade.reset(map.shadeSpawns[0]);
  // R1a: the rigged figure, only when config names a model (null today).
  await watchShadeRig(shade, gradientMap);

  const warden = new Warden({ collision: map.collision, gradientMap, emitter });
  scene.add(warden.mesh);
  scene.add(warden.groundBlob);
  scene.add(warden.cameraRig);
  warden.reset(map.wardenSpawns[0]);
  // R2a: the rigged Warden, only when config names a model (null today).
  await watchWardenRig(warden, gradientMap);

  // K3: the rifle-mounted torch, on a night map only - on any other `null`,
  // and nothing was added to the scene. It rides the Warden's camera rig, so
  // it goes where the AI or the human looks, and detection is handed it below.
  const torch = createTorch({ night: isNightMap(mapId), warden, emitter });

  // The one camera's owner, now both rigs exist. Combat's finisher and the
  // death camera are handed `set` so they take the camera the same way the
  // frame does, rather than reaching for it.
  const cameraOwner = createCameraOwnership({ camera, scene, shade, warden, emitter });
  const setCameraOwner = (owner) => cameraOwner.set(owner);

  // Section 7: light sampling, the visibility meter, the Section 4.2 feedback
  // and the noise field. Built after both actors, because it seeds the meter
  // from the Shade's spawn rather than letting it ramp up from zero.
  const detection = createDetection({ map, emitter, torch });
  detection.reset(shade);

  // Section 11. The AI fills the same intent a human fills in free-roam; the
  // composition root is what steps the controller with it, so there is exactly
  // one path into the Warden.
  const gadgets = createGadgets({ map, emitter, detection });
  const wardenAI = createWardenAI({ map, warden, detection, gadgets, emitter });

  // Section 8. The finisher needs the camera and the time scale, so it is
  // handed the same two functions the composition root uses rather than
  // reaching for them.
  // Section 17.1 test mode: the Shade ignores damage while set. The `G`
  // command (testcommands.js) toggles it in the shared bag; the F3 overlay
  // shows it from the same place, so there is one value.
  const isGodMode = () => !!debugState.godMode;
  const combat = createCombat({
    map, emitter, detection, ai: wardenAI, scene, camera, setTimeScale, setCameraOwner, isGodMode,
  });
  // Section 14. Listens on the emitter and is unlocked by the first gesture,
  // because a context built before one starts suspended (Section 15).
  const audio = createAudio({
    emitter, listener: shade, map, warden, torch,
    role: () => (match() ? match().role : CONFIG.match.humanRole),
  });
  // N2: what the Warden says on her radio, and on which event.
  const barks = createBarks({ emitter, audio, warden });
  const effects = createEffects({ scene, emitter });
  // R2a: in the real look the Warden's flash is drawn at her rifle's muzzle,
  // on the hand bone; the shot's ray and hit are still the eye's.
  effects.dust.muzzleOf = (actor, target) => actor === 'warden' && Boolean(warden._rig) && warden._rig.muzzleWorld(target);
  // C3: the hit marker, the damage direction and the health vignette, drawn
  // in the frame over the scene for whichever actor the human is driving.
  const feedback = createFeedback({
    scene, camera, emitter, shade, warden,
    role: () => (match() ? match().role : CONFIG.match.humanRole),
  });
  feedback.warm(renderer, scene);
  // Section 10.2's death camera and Section 15's respawnShade. Built before
  // objective so the reinsert can be handed the whole restore rather than half
  // of it; the two callbacks are late-bound because each needs the other.
  let objective = null;
  const deathCam = createDeathCam({
    scene, camera, emitter, effects, setCameraOwner,
    forceReinsert: () => objective.forceReinsert(shade, warden),
  });
  objective = createObjective({
    map, emitter, detection, ai: wardenAI, gadgets,
    respawnShade: (target, spawn) => deathCam.respawnShade(target, spawn),
  });
  // R1d: what the real figures act out that is not locomotion: the plant, the reload, a hit.
  wireRigCues({
    emitter, shade, warden,
    planting: () => objective.round.plantProgress > 0,
    reloading: () => combat.weapon.reloading,
    // The defuse is proximity, not a held key (objective.js): it gains progress and tops the retain clock up in the same step, and a step that does not gain lets the clock fall, so a full clock is "gaining now".
    defusing: () => objective.round.defuseProgress > 0 && objective.round.defuseRetain >= CONFIG.round.defuseRetainTime,
  });

  // The HUD, the scoreboard, the menu and the briefing, and what their
  // buttons do (panels.js); the handlers read the live objects through getters.
  // H5: a picture of every registered map for the menu's cards, rendered from
  // the game's own geometry with the live renderer and the one camera. Built
  // here and *started* by the composition root after `window.BLACKLINE` is
  // published, so none of it is inside the boot a player waits on.
  const thumbnails = createThumbnails({ renderer, camera, gradientMap });

  // H6: the first-run chain. It watches `sim:step` and writes nothing on the
  // Shade, so it is built after the actors and before the panels that draw it.
  const tutorial = createTutorial({ emitter, shade: () => shade, map: () => map });

  // H14: a throw in a frame, at the window or in a promise stops the match
  // where it was and the menu's crash page says so. Continue goes back to the
  // pause page, from which Resume and Main menu are the player's to pick.
  const crashGuard = createCrashGuard({
    seed: () => rng.seed,
    halt: () => { loop.stop(); setPaused(true); menu.show('crash'); },
    resume: () => { loop.start(); menu.show('pause'); },
  });

  let input = null;
  let replayRoutes = null;
  const { hud, scoreboard, menu, briefing, tutorialPanel } = createPanels({
    initMatch, setPaused, objective: () => objective, audio: () => audio, match,
    map: () => map, input: () => input, maps: listMaps(), goToMap, thumbnails,
    emitter, tutorial, report: () => bugReport.text(), crashGuard,
    saveReplay: () => (replayRoutes ? replayRoutes.download() : null),
  });

  // M3: the x-ray looks at the Warden, the placed camera and the planted charge,
  // and is drawn by the post over the finished frame.
  const xray = createXray({
    map, scene, shade, warden,
    alarm: () => gadgets.alarm,
    alarmRoot: effects.alarmFixture,
    charge: () => (objective.round.charge === CHARGE.PLANTED ? objective.round.chargeAt : null),
  });
  post.setXray(xray);

  // M5: the alarm camera's feed, on the Warden's frame only - the gate is who is
  // driving. It borrows the one camera and gives it back.
  post.setFeed(createCameraFeed({
    renderer, camera, scene, emitter,
    alarm: () => gadgets.alarm,
    gate: () => match() && match().role === 'warden' && !menu.open && !scoreboard.open && !briefing.open,
  }));

  wireMatchEvents({
    emitter, hud, audio, combat, shade, warden, deathCam, effects, scoreboard, objective, gadgets,
    post, menu, briefing, xray,
  });

  input = new Input(canvas);
  // L1: built here and handed in, because input.js may import config only.
  input.pad = new Pad();
  // L3: the menu is built before the pad, so the pad's reader is wired here and reaches it through the poll.
  const padMenu = new PadMenu({ pad: input.pad, menu });
  input.onPadPoll = () => padMenu.poll();
  // H19: the keymap a player left last time, row by row.
  debugState.bindingStore = loadBindings(input);
  // H13: every round journaled from its `initMatch`, a step at a time. A step
  // starts in main.js's `fixedStep` (`before`) and ends at `sim:step`.
  const replays = createReplays({
    match, map: () => map, shade: () => shade, warden: () => warden, objective: () => objective,
    input: () => input, initMatch, build: () => VERSION.commit || VERSION.source,
  });
  emitter.on('match:init', () => replays.begin());
  emitter.on('sim:step', () => replays.after());
  // Built after input, which it reads, and parked on a Shade spawn at eye
  // height so re-enabling it from the console starts somewhere sensible.
  const freefly = new Freefly(input, {
    x: map.shadeSpawns[0].position.x,
    y: map.shadeSpawns[0].position.y + CONFIG.shade.standHeight * CONFIG.shade.eyeHeightRatio,
    z: map.shadeSpawns[0].position.z,
  });

  canvas.addEventListener('mousedown', () => {
    input.requestLock();
    audio.unlock();
  });

  window.addEventListener('resize', () => {
    const size = resizeView(renderer, camera);
    if (size) {
      post.setSize();
      emitter.emit('view:resize', size);
    }
  });
  watchContextLoss(canvas, debugState, emitter);

  // H10: the quality preset in force, applied to the live objects now that the
  // key light and both figures' hulls are in the scene. `onProbed` is how the
  // level `auto` measures on a first boot survives a reload: the probe writes
  // it into `SETTINGS` and this is what puts it in the store (H7).
  // It writes `debugState.quality` itself, whenever the level or the probe's
  // reading moves, so there is nothing to assign here - and assigning the
  // return value would replace that record with the thinner one it hands back.
  installQuality({ renderer, post, scene, map, debugState, onProbed: () => saveSettings() });
  // R3: the real look's fog, hard shadows and grade, put on and taken off by `look.js` - after the quality preset, whose shadow map it leaves alone.
  installLookAtmosphere({ renderer, scene, post, mapId, keyLight: map.keyLight, lamps: map.lights });
  // R6: the real look's props, drawn over the solids that are already crates and cabinets; `map.lookProps` is what a check reads them from.
  map.lookProps = installLookProps({ map });
  // R17: the real look's faint shaft under each lamp, kept in time by the frame; `map.lookShafts` is what a check reads them from.
  map.lookShafts = installLookShafts({ map, mapId, emitter });
  // R4, R5: the real look's CC0 surfaces on the map's finishes, put on and taken off by `look.js` the same way.
  installMapTextures({ renderer, mapId, materials: map.materials, finishes: map.finishes, root: map.root });
  // R7: the real look's one font on the HUD and the menus; the face is fetched only when `real` is on.
  installLookFont();

  const debugTools = new DebugTools({ input, emitter, debugState, harness });
  registerAssertions(debugTools, harness);
  registerAutoTests(debugTools);
  wireTestCommands({ harness });
  // Last: until here a throw is the boot's, and index.html's panel says so.
  crashGuard.install(window);
  replayRoutes = installReplayRoutes({ replays, map: () => map, menu, setPaused, goToMap, emitter });

  return {
    renderer, post, scene, camera, input, debugTools, freefly, map, shade, warden, detection, wardenAI,
    combat, audio, gadgets, objective, effects, deathCam, feedback, hud, groundView, menu, scoreboard,
    briefing, cameraOwner, thumbnails, tutorial, tutorialPanel, bugReport, crashGuard, replays, barks,
  };
}
