// turkey.js — Wattle the turkey: an auto-runner the player steers with a
// jump, a duck, and the nerve to hide. Owns the body: height, ducking, the
// hidden state, lives and the brief invincibility after a hit.

import { TURKEY, GROUND_Y } from './config.js';

export function createTurkey() {
  return {
    height: 0,            // pixels above the ground (0 = running on it)
    vy: 0,
    ducking: false,
    hidden: false,        // unseen by the farmer: ducking inside a hide zone
    hideHeld: 0,          // how long the duck-in-cover has been held
    lives: TURKEY.startLives,
    invincibleT: 0,
    stumbleT: 0,          // slowed after a hit or in the mud
    runPhase: 0,
    inMud: false,
  };
}

// Returns events: 'jump', 'land', 'becameHidden', 'becameSeen'.
export function updateTurkey(t, dt, input, ctx) {
  const events = [];
  const onGround = t.height <= 0;

  if (input.take('jump') && onGround && !t.ducking) {
    t.vy = TURKEY.jumpVelocity;
    events.push('jump');
  }
  t.vy -= TURKEY.gravity * dt;
  t.height += t.vy * dt;
  if (t.height <= 0) {
    if (!onGround) events.push('land');
    t.height = 0; t.vy = 0;
  }

  t.ducking = input.held.duck && t.height <= 0;

  // Hiding is a held breath: duck inside cover long enough and the
  // farmer's eyes slide off; stand up or leave cover and you are seen.
  const inCover = ctx.inHideZone && t.ducking;
  if (inCover) {
    t.hideHeld += dt;
    if (!t.hidden && t.hideHeld >= TURKEY.hideSecondsToVanish) { t.hidden = true; events.push('becameHidden'); }
  } else {
    t.hideHeld = 0;
    if (t.hidden) { t.hidden = false; events.push('becameSeen'); }
  }

  t.runPhase += dt * (t.ducking ? 6 : 13) * (t.inMud ? 0.55 : 1);
  if (t.invincibleT > 0) t.invincibleT -= dt;
  if (t.stumbleT > 0) t.stumbleT -= dt;
  t.inMud = ctx.inMud;
  return events;
}

export function turkeyHit(t) {
  if (t.invincibleT > 0) return false;
  t.lives -= 1;
  t.invincibleT = TURKEY.invincibleSeconds;
  t.stumbleT = 0.9;
  t.hidden = false;
  t.hideHeld = 0;
  return true;
}

// The turkey's hitbox in screen space, shrunk when ducking.
export function turkeyBox(t) {
  const duckH = t.ducking ? 16 : 0;
  return {
    x: TURKEY.x - 26, y: GROUND_Y - t.height - 66 + duckH,
    w: 58, h: 62 - duckH,
  };
}
