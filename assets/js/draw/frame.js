/**
 * @fileoverview Puts a whole frame of the game together.
 */

import {randomBetween} from '../math.js';
import {gameCtx, reducedMotion} from '../page.js';
import {SNOW_LEVEL} from '../settings.js';
import {game, view} from '../state.js';

import {drawLevel} from './level.js';
import {drawOrchestra} from './orchestra.js';
import {drawBackdrop, drawFireflies} from './scenery.js';
import {drawFlakes} from './snow.js';
import {drawTitle} from './title.js';

/**
 * Draws the whole game.
 */
export function drawFrame() {
  gameCtx.setTransform(1, 0, 0, 1, 0, 0);
  drawBackdrop(gameCtx);
  const shakeSize = reducedMotion ? 0 : game.shakeTime * 10;
  gameCtx.setTransform(
      view.pixelRatio * view.scale, 0, 0, view.pixelRatio * view.scale,
      view.pixelRatio * (view.offsetX + randomBetween(-shakeSize, shakeSize)),
      view.pixelRatio * (view.offsetY + randomBetween(-shakeSize, shakeSize)));

  // The edges of the window, in the units of the world
  const left = -view.offsetX / view.scale;
  const right = (view.width - view.offsetX) / view.scale;
  const top = -view.offsetY / view.scale;
  const bottom = (view.height - view.offsetY) / view.scale;
  const isHome = game.mode === 'home';
  drawFlakes(gameCtx, 0, left, right, top, bottom);
  if (isHome) {
    drawTitle(left, right, top);
  } else {
    drawLevel(top);
  }
  drawOrchestra(left, right);
  drawFlakes(gameCtx, 1, left, right, top, bottom);
  if (!isHome && !SNOW_LEVEL && game.level.kind > 1) {
    drawFireflies(left, right);
  }
}
