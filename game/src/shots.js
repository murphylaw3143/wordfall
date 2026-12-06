// The screenshot scenes behind ?shot=start|play|complete|end. Each one plays the real
// rules forward from a fresh world for a fixed number of steps, steered by a simple
// autopilot (move toward the lowest falling gold letter, but only to a spot no grey
// letter is about to land on), so the frame is what a short game really looks like
// and the same seed always gives the same frame.

import { FIELD, STEP } from './config.js';
import { EVENT_OVER, EVENT_WORD } from './world.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

const START_SECONDS = 4;
const PLAY_SECONDS = 24;
const COMPLETE_LIMIT_SECONDS = 180;
const END_LIMIT_SECONDS = 600;
/** How far ahead, in seconds, the autopilot checks a landing spot for grey letters. */
const HORIZON_PLAY = 0.7;
const SAMPLE = 1 / 30;
const CATCHER_HALF = 58;
const TILE_HALF = 23;
const CATCH_TOP = 618;
const CATCH_BOTTOM = 652;

/** True when no grey letter will overlap the catcher band at logical x `atX` within `horizon`. */
function isSafeX(state, atX, horizon) {
  for (let t = SAMPLE; t <= horizon; t += SAMPLE) {
    for (const letter of state.letters) {
      if (!letter.active || letter.kind !== 'decoy') continue;
      const y = letter.y + letter.speed * t;
      if (y + TILE_HALF > CATCH_TOP && y - TILE_HALF < CATCH_BOTTOM
        && Math.abs(letter.x - atX) < CATCHER_HALF + TILE_HALF) return false;
    }
  }
  return true;
}

/** The nearest safe landing spot to the catcher's current position, or null when none. */
function nearestSafeX(state, horizon) {
  const centre = state.catcherX;
  const candidates = [centre];
  for (let offset = 70; offset <= FIELD.width / 2; offset += 70) {
    candidates.push(centre + offset, centre - offset);
  }
  for (const x of candidates) {
    if (x < CATCHER_HALF || x > FIELD.width - CATCHER_HALF) continue;
    if (isSafeX(state, x, horizon)) return x;
  }
  return null;
}

/**
 * Steer the catcher: toward the lowest falling gold letter when its landing spot is
 * safe, otherwise to the nearest safe spot. A careless pilot chases any letter at
 * all, grey ones included, and so loses hearts fast (the 'end' scene).
 */
function autopilot(state, horizon, careless) {
  let target = null;
  for (const letter of state.letters) {
    if (!letter.active) continue;
    if (!careless && letter.kind === 'decoy') continue;
    if (target === null || letter.y > target.y) target = letter;
  }
  if (target === null) return 0;
  if (careless) {
    return target.x > state.catcherX + 10 ? 1 : target.x < state.catcherX - 10 ? -1 : 0;
  }
  let goal = target.x;
  if (!isSafeX(state, goal, horizon)) {
    const safe = nearestSafeX(state, horizon);
    if (safe === null) return 0;
    goal = safe;
  }
  return goal > state.catcherX + 10 ? 1 : goal < state.catcherX - 10 ? -1 : 0;
}

/**
 * Set `world` to the named scene and return the screen to draw over it and the best
 * score to show. 'complete' plays until a word is finished (the banner is showing).
 */
export function stageShot(name, world) {
  world.reset();
  if (name !== 'play' && name !== 'complete' && name !== 'end') {
    for (let i = 0; i < START_SECONDS / STEP; i += 1) world.step(STEP, 0, null, true);
    return { screen: SCREEN_TITLE, best: 0 };
  }
  const limit = name === 'end' ? END_LIMIT_SECONDS : name === 'complete' ? COMPLETE_LIMIT_SECONDS : PLAY_SECONDS;
  const careless = name === 'end';
  let events = 0;
  for (let i = 0; i < limit / STEP; i += 1) {
    events = world.step(STEP, autopilot(world.state, HORIZON_PLAY, careless), null, false);
    if (events & EVENT_OVER) break;
    if (name === 'complete' && events & EVENT_WORD) break;
  }
  const over = world.state.lives === 0;
  return { screen: over ? SCREEN_OVER : SCREEN_PLAY, best: world.state.score };
}
