// config.js — every tuning number of The Great Gobble Escape in one place:
// the course, the stages, the runner's legs and the farmer's temper.

export const VIEW_W = 1280;
export const VIEW_H = 720;
export const GROUND_Y = 604;            // the line feet run on
export const ESCAPE_DISTANCE = 1100;     // metres to the woods gate

export const STAGES = [
  { until: 350, name: 'THE FARMYARD', sky: ['#f7b733', '#fc4a1a'] },
  { until: 750, name: 'THE BARNYARD', sky: ['#e88ca0', '#6a3093'] },
  { until: ESCAPE_DISTANCE, name: 'THE KITCHEN', sky: ['#3a2b4f', '#171126'] },
];

export const TURKEY = {
  x: 330,                 // the turkey's fixed screen spot; the world scrolls
  radius: 30,
  gravity: 2600,
  jumpVelocity: 1060,
  startLives: 3,
  invincibleSeconds: 1.6, // grace after a hit, blinking
  hideSecondsToVanish: 0.45, // hold duck in hay this long to break sight
};

export const FARMER = {
  startGap: 460,          // pixels behind the turkey when a run begins
  caughtGap: 44,          // this close and his hands close on the turkey
  cruiseGain: 6,          // px/s he gains while the turkey runs clean
  stumbleGain: 210,       // px/s he gains while the turkey is slowed or hurt
  searchSeconds: 2.2,     // how long he hunts a hidden turkey before giving up
  giveUpGap: 560,         // where he falls back to after a failed search
  lungeFromStage: 2,      // in the kitchen he lunges: short, fast bursts
  lungeEvery: [3.2, 5.2], // seconds between lunges (random in this range)
  lungeSpeed: 340,
  lungeSeconds: 0.55,
};

export const WORLD = {
  startSpeed: 355,        // px/s the world scrolls at the gun
  topSpeed: 585,          // px/s late in the kitchen
  mudSlowFactor: 0.45,    // running through mud costs this much speed
  cornScore: 50,
  goldenCornScore: 250,
  metreScore: 10,         // points per metre of ground covered
};

export const PALETTE = {
  cream: '#fff3d6', paper: '#f7e3b0', ink: '#33231a',
  cranberry: '#b03046', cranberryDark: '#7e1f31',
  pumpkin: '#e07b2a', pumpkinDark: '#b35a17',
  gold: '#f2b134', goldSoft: '#ffd97a',
  sage: '#7d9b57', sageDark: '#55703a',
  barn: '#a63d2a', barnDark: '#7c2a1c',
  wood: '#8a5a33', woodDark: '#5f3c20',
  skyDawn: '#ffe8b0',
};
