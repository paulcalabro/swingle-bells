/**
 * @fileoverview The elephants, the clown, and the baby in a level.
 */

import {getTossVelocity} from '../aiming.js';
import {clamp, cos, lerp, sin} from '../math.js';
import {gameCtx} from '../page.js';
import {elephantAt, getTrunkTip, MAX_TOSS_SPEED} from '../physics.js';
import {PEANUT_TIMES} from '../settings.js';
import {game} from '../state.js';

import {drawClown, drawClownLeg, drawPeanut} from './clown.js';
import {drawElephant} from './elephant.js';
import {drawPrimate} from './primate.js';
import {strokeLine} from './shapes.js';

/**
 * Whether the baby has just been caught by the last elephant.
 * @return {boolean}
 */
function isLevelDone() {
  return game.mode === 'caught' || game.mode === 'win';
}

/**
 * Poses the elephant whose turn it is: it follows the aim, then swings.
 * @param {!Object} options
 * @param {number} facing
 */
function poseTosser(options, facing) {
  const tip = options.tip;
  const velocity = getTossVelocity();
  if (game.mode === 'aim' && velocity) {
    const follow = velocity.power * 30 / MAX_TOSS_SPEED / velocity.power;
    tip.x -= velocity.x * follow * facing;
    tip.y -= velocity.y * follow;
    options.flap = velocity.power * 0.5;
  }
  if (game.mode === 'fly' && game.modeTime < 0.35) {
    const swing = sin(game.modeTime / 0.35 * Math.PI);
    tip.x += swing * 12 * Math.sign(game.baby.vx || 1) * facing;
    tip.y -= swing * 18;
    options.flap = -swing * 0.7;
  }
}

/**
 * Poses an elephant that waits for the baby: it waves, then reaches out.
 * @param {!Object} options
 * @param {!Object} elephant
 */
function poseCatcher(options, elephant) {
  const tip = options.tip;
  if (game.mode === 'fly') {
    const target = getTrunkTip(elephant);
    const distance = Math.hypot(game.baby.x - target.x, game.baby.y - target.y);
    if (distance < 110) {
      const stretch = (1 - distance / 110) * 0.5;
      tip.x += (game.baby.x - target.x) * stretch * elephant.facing;
      tip.y += (game.baby.y - target.y) * stretch;
    }
  }
  if (game.mode === 'aim') {
    tip.y += sin(game.clock * 4) * 4;
    tip.x += cos(game.clock * 4) * 4;
  }
}

/**
 * Poses an elephant that has just caught the baby.
 * @param {!Object} options
 */
function poseHappyHolder(options) {
  options.isJoyful = 1;
  options.tip.y -=
      Math.abs(sin(game.modeTime * 7)) * 10 * (game.mode === 'relay' ? 0 : 1);
  options.flap = sin(game.modeTime * 14) * 0.3;
}

/**
 * Poses the elephant that eats the peanut after the last toss. Returns where
 * the peanut is, or null once it is eaten.
 * @param {!Object} options
 * @param {!Object} elephant
 * @return {?Array<number>}
 */
function posePeanutEater(options, elephant) {
  const tip = options.tip;
  const winTime = game.mode === 'win' ? 9 : game.modeTime;
  const eaten = clamp(
      (winTime - PEANUT_TIMES[1]) / (PEANUT_TIMES[2] - PEANUT_TIMES[1]), 0, 1);
  const returned = clamp((winTime - PEANUT_TIMES[2] - 0.15) / 0.3, 0, 1);
  const curl = eaten * (1 - returned);
  tip.x = lerp(56, 40, curl);
  tip.y = lerp(-86, -46, curl) - (winTime < PEANUT_TIMES[1] ? 6 : 0);
  options.isJoyful = eaten > 0;
  const handX = elephant.x - elephant.facing * 11;
  const handY = elephant.y - 98;
  const catchX = elephant.x + tip.x * elephant.facing;
  const catchY = elephant.y + tip.y - 6;
  const flight = clamp(
      (winTime - PEANUT_TIMES[0]) / (PEANUT_TIMES[1] - PEANUT_TIMES[0]), 0, 1);
  if (eaten < 1) {
    return [
      lerp(handX, catchX, flight),
      lerp(handY, catchY, flight) - sin(flight * Math.PI) * 48, flight * 7
    ];
  }
  return null;
}

