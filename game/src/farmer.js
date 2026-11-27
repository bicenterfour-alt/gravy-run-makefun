// The farmer: he is the clock. Every hit lets him close the gap, and every clean stretch of running pushes him back.
import { FARMER, TURKEY } from './config.js';

/** The farmer at his starting distance, cleaver up. */
export function createFarmer() {
  return { x: FARMER.restX, stride: 0, lunge: 0 };
}

/** The clear ground between the farmer's reach and the turkey's tail. */
export function farmerGap(farmer) {
  return TURKEY.x - (farmer.x + FARMER.width);
}

/** A hit: he gains ground, and lunges for the look of it. */
export function farmerGains(farmer) {
  farmer.x += FARMER.closeOnHit;
  farmer.lunge = 1;
}

/** Carry the farmer one step: he loses a little ground while the turkey keeps clear. */
export function stepFarmer(farmer, seconds, speed) {
  farmer.x = Math.max(FARMER.restX, farmer.x - FARMER.recoverPerSecond * seconds);
  farmer.stride += speed * seconds * 0.92;
  if (farmer.lunge > 0) farmer.lunge = Math.max(0, farmer.lunge - seconds * 1.6);
}

/** True once he is within arm's length of the turkey. */
export function farmerHasCaught(farmer) {
  return farmerGap(farmer) <= FARMER.caughtWithin;
}
