// The game itself: one fixed-step loop, one small state machine, and the screenshot mode the cover shots are taken
// through. Nothing here knows how anything is drawn or how the rules work; it only joins them up.
import { STEP } from './config.js';
import { createInput } from './input.js';
import { drawHud } from './hud.js';
import { drawWorld } from './render.js';
import {
  SCREEN_CAUGHT,
  SCREEN_ESCAPED,
  SCREEN_PLAYING,
  SCREEN_TITLE,
  drawCaughtScreen,
  drawEscapedScreen,
  drawTitleScreen,
} from './screens.js';
import { stageShot } from './shots.js';
import { playCaught, playCorn, playEscaped, playFlap, playHit, wakeAudio } from './audio.js';
import { EVENT_CAUGHT, EVENT_CORN, EVENT_ESCAPED, EVENT_FLAP, EVENT_HIT, World } from './world.js';

const canvas = document.getElementById('screen');
const context = canvas.getContext('2d');
const settings = new URLSearchParams(window.location.search);
const seed = Number.parseInt(settings.get('seed') ?? '1', 10) || 1;

const world = new World(seed);
let screen = SCREEN_TITLE;
let best = 0;

/** Draw whatever the game is showing right now. */
function drawFrame() {
  drawWorld(context, world.state);
  if (screen !== SCREEN_TITLE) drawHud(context, world.state);
  if (screen === SCREEN_TITLE) drawTitleScreen(context, best);
  else if (screen === SCREEN_CAUGHT) drawCaughtScreen(context, world.state, best);
  else if (screen === SCREEN_ESCAPED) drawEscapedScreen(context, world.state, best);
}

/** Start a fresh run. */
function startRun() {
  world.reset();
  screen = SCREEN_PLAYING;
}

/** Turn one step's events into sound. */
function playEvents(events) {
  if (events & EVENT_FLAP) playFlap();
  if (events & EVENT_CORN) playCorn();
  if (events & EVENT_HIT) playHit();
  if (events & EVENT_CAUGHT) playCaught();
  if (events & EVENT_ESCAPED) playEscaped();
}

/** One step of the state machine. */
function advance(control) {
  if (screen === SCREEN_TITLE) {
    world.step(STEP, false, false, true);
    if (control.start) {
      wakeAudio();
      startRun();
    }
    return;
  }
  if (screen === SCREEN_PLAYING) {
    const events = world.step(STEP, control.flap, control.duck, false);
    playEvents(events);
    if (world.state.caught) screen = SCREEN_CAUGHT;
    else if (world.state.escaped) screen = SCREEN_ESCAPED;
    if (world.finished) best = Math.max(best, Math.floor(world.state.score));
    return;
  }
  if (control.restart || control.start) {
    wakeAudio();
    startRun();
  }
}

const shot = settings.get('shot');
if (shot !== null) {
  // Screenshot mode: pose one scene, draw it once, and stop. No loop, so the frame never moves under the camera,
  // and the page's own furniture is hidden so the shot is all game.
  document.body.classList.add('shot-mode');
  const staged = stageShot(shot, world);
  screen = staged.screen;
  best = staged.best;
  drawFrame();
  document.body.dataset.shot = 'ready';
} else {
  const input = createInput(window);
  let previous = performance.now();
  let carried = 0;

  function frame(now) {
    carried += Math.min(0.25, (now - previous) / 1000);
    previous = now;
    let control = input.take();
    while (carried >= STEP) {
      advance(control);
      carried -= STEP;
      control = { flap: false, duck: control.duck, restart: false, start: false };
    }
    drawFrame();
    window.requestAnimationFrame(frame);
  }

  window.requestAnimationFrame(frame);
}
