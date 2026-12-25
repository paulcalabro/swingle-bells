/**
 * @fileoverview The Christmas tree on the title screen, with a bauble for each
 * level.
 */

import {GROUND_Y, LEVELS} from '../levels.js';
import {sin, TAU} from '../math.js';
import {reducedMotion} from '../page.js';
import {countBells, getLevelsDone, getResult, isEveryLevelDone} from '../progress.js';
import {BULB_COLORS, SNOW_LEVEL} from '../settings.js';
import {game} from '../state.js';

import {drawHead} from './primate.js';
import {drawBell, drawStar, fillCircle, fillEllipse} from './shapes.js';
import {drawDrift, SNOW_COLORS} from './snow.js';

export const LEVEL_SPOTS = [];
{
  let index = 0;
  for (let row = 4; row >= 0; row--) {
    for (let i = 0; i <= row; i++) {
      LEVEL_SPOTS[index++] = [
        210 + (i - row / 2) * 63, 252 + row * 68 + Math.abs(i - row / 2) * 5
      ];
    }
  }
}

/** A slightly smaller tree leaves open sky for Santa. */
export const TREE_SCALE = 0.88;

/**
 * Where an x position on the tree ends up once the tree is scaled.
 * @param {number} x
 * @return {number}
 */
export function toTreeX(x) {
  return 210 + (x - 210) * TREE_SCALE;
}

/**
 * Where a y position on the tree ends up once the tree is scaled.
 * @param {number} y
 * @return {number}
 */
export function toTreeY(y) {
  return GROUND_Y + (y - GROUND_Y) * TREE_SCALE;
}

/**
 * Draws the trunk and the pot.
 * @param {!CanvasRenderingContext2D} ctx
 */
function drawTreePot(ctx) {
  fillEllipse(ctx, 210, GROUND_Y + 2, 130, 11, '#0004');
  ctx.fillStyle = '#6b3a2a';
  ctx.fillRect(192, 570, 36, 66);
  ctx.fillStyle = '#4e2820';
  ctx.fillRect(214, 570, 14, 66);
  drawDrift(ctx, 150, 270, GROUND_Y + 2, 7);
  ctx.fillStyle = '#d8293f';
  ctx.beginPath();
  ctx.moveTo(168, 606);
  ctx.lineTo(252, 606);
  ctx.lineTo(243, 642);
  ctx.lineTo(177, 642);
  ctx.fill();
  ctx.fillStyle = '#a91c33';
  ctx.beginPath();
  ctx.moveTo(214, 606);
  ctx.lineTo(252, 606);
  ctx.lineTo(243, 642);
  ctx.lineTo(214, 642);
  ctx.fill();
}

/**
 * Draws the branches of a tier, with a scalloped edge and a shaded side.
 * @param {!CanvasRenderingContext2D} ctx
 * @param {number} i
 * @param {number} y
 * @param {number} tierHeight
 * @param {number} tierWidth
 */
function fillTier(ctx, i, y, tierHeight, tierWidth) {
  ctx.fillStyle =
      ['#0f5a48', '#126350', '#156d57', '#187760', '#1b8168'][4 - i];
  ctx.beginPath();
  ctx.moveTo(210, y);
  ctx.quadraticCurveTo(
      210 - tierWidth * 0.35, y + tierHeight * 0.6, 210 - tierWidth,
      y + tierHeight - 14);
  const scallops = 5 + i;
  for (let j = 0; j < scallops; j++) {
    const scallopStart = 210 - tierWidth + 2 * tierWidth * j / scallops;
    const scallopEnd = 210 - tierWidth + 2 * tierWidth * (j + 1) / scallops;
    ctx.quadraticCurveTo(
        (scallopStart + scallopEnd) / 2, y + tierHeight + 16, scallopEnd,
        y + tierHeight - 14 + (j < scallops - 1 ? 7 : 0));
  }
  ctx.quadraticCurveTo(210 + tierWidth * 0.35, y + tierHeight * 0.6, 210, y);
  ctx.fill();
  ctx.fillStyle = '#0b463c55';
  ctx.beginPath();
  ctx.moveTo(210, y);
  ctx.lineTo(210, y + tierHeight);
  ctx.quadraticCurveTo(
      210 + tierWidth * 0.55, y + tierHeight + 10, 210 + tierWidth,
      y + tierHeight - 14);
  ctx.quadraticCurveTo(210 + tierWidth * 0.35, y + tierHeight * 0.6, 210, y);
  ctx.fill();
}

/**
 * Draws the snow along both edges of a tier.
 * @param {!CanvasRenderingContext2D} ctx
 * @param {number} i
 * @param {number} y
 * @param {number} tierHeight
 * @param {number} tierWidth
 */
function drawTierSnow(ctx, i, y, tierHeight, tierWidth) {
  for (const side of [-1, 1]) {
    const getEdgePoint = (along) => {
      const remaining = 1 - along;
      return [
        210 +
            side *
                (2 * remaining * along * tierWidth * 0.35 +
                 along * along * tierWidth),
        remaining * remaining * y +
            2 * remaining * along * (y + tierHeight * 0.6) +
            along * along * (y + tierHeight - 14)
      ];
    };
    for (const [offset, color] of [
             [2.5, SNOW_COLORS[1]], [0, SNOW_COLORS[0]]]) {
      ctx.fillStyle = color;
      ctx.strokeStyle = color;
      for (let along = i ? 0.52 : 0.12; along <= 1.001; along += 0.045) {
        const [edgeX, edgeY] = getEdgePoint(along);
        fillEllipse(
            ctx, edgeX - side * 2, edgeY + offset, 5.2,
            (2.6 + 1.5 * Math.abs(sin(along * 23 + i))) *
                [0, 0.6, 1, 1.4][SNOW_LEVEL],
            color, side * 0.7);
      }
    }
  }
}

