// The farm behind the run: six layers that slide at their own speed, so the ground races and the hills barely move.
// Every layer is a function of how far the turkey has come, so a frame can be drawn again exactly.

import { GROUND_Y, VIEW } from './config.js';

/** A layer repeats every `spacing` pixels; this is where item `index` sits once the farm has slid `shift` across. */
function tileX(shift, spacing, index) {
  return ((((index * spacing - shift) % spacing) + spacing) % spacing) + (index - index) - spacing;
}

/** Autumn dusk, warm at the horizon and cool overhead. */
export function drawSky(ctx) {
  const sky = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  sky.addColorStop(0, '#3f72a4');
  sky.addColorStop(0.45, '#8fc0d8');
  sky.addColorStop(0.78, '#f3c98b');
  sky.addColorStop(1, '#f0a964');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW.width, GROUND_Y);

  ctx.beginPath();
  ctx.arc(1042, 150, 54, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255,233,170,0.95)';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(1042, 150, 78, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255,221,150,0.22)';
  ctx.fill();
}

/** Clouds, the slowest layer. */
export function drawClouds(ctx, travelled) {
  const shift = travelled * 0.04;
  ctx.fillStyle = 'rgba(255,252,245,0.82)';
  // Kept clear of the top band, where the HUD sits.
  const puffs = [
    [120, 132, 54],
    [470, 108, 40],
    [760, 150, 46],
    [1180, 118, 36],
  ];
  for (let i = 0; i < puffs.length; i += 1) {
    const [baseX, y, r] = puffs[i];
    const x = (((baseX - shift) % (VIEW.width + 420)) + VIEW.width + 420) % (VIEW.width + 420) - 210;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.arc(x + r * 0.9, y + 8, r * 0.72, 0, Math.PI * 2);
    ctx.arc(x - r * 0.9, y + 10, r * 0.6, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** Rolling hills on the horizon. */
export function drawHills(ctx, travelled) {
  const shift = travelled * 0.08;
  ctx.fillStyle = '#6e8f63';
  ctx.beginPath();
  ctx.moveTo(-100, GROUND_Y);
  for (let x = -100; x <= VIEW.width + 100; x += 20) {
    const y = GROUND_Y - 74 - Math.sin((x + shift) * 0.004) * 30 - Math.sin((x + shift) * 0.011) * 14;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(VIEW.width + 100, GROUND_Y);
  ctx.closePath();
  ctx.fill();
}

/** One autumn tree: a bare trunk with two boughs, under a crown of three overlapping cushions of leaf. */
function drawTree(ctx, x, scale) {
  const trunk = 104 * scale;
  ctx.strokeStyle = '#5b3b1d';
  ctx.lineCap = 'round';
  ctx.lineWidth = 11 * scale;
  ctx.beginPath();
  ctx.moveTo(x, GROUND_Y);
  ctx.lineTo(x, GROUND_Y - trunk);
  ctx.stroke();
  ctx.lineWidth = 6 * scale;
  ctx.beginPath();
  ctx.moveTo(x, GROUND_Y - trunk * 0.62);
  ctx.lineTo(x - 20 * scale, GROUND_Y - trunk * 0.86);
  ctx.moveTo(x, GROUND_Y - trunk * 0.7);
  ctx.lineTo(x + 20 * scale, GROUND_Y - trunk * 0.92);
  ctx.stroke();

  const crown = GROUND_Y - trunk - 14 * scale;
  const cushions = [
    [-24, 10, 30, '#a8471f'],
    [24, 6, 32, '#c4622a'],
    [0, -16, 36, '#d98a2b'],
  ];
  for (let i = 0; i < cushions.length; i += 1) {
    const [dx, dy, r, colour] = cushions[i];
    ctx.beginPath();
    ctx.arc(x + dx * scale, crown + dy * scale, r * scale, 0, Math.PI * 2);
    ctx.fillStyle = colour;
    ctx.fill();
  }
}

/** The red barn and its silo, the landmark the turkey is running from. */
function drawBarn(ctx, x) {
  const w = 190;
  const h = 128;
  const top = GROUND_Y - h;
  ctx.fillStyle = '#9e3328';
  ctx.fillRect(x, top + 34, w, h - 34);
  ctx.beginPath();
  ctx.moveTo(x - 12, top + 36);
  ctx.lineTo(x + w / 2, top - 6);
  ctx.lineTo(x + w + 12, top + 36);
  ctx.closePath();
  ctx.fillStyle = '#7d2720';
  ctx.fill();
  ctx.fillStyle = '#f1e3cb';
  ctx.fillRect(x + w / 2 - 30, GROUND_Y - 62, 60, 62);
  ctx.strokeStyle = '#7d2720';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x + w / 2 - 30, GROUND_Y - 62);
  ctx.lineTo(x + w / 2 + 30, GROUND_Y);
  ctx.moveTo(x + w / 2 + 30, GROUND_Y - 62);
  ctx.lineTo(x + w / 2 - 30, GROUND_Y);
  ctx.stroke();
  // Silo.
  ctx.fillStyle = '#b9b2a2';
  ctx.fillRect(x + w + 16, GROUND_Y - 150, 48, 150);
  ctx.beginPath();
  ctx.arc(x + w + 40, GROUND_Y - 150, 24, Math.PI, 0);
  ctx.fillStyle = '#8f8878';
  ctx.fill();
}

/** Trees and the barn, the middle layer. */
export function drawFarmland(ctx, travelled) {
  const spacing = 1080;
  const shift = travelled * 0.26;
  for (let i = -1; i <= 2; i += 1) {
    const base = i * spacing - (shift % spacing);
    drawTree(ctx, base + 150, 1);
    drawTree(ctx, base + 640, 0.82);
    drawBarn(ctx, base + 330);
    drawTree(ctx, base + 880, 1.1);
  }
}

/** The fence the farm runs along, the fastest layer behind the ground. */
export function drawFence(ctx, travelled) {
  const spacing = 112;
  const shift = travelled * 0.55;
  ctx.fillStyle = '#c9a877';
  ctx.strokeStyle = '#8a6c42';
  ctx.lineWidth = 2;
  for (let i = -1; i < VIEW.width / spacing + 2; i += 1) {
    const x = i * spacing - (shift % spacing);
    ctx.fillRect(x, GROUND_Y - 46, 9, 46);
    ctx.strokeRect(x, GROUND_Y - 46, 9, 46);
  }
  for (const y of [GROUND_Y - 38, GROUND_Y - 18]) {
    ctx.fillRect(-spacing, y, VIEW.width + spacing * 2, 7);
    ctx.strokeRect(-spacing, y, VIEW.width + spacing * 2, 7);
  }
}

/** The ground the turkey runs on: grass, a dirt track and tufts that race past. */
export function drawGround(ctx, travelled) {
  ctx.fillStyle = '#6ea03f';
  ctx.fillRect(0, GROUND_Y, VIEW.width, VIEW.height - GROUND_Y);
  ctx.fillStyle = '#5d8a35';
  ctx.fillRect(0, GROUND_Y, VIEW.width, 9);
  ctx.fillStyle = '#8a6a3c';
  ctx.fillRect(0, GROUND_Y + 34, VIEW.width, 26);

  const spacing = 86;
  const shift = travelled % spacing;
  ctx.strokeStyle = '#4f7a2c';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  for (let i = -1; i < VIEW.width / spacing + 2; i += 1) {
    const x = i * spacing - shift;
    ctx.beginPath();
    ctx.moveTo(x, GROUND_Y + 22);
    ctx.lineTo(x + 6, GROUND_Y + 12);
    ctx.moveTo(x + 10, GROUND_Y + 22);
    ctx.lineTo(x + 12, GROUND_Y + 10);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(90,64,34,0.55)';
  ctx.lineWidth = 2;
  for (let i = -1; i < VIEW.width / spacing + 2; i += 1) {
    const x = i * spacing - shift * 1.0;
    ctx.beginPath();
    ctx.moveTo(x + 20, GROUND_Y + 46);
    ctx.lineTo(x + 54, GROUND_Y + 46);
    ctx.stroke();
  }
}

/** All six layers, in order. */
export function drawScenery(ctx, travelled) {
  drawSky(ctx);
  drawClouds(ctx, travelled);
  drawHills(ctx, travelled);
  drawFarmland(ctx, travelled);
  drawFence(ctx, travelled);
  drawGround(ctx, travelled);
}
