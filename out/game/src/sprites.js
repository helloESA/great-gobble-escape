// sprites.js — all of the game's art, drawn in code on the canvas: Wattle
// the turkey, Farmer Silas, and every hazard and snack on the course. No
// image files anywhere; an autumn palette holds the whole game together.

import { PALETTE as P, GROUND_Y } from './config.js';

function ellipse(ctx, x, y, rx, ry, color) {
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
}
function rect(ctx, x, y, w, h, color) { ctx.fillStyle = color; ctx.fillRect(x, y, w, h); }
function circle(ctx, x, y, r, color) { ellipse(ctx, x, y, r, r, color); }

// The turkey: a plump round body, a fan of tail feathers behind, a red
// wattle, and legs that scissor as it runs. (x, y) is its feet on the ground.
export function drawTurkey(ctx, x, y, o = {}) {
  const duck = o.ducking ? 10 : 0;
  const bob = o.onGround === false ? 0 : Math.sin(o.runPhase || 0) * 2.5;
  const bodyY = y - 40 + duck + bob;
  ctx.save();
  if (o.invincibleBlink) ctx.globalAlpha = 0.45;

  // tail fan
  const fan = [-0.9, -0.45, 0, 0.45, 0.9];
  for (const a of fan) {
    ctx.save();
    ctx.translate(x - 26, bodyY + 2);
    ctx.rotate(a - 0.5);
    ctx.fillStyle = a === 0 ? P.pumpkin : P.wood;
    ctx.beginPath(); ctx.ellipse(-14, 0, 20, 7.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = P.goldSoft;
    ctx.beginPath(); ctx.ellipse(-26, 0, 6, 5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  // legs
  const lp = Math.sin(o.runPhase || 0) * 13;
  ctx.strokeStyle = P.pumpkinDark; ctx.lineWidth = 4; ctx.lineCap = 'round';
  if (o.onGround === false) {
    ctx.beginPath(); ctx.moveTo(x - 4, bodyY + 22); ctx.lineTo(x - 12, y - 4); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + 8, bodyY + 22); ctx.lineTo(x + 16, y - 8); ctx.stroke();
  } else if (o.ducking) {
    ctx.beginPath(); ctx.moveTo(x - 4, bodyY + 22); ctx.lineTo(x - 6, y); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + 8, bodyY + 22); ctx.lineTo(x + 12, y); ctx.stroke();
  } else {
    ctx.beginPath(); ctx.moveTo(x - 4, bodyY + 22); ctx.lineTo(x - 4 + lp, y); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + 8, bodyY + 22); ctx.lineTo(x + 8 - lp, y); ctx.stroke();
  }
  // body
  ellipse(ctx, x, bodyY, 34, 26 - duck * 0.5, '#a9713d');
  ellipse(ctx, x + 3, bodyY + 5, 28, 19 - duck * 0.4, '#c08b4e');
  // wing
  const wingFlap = o.onGround === false ? -0.5 : Math.sin((o.runPhase || 0) * 0.5) * 0.12;
  ctx.save();
  ctx.translate(x - 2, bodyY + 2); ctx.rotate(wingFlap);
  ellipse(ctx, 0, 0, 17, 10, '#8a5a33');
  ctx.restore();
  // neck and head
  ellipse(ctx, x + 27, bodyY - 14 + duck * 0.4, 11, 14, '#c08b4e');
  circle(ctx, x + 33, bodyY - 26 + duck * 0.4, 12.5, '#d9a55f');
  // wattle and snood
  ellipse(ctx, x + 38, bodyY - 14 + duck * 0.4, 5, 9, P.cranberry);
  ellipse(ctx, x + 41, bodyY - 30 + duck * 0.4, 3.4, 7, P.cranberryDark);
  // beak
  ctx.fillStyle = P.gold;
  ctx.beginPath();
  ctx.moveTo(x + 43, bodyY - 28 + duck * 0.4); ctx.lineTo(x + 56, bodyY - 24 + duck * 0.4); ctx.lineTo(x + 43, bodyY - 20 + duck * 0.4);
  ctx.closePath(); ctx.fill();
  // eye — wide with effort, squeezed when hurt
  if (o.hurt) {
    ctx.strokeStyle = P.ink; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(x + 30, bodyY - 30 + duck * 0.4); ctx.lineTo(x + 38, bodyY - 24 + duck * 0.4); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + 38, bodyY - 30 + duck * 0.4); ctx.lineTo(x + 30, bodyY - 24 + duck * 0.4); ctx.stroke();
  } else {
    circle(ctx, x + 34, bodyY - 27 + duck * 0.4, 3.4, P.ink);
    circle(ctx, x + 35.4, bodyY - 28.4 + duck * 0.4, 1.2, '#fff');
  }
  ctx.restore();
}

