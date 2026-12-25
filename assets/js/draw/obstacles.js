/**
 * @fileoverview The things in a level: branches, vines, mushrooms, bamboo, and
 * water.
 */

import {GROUND_Y, WORLD_WIDTH} from '../levels.js';
import {cos, lerp, sin, TAU} from '../math.js';
import {reducedMotion} from '../page.js';
import {game, view} from '../state.js';

import {drawLeaf, fillCircle, fillEllipse, strokeLine} from './shapes.js';
import {drawDrift} from './snow.js';

/**
 * Draws a branch with snow on it.
 * @param {!CanvasRenderingContext2D} ctx
 * @param {!Array<number>} line
 */
export function drawBranch(ctx, line) {
  drawWood(ctx, line);
  const left = Math.min(line[0], line[2]);
  const right = Math.max(line[0], line[2]);
  if (left === right) {
    drawDrift(ctx, left - 10, left + 10, Math.min(line[1], line[3]) - 6, 7);
  } else {
    drawDrift(
        ctx, left < 20 ? left - 6 : left - 7,
        right > WORLD_WIDTH - 20 ? right + 6 : right + 7, line[1] - 7, 6);
  }
}

/**
 * Draws the wood and leaves of a branch.
 * @param {!CanvasRenderingContext2D} ctx
 * @param {!Array<number>} line
 */
function drawWood(ctx, line) {
  const isUpright = line[0] === line[2];
  strokeLine(ctx, [line[0], line[1] + 3, line[2], line[3] + 3], 20, '#2b1a24');
  strokeLine(ctx, line, 18, '#7b4a38');
  strokeLine(
      ctx,
      isUpright ? [line[0] - 4, line[1], line[2] - 4, line[3]] :
                  [line[0], line[1] - 5, line[2], line[3] - 5],
      4, '#a96c4c');
  if (isUpright) {
    for (let i = 0; i < 4; i++) {
      drawLeaf(
          ctx, line[0] + (i % 2 ? 6 : -6), lerp(line[1], line[3], i / 3), 24,
          i % 2 ? -0.5 : Math.PI + 0.5, '#3fa877');
    }
    fillEllipse(ctx, line[0], line[1] - 2, 9, 5, '#d99a6c');
    fillEllipse(ctx, line[0], line[1] - 2, 5, 2.5, '#a96c4c');
  } else {
    const count = Math.round(Math.abs(line[2] - line[0]) / 24);
    for (let i = 0; i <= count; i++) {
      drawLeaf(
          ctx, lerp(line[0], line[2], i / count), line[1] + 8, 20 + i % 3 * 5,
          1.2 + i % 2 * 0.7, i % 2 ? '#3fa877' : '#2d8a66');
    }
    const endX = line[0] <= 20 ? line[2] : line[0];
    drawLeaf(
        ctx, endX, line[1], 26, line[0] <= 20 ? -0.5 : Math.PI + 0.5,
        '#5cc48b');
  }
}

/**
 * Draws a vine, which swings with the baby that holds it.
 * @param {!CanvasRenderingContext2D} ctx
 * @param {!Array<number>} vine
 * @param {number} index
 */
export function drawVine(ctx, vine, index) {
  const isHeld =
      game.baby && game.baby.vineIndex === index && game.mode === 'fly';
  const angle = isHeld ?
      game.baby.swingAngle :
      sin(game.clock * 1.3 + index) * (reducedMotion ? 0 : 0.05);
  const x = vine[0] + sin(angle) * vine[2];
  const y = vine[1] + cos(angle) * vine[2];
  strokeLine(
      ctx, [vine[0], -view.offsetY / view.scale - 10, vine[0], vine[1]], 5,
      '#2f7f55');
  strokeLine(ctx, [vine[0], vine[1], x, y], 6.5, '#1f5f44');
  strokeLine(ctx, [vine[0], vine[1], x, y], 3.5, '#6fce7f');
  for (let i = 1; i < 6; i++) {
    drawLeaf(
        ctx, lerp(vine[0], x, i / 6), lerp(vine[1], y, i / 6), 15,
        i % 2 ? 0.4 : Math.PI - 0.4, '#5cc48b');
  }
  for (let i = 0; i < 5; i++) {
    drawLeaf(ctx, vine[0], vine[1], 22, i * 1.257 + 0.3, '#3fa877');
  }
  ctx.strokeStyle = '#1f5f44';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.arc(x, y + 7, 10, 0, TAU);
  ctx.stroke();
  ctx.strokeStyle = '#ffe07a';
  ctx.lineWidth = 4.5;
  ctx.stroke();
}

/**
 * Draws a mushroom, squashed for a moment after a bounce.
 * @param {!CanvasRenderingContext2D} ctx
 * @param {!Array<number>} mushroom
 * @param {number} index
 */
