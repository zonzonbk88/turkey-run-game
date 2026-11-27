// The screenshot scenes behind ?shot=start|play|end. Each one plays the
// real rules forward from a fresh world for a fixed number of steps,
// steered by a simple autopilot (jump the fence or oven ahead, duck into a
// haystack when the farmer closes in, chase the nearest corn when it is
// safe), so the frame is what a short game really looks like and the same
// seed always gives the same frame.
import { STEP } from './config.js';
import { EVENT_OVER, KIND_FENCE, KIND_OVEN } from './world.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

const START_SECONDS = 6;
const PLAY_SECONDS = 24;
const END_LIMIT_SECONDS = 600;

/** How far ahead, in seconds, the autopilot looks for a fence or oven. */
const LOOKAHEAD = 0.55;

/** Jump when a fence or oven is about to reach the turkey's feet, or when
 * a low carving knife is flying at body height (a high knife sails over
 * the turkey's head, so the pilot stays put for those). */
function autopilot(state) {
  const player = state.player;
  for (const item of state.items) {
    if (!item.active) continue;
    if ((item.kind === KIND_FENCE || item.kind === KIND_OVEN)) {
      const gap = item.x - player.x;
      if (gap > -10 && gap < 190 && player.onGround) return { jump: true, hide: false };
    }
    if (item.kind === 'knife' && item.x > player.x && item.x < player.x + 260
      && item.y + item.height > player.y + 8 && player.onGround) {
      return { jump: true, hide: false };
    }
  }
  // Duck into a haystack when the farmer is breathing down the turkey's neck.
  const haystack = state.items.find((item) => item.active && item.kind === 'haystack'
    && player.x + player.width > item.x && player.x < item.x + item.width && player.onGround);
  const farmerClose = state.player.x - state.farmer.x < 190;
  if (haystack && farmerClose) return { jump: false, hide: true };
  return { jump: false, hide: false };
}

/**
 * Set `world` to the named scene (start, play or end; any other name is
 * start) and return the screen to draw over it and the best score to show.
 * The end scene uses a deliberately clumsy pilot (it never jumps), so the
 * turkey is caught the way a hurried player is.
 */
export function stageShot(name, world) {
  world.reset();
  if (name !== 'play' && name !== 'end') {
    for (let index = 0; index < START_SECONDS / STEP; index += 1) {
      world.step(STEP, 0, false, false, true);
    }
    return { screen: SCREEN_TITLE, best: 1240 };
  }
  const clumsy = name === 'end';
  const limit = clumsy ? END_LIMIT_SECONDS : PLAY_SECONDS;
  for (let index = 0; index < limit / STEP; index += 1) {
    // The end pilot sprints but never jumps, so it covers real ground and
    // scores points before the fences, ovens and knives catch up with it.
    const move = clumsy ? { jump: false, hide: false } : autopilot(world.state);
    if (world.step(STEP, 1, move.jump, move.hide, false) & EVENT_OVER) break;
  }
  const over = world.state.lives === 0 || world.state.caught;
  return { screen: over ? SCREEN_OVER : SCREEN_PLAY, best: Math.floor(world.state.score) };
}
