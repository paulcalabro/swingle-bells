/**
 * @fileoverview The title screen: Santa, the tree, and everyone around it.
 */

import {GROUND_Y} from '../levels.js';
import {sin} from '../math.js';
import {gameCtx} from '../page.js';
import {isEveryLevelDone} from '../progress.js';
import {game} from '../state.js';

import {drawClown, drawClownLeg} from './clown.js';
import {drawElephant} from './elephant.js';
import {drawPrimate} from './primate.js';
import {drawSantaRide} from './santa.js';
import {drawLights} from './scenery.js';
import {drawTree, TREE_SCALE} from './tree.js';

/**
 * Draws an elephant with a primate or the clown on its back.
 * @param {number} x
 * @param {number} facing
 * @param {number} hasPrimate
 * @param {!Object} options
 * @param {number} timeOffset
 * @param {boolean} isJoyful
 */
function drawPair(x, facing, hasPrimate, options, timeOffset, isJoyful) {
  gameCtx.save();
  gameCtx.translate(x, GROUND_Y + 4);
  gameCtx.scale(0.78, 0.78);
  if (hasPrimate) {
    drawPrimate(gameCtx, hasPrimate, -facing * 20, -94, {
      time: game.clock + timeOffset,
      pose: 'joy',
      isJoyful: isJoyful,
      scale: 0.95,
    });
  } else {
    drawClown(gameCtx, -30, -60, 1, {
      time: game.clock,
      mood: isJoyful ? 'joy' : '',
    });
  }
  drawElephant(gameCtx, 0, 0, facing, {
    ...options,
    time: game.clock + timeOffset,
    isJoyful: isJoyful,
    tip: {
      x: 52,
      y: -74 + sin(game.clock * 2 + timeOffset) * 4,
    },
  });
  if (!hasPrimate) {
    drawClownLeg(gameCtx, -30, -60, 1);
  }
  gameCtx.restore();
}

/**
 * Draws the tree, a little smaller than its full size.
 */
function drawScaledTree() {
  gameCtx.save();
  gameCtx.translate(210, GROUND_Y);
  gameCtx.scale(TREE_SCALE, TREE_SCALE);
  gameCtx.translate(-210, -GROUND_Y);
  drawTree(gameCtx);
  gameCtx.restore();
}

/**
 * Draws the primates that sit by the tree.
 * @param {number} right
 * @param {boolean} isJoyful
 */
function drawSittingPrimates(right, isJoyful) {
  drawPrimate(gameCtx, 0, 102, GROUND_Y - 20, {
    time: game.clock,
    scale: 0.78,
    isJoyful: isJoyful,
  });
  drawPrimate(gameCtx, 2, 144, GROUND_Y - 24, {
    time: game.clock + 3,
    scale: 0.86,
    isJoyful: isJoyful,
  });
  drawPrimate(gameCtx, 3, 278, GROUND_Y - 24, {
    time: game.clock + 4,
    scale: 0.86,
  });
  if (right > 470) {
    drawPrimate(gameCtx, 4, 452, GROUND_Y - 26, {
      time: game.clock + 5,
    });
  }
}

/**
 * Draws the title screen.
 * @param {number} left
 * @param {number} right
 * @param {number} top
 */
export function drawTitle(left, right, top) {
  drawLights(
      gameCtx, left - 10, top + 20, 210, Math.max(top + 6, -30), 26,
      Math.round((210 - left) / 26));
  drawLights(
      gameCtx, 210, Math.max(top + 6, -30), right + 10, top + 20, 26,
      Math.round((right - 210) / 26));
  drawSantaRide(gameCtx, left, right);
  drawScaledTree();
  const allDone = isEveryLevelDone();
  drawPair(
      42, 1, 0, {
        colorIndex: 0,
        hasRedHat: 1,
      },
      0, allDone);
  drawPair(
      378, -1, 1, {
        colorIndex: 1,
        scarf: '#1b8168',
      },
      1, allDone);
  drawSittingPrimates(right, allDone);
}
