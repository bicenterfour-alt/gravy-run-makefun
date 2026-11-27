// The scenes behind ?shot=title|play|caught. Each one plays the real rules forward from a fresh world under a
// simple autopilot - flap over an oven, duck under a knife - so every screenshot is a frame of a real run, and the
// same seed always gives the same frame.
import { STEP, TURKEY } from './config.js';
import { EVENT_CAUGHT, EVENT_ESCAPED } from './world.js';
import { KNIFE_KIND, OVEN_KIND } from './hazards.js';
import { SCREEN_CAUGHT, SCREEN_PLAYING, SCREEN_TITLE } from './screens.js';

const TITLE_SECONDS = 4.4;
const PLAY_SECONDS = 17;
const CAUGHT_LIMIT_SECONDS = 240;

/** How far ahead, in seconds, a confident player reads the farm, and how late a panicking one leaves it. */
const LEAD_STEADY = { flap: 0.2, duck: 0.34 };
const LEAD_PANIC = { flap: 0.055, duck: 0.07 };

/**
 * What a player would press this step: flap so the arc clears the next oven, crouch while a knife is overhead, and
 * never flap into a knife. `lead` is how early they read it, which is the whole difference between the two runs.
 */
function autopilot(state, lead) {
  const turkey = state.turkey;
  const front = turkey.x + TURKEY.width;
  const back = turkey.x;
  let flap = false;
  let duck = false;

  for (let index = 0; index < state.hazards.length; index += 1) {
    const hazard = state.hazards[index];
    if (!hazard.live) continue;
    if (hazard.x + hazard.width < back - 10) continue;
    const gap = hazard.x - front;
    if (hazard.kind === KNIFE_KIND && gap < state.speed * lead.duck) duck = true;
    if (hazard.kind === OVEN_KIND && gap > -hazard.width && gap < state.speed * lead.flap) flap = true;
  }
  // A knife overhead beats an oven ahead: crouch now, clear the oven on the next step.
  if (duck) flap = false;
  return { flap: flap && turkey.onGround, duck: duck && turkey.onGround };
}

/** Is the turkey over an oven right now, wings out? That is the frame the leap shot wants. */
function clearingAnOven(state) {
  const turkey = state.turkey;
  if (turkey.onGround || turkey.y > 322) return false;
  // Directly over it, so the shot shows the leap and the thing being leapt at once.
  return state.hazards.some(
    (h) => h.live && h.kind === OVEN_KIND && h.x < turkey.x + TURKEY.width - 6 && h.x + h.width > turkey.x + 6,
  );
}

/** Is the turkey crouched with a knife going over it? That is the frame the duck shot wants. */
function duckingAKnife(state) {
  const turkey = state.turkey;
  if (!turkey.ducking || !turkey.onGround) return false;
  return state.hazards.some(
    (h) => h.live && h.kind === KNIFE_KIND && h.x < turkey.x + TURKEY.width + 16 && h.x + h.width > turkey.x - 12,
  );
}

/** The scenes that stop at the first good frame after a warm-up, and the test each one waits for. */
const MOMENTS = { leap: clearingAnOven, duck: duckingAKnife };
/** How long a posed moment runs before it starts looking for its frame, so the run has a score worth showing. */
const WARM_UP_SECONDS = 7.5;

/**
 * Put `world` into the named scene and say which screen belongs over it. Any unknown name gives the title.
 */
export function stageShot(name, world) {
  world.reset();
  if (name === SCREEN_TITLE || !(name in MOMENTS) && name !== 'play' && name !== 'caught') {
    for (let index = 0; index < TITLE_SECONDS / STEP; index += 1) world.step(STEP, false, false, true);
    return { screen: SCREEN_TITLE, best: 0 };
  }

  const moment = MOMENTS[name] ?? null;
  const limit = name === 'caught' ? CAUGHT_LIMIT_SECONDS : PLAY_SECONDS;
  const lead = name === 'caught' ? LEAD_PANIC : LEAD_STEADY;
  const steps = Math.round(limit / STEP);
  const warmUp = Math.round(WARM_UP_SECONDS / STEP);
  for (let index = 0; index < steps; index += 1) {
    const control = autopilot(world.state, lead);
    const events = world.step(STEP, control.flap, control.duck, false);
    if (events & (EVENT_CAUGHT | EVENT_ESCAPED)) break;
    if (moment !== null && index > warmUp && moment(world.state)) break;
  }
  return { screen: world.state.caught ? SCREEN_CAUGHT : SCREEN_PLAYING, best: Math.floor(world.state.score) };
}