/**
 * The mood of the clown on the elephant.
 * @return {string}
 */
function getClownMood() {
  if (game.mode === 'fly') {
    return game.modeTime < 0.9 || game.baby.vineIndex >= 0 ? 'whee' : '';
  }
  if (game.mode === 'drop' && game.modeTime < 0.8) {
    return 'oops';
  }
  return isLevelDone() || game.mode === 'relay' ? 'joy' : '';
}

/**
 * Draws an elephant, with the clown on its back if it has a rider.
 * @param {!Object} elephant
 * @param {!Object} options
 * @param {boolean} hasRider
 */
function drawElephantAndRider(elephant, options, hasRider) {
  const seatX = elephant.x - elephant.facing * 30;
  const seatY = elephant.y - 60;
  if (hasRider) {
    const velocity = getTossVelocity();
    drawClown(gameCtx, seatX, seatY, elephant.facing, {
      time: game.clock,
      pull: game.mode === 'aim' && velocity ? velocity.power : 0,
      mood: getClownMood(),
    });
  }
  drawElephant(gameCtx, elephant.x, elephant.y, elephant.facing, options);
  if (hasRider) {
    drawClownLeg(gameCtx, seatX, seatY, elephant.facing);
  }
}

/**
 * Draws the elephants. Returns where the baby is held and where the peanut is,
 * or null for either.
 * @return {{heldAt: ?{x: number, y: number}, peanutAt: ?Array<number>}}
 */
export function drawElephants() {
  const lastIndex = game.level.elephants.length - 1;
  let heldAt = null;
  let peanutAt = null;
  game.level.elephants.forEach((unused, index) => {
    const elephant = elephantAt(game.level, index, game.clock);
    const isGoal = index === lastIndex;
    const isTosser = index === game.tosserIndex;
    const hasRider = index === Math.min(game.tosserIndex, lastIndex - 1);
    const tip = {x: 56, y: -86};
    const options = {
      tip,
      time: game.clock + index,
      colorIndex: index % 2,
      hasRedHat: isGoal,
      isWalking: isGoal && game.level.sway,
      scarf: isGoal ? '#1b8168' : '#d8293f',
    };
    if (isTosser) {
      poseTosser(options, elephant.facing);
    } else if (index > game.tosserIndex) {
      poseCatcher(options, elephant);
    }
    if (isTosser && (isLevelDone() || game.mode === 'relay')) {
      poseHappyHolder(options);
    }
    if (hasRider && isLevelDone()) {
      peanutAt = posePeanutEater(options, elephant);
    }
    drawElephantAndRider(elephant, options, hasRider);
    if (isTosser && game.mode !== 'fly') {
      heldAt = {
        x: elephant.x + tip.x * elephant.facing,
        y: elephant.y + tip.y - 13,
      };
    }
  });
  return {heldAt, peanutAt};
}

/**
 * Draws the peanut in the air.
 * @param {!Array<number>} peanutAt
 */
export function drawFlyingPeanut(peanutAt) {
  drawPeanut(gameCtx, ...peanutAt, 1.05);
}

/**
 * Draws the leaf that the tamarin glides under.
 * @param {!Object} baby
 */
