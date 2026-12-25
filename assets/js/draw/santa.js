/**
 * @fileoverview Santa, who flies past the title screen.
 */

import {playSound} from '../audio.js';
import {cos, getFraction, sin} from '../math.js';
import {reducedMotion} from '../page.js';
import {game} from '../state.js';

import {drawHat, RED_HAT} from './hat.js';
import {drawStar, fillCircle, fillEllipse, strokeLine} from './shapes.js';

const REINDEER_COLORS = ['#9a6238', '#6f4323', '#d9ab7c'];

/**
 * Draws a reindeer. The leader has a red nose.
 * @param {!CanvasRenderingContext2D} ctx
 * @param {number} x
 * @param {number} y
 * @param {number} angle
 * @param {number} time
 * @param {boolean=} isLeader
 */
function drawReindeer(ctx, x, y, angle, time, isLeader) {
  const [coat, dark, light] = REINDEER_COLORS;
  const stride = sin(time * 9);
  const kick = cos(time * 9);
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  strokeLine(
      ctx, [-13, 3, -20 - stride * 5, 10, -27 - stride * 3, 14 + stride * 3], 4,
      dark);
  strokeLine(
      ctx, [11, 3, 19 + stride * 5, 9, 24 + stride * 7, 15 - stride * 3], 4,
      dark);
  fillEllipse(ctx, -19, -5, 4, 2.6, light, 0.6);
  fillEllipse(ctx, 0, 0, 18, 9.5, dark);
  fillEllipse(ctx, 0, -1, 17.5, 8.8, coat);
  fillEllipse(ctx, -1, 4, 12, 4, light + '99');
  strokeLine(ctx, [-11, 4, -16 + kick * 5, 12, -23 + kick * 5, 17], 4.5, coat);
  strokeLine(ctx, [12, 4, 17 - kick * 4, 12, 24 - kick * 6, 17], 4.5, coat);
  strokeLine(ctx, [12, -3, 20, -15], 9, coat);
  strokeLine(ctx, [13, 3, 20, -6], 3.6, '#d8293f');
  fillCircle(ctx, 16.5, 0.5, 2.6, '#ffd23f');
  strokeLine(ctx, [-3, -9.5, -3, 8], 3.2, '#d8293f');
  for (const [offset, color] of [[-2, dark], [2, '#c99a5e']]) {
    strokeLine(
        ctx, [20 + offset, -22, 15 + offset, -31, 17 + offset, -38], 2.2,
        color);
    strokeLine(ctx, [16.5 + offset, -30, 10 + offset, -34], 2, color);
    strokeLine(ctx, [16 + offset, -33, 22 + offset, -37], 2, color);
  }
  fillEllipse(ctx, 14, -22, 5, 2.6, dark, -0.5);
  fillEllipse(ctx, 23, -18, 7.5, 6.5, coat);
  fillEllipse(ctx, 29, -15.5, 5.5, 4.3, light);
  fillEllipse(ctx, 24.5, -20, 1.5, 1.9, '#24141f');
  if (isLeader) {
    fillCircle(ctx, 33.5, -16.5, 8, '#ff3b4e44');
    fillCircle(ctx, 33.5, -16.5, 3.2, '#ff3b4e');
    fillCircle(ctx, 32.7, -17.5, 1, '#fff');
  } else {
    fillCircle(ctx, 33.5, -16.5, 2, '#24141f');
  }
  ctx.restore();
}

/**
 * Draws a wrapped present.
 * @param {!CanvasRenderingContext2D} ctx
 * @param {number} x
 * @param {number} y
 * @param {number} angle
 * @param {number} scale
 * @param {!Array<string>} colors
 */
function drawGift(ctx, x, y, angle, scale, [paper, ribbon]) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(scale, scale);
  ctx.fillStyle = paper;
  ctx.fillRect(-6, -5, 12, 11);
  ctx.fillStyle = ribbon;
  ctx.fillRect(-1.5, -5, 3, 11);
  ctx.fillRect(-6, -1, 12, 2.6);
  fillEllipse(ctx, -3, -7, 3, 2, ribbon, 0.5);
  fillEllipse(ctx, 3, -7, 3, 2, ribbon, -0.5);
  ctx.restore();
}

const GIFT_COLORS = [
  ['#53b6c9', '#fff3d9'], ['#ffd23f', '#d8293f'], ['#8a57b0', '#ffd23f'],
  ['#239a72', '#fff3d9']
];

/**
 * Draws Santa, who waves.
 * @param {!CanvasRenderingContext2D} ctx
 * @param {number} time
 */
