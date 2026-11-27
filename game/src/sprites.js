// Everything that moves, drawn from paths: no image files, so the game loads instantly and offline, and every
// sprite is lit the same way - warm autumn colour, a dark outline and one highlight.

import { CORN, KNIFE, OVEN } from './config.js';

const OUTLINE = '#2a1708';

/** A rounded rectangle path, the shape most of the farm is built from. */
function roundedRect(ctx, x, y, width, height, radius) {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + width, y, x + width, y + height, r);
  ctx.arcTo(x + width, y + height, x, y + height, r);
  ctx.arcTo(x, y + height, x, y, r);
  ctx.arcTo(x, y, x + width, y, r);
  ctx.closePath();
}

/** Fill the current path and draw the dark outline every sprite shares. */
function fillAndOutline(ctx, fill, width = 3) {
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = width;
  ctx.strokeStyle = OUTLINE;
  ctx.stroke();
}

/** One tail feather, a leaf shape from the base out. */
function tailFeather(ctx, length, spread, colour) {
  ctx.save();
  ctx.rotate(spread);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(-13, -length * 0.55, 0, -length);
  ctx.quadraticCurveTo(13, -length * 0.55, 0, 0);
  fillAndOutline(ctx, colour, 2.5);
  ctx.restore();
}

/**
 * The turkey, facing the way it runs. `lift` is how far off the ground it is, which spreads the wing; `stride`
 * drives the legs; `crouched` squashes it under a knife.
 */
