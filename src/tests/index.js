/**
 * BLACKLINE - tests/index.js
 *
 * The AUTO suite's registrar.
 *
 * Section 3 gives the test harness no home, and Section 3.1 caps a module at
 * roughly 600 lines. The suite had grown to ~2400 lines inside main.js, which
 * is the composition root and had become the largest file in the project by a
 * wide margin. See PROGRESS.md deviation 16.
 *
 * Order here is the order the suite reports in: engine invariants first, then
 * the world, then the actors that move through it, then the systems that watch
 * them. A failure early in that list usually explains the ones after it.
 */

import { register as registerEngine } from './engine.js';
import { register as registerBoot } from './boot.js';
import { register as registerDeterminism } from './determinism.js';
import { register as registerSeeds } from './seeds.js';
import { register as registerRngDraws } from './rngdraws.js';
import { register as registerMap } from './map.js';
import { register as registerMaps } from './maps.js';
import { register as registerYard } from './yard.js';
import { register as registerWalkway } from './walkway.js';
import { register as registerYardLight } from './yardlight.js';
import { register as registerNavigation } from './navigation.js';
import { register as registerShade } from './shade.js';
import { register as registerMovement } from './movement.js';
import { register as registerClimbPress } from './climbpress.js';
import { register as registerScuff } from './scuff.js';
import { register as registerFootsteps } from './footsteps.js';
import { register as registerFeel } from './feel.js';
import { register as registerHang } from './hang.js';
import { register as registerGrabSlide } from './grabslide.js';
import { register as registerReadability } from './readability.js';
import { register as registerDeck } from './deck.js';
import { register as registerRoutes } from './routes.js';
import { register as registerAnyMap } from './anymap.js';
import { register as registerXray } from './xray.js';
import { register as registerLegibility } from './legibility.js';
import { register as registerWarden } from './warden.js';
import { register as registerWardenGround } from './wardenground.js';
import { register as registerDetection } from './detection.js';
import { register as registerAI } from './ai.js';
import { register as registerDifficulty } from './difficulty.js';
import { register as registerAISoak } from './aisoak.js';
import { register as registerCombat } from './combat.js';
import { register as registerAudio } from './audio.js';
import { register as registerGadgets } from './gadgets.js';
import { register as registerObjective } from './objective.js';
import { register as registerPlantRule } from './plantrule.js';
import { register as registerPlantPrompt } from './plantprompt.js';
import { register as registerPlantCensus } from './plantcensus.js';
import { register as registerDefuseLine } from './defuseline.js';
import { register as registerDefuseStart } from './defusestart.js';
import { register as registerGroundView } from './groundview.js';
import { register as registerFreeRoam } from './freeroam.js';
import { register as registerSettings } from './settings.js';
import { register as registerSettingsStore } from './settingsstore.js';
import { register as registerBindings } from './bindings.js';
import { register as registerCameraSettings } from './camerasettings.js';
import { register as registerVersion } from './version.js';
import { register as registerMenu } from './menu.js';
import { register as registerTutorial } from './tutorial.js';
import { register as registerDebugGate } from './debuggate.js';
import { register as registerBriefing } from './briefing.js';
import { register as registerRoundEnd } from './roundend.js';
import { register as registerFeedback } from './feedback.js';
import { register as registerDeathCam } from './deathcam.js';
import { register as registerPresentation } from './presentation.js';
import { register as registerVisual } from './visual.js';
import { register as registerOutline } from './outline.js';
import { register as registerKeyLight } from './keylight.js';
import { register as registerSiteTint } from './sitetint.js';
import { register as registerPost } from './post.js';
import { register as registerFigure } from './figure.js';
import { register as registerRigFigure } from './rigfigure.js';
import { register as registerWardenRig } from './wardenrig.js';
import { register as registerRealShade } from './realshade.js';
import { register as registerWardenReal } from './wardenreal.js';
import { register as registerHeadgear } from './headgear.js';
import { register as registerRealActs } from './realacts.js';
import { register as registerRealReach } from './realreach.js';
import { register as registerRealRagdoll } from './realragdoll.js';
import { register as registerBreath } from './breath.js';
import { register as registerBreathCensus } from './breathcensus.js';
import { register as registerBreathDrawn } from './breathdrawn.js';
import { register as registerPositionCensus } from './positioncensus.js';
import { register as registerAnimation } from './animation.js';
import { register as registerLook } from './look.js';
import { register as registerLookAtmosphere } from './lookatmos.js';
import { register as registerMapProps } from './mapprops.js';
import { register as registerMapDressing } from './mapdressing.js';
import { register as registerMapTextures } from './maptextures.js';
import { register as registerLookFont } from './lookfont.js';
import { register as registerPoseEye } from './poseeye.js';
import { register as registerStrikeRepeat } from './strikerepeat.js';
import { register as registerMaterials } from './materials.js';
import { register as registerYardMaterials } from './yardmaterials.js';
import { register as registerQuality } from './quality.js';
import { register as registerQualityHold } from './qualityhold.js';
import { register as registerBufferScale } from './bufferscale.js';
import { register as registerSmallWindow } from './smallwindow.js';
import { register as registerPixelFloors } from './pixelfloors.js';
import { register as registerQuiesce } from './quiesce.js';
import { register as registerQuiesceSites } from './quiescesites.js';
import { register as registerResetCensus } from './resetcensus.js';
import { register as registerSettleCircuit } from './settlecircuit.js';
import { register as registerGrabWorld } from './grabworld.js';
import { register as registerAudioContext } from './audiocontext.js';
import { register as registerAmbience } from './ambience.js';
import { register as registerRoomVerb } from './roomverb.js';
import { register as registerBarks } from './barks.js';
import { register as registerBarkRate } from './barkrate.js';
import { register as registerRadioVoice } from './radiovoice.js';
import { register as registerSolverQuery } from './solverquery.js';
import { register as registerAutoPick } from './autopick.js';
import { register as registerPerformance } from './performance.js';
import { register as registerRagdollSettle } from './ragdollsettle.js';
import { register as registerCrouchCam } from './crouchcam.js';
import { register as registerCrouchFeet } from './crouchfeet.js';
import { register as registerSkeleton } from './skeleton.js';
import { register as registerDoneDef } from './donedef.js';
import { register as registerRequestBuffer } from './requestbuffer.js';
import { register as registerAssetManifest } from './assetmanifest.js';
import { register as registerSoak } from './soak.js';
import { register as registerFuzz } from './fuzz.js';
import { register as registerPipelineWait } from './pipelinewait.js';
import { register as registerHeartbeat } from './heartbeat.js';
import { register as registerTraversalFuzz } from './traversalfuzz.js';
import { register as registerRegistry } from './registry.js';
import { register as registerSkipList } from './skiplist.js';
import { register as registerArgs } from './args.js';
import { register as registerBenchList } from './benchlist.js';
import { register as registerReaderNames } from './readernames.js';
import { register as registerSignedReadings } from './signedreadings.js';
import { register as registerOutlierPose } from './outlierpose.js';
import { register as registerBindingStore } from './bindingstore.js';
import { register as registerBugReport } from './bugreport.js';
import { register as registerCrashGuard } from './crashguard.js';
import { register as registerPauseMenu } from './pausemenu.js';
import { register as registerReplays } from './replays.js';
import { register as registerRunnerGuard } from './runnerguard.js';
import { register as registerRunnerCeiling } from './runnerceiling.js';
import { register as registerWarmupCost } from './warmupcost.js';
import { register as registerDetailDrift } from './detaildrift.js';
import { register as registerDetailFlush } from './detailflush.js';
import { register as registerTimedRenders } from './timedrenders.js';
import { register as registerAudioDevice } from './audiodevice.js';
import { register as registerTorch } from './torch.js';
import { register as registerNightVision } from './nightvision.js';
import { register as registerXrayDraw } from './xraydraw.js';
import { register as registerAlarmSeen } from './alarmseen.js';
import { register as registerAiSearch } from './aisearch.js';
import { register as registerHearing } from './hearing.js';
import { register as registerPatrol } from './patrol.js';
import { register as registerAiAlarm } from './aialarm.js';
import { register as registerAiGiveUp } from './aigiveup.js';
import { register as registerPatrolLeg } from './patrolleg.js';
import { register as registerCameraFeed } from './camerafeed.js';
import { register as registerCameraClip } from './cameraclip.js';
import { register as registerCameraEase } from './cameraease.js';
import { register as registerRealFeel } from './realfeel.js';
import { register as registerStairGround } from './stairground.js';
import { register as registerBodyClearance } from './bodyclearance.js';
import { register as registerIdleLife } from './idlelife.js';
import { register as registerReactions } from './reactions.js';
import { register as registerDustLight } from './dustlight.js';
import { register as registerImpactFeel } from './impactfeel.js';
import { register as registerCheapPicture } from './cheappicture.js';
import { register as registerSprintFov } from './sprintfov.js';
import { register as registerOcclusion } from './occlusion.js';
import { register as registerEar } from './ear.js';
import { register as registerPadInput } from './padinput.js';
import { register as registerPadMenu } from './padmenu.js';
import { register as registerPadRebind } from './padrebind.js';
import { register as registerPadGlyphs } from './padglyphs.js';
import { register as registerMixer } from './mixer.js';

