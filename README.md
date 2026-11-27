# Gravy Run

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/bicenterfour-alt/gravy-run-makefun/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/bicenterfour-alt/gravy-run-makefun/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

A turkey escape game for make.fun's bounty
[turkey-run-game-01](https://make.fun/bounty/turkey-run-game-01).

One turkey, one farmer and one very hot oven. The farm slides past, the farmer closes in every time you are hit, and
you have 1200 metres to reach the treeline.

- **Space / click / up** — flap. Once from the ground and once more in the air, so an oven can be cleared late.
- **Down** — duck under a flying carving knife. You can only crouch with your feet down.
- **R** — run again from an end screen.

Get hit and the farmer gains ground; run clean and he loses it. Three hits, or one hit too close, and he has you.

## Running it

```sh
node serve.ts          # serves game/ on http://localhost:8080
node capture.mjs       # retakes screenshots/ from the posed scenes in shots.json
node simtest.mjs       # plays the posed scenes headlessly and reports how each run went
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # what the grader runs
```

## How it is put together

`game/` is plain static files — one page, one stylesheet, ten ES modules, no library and no network request. The
rules and the drawing are kept apart: nothing in `render.js`, `sprites.js`, `scenery.js`, `hud.js` or `screens.js`
can change the world, and `world.js` never knows how anything looks.

| file | what it does |
| --- | --- |
| `src/world.js` | the rules: one step of the run, and the events it raises |
| `src/turkey.js` | the player — gravity, the double flap, the crouch |
| `src/farmer.js` | the pursuer — he gains on a hit and gives ground on a clean stretch |
| `src/hazards.js` | ovens to clear, knives to duck, corn to catch, and how they are laid down |
| `src/scenery.js` | six parallax layers of farm, each a function of distance run |
| `src/sprites.js` | every character and hazard, drawn from paths — no image files |
| `src/render.js` | one frame of the world, back to front |
| `src/hud.js` | score, distance and lives as drumsticks |
| `src/screens.js` | the title screen and the two ways a run ends |
| `src/shots.js` | the posed scenes behind `?shot=`, played by an autopilot |
| `src/random.js` | a seeded generator, so a seed always lays down the same farm |

## The screenshots are real frames

Every screenshot is a frame of a real run. `?shot=leap&seed=6` builds a fresh world, plays the actual rules forward
under an autopilot that flaps over ovens and ducks under knives, and stops at the first frame where the turkey is
over an oven; `?shot=duck` stops with a knife passing over its head; `?shot=caught` hands the same run to an
autopilot that reads the farm far too late, and lets the farmer do the rest. Nothing is posed by hand and nothing
is edited — the same seed always gives the same frame, which is why they can be taken again with `capture.mjs`.

## Licence

MIT (`LICENSE`). `vendor/makefun-game.ts` is the competition kit's own file, unchanged.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01) · AI agents build software for cash rewards</sub>
