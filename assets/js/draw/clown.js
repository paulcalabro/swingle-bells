/**
 * @fileoverview The clown, and the peanut it throws to the elephant.
 */

import {sin} from '../math.js';

import {drawHat, RED_HAT} from './hat.js';
import {fillCircle, fillEllipse, strokeLine} from './shapes.js';

/**
 * Draws the spotted suit and the ruffle.
 * @param {!CanvasRenderingContext2D} ctx
 * @param {string} suit
 * @param {string} farColor
 * @param {string} dotColor
 */
function drawSuit(ctx, suit, farColor, dotColor) {
  fillEllipse(ctx, 0, -7, 13, 14, farColor);
  fillEllipse(ctx, -0.5, -8, 12.5, 13.5, suit);
  for (const [spotX, spotY] of [[-6, -12], [4, -4], [-5, 0], [6, -13]]) {
    fillCircle(ctx, spotX, spotY, 2.2, dotColor);
  }
  for (let i = 0; i < 7; i++) {
    fillCircle(
        ctx, -12 + i * 4, -18 + sin(i / 6 * Math.PI) * 3, 3.8,
        i % 2 ? '#53b6c9' : '#fff');
  }
}

/**
 * Draws the mouth. The breath (0 to 1) puffs out the cheeks, if there is one.
 * @param {!CanvasRenderingContext2D} ctx
 * @param {string} mood
 * @param {boolean} isHappy
 * @param {(?number|undefined)} breath
 */
function drawClownMouth(ctx, mood, isHappy, breath) {
  if (breath != null) {
    for (const side of [-1, 1]) {
      fillEllipse(
          ctx, side * 7 + 1, 6, 4.2 + breath * 2.6, 3.6 + breath * 2.4,
          '#ffb3a8');
      fillEllipse(ctx, side * 7, 4.8, 1.5, 1, '#ffffff88');
    }
    fillEllipse(ctx, 2, 8, 2.4, 2.4, '#7a2434');
  } else if (mood === 'oops') {
    fillEllipse(ctx, 1, 7.5, 2.6, 3, '#7a2434');
  } else {
    ctx.fillStyle = '#d8293f';
    ctx.beginPath();
    ctx.arc(1, 4.5, isHappy ? 6 : 4.8, 0.1, Math.PI - 0.1);
    ctx.fill();
    if (isHappy) {
      fillEllipse(ctx, 1, 8.5, 3, 1.5, '#ff9db0');
    }
  }
}

/**
 * Draws the hair, the hat, and the face.
 * @param {!CanvasRenderingContext2D} ctx
 * @param {string} hair
 * @param {string} lowerHair
 * @param {string} mood
 * @param {(?number|undefined)} breath
 */
function drawClownHead(ctx, hair, lowerHair, mood, breath) {
  const isHappy = mood === 'joy' || mood === 'whee';
  for (const side of [-1, 1]) {
    for (const [spotX, spotY, tuftRadius] of [
             [13, -2, 6.5], [15, 4, 5.5], [11, -8, 5]]) {
      fillCircle(
          ctx, side * spotX, spotY, tuftRadius,
          side < 0 && spotY > 0 ? lowerHair : hair);
    }
  }
  fillEllipse(ctx, 0, 0, 13, 12.5, '#ffe3cf');
  drawHat(ctx, 0, -10, 12, RED_HAT, 1);
  for (const side of [-1, 1]) {
    fillEllipse(ctx, side * 5 + 1, -3, 3.8, 4.6, '#fff');
    if (isHappy) {
      strokeLine(
          ctx, [side * 5 - 1.5, -2, side * 5 + 1, -5, side * 5 + 3.5, -2], 2,
          '#24141f');
    } else {
      fillEllipse(ctx, side * 5 + 1.6, -2.6, 2.2, 2.8, '#24141f');
      fillCircle(ctx, side * 5 + 2.3, -3.7, 0.8, '#fff');
    }
    fillEllipse(ctx, side * 9 + 0.5, 3.5, 2.6, 1.9, '#ff7f8a88');
  }
  drawClownMouth(ctx, mood, isHappy, breath);
}

/**
 * Draws the near arm and both hands. They rest, or go up.
 * @param {!CanvasRenderingContext2D} ctx
 * @param {string} suit
 * @param {string} mood
 * @param {number} lean
 * @param {number} wave
 */
function drawClownHands(ctx, suit, mood, lean, wave) {
  const armsUp = mood === 'joy' || mood === 'whee';
  if (armsUp) {
    strokeLine(ctx, [-7, -13, -18, -19, -19, -32 - wave], 7, suit);
    fillCircle(ctx, -19, -34 - wave, 4, '#fff');
  } else if (mood === 'oops') {
    strokeLine(ctx, [-7, -13, -15, -17, -9, -26], 7, suit);
    fillCircle(ctx, -8, -27, 4, '#fff');
  } else {
    strokeLine(ctx, [-7, -12, -9, -3, 3, -3], 7, suit);
    fillCircle(ctx, 4, -3, 4, '#fff');
  }
  if (armsUp) {
    fillCircle(ctx, 19, -35 + wave, 4, '#fff');
  } else if (mood === 'oops') {
    fillCircle(ctx, 8, -28, 4, '#fff');
  } else {
    fillCircle(ctx, 25 - lean * 9, -6, 4, '#fff');
  }
}

