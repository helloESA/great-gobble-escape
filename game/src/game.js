// game.js — the state machine and the referee. It owns the run: scrolling
// the world, throwing the kitchen's knives, judging collisions, keeping
// score, and moving between title, play, pause and the two endings.

import { VIEW_W, GROUND_Y, TURKEY, WORLD, ESCAPE_DISTANCE } from './config.js';
import { makeRandom } from './random.js';
import { createWorld, spawnAhead, stageAt, stageName, drawEntity, drawScenery, hitboxOf, PX_PER_METRE } from './world.js';
import { createTurkey, updateTurkey, turkeyHit, turkeyBox } from './turkey.js';
import { createFarmer, updateFarmer, farmerCaughtTurkey, farmerResetAfterCatch } from './farmer.js';
import { drawTurkey, drawFarmer, drawKnife } from './sprites.js';
import { drawHUD, drawBanner, drawAlert, drawTitleScreen, drawEndScreen, drawCastPose } from './hud.js';

const STAGE_SUBS = ['mind the fences', 'the ovens are lit', 'knives out — duck!'];
const HAZARDS = ['fence', 'oven', 'pitchfork'];

export function createGame(audio, seed = 7) {
  const rng = makeRandom(seed);
  const world = createWorld(rng);
  spawnAhead(world, VIEW_W + 600);
  return {
    mode: 'title', time: 0, audio,
    world, turkey: createTurkey(), farmer: createFarmer(),
    score: 0, distanceM: 0, stage: 0, stageName: stageName(0),
    banner: null, alert: null, shake: 0,
    knives: [], particles: [], knifeTimer: 3.2, burstT: 0,
    stats: { corn: 0, hides: 0, hits: 0 },
    frozen: false,
  };
}

export function startRun(s, seed) {
  const rng = makeRandom(seed);
  s.world = createWorld(rng);
  spawnAhead(s.world, VIEW_W + 600);
  s.turkey = createTurkey();
  s.farmer = createFarmer();
  s.score = 0; s.distanceM = 0; s.stage = 0; s.stageName = stageName(0);
  s.knives = []; s.particles = []; s.knifeTimer = 3.4; s.burstT = 0;
  s.stats = { corn: 0, hides: 0, hits: 0 };
  s.alert = null; s.shake = 0;
  s.banner = { text: s.stageName, sub: STAGE_SUBS[0], t: 2.2 };
  s.mode = 'play';
  s.audio.gobble();
}

function burst(s, x, y, colors, n, spread = 190) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, v = 40 + Math.random() * spread;
    s.particles.push({
      x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 90,
      g: 340, life: 0, maxLife: 0.55 + Math.random() * 0.5,
      color: colors[i % colors.length], size: 3 + Math.random() * 4.5, spin: Math.random() * 6,
    });
  }
}

function applyHit(s, sourceX) {
  if (!turkeyHit(s.turkey)) return;
  s.stats.hits += 1;
  s.shake = 10;
  s.audio.hurt();
  burst(s, TURKEY.x, GROUND_Y - s.turkey.height - 36, ['#fff3d6', '#c08b4e', '#a9713d'], 12);
  if (s.turkey.lives <= 0) {
    s.mode = 'caught';
    s.farmer.gap = 48;
    s.audio.lose();
  }
}

function throwKnife(s) {
  const fx = TURKEY.x - s.farmer.gap + 42;
  const fy = GROUND_Y - 86;
  const T = 0.62, g = 1500;
  const targetY = GROUND_Y - s.turkey.height - 30;
  s.knives.push({
    x: fx, y: fy,
    vx: (TURKEY.x - fx) / T + s.currentSpeed,
    vy: (targetY - fy - 0.5 * g * T * T) / T,
    angle: 0,
  });
  s.audio.knife();
}

