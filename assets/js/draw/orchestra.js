/**
 * @fileoverview The maestro and the orchestra. They keep time with the music
 * when it plays, and with the clock when it does not.
 */

import {getBeat} from '../audio.js';
import {GORILLA, GROUND_Y, LEMUR, ORANGUTAN, TAMARIN} from '../levels.js';
import {cos, lerp, sin, TAU} from '../math.js';
import {gameCtx, reducedMotion} from '../page.js';
import {isEveryLevelDone} from '../progress.js';
import {game, view} from '../state.js';

import {drawClown} from './clown.js';
import {drawDrummer} from './drummer.js';
import {drawHat, RED_HAT} from './hat.js';
import {drawPrimate} from './primate.js';
import {drawBell, drawStar, fillCircle, fillEllipse, strokeLine} from './shapes.js';

/** Where the baton points on beats 1 to 4: down, across, out and up. */
const BATON_POINTS = [[20, -22], [6, -40], [36, -42], [22, -66]];

const MAESTRO_COAT = '#23202e';
const MAESTRO_SKIN = '#f2c9a8';

/**
 * How wide the maestro's gestures are at a beat.
 * @param {number} beat
 * @return {number}
 */
function getEnergy(beat) {
  return beat % 128 >= 64 && beat % 128 < 96 ? 1.15 : 1;
}

/**
 * Where the hand with the baton is at a beat.
 * @param {number} beat
 * @param {boolean} isJoyful
 * @return {{x: number, y: number}}
 */
function getBatonHand(beat, isJoyful) {
  const beatIndex = Math.floor(beat) % 4;
  const beatProgress = beat % 1;
  const eased = 1 - (1 - Math.min(1, beatProgress * 1.5)) ** 3;
  const fromPoint = BATON_POINTS[(beatIndex + 3) % 4];
  const toPoint = BATON_POINTS[beatIndex];
  const energy = getEnergy(beat);
  const handX =
      (isJoyful ? 26 : lerp(fromPoint[0], toPoint[0], eased)) * energy;
  const handY = isJoyful ?
      -72 + sin(game.clock * 12) * 3 :
      lerp(fromPoint[1], toPoint[1], eased) - sin(eased * Math.PI) * 5;

  return {x: handX, y: handY};
}

/**
 * Draws the podium, and the legs of the maestro on it.
 * @param {!CanvasRenderingContext2D} ctx
 */
function drawPodium(ctx) {
  ctx.fillStyle = '#6b2f2a';
  ctx.beginPath();
  ctx.roundRect(-21, -8, 42, 10, 3);
  ctx.fill();
  ctx.fillStyle = '#a4513f';
  ctx.beginPath();
  ctx.roundRect(-21, -8, 42, 4, 2);
  ctx.fill();
  strokeLine(ctx, [-5, -26, -6, -11], 7.5, MAESTRO_COAT);
  strokeLine(ctx, [5, -26, 6, -11], 7.5, MAESTRO_COAT);
  fillEllipse(ctx, -4, -9, 6, 3, '#0f0d15');
  fillEllipse(ctx, 8, -9, 6, 3, '#0f0d15');
}

/**
 * Draws the tailcoat, the shirt, and the bow tie.
 * @param {!CanvasRenderingContext2D} ctx
 */
function drawMaestroCoat(ctx) {
  ctx.fillStyle = MAESTRO_COAT;
  ctx.beginPath();
  ctx.moveTo(-10, -34);
  ctx.quadraticCurveTo(-19, -20, -17, -10);
  ctx.lineTo(-6, -22);
  ctx.lineTo(2, -22);
  ctx.fill();
  ctx.beginPath();
  ctx.roundRect(-12, -51, 24, 31, [9, 9, 6, 6]);
  ctx.fill();
  ctx.fillStyle = '#fffaf0';
  ctx.beginPath();
  ctx.moveTo(-3, -51);
  ctx.lineTo(9, -51);
  ctx.lineTo(4, -29);
  ctx.fill();
  strokeLine(ctx, [-4, -50, 3, -29], 2.5, '#3d394f');
  ctx.fillStyle = '#d8293f';
  ctx.beginPath();
  ctx.moveTo(3, -49);
  ctx.lineTo(-3, -53);
  ctx.lineTo(-3, -45);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(3, -49);
  ctx.lineTo(9, -53);
  ctx.lineTo(9, -45);
  ctx.fill();
}

/**
 * Draws the bald head, the stubble, and the round glasses.
 * @param {!CanvasRenderingContext2D} ctx
 * @param {number} angle
 * @param {boolean} isSmiling
 */
