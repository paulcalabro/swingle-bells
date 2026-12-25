/**
 * @fileoverview Puts a whole frame of the game together.
 */

import {getTossStart, getTossVelocity} from '../gameplay.js';
import {BELL_DATA, GROUND_Y, WORLD_WIDTH} from '../levels.js';
import {clamp, cos, lerp, randomBetween, sin} from '../math.js';
import {gameCtx, reducedMotion} from '../page.js';
import {elephantAt, getLedge, getTrunkTip, GRAVITY, MAX_TOSS_SPEED} from '../physics.js';
import {save} from '../progress.js';
import {game, view} from '../state.js';

import {drawClown, drawClownLeg, drawPeanut, PEANUT_TIMES} from './clown.js';
import {drawElephant} from './elephant.js';
import {drawBamboo, drawBranch, drawMushroom, drawSpout, drawVine} from './obstacles.js';
import {drawOrchestra} from './orchestra.js';
import {drawPrimate} from './primate.js';
import {drawSantaRide} from './santa.js';
import {drawFireflies, drawLights} from './scenery.js';
import {drawBell, drawHeart, drawLeaf, drawStar, fillCircle, strokeLine} from './shapes.js';
import {drawFlakes, snowLevel} from './snow.js';
import {drawTree, TREE_SCALE} from './tree.js';

/**
 * Draws the whole game.
 */
