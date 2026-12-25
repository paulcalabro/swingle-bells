/**
 * @fileoverview The falling snow, and the snow that has settled.
 */

import {getFraction, sin} from '../math.js';
import {reducedMotion} from '../page.js';
import {game} from '../state.js';

import {fillCircle} from './shapes.js';

/** How much it snows: 0 is none, 1 flurries, 2 snowfall and 3 a blizzard. */
export const snowLevel = 2;
export const SNOW_COLORS = ['#f4f9ff', '#bcd0e8'];
const FLAKE_COUNTS = [0, 26, 70, 170];
const WIND_SPEEDS = [0, 10, 20, 95];

const flakeSprite = document.createElement('canvas');
flakeSprite.height = 24;
flakeSprite.width = 24;
fillCircle(flakeSprite.getContext('2d'), 12, 12, 11, '#fff');

/**
 * Draws the falling snow. It is worked out from the clock, not stored.
 * @param {!CanvasRenderingContext2D} ctx
 * @param {boolean} inFront
 * @param {number} left
 * @param {number} right
 * @param {number} top
 * @param {number} bottom
 */
export function drawFlakes(ctx, inFront, left, right, top, bottom) {
  if (!snowLevel) {
    return;
  }
  const width = right - left + 60;
  const height = bottom - top + 40;
  const time = reducedMotion ? 0 : game.clock;
  const count = Math.min(
      inFront ? 260 : 420,
      Math.round(
          FLAKE_COUNTS[snowLevel] * (inFront ? 0.55 : 1) * width * height /
          320000));
  const gust = WIND_SPEEDS[snowLevel] * time +
      sin(time * 0.35) * (snowLevel === 3 ? 90 : 34);
  ctx.fillStyle = '#fff';
  for (let tier = 0; tier < 3; tier++) {
    ctx.globalAlpha = inFront ? 0.95 - tier * 0.12 : 0.4 + tier * 0.14;
    for (let i = tier; i < count; i += 3) {
      const seedX =
          getFraction(sin(i * 12.9898 + (inFront ? 7 : 1)) * 43758.5453);
      const seedY =
          getFraction(sin(i * 78.233 + (inFront ? 3 : 9)) * 12543.123);
      const radius = inFront ? 1.9 + seedX * 2.3 + (i % 17 === 0 ? 2.2 : 0) :
                               0.8 + seedX * 1.3;
      const speed =
          (inFront ? 46 : 26) * (1 + seedY * 0.7) * (snowLevel === 3 ? 2.3 : 1);
      const x = left - 30 +
          getFraction(
              (seedX * width +
               gust * (inFront ? 1.35 : 0.8) * (1 + seedY * 0.3) +
               sin(time * (0.7 + seedY) + i) * (inFront ? 16 : 9)) /
              width) *
              width;
      const y = top - 20 +
          getFraction((seedY * height + time * speed) / height) * height;
      ctx.drawImage(
          flakeSprite, x - radius, y - radius, radius * 2, radius * 2);
    }
  }
  ctx.globalAlpha = 1;
}

/**
 * Draws snow lying along the top of something, from x1 to x2.
 * @param {!CanvasRenderingContext2D} ctx
 * @param {number} x1
 * @param {number} x2
 * @param {number} y
 * @param {number} height
 */
export function drawDrift(ctx, x1, x2, y, height) {
  if (!snowLevel) {
    return;
  }
  height *= [0, 0.55, 1, 1.45][snowLevel];
  const bumps = Math.max(2, Math.round((x2 - x1) / 15));
  const bumpWidth = (x2 - x1) / bumps;
  const tracePath = (offset) => {
    ctx.beginPath();
    ctx.moveTo(x1, y + 2);
    ctx.quadraticCurveTo(
        x1 - 1, y - height * 0.7 + offset, x1 + bumpWidth * 0.5,
        y - height * 0.8 + offset);
    for (let i = 1; i < bumps; i++) {
      ctx.quadraticCurveTo(
          x1 + bumpWidth * i,
          y - height * (1 + 0.35 * sin(i * 2.3 + x1)) + offset,
          x1 + bumpWidth * (i + 0.5),
          y - height * (0.85 + 0.2 * sin(i * 1.7)) + offset);
    }
    ctx.quadraticCurveTo(x2 + 1, y - height * 0.7 + offset, x2, y + 2);
    for (let i = bumps; i > 0; i--) {
      ctx.quadraticCurveTo(
          x1 + bumpWidth * (i - 0.5),
          y + 2 + height * (0.35 + 0.5 * Math.abs(sin(i * 2.9 + x1))),
          x1 + bumpWidth * (i - 1), y + 2);
    }
    ctx.closePath();
  };
  ctx.fillStyle = SNOW_COLORS[1];
  tracePath(1.5);
  ctx.fill();
  ctx.save();
  tracePath(0);
  ctx.clip();
  ctx.fillStyle = SNOW_COLORS[0];
  ctx.fillRect(
      x1 - 3, y - height * 2, x2 - x1 + 6, height * 2 + 1 + height * 0.25);
  ctx.restore();
}