function drawMaestroHead(ctx, angle, isSmiling) {
  ctx.save();
  ctx.translate(1, -64);
  ctx.rotate(angle);
  fillEllipse(ctx, -10, 1, 3, 4, '#dba985');
  fillEllipse(ctx, 0, 0, 11.5, 13, MAESTRO_SKIN);
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(0, 0, 11.5, 13, 0, 0, TAU);
  ctx.clip();
  fillEllipse(ctx, 2, 12, 11, 8.5, '#8b6f6255');
  ctx.restore();
  fillEllipse(ctx, -3, -8, 5, 2.8, '#ffffff66', -0.4);
  for (const lensX of [-1.5, 7]) {
    fillCircle(ctx, lensX, -1, 4.6, '#ffffffaa');
    ctx.strokeStyle = '#1a1622';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(lensX, -1, 4.6, 0, TAU);
    ctx.stroke();
    if (isSmiling) {
      strokeLine(
          ctx, [lensX - 2, -0.5, lensX, -2.5, lensX + 2, -0.5], 1.5, '#1a1622');
    } else {
      fillEllipse(ctx, lensX + 0.7, -1, 1.5, 2, '#1a1622');
    }
  }
  strokeLine(ctx, [-6, -1.5, -10, -2], 1.6, '#1a1622');
  strokeLine(ctx, [4, 3, 5, 4.5, 3.5, 5], 1.3, '#c48f6c');
  strokeLine(ctx, [0, 7.5, 3, 9.5, 6, 7.5], 1.5, '#7a2434');
  drawHat(ctx, 0, -9, 11.5, RED_HAT);
  ctx.restore();
}

/**
 * Draws the arm that holds the baton.
 * @param {!CanvasRenderingContext2D} ctx
 * @param {number} handX
 * @param {number} handY
 */
function drawBatonArm(ctx, handX, handY) {
  const elbowX = (9 + handX) / 2 + 3;
  const elbowY = (-46 + handY) / 2 + 7;
  strokeLine(ctx, [9, -46, elbowX, elbowY, handX, handY], 7, MAESTRO_COAT);
  strokeLine(
      ctx, [lerp(elbowX, handX, 0.86), lerp(elbowY, handY, 0.86), handX, handY],
      7, '#fffaf0');
  const batonAngle = Math.atan2(handY + 50, handX - 4) * 0.5 - 0.35;
  strokeLine(
      ctx,
      [
        handX - cos(batonAngle) * 3, handY - sin(batonAngle) * 3,
        handX + cos(batonAngle) * 21, handY + sin(batonAngle) * 21
      ],
      2, '#fffaf0');
  fillCircle(ctx, handX, handY, 4.3, MAESTRO_SKIN);
}

/**
 * Draws the maestro, who conducts four beats to a bar.
 * @param {!CanvasRenderingContext2D} ctx
 * @param {number} x
 * @param {number} y
 * @param {number} scale
 * @param {boolean} isJoyful
 */
function drawMaestro(ctx, x, y, scale, isJoyful) {
  const beat = getBeat();
  const beatIndex = Math.floor(beat) % 4;
  const beatProgress = beat % 1;
  const energy = getEnergy(beat);
  const hand = getBatonHand(beat, isJoyful);
  const sway = reducedMotion ? 0 : sin(beat * Math.PI / 2) * 0.05;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  drawPodium(ctx);
  ctx.translate(0, -24);
  ctx.rotate(sway);
  ctx.translate(0, 24);
  drawMaestroCoat(ctx);

  // Far hand shapes the sound
  const farHandY = isJoyful ? -74 - sin(game.clock * 12) * 3 :
                              -46 + sin(beat * Math.PI / 2) * 8 * energy;
  strokeLine(ctx, [-9, -46, -20, -40, -23, farHandY], 7, MAESTRO_COAT);
  strokeLine(ctx, [-22.8, farHandY + 4, -23, farHandY + 1], 7, '#fffaf0');
  fillCircle(ctx, -23, farHandY - 2, 4.3, MAESTRO_SKIN);
  drawMaestroHead(
      ctx, -sway * 1.5 + (beatProgress < 0.25 ? 0.05 : 0),
      isJoyful || beatIndex === 3);
  drawBatonArm(ctx, hand.x, hand.y);
  ctx.restore();
}

/** The color of the balloon dog. */
const BALLOON_PINK = '#ff5fa2';

/**
 * Draws a balloon dog. x and y are the end of its tail, where it is blown up.
 * The scale (0 to 1) is how full it is.
 * @param {!CanvasRenderingContext2D} ctx
 * @param {number} x
 * @param {number} y
 * @param {number} scale
 * @param {number=} angle
 */