export function drawFrame() {
  gameCtx.setTransform(1, 0, 0, 1, 0, 0);
  if (game.backdrop) {
    gameCtx.drawImage(game.backdrop, 0, 0);
  }
  const shakeSize = game.shakeTime * 10;
  gameCtx.setTransform(
      view.pixelRatio * view.scale, 0, 0, view.pixelRatio * view.scale,
      view.pixelRatio * (view.offsetX + randomBetween(-shakeSize, shakeSize)),
      view.pixelRatio * (view.offsetY + randomBetween(-shakeSize, shakeSize)));
  const left = -view.offsetX / view.scale;
  const right = (view.width - view.offsetX) / view.scale;
  const top = -view.offsetY / view.scale;
  drawFlakes(
      gameCtx, 0, left, right, top, (view.height - view.offsetY) / view.scale);
  if (game.mode === 'home') {
    drawLights(
        gameCtx, left - 10, top + 20, 210, Math.max(top + 6, -30), 26,
        Math.round((210 - left) / 26));
    drawLights(
        gameCtx, 210, Math.max(top + 6, -30), right + 10, top + 20, 26,
        Math.round((right - 210) / 26));
    drawSantaRide(gameCtx, left, right);
    gameCtx.save();
    gameCtx.translate(210, GROUND_Y);
    gameCtx.scale(TREE_SCALE, TREE_SCALE);
    gameCtx.translate(-210, -GROUND_Y);
    drawTree(gameCtx);
    gameCtx.restore();
    const allDone = save.n >= 15;
    const drawPair = (x, facing, hasPrimate, options, timeOffset) => {
      gameCtx.save();
      gameCtx.translate(x, GROUND_Y + 4);
      gameCtx.scale(0.78, 0.78);
      if (hasPrimate) {
        drawPrimate(gameCtx, hasPrimate, -facing * 20, -94, {
          time: game.clock + timeOffset,
          pose: 'joy',
          isJoyful: allDone,
          scale: 0.95,
        });
      } else {
        drawClown(gameCtx, -30, -60, 1, {
          time: game.clock,
          mood: allDone ? 'joy' : '',
        });
      }
      drawElephant(gameCtx, 0, 0, facing, {
        ...options,
        time: game.clock + timeOffset,
        isJoyful: allDone,
        tip: {
          x: 52,
          y: -74 + sin(game.clock * 2 + timeOffset) * 4,
        },
      });
      if (!hasPrimate) {
        drawClownLeg(gameCtx, -30, -60, 1);
      }
      gameCtx.restore();
    };
    drawPair(
        42, 1, 0, {
          colorIndex: 0,
          hasRedHat: 1,
        },
        0);
    drawPair(
        378, -1, 1, {
          colorIndex: 1,
          scarf: '#1b8168',
        },
        1);
    drawPrimate(gameCtx, 0, 102, GROUND_Y - 20, {
      time: game.clock,
      scale: 0.78,
      isJoyful: allDone,
    });
    drawPrimate(gameCtx, 2, 144, GROUND_Y - 24, {
      time: game.clock + 3,
      scale: 0.86,
      isJoyful: allDone,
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
    drawOrchestra(left, right);
    drawFlakes(
        gameCtx, 1, left, right, top,
        (view.height - view.offsetY) / view.scale);
    return;
  }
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
   []).forEach((mushroom) => drawMushroom(gameCtx, mushroom));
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

  // Guide arc after a few drops
  const velocity = getTossVelocity();
  if (game.mode === 'aim' && game.dropCount >= 4 &&
      BELL_DATA[game.levelIndex]) {
    const hint = BELL_DATA[game.levelIndex].tosses[game.tosserIndex];
    if (hint) {
      drawTossArc(hint[0], hint[1], 0.62, '#ffd23f');
    }
  }
  if (game.mode === 'aim' && velocity) {
    drawTossArc(
        velocity.x, velocity.y, game.levelIndex < 3 ? 0.75 : 0.6, '#fff');
  }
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
  if (game.mode === 'fly') {
    game.trail.forEach(
        (point, index) => fillCircle(
            gameCtx, point[0], point[1], 1 + index * 0.12, '#ffffff66'));
  }
  let heldAt = null;
  let peanutAt = null;
  game.level.elephants.forEach((data, index) => {
    const elephant = elephantAt(game.level, index, game.clock);
    const isGoal = index === game.level.elephants.length - 1;
    const tip = {
      x: 56,
      y: -86,
    };
    const options = {
      tip,
      time: game.clock + index,
      colorIndex: index % 2,
      hasRedHat: isGoal,
      isWalking: isGoal && game.level.sway,
      scarf: isGoal ? '#1b8168' : '#d8293f',
    };
    const holdsBaby = index === game.tosserIndex &&
        (game.mode === 'aim' || game.mode === 'relay' ||
         game.mode === 'caught' || game.mode === 'win' || game.mode === 'drop');
    if (index === game.tosserIndex && game.mode === 'aim' && velocity) {
      const follow = velocity.power * 30 / MAX_TOSS_SPEED / velocity.power;
      tip.x -= velocity.x * follow * data[2];
      tip.y -= velocity.y * follow;
      options.flap = velocity.power * 0.5;
    }
    if (index === game.tosserIndex && game.mode === 'fly' &&
        game.modeTime < 0.35) {
      const swing = sin(game.modeTime / 0.35 * Math.PI);
      tip.x += swing * 12 * Math.sign(game.baby.vx || 1) * data[2];
      tip.y -= swing * 18;
      options.flap = -swing * 0.7;
    }
    if (index > game.tosserIndex && game.mode === 'fly') {
      const target = getTrunkTip(elephant);
      const distance =
          Math.hypot(game.baby.x - target.x, game.baby.y - target.y);
      if (distance < 110) {
        const stretch = (1 - distance / 110) * 0.5;
        tip.x += (game.baby.x - target.x) * stretch * data[2];
        tip.y += (game.baby.y - target.y) * stretch;
      }
    }
    if (index > game.tosserIndex && game.mode === 'aim') {
      tip.y += sin(game.clock * 4) * 4;
      tip.x += cos(game.clock * 4) * 4;
    }
    if (holdsBaby &&
        (game.mode === 'caught' || game.mode === 'win' ||
         game.mode === 'relay')) {
      options.isJoyful = 1;
      tip.y -= Math.abs(sin(game.modeTime * 7)) * 10 *
          (game.mode === 'relay' ? 0 : 1);
      options.flap = sin(game.modeTime * 14) * 0.3;
    }
    const hasRider =
        index === Math.min(game.tosserIndex, game.level.elephants.length - 2);
    const seatX = elephant.x - data[2] * 30;
    const seatY = elephant.y - 60;
    if (hasRider && (game.mode === 'caught' || game.mode === 'win')) {
      const winTime = game.mode === 'win' ? 9 : game.modeTime;
      const eaten = clamp(
          (winTime - PEANUT_TIMES[1]) / (PEANUT_TIMES[2] - PEANUT_TIMES[1]), 0,
          1);
      const returned = clamp((winTime - PEANUT_TIMES[2] - 0.15) / 0.3, 0, 1);
      const curl = eaten * (1 - returned);
      tip.x = lerp(56, 40, curl);
      tip.y = lerp(-86, -46, curl) - (winTime < PEANUT_TIMES[1] ? 6 : 0);
      options.isJoyful = eaten > 0;
      const handX = elephant.x - data[2] * 11;
      const handY = elephant.y - 98;
      const catchX = elephant.x + tip.x * data[2];
      const catchY = elephant.y + tip.y - 6;
      const flight = clamp(
          (winTime - PEANUT_TIMES[0]) / (PEANUT_TIMES[1] - PEANUT_TIMES[0]), 0,
          1);
      if (eaten < 1) {
        peanutAt = [
          lerp(handX, catchX, flight),
          lerp(handY, catchY, flight) - sin(flight * Math.PI) * 48, flight * 7
        ];
      }
    }
    if (hasRider) {
      drawClown(gameCtx, seatX, seatY, data[2], {
        time: game.clock,
        pull: game.mode === 'aim' && velocity ? velocity.power : 0,
        mood: game.mode === 'fly' ?
            game.modeTime < 0.9 || game.baby.vineIndex >= 0 ? 'whee' : '' :
            game.mode === 'drop' && game.modeTime < 0.8 ? 'oops' :
            game.mode === 'caught' || game.mode === 'win' ||
                game.mode === 'relay' ?
                                                          'joy' :
                                                          '',
      });
    }
    drawElephant(gameCtx, elephant.x, elephant.y, data[2], options);
    if (hasRider) {
      drawClownLeg(gameCtx, seatX, seatY, data[2]);
    }
    if (holdsBaby) {
      heldAt = {
        x: elephant.x + tip.x * data[2],
        y: elephant.y + tip.y - 13,
      };
    }
  });
  if (game.mode === 'aim' || game.mode === 'fly' || game.mode === 'drop' ||
      game.mode === 'relay') {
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
  if (peanutAt) {
    drawPeanut(gameCtx, ...peanutAt, 1.05);
  }
  if (game.mode === 'fly') {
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
  } else if (game.mode === 'drop') {
    const perch = heldAt;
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
          lerp(game.landedAt.y, perch.y, progress) -
              sin(progress * Math.PI) * 60,
          {
            time: game.clock,
            pose: 'joy',
            isJoyful: 1,
          });
    }
  } else if (heldAt) {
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
  drawOrchestra(left, right);
  drawFlakes(
      gameCtx, 1, left, right, top, (view.height - view.offsetY) / view.scale);
  if (!snowLevel && game.level.kind > 1) {
    drawFireflies(left, right);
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