export function drawTurkey(ctx, { x, y, width, height, stride, crouched, airborne, flashing }) {
  if (flashing) {
    ctx.save();
    ctx.globalAlpha = 0.45;
  }
  const centreX = x + width / 2;
  const bodyY = y - height * 0.52;

  // The tail fan, behind everything.
  ctx.save();
  ctx.translate(centreX - width * 0.34, bodyY + 4);
  const feathers = ['#b4541f', '#d8812c', '#e8ad3c', '#d8812c', '#b4541f'];
  for (let i = 0; i < feathers.length; i += 1) {
    tailFeather(ctx, crouched ? height * 0.52 : height * 0.78, (i - 2) * 0.33 - 0.5, feathers[i]);
  }
  ctx.restore();

  // Legs, striding.
  const swing = Math.sin(stride * 0.07) * (airborne ? 0.25 : 1);
  ctx.strokeStyle = '#e8a33c';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  for (const side of [-1, 1]) {
    const lift = side * swing * 13;
    ctx.beginPath();
    ctx.moveTo(centreX + side * 7, y - height * 0.2);
    ctx.lineTo(centreX + side * 7 + lift, y - 3);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(centreX + side * 7 + lift - 7, y - 1);
    ctx.lineTo(centreX + side * 7 + lift + 9, y - 1);
    ctx.stroke();
  }

  // Body.
  ctx.beginPath();
  ctx.ellipse(centreX, bodyY, width * 0.48, height * (crouched ? 0.3 : 0.37), 0, 0, Math.PI * 2);
  fillAndOutline(ctx, '#8d4a1c');
  ctx.beginPath();
  ctx.ellipse(centreX + width * 0.1, bodyY + height * 0.08, width * 0.3, height * 0.2, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#a85c24';
  ctx.fill();

  // Wing, thrown open in the air.
  ctx.save();
  ctx.translate(centreX + width * 0.08, bodyY - 2);
  ctx.rotate(airborne ? -0.85 : -0.15 + Math.sin(stride * 0.07) * 0.12);
  ctx.beginPath();
  ctx.ellipse(0, 0, width * 0.3, height * 0.17, 0, 0, Math.PI * 2);
  fillAndOutline(ctx, '#c9732c', 2.5);
  ctx.restore();

  // Neck and head.
  const headX = centreX + width * (crouched ? 0.52 : 0.4);
  const headY = bodyY - height * (crouched ? 0.12 : 0.42);
  ctx.beginPath();
  ctx.moveTo(centreX + width * 0.2, bodyY - height * 0.1);
  ctx.quadraticCurveTo(headX - 2, bodyY - height * 0.3, headX, headY);
  ctx.lineWidth = 13;
  ctx.strokeStyle = '#8d4a1c';
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(headX, headY, 13, 0, Math.PI * 2);
  fillAndOutline(ctx, '#a85c24');

  // Beak, wattle and eye.
  ctx.beginPath();
  ctx.moveTo(headX + 9, headY - 1);
  ctx.lineTo(headX + 25, headY + 3);
  ctx.lineTo(headX + 9, headY + 8);
  fillAndOutline(ctx, '#f2b33a', 2);
  ctx.beginPath();
  ctx.moveTo(headX + 10, headY + 3);
  ctx.quadraticCurveTo(headX + 15, headY + 20, headX + 4, headY + 17);
  fillAndOutline(ctx, '#d6333b', 2);
  ctx.beginPath();
  ctx.arc(headX + 3, headY - 4, 4.2, 0, Math.PI * 2);
  ctx.fillStyle = '#fff';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(headX + 4.5, headY - 4, 2.2, 0, Math.PI * 2);
  ctx.fillStyle = OUTLINE;
  ctx.fill();

  if (flashing) ctx.restore();
}

/** The farmer, cleaver up, boots pounding. `lunge` leans him forward just after a hit. */
export function drawFarmer(ctx, { x, y, width, height, stride, lunge }) {
  const centreX = x + width / 2;
  ctx.save();
  ctx.translate(centreX, y);
  ctx.rotate(lunge * 0.12);
  ctx.translate(-centreX, -y);

  const swing = Math.sin(stride * 0.06);
  // Boots.
  ctx.strokeStyle = '#3b2a18';
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(centreX + side * 9, y - height * 0.33);
    ctx.lineTo(centreX + side * 9 + side * swing * 20, y - 5);
    ctx.stroke();
  }

  // Dungarees.
  roundedRect(ctx, centreX - width * 0.3, y - height * 0.62, width * 0.6, height * 0.36, 8);
  fillAndOutline(ctx, '#3f6ea8');
  // Shirt.
  roundedRect(ctx, centreX - width * 0.33, y - height * 0.88, width * 0.66, height * 0.3, 9);
  fillAndOutline(ctx, '#c2402f');
  // Apron.
  roundedRect(ctx, centreX - width * 0.2, y - height * 0.66, width * 0.4, height * 0.3, 6);
  fillAndOutline(ctx, '#e4dcc6', 2.5);

  // The arm holding the cleaver, raised.
  ctx.strokeStyle = '#c2402f';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(centreX + width * 0.22, y - height * 0.78);
  ctx.lineTo(centreX + width * 0.44, y - height * 1.04);
  ctx.stroke();
  ctx.save();
  ctx.translate(centreX + width * 0.44, y - height * 1.04);
  ctx.rotate(-0.5 + lunge * 0.5);
  roundedRect(ctx, -4, -6, 12, 30, 3);
  fillAndOutline(ctx, '#5a3a1e', 2);
  roundedRect(ctx, -22, -30, 40, 26, 3);
  fillAndOutline(ctx, '#d8dde2', 2.5);
  ctx.restore();

  // Head, beard and cap.
  const headY = y - height * 0.98;
  ctx.beginPath();
  ctx.arc(centreX + 4, headY, 17, 0, Math.PI * 2);
  fillAndOutline(ctx, '#e8b48c');
  ctx.beginPath();
  ctx.arc(centreX + 2, headY + 7, 13, 0, Math.PI, false);
  fillAndOutline(ctx, '#8a6a42', 2);
  roundedRect(ctx, centreX - 15, headY - 24, 38, 14, 5);
  fillAndOutline(ctx, '#6b4a24', 2.5);
  ctx.beginPath();
  ctx.moveTo(centreX + 18, headY - 14);
  ctx.lineTo(centreX + 40, headY - 11);
  ctx.lineTo(centreX + 18, headY - 7);
  fillAndOutline(ctx, '#6b4a24', 2);
  // A cross eyebrow and an eye.
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(centreX + 8, headY - 6);
  ctx.lineTo(centreX + 20, headY - 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(centreX + 14, headY + 2, 2.6, 0, Math.PI * 2);
  ctx.fillStyle = OUTLINE;
  ctx.fill();
  ctx.restore();
}

/** An oven squatting on the ground, its window glowing. */
export function drawOven(ctx, oven) {
  const { x, y } = oven;
  roundedRect(ctx, x, y, OVEN.width, OVEN.height, 7);
  fillAndOutline(ctx, '#55606b');
  roundedRect(ctx, x + 9, y + 20, OVEN.width - 18, OVEN.height - 32, 5);
  fillAndOutline(ctx, '#2b3238', 2.5);
  const heat = 0.55 + Math.sin(oven.glow) * 0.2;
  const glow = ctx.createLinearGradient(0, y + 20, 0, y + OVEN.height - 12);
  glow.addColorStop(0, `rgba(255,190,70,${heat})`);
  glow.addColorStop(1, `rgba(226,86,27,${heat})`);
  ctx.fillStyle = glow;
  roundedRect(ctx, x + 13, y + 24, OVEN.width - 26, OVEN.height - 40, 4);
  ctx.fill();
  // Flames in the window.
  ctx.fillStyle = '#ffd98a';
  for (let i = 0; i < 3; i += 1) {
    const fx = x + 24 + i * 18;
    const fh = 13 + Math.sin(oven.glow * 2 + i) * 5;
    ctx.beginPath();
    ctx.moveTo(fx, y + OVEN.height - 20);
    ctx.quadraticCurveTo(fx + 5, y + OVEN.height - 20 - fh, fx + 10, y + OVEN.height - 20);
    ctx.fill();
  }
  // Handle and dials.
  ctx.strokeStyle = '#c9ced3';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x + 10, y + 13);
  ctx.lineTo(x + OVEN.width - 10, y + 13);
  ctx.stroke();
  for (let i = 0; i < 2; i += 1) {
    ctx.beginPath();
    ctx.arc(x + 22 + i * 24, y + OVEN.height - 9, 4, 0, Math.PI * 2);
    ctx.fillStyle = '#c9ced3';
    ctx.fill();
  }
}

