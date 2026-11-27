// What the farm throws at the turkey: ovens on the ground to go over, carving knives at head height to go under,
// and corn worth points. One hazard a gap, so every obstacle has one clear answer.
import { CORN, GROUND_Y, KNIFE, OVEN, SPAWN, VIEW } from './config.js';
import { randomBetween } from './random.js';

export const OVEN_KIND = 'oven';
export const KNIFE_KIND = 'knife';
export const CORN_KIND = 'corn';

/** An oven squatting on the ground: it must be flapped over. */
function makeOven(x) {
  return { kind: OVEN_KIND, x, y: GROUND_Y - OVEN.height, width: OVEN.width, height: OVEN.height, live: true, scored: false, glow: 0 };
}

/** A carving knife at head height: it must be ducked under. */
function makeKnife(x) {
  return {
    kind: KNIFE_KIND,
    x,
    y: GROUND_Y - KNIFE.heightAboveGround,
    width: KNIFE.width,
    height: KNIFE.height,
    live: true,
    scored: false,
    spin: 0,
  };
}

/** A cob of corn, floating where a flap can reach it. */
function makeCorn(x, high) {
  return {
    kind: CORN_KIND,
    x,
    y: GROUND_Y - (high ? 196 : 72),
    width: CORN.width,
    height: CORN.height,
    live: true,
    scored: false,
    spin: 0,
  };
}

/**
 * Lay down the next hazard, and sometimes a cob beside it, far enough ahead that it enters from the right edge. The
 * gap closes as the run speeds up, so the farm presses harder the longer the turkey lasts.
 */
export function spawnNext(state, random) {
  const pace = Math.min(1, state.distance / 900);
  const gap = Math.round(SPAWN.maxGap - (SPAWN.maxGap - SPAWN.minGap) * pace);
  const x = Math.max(state.nextSpawnX, VIEW.width + 80) + randomBetween(random, -40, 40);
  const oven = random() < 0.5;
  state.hazards.push(oven ? makeOven(x) : makeKnife(x));
  if (random() < SPAWN.cornChance) state.hazards.push(makeCorn(x + randomBetween(random, 150, 260), oven));
  state.nextSpawnX = x + gap;
}

/** Slide every hazard toward the turkey and drop the ones that have left the field behind. */
export function stepHazards(state, seconds, travelled) {
  for (let index = 0; index < state.hazards.length; index += 1) {
    const hazard = state.hazards[index];
    hazard.x -= travelled;
    if (hazard.kind === KNIFE_KIND) hazard.spin += seconds * 15;
    if (hazard.kind === CORN_KIND) hazard.spin += seconds * 3;
    if (hazard.kind === OVEN_KIND) hazard.glow = (hazard.glow + seconds * 2.4) % (Math.PI * 2);
  }
  state.nextSpawnX -= travelled;
  state.hazards = state.hazards.filter((hazard) => hazard.x + hazard.width > -160);
}

/** True when two boxes overlap. */
export function boxesOverlap(a, b) {
  return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
}
