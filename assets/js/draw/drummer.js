/**
 * @fileoverview The elephant who plays the drums in the orchestra.
 */

import {getBeat, hasMusicStarted} from '../audio.js';
import {lerp, sin} from '../math.js';
import {reducedMotion} from '../page.js';

import {ELEPHANT_COLORS} from './elephant.js';
import {drawHat, GREEN_HAT} from './hat.js';
import {drawStar, fillCircle, fillEllipse, strokeLine} from './shapes.js';

/** When the drums are hit, in sixteenths of a bar. */
const SNARE_HITS = [4, 9, 12, 15];
const KICK_HITS = [0, 7, 10];
const HI_HAT_HITS = [0, 2, 4, 6, 8, 10, 12, 14];
const TICK_HITS = [0, 4, 8, 12];

/**
 * How far each part of the drum kit and the drummer has moved at a beat.
 * @param {number} beat
 * @return {!Object<string, number>}
 */
function getDrumMotion(beat) {
  const sixteenth = beat * 4 % 16;
  const bar = Math.floor(beat / 4) % 32;
  const isBeatPlaying = !hasMusicStarted() || bar >= 8 && bar < 24;
  const getNearestHit = (hits) => Math.min(...hits.map((hit) => {
    const distance = ((sixteenth - hit) % 16 + 16) % 16;
    return Math.min(distance, 16 - distance);
  }));
  const getTimeSinceHit = (hits) =>
      Math.min(...hits.map((hit) => ((sixteenth - hit) % 16 + 16) % 16));
  const getStickLift = (hits) =>
      reducedMotion ? 0.4 : Math.min(1, getNearestHit(hits) / 1.6);
  const snareLift = isBeatPlaying ? getStickLift(SNARE_HITS) : 0.55;
  const hatLift = getStickLift(isBeatPlaying ? HI_HAT_HITS : TICK_HITS) * 0.8;
  const crashLift = isBeatPlaying ? getStickLift([0]) : 1;
  const thump = isBeatPlaying && !reducedMotion ?
      Math.max(0, 1 - getTimeSinceHit(KICK_HITS) / 1.8) :
      0;
  const hatShake = reducedMotion ?
      0 :
      Math.max(
          0, 1 - getTimeSinceHit(isBeatPlaying ? HI_HAT_HITS : TICK_HITS) / 2) *
          sin(sixteenth * 9) * 0.12;
  const crashTilt = isBeatPlaying && !reducedMotion ?
      Math.max(0, 1 - getTimeSinceHit([0]) / 5) * sin(sixteenth * 7) * 0.22 :
      0;

  return {snareLift, hatLift, crashLift, thump, hatShake, crashTilt};
}

/**
 * Draws the crash cymbal, which stands behind the drummer.
 * @param {!CanvasRenderingContext2D} ctx
 * @param {number} tilt
 */
function drawCrashCymbal(ctx, tilt) {
  strokeLine(ctx, [36, 0, 45, -62], 2.2, '#8a8499');
  ctx.save();
  ctx.translate(45, -64);
  ctx.rotate(-0.18 + tilt);
  fillEllipse(ctx, 0, 0, 14, 3.2, '#c98a1c');
  fillEllipse(ctx, 0, -0.9, 13.5, 2.6, '#ffd23f');
  fillEllipse(ctx, 0, -2.3, 3, 1.6, '#fff0b0');
  ctx.restore();
}

/**
 * Draws the body and the head of the drummer.
 * @param {!CanvasRenderingContext2D} ctx
 * @param {number} thump
 * @param {boolean} isJoyful
 */
function drawDrummerBody(ctx, thump, isJoyful) {
  const [base, dark, light] = ELEPHANT_COLORS[2];
  const flap = thump * 3;
  fillEllipse(ctx, 0, -20, 17, 17, dark);
  fillEllipse(ctx, 0, -21, 16, 16, base);
  for (const side of [-1, 1]) {
    fillEllipse(ctx, side * (20 + flap), -43, 13, 16, dark, side * 0.15);
    fillEllipse(ctx, side * (20 + flap), -44, 12.2, 15.2, base, side * 0.15);
    fillEllipse(ctx, side * (20 + flap), -43, 8, 10.5, '#f4a9b8', side * 0.15);
  }
  fillEllipse(ctx, 0, -43, 18, 17, dark);
  fillEllipse(ctx, 0, -44, 17.5, 16.3, base);
  fillEllipse(ctx, -5, -51, 7, 4, light + 'aa', -0.3);
  for (const side of [-1, 1]) {
    if (isJoyful || thump > 0.75) {
      strokeLine(
          ctx, [side * 7 - 3, -45, side * 7, -48.5, side * 7 + 3, -45], 2.2,
          '#2a1a38');
    } else {
      fillEllipse(ctx, side * 7, -46, 2.9, 3.6, '#2a1a38');
      fillCircle(ctx, side * 7 + 1, -47.3, 1.1, '#fff');
    }
    fillEllipse(ctx, side * 12, -39, 3.2, 2.2, '#ff8fa377');
  }
  drawHat(ctx, 0, -57, 13, GREEN_HAT);
}

