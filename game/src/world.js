// world.js — the course itself: which stage a distance belongs to, the
// scenery each stage scrolls past, and the steady drip of hazards, hiding
// places and corn laid ahead of the turkey. One metre is nine pixels.

import { STAGES, ESCAPE_DISTANCE, GROUND_Y, VIEW_W } from './config.js';
import { drawFence, drawOven, drawPitchfork, drawMud, drawCorn, drawHideZone, drawWoodsGate } from './sprites.js';

export const PX_PER_METRE = 9;

export function stageAt(distanceM) {
  for (let i = 0; i < STAGES.length; i++) if (distanceM < STAGES[i].until) return i;
  return STAGES.length - 1;
}
export function stageName(distanceM) { return STAGES[stageAt(distanceM)].name; }

// An entity is one thing on the course. x is its world position in pixels;
// the screen position is x - scroll. kind decides its drawing, its hitbox
// and what happens when the turkey meets it.
export function createWorld(rng) {
  return { rng, scroll: 0, entities: [], nextSpawnX: 900, gateSpawned: false };
}

const HAZARDS = {
  0: [['fence', 5], ['pitchfork', 2], ['mud', 2]],
  1: [['fence', 3], ['oven', 3], ['pitchfork', 2], ['mud', 3]],
  2: [['oven', 5], ['pitchfork', 3], ['mud', 2], ['fence', 1]],
};
const HITBOX = {
  fence: { w: 56, h: 44 }, oven: { w: 66, h: 92 }, pitchfork: { w: 26, h: 52 },
  mud: { w: 110, h: 10 }, hay: { w: 120, h: 66 }, curtain: { w: 104, h: 168 },
  corn: { w: 22, h: 22 }, golden: { w: 24, h: 24 },
};
export function hitboxOf(e) { return HITBOX[e.kind]; }

function weightedPick(rng, table) {
  const total = table.reduce((s, [, w]) => s + w, 0);
  let r = rng.next() * total;
  for (const [kind, w] of table) { r -= w; if (r <= 0) return kind; }
  return table[0][0];
}

// Lay entities ahead until the course is filled up to x. Spacing widens
// slightly as the run speeds up, so the kitchen is dense but never unfair.
export function spawnAhead(world, uptoX) {
  const rng = world.rng;
  while (world.nextSpawnX < uptoX) {
    const x = world.nextSpawnX;
    const distM = x / PX_PER_METRE;
    const stage = stageAt(Math.min(distM, ESCAPE_DISTANCE - 1));
    if (distM >= ESCAPE_DISTANCE && !world.gateSpawned) {
      world.entities.push({ kind: 'gate', x: ESCAPE_DISTANCE * PX_PER_METRE, passed: false });
      world.gateSpawned = true;
    }
    const roll = rng.next();
    if (roll < 0.16) {
      // a hiding place, sometimes with corn just past it as a reward for nerve
      world.entities.push({ kind: stage === 2 ? 'curtain' : 'hay', x, passed: false });
      if (rng.chance(0.5)) world.entities.push({ kind: 'corn', x: x + 120, lift: 0, taken: false });
      world.nextSpawnX += rng.range(430, 620);
    } else if (roll < 0.34) {
      // a line or arc of corn — the arc teaches the jump's shape
      const arc = rng.chance(0.45);
      const n = rng.int(3, 5);
      for (let i = 0; i < n; i++) {
        const lift = arc ? Math.sin((i / (n - 1)) * Math.PI) * 74 : 0;
        world.entities.push({ kind: rng.chance(0.06) ? 'golden' : 'corn', x: x + i * 44, lift, taken: false });
      }
      world.nextSpawnX += n * 44 + rng.range(300, 480);
    } else {
      const kind = weightedPick(rng, HAZARDS[stage]);
      world.entities.push({ kind, x, passed: false, hitDone: false, kitchen: kind === 'mud' && stage === 2 });
      if (kind === 'oven' && rng.chance(0.4)) {
        world.entities.push({ kind: 'corn', x: x + 30, lift: 118, taken: false }); // corn over the oven: jump for it
      }
      world.nextSpawnX += rng.range(360, 560) - stage * 36;
    }
  }
  // drop what has scrolled well behind
  world.entities = world.entities.filter((e) => e.x > world.scroll - 260);
}

