// shots.js — deterministic scenes for the entry's screenshots, reached as
// ?shot=title|chase|kitchen|escaped. Each sets up a real moment of the game
// with a fixed seed and freezes it, so the maker's screenshots are honest
// renders of the game's own code, the same every time.

import { TURKEY, GROUND_Y } from './config.js';
import { startRun } from './game.js';

function place(s, list) {
  // list entries are [kind, screenX, extra] — stored at world coordinates
  s.world.entities = list.map(([kind, screenX, extra = {}]) => ({
    kind, x: s.world.scroll + screenX, passed: false, hitDone: false, taken: false, ...extra,
  }));
}

export function setupShot(s, name) {
  s.frozen = true;
  if (name === 'title') {
    s.mode = 'title';
    s.time = 2.4;
    return;
  }
  startRun(s, 11);
  s.frozen = true;
  s.banner = null; s.alert = null;

  if (name === 'chase') {
    s.time = 3.1;
    s.world.scroll = 120 * 9;
    s.distanceM = 120;
    s.score = 1450;
    s.stats.corn = 6;
    s.farmer.gap = 208;
    s.turkey.runPhase = 2.2;
    s.alert = { text: 'SPOTTED!', bad: true, t: 5 };
    place(s, [
      ['hay', 96],
      ['corn', 560], ['corn', 606, { lift: 42 }], ['corn', 652, { lift: 74 }], ['corn', 698, { lift: 42 }],
      ['fence', 800],
      ['pitchfork', 1035],
      ['mud', 1150, { kitchen: false }],
    ]);
  }

  if (name === 'kitchen') {
    s.time = 5.6;
    s.world.scroll = 905 * 9;
    s.distanceM = 905;
    s.stage = 2;
    s.stageName = 'THE KITCHEN';
    s.score = 9870;
    s.stats.corn = 14;
    s.turkey.lives = 2;
    s.turkey.ducking = true;
    s.farmer.gap = 305;
    s.farmer.mode = 'lunge';
    s.knives = [{ x: 585, y: 372, vx: 330, vy: 40, angle: 0.42 }];
    place(s, [
      ['oven', 742],
      ['corn', 770, { lift: 122 }],
      ['curtain', 1085],
      ['mud', 205, { kitchen: true }],
    ]);
  }

  if (name === 'escaped') {
    s.time = 1.2;
    s.world.scroll = 1100 * 9 - 300;
    s.distanceM = 1100;
    s.stage = 2;
    s.stageName = 'THE KITCHEN';
    s.score = 12480;
    s.stats = { corn: 23, hides: 4, hits: 1 };
    s.turkey.lives = 2;
    s.mode = 'escaped';
    place(s, [['gate', 300]]);
  }
}