function drawLeafGlider(baby) {
  gameCtx.save();
  gameCtx.translate(baby.x, baby.y - 34);
  gameCtx.rotate(sin(game.clock * 3) * 0.08);
  gameCtx.fillStyle = '#2d8a66';
  gameCtx.beginPath();
  gameCtx.moveTo(-40, 6);
  gameCtx.quadraticCurveTo(0, -34, 40, 6);
  gameCtx.quadraticCurveTo(0, -8, -40, 6);
  gameCtx.fill();
  gameCtx.fillStyle = '#6fce7f';
  gameCtx.beginPath();
  gameCtx.moveTo(-38, 4);
  gameCtx.quadraticCurveTo(0, -32, 30, -2);
  gameCtx.quadraticCurveTo(0, -16, -38, 4);
  gameCtx.fill();
  strokeLine(gameCtx, [0, -10, 0, 10], 3, '#2d8a66');
  gameCtx.restore();
}

/**
 * Draws the baby in the air, and an arrow if it is above the screen.
 * @param {number} top
 */
function drawFlyingBaby(top) {
  if (game.baby.isGliding) {
    drawLeafGlider(game.baby);
  }
  if (game.baby.vineIndex >= 0) {
    const cosAngle = cos(game.baby.swingAngle);
    const sinAngle = sin(game.baby.swingAngle);
    drawPrimate(
        gameCtx, game.level.kind, game.baby.x + sinAngle * 28,
        game.baby.y + cosAngle * 28 + 4, {
          time: game.clock,
          pose: 'hang',
          rotation: -game.baby.swingAngle,
        });
  } else {
    drawPrimate(gameCtx, game.level.kind, game.baby.x, game.baby.y - 4, {
      time: game.clock,
      pose: game.baby.isGliding ? 'hang' : 'fly',
      rotation: game.baby.rotation,
    });
  }
  if (game.baby.y < top - 10) {
    gameCtx.fillStyle = '#fff';
    gameCtx.beginPath();
    gameCtx.moveTo(game.baby.x, top + 62);
    gameCtx.lineTo(game.baby.x - 9, top + 78);
    gameCtx.lineTo(game.baby.x + 9, top + 78);
    gameCtx.fill();
  }
}

/**
 * Draws the baby after a fall: it sits up, then hops back to the elephant.
 * @param {{x: number, y: number}} perch
 */
function drawDroppedBaby(perch) {
  if (game.modeTime < 0.55) {
    drawPrimate(
        gameCtx, game.level.kind, game.landedAt.x, game.landedAt.y - 4, {
          time: game.clock,
          isDizzy: 1,
          pose: 'sit',
          rotation: sin(game.modeTime * 18) * 0.15,
        });
  } else {
    const progress = clamp((game.modeTime - 0.55) / 0.55, 0, 1);
    drawPrimate(
        gameCtx, game.level.kind, lerp(game.landedAt.x, perch.x, progress),
        lerp(game.landedAt.y, perch.y, progress) - sin(progress * Math.PI) * 60,
        {
          time: game.clock,
          pose: 'joy',
          isJoyful: 1,
        });
  }
}

/**
 * Draws the baby in the trunk of an elephant.
 * @param {{x: number, y: number}} heldAt
 */
function drawHeldBaby(heldAt) {
  const progress = game.mode === 'caught' || game.mode === 'relay' ?
      clamp(game.modeTime / 0.18, 0, 1) :
      1;
  const isJoyful = game.mode === 'caught' || game.mode === 'win';
  drawPrimate(
      gameCtx, game.level.kind,
      game.landedAt && progress < 1 ?
          lerp(game.landedAt.x, heldAt.x, progress) :
          heldAt.x,
      game.landedAt && progress < 1 ?
          lerp(game.landedAt.y, heldAt.y, progress) :
          heldAt.y,
      {
        time: game.clock,
        pose: isJoyful ? 'joy' : 'sit',
        isJoyful: isJoyful || game.mode === 'relay',
      });
}

/**
 * Draws the baby.
 * @param {number} top
 * @param {?{x: number, y: number}} heldAt
 */
export function drawBaby(top, heldAt) {
  if (game.mode === 'fly') {
    drawFlyingBaby(top);
  } else if (game.mode === 'drop') {
    drawDroppedBaby(heldAt);
  } else if (heldAt) {
    drawHeldBaby(heldAt);
  }
}
