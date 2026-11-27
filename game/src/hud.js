// The head-up display: score, how far the turkey has come, and how many lives are left, drawn as drumsticks.
import { LIVES, RUN, VIEW } from './config.js';

const PANEL = 'rgba(32,18,8,0.62)';
const INK = '#ffe9bd';

/** A rounded panel the HUD text sits on, so it stays readable over sky or grass. */
function panel(ctx, x, y, width, height) {
  ctx.fillStyle = PANEL;
  ctx.beginPath();
  ctx.roundRect(x, y, width, height, 12);
  ctx.fill();
}

/** One drumstick: a life. */
function drawDrumstick(ctx, x, y, filled) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.5);
  ctx.beginPath();
  ctx.ellipse(0, 0, 9, 12, 0, 0, Math.PI * 2);
  ctx.fillStyle = filled ? '#c9732c' : 'rgba(255,233,189,0.22)';
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = filled ? '#2a1708' : 'rgba(255,233,189,0.35)';
  ctx.stroke();
  ctx.beginPath();
  ctx.roundRect(-3.5, 9, 7, 15, 3);
  ctx.fillStyle = filled ? '#f1e3cb' : 'rgba(255,233,189,0.22)';
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

/** The bar that fills as the turkey nears the edge of the farm. */
function drawEscapeBar(ctx, distance) {
  const width = 300;
  const x = VIEW.width / 2 - width / 2;
  const y = 58;
  ctx.fillStyle = 'rgba(32,18,8,0.5)';
  ctx.beginPath();
  ctx.roundRect(x, y, width, 12, 6);
  ctx.fill();
  const share = Math.max(0, Math.min(1, distance / RUN.escapeAt));
  const fill = ctx.createLinearGradient(x, 0, x + width, 0);
  fill.addColorStop(0, '#f3c53f');
  fill.addColorStop(1, '#6ea03f');
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.roundRect(x, y, Math.max(12, width * share), 12, 6);
  ctx.fill();
}

/** The whole HUD for one frame. */
export function drawHud(ctx, state) {
  ctx.textBaseline = 'middle';

  panel(ctx, 20, 18, 214, 34);
  ctx.fillStyle = INK;
  ctx.font = 'bold 22px system-ui, "Segoe UI", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`SCORE ${Math.floor(state.score).toLocaleString('en-US')}`, 34, 36);

  panel(ctx, VIEW.width / 2 - 110, 18, 220, 34);
  ctx.textAlign = 'center';
  ctx.fillText(`${Math.floor(state.distance)} m / ${RUN.escapeAt} m`, VIEW.width / 2, 36);
  drawEscapeBar(ctx, state.distance);

  panel(ctx, VIEW.width - 196, 18, 176, 34);
  ctx.textAlign = 'left';
  ctx.font = 'bold 19px system-ui, "Segoe UI", sans-serif';
  ctx.fillText('LIVES', VIEW.width - 180, 36);
  for (let i = 0; i < LIVES; i += 1) {
    drawDrumstick(ctx, VIEW.width - 104 + i * 30, 30, i < state.lives);
  }
}
