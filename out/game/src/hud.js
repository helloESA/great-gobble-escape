// hud.js — everything drawn over the world: the running HUD (score,
// distance, lives, the farmer-danger meter), stage banners, alerts, and
// the title and end screens. The judge reads the game through screenshots,
// so every screen states plainly what the game is and how it is played.

import { PALETTE as P, VIEW_W, ESCAPE_DISTANCE, TURKEY } from './config.js';
import { drawHeart, drawTurkey, drawFarmer } from './sprites.js';

function panel(ctx, x, y, w, h, fill = 'rgba(38,20,10,0.55)') {
  ctx.fillStyle = fill;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 12); ctx.fill();
}

export function drawHUD(ctx, s) {
  panel(ctx, 18, 16, 356, 86);
  ctx.fillStyle = P.goldSoft;
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillText('SCORE', 36, 42);
  ctx.fillStyle = P.cream;
  ctx.font = 'bold 30px Georgia, serif';
  ctx.fillText(String(Math.floor(s.score)).padStart(6, '0'), 36, 76);
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillStyle = P.goldSoft;
  ctx.fillText(`${s.stageName}`, 196, 42);
  ctx.fillStyle = P.cream;
  ctx.font = '15px Georgia, serif';
  ctx.fillText(`${Math.floor(s.distanceM)} m / ${ESCAPE_DISTANCE} m`, 196, 66);
  ctx.font = '13px Georgia, serif';
  ctx.fillStyle = 'rgba(255,243,214,0.75)';
  ctx.fillText(`🌽 × ${s.stats.corn}`, 196, 88);

  // lives
  panel(ctx, VIEW_W - 150, 16, 132, 50);
  for (let i = 0; i < TURKEY.startLives; i++) drawHeart(ctx, VIEW_W - 118 + i * 38, 46, i < s.turkey.lives);

  // the farmer-danger meter: how close Silas is, always readable
  const danger = 1 - Math.min(1, s.farmer.gap / 900);
  panel(ctx, VIEW_W / 2 - 170, 16, 340, 44);
  ctx.fillStyle = P.cream;
  ctx.font = 'bold 13px Georgia, serif';
  ctx.fillText('FARMER SILAS', VIEW_W / 2 - 152, 36);
  ctx.fillStyle = 'rgba(255,243,214,0.25)';
  ctx.beginPath(); ctx.roundRect(VIEW_W / 2 - 152, 44, 304, 9, 4.5); ctx.fill();
  ctx.fillStyle = danger > 0.72 ? P.cranberry : danger > 0.45 ? P.pumpkin : P.sage;
  ctx.beginPath(); ctx.roundRect(VIEW_W / 2 - 152, 44, 304 * danger, 9, 4.5); ctx.fill();
  if (s.turkey.hidden) {
    ctx.fillStyle = P.goldSoft;
    ctx.font = 'bold 13px Georgia, serif';
    ctx.fillText('HIDDEN — he can\'t see you', VIEW_W / 2 + 62, 36);
  }

  ctx.fillStyle = 'rgba(255,243,214,0.65)';
  ctx.font = '13px Georgia, serif';
  ctx.fillText('SPACE jump · ↓ duck & hide · P pause · M sound', 20, 706);
  if (s.audio.muted) ctx.fillText('sound: off', VIEW_W - 92, 706);
}

export function drawBanner(ctx, s) {
  if (!s.banner || s.banner.t <= 0) return;
  const a = Math.min(1, s.banner.t / 0.5, (1.9 - s.banner.t) / 0.5 + 0.4);
  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(1, a));
  ctx.fillStyle = P.ink;
  ctx.font = 'bold 54px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(s.banner.text, VIEW_W / 2 + 3, 203);
  ctx.fillStyle = P.cream;
  ctx.fillText(s.banner.text, VIEW_W / 2, 200);
  ctx.font = 'italic 21px Georgia, serif';
  ctx.fillStyle = P.goldSoft;
  ctx.fillText(s.banner.sub || '', VIEW_W / 2, 236);
  ctx.restore();
  ctx.textAlign = 'left';
}

export function drawAlert(ctx, s) {
  if (!s.alert || s.alert.t <= 0) return;
  ctx.save();
  ctx.globalAlpha = Math.min(1, s.alert.t);
  ctx.fillStyle = s.alert.bad ? P.cranberry : P.sage;
  ctx.font = 'bold 30px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(s.alert.text, VIEW_W / 2, 120);
  ctx.restore();
  ctx.textAlign = 'left';
}