/** @param {import('../ui/debug.js').DebugTools} debugTools */
export function registerAutoTests(debugTools) {
  registerEngine(debugTools);
  // Before the world: what the page does when there is no game to show (H4).
  registerBoot(debugTools);
  registerDeterminism(debugTools);
  registerSeeds(debugTools);
  // Who spends the two seeded streams, and when (H77). Beside the other two
  // seed checks because it is about the same stream they replay.
  registerRngDraws(debugTools);
  registerMap(debugTools);
  registerMaps(debugTools);
  registerYard(debugTools);
  registerWalkway(debugTools);
  registerYardLight(debugTools);
  registerNavigation(debugTools);
  registerShade(debugTools);
  registerMovement(debugTools);
  // Beside it, the two checks about the climb key and the drivers every
  // other climb check reaches a ledge with (H70).
  registerClimbPress(debugTools);
  registerScuff(debugTools);
  // I2: the floor under a foot - its class on the noise event, its radius, its sound.
  registerFootsteps(debugTools);
  registerFeel(debugTools);
  registerHang(debugTools);
  registerGrabSlide(debugTools);
  registerReadability(debugTools);
  registerDeck(debugTools);
  registerRoutes(debugTools);
  registerAnyMap(debugTools);
  // M2: the x-ray's rule, read off the built map - no frame is drawn.
  registerXray(debugTools);
  registerLegibility(debugTools);
  registerWarden(debugTools);
  registerWardenGround(debugTools);
  registerDetection(debugTools);
  registerAI(debugTools);
  registerDifficulty(debugTools);
  registerAISoak(debugTools);
  registerCombat(debugTools);
  registerAudio(debugTools);
  registerGadgets(debugTools);
  registerObjective(debugTools);
  registerPlantRule(debugTools);
  registerPlantPrompt(debugTools);
  registerPlantCensus(debugTools);
  registerDefuseLine(debugTools);
  registerDefuseStart(debugTools);
  registerGroundView(debugTools);
  registerFreeRoam(debugTools);
  registerSettings(debugTools);
  registerSettingsStore(debugTools);
  registerBindings(debugTools);
  registerCameraSettings(debugTools);
  registerVersion(debugTools);
  registerMenu(debugTools);
  registerTutorial(debugTools);
  registerDebugGate(debugTools);
  registerBriefing(debugTools);
  registerRoundEnd(debugTools);
  registerFeedback(debugTools);
  registerDeathCam(debugTools);
  registerPresentation(debugTools);
  registerVisual(debugTools);
  // Beside it, and out of it since H28: the inverted-hull outline on its own.
  registerOutline(debugTools);
  registerKeyLight(debugTools);
  registerSiteTint(debugTools);
  registerPost(debugTools);
  registerFigure(debugTools);
  // R1a: the rigged figure on a synthetic skeleton; it sets the real look, drives the Shade and updates the visual, draws no frame, and hands the look back.
  registerRigFigure(debugTools);
  // R2a: the same figure on the Warden: her clips, the rifle on the hand bone, the flash at its muzzle; sets real, updates the visual, draws no frame, hands the look back.
  registerWardenRig(debugTools);
  // R1b: the real Quaternius body on the Shade; it sets real, awaits the attach, drives her, updates the visual, draws no frame, and hands the look back.
  registerRealShade(debugTools);
  // R2b: the Warden on the real files: the body's height, the clips at her speed, the manifest rifle in the hand bone, the flash at its barrel tip; sets real, awaits the load, updates the visual, draws no frame, hands the look back.
  registerWardenReal(debugTools);
  // R1c: the hood and the helmet on the real figures' Head bones, in their own material and hull; sets real, awaits the attach, ticks the rig, draws no frame, hands the look back.
  registerHeadgear(debugTools);
  registerRealActs(debugTools);
  registerRealReach(debugTools);
  registerRealRagdoll(debugTools);
  // Beside it: the same hood over the same neck, at every phase of the
  // breath rather than the one phase the run arrived in (H31).
  registerBreath(debugTools);
  // And the census of what those two phases reach at all (H33).
  registerBreathCensus(debugTools);
  registerBreathDrawn(debugTools);
  registerPositionCensus(debugTools);
  registerAnimation(debugTools);
  registerLook(debugTools);
  // After it, because it drives that module's own instrument twice over and
  // compares the two frames: what the position chase does to which eye a pose
  // is photographed from (H46).
  registerPoseEye(debugTools);
  registerStrikeRepeat(debugTools);
  registerMaterials(debugTools);
  registerYardMaterials(debugTools);
  // After the pixel-reading modules: it is the one module that resizes the
  // drawing buffer, so anything it failed to put back is seen by the soak and
  // the frame-budget check rather than hidden behind them (H10).
  registerQuality(debugTools);
  // Beside it, and after it: the level held still while the menu bakes a set
  // of cards (H23). It resizes the drawing buffer for the same reason and
  // belongs on the same side of the pixel-reading modules.
  registerQualityHold(debugTools);
  // Beside them, and it draws no frame: the probe's pick is stored as the lower
  // of what it found and what was already there, so the map a friend opens
  // first cannot decide their level for good (H25).
  registerAutoPick(debugTools);
  // And the third module that resizes the drawing buffer, on the same side of
  // the pixel-reading checks for the same reason: it drives the renderer's
  // pixel ratio to each preset's, to hold every pixel floor in this suite to
  // being a fraction of the buffer rather than a number (H28).
  registerBufferScale(debugTools);
  // And the fourth, which asks what the third one's law implies: whether a body
  // is still legible once the buffer is small enough (H29).
  registerSmallWindow(debugTools);
  // Beside the other census checks, because it reads source text and draws no
  // frame: every pixel floor in this suite is a fraction of the buffer (H30).
  registerPixelFloors(debugTools);
  // And beside that one, because its subject is the helper all of those checks
  // frame a body with: what `quiesce()` says about the AI is what its body
  // passes, and the match it leaves is live in fact (H71).
  registerQuiesce(debugTools);
  // And next to it the other half of the same subject: not what the helper
  // says, but which of its thirty-one sites steps the world before it draws,
  // and therefore owes itself a match with no AI in it (H74).
  registerQuiesceSites(debugTools);
  registerResetCensus(debugTools);
  // And the third of the same subject: not what the helper says, nor which of
  // its sites steps the world, but which patrol circuit its settle got - the
  // clock draws it, and one node of twenty-one sends the Warden walking off the
  // spawn twelve one-frame sites grab it on (H80).
  registerSettleCircuit(debugTools);
  // And the fourth: not the helper's sentence, nor its sites, nor the circuit
  // its settle got, but the promise twelve of those sites rest on - that a
  // lens grab() advances neither the clock nor the picture (H76).
  registerGrabWorld(debugTools);
  // Beside it, and a census of the same shape: one module owns the audio
  // device's constructor, and an offline render gives the live context back
  // (H32).
  registerAudioContext(debugTools);
  // I1: each map's ambience bed, rendered offline: audible, seamless, seeded,
  // in character, and louder in a bigger room.
  registerAmbience(debugTools);
  // N1: the radio voice's five lines, synthesised in plain JS: alive, in band,
  // squelched, seeded, never the same take twice, and five different voices.
  registerRadioVoice(debugTools);
  // And the same shape one layer down: the swept solver's read-only queries
  // live in physicsquery.js, the world answers them from there, and both
  // halves write the one scratch set physicsscratch.js owns (H56).
  registerSolverQuery(debugTools);
  registerDoneDef(debugTools);
  // Beside donedef.js because it is the same kind of census and about the
  // instrument donedef.js uses: the Resource Timing buffer three of those
  // clauses read (H67). It fetches every module that ran, which is what
  // makes its own 'the buffer is past its default' clause a measurement.
  registerRequestBuffer(debugTools);
  // R0: the other half of that census - what the page may fetch from its own
  // origin's assets/, and what is on the disk there (D139).
  registerAssetManifest(debugTools);
  registerSoak(debugTools);
  registerFuzz(debugTools);
  // After fuzz.js on purpose: by then the run's pipeline tail has been paid
  // once, so this one's own drains answer in milliseconds (F11, D48).
  registerPipelineWait(debugTools);
  registerHeartbeat(debugTools);
  registerTraversalFuzz(debugTools);
  registerRegistry(debugTools);
  registerSkipList(debugTools);
  // Beside it, the other list of checks the gate does not count: the ones
  // `npm run bench` answers on the real GPU instead (H11).
  registerArgs(debugTools);
  registerBenchList(debugTools);
  // And the readers both of those censuses grep with: one module owns them,
  // and a local name may not claim the one it did not get (H68).
  registerReaderNames(debugTools);
  // H88: and the sites that group a reading or compare it across cases keep
  // its sign, which is the class H81 found by a whole job.
  registerSignedReadings(debugTools);
  // H89: the pixel floors at a settle pose the pinned seed never photographs.
  registerOutlierPose(debugTools);
  // H19: a rebind survives a reload.
  registerBindingStore(debugTools);
  // H12: Copy report on the pause menu, read back.
  registerBugReport(debugTools);
  // H14: a throw inside a step, met by the guard.
  registerCrashGuard(debugTools);
  // H15: every pause-menu route, and the confirm in front of them.
  registerPauseMenu(debugTools);
  // H13: every shipped replay, played back to its recorded end.
  registerReplays(debugTools);
  registerRunnerGuard(debugTools);
  // H133: the two checks that moved out of it, in the order they ran there.
  registerRunnerCeiling(debugTools);
  registerWarmupCost(debugTools);
  // H79: and which readings moved between the two runs of a map without
  // moving a verdict, which `flaky` cannot see.
  registerDetailDrift(debugTools);
  // H134: and that a run killed late still hands over the verdicts it had.
  registerDetailFlush(debugTools);
  // And the census of the clocks themselves: which checks time a render, and
  // which of them put a verdict on a number this renderer cannot measure
  // (H36, H41). After fuzz.js and pipelinewait.js, so its own two drains
  // answer in milliseconds rather than re-measuring the run's tail.
  registerTimedRenders(debugTools);
  // Last but one, and ahead of the device journal since H65: this check drives
  // **210** frames, a frame is a mark in that journal (H54), and so the
  // densest block of marks in the suite used to arrive after the journal had
  // been read. It is also the heaviest check and it leaves the world in a
  // known state.
  registerPerformance(debugTools);
  // Last on purpose: the journal's whole value is the window it covers, every
  // check before this one is window, and the unlock is up at registerAudio so
  // by here it is most of a run (H35). This reads and drives nothing, which is
  // what lets it sit after the heaviest check. **The import order says the
  // opposite and is not the registration order** - audiodevice.js is imported
  // above performance.js - so the order is a clause rather than a comment:
  // `the-device-journal-is-read-after-the-frames-that-feed-it` (H65).
  registerAudioDevice(debugTools);
  // K3: the Warden's torch on the night map. After the device journal's read,
  // where a new module goes until it has a reason to be elsewhere: it steps
  // and grabs but runs no frame through the audio, so it puts no mark in the
  // journal that read has closed (H65).
  registerTorch(debugTools);
  // K1: the Warden's SEARCH, behind cover and up at a top. After the journal
  // above on purpose: it steps the simulation and draws no frame, so it feeds
  // that journal nothing, and it ends in a fresh match like the AI checks.
  registerAiSearch(debugTools);
  // K2: what the Warden remembers of what it heard, room by room. After the
  // search it is the AI's sibling, and the same shape: it steps the simulation
  // and draws no frame, and ends in a fresh match.
  registerHearing(debugTools);
  // K7: the Warden's site-room check on a low round clock. Last, beside
  // K1's: it steps the AI and the objective and draws no frame.
  registerPatrol(debugTools);
  // K4: the Warden's one camera on the way in, and a trip walking it past the
  // lens. Beside K7's: it steps the AI and the gadgets, draws no frame, and
  // ends in a fresh match.
  registerAiAlarm(debugTools);
  // M1: the Shade's night vision; it steps and photographs through the lens, draws no frame of its own, ends in a fresh round.
  registerNightVision(debugTools);
  // M3: the x-ray, drawn; through a crate and never through a wall, in pixels.
  registerXrayDraw(debugTools);
  // M7: the placed camera found by its lens light from 6m; it photographs through its own lens and draws no frame of its own, which is what lets it sit after the device journal's read (H65).
  registerAlarmSeen(debugTools);
  // K5: the Warden gives up sooner on easy and re-alerts faster the second time; it steps the AI only and ends in a fresh match.
  registerAiGiveUp(debugTools);
  // K11: a patrol leg begun from anywhere reaches its node; it steps the AI alone and ends in a fresh match.
  registerPatrolLeg(debugTools);
  // M5: the alarm camera's feed on the Warden's HUD and the one camera given back; it drives frames of its own and ends in a fresh match.
  registerCameraFeed(debugTools);
  // J1: the third-person boom sphere-cast; it steps the Shade into a wall and updates the visual, draws no frame, ends in a fresh match.
  registerCameraClip(debugTools);
  registerCameraEase(debugTools);
  // R9: the real look's ground handling and classic's, read from the capsule's velocity on a clear runway; no frame, no mesh
  registerRealFeel(debugTools);
  // K15: a climbing cell outside its stair's declared width is never firm; it reads the map against the Warden's ground and drives nothing.
  registerStairGround(debugTools);
  // K16a: a segment the floor passes and the body does not is refused, found by the planner's own cell path, and the call is read from source in its order; it reads the ground and drives nothing.
  registerBodyClearance(debugTools);
  // J8: both figures breathe at rest, the Warden's head leads its body, the yard's wind moves the hood and the plant's air does not, and a menu stills all of it; it drives frames of its own and ends in a fresh match.
  registerIdleLife(debugTools);
  // J7: a knife hit jolts the Warden's head and arms, a taser rocks its chest back before the sag, a round jolts the Shade, a pause holds the flinch, and no camera moves; it drives frames of its own and ends in a fresh match.
  registerReactions(debugTools);
  // J6: dust by fall height, a scuff's puff, one unshadowed frame of muzzle flash, sparks on metal and the pool caps; it steps and photographs through the lens, draws a frame of its own and ends in a fresh match.
  registerDustLight(debugTools);
  // J2d: the cheap-picture scope cuts the drawing buffer and the post's targets for one check, holds the quality level against the frame's own sync, puts every number back exactly even when the body throws, and leaves the simulation's steps alone; it draws frames of its own and ends in a fresh match.
  registerCheapPicture(debugTools);
  // J2: a hit-stop holds the picture and costs the simulation no step, a frag shakes the camera by its distance, both sit under a setting and a pause freezes a stop; it drives frames of its own and ends in a fresh match.
  registerImpactFeel(debugTools);
  // J3: a ragdoll falls along the hit, its limbs trail the tip, it is at rest inside a second and then writes exactly nothing, and a reinsert clears it; it steps effects directly on both bodies and restores them, so it ends in the state it began.
  registerRagdollSettle(debugTools);
  // J9 (D90): the sprint's FOV kick - four degrees over a quarter second, given back exactly, on the wall clock, under the Warden's aim and its setting; it draws frames of its own and ends in a fresh match.
  registerSprintFov(debugTools);
  // I5: a sound across a wall is muffled, the Warden's reload and torch click sound where he stands, the alarm at its camera; it renders offline, steps one frame for the torch key, and ends in a fresh match.
  registerOcclusion(debugTools);
  // I7: the live listener stands at the human's ear and turns with the camera, on the Shade and on the Warden; it walks each body with the movement key, turns the camera with a mouse delta, and ends in a fresh match.
  registerEar(debugTools);
  // J16: a crouch and a stand-up carry the camera rest to rest with no frame above the standing height or below the crouched one, on whichever map the suite is on; it drives frames of its own and ends in a fresh match.
  registerCrouchCam(debugTools);
  // J17: the drawn Shade's feet stay on the floor through a crouch and a stand-up, none above the standing rest going down or below the crouched one coming up, on whichever map the suite is on; it drives frames of its own and ends in a fresh match.
  registerCrouchFeet(debugTools);
  // I3: a room holds its sound by its volume and outdoors only slaps it back, measured off offline renders and then through the live graph as the Shade walks out; it drives frames of its own and ends in a fresh match.
  registerRoomVerb(debugTools);
  // N2: each of the five radio lines is said once on the event that means it (a state entered, a return to patrol, the first beep after a plant) and never on a state that says nothing, at the Warden's body, with a subtitle that shows and clears; it steps fixed frames in a match with the AI off, puts the Warden back on its spawn after the clause that moves it, and ends in that fresh match
  registerBarks(debugTools);
  // N4: the Warden is never a chatterbox - the rate table is whole and ranked, the clock is the simulation's, a line waits out its own cooldown, inside the gap only a louder line is heard, a ten-second storm of entries says a handful of lines and queues none, and a new round starts her talking again; it moves only the barks' public clock, and ends in a fresh match with the AI off.
  registerBarkRate(debugTools);
  // I4: each bus slider reads through the live graph, a blur mutes the master and a focus gives it back, and the offline render ignores the lot; it drives the settings page and the window's focus events and restores both, so it ends in the state it began.
  registerMixer(debugTools);
  // L1: a synthetic pad climbs a ledge and plants a charge through the real input path, the deadzone and curve read to the formula, a vanished pad lets go of what it held, and one rendered frame lets Start pause; it draws that one frame at the cheap picture and ends in a fresh match.
  registerPadInput(debugTools);
  // L3: the pad walks the menu - d-pad and left stick (once per push, hysteresis, no repeat) move the ring, A opens settings and is spent, a slider steps and returns, B goes back, a rebind capture is left alone, a hidden menu leaves A to the game; it restores the pad, the settings and the page.
  registerPadMenu(debugTools);
  // L4: a pad button is rebound from the controls page with the pad itself (a key binds nothing into it, Start cancels), the game holds the new button and not the old, a reload keeps it and a record from before L4 loads the shipped buttons, and the pad look row scales a full right push; it restores the keymap, the stored record, the pad, the setting and the page.
  registerPadRebind(debugTools);
  // L2: after the pad was last touched the controls rows and the tutorial prompt name its buttons, after a key they name keys again, a resting pad changes nothing, and an action the pad has no button for still shows its key; it drives the real pad poll and a real keydown, restores the pad, and ends on the keyboard.
  registerPadGlyphs(debugTools);
  // O1a: both figures carry a skeleton as plain data, each bone within a millimetre of the joint read off the built figure, one root and no cycle, and nothing added to the scene the renderer walks; it builds two figures of its own and draws no frame.
  registerSkeleton(debugTools);
  // R3: the real look's fog, shadow type, tone mapping and grade are this map's own numbers, the shadow's edge is narrower than classic's, and classic puts back every value and the same pixels; it renders a few frames of its own and ends in classic.
  registerLookAtmosphere(debugTools);
  // R6: under the real look every prop model is drawn inside the bounds of a collision box that was already there, the collision world is the same before, during and after, the replaced solids hide and come back, and classic leaves no prop in the scene; it draws no frame and ends in classic.
  registerMapProps(debugTools);
  // R15: under the real look the set dressing (pipes, cables, trays, plates, paper, grime) is flush to a solid or flat on a floor, clear of every route, site, vent mouth, read and decal, casts and receives no shadow and costs a draw call a kind, and classic leaves none in the scene; it renders two frames through a lens and ends in the look it found.
  registerMapDressing(debugTools);
  // R4, R5: under the real look each finish the map uses wears its CC0 colour and normal map at the metres a tile it names, a patch of the ground reads busier than the grime, and classic gives back every material value and the same pixels; it renders a few frames of its own and ends in classic.
  registerMapTextures(debugTools);
  // R7: the real look sets the HUD and the menus in Big Shoulders Stencil (the face loaded from its manifest path alone, no listed element overflowing) and classic gives every family and weight back; it draws no frame and ends in classic.
  registerLookFont(debugTools);
}