function drawBalloonDog(ctx, x, y, scale, angle = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(scale, scale);
  ctx.translate(19, 14);
  const drawBalloon = (centerX, centerY, radiusX, radiusY, tilt = 0) => {
    fillEllipse(ctx, centerX, centerY, radiusX, radiusY, '#d93a80', tilt);
    fillEllipse(
        ctx, centerX - 0.5, centerY - 0.7, radiusX - 0.9, radiusY - 0.9,
        BALLOON_PINK, tilt);
    fillEllipse(
        ctx, centerX - radiusX * 0.3, centerY - radiusY * 0.4, radiusX * 0.28,
        radiusY * 0.25, '#ffffffbb', tilt);
  };
  drawBalloon(-16, -8, 2.6, 6.5, -0.5);
  drawBalloon(-11, 7, 3.2, 6.5, 0.12);
  drawBalloon(-6, 8, 3.2, 6.5, -0.12);
  drawBalloon(6, 8, 3.2, 6.5, 0.12);
  drawBalloon(11, 7, 3.2, 6.5, -0.12);
  drawBalloon(0, 0, 12, 5);
  drawBalloon(13, -7, 3.2, 6, 0.35);
  drawBalloon(14, -17, 2.8, 6, -0.35);
  drawBalloon(20, -17, 2.8, 6, 0.25);
  drawBalloon(23, -11, 6.5, 3.9, 0.1);
  fillCircle(ctx, 30, -10.5, 1.5, '#d93a80');
  fillCircle(ctx, 22, -12.5, 1, '#24141f');
  ctx.restore();
}

/**
 * Draws the balloon dog being blown up, with a hand at each end.
 * @param {!CanvasRenderingContext2D} ctx
 * @param {number} lean
 * @param {number} fullness
 */
function drawPuffing(ctx, lean, fullness) {
  const mouthX = 5;
  const mouthY = -35 + lean;
  drawBalloonDog(ctx, mouthX, mouthY, fullness);
  strokeLine(ctx, [-10, -27, -14, -20, mouthX - 1, mouthY + 5], 6.5, '#5db9e0');
  fillCircle(ctx, mouthX, mouthY + 3, 4.3, '#fff');
  const handX = mouthX + 19 * fullness;
  const handY = mouthY + 20 * fullness;
  strokeLine(ctx, [11, -26, 16, -15, handX - 2, handY + 2], 6.5, '#5db9e0');
  fillCircle(ctx, handX, handY + 2, 4.3, '#fff');
}

/**
 * Draws the full balloon dog held up high.
 * @param {!CanvasRenderingContext2D} ctx
 * @param {number} progress
 */
function drawShowingOff(ctx, progress) {
  const lift = reducedMotion ? 1 : Math.min(1, progress * 4);
  const wobble = reducedMotion ? 0 : sin(game.clock * 14) * 0.08;
  const tailY = lerp(-35, -58, lift);
  drawBalloonDog(ctx, 9, tailY, 1, -0.25 * lift + wobble);
  strokeLine(ctx, [11, -26, 22, -28, 20, tailY + 17], 6.5, '#5db9e0');
  fillCircle(ctx, 20, tailY + 17, 4.3, '#fff');
  strokeLine(ctx, [-11, -26, -20, -28, -19, -42], 6.5, '#5db9e0');
  fillCircle(ctx, -19, -43, 4.3, '#fff');
}

/**
 * Draws the balloon dog whizzing away.
 * @param {!CanvasRenderingContext2D} ctx
 * @param {number} progress
 */
function drawBalloonEscape(ctx, progress) {
  const spin = progress * 13;
  const dogX = 9 + progress * 20 + sin(spin) * 13;
  const dogY = -58 - progress * 62 + cos(spin) * 9;
  for (let i = 1; i < 6; i++) {
    const earlier = Math.max(0, progress - i * 0.045);
    const puffAngle = earlier * 13;
    fillCircle(
        ctx, 9 + earlier * 20 + sin(puffAngle) * 13,
        -58 - earlier * 62 + cos(puffAngle) * 9, 3 - i * 0.4, '#ffffff88');
  }
  drawBalloonDog(ctx, dogX, dogY, Math.max(0.12, 1 - progress * 0.95), spin);
  for (const side of [-1, 1]) {
    strokeLine(
        ctx, [side * 11, -26, side * 21, -30, side * 18, -44], 6.5, '#5db9e0');
    fillCircle(ctx, side * 18, -45, 4.3, '#fff');
  }
}