// Farmer Silas: overalls, a red shirt, a straw hat, and a carving fork he
// really wants to use. Modes: chase (pumping arms), search (hand shading
// his eyes, turning his head), lunge (leaning far forward, fork out).
export function drawFarmer(ctx, x, y, o = {}) {
  const run = Math.sin(o.runPhase || 0);
  const lean = o.mode === 'lunge' ? 0.34 : o.mode === 'search' ? 0.05 : 0.14;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(lean * 0.4);
  // legs in overalls
  ctx.strokeStyle = '#33549e'; ctx.lineWidth = 11; ctx.lineCap = 'round';
  const lp = o.mode === 'search' ? 0 : run * 16;
  ctx.beginPath(); ctx.moveTo(-4, -52); ctx.lineTo(-6 + lp, 0); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(6, -52); ctx.lineTo(8 - lp, 0); ctx.stroke();
  // boots
  rect(ctx, -14 + lp, -6, 16, 6, P.woodDark); rect(ctx, 0 - lp, -6, 16, 6, P.woodDark);
  // torso: shirt then overalls bib
  ctx.fillStyle = P.cranberry;
  ctx.beginPath(); ctx.ellipse(0, -78, 21, 27, 0, 0, Math.PI * 2); ctx.fill();
  rect(ctx, -13, -84, 26, 34, '#33549e');
  rect(ctx, -13, -104, 6, 22, '#33549e'); rect(ctx, 7, -104, 6, 22, '#33549e');
  circle(ctx, -10, -80, 2.4, P.gold); circle(ctx, 10, -80, 2.4, P.gold);
  // back arm pumping (or shading eyes while searching)
  ctx.strokeStyle = P.cranberry; ctx.lineWidth = 9;
  ctx.beginPath();
  if (o.mode === 'search') { ctx.moveTo(-14, -92); ctx.lineTo(-24, -116); }
  else { ctx.moveTo(-14, -92); ctx.lineTo(-24, -66 + run * 8); }
  ctx.stroke();
  // front arm holding the carving fork
  ctx.beginPath(); ctx.moveTo(14, -92);
  ctx.lineTo(o.mode === 'lunge' ? 44 : 30, o.mode === 'lunge' ? -84 : -70 - run * 6);
  ctx.stroke();
  const fx = o.mode === 'lunge' ? 46 : 32, fy = o.mode === 'lunge' ? -84 : -72 - run * 6;
  ctx.strokeStyle = '#cfd6dd'; ctx.lineWidth = 3.4;
  ctx.beginPath(); ctx.moveTo(fx - 8, fy + 8); ctx.lineTo(fx + 4, fy - 4); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(fx + 4, fy - 4); ctx.lineTo(fx + 12, fy - 12); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(fx + 4, fy - 4); ctx.lineTo(fx + 14, fy - 6); ctx.stroke();
  // head
  circle(ctx, 2, -116, 14, '#eebd8f');
  // search: he turns his face both ways; chase: fixed grin ahead
  const look = o.mode === 'search' ? Math.sin((o.t || 0) * 2.2) * 4 : 2;
  circle(ctx, 6 + look, -118, 2.2, P.ink); circle(ctx, 13 + look, -118, 2.2, P.ink);
  ctx.strokeStyle = P.ink; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(9 + look, -108, 5, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  // moustache + straw hat
  ellipse(ctx, 9 + look, -110, 7, 3, P.woodDark);
  ellipse(ctx, 2, -128, 24, 6, P.goldSoft);
  rect(ctx, -11, -142, 26, 12, P.gold);
  rect(ctx, -11, -132, 26, 4, P.cranberry);
  ctx.restore();
  if (o.mode === 'search') {
    ctx.fillStyle = P.cream;
    ctx.font = 'bold 34px Georgia, serif';
    ctx.fillText('?', x + 16, y - 158 + Math.sin((o.t || 0) * 3) * 3);
  }
}

// A cast-iron oven with a fire inside: tall enough that only a good jump
// clears it. (x, y) is its base centre on the ground.
export function drawOven(ctx, x, y, t = 0) {
  rect(ctx, x - 38, y - 92, 76, 92, '#3c3f46');
  rect(ctx, x - 38, y - 92, 76, 10, '#565b64');
  rect(ctx, x - 30, y - 118, 60, 26, '#2e3138');           // stovepipe base
  rect(ctx, x - 8, y - 138, 16, 22, '#2e3138');            // pipe
  // door with a fire window
  rect(ctx, x - 27, y - 70, 54, 52, '#26282e');
  const flick = 0.75 + Math.sin(t * 11 + x) * 0.25;
  const grad = ctx.createRadialGradient(x, y - 40, 2, x, y - 40, 22);
  grad.addColorStop(0, `rgba(255,214,90,${flick})`);
  grad.addColorStop(0.6, `rgba(232,110,30,${flick * 0.9})`);
  grad.addColorStop(1, 'rgba(120,40,10,0.9)');
  ctx.fillStyle = grad;
  ctx.beginPath(); ctx.ellipse(x, y - 42, 17, 13, 0, 0, Math.PI * 2); ctx.fill();
  rect(ctx, x - 27, y - 76, 54, 5, '#565b64');             // handle ledge
  circle(ctx, x - 20, y - 86, 3.4, '#8f959f'); circle(ctx, x + 20, y - 86, 3.4, '#8f959f');
  ctx.fillStyle = 'rgba(200,205,215,0.45)';               // smoke hugging the pipe
  const rise = (t * 9) % 16;
  ctx.beginPath(); ctx.ellipse(x + Math.sin(t * 1.7) * 2, y - 142 - rise, 5.5, 7.5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(x - 2 + Math.sin(t * 1.3 + 2) * 2, y - 150 - ((rise + 8) % 16), 4, 5.5, 0, 0, Math.PI * 2); ctx.fill();
}

// The carving knife, drawn pointing along its flight direction.
export function drawKnife(ctx, x, y, angle) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(angle);
  ctx.fillStyle = '#d7dde4';
  ctx.beginPath();
  ctx.moveTo(0, -4); ctx.lineTo(30, -1.5); ctx.lineTo(34, 1.5); ctx.lineTo(0, 4.5); ctx.closePath(); ctx.fill();
  rect(ctx, -13, -3, 13, 6, P.woodDark);
  circle(ctx, -9, 0, 1.6, '#c9cfd6'); circle(ctx, -4, 0, 1.6, '#c9cfd6');
  ctx.restore();
}

// A pitchfork stuck in the dirt, tines up: a low, nasty trip hazard.
export function drawPitchfork(ctx, x, y) {
  ctx.strokeStyle = '#9aa2ab'; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
  for (const dx of [-9, 0, 9]) {
    ctx.beginPath(); ctx.moveTo(x + dx * 0.4, y - 26); ctx.lineTo(x + dx, y - 56); ctx.stroke();
  }
  ctx.beginPath(); ctx.moveTo(x - 10, y - 26); ctx.quadraticCurveTo(x, y - 20, x + 10, y - 26); ctx.stroke();
  ctx.strokeStyle = P.wood; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(x, y - 24); ctx.lineTo(x + 5, y); ctx.stroke();
}

// A split-rail fence section: the farmyard's honest jump.
export function drawFence(ctx, x, y) {
  rect(ctx, x - 4, y - 46, 8, 46, P.woodDark);
  rect(ctx, x - 30, y - 42, 62, 7, P.wood);
  rect(ctx, x - 30, y - 26, 62, 7, P.wood);
  rect(ctx, x - 30, y - 42, 62, 2.4, '#a97a4a');
}

// A mud puddle (or a gravy slick in the kitchen): pure slow-down.
export function drawMud(ctx, x, y, w, kitchen) {
  ctx.fillStyle = kitchen ? 'rgba(146,96,32,0.85)' : 'rgba(101,67,33,0.85)';
  ctx.beginPath(); ctx.ellipse(x, y - 3, w / 2, 8, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = kitchen ? 'rgba(190,130,50,0.8)' : 'rgba(133,90,45,0.8)';
  ctx.beginPath(); ctx.ellipse(x - w * 0.18, y - 4, w / 5, 4.6, 0, 0, Math.PI * 2); ctx.fill();
}

// Corn: the running turkey's fuel and score. Golden corn glows.
export function drawCorn(ctx, x, y, golden, t = 0) {
  if (golden) {
    const g = ctx.createRadialGradient(x, y, 1, x, y, 17);
    g.addColorStop(0, 'rgba(255,220,110,0.75)'); g.addColorStop(1, 'rgba(255,220,110,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 17, 0, Math.PI * 2); ctx.fill();
  }
  ctx.save(); ctx.translate(x, y); ctx.rotate(-0.5 + Math.sin(t * 2 + x) * 0.06);
  ctx.fillStyle = golden ? '#ffcf3d' : P.gold;
  ctx.beginPath(); ctx.ellipse(0, 0, 6.4, 12, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = golden ? '#d99a16' : '#d99a16'; ctx.lineWidth = 1.1;
  for (const dy of [-7, -2.5, 2, 6.5]) { ctx.beginPath(); ctx.moveTo(-6, dy); ctx.lineTo(6, dy); ctx.stroke(); }
  ctx.fillStyle = P.sage;
  ctx.beginPath(); ctx.ellipse(-5, 9, 4, 8, 0.7, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(5, 9, 4, 8, -0.7, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

// A hay bale stack — step behind it, hold duck, and you are gone from the
// farmer's eyes. In the kitchen the same job is done by a pantry curtain.
export function drawHideZone(ctx, x, y, w, kitchen, t = 0) {
  if (kitchen) {
    rect(ctx, x - w / 2, y - 168, w, 10, P.woodDark);
    ctx.fillStyle = '#7a4a86';
    const sway = Math.sin(t * 1.3 + x) * 2;
    ctx.beginPath();
    ctx.moveTo(x - w / 2, y - 160);
    for (let i = 0; i <= 6; i++) ctx.lineTo(x - w / 2 + (w / 6) * i, y - 160 + (i % 2 ? 7 : 0));
    ctx.lineTo(x + w / 2 + sway, y - 6);
    ctx.lineTo(x - w / 2 + sway, y - 6);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.10)';
    for (let i = 1; i < 5; i++) ctx.fillRect(x - w / 2 + (w / 5) * i + sway * 0.4, y - 158, 5, 148);
    return;
  }
  for (const [dx, dy, r] of [[-w * 0.28, 0, 30], [w * 0.05, 0, 34], [w * 0.34, 0, 28], [-w * 0.1, -34, 27]]) {
    circle(ctx, x + dx, y - r + dy, r, '#d9a83f');
    circle(ctx, x + dx, y - r + dy, r * 0.72, '#eac35c');
  }
  ctx.strokeStyle = '#b98a24'; ctx.lineWidth = 2;
  for (let i = 0; i < 7; i++) {
    const sx = x - w / 2 + 8 + i * (w - 16) / 6;
    ctx.beginPath(); ctx.moveTo(sx, y - 62); ctx.quadraticCurveTo(sx + 4, y - 34, sx - 2, y - 4); ctx.stroke();
  }
}

// The woods gate at the end of the course: two pines and open freedom.
export function drawWoodsGate(ctx, x, y, t = 0) {
  for (const dx of [-58, 58]) {
    rect(ctx, x + dx - 6, y - 66, 12, 66, P.woodDark);
    ctx.fillStyle = P.sageDark;
    for (const [w, h, yy] of [[64, 62, -96], [50, 54, -136], [34, 46, -170]]) {
      ctx.beginPath();
      ctx.moveTo(x + dx - w / 2, y + yy + h); ctx.lineTo(x + dx + w / 2, y + yy + h); ctx.lineTo(x + dx, y + yy);
      ctx.closePath(); ctx.fill();
    }
  }
  ctx.fillStyle = P.cream;
  ctx.font = 'bold 21px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('FREEDOM →', x, y - 196 + Math.sin(t * 2) * 2);
  ctx.textAlign = 'left';
}

// A life heart for the HUD.
export function drawHeart(ctx, x, y, filled) {
  ctx.beginPath();
  ctx.moveTo(x, y + 9);
  ctx.bezierCurveTo(x - 13, y - 4, x - 6, y - 13, x, y - 5);
  ctx.bezierCurveTo(x + 6, y - 13, x + 13, y - 4, x, y + 9);
  ctx.closePath();
  ctx.fillStyle = filled ? '#e5484d' : 'rgba(255,243,214,0.18)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,243,214,0.85)';
  ctx.lineWidth = 1.4;
  ctx.stroke();
}

export { GROUND_Y };
