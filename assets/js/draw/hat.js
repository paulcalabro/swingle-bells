/**
 * @fileoverview The Christmas hat that everyone wears.
 */

import {fillCircle, fillEllipse, strokeLine} from './shapes.js';

/** The main color and the shade of each hat. */
export const RED_HAT = ['#d8293f', '#a91c33'];
export const GREEN_HAT = ['#239a72', '#146b50'];

/**
 * Draws a floppy Christmas hat. x and y are the middle of the brim.
 * @param {!CanvasRenderingContext2D} ctx
 * @param {number} x
 * @param {number} y
 * @param {number} halfWidth
 * @param {!Array<string>} colors
 * @param {boolean=} isStriped
 */
export function drawHat(ctx, x, y, halfWidth, [color, shade], isStriped) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(halfWidth / 12, halfWidth / 12);
  const traceCone = () => {
    ctx.beginPath();
    ctx.moveTo(-11, 1);
    ctx.quadraticCurveTo(-8, -15, 3, -17);
    ctx.quadraticCurveTo(13, -18, 17, -7);
    ctx.quadraticCurveTo(9, -11, 11, 1);
    ctx.closePath();
  };
  ctx.fillStyle = color;
  traceCone();
  ctx.fill();
  ctx.save();
  traceCone();
  ctx.clip();
  if (isStriped) {
    for (const stripeY of [-3, -11]) {
      strokeLine(
          ctx, [-14, stripeY + 2, 0, stripeY - 3, 18, stripeY], 3, '#fff8ec');
    }
  }
  fillEllipse(ctx, 14, -4, 6, 10, shade + (isStriped ? '55' : 'aa'), 0.3);
  ctx.restore();
  fillCircle(ctx, 17, -6, 3.9, '#fff8ec');
  strokeLine(ctx, [-10.5, 1.5, 0, -2.5, 10.5, 1.5], 5.5, '#fff8ec');
  strokeLine(ctx, [-8, 3, 0, -0.2, 8, 3], 1.3, '#e3d3bd');
  ctx.restore();
}