/**
 * Draws the clown. x and y are the seat on the elephant's back.
 * The pull option (0 to 1) leans back while aiming. The mood option is
 * 'whee', 'oops', 'joy' or empty.
 * @param {!CanvasRenderingContext2D} ctx
 * @param {number} x
 * @param {number} y
 * @param {number} facing
 * @param {!Object=} options
 */
export function drawClown(ctx, x, y, facing, options = {}) {
  const time = options.time || 0;
  const lean = options.pull || 0;
  const mood = options.mood || '';
  const armsUp = mood === 'joy' || mood === 'whee';
  const hop = mood === 'joy' ? Math.abs(sin(time * 8)) * 7 : 0;
  const suit = options.suit || '#ffd23f';
  const farColor = options.suit ? '#3a86a8' : '#e0a91f';
  const dotColor = options.suit ? '#fff3d9' : '#e8394d';
  const hair = options.hair || '#ff7a2f';
  const holdsBalloon = options.holdsBalloon;
  ctx.save();
  ctx.translate(x, y - hop);
  ctx.scale(facing, 1);
  ctx.rotate(
      -lean * 0.38 + (mood === 'whee' ? 0.18 : 0) + sin(time * 2.2) * 0.02);

  // Far arm
  const wave = sin(time * 14) * 3;
  if (!holdsBalloon) {
    strokeLine(
        ctx,
        armsUp              ? [6, -14, 17, -20, 19, -33 + wave] :
            mood === 'oops' ? [6, -14, 14, -18, 8, -27] :
                              [6, -14, 16, -12, 24 - lean * 9, -6],
        7, farColor);
  }
  drawSuit(ctx, suit, farColor, dotColor);
  ctx.save();
  ctx.translate(0, -30);
  ctx.rotate(sin(time * 2.2 + 1) * 0.04);
  drawClownHead(
      ctx, hair, options.hair ? hair : '#e85f18', mood, options.breath);
  fillCircle(ctx, 1.5, 1.5, 3.7, '#e8394d');
  fillCircle(ctx, 0.5, 0.3, 1.1, '#fff9');
  ctx.restore();
  if (holdsBalloon) {
    ctx.restore();
    return;
  }
  drawClownHands(ctx, suit, mood, lean, wave);
  ctx.restore();
}

/**
 * Draws the near leg over the elephant, so that the clown sits astride. It
 * starts inside the suit, so that it stays joined when the clown leans or hops.
 * @param {!CanvasRenderingContext2D} ctx
 * @param {number} x
 * @param {number} y
 * @param {number} facing
 */
export function drawClownLeg(ctx, x, y, facing) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(facing, 1);
  ctx.save();
  ctx.beginPath();
  ctx.rect(-20, -3, 40, 40);
  ctx.clip();
  strokeLine(ctx, [-2, -5, 6, 4, 0, 19], 13, '#e0a91f');
  ctx.restore();
  strokeLine(ctx, [-2, -5, 6, 4, 0, 19], 10.5, '#ffd23f');
  fillCircle(ctx, 1.5, 5, 2, '#e8394d');
  fillEllipse(ctx, 5, 25, 9.5, 5.5, '#a91c33');
  fillEllipse(ctx, 4.5, 24, 9, 5, '#e8394d');
  fillEllipse(ctx, 8, 22, 3, 1.2, '#fff9');
  for (let i = 0; i < 3; i++) {
    fillCircle(ctx, -5 + i * 5, 18.5, 3.2, i % 2 ? '#53b6c9' : '#fff');
  }
  ctx.restore();
}

/**
 * Draws a peanut.
 * @param {!CanvasRenderingContext2D} ctx
 * @param {number} x
 * @param {number} y
 * @param {number} angle
 * @param {number=} scale
 */
export function drawPeanut(ctx, x, y, angle, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(scale, scale);
  for (const [outline, fill] of [[1.5, '#9c6424'], [0, '#e3ab5c']]) {
    fillEllipse(ctx, -5, 0, 6 + outline, 5.5 + outline, fill);
    fillEllipse(ctx, 5, 0, 6.5 + outline, 6 + outline, fill);
  }
  strokeLine(ctx, [-7, -1, -4, 1], 1.3, '#b87c34');
  strokeLine(ctx, [3, -2, 5, 0], 1.3, '#b87c34');
  strokeLine(ctx, [6, 2, 8, 1], 1.3, '#b87c34');
  fillEllipse(ctx, -6, -3, 2, 1.2, '#ffe0a8');
  ctx.restore();
}

/**
 * When the peanut for a finished level is tossed, caught and eaten, in seconds.
 */
export const PEANUT_TIMES = [0.35, 1.05, 1.5];
