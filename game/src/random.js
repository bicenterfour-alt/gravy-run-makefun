// A small seeded generator. The farm is laid out from it, so the same seed always lays down the same run, which is
// what lets a screenshot be posed and taken again exactly.

/**
 * mulberry32: a seeded source of numbers in [0, 1). Small, fast and repeatable, which is all the farm needs.
 */
export function makeRandom(seed) {
  let state = seed >>> 0;
  return function random() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A whole number in [low, high]. */
export function randomBetween(random, low, high) {
  return low + Math.floor(random() * (high - low + 1));
}

/** One of `items`, chosen evenly. */
export function randomOf(random, items) {
  return items[Math.min(items.length - 1, Math.floor(random() * items.length))];
}
