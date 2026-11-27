// Drawing. It reads the world and never changes it, so a frame can be drawn again from the same state.
import { FARMER, VIEW } from './config.js';
import { CORN_KIND, KNIFE_KIND, OVEN_KIND } from './hazards.js';
import { drawScenery } from './scenery.js';
import { drawCorn, drawFarmer, drawKnife, drawOven, drawTurkey } from './sprites.js';
import { turkeyHeight } from './turkey.js';
import { TURKEY } from './config.js';

/** How far the farm has slid, in pixels, which every parallax layer is a function of. */
function travelledOf(state) {
  return state.distance / 0.05;
}

/** One frame of the farm, the hazards on it and the two birds of prey, in back-to-front order. */
export function drawWorld(ctx, state) {
  const travelled = travelledOf(state);
  ctx.save();
  if (state.shake > 0) {
    const amount = state.shake * 7;
    ctx.translate(Math.sin(state.time * 70) * amount, Math.cos(state.time * 58) * amount * 0.5);
  }

  drawScenery(ctx, travelled);

  for (let index = 0; index < state.hazards.length; index += 1) {
    const hazard = state.hazards[index];
    if (!hazard.live) continue;
    if (hazard.kind === OVEN_KIND) drawOven(ctx, hazard);
    else if (hazard.kind === KNIFE_KIND) drawKnife(ctx, hazard);
    else if (hazard.kind === CORN_KIND) drawCorn(ctx, hazard);
  }

  drawFarmer(ctx, {
    x: state.farmer.x,
    y: VIEW.height - 88,
    width: FARMER.width,
    height: FARMER.height,
    stride: state.farmer.stride,
    lunge: state.farmer.lunge,
  });

  const turkey = state.turkey;
  drawTurkey(ctx, {
    x: turkey.x,
    y: turkey.y,
    width: TURKEY.width,
    height: turkeyHeight(turkey),
    stride: turkey.stride,
    crouched: turkey.ducking && turkey.onGround,
    airborne: !turkey.onGround,
    flashing: turkey.mercy > 0 && Math.floor(turkey.mercy * 12) % 2 === 0,
  });

  ctx.restore();
}
