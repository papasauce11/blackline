/**
 * BLACKLINE — wiring.js
 *
 * The emitter listeners the composition root hangs between systems: a
 * message from one system that becomes a call on another, or a line on the
 * HUD. Systems never import each other (Section 3.1); this is where their
 * events meet. Called once from bootstrap after every system exists.
 */

import { SETTINGS } from './config.js';
import { sayOutcome } from './ui/scoreboard.js';
import { contextRestored } from './quality.js';
import { clearReactions, flinch, stagger } from './entities/reactions.js';

/**
 * @param {object} s the built systems and actors, by name
 */
export function wireMatchEvents(s) {
  const { emitter, hud, audio, combat, shade, warden, deathCam, effects, scoreboard, objective, gadgets } = s;
  const { post, menu, briefing, xray } = s;

  // M1: the Shade's night vision. Her step sends the key's press (the Warden's
  // step does the same for the torch); the post owns the state and draws it. A
  // round starts without it, it is held dark behind every panel that covers
  // the picture, and the grain moves once per fixed step so a seed's pixels
  // are the same every run.
  emitter.on('nightvision:toggle', () => {
    post.setNightVision(!post.nightVision);
    // M3: the goggles have one lens - whichever goes on takes the other off.
    if (post.nightVision) xray.setOn(false);
  });
  emitter.on('xray:toggle', () => {
    xray.setOn(!xray.on);
    if (xray.on) post.setNightVision(false);
  });
  emitter.on('match:init', () => {
    post.setNightVision(false);
    xray.setOn(false);
  });
  emitter.on('sim:step', () => {
    post.tickNightVision();
    xray.step();
  });
  const dark = () => !menu.open && !scoreboard.open && !briefing.open;
  post.setNightVisionGate(dark);
  xray.setGate(dark);
  // A restored context is a new one: what was drawn into before the loss is let
  // go undisposed, not disposed into the old context's listeners (post.js).
  emitter.on('view:contextrestored', () => {
    post.contextRestored();
    contextRestored();
  });

  // Frag blasts are damage from outside combat; combat still owns applying
  // it, and god mode (Section 17.1) with it.
  emitter.on('gadget:damage', (event) => {
    if (event.target === 'shade') combat.applyDamage(shade, event.amount, 'shade', event.source, event.at);
  });
  emitter.on('objective:life-lost', (event) => {
    hud.push(`life lost - ${event.remaining} left`);
    audio.play('lifeLost');
  });
  emitter.on('deathcam:guard', (event) => {
    // Loud on purpose. This firing means the countdown stopped advancing, which
    // is a bug somewhere upstream; the guard is the safety net, not the design.
    console.warn(`[deathcam] wall-clock guard fired after ${event.after.toFixed(2)}s — forced the reinsert`);
  });
  emitter.on('objective:planted', (event) => hud.push(`charge armed at ${event.site}`));
  // N2: the Warden's radio line, as a subtitle. The sound is barks.js's; this is the words.
  // N3: the gate is on the words and not on the bark - barks.js has already
  // placed the sound by the time this runs, and a setting that silenced the
  // event would silence the cue the Shade is meant to locate by ear.
  emitter.on('bark', (event) => { if (SETTINGS.subtitles) hud.say(event.text, event.seconds); });
  // J4: the Warden's kneel. One line per attempt, not per frame - the event is
  // raised as progress leaves 0, so a resume inside the retain window says nothing.
  emitter.on('objective:defuse-start', (event) => hud.push(`defusing at ${event.site}`));
  // The countdown running out and the death camera's guard forcing it both end
  // in a reinsert, and the guard raises its own event straight after: a second
  // line for the second thing, so the player can tell they were moved by the
  // game and did not wait the countdown out.
  emitter.on('objective:reinsert', (event) => hud.push(`reinserted - ${event.lives} left`));
  emitter.on('objective:reinsert-forced', () => hud.push('reinsert forced'));
  // Section 9.2: the siren, the HUD ping, and the Shade marked for 2s. The
  // marking itself lives on gadgets; this is the ping.
  emitter.on('gadget:alarm', () => hud.push('ALARM - shade detected'));
  emitter.on('gadget:alarm-destroyed', (event) => hud.push(`alarm camera destroyed - ${event.by}`));
  emitter.on('combat:takedown', () => hud.push('takedown'));
  emitter.on('combat:knife-hit', (event) => hud.push(`knife hit - warden ${Math.round(event.remaining)}`));
  // J7: a body is drawn flinching from what hit it. Combat says who was hit and
  // from where (`at` is the attacker's position, or none for a blow with no
  // source); the Shade and the Warden are told apart by the target. A taser
  // does no damage and so raises no `combat:damage`: its own event is the
  // stagger, and a stun is only ever a taser's. Nothing here reaches a camera.
  emitter.on('combat:damage', (event) => {
    if (event.target === 'warden') flinch(warden, event.at);
    else if (event.target === 'shade') flinch(shade, event.at);
  });
  emitter.on('gadget:taser', (event) => {
    if (event.hit === 'warden') stagger(warden);
  });
  // A new round or a respawn starts on a body that is not mid-reaction.
  for (const name of ['match:init', 'combat:respawn', 'objective:reinsert']) {
    emitter.on(name, () => {
      clearReactions(shade);
      clearReactions(warden);
    });
  }
  // Section 10.2: the Shade's death takes a life, ragdolls the body and hands
  // the camera to a free-look view of the killer for the countdown.
  emitter.on('combat:death', (event) => {
    if (event.target !== 'shade') return;
    deathCam.begin(shade, warden);
  });
  // C4: the round's end is a HUD line over the scene for `roundEndDelay`;
  // the death camera, if the last life was the end, stays on the killer for
  // that long too, and the intermission takes both down.
  emitter.on('objective:round-end', (event) => {
    hud.push(`round ${event.number} to the ${event.winner} - ${sayOutcome(event.outcome, event.reason)}`);
  });
  emitter.on('objective:intermission', () => deathCam.restore());
  // Section 15's ragdoll-lite. A body that stays is also the only feedback
  // that a takedown actually landed on something.
  emitter.on('combat:death', (event) => {
    if (event.target !== 'warden') return;
    warden.ragdolled = true;
    const dx = warden.position.x - shade.position.x;
    const dz = warden.position.z - shade.position.z;
    const length = Math.hypot(dx, dz) || 1;
    warden.mesh.position.set(warden.position.x, warden.feetY, warden.position.z);
    effects.ragdoll(warden.mesh, { x: dx / length, z: dz / length });
    hud.push('warden down');
  });
  emitter.on('objective:intermission', () => {
    scoreboard.show({ rounds: objective.rounds, score: objective.score, matchOver: objective.matchOver });
  });
  emitter.on('ai:throw', (event) => {
    const from = { x: warden.position.x, y: warden.eyeY, z: warden.position.z };
    const dx = event.at.x - from.x;
    const dz = event.at.z - from.z;
    const length = Math.hypot(dx, dz) || 1;
    gadgets.throwGadget(event.type, from, { x: dx / length, y: 0.2, z: dz / length }, 'warden');
  });
}