function drawSanta(ctx, time) {
  fillEllipse(ctx, 7, -18, 12.5, 14, '#a91c33');
  fillEllipse(ctx, 6.5, -19, 11.8, 13.2, '#d8293f');
  strokeLine(ctx, [-4, -13, 17, -13], 4, '#2b2030');
  fillEllipse(ctx, 8, -13, 2.6, 2.4, '#ffd23f');
  ctx.save();
  ctx.translate(8, -37);
  fillEllipse(ctx, 0, 0, 9, 9, '#f6c9a8');
  fillEllipse(ctx, 1, 6, 9.5, 8.5, '#fff8ec');
  fillEllipse(ctx, -3, 4, 5, 6, '#fff8ec');
  fillEllipse(ctx, -1, 2.5, 4.2, 2.2, '#fff', 0.25);
  fillEllipse(ctx, 6, 2.5, 4.2, 2.2, '#fff', -0.25);
  strokeLine(ctx, [-1.5, -2.5, 0.5, -4, 2.5, -2.5], 1.5, '#24141f');
  strokeLine(ctx, [4.5, -2.5, 6.5, -4, 8, -2.5], 1.5, '#24141f');
  fillCircle(ctx, 3.5, 0.2, 2.3, '#f08c7c');
  fillEllipse(ctx, 2.5, 5.5, 2.2, 1.7, '#7a2434');
  ctx.save();
  ctx.scale(-1, 1);
  drawHat(ctx, 0, -6, 9.5, RED_HAT);
  ctx.restore();
  ctx.restore();
  const wave = sin(time * 7) * 5;
  strokeLine(ctx, [13, -25, 23, -31, 24 + wave * 0.4, -43], 6.5, '#d8293f');
  strokeLine(
      ctx, [23.8 + wave * 0.36, -41, 24 + wave * 0.4, -43], 7.5, '#fff8ec');
  fillCircle(ctx, 24.5 + wave * 0.5, -47, 4, '#239a72');
}

/**
 * Draws the side of the sleigh, and its runners.
 * @param {!CanvasRenderingContext2D} ctx
 */
function drawSleighBody(ctx) {
  ctx.fillStyle = '#a91c33';
  ctx.beginPath();
  ctx.moveTo(-36, -24);
  ctx.quadraticCurveTo(-31, -14, -20, -15);
  ctx.lineTo(14, -13);
  ctx.quadraticCurveTo(26, -13, 27, -25);
  ctx.quadraticCurveTo(37, -19, 33, -6);
  ctx.quadraticCurveTo(29, 6, 14, 6);
  ctx.lineTo(-18, 6);
  ctx.quadraticCurveTo(-36, 5, -36, -24);
  ctx.fill();
  ctx.fillStyle = '#e8394d';
  ctx.beginPath();
  ctx.moveTo(-35, -21);
  ctx.quadraticCurveTo(-30, -11, -19, -12);
  ctx.lineTo(14, -10);
  ctx.quadraticCurveTo(26, -10, 29, -19);
  ctx.quadraticCurveTo(32, -14, 30, -7);
  ctx.quadraticCurveTo(26, 2, 13, 2);
  ctx.lineTo(-17, 2);
  ctx.quadraticCurveTo(-32, 1, -35, -21);
  ctx.fill();
  strokeLine(ctx, [-35, -22, -28, -10, -17, -12], 3, '#ffd23f');
  strokeLine(ctx, [-17, -12, 14, -10], 3, '#ffd23f');
  drawStar(ctx, 0, -4, 4, '#ffd23f');
  for (const strutX of [-14, 12]) {
    strokeLine(ctx, [strutX, 5, strutX, 12], 3, '#c98a1c');
  }
  strokeLine(ctx, [-34, 12, 24, 12], 3.4, '#ffd23f');
  strokeLine(ctx, [24, 12, 38, 12, 38, 1], 3.4, '#ffd23f');
}

/**
 * Draws Santa in the sleigh.
 * @param {!CanvasRenderingContext2D} ctx
 * @param {number} x
 * @param {number} y
 * @param {number} angle
 * @param {number} time
 */
function drawSleigh(ctx, x, y, angle, time) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  fillEllipse(ctx, -16, -21, 15, 15, '#8a5a34');
  fillEllipse(ctx, -17, -23, 13, 13, '#a9733f');
  strokeLine(ctx, [-20, -35, -12, -36], 4, '#6f4323');
  drawGift(ctx, -7, -37, 0.3, 1, GIFT_COLORS[0]);
  drawGift(ctx, -25, -36, -0.3, 0.95, GIFT_COLORS[1]);
  drawSanta(ctx, time);
  drawSleighBody(ctx);
  ctx.restore();
}

/** When the title screen opened. Santa sets off just after that. */
let homeOpenedAt = 0;
let lastRide = -1;

/**
 * Makes Santa set off soon. Called when the title screen opens.
 */
export function scheduleSanta() {
  homeOpenedAt = game.clock;
  lastRide = -1;
}

/**
 * The path across the sky: its height and its angle at an x position.
 * @param {number} left
 * @param {number} right
 * @param {boolean} isWide
 * @return {{getY: function(number): number, getAngle: function(number):
 *     number}}
 */
function createFlightPath(left, right, isWide) {
  const middle = (left + right) / 2;
  const getFlightY = (x) => {
    const fromMiddle = (x - middle) / (right - left);
    return (isWide ? 92 : 78) + fromMiddle * fromMiddle * 24 +
        sin(x * 0.02 + game.clock * 1.5) * 3;
  };
  const getFlightAngle = (x) =>
      Math.atan2(getFlightY(x + 12) - getFlightY(x - 12), 24);

  return {getY: getFlightY, getAngle: getFlightAngle};
}