export function update(s, dt, input) {
  s.time += dt;
  if (s.frozen) return;

  if (s.banner) { s.banner.t -= dt; if (s.banner.t <= 0) s.banner = null; }
  if (s.alert) { s.alert.t -= dt; if (s.alert.t <= 0) s.alert = null; }
  s.shake *= Math.pow(0.001, dt); if (s.shake < 0.15) s.shake = 0;
  s.particles = s.particles.filter((p) => (p.life += dt) < p.maxLife);
  for (const p of s.particles) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += p.g * dt; p.spin += dt * 7; }

  if (s.mode === 'title') {
    s.world.scroll += 14 * dt;
    spawnAhead(s.world, s.world.scroll + VIEW_W + 400);
    if (input.take('confirm') || input.take('jump')) { s.audio.unlock(); startRun(s, (Math.random() * 1e9) | 0); }
    return;
  }
  if (s.mode === 'caught' || s.mode === 'escaped') {
    s.turkey.runPhase += dt * (s.mode === 'escaped' ? 12 : 0);
    if (input.take('restart') || input.take('confirm')) startRun(s, (Math.random() * 1e9) | 0);
    return;
  }
  if (input.take('pause')) { s.mode = s.mode === 'paused' ? 'play' : 'paused'; }
  if (s.mode === 'paused') return;
  if (input.take('mute')) s.audio.toggleMute();

  // — the run itself —
  const progress = Math.min(1, s.distanceM / ESCAPE_DISTANCE);
  let speed = WORLD.startSpeed + (WORLD.topSpeed - WORLD.startSpeed) * progress;
  if (s.turkey.inMud) speed *= WORLD.mudSlowFactor;
  if (s.turkey.stumbleT > 0) speed *= 0.55;
  if (s.turkey.hidden) speed = 0;
  s.currentSpeed = speed;

  s.world.scroll += speed * dt;
  spawnAhead(s.world, s.world.scroll + VIEW_W + 500);
  s.distanceM = s.world.scroll / PX_PER_METRE;
  s.score += (speed * dt / PX_PER_METRE) * WORLD.metreScore;
  if (s.burstT > 0) s.burstT -= dt;

  // where is the turkey standing, cover-wise and mud-wise?
  let inHideZone = false, inMud = false;
  for (const e of s.world.entities) {
    const ex = e.x - s.world.scroll;
    if (Math.abs(ex - TURKEY.x) > 150) continue;
    if ((e.kind === 'hay' || e.kind === 'curtain') && Math.abs(ex - TURKEY.x) < hitboxOf(e).w / 2 - 8) inHideZone = true;
    if (e.kind === 'mud' && Math.abs(ex - TURKEY.x) < hitboxOf(e).w / 2 && s.turkey.height <= 0) inMud = true;
  }

  for (const ev of updateTurkey(s.turkey, dt, input, { inHideZone, inMud })) {
    if (ev === 'jump') s.audio.jump();
    if (ev === 'land') s.audio.land();
    if (ev === 'becameHidden') { s.stats.hides += 1; s.alert = { text: 'Hidden…', bad: false, t: 0.9 }; }
  }

  for (const ev of updateFarmer(s.farmer, dt, {
    turkeyHidden: s.turkey.hidden,
    turkeyStumbled: s.turkey.stumbleT > 0,
    turkeyInMud: s.turkey.inMud,
    turkeyBurst: s.burstT > 0 ? 70 : 0,
    stage: s.stage, rng: s.world.rng,
  })) {
    if (ev === 'spotted') { s.audio.spotted(); s.alert = { text: 'SPOTTED!', bad: true, t: 1.1 }; }
    if (ev === 'gaveup') { s.alert = { text: 'You lost him… run!', bad: false, t: 1.2 }; }
    if (ev === 'lunge') s.audio.lunge();
  }

  // the kitchen throws knives
  if (s.stage >= 2 && s.farmer.mode === 'chase' && s.farmer.gap > 170 && s.farmer.gap < 800) {
    s.knifeTimer -= dt;
    if (s.knifeTimer <= 0) { throwKnife(s); s.knifeTimer = s.world.rng.range(2.4, 3.9); }
  }
  const tb = turkeyBox(s.turkey);
  for (const k of s.knives) {
    k.x += (k.vx - speed) * dt;
    k.y += k.vy * dt;
    k.vy += 1500 * dt;
    k.angle = Math.atan2(k.vy, k.vx - speed);
    if (!k.dead && k.x > tb.x && k.x < tb.x + tb.w && k.y > tb.y && k.y < tb.y + tb.h) {
      k.dead = true; applyHit(s, k.x);
    }
    if (k.y > GROUND_Y - 4) { k.dead = true; burst(s, k.x, GROUND_Y - 4, ['#8a5a33'], 3, 60); }
  }
  s.knives = s.knives.filter((k) => !k.dead && k.x > -80 && k.x < VIEW_W + 80);

  // hazards, snacks and the gate
  for (const e of s.world.entities) {
    const ex = e.x - s.world.scroll;
    if (ex < -140 || ex > VIEW_W + 140) continue;
    if (HAZARDS.includes(e.kind)) {
      if (e.hitDone) continue;
      const hb = hitboxOf(e);
      const box = { x: ex - hb.w / 2 + 5, y: GROUND_Y - hb.h, w: hb.w - 10, h: hb.h };
      if (tb.x + 6 < box.x + box.w && tb.x + tb.w - 6 > box.x && tb.y + 4 < box.y + box.h && tb.y + tb.h > box.y) {
        e.hitDone = true; applyHit(s, ex);
      }
    } else if ((e.kind === 'corn' || e.kind === 'golden') && !e.taken) {
      const cy = GROUND_Y - 26 - (e.lift || 0);
      const dx = ex - TURKEY.x, dy = cy - (GROUND_Y - s.turkey.height - 33);
      if (dx * dx + dy * dy < 48 * 48) {
        e.taken = true;
        s.stats.corn += 1;
        s.score += e.kind === 'golden' ? WORLD.goldenCornScore : WORLD.cornScore;
        s.burstT = 0.4;
        if (e.kind === 'golden') s.audio.golden(); else s.audio.corn();
        burst(s, ex, cy, ['#ffd97a', '#f2b134'], 6, 90);
      }
    } else if (e.kind === 'gate' && ex <= TURKEY.x + 6) {
      s.mode = 'escaped';
      s.audio.win();
      burst(s, TURKEY.x + 60, GROUND_Y - 90, ['#7d9b57', '#e07b2a', '#f2b134'], 22, 240);
    }
  }

  // the farmer's hands are the last word
  if (farmerCaughtTurkey(s.farmer) && s.turkey.invincibleT <= 0 && !s.turkey.hidden) {
    applyHit(s, TURKEY.x - s.farmer.gap);
    if (s.mode === 'play') farmerResetAfterCatch(s.farmer);
  }

  // stage changes get a banner and a little fanfare
  const nowStage = stageAt(Math.min(s.distanceM, ESCAPE_DISTANCE - 1));
  if (nowStage !== s.stage) {
    s.stage = nowStage;
    s.stageName = stageName(s.distanceM);
    s.banner = { text: s.stageName, sub: STAGE_SUBS[nowStage], t: 2.2 };
    s.audio.stage();
  }
}

