// farmer.js — Farmer Silas as a small state machine. He chases what he can
// see, searches where he lost it, lunges when the kitchen makes him bold,
// and only catches the turkey when his hands actually close the gap.

import { FARMER, TURKEY } from './config.js';

export function createFarmer() {
  return {
    gap: FARMER.startGap,       // pixels behind the turkey's screen spot
    mode: 'chase',              // chase | search | lunge
    searchT: 0, lungeT: 0, nextLungeIn: 4,
    runPhase: 0, alertShown: false,
  };
}

// Advances the farmer one frame. ctx says what the turkey is doing; the
// return value lists events the game should react to ('spotted', 'gaveup').
export function updateFarmer(f, dt, ctx) {
  const events = [];
  f.runPhase += dt * (f.mode === 'search' ? 2 : 11);

  if (ctx.turkeyHidden) {
    if (f.mode !== 'search') { f.mode = 'search'; f.searchT = 0; f.alertShown = false; }
    f.searchT += dt;
    // he closes to where he last saw the turkey, then stops and hunts
    const lastSeenGap = 190;
    if (f.gap > lastSeenGap) f.gap = Math.max(lastSeenGap, f.gap - 130 * dt);
    if (f.searchT >= FARMER.searchSeconds) {
      f.mode = 'chase';
      f.gap = FARMER.giveUpGap;   // he falls back, baffled and empty-handed
      events.push('gaveup');
    }
    return events;
  }

  if (f.mode === 'search') { f.mode = 'chase'; events.push('spotted'); }

  // closing speed: a clean run barely loses ground; a stumble is a gift
  let gain = FARMER.cruiseGain;
  if (ctx.turkeyStumbled) gain = FARMER.stumbleGain;
  if (ctx.turkeyInMud) gain = Math.max(gain, 120);

  if (ctx.stage >= FARMER.lungeFromStage) {
    f.nextLungeIn -= dt;
    if (f.mode !== 'lunge' && f.nextLungeIn <= 0 && f.gap < 430) {
      f.mode = 'lunge'; f.lungeT = 0; events.push('lunge');
    }
  }
  if (f.mode === 'lunge') {
    f.lungeT += dt;
    gain += FARMER.lungeSpeed;
    if (f.lungeT >= FARMER.lungeSeconds) {
      f.mode = 'chase';
      f.nextLungeIn = ctx.rng.range(FARMER.lungeEvery[0], FARMER.lungeEvery[1]);
      f.gap += 60; // a missed lunge costs him ground — a fair escape stays fair
    }
  }

  f.gap -= gain * dt;
  // the turkey's own speed bursts (corn) push him back a touch
  f.gap += ctx.turkeyBurst * dt;
  f.gap = Math.min(f.gap, 900);
  return events;
}

export function farmerCaughtTurkey(f) {
  return f.gap <= FARMER.caughtGap;
}

// After a catch he is kept at arm's length while the turkey recovers.
export function farmerResetAfterCatch(f) {
  f.gap = TURKEY.x - 40;
  f.mode = 'chase';
  f.lungeT = 0;
}