/**
 * Draws the clown with the balloon dog. It takes eight beats: six puffs, one
 * to show it off, and one to let go and watch it whizz away.
 * @param {!CanvasRenderingContext2D} ctx
 * @param {number} x
 * @param {number} y
 * @param {number} scale
 * @param {boolean} isJoyful
 */
function drawBalloonClown(ctx, x, y, scale, isJoyful) {
  const beat = getBeat();
  const phase = reducedMotion || isJoyful ? 6 : Math.floor(beat) % 8;
  const progress = reducedMotion || isJoyful ? 0.5 : beat % 1;
  const inflation = 1 - (1 - Math.min(1, progress * 2.6)) ** 3;
  const isPuffing = phase < 6;
  const breath = isPuffing ? Math.max(0, 1 - progress * 1.7) : 0;
  const fullness = isPuffing ? 0.34 +
          0.66 *
              (phase + inflation +
               (inflation < 1 ? sin(inflation * Math.PI) * 0.35 : 0)) /
              6 :
                               1;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  for (const side of [-1, 1]) {
    strokeLine(ctx, [side * 5, -8, side * 8, -3], 8, '#3a86a8');
    fillEllipse(ctx, side * 10, -1, 8, 4.5, '#a91c33');
    fillEllipse(ctx, side * 10 - 0.5, -2, 7.4, 3.9, '#e8394d');
  }
  const lean = isPuffing && !reducedMotion ? -breath * 2 : 0;
  drawClown(ctx, 0, -13 + lean, 1, {
    time: game.clock,
    suit: '#5db9e0',
    hair: '#b45be0',
    holdsBalloon: 1,
    breath: isPuffing ? breath : null,
    mood: isJoyful || phase === 6 ? 'joy' :
        phase === 7               ? 'oops' :
                                    '',
  });
  if (isPuffing) {
    drawPuffing(ctx, lean, fullness);
  } else if (phase === 6) {
    drawShowingOff(ctx, progress);
  } else {
    drawBalloonEscape(ctx, progress);
  }
  ctx.restore();
}

/**
 * Draws the piano, and the hands that play it.
 * @param {!CanvasRenderingContext2D} ctx
 * @param {number} beat
 */
function drawPiano(ctx, beat) {
  ctx.fillStyle = '#2b2030';
  ctx.beginPath();
  ctx.roundRect(-30, -26, 60, 27, 4);
  ctx.fill();
  ctx.fillStyle = '#4b394f';
  ctx.fillRect(-30, -26, 60, 5);
  ctx.fillStyle = '#fffaf0';
  ctx.fillRect(-26, -20, 52, 6);
  for (let i = 0; i < 9; i++) {
    ctx.fillStyle = '#2b2030';
    ctx.fillRect(-22 + i * 5.5, -20, 2.2, 3.5);
  }
  drawStar(ctx, 0, -6, 4, '#ffd23f');
  for (const side of [-1, 1]) {
    fillCircle(
        ctx, side * 12,
        -22 - Math.max(0, sin(beat * Math.PI * 2 + side * 1.6)) * 5, 4.6,
        '#f3c6a0');
  }
}

/**
 * Draws the violin and its bow.
 * @param {!CanvasRenderingContext2D} ctx
 * @param {number} bow
 * @param {number} nod
 */
function drawViolin(ctx, bow, nod) {
  ctx.save();
  ctx.translate(-9, -14 - nod);
  ctx.rotate(-0.5);
  fillEllipse(ctx, -7, 0, 8, 6.5, '#8e3b1c');
  fillEllipse(ctx, 2, 0, 6.5, 5.5, '#8e3b1c');
  fillEllipse(ctx, -7, -1, 6.5, 5, '#c9602c');
  fillEllipse(ctx, 2, -1, 5, 4.2, '#c9602c');
  strokeLine(ctx, [6, -1, 21, -1], 2.8, '#3a1f18');
  ctx.restore();
  ctx.save();
  ctx.translate(-10 + bow * 7, -17 - nod + bow * 3);
  ctx.rotate(0.75);
  strokeLine(ctx, [-17, 0, 17, 0], 1.8, '#fff3d9');
  fillCircle(ctx, 15, 0, 3.8, '#33303f');
  ctx.restore();
}

/**
 * Draws the double bass and its bow.
 * @param {!CanvasRenderingContext2D} ctx
 * @param {number} bow
 */
