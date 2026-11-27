// The turkey: it holds its lane and the farm slides past, so all it does is leave the ground and crouch.
import { GROUND_Y, TURKEY } from './config.js';

/** A turkey standing on the ground, ready to run. `y` is where its feet are. */
export function createTurkey() {
  return { x: TURKEY.x, y: GROUND_Y, fallSpeed: 0, flapsUsed: 0, ducking: false, onGround: true, mercy: 0, stride: 0 };
}

/** How tall the turkey is right now: crouching only counts with its feet down. */
export function turkeyHeight(turkey) {
  return turkey.ducking && turkey.onGround ? TURKEY.duckHeight : TURKEY.height;
}

/** The box the farm's hazards are tested against. */
export function turkeyBox(turkey) {
  const height = turkeyHeight(turkey);
  return { x: turkey.x, y: turkey.y - height, width: TURKEY.width, height };
}

/** Beat its wings: once from the ground and once more in the air, never while crouching. */
export function flapTurkey(turkey) {
  if (turkey.ducking && turkey.onGround) return false;
  if (turkey.flapsUsed >= TURKEY.maxFlaps) return false;
  turkey.fallSpeed = -TURKEY.flap;
  turkey.flapsUsed += 1;
  turkey.onGround = false;
  return true;
}

/** Crouch, which only means anything with its feet on the ground. */
export function duckTurkey(turkey, wanted) {
  turkey.ducking = wanted;
}

/** Carry the turkey forward one step: gravity, the ground, the run of its legs and its mercy flash. */
export function stepTurkey(turkey, seconds, speed) {
  turkey.fallSpeed = Math.min(TURKEY.maxFall, turkey.fallSpeed + TURKEY.gravity * seconds);
  turkey.y += turkey.fallSpeed * seconds;
  if (turkey.y >= GROUND_Y) {
    turkey.y = GROUND_Y;
    turkey.fallSpeed = 0;
    turkey.flapsUsed = 0;
    turkey.onGround = true;
  }
  turkey.stride += speed * seconds;
  if (turkey.mercy > 0) turkey.mercy = Math.max(0, turkey.mercy - seconds);
}

/** True while the turkey is flashing from a hit and cannot be hit again. */
export function turkeyIsSafe(turkey) {
  return turkey.mercy > 0;
}
