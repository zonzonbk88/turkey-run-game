// Turkey Escape — tuning constants. One place for every number the game
// balances on, so difficulty, speed and scoring can be tuned without
// touching the world or the renderer.
export const STEP = 1 / 60;
export const BEST_KEY = 'turkey-escape-best';
export const ESCAPE_DISTANCE = 1500; // metres to the Freedom Woods
export const VIEW = { width: 1280, height: 720 };
export const GROUND_Y = 600;

export const TURKEY = {
  x: 300, // fixed screen position; the world scrolls past it
  width: 74,
  height: 62,
  runSpeed: 340, // px/s of world scroll at full tilt
  jumpSpeed: 780,
  gravity: 2300,
  maxFall: 1050,
};

export const FARMER = {
  width: 84,
  height: 128,
  catchDistance: 86, // px behind the turkey: closer than this and he grabs it
  baseSpeed: 330, // world speed; the turkey's is 340, so at a neutral
  // pace the farmer slowly loses ground and a rubber-band (see world.js)
  // keeps him visibly chasing instead of vanishing off-screen
  searchPause: 1.6, // seconds he stops to look around when the turkey hides
};

export const HAZARDS = {
  knifeSpeed: 520, // thrown carving knives fly left across the screen
  ovenWidth: 120,
  ovenHeight: 96,
  fenceWidth: 46,
  fenceHeight: 74,
};

// How the run gets harder with distance: spawn gap shrinks, knives fly
// faster, the farmer closes in. Values are lerped between stage starts.
export const STAGES = [
  { name: 'FARMYARD', at: 0, sky: ['#f2a65a', '#ffd98a'], gap: 430, knifeEvery: 3.4, farmer: 0.86 },
  { name: 'THE BARN', at: 450, sky: ['#e07a4f', '#f7b267'], gap: 360, knifeEvery: 2.7, farmer: 0.95 },
  { name: 'THE KITCHEN', at: 950, sky: ['#c65a3a', '#e07a4f'], gap: 300, knifeEvery: 2.1, farmer: 1.05 },
  { name: 'FREEDOM WOODS', at: 1350, sky: ['#7fb069', '#c9e39a'], gap: 330, knifeEvery: 2.6, farmer: 0.9 },
];

export const PICKUPS = {
  cornScore: 25,
  gravySeconds: 5, // gravy = speed burst + smash through one hazard
  featherScore: 10,
};

export const LIVES = 3;