/** A carving knife flying at head height, turning as it comes. */
export function drawKnife(ctx, knife) {
  ctx.save();
  ctx.translate(knife.x + KNIFE.width / 2, knife.y + KNIFE.height / 2);
  ctx.rotate(Math.sin(knife.spin) * 0.16);
  // Motion streaks behind it.
  ctx.strokeStyle = 'rgba(255,255,255,0.45)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.moveTo(KNIFE.width / 2 + 6, -7 + i * 7);
    ctx.lineTo(KNIFE.width / 2 + 30 + i * 9, -7 + i * 7);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(-KNIFE.width / 2, -2);
  ctx.lineTo(KNIFE.width / 2 - 26, -10);
  ctx.lineTo(KNIFE.width / 2 - 22, 7);
  ctx.lineTo(-KNIFE.width / 2, 7);
  fillAndOutline(ctx, '#dfe5ea', 2.5);
  roundedRect(ctx, KNIFE.width / 2 - 26, -8, 26, 16, 4);
  fillAndOutline(ctx, '#6b3f1d', 2.5);
  ctx.restore();
}

/** A cob of corn: points, and a reason to go high. */
export function drawCorn(ctx, corn) {
  ctx.save();
  ctx.translate(corn.x + CORN.width / 2, corn.y + CORN.height / 2);
  ctx.rotate(Math.sin(corn.spin) * 0.25);
  ctx.beginPath();
  ctx.ellipse(0, 0, CORN.width / 2, CORN.height / 2, 0, 0, Math.PI * 2);
  fillAndOutline(ctx, '#f3c53f', 2.5);
  ctx.fillStyle = '#d9a21f';
  for (let row = -2; row <= 2; row += 1) {
    for (let col = -1; col <= 1; col += 1) {
      ctx.beginPath();
      ctx.arc(col * 7, row * 6, 2.1, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.beginPath();
  ctx.moveTo(-3, CORN.height / 2 - 2);
  ctx.quadraticCurveTo(-16, CORN.height / 2 + 8, -5, CORN.height / 2 + 12);
  fillAndOutline(ctx, '#5f9e3a', 2);
  ctx.restore();
}