/**
 * Draws the trunk, which swings up to the crash cymbal on the first beat of
 * each bar.
 * @param {!CanvasRenderingContext2D} ctx
 * @param {number} crashLift
 */
function drawDrummerTrunk(ctx, crashLift) {
  const [base, dark] = ELEPHANT_COLORS[2];
  const trunkX = lerp(29, 21, crashLift);
  const trunkY = lerp(-61, -72, crashLift);
  ctx.lineCap = 'round';
  for (const [width, color] of [[8.5, dark], [6.5, base]]) {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(0, -39);
    ctx.bezierCurveTo(1, -24, 20, -26, 20, -40);
    ctx.quadraticCurveTo(20, -50, trunkX, trunkY);
    ctx.stroke();
  }
  strokeLine(
      ctx,
      [
        trunkX - 4, trunkY + 1, lerp(41, 35, crashLift),
        lerp(-65.5, -87, crashLift)
      ],
      2.6, '#fff3d9');
}

/**
 * Draws the bass drum, the snare drum, and the hi-hat.
 * @param {!CanvasRenderingContext2D} ctx
 * @param {number} thump
 * @param {number} hatShake
 */
function drawDrums(ctx, thump, hatShake) {
  for (const side of [-1, 1]) {
    strokeLine(ctx, [side * 13, -3, side * 18, 1], 2.2, '#8a8499');
  }
  fillEllipse(ctx, 0, -12, 15 + thump, 14.5 + thump, '#a91c33');
  fillEllipse(ctx, 0, -12, 13.6 + thump, 13.1 + thump, '#ffd23f');
  fillEllipse(ctx, 0, -12, 12 + thump, 11.6 + thump, '#fff8ec');
  drawStar(ctx, 0, -12, 5.5 + thump * 1.5, '#d8293f');
  ctx.save();
  ctx.translate(-6, 0);
  strokeLine(ctx, [-24, -10, -28, 1], 2, '#8a8499');
  strokeLine(ctx, [-24, -10, -19, 1], 2, '#8a8499');
  ctx.fillStyle = '#d8293f';
  ctx.fillRect(-34, -20, 20, 10);
  fillEllipse(ctx, -24, -10, 10, 2.6, '#a91c33');
  fillEllipse(ctx, -24, -20, 10, 2.8, '#ffd23f');
  fillEllipse(ctx, -24, -20.3, 8.6, 2.1, '#fff8ec');
  ctx.restore();
  strokeLine(ctx, [30, 1, 30, -23], 2, '#8a8499');
  ctx.save();
  ctx.translate(30, -24);
  ctx.rotate(hatShake);
  fillEllipse(ctx, 0, 1.6, 9.5, 2.2, '#c98a1c');
  fillEllipse(ctx, 0, 0, 9.5, 2.2, '#ffd23f');
  ctx.restore();
}

/**
 * Draws a front foot with a stick in it.
 * @param {!CanvasRenderingContext2D} ctx
 * @param {number} nod
 * @param {number} side
 * @param {number} handX
 * @param {number} handY
 * @param {number} stickX
 * @param {number} stickY
 */
function drawDrummerFoot(ctx, nod, side, handX, handY, stickX, stickY) {
  const [base, dark] = ELEPHANT_COLORS[2];
  strokeLine(ctx, [side * 12, -28 - nod, handX, handY], 8.5, dark);
  strokeLine(ctx, [side * 12, -28.5 - nod, handX, handY - 0.5], 6.5, base);
  strokeLine(
      ctx, [handX - side * 2, handY + 1, stickX, stickY], 2.6, '#fff3d9');
  fillCircle(ctx, stickX, stickY, 1.7, '#fff');
  for (const toe of [-1.8, 1.8]) {
    fillEllipse(ctx, handX + toe, handY + 2.2, 1.2, 1, '#fff6e8');
  }
}

/**
 * Draws the drummer: a baby elephant with a stick in each front foot and one
 * in its trunk. It plays the hits in music.mp3, and just ticks the cymbal
 * while the beat rests.
 * @param {!CanvasRenderingContext2D} ctx
 * @param {number} x
 * @param {number} y
 * @param {number} scale
 * @param {boolean} isJoyful
 */
export function drawDrummer(ctx, x, y, scale, isJoyful) {
  const beat = getBeat();
  const {snareLift, hatLift, crashLift, thump, hatShake, crashTilt} =
      getDrumMotion(beat);
  const nod = reducedMotion ? 0 : Math.abs(sin(beat * Math.PI)) * 2.2;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  drawCrashCymbal(ctx, crashTilt);
  ctx.save();
  ctx.translate(0, -nod);
  drawDrummerBody(ctx, thump, isJoyful);
  drawDrummerTrunk(ctx, crashLift);
  ctx.restore();
  drawDrums(ctx, thump, hatShake);

  drawDrummerFoot(
      ctx, nod, -1, -20, lerp(-28, -39, snareLift), lerp(-32, -35, snareLift),
      lerp(-21.5, -53, snareLift));
  drawDrummerFoot(
      ctx, nod, 1, 20, lerp(-30, -36, hatLift), lerp(32, 35, hatLift),
      lerp(-25.5, -45, hatLift));
  ctx.restore();
}
