// Every number the game is tuned by, in one place, so the rules read the same way the game plays.

/** The canvas the game draws into; the page scales it, the game never changes it. */
export const VIEW = { width: 1280, height: 480 };

/** The y of the top of the ground strip: everything that stands, stands here. */
export const GROUND_Y = 392;

/** One simulation step, in seconds. The loop runs fixed steps so a frame drop never changes the rules. */
export const STEP = 1 / 60;

/** The turkey: it runs at a fixed x and the farm slides past it. */
export const TURKEY = {
  x: 316,
  width: 76,
  height: 88,
  duckHeight: 50,
  gravity: 2500,
  flap: 830,
  maxFlaps: 2,
  maxFall: 1500,
};

/** The farmer: he hangs back until the turkey is hit, then closes in, and gives ground as it survives. */
export const FARMER = {
  width: 86,
  height: 112,
  restX: 74,
  closeOnHit: 74,
  recoverPerSecond: 11,
  caughtWithin: 46,
};

/** The run: it starts brisk and winds up to a sprint. */
export const RUN = {
  startSpeed: 330,
  maxSpeed: 740,
  acceleration: 7.2,
  /** Metres of farm per pixel travelled, for the distance on the HUD. */
  metresPerPixel: 0.05,
  /** The distance, in metres, at which the turkey is clear of the farm and escapes. */
  escapeAt: 1200,
};

/** Lives, drawn on the HUD as drumsticks. */
export const LIVES = 3;

/** The oven blocks the ground and must be flapped over; the knife flies at head height and must be ducked under. */
export const OVEN = { width: 84, height: 76 };
export const KNIFE = { width: 86, height: 26, heightAboveGround: 94 };
export const CORN = { width: 26, height: 34, points: 25 };

/** How far apart hazards are laid down, in pixels of farm, narrowing as the run speeds up. */
export const SPAWN = { firstGap: 760, maxGap: 680, minGap: 330, cornChance: 0.55 };

/** Points for surviving, per metre. */
export const POINTS_PER_METRE = 1;
/** The extra points a hazard is worth as it passes behind the turkey. */
export const POINTS_PER_DODGE = 15;

/** How long the turkey flashes after a hit, in seconds, and cannot be hit again. */
export const MERCY_SECONDS = 1.35;
