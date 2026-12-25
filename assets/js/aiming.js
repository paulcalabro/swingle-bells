/**
 * @fileoverview The toss that the player is aiming.
 */

import {clamp, cos, sin} from './math.js';
import {elephantAt, getTrunkTip, MAX_TOSS_SPEED} from './physics.js';
import {aim, game} from './state.js';

/**
 * Where the next toss starts.
 * @return {{x: number, y: number}}
 */
export function getTossStart() {
  return getTrunkTip(elephantAt(game.level, game.tosserIndex, game.clock));
}

/**
 * The toss being aimed, or null.
 * @return {?{x: number, y: number, power: number}}
 */
export function getTossVelocity() {
  if (game.pull) {
    const distance = Math.hypot(game.pull.x, game.pull.y);
    const power = clamp(distance / 130, 0, 1);
    return distance < 14 ? null : {
      x: -game.pull.x / distance * power * MAX_TOSS_SPEED,
      y: -game.pull.y / distance * power * MAX_TOSS_SPEED,
      power,
    };
  }
  if (aim.isActive) {
    return {
      x: cos(aim.angle) * aim.power * MAX_TOSS_SPEED,
      y: sin(aim.angle) * aim.power * MAX_TOSS_SPEED,
      power: aim.power,
    };
  }
  return null;
}