export function render(s, ctx) {
  ctx.save();
  if (s.shake > 0.2) ctx.translate((Math.random() - 0.5) * s.shake, (Math.random() - 0.5) * s.shake);

  drawScenery(ctx, s.mode === 'title' ? 0 : s.stage, s.world.scroll, s.time);

  // course entities behind the cast
  for (const e of s.world.entities) {
    if (e.kind === 'hay' || e.kind === 'curtain') continue;
    drawEntity(ctx, e, s.world.scroll, s.time);
  }

  if (s.mode === 'title') {
    drawCastPose(ctx, s, s.time);
  } else {
    const fx = TURKEY.x - s.farmer.gap;
    // motion that photographs: dust kicked up behind running feet and
    // speed streaks trailing the farmer — both pure functions of the run
    // phases and the clock, so a frozen frame still shows the chase moving
    const dust = (cx, phase) => {
      for (let i = 0; i < 3; i++) {
        const c = (phase * 0.55 + i / 3) % 1;
        ctx.fillStyle = '#e8c890';
        ctx.globalAlpha = 0.26 * (1 - c);
        ctx.beginPath();
        ctx.ellipse(cx - 14 - c * 52, GROUND_Y - 3 - c * 13, 5 + c * 11, 3.4 + c * 6, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };
    if (s.farmer.mode === 'chase' || s.farmer.mode === 'lunge') {
      ctx.strokeStyle = 'rgba(255,243,214,0.45)';
      ctx.lineWidth = 3; ctx.lineCap = 'round';
      const n = s.farmer.mode === 'lunge' ? 4 : 3;
      for (let i = 0; i < n; i++) {
        const y = GROUND_Y - 118 + i * 26 + Math.sin(s.time * 9 + i * 2.1) * 3;
        const len = (s.farmer.mode === 'lunge' ? 76 : 52) - i * 9;
        ctx.beginPath(); ctx.moveTo(fx - 24, y); ctx.lineTo(fx - 24 - len, y); ctx.stroke();
      }
    }
    if (s.farmer.mode !== 'search') dust(fx + 4, s.farmer.runPhase);
    if (!s.turkey.hidden && s.turkey.height <= 0) dust(TURKEY.x - 16, s.turkey.runPhase);
    drawFarmer(ctx, fx, GROUND_Y, { runPhase: s.farmer.runPhase, mode: s.farmer.mode, t: s.time });
    const blink = s.turkey.invincibleT > 0 && Math.floor(s.time * 14) % 2 === 0;
    drawTurkey(ctx, TURKEY.x, GROUND_Y - s.turkey.height, {
      runPhase: s.turkey.runPhase, ducking: s.turkey.ducking,
      onGround: s.turkey.height <= 0, hurt: s.turkey.stumbleT > 0.4, invincibleBlink: blink,
    });
    // cover draws over the turkey: duck behind it and you really vanish
    for (const e of s.world.entities) {
      if (e.kind === 'hay' || e.kind === 'curtain') drawEntity(ctx, e, s.world.scroll, s.time);
    }
    for (const k of s.knives) drawKnife(ctx, k.x, k.y, k.angle);
  }

  // particles on top of everything in the world
  for (const p of s.particles) {
    ctx.save();
    ctx.globalAlpha = 1 - p.life / p.maxLife;
    ctx.translate(p.x, p.y); ctx.rotate(p.spin);
    ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.ellipse(0, 0, p.size, p.size * 0.55, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  ctx.restore();

  if (s.mode === 'title') { drawTitleScreen(ctx, s, s.time); return; }
  if (s.mode === 'caught' || s.mode === 'escaped') { drawEndScreen(ctx, s, s.time); return; }
  drawHUD(ctx, s);
  drawBanner(ctx, s);
  drawAlert(ctx, s);
  if (s.mode === 'paused') {
    ctx.fillStyle = 'rgba(29,12,4,0.5)'; ctx.fillRect(0, 0, VIEW_W, 720);
    ctx.fillStyle = '#fff3d6'; ctx.font = 'bold 52px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText('PAUSED', VIEW_W / 2, 340);
    ctx.font = '20px Georgia, serif';
    ctx.fillText('P to keep running', VIEW_W / 2, 380);
    ctx.textAlign = 'left';
  }
}