/**
 * Draws the stardust behind the sleigh.
 * @param {!CanvasRenderingContext2D} ctx
 * @param {!Object} flight
 */
function drawStardust(ctx, flight) {
  for (let i = 0; i < 34; i++) {
    const scatter = getFraction(sin(i * 91.7) * 431.3);
    const x = flight.sleighX - 34 * flight.scale - i * 7.5 * flight.scale;
    const fade = 1 - i / 34;
    if (x < flight.left - 20 || x > flight.right + 20) {
      continue;
    }
    ctx.globalAlpha = fade * (0.5 + 0.5 * sin(game.clock * 9 + i * 2));
    drawStar(
        ctx, x, flight.getY(x) + (scatter - 0.3) * 18 * flight.scale + i * 0.55,
        (1.2 + scatter * 2) * flight.scale, i % 3 ? '#ffe27a' : '#ffffff',
        game.clock * 2 + i);
  }
  ctx.globalAlpha = 1;
}

/**
 * Draws the presents that Santa drops.
 * @param {!CanvasRenderingContext2D} ctx
 * @param {!Object} flight
 */
function drawDroppedGifts(ctx, flight) {
  for (let i = 0; i < 3; i++) {
    const dropAt = 0.24 + i * 0.2;
    const fallTime = (flight.progress - dropAt) * flight.duration;
    if (fallTime <= 0 || fallTime > 3.2) {
      continue;
    }
    const giftX =
        flight.left - 60 + dropAt * flight.span - flight.length * 0.15;
    const giftY = flight.getY(giftX) + fallTime * 42 + fallTime * fallTime * 16;
    ctx.globalAlpha = Math.min(1, 3.2 - fallTime);
    drawGift(
        ctx, giftX + sin(fallTime * 3) * 7, giftY, sin(fallTime * 3) * 0.5,
        flight.scale * 1.15, GIFT_COLORS[(i + flight.ride + 4) % 4]);
    ctx.globalAlpha = 1;
  }
}

/**
 * Draws the reindeer, the reins, and the sleigh.
 * @param {!CanvasRenderingContext2D} ctx
 * @param {!Object} flight
 */
function drawTeam(ctx, flight) {
  const reindeerX =
      [1, 2, 3].map((i) => flight.sleighX + (26 + i * 55) * flight.scale);
  ctx.strokeStyle = '#7a2434';
  ctx.lineWidth = 2 * flight.scale;
  ctx.beginPath();
  ctx.moveTo(
      flight.sleighX + 20 * flight.scale,
      flight.getY(flight.sleighX) - 22 * flight.scale);
  for (const x of reindeerX) {
    ctx.quadraticCurveTo(
        x - 28 * flight.scale,
        flight.getY(x - 28 * flight.scale) + 2 * flight.scale,
        x + 13 * flight.scale, flight.getY(x) - 3 * flight.scale);
  }
  ctx.stroke();
  reindeerX.forEach((x, i) => {
    ctx.save();
    ctx.translate(x, flight.getY(x));
    ctx.scale(flight.scale, flight.scale);
    drawReindeer(ctx, 0, 0, flight.getAngle(x), game.clock + i * 0.35, i === 2);
    ctx.restore();
  });
  ctx.save();
  ctx.translate(flight.sleighX, flight.getY(flight.sleighX));
  ctx.scale(flight.scale, flight.scale);
  drawSleigh(ctx, 0, 0, flight.getAngle(flight.sleighX), game.clock);
  ctx.restore();
}

/**
 * Draws Santa crossing the sky, every 17 seconds.
 * @param {!CanvasRenderingContext2D} ctx
 * @param {number} left
 * @param {number} right
 */
export function drawSantaRide(ctx, left, right) {
  const isWide = right - left > 700;
  const scale = isWide ? 0.88 : 0.66;
  const length = 250 * scale;
  const span = right - left + length + 120;
  const duration = isWide ? 9.5 : 7;
  const interval = 17;
  const elapsed = game.clock - homeOpenedAt - 1.2;
  if (elapsed < 0 && !reducedMotion) {
    return;
  }
  const ride = Math.floor(elapsed / interval);
  const progress =
      reducedMotion ? 0.62 : (elapsed - ride * interval) / duration;
  if (ride !== lastRide) {
    lastRide = ride;
    playSound('sleigh');
  }
  if (progress > 1.35) {
    return;
  }

  const sleighX = left - 60 + progress * span - length * 0.15;
  const flight = {
    left,
    right,
    scale,
    length,
    span,
    duration,
    ride,
    progress,
    sleighX,
    ...createFlightPath(left, right, isWide),
  };
  drawStardust(ctx, flight);
  drawDroppedGifts(ctx, flight);
  if (progress <= 1.2) {
    drawTeam(ctx, flight);
  }
}
