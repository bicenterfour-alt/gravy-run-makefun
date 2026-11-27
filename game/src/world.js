// The rules. Everything that decides what happens lives here; drawing never touches it, and one step of the world
// depends only on the state it is handed, so the same seed and the same inputs always give the same run.
import { FARMER, LIVES, MERCY_SECONDS, POINTS_PER_DODGE, POINTS_PER_METRE, RUN, STEP, VIEW } from './config.js';
import { createFarmer, farmerGains, farmerGap, stepFarmer } from './farmer.js';
import { CORN_KIND, OVEN_KIND, boxesOverlap, spawnNext, stepHazards } from './hazards.js';
import { makeRandom } from './random.js';
import { createTurkey, duckTurkey, flapTurkey, stepTurkey, turkeyBox, turkeyIsSafe } from './turkey.js';

export const EVENT_FLAP = 1;
export const EVENT_HIT = 2;
export const EVENT_CORN = 4;
export const EVENT_CAUGHT = 8;
export const EVENT_ESCAPED = 16;

/** One run of the game: the state, and the one step that moves it on. */
export class World {
  constructor(seed = 1) {
    this.seed = seed;
    this.reset();
  }

  /** Back to the first metre, with the farm laid out again from the seed. */
  reset() {
    this.random = makeRandom(this.seed);
    this.state = {
      time: 0,
      distance: 0,
      score: 0,
      lives: LIVES,
      speed: RUN.startSpeed,
      turkey: createTurkey(),
      farmer: createFarmer(),
      hazards: [],
      nextSpawnX: VIEW.width + 420,
      caught: false,
      escaped: false,
      shake: 0,
    };
  }

  /** True once the run is over, either way. */
  get finished() {
    return this.state.caught || this.state.escaped;
  }

  /**
   * One step. `wantFlap` is true on the frame the player asks for a flap, `wantDuck` while they hold the crouch, and
   * `idle` runs the farm for the title screen, where nothing can hurt the turkey.
   */
  step(seconds = STEP, wantFlap = false, wantDuck = false, idle = false) {
    const state = this.state;
    let events = 0;
    if (this.finished) return events;

    state.time += seconds;
    state.speed = Math.min(RUN.maxSpeed, state.speed + RUN.acceleration * seconds * 10);
    const travelled = state.speed * seconds;
    const metres = travelled * RUN.metresPerPixel;
    state.distance += metres;
    state.score += metres * POINTS_PER_METRE;
    if (state.shake > 0) state.shake = Math.max(0, state.shake - seconds * 3);

    while (state.nextSpawnX < VIEW.width + 420) spawnNext(state, this.random);
    stepHazards(state, seconds, travelled);

    const turkey = state.turkey;
    duckTurkey(turkey, wantDuck && !idle);
    if (idle) {
      // On the title screen the turkey hops the ovens by itself, so the farm looks alive behind the words.
      const ahead = state.hazards.find((h) => h.kind === OVEN_KIND && h.x > turkey.x && h.x < turkey.x + 210);
      if (ahead && turkey.onGround) flapTurkey(turkey);
    } else if (wantFlap && flapTurkey(turkey)) {
      events |= EVENT_FLAP;
    }
    stepTurkey(turkey, seconds, state.speed);

    const box = turkeyBox(turkey);
    for (let index = 0; index < state.hazards.length; index += 1) {
      const hazard = state.hazards[index];
      if (!hazard.live) continue;
      if (!boxesOverlap(box, hazard)) {
        if (!hazard.scored && hazard.x + hazard.width < turkey.x && hazard.kind !== CORN_KIND) {
          hazard.scored = true;
          state.score += POINTS_PER_DODGE;
        }
        continue;
      }
      if (hazard.kind === CORN_KIND) {
        hazard.live = false;
        state.score += 25;
        events |= EVENT_CORN;
        continue;
      }
      if (idle || turkeyIsSafe(turkey)) continue;
      hazard.live = false;
      state.lives -= 1;
      turkey.mercy = MERCY_SECONDS;
      state.shake = 1;
      farmerGains(state.farmer);
      events |= EVENT_HIT;
      if (state.lives <= 0 || farmerGap(state.farmer) <= FARMER.caughtWithin) {
        state.caught = true;
        events |= EVENT_CAUGHT;
      }
    }

    stepFarmer(state.farmer, seconds, state.speed);
    if (!idle && !state.caught && state.distance >= RUN.escapeAt) {
      state.escaped = true;
      events |= EVENT_ESCAPED;
    }
    return events;
  }
}
