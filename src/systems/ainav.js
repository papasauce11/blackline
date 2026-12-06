/**
 * BLACKLINE — systems/ainav.js
 *
 * How the Warden gets somewhere (Section 11: no pathfinding library): A* over
 * the waypoint graph, the last leg planned over the ground the Warden can
 * actually walk (A8), steering along the route, turning at the spec'd rate,
 * and the stuck detector that forces a re-path. Nothing here decides *where*
 * to go; that is the state machine in ai.js.
 *
 * Methods of `WardenAI`, kept in their own file (F3). ai.js installs them on
 * the prototype, so `this` is the AI and every field keeps its name.
 */

import { CONFIG } from '../config.js';
import { findPath } from './astar.js';
import { A, AI_STATE, DEFUSE_SNAP, MOVING_STATES, angleDelta } from './aistate.js';

/** `_holdBend`'s feet, reused so the follower allocates nothing per frame. */
const FEET = { x: 0, y: 0, z: 0 };

/** How many failed places the AI remembers at once; the oldest goes when it is full, so a long round cannot grow the ring. */
export const STUCK_PLACES = 4;

export const NAVIGATION = {
  /**
   * Build a route to a world position: graph nodes from here to the node
   * nearest the goal, then the goal itself.
   */
  _pathTo(goal) {
    this._route.length = 0;
    this._routeIndex = 0;
    this._arrivalTime = 0;

    // The goal node is chosen for where the Warden will STAND, not where the
    // charge is: a charge 2.3m up on a vent lip is nearer in three dimensions
    // to a deck node than to the floor node beside it, and that choice sent
    // the Warden up a staircase and back down it. A goal off the ground and
    // beyond the snap keeps its own position, as before.
    // Both ends as FEET. `nearestWaypoint` prefers a node on the body's own
    // floor, "own" being within two steps of the height it is given - and
    // the Warden's position is its centre, a metre above its feet, so from
    // the deck no deck node was ever on its floor and the nearest node
    // anywhere won: a corridor node six metres below, three metres over.
    // The follower then walked the deck above a ground route and off its
    // edge at the last leg (B9 watched it fall six metres onto site A). The
    // goal was already a foot position.
    const ground = this.map.wardenGround;
    const stand = ground ? ground.standAt(goal, DEFUSE_SNAP) : null;
    const feet = { x: this.warden.position.x, y: this.warden.feetY, z: this.warden.position.z };

    // A goal within `directRouteRange` is planned over the ground from the
    // feet and the graph is left alone (D5): routed through the node
    // nearest the goal, a noise eight metres up the yard's lane was
    // investigated by way of a node a metre and a half beyond it, and the
    // Warden walked past the Shade making it, out of its own cone. The
    // planner is the same one that does the last leg below; only the goal
    // it cannot reach - off the ground, past the snap - falls through.
    if (ground && this._distanceTo(stand || goal) <= A.directRouteRange) {
      const direct = ground.route(feet, goal, A.maxUnpathedLeg, DEFUSE_SNAP, A.routeEdgeMargin);
      if (direct) {
        for (let i = 1; i < direct.length; i++) this._route.push({ ...direct[i], floored: true });
        return;
      }
    }

    const from = this.map.nearestWaypoint(feet);
    const to = this.map.nearestWaypoint(stand || goal);
    if (from && to) {
      // The first leg, feet to `from`, is planned like the last: the node is
      // the nearest in the air, not the nearest a body can walk to. From the
      // plant's hall floor at (-12, -17) it is the hall-north node ten metres
      // west with a crate between, and a straight line at it pinned the
      // Warden there for good - the stuck detector fired every two seconds
      // and re-laid the same route from the same feet (K11).
      const nodes = this._findPath(from.id, to.id);
      let first = 0;
      let lead = nodes.length ? this._leadTo(feet, this.map.waypoints[nodes[0]]) : null;
      // And the node is not always on the way: the nearest may be behind the
      // Warden, the route turning straight back at it. From 1.7m short of the
      // plant's vault door the nearest node is the door's, and the walk to it
      // and back through the frame turned the Warden on the spot long enough
      // for the stuck detector to call it wedged, re-path to the same node,
      // and begin again. When the second node is as near by the ground, that
      // is where the walk begins.
      if (lead && nodes.length > 1) {
        const p0 = this.map.waypoints[nodes[0]].position;
        const p1 = this.map.waypoints[nodes[1]].position;
        if ((p0.x - feet.x) * (p1.x - p0.x) + (p0.z - feet.z) * (p1.z - p0.z) < 0) {
          const skip = this._leadTo(feet, this.map.waypoints[nodes[1]]);
          if (skip && skip.length <= lead.length + Math.hypot(p1.x - p0.x, p1.z - p0.z)) {
            lead = skip;
            first = 1;
          }
        }
      }
      if (lead) for (const p of lead.points) this._route.push({ ...p, floored: true });
      for (let i = first; i < nodes.length; i++) {
        const p = this.map.waypoints[nodes[i]].position;
        this._route.push({ x: p.x, y: p.y, z: p.z, floored: true });
      }
    }

    // The last leg, from the final waypoint to the goal, used to be a straight
    // line with only the solver to steer it round whatever was in the way -
    // and Block A measured it at up to 15m on the first map. It is planned
    // now, over the ground the Warden can actually walk (A1's flood), in
    // segments no longer than `maxUnpathedLeg`. A goal that is not on that
    // ground - a search spot in mid-air, a charge nothing could reach - keeps
    // the straight line, and the stuck detector behind it, as before.
    const last = this._route.length ? this._route[this._route.length - 1] : this.warden.position;
    const tail = ground
      ? ground.route(
        { x: last.x, y: last === this.warden.position ? this.warden.feetY : last.y, z: last.z },
        goal, A.maxUnpathedLeg, DEFUSE_SNAP, A.routeEdgeMargin
      )
      : null;
    if (tail) {
      for (let i = 1; i < tail.length; i++) this._route.push({ ...tail[i], floored: true });
    } else {
      this._route.push({ x: goal.x, y: goal.y, z: goal.z });
    }
  },

  /**
   * The walk from the feet to the first graph node, over the ground in
   * segments no longer than `maxUnpathedLeg`, as `_pathTo` plans its last
   * leg. The planner's own end is a cell centre beside the node, so it is
   * left off: the node is the next point on the route.
   *
   * Feet on no cell are the case that made this necessary: a body that has
   * slid along a crate into a pocket the flood left out (the plant's
   * (-12, -17)) is off the ground, the planner has no start, and the straight
   * line was laid again - as many times as the stuck detector asked. So the
   * route begins at the nearest cell, the way back onto the ground, and is
   * planned from there. Only a node nothing connects to the ground leaves the
   * straight line, as before.
   *
   * @returns {{points:{x:number,y:number,z:number}[], length:number}|null}
   *   the points to walk before the node, and the walk's length to it
   */
  _leadTo(feet, node) {
    const ground = this.map.wardenGround;
    if (!ground) return null;
    const onGround = ground.cellAt(feet);
    // A line the body can walk is the route as it always was: nothing laid
    // ahead of the node, and the node itself the first point.
    if (onGround && ground.canWalk(feet, node.position, A.routeEdgeMargin)) {
      return { points: [], length: Math.hypot(node.position.x - feet.x, node.position.z - feet.z) };
    }
    const start = onGround ? feet : ground.standAt(feet, { radius: A.leadSnapRadius, dy: CONFIG.warden.stepHeight });
    const lead = start ? ground.route(start, node.position, A.maxUnpathedLeg, null, A.routeEdgeMargin) : null;
    if (!lead) return null;
    const points = onGround ? [] : [{ x: start.x, y: start.y, z: start.z }];
    for (let i = 1; i < lead.length - 1; i++) points.push(lead[i]);
    let length = 0;
    let at = feet;
    for (const p of points) { length += Math.hypot(p.x - at.x, p.z - at.z); at = p; }
    return { points, length: length + Math.hypot(node.position.x - at.x, node.position.z - at.z) };
  },

  /**
   * A* over the waypoint graph. The search itself is in systems/astar.js —
   * pure, and the one piece of navigation with no knowledge of a Warden.
   */
  _findPath(startId, goalId) {
    return findPath(this.map.waypoints, startId, goalId, this._stuckPenalty());
  },

  /**
   * What a waypoint costs for being near a place a stuck fired (K18), or
   * undefined when no place is live, so a round where nothing stuck plans
   * exactly as it did before. An expired place is dropped as it is passed.
   */
  _stuckPenalty() {
    let live = false;
    for (const place of this._stuckPlaces) {
      if (place.until > this._stuckClock) live = true;
      else place.until = 0;
    }
    if (!live) return undefined;
    const waypoints = this.map.waypoints;
    return (id) => {
      const at = waypoints[id].position;
      for (const place of this._stuckPlaces) {
        if (place.until > this._stuckClock && Math.hypot(at.x - place.x, at.z - place.z) <= A.stuckAvoidRadius) {
          return A.stuckAvoidCost;
        }
      }
      return 0;
    };
  },

  /**
   * Steer along the current route.
   * @returns {boolean} true once the final point is reached
   */
  _followRoute(dt, sprint) {
    if (this._routeIndex >= this._route.length) {
      if (!this._arrivalTime) this._arrivalTime = this._stateTimer;
      return true;
    }
    const target = this._route[this._routeIndex];
    const flat = Math.hypot(target.x - this.warden.position.x, target.z - this.warden.position.z);
    // Reached is flat AND on the point's floor. Flat alone called a stair's
    // head reached from the floor beneath it - the plant's leg from
    // (-26.25, -19.25) to the hall stair's head ran along the stair's edge
    // cell and finished at the node's x and z six metres below it (K13). The
    // one point with no floor is the straight-line goal off the ground (a
    // charge on a vent lip): that is only ever reached from beneath, and a
    // defuse that waited for its y would never begin. Near but off the floor
    // the follower keeps steering at the point, which is what walks it up.
    const onFloor = !target.floored || Math.abs(this.warden.feetY - target.y) <= A.waypointArriveRise;
    if (flat <= A.waypointArriveRadius && onFloor && !this._holdBend(target, flat)) {
      this._routeIndex++;
      return this._routeIndex >= this._route.length ? this._followRoute(dt, sprint) : false;
    }

    const off = this._face(target, dt);
    // Walk once roughly aligned, so the Warden turns on the spot rather than
    // orbiting its target. K16b: standing still there is no momentum to carry
    // the body back on to the line, so a 60-degree walk strays (0.43m by the
    // time the turn is done, measured on the plant's jamb leg) and the stray
    // is what pins it on a jamb. Standing, turn on the spot until it is nearly
    // on the line; moving, the old gate - a walk that stopped to re-aim at
    // every bend would read as a stutter, and a bend is cut on purpose
    // (`waypointArriveRadius`).
    const gate = this.warden.speed > A.followMovingSpeed ? Math.PI / 3 : A.followStartAlign;
    if (Math.abs(off) < gate) {
      this.intent.forward = 1;
      this.intent.sprint = sprint;
    }
    return false;
  },

  /**
   * K16c: should the follower keep aiming at the point it is inside the arrival
   * radius of, rather than move on to the next? Only on a sharp bend whose cut
   * is blocked: the straight line from the feet to the next point is not
   * walkable, and the heading changes by more than `bendHoldDegrees` there.
   * Then the body goes on to within `bendReachRadius` of the vertex - the
   * planned segments fit the body, the chord across them does not - or until
   * the chord clears.
   *
   * Why the blocked cut and not the angle: the census had 58 of the plant's
   * bends and 104 of the yard's at 50 degrees or more, every one cut by 0.26 to
   * 0.39m and all but one arriving; the one that did not (the plant's 55-degree
   * bend off the vault door, pinned on the jamb face at 0.20m) is told from them
   * by the chord alone. The angle only trims what the chord test holds (4 plant
   * bends, 44 yard, at 50 degrees). P22 refused moving the gate every bend
   * shares and P20 the planner's slack, which bent 178 of 380 plant routes.
   *
   * The break: make this return false always (the original unconditional
   * advance) and clause (d) of `a-warden-starting-a-patrol-leg-anywhere-reaches-
   * its-node` reds on the plant's (18.25, 4.25) to site-c stand and no other.
   *
   * @returns {boolean} true to hold at this point
   */
  _holdBend(target, flat) {
    const next = this._route[this._routeIndex + 1];
    if (!next || flat <= A.bendReachRadius) return false;
    const pos = this.warden.position;
    FEET.x = pos.x;
    FEET.y = this.warden.feetY;
    FEET.z = pos.z;
    if (this.map.wardenGround.canWalk(FEET, next, 0)) return false;
    const into = Math.atan2(target.z - pos.z, target.x - pos.x);
    const out = Math.atan2(next.z - target.z, next.x - target.x);
    return Math.abs(angleDelta(into, out)) > A.bendHoldDegrees * Math.PI / 180;
  },

  /**
   * Turn toward a point at the spec'd turn rate.
   * @returns {number} the remaining angle after turning
   */
  _face(target, dt, aim) {
    const dx = target.x - this.warden.position.x;
    const dz = target.z - this.warden.position.z;
    if (Math.abs(dx) < 1e-6 && Math.abs(dz) < 1e-6) return 0;

    // Aim error cone (Section 11 difficulty): the gun is held off the target
    // by `_aimYaw` and `_aimPitch`, drawn per round (`_drawAimError`).
    const desired = Math.atan2(-dx, -dz) + (aim ? this._aimYaw : 0);
    let delta = angleDelta(this.warden.yaw, desired);
    const maxTurn = A.turnRate * dt;
    const applied = Math.max(-maxTurn, Math.min(maxTurn, delta));

    let pitchDelta = 0;
    if (aim) {
      const eyeDy = (target.y !== undefined ? target.y : this.warden.eyeY) - this.warden.eyeY;
      const desiredPitch = Math.atan2(eyeDy, Math.hypot(dx, dz)) + this._aimPitch;
      pitchDelta = Math.max(-maxTurn, Math.min(maxTurn, desiredPitch - this.warden.pitch));
    }
    this.warden.look(applied, pitchDelta);
    return delta - applied;
  },

  /** Sweep left and right on the spot (PATROL pause, INVESTIGATE, SEARCH). */
  _scan(dt) {
    this._scanPhase += A.patrolScanSpeed * dt;
    const half = (A.patrolScanDegrees * Math.PI) / 360;
    // Rate of change of half*sin(phase), so the sweep is a turn, not a snap.
    this.warden.look(half * Math.cos(this._scanPhase) * A.patrolScanSpeed * dt, 0);
  },

  _nearestWaypoints(position, count) {
    return this.map.waypoints
      .slice()
      .sort((a, b) => a.position.distanceToSquared(position) - b.position.distanceToSquared(position))
      .slice(0, count);
  },

  _distanceTo(point) {
    return Math.hypot(point.x - this.warden.position.x, point.z - this.warden.position.z);
  },

  _positionOf(actor) {
    return actor ? { x: actor.position.x, y: actor.feetY, z: actor.position.z } : null;
  },

  // -------------------------------------------------------------------------
  // Stuck handling (Section 11)
  // -------------------------------------------------------------------------

  /**
   * Is the AI trying to get somewhere? A moving state, not paused at a
   * patrol node, and - unless it is ENGAGE, which closes on the Shade with no
   * route at all - a route it has not reached the end of. A Warden that has
   * arrived and is holding there is not stuck: kneeling over a charge for
   * the eight seconds of a defuse, DEFEND tripped the detector every two of
   * them and re-pathed, and the route it built began at the nearest graph
   * node, so it stood up, walked to it, and came back to start the defuse
   * again (D5's soak: twelve re-paths in nine rounds, every one at the
   * charge). A wedged Warden has not arrived, so the detector still sees it.
   */
  _meansToMove() {
    if (MOVING_STATES.indexOf(this.state) === -1 || this._pauseTimer > 0) return false;
    if (this.state === AI_STATE.ENGAGE) return true;
    return this._routeIndex < this._route.length;
  },

  /**
   * "If the AI's position changes less than 0.3m over 2s while in a moving
   * state, force a re-path from the nearest waypoint."
   *
   * Deliberately not gated on whether the AI *wants* to move: a Warden wedged
   * on a corner still believes it is walking, which is the whole failure.
   */
  _checkStuck(dt) {
    this._stuckClock += dt;
    if (!this._meansToMove()) {
      this.stuckTimer = 0;
      this._stuckAnchor.x = this.warden.position.x;
      this._stuckAnchor.z = this.warden.position.z;
      return;
    }

    this.stuckTimer += dt;
    if (this.stuckTimer < A.stuckTime) return;

    const moved = Math.hypot(
      this.warden.position.x - this._stuckAnchor.x,
      this.warden.position.z - this._stuckAnchor.z
    );
    this.stuckTimer = 0;
    this._stuckAnchor.x = this.warden.position.x;
    this._stuckAnchor.z = this.warden.position.z;
    if (moved >= A.stuckDistance) return;

    this.stuckCount++;
    if (this.emitter) this.emitter.emit('ai:stuck', { at: { ...this._stuckAnchor }, count: this.stuckCount });

    // The re-path begins at the same feet over the same graph, so left alone it
    // lays the route it is stuck on (K11 watched it do so seven times). The
    // point the body was walking to is remembered, and the next plan charges
    // the waypoints near it (`_stuckPenalty`).
    const failed = this._route[this._routeIndex] || this._stuckAnchor;
    const place = this._stuckPlaces[this._stuckNext];
    place.x = failed.x;
    place.z = failed.z;
    place.until = this._stuckClock + A.stuckAvoidSeconds;
    this._stuckNext = (this._stuckNext + 1) % STUCK_PLACES;

    const goal = this._route.length ? this._route[this._route.length - 1] : null;
    if (goal) this._pathTo(goal);
  }
};
