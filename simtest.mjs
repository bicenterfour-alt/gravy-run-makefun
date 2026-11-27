// Play the real rules under the screenshot autopilot across many seeds, with no browser, and report how each run
// goes. This is how the posed scenes are checked: a "play" scene must be a live run, not a caught one.
import { World } from './game/src/world.js';
import { stageShot } from './game/src/shots.js';

for (const scene of ['leap','duck','caught']) {
  const rows = [];
  for (let seed = 1; seed <= 12; seed += 1) {
    const world = new World(seed);
    const staged = stageShot(scene, world);
    const s = world.state;
    rows.push({ seed, screen: staged.screen, m: Math.floor(s.distance), lives: s.lives, score: Math.floor(s.score) });
  }
  console.log(`--- ${scene} ---`);
  for (const r of rows) console.log(`  seed ${String(r.seed).padStart(2)}  ${r.screen.padEnd(8)} ${String(r.m).padStart(5)}m lives ${r.lives} score ${r.score}`);
}