export function drawMushroom(ctx, mushroom, index) {
  const bounce =
      Math.max(0, 1 - (game.clock - (game.mushroomBounces[index] || -9)) * 3);
  const squash = 1 - 0.35 * bounce * cos(bounce * 9);
  ctx.save();
  ctx.translate(mushroom[0], mushroom[1] + 12);
  ctx.fillStyle = '#ffeed6';
  ctx.beginPath();
  ctx.roundRect(-13, -4, 26, GROUND_Y - mushroom[1] - 8, 8);
  ctx.fill();
  ctx.fillStyle = '#e0c4a6';
  ctx.fillRect(4, 0, 9, GROUND_Y - mushroom[1] - 14);
  ctx.scale(2 - squash, squash);
  ctx.fillStyle = '#a91c33';
  ctx.beginPath();
  ctx.ellipse(0, 2, 46, 20, 0, Math.PI, TAU);
  ctx.quadraticCurveTo(40, 12, 0, 12);
  ctx.quadraticCurveTo(-40, 12, -46, 2);
  ctx.fill();
  ctx.fillStyle = '#e8394d';
  ctx.beginPath();
  ctx.ellipse(-2, 0, 43, 17, 0, Math.PI, TAU);
  ctx.quadraticCurveTo(30, 7, -2, 7);
  ctx.quadraticCurveTo(-34, 7, -45, 0);
  ctx.fill();
  fillEllipse(ctx, -22, -6, 7, 4.5, '#fff3d9', -0.4);
  fillEllipse(ctx, 3, -10, 8, 4, '#fff3d9');
  fillEllipse(ctx, 26, -4, 6, 4, '#fff3d9', 0.4);
  drawDrift(ctx, -24, 22, -13, 6);
  ctx.restore();
}

/**
 * Draws a bamboo stalk, or its stump once it is smashed.
 * @param {!CanvasRenderingContext2D} ctx
 * @param {!Array<number>} stalk
 * @param {number} index
 */
export function drawBamboo(ctx, stalk, index) {
  if (game.brokenBamboo[index] || game.baby && game.baby.brokenBamboo[index]) {
    strokeLine(
        ctx, [stalk[0], stalk[2], stalk[0] - 3, stalk[2] - 22], 14, '#7fae3c');
    fillEllipse(ctx, stalk[0] - 3, stalk[2] - 24, 7, 4, '#e6f0a6');
    return;
  }
  strokeLine(
      ctx, [stalk[0] + 2, stalk[1], stalk[0] + 2, stalk[2]], 17, '#41641f');
  strokeLine(ctx, [stalk[0], stalk[1], stalk[0], stalk[2]], 14, '#9ccc4a');
  strokeLine(
      ctx, [stalk[0] - 3, stalk[1] + 4, stalk[0] - 3, stalk[2] - 4], 3.5,
      '#d3ee8a');
  for (let y = stalk[1] + 34; y < stalk[2] - 10; y += 44) {
    strokeLine(ctx, [stalk[0] - 7, y, stalk[0] + 7, y], 3, '#5d8a2a');
    drawLeaf(
        ctx, stalk[0] + (y % 88 < 44 ? 7 : -7), y, 22,
        y % 88 < 44 ? -0.7 : Math.PI + 0.7, '#5d8a2a');
  }
}

/**
 * Draws the water that an elephant sprays.
 * @param {!CanvasRenderingContext2D} ctx
 * @param {!Array<number>} spout
 */
export function drawSpout(ctx, spout) {
  const x = spout[0];
  const y = spout[1] - 86;
  const height = spout[2];
  ctx.save();
  const water = ctx.createLinearGradient(0, y - height, 0, y);
  water.addColorStop(0, '#bff0ff22');
  water.addColorStop(0.3, '#8fe0ff99');
  water.addColorStop(1, '#e6fbffdd');
  ctx.fillStyle = water;
  ctx.beginPath();
  ctx.moveTo(x - 6, y + 4);
  ctx.quadraticCurveTo(x - 20, y - height * 0.4, x - 27, y - height);
  ctx.quadraticCurveTo(x, y - height - 26, x + 27, y - height);
  ctx.quadraticCurveTo(x + 20, y - height * 0.4, x + 6, y + 4);
  ctx.fill();
  for (let i = 0; i < 16; i++) {
    const progress = (game.clock * (reducedMotion ? 0.2 : 0.9) + i / 16) % 1;
    fillEllipse(
        ctx, x + sin(i * 5) * (5 + progress * 20), y - progress * (height + 6),
        3 + i % 3, 5, '#ffffffaa');
  }
  for (const side of [-1, 1]) {
    for (let i = 0; i < 4; i++) {
      const progress = (game.clock * 0.8 + i / 4) % 1;
      fillCircle(
          ctx, x + side * (18 + progress * 26),
          y - height - 12 * sin(progress * 3) + progress * 46,
          3.2 * (1 - progress) + 1, '#d5f6ffcc');
    }
  }
  ctx.restore();
}