export function drawEntity(ctx, e, scroll, t) {
  const x = e.x - scroll;
  if (x < -180 || x > VIEW_W + 180) return;
  switch (e.kind) {
    case 'fence': drawFence(ctx, x, GROUND_Y); break;
    case 'oven': drawOven(ctx, x, GROUND_Y, t); break;
    case 'pitchfork': drawPitchfork(ctx, x, GROUND_Y); break;
    case 'mud': drawMud(ctx, x, GROUND_Y, HITBOX.mud.w, e.kitchen); break;
    case 'hay': drawHideZone(ctx, x, GROUND_Y, HITBOX.hay.w, false, t); break;
    case 'curtain': drawHideZone(ctx, x, GROUND_Y, HITBOX.curtain.w, true, t); break;
    case 'corn': if (!e.taken) drawCorn(ctx, x, GROUND_Y - 26 - (e.lift || 0), false, t); break;
    case 'golden': if (!e.taken) drawCorn(ctx, x, GROUND_Y - 26 - (e.lift || 0), true, t); break;
    case 'gate': drawWoodsGate(ctx, x, GROUND_Y, t); break;
  }
}

// The scrolling backdrop. Farmyard and barnyard share one countryside that
// warms then dusks; the kitchen is an interior — wall, tiles, a window on
// the night the turkey is trying to reach.
export function drawScenery(ctx, stage, scroll, t) {
  const W = 1280, H = 720;
  if (stage === 2) {
    ctx.fillStyle = '#241a30'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#312344'; ctx.fillRect(0, 0, W, GROUND_Y - 130);
    // wall tiles
    ctx.strokeStyle = 'rgba(255,255,255,0.05)'; ctx.lineWidth = 1;
    for (let y = 40; y < GROUND_Y - 130; y += 44) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
    for (let x = -(scroll * 0.12 % 56); x < W; x += 56) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, GROUND_Y - 130); ctx.stroke(); }
    // a window with the night sky and the moon the turkey runs toward
    const wx = 880 - (scroll * 0.12 % 1600);
    ctx.fillStyle = '#101c33'; ctx.fillRect(wx, 66, 190, 170);
    ctx.strokeStyle = '#5f3c20'; ctx.lineWidth = 10; ctx.strokeRect(wx, 66, 190, 170);
    ctx.beginPath(); ctx.moveTo(wx + 95, 66); ctx.lineTo(wx + 95, 236); ctx.stroke();
    ctx.fillStyle = '#f4ead0'; ctx.beginPath(); ctx.arc(wx + 138, 116, 22, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff';
    for (const [sx, sy] of [[30, 40], [70, 90], [120, 60], [160, 130]]) { ctx.fillRect(wx + sx, sy + 40, 2.6, 2.6); }
    // hanging pans and a shelf of jars, scrolling slowly
    for (let i = 0; i < 5; i++) {
      const hx = ((i * 340 - scroll * 0.3) % 1500 + 1500) % 1500 - 110;
      ctx.strokeStyle = '#171126'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(hx, 96); ctx.lineTo(hx, 128); ctx.stroke();
      ctx.fillStyle = i % 2 ? '#6b7280' : '#8a4b2a';
      ctx.beginPath(); ctx.arc(hx, 146, 17, 0, Math.PI * 2); ctx.fill();
    }
    // hanging utensils and herb bundles between the pans
    for (let i = 0; i < 4; i++) {
      const ux = ((i * 415 + 190 - scroll * 0.3) % 1560 + 1560) % 1560 - 130;
      ctx.strokeStyle = '#171126'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(ux, 92); ctx.lineTo(ux, 118); ctx.stroke();
      if (i % 2 === 0) {
        ctx.fillStyle = '#9aa2ab';
        ctx.beginPath(); ctx.ellipse(ux, 138, 6.5, 13, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillRect(ux - 7, 116, 14, 5);
      } else {
        ctx.fillStyle = '#55703a';
        for (const [dx, dy, r] of [[-6, 128, 7], [6, 130, 6], [0, 140, 7.5]]) {
          ctx.beginPath(); ctx.ellipse(ux + dx, dy, r * 0.62, r, 0, 0, Math.PI * 2); ctx.fill();
        }
      }
    }
    // a high plate rail: white plates in a row, catching the lamplight
    for (let i = 0; i < 3; i++) {
      const px = ((i * 520 + 300 - scroll * 0.3) % 1560 + 1560) % 1560 - 140;
      ctx.fillStyle = '#5f3c20'; ctx.fillRect(px, 218, 190, 7);
      for (let j = 0; j < 4; j++) {
        ctx.fillStyle = '#e8e2d2';
        ctx.beginPath(); ctx.arc(px + 28 + j * 46, 203, 15, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(90,60,30,0.35)';
        ctx.beginPath(); ctx.arc(px + 28 + j * 46, 203, 8.5, 0, Math.PI * 2); ctx.fill();
      }
    }
    // a shelf of jars and a wall clock, so the room reads as a kitchen
    for (let i = 0; i < 4; i++) {
      const sx = ((i * 390 - scroll * 0.3) % 1560 + 1560) % 1560 - 140;
      ctx.fillStyle = '#5f3c20'; ctx.fillRect(sx, 300, 150, 9);
      for (const [jx, jc] of [[18, '#c96f2e'], [58, '#7d9b57'], [98, '#b03046']]) {
        ctx.fillStyle = jc; ctx.fillRect(sx + jx, 268, 26, 32);
        ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(sx + jx, 262, 26, 6);
      }
    }
    const kx = 1080 - (scroll * 0.12 % 1600);
    ctx.fillStyle = '#f7e3b0'; ctx.beginPath(); ctx.arc(kx, 330, 30, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#5f3c20'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(kx, 330, 30, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = '#33231a'; ctx.lineWidth = 3.4;
    ctx.beginPath(); ctx.moveTo(kx, 330); ctx.lineTo(kx, 312); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(kx, 330); ctx.lineTo(kx + 13, 336); ctx.stroke();
    // floorboards
    ctx.fillStyle = '#4a3220'; ctx.fillRect(0, GROUND_Y - 130, W, 130 + (H - GROUND_Y));
    ctx.fillStyle = '#5d4028'; ctx.fillRect(0, GROUND_Y - 130, W, 8);
    ctx.strokeStyle = 'rgba(0,0,0,0.25)';
    for (let x = -(scroll % 92); x < W; x += 92) { ctx.beginPath(); ctx.moveTo(x, GROUND_Y - 122); ctx.lineTo(x - 26, H); ctx.stroke(); }
    // a worn rug the chase keeps crossing, and lamplight pooling on it
    const rugX = ((640 - scroll * 0.92) % 1500 + 1500) % 1500 - 110;
    ctx.fillStyle = 'rgba(122,31,49,0.55)';
    ctx.beginPath(); ctx.ellipse(rugX, GROUND_Y + 44, 210, 21, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(242,177,52,0.20)';
    ctx.beginPath(); ctx.ellipse(rugX, GROUND_Y + 44, 150, 13, 0, 0, Math.PI * 2); ctx.fill();
    return;
  }
  // countryside: sky gradient from the stage's pair of colours
  const [top, bottom] = STAGES[stage].sky;
  const grad = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  grad.addColorStop(0, top); grad.addColorStop(1, bottom);
  ctx.fillStyle = stage === 0 ? '#f7b733' : '#e88ca0';
  ctx.fillStyle = grad; ctx.fillRect(0, 0, W, GROUND_Y);
  // sun (farmyard) sinking to a low moon-glow (barnyard)
  ctx.fillStyle = stage === 0 ? '#fff3b0' : '#f7d9e3';
  ctx.beginPath(); ctx.arc(1085, stage === 0 ? 118 : 150, 44, 0, Math.PI * 2); ctx.fill();
  // soft clouds drifting slower than the hills
  ctx.fillStyle = stage === 0 ? 'rgba(255,246,220,0.75)' : 'rgba(247,217,227,0.5)';
  for (let i = 0; i < 5; i++) {
    const cx = ((i * 350 - scroll * 0.08) % 1560 + 1560) % 1560 - 140;
    const cy = 64 + (i % 3) * 52;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 58, 17, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 34, cy + 5, 40, 13, 0, 0, Math.PI * 2);
    ctx.ellipse(cx - 38, cy + 6, 36, 12, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // birds crossing the sky, wings beating with the clock
  ctx.strokeStyle = stage === 0 ? 'rgba(90,50,20,0.55)' : 'rgba(40,20,60,0.6)';
  ctx.lineWidth = 2.4; ctx.lineCap = 'round';
  for (let i = 0; i < 3; i++) {
    const bx2 = ((i * 470 + 200 - scroll * 0.05 - t * 9) % 1500 + 1500) % 1500 - 110;
    const by2 = 96 + (i % 2) * 64 + Math.sin(t * 1.4 + i * 2) * 5;
    const flap = Math.sin(t * 7 + i * 1.7) * 5;
    ctx.beginPath();
    ctx.moveTo(bx2 - 11, by2 + flap); ctx.quadraticCurveTo(bx2 - 4, by2 - 4, bx2, by2);
    ctx.quadraticCurveTo(bx2 + 4, by2 - 4, bx2 + 11, by2 + flap);
    ctx.stroke();
  }
  // far hills and a barn silhouette, slow parallax
  ctx.fillStyle = stage === 0 ? 'rgba(125,155,87,0.55)' : 'rgba(70,50,110,0.55)';
  ctx.beginPath(); ctx.moveTo(0, GROUND_Y - 120);
  for (let x = 0; x <= W; x += 80) ctx.lineTo(x, GROUND_Y - 120 - Math.sin((x + scroll * 0.15) * 0.006) * 34 - 18);
  ctx.lineTo(W, GROUND_Y); ctx.lineTo(0, GROUND_Y); ctx.fill();
  const bx = 760 - (scroll * 0.3 % 1700);
  ctx.fillStyle = stage === 0 ? 'rgba(140,50,32,0.8)' : 'rgba(40,26,60,0.85)';
  ctx.fillRect(bx, GROUND_Y - 196, 128, 92);
  ctx.beginPath(); ctx.moveTo(bx - 10, GROUND_Y - 196); ctx.lineTo(bx + 64, GROUND_Y - 240); ctx.lineTo(bx + 138, GROUND_Y - 196); ctx.fill();
  ctx.fillStyle = 'rgba(255,230,160,0.9)'; ctx.fillRect(bx + 48, GROUND_Y - 168, 30, 40);
  // a lone orchard tree on the same slow parallax, opposite the barn
  const tx = 1240 - (scroll * 0.3 % 1700);
  ctx.fillStyle = stage === 0 ? 'rgba(90,55,25,0.85)' : 'rgba(35,22,55,0.9)';
  ctx.fillRect(tx - 7, GROUND_Y - 128, 14, 62);
  ctx.fillStyle = stage === 0 ? 'rgba(110,140,70,0.8)' : 'rgba(50,35,90,0.85)';
  for (const [dx, dy, r] of [[0, -168, 52], [-40, -140, 36], [40, -142, 38]]) {
    ctx.beginPath(); ctx.arc(tx + dx, GROUND_Y + dy, r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = stage === 0 ? 'rgba(224,90,40,0.9)' : 'rgba(120,80,160,0.7)';
  for (const [dx, dy] of [[-24, -176], [16, -190], [34, -152], [-38, -148], [4, -160]]) {
    ctx.beginPath(); ctx.arc(tx + dx, GROUND_Y + dy, 4.6, 0, Math.PI * 2); ctx.fill();
  }
  // pumpkin patch dots and grass tufts, near parallax
  for (let i = 0; i < 14; i++) {
    const gx = ((i * 173 - scroll * 0.65) % 1420 + 1420) % 1420 - 70;
    ctx.fillStyle = i % 3 ? 'rgba(224,123,42,0.75)' : 'rgba(125,155,87,0.8)';
    ctx.beginPath(); ctx.ellipse(gx, GROUND_Y - 12 - (i % 4) * 7, 11, 6.5, 0, 0, Math.PI * 2); ctx.fill();
  }
  // the ground itself
  ctx.fillStyle = stage === 0 ? '#8a5a33' : '#6e4630';
  ctx.fillRect(0, GROUND_Y, W, H - GROUND_Y);
  ctx.fillStyle = stage === 0 ? '#a9713d' : '#86592f';
  ctx.fillRect(0, GROUND_Y, W, 10);
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  for (let x = -(scroll % 64); x < W; x += 64) ctx.fillRect(x, GROUND_Y + 34 + (x * 7 % 40), 26, 5);
  // a fence line running with the course and grass tufts on the verge:
  // near-ground detail so the bottom of the frame is never bare dirt
  ctx.strokeStyle = stage === 0 ? 'rgba(95,60,32,0.85)' : 'rgba(50,32,60,0.85)';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(0, GROUND_Y - 26); ctx.lineTo(W, GROUND_Y - 26); ctx.stroke();
  ctx.fillStyle = stage === 0 ? '#5f3c20' : '#3a2450';
  for (let x = -(scroll % 118); x < W; x += 118) ctx.fillRect(x, GROUND_Y - 40, 7, 42);
  ctx.strokeStyle = stage === 0 ? 'rgba(125,155,87,0.9)' : 'rgba(90,110,70,0.8)';
  ctx.lineWidth = 2.2;
  for (let i = 0; i < 16; i++) {
    const gx2 = ((i * 149 - scroll) % 1400 + 1400) % 1400 - 60;
    const sway = Math.sin(t * 2 + i * 1.3) * 1.6;
    ctx.beginPath();
    ctx.moveTo(gx2, GROUND_Y + 2); ctx.lineTo(gx2 - 4 + sway, GROUND_Y - 11);
    ctx.moveTo(gx2 + 4, GROUND_Y + 2); ctx.lineTo(gx2 + 6 + sway, GROUND_Y - 13);
    ctx.stroke();
  }
}
