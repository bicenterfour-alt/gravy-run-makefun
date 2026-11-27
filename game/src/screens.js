// The title screen and the two ways a run ends. Each one is a panel over the live farm, so the game is never still.
import { VIEW } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAYING = 'playing';
export const SCREEN_CAUGHT = 'caught';
export const SCREEN_ESCAPED = 'escaped';

/** Darken the farm so the words on top of it carry. */
function dim(ctx, amount) {
  ctx.fillStyle = `rgba(26,14,6,${amount})`;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
}

/** A heading in the game's outlined display face. */
function heading(ctx, text, x, y, size, fill) {
  ctx.font = `900 ${size}px system-ui, "Segoe UI", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.lineWidth = size * 0.17;
  ctx.strokeStyle = '#2a1708';
  ctx.strokeText(text, x, y);
  ctx.fillStyle = fill;
  ctx.fillText(text, x, y);
}

/** A line of smaller text. */
function line(ctx, text, x, y, size, fill = '#ffe9bd') {
  ctx.font = `600 ${size}px system-ui, "Segoe UI", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = fill;
  ctx.fillText(text, x, y);
}

/** A key cap, so the controls read as controls. */
function keyCap(ctx, label, x, y, width) {
  ctx.fillStyle = 'rgba(255,233,189,0.92)';
  ctx.beginPath();
  ctx.roundRect(x - width / 2, y - 17, width, 34, 8);
  ctx.fill();
  ctx.strokeStyle = '#2a1708';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.font = 'bold 17px system-ui, "Segoe UI", sans-serif';
  ctx.fillStyle = '#2a1708';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x, y);
}

/** The title screen: the name, the promise and the two keys that matter. */
export function drawTitleScreen(ctx, best) {
  dim(ctx, 0.3);
  heading(ctx, 'GRAVY RUN', VIEW.width / 2, 126, 96, '#f3c53f');
  line(ctx, 'One turkey. One farmer. One very hot oven.', VIEW.width / 2, 190, 24, '#ffe9bd');
  line(ctx, 'Reach 1200 m to escape Thanksgiving', VIEW.width / 2, 224, 21, '#ffd98a');

  keyCap(ctx, 'SPACE', VIEW.width / 2 - 200, 290, 104);
  line(ctx, 'flap over the ovens', VIEW.width / 2 - 200, 326, 18, '#e9d3ac');
  keyCap(ctx, 'DOWN', VIEW.width / 2 + 200, 290, 104);
  line(ctx, 'duck under the knives', VIEW.width / 2 + 200, 326, 18, '#e9d3ac');

  heading(ctx, 'PRESS SPACE TO RUN', VIEW.width / 2, 402, 36, '#ffffff');
  if (best > 0) line(ctx, `best ${Math.floor(best).toLocaleString('en-US')}`, VIEW.width / 2, 446, 18, '#c9a877');
}

/** Caught by the farmer: the run is over. */
export function drawCaughtScreen(ctx, state, best) {
  dim(ctx, 0.56);
  heading(ctx, 'CAUGHT!', VIEW.width / 2, 142, 86, '#e2561b');
  line(ctx, 'The farmer has you. Dinner is served.', VIEW.width / 2, 204, 24);
  drawRunSummary(ctx, state, best);
}

/** Over the fence and away. */
export function drawEscapedScreen(ctx, state, best) {
  dim(ctx, 0.5);
  heading(ctx, 'ESCAPED!', VIEW.width / 2, 142, 86, '#6ee04f');
  line(ctx, 'Over the fence and into the woods. Happy Thanksgiving.', VIEW.width / 2, 204, 24);
  drawRunSummary(ctx, state, best);
}

/** The score, the distance and the way back to the title, shared by both end screens. */
function drawRunSummary(ctx, state, best) {
  ctx.fillStyle = 'rgba(32,18,8,0.6)';
  ctx.beginPath();
  ctx.roundRect(VIEW.width / 2 - 250, 240, 500, 86, 14);
  ctx.fill();
  line(ctx, 'SCORE', VIEW.width / 2 - 125, 266, 16, '#c9a877');
  heading(ctx, Math.floor(state.score).toLocaleString('en-US'), VIEW.width / 2 - 125, 300, 38, '#f3c53f');
  line(ctx, 'DISTANCE', VIEW.width / 2 + 125, 266, 16, '#c9a877');
  heading(ctx, `${Math.floor(state.distance)} m`, VIEW.width / 2 + 125, 300, 38, '#ffe9bd');
  if (best > 0) line(ctx, `best ${Math.floor(best).toLocaleString('en-US')}`, VIEW.width / 2, 348, 18, '#c9a877');
  keyCap(ctx, 'R', VIEW.width / 2 - 74, 402, 50);
  line(ctx, 'run again', VIEW.width / 2 + 34, 402, 22, '#ffffff');
}
