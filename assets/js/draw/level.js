/**
 * @fileoverview A level: what stands in it, the bells, the aim, and the actors.
 */

import {getTossStart, getTossVelocity} from '../gameplay.js';
import {BELL_DATA, GROUND_Y, WORLD_WIDTH} from '../levels.js';
import {clamp, sin} from '../math.js';
import {gameCtx, reducedMotion} from '../page.js';
import {elephantAt, getLedge, GRAVITY} from '../physics.js';
import {game} from '../state.js';

import {drawBaby, drawElephants, drawFlyingPeanut} from './actors.js';
import {drawElephant} from './elephant.js';
import {drawBamboo, drawBranch, drawMushroom, drawSpout, drawVine} from './obstacles.js';
import {drawLights} from './scenery.js';
import {drawBell, drawHeart, drawLeaf, drawStar, fillCircle} from './shapes.js';

/**
 * Draws the lights and everything that stands or hangs in the level.
 * @param {number} top
 */
function drawObstacles(top) {
  drawLights(
      gameCtx, 0, Math.max(top + 66, 18), WORLD_WIDTH, Math.max(top + 66, 18),
      20, 14);
  (game.level.vines ||
   []).forEach((vine, index) => drawVine(gameCtx, vine, index));
  (game.level.branches || []).forEach((line) => drawBranch(gameCtx, line));
  game.level.elephants.forEach(
      (data, index) => data[1] < GROUND_Y &&
          drawBranch(gameCtx, getLedge(game.level, index)));
  (game.level.bamboo ||
   []).forEach((stalk, index) => drawBamboo(gameCtx, stalk, index));
  (game.level.mushrooms ||
   []).forEach((mushroom, index) => drawMushroom(gameCtx, mushroom, index));
  for (const spout of game.level.spouts || []) {
    drawElephant(gameCtx, spout[0] - 52, spout[1], 1, {
      time: game.clock,
      colorIndex: 2,
      scarf: '#ffd23f',
      tip: {
        x: 52,
        y: -86,
      },
    });
    drawSpout(gameCtx, spout);
  }
}

/**
 * Draws the dots that show where a toss would go.
 * @param {number} vx
 * @param {number} vy
 * @param {number} duration
 * @param {string} color
 */
function drawTossArc(vx, vy, duration, color) {
  const start = getTossStart();
  for (let time = 0.05; time < duration; time += 0.045) {
    const fade = 1 - time / duration;
    gameCtx.globalAlpha = 0.25 + fade * 0.75;
    fillCircle(
        gameCtx, start.x + vx * time,
        start.y + vy * time + GRAVITY * time * time / 2, 2 + fade * 3.5, color);
  }
  gameCtx.globalAlpha = 1;
}

/**
 * Draws the toss being aimed, and a hint after a few drops.
 */
function drawAim() {
  if (game.mode !== 'aim') {
    return;
  }
  const velocity = getTossVelocity();
  if (game.dropCount >= 4 && BELL_DATA[game.levelIndex]) {
    const hint = BELL_DATA[game.levelIndex].tosses[game.tosserIndex];
    if (hint) {
      drawTossArc(hint[0], hint[1], 0.62, '#ffd23f');
    }
  }
  if (velocity) {
    drawTossArc(
        velocity.x, velocity.y, game.levelIndex < 3 ? 0.75 : 0.6, '#fff');
  }
}

/**
 * Draws the bells.
 */
function drawBells() {
  for (const bell of game.bells) {
    const bob = reducedMotion ? 0 : sin(game.clock * 2.5 + bell.x) * 3;
    if (bell.isRung) {
      drawStar(gameCtx, bell.x, bell.y, 4, '#ffffff55');
      continue;
    }
    fillCircle(gameCtx, bell.x, bell.y + bob, 23, '#ffe27a44');
    drawBell(
        gameCtx, bell.x, bell.y + bob, 14, 0,
        reducedMotion ? 0 : sin(game.clock * 3 + bell.x) * 0.22);
  }
}

/**
 * Draws the dots behind a baby in the air.
 */
function drawTrail() {
  if (game.mode === 'fly') {
    game.trail.forEach(
        (point, index) => fillCircle(
            gameCtx, point[0], point[1], 1 + index * 0.12, '#ffffff66'));
  }
}

/**
 * Draws the arrow over the elephant to aim for.
 */
function drawGoalArrow() {
  const elephant =
      elephantAt(game.level, game.level.elephants.length - 1, game.clock);
  const y = elephant.y - 134 +
      (reducedMotion ? 0 : Math.abs(sin(game.clock * 3)) * -7);
  const x = elephant.x + elephant.facing * 14;
  for (const [outline, color] of [[3, '#7a3d00'], [0, '#ffd23f']]) {
    gameCtx.strokeStyle = color;
    gameCtx.fillStyle = color;
    gameCtx.lineWidth = 4 + outline;
    gameCtx.lineJoin = 'round';
    gameCtx.beginPath();
    gameCtx.moveTo(x, y + 12);
    gameCtx.lineTo(x - 11, y);
    gameCtx.lineTo(x - 4.5, y);
    gameCtx.lineTo(x - 4.5, y - 12);
    gameCtx.lineTo(x + 4.5, y - 12);
    gameCtx.lineTo(x + 4.5, y);
    gameCtx.lineTo(x + 11, y);
    gameCtx.closePath();
    gameCtx.stroke();
    gameCtx.fill();
  }
}

/**
 * Draws the leaves, hearts, and dots that fly about.
 */
function drawParticles() {
  for (const particle of game.particles) {
    gameCtx.globalAlpha = clamp(particle.life * 2, 0, 1);
    if (particle.shape === 2) {
      drawHeart(gameCtx, particle.x, particle.y, 7, particle.color);
    } else if (particle.shape === 1) {
      drawLeaf(
          gameCtx, particle.x, particle.y, 11, particle.angle, particle.color,
          0.4);
    } else {
      fillCircle(gameCtx, particle.x, particle.y, 3.5, particle.color);
    }
    gameCtx.globalAlpha = 1;
  }
}

/**
 * Draws the level being played.
 * @param {number} top
 */
export function drawLevel(top) {
  drawObstacles(top);
  drawAim();
  drawBells();
  drawTrail();
  const {heldAt, peanutAt} = drawElephants();
  if (game.mode !== 'caught' && game.mode !== 'win') {
    drawGoalArrow();
  }
  if (peanutAt) {
    drawFlyingPeanut(peanutAt);
  }
  drawBaby(top, heldAt);
  drawParticles();
}