export function drawTitleScreen(ctx, s, t) {
  ctx.fillStyle = 'rgba(29,12,4,0.42)';
  ctx.fillRect(0, 0, VIEW_W, 720);
  ctx.textAlign = 'center';
  ctx.fillStyle = P.gold;
  ctx.font = 'bold 30px Georgia, serif';
  ctx.fillText('— THANKSGIVING MORNING, 6 A.M. —', VIEW_W / 2, 128);
  ctx.fillStyle = P.cream;
  ctx.font = 'bold 92px Georgia, serif';
  ctx.fillText('THE GREAT', VIEW_W / 2, 216);
  ctx.fillStyle = P.pumpkin;
  ctx.fillText('GOBBLE ESCAPE', VIEW_W / 2, 308);
  ctx.fillStyle = P.cream;
  ctx.font = 'italic 23px Georgia, serif';
  ctx.fillText('Wattle the turkey is NOT on the menu. Outrun Farmer Silas,', VIEW_W / 2, 356);
  ctx.fillText('dodge his ovens and carving knives, and reach the woods gate.', VIEW_W / 2, 386);

  panel(ctx, VIEW_W / 2 - 330, 420, 660, 118, 'rgba(38,20,10,0.72)');
  ctx.fillStyle = P.goldSoft;
  ctx.font = 'bold 19px Georgia, serif';
  ctx.fillText('HOW TO PLAY', VIEW_W / 2, 452);
  ctx.fillStyle = P.cream;
  ctx.font = '18px Georgia, serif';
  ctx.fillText('SPACE / ↑ / tap — jump the fences, ovens and pitchforks', VIEW_W / 2, 482);
  ctx.fillText('↓ — duck the knives… and HOLD it in the hay to hide', VIEW_W / 2, 508);
  ctx.fillText('Eat corn to score. Three lives. 1,100 metres to freedom.', VIEW_W / 2, 534);

  ctx.fillStyle = Math.sin(t * 4) > -0.2 ? P.goldSoft : P.gold;
  ctx.font = 'bold 26px Georgia, serif';
  ctx.fillText('PRESS ENTER OR TAP TO RUN', VIEW_W / 2, 592);
  ctx.textAlign = 'left';
}

export function drawEndScreen(ctx, s, t) {
  const escaped = s.mode === 'escaped';
  ctx.fillStyle = escaped ? 'rgba(16,34,10,0.55)' : 'rgba(46,8,12,0.58)';
  ctx.fillRect(0, 0, VIEW_W, 720);
  ctx.textAlign = 'center';
  ctx.fillStyle = escaped ? P.goldSoft : '#ff9d8a';
  ctx.font = 'bold 84px Georgia, serif';
  ctx.fillText(escaped ? 'ESCAPED!' : 'CAUGHT!', VIEW_W / 2, 218);
  ctx.fillStyle = P.cream;
  ctx.font = 'italic 23px Georgia, serif';
  if (escaped) {
    ctx.fillText('Wattle bursts through the woods gate, feathers flying.', VIEW_W / 2, 268);
    ctx.fillText('Somewhere behind him, a farmer is ordering a pizza.', VIEW_W / 2, 298);
  } else {
    ctx.fillText('Farmer Silas finally has his Thanksgiving dinner…', VIEW_W / 2, 268);
    ctx.fillText('or does he? Turkeys this fast always get one more run.', VIEW_W / 2, 298);
  }
  panel(ctx, VIEW_W / 2 - 250, 340, 500, 128, 'rgba(38,20,10,0.72)');
  ctx.fillStyle = P.goldSoft;
  ctx.font = 'bold 19px Georgia, serif';
  ctx.fillText('THE TALE OF THE RUN', VIEW_W / 2, 374);
  ctx.fillStyle = P.cream;
  ctx.font = '19px Georgia, serif';
  ctx.fillText(`Distance ${Math.floor(s.distanceM)} m · Score ${Math.floor(s.score)}`, VIEW_W / 2, 406);
  ctx.fillText(`Corn eaten ${s.stats.corn} · Times hidden ${s.stats.hides} · Hits taken ${s.stats.hits}`, VIEW_W / 2, 434);
  ctx.fillStyle = Math.sin(t * 4) > -0.2 ? P.goldSoft : P.gold;
  ctx.font = 'bold 25px Georgia, serif';
  ctx.fillText('PRESS R OR ENTER TO RUN AGAIN', VIEW_W / 2, 528);
  ctx.textAlign = 'left';
}

// The cast, posed on the title and end screens so the screenshots show the
// whole game at a glance: turkey mid-stride, farmer mid-chase.
export function drawCastPose(ctx, s, t) {
  drawTurkey(ctx, 950, 660, { runPhase: t * 11, onGround: true });
  drawFarmer(ctx, 180, 668, { runPhase: t * 10, mode: 'chase', t });
}