function drawBass(ctx, bow) {
  strokeLine(ctx, [9, -14, 14, -58], 3.6, '#3a1f18');
  fillCircle(ctx, 14, -60, 3.5, '#8e3b1c');
  fillEllipse(ctx, 7, -10, 14, 11.5, '#7d3216');
  fillEllipse(ctx, 9, -25, 10.5, 9.5, '#7d3216');
  fillEllipse(ctx, 6, -11, 12, 9.5, '#b85526');
  fillEllipse(ctx, 8.5, -25, 8.5, 7.5, '#b85526');
  strokeLine(ctx, [8, -6, 13, -52], 1.2, '#fff3d9');
  fillCircle(ctx, 13, -42, 4.3, '#30324a');
  ctx.save();
  ctx.translate(6 + bow * 8, -17);
  ctx.rotate(0.08);
  strokeLine(ctx, [-17, 0, 15, 0], 2, '#fff3d9');
  fillCircle(ctx, -15, 0, 4.3, '#30324a');
  ctx.restore();
}

/**
 * Draws a sleigh bell in each hand.
 * @param {!CanvasRenderingContext2D} ctx
 * @param {number} beat
 */
function drawSleighBells(ctx, beat) {
  const jingle = sin(beat * Math.PI * 2) * 5;
  for (const side of [-1, 1]) {
    strokeLine(
        ctx, [side * 9, -18, side * 17, -26, side * 18, -36 + jingle * side], 5,
        '#d67713');
    drawBell(ctx, side * 18, -44 + jingle * side, 7, 0, jingle * side * 0.06);
  }
}

/**
 * Draws one primate with a violin, a bass, a piano or sleigh bells.
 * @param {!CanvasRenderingContext2D} ctx
 * @param {string} instrument
 * @param {number} x
 * @param {number} y
 * @param {number} scale
 * @param {boolean} isJoyful
 */
function drawMusician(ctx, instrument, x, y, scale, isJoyful) {
  const beat = getBeat();
  const bow = sin(beat * Math.PI);
  const nod = reducedMotion ? 0 : Math.abs(sin(beat * Math.PI)) * 1.8;
  const kind = {
    violin: LEMUR,
    bass: GORILLA,
    piano: ORANGUTAN,
    bells: TAMARIN,
  }[instrument];
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  if (instrument === 'piano') {
    drawPrimate(ctx, kind, 0, -30 - nod, {
      time: game.clock,
      isJoyful,
      pose: 'sit',
    });
    drawPiano(ctx, beat);
  } else {
    drawPrimate(ctx, kind, 0, -28 - nod, {
      time: game.clock,
      isJoyful,
      pose: 'sit',
    });
    if (instrument === 'violin') {
      drawViolin(ctx, bow, nod);
    }
    if (instrument === 'bass') {
      drawBass(ctx, bow);
    }
    if (instrument === 'bells') {
      drawSleighBells(ctx, beat);
    }
  }
  ctx.restore();
}

/**
 * Draws the maestro and the players. A narrow screen has room for fewer.
 * @param {number} left
 * @param {number} right
 */
export function drawOrchestra(left, right) {
  const y =
      Math.min((view.height - view.offsetY) / view.scale - 5, GROUND_Y + 84);
  const isJoyful = game.mode === 'caught' || game.mode === 'win' ||
      game.mode === 'home' && isEveryLevelDone();
  if (left < -265) {
    const scale = Math.min(1.3, (-left - 95) / 238);
    const x = left + 44 * scale;
    drawMusician(
        gameCtx, 'piano', x + 88 * scale, y - 38 * scale, 0.82 * scale,
        isJoyful);
    drawBalloonClown(
        gameCtx, x + 134 * scale, y - 42 * scale, 0.86 * scale, isJoyful);
    drawDrummer(
        gameCtx, x + 200 * scale, y - 16 * scale, 0.95 * scale, isJoyful);
    drawMusician(
        gameCtx, 'bass', x + 154 * scale, y - 6 * scale, 0.8 * scale, isJoyful);
    drawMusician(
        gameCtx, 'violin', x + 111 * scale, y + 1, 0.78 * scale, isJoyful);
    drawMusician(
        gameCtx, 'bells', x + 66 * scale, y + 1, 0.72 * scale, isJoyful);
    drawMaestro(gameCtx, x, y, 1.15 * scale, isJoyful);
  } else {
    drawDrummer(gameCtx, right - 56, y - 1, 0.62, isJoyful);
    drawMusician(gameCtx, 'bass', right - 19, y, 0.62, isJoyful);
    drawMusician(gameCtx, 'violin', right - 88, y, 0.6, isJoyful);
    drawBalloonClown(gameCtx, left + 90, y, 0.68, isJoyful);
    drawMaestro(gameCtx, left + 28, y, 0.82, isJoyful);
  }
}