/**
 * Draws one tier of branches. Tier 0 is the top.
 * @param {!CanvasRenderingContext2D} ctx
 * @param {number} i
 */
function drawTier(ctx, i) {
  const y = 186 + i * 70;
  const tierHeight = 126;
  const tierWidth = 74 + i * 31;
  fillTier(ctx, i, y, tierHeight, tierWidth);
  if (SNOW_LEVEL) {
    drawTierSnow(ctx, i, y, tierHeight, tierWidth);
  }
}

/**
 * Draws the 45 lights. There is one for each bell in the game.
 * @param {!CanvasRenderingContext2D} ctx
 */
function drawTreeLights(ctx) {
  const litCount = countBells();
  for (let i = 0; i < 45; i++) {
    const height = i / 45;
    const y = 232 + height * 345;
    const spread = 14 + (y - 200) * 0.36;
    const x = 210 + sin(i * 2.399) * spread;
    const isLit = i < litCount;
    const color = BULB_COLORS[i % 5];
    if (isLit && (reducedMotion || sin(game.clock * 2 + i) > -0.6)) {
      fillCircle(ctx, x, y, 9, color + '40');
    }
    fillCircle(ctx, x, y, isLit ? 3.6 : 2.4, isLit ? color : '#0a3b33');
  }
}

/**
 * Draws the star, which glows once every level is done.
 * @param {!CanvasRenderingContext2D} ctx
 * @param {boolean} isGlowing
 */
function drawTreeStar(ctx, isGlowing) {
  const glow = 0.6 + 0.4 * sin(game.clock * 2);
  if (isGlowing) {
    fillCircle(ctx, 210, 186, 44 + glow * 6, '#ffe27a55');
  }
  drawStar(
      ctx, 210, 186, 20, isGlowing ? '#ffd23f' : '#e9b949',
      sin(game.clock) * 0.08);
  drawStar(ctx, 210, 186, 11, '#fff0b0', sin(game.clock) * 0.08);
}

/**
 * Draws the ball. It is green until the level is open.
 * @param {!CanvasRenderingContext2D} ctx
 * @param {number} kind
 * @param {boolean} isOpen
 */
function drawBall(ctx, kind, isOpen) {
  const baubleColor =
      ['#53b6c9', '#f07a4c', '#8a57b0', '#e5a63a', '#d8486f'][kind];
  const shine = ctx.createRadialGradient(-8, -9, 3, 0, 0, 24);
  if (isOpen) {
    shine.addColorStop(0, '#fff8');
    shine.addColorStop(0.35, baubleColor);
    shine.addColorStop(1, baubleColor);
  } else {
    shine.addColorStop(0, '#5f9a86');
    shine.addColorStop(1, '#3a7565');
  }
  fillCircle(ctx, 0, 0, 22.5, baubleColor);
  fillCircle(ctx, 0, 0, 22.5, shine);
}

/**
 * Draws how many of the three bells were rung.
 * @param {!CanvasRenderingContext2D} ctx
 * @param {number} bellCount
 */
function drawBaubleBells(ctx, bellCount) {
  for (let j = 0; j < 3; j++) {
    const bellX = (j - 1) * 14;
    const bellY = 24 - Math.abs(j - 1) * 3;
    fillCircle(ctx, bellX, bellY, 7, '#0f4a3d');
    if (j < bellCount) {
      drawBell(ctx, bellX, bellY, 5);
    } else {
      fillCircle(ctx, bellX, bellY, 2, '#5f9a86');
    }
  }
}

/**
 * Draws the bauble of a level.
 * @param {!CanvasRenderingContext2D} ctx
 * @param {number} i
 */
function drawBauble(ctx, i) {
  const [x, y] = LEVEL_SPOTS[i];
  const kind = LEVELS[i].kind;
  const result = getResult(i);
  const isOpen = i <= getLevelsDone();
  const isCurrent = i === Math.min(getLevelsDone(), 14) && !result;
  const pulse =
      isCurrent && !reducedMotion ? 1 + sin(game.clock * 4) * 0.05 : 1;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(pulse, pulse);
  if (isCurrent) {
    fillCircle(ctx, 0, 0, 29, '#fff3d966');
  }
  fillCircle(ctx, 0, 2, 23, '#0005');
  ctx.fillStyle = '#e9b949';
  ctx.fillRect(-5, -28, 10, 8);
  drawBall(ctx, kind, isOpen);
  if (result && result.isPerfect) {
    ctx.strokeStyle = '#ffd23f';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(0, 0, 23, 0, TAU);
    ctx.stroke();
  }
  if (isOpen) {
    ctx.save();
    ctx.translate(0, 5);
    ctx.scale(0.76, 0.76);
    drawHead(ctx, kind, {
      time: game.clock + i,
      isJoyful: !!result,
    });
    ctx.restore();
  } else {
    ctx.fillStyle = '#d6ebe0';
    ctx.font = '800 17px Grandstander,sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(i + 1, 0, 2);
  }
  if (result) {
    drawBaubleBells(ctx, result.bells);
  }
  ctx.restore();
}

/**
 * Draws the Christmas tree, with a bauble for each level.
 * @param {!CanvasRenderingContext2D} ctx
 */
export function drawTree(ctx) {
  drawTreePot(ctx);
  for (let i = 4; i >= 0; i--) {
    drawTier(ctx, i);
  }
  drawTreeLights(ctx);
  drawTreeStar(ctx, isEveryLevelDone());
  LEVEL_SPOTS.forEach((unused, i) => drawBauble(ctx, i));
}
