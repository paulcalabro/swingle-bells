/**
 * @fileoverview The baby primates.
 */

import {GORILLA, LEMUR, MONKEY, ORANGUTAN, TAMARIN} from '../levels.js';
import {cos, sin, TAU} from '../math.js';

import {drawHat, GREEN_HAT, RED_HAT} from './hat.js';
import {fillCircle, fillEllipse, strokeLine} from './shapes.js';

/** The fur, dark fur and face color of each primate. */
const FUR_COLORS = [
  ['#8a5632', '#64391f', '#f6cfa4'], ['#a9adbb', '#7d8194', '#fbf7f2'],
  ['#e0702d', '#b44d1a', '#f3c6a0'], ['#474a60', '#30324a', '#8d8ba0'],
  ['#f5a22f', '#d67713', '#a86a55']
];

/**
 * Draws the tuft of hair on an orangutan.
 * @param {!CanvasRenderingContext2D} ctx
 * @param {string} fur
 * @param {string} darkFur
 */
function drawTuft(ctx, fur, darkFur) {
  for (let i = 0; i < 7; i++) {
    const angle = -Math.PI / 2 + (i - 3) * 0.24;
    strokeLine(
        ctx,
        [
          cos(angle) * 11, sin(angle) * 11, cos(angle) * (20 + i % 2 * 3),
          sin(angle) * (20 + i % 2 * 3)
        ],
        4, i % 2 ? darkFur : fur);
  }
}

/**
 * Draws the mane around the head of a tamarin.
 * @param {!CanvasRenderingContext2D} ctx
 * @param {string} fur
 * @param {string} darkFur
 */
function drawMane(ctx, fur, darkFur) {
  for (let i = 0; i < 18; i++) {
    const angle = i / 18 * TAU + 0.1;
    const length = 20 + i % 2 * 3;
    strokeLine(
        ctx,
        [
          cos(angle) * 11, sin(angle) * 11, cos(angle) * length,
          sin(angle) * length
        ],
        7, i % 2 ? darkFur : fur);
  }
}

/**
 * Draws the ears, and whatever else shows behind the head.
 * @param {!CanvasRenderingContext2D} ctx
 * @param {number} kind
 */
function drawEars(ctx, kind) {
  const [fur, darkFur, face] = FUR_COLORS[kind];
  if (kind === MONKEY) {
    for (const side of [-1, 1]) {
      fillEllipse(ctx, side * 16, -1, 7.5, 8, darkFur);
      fillEllipse(ctx, side * 16, -1, 5, 5.5, face);
    }
  }
  if (kind === LEMUR) {
    for (const side of [-1, 1]) {
      ctx.fillStyle = fur;
      ctx.beginPath();
      ctx.moveTo(side * 4, -12);
      ctx.quadraticCurveTo(side * 13, -27, side * 17, -22);
      ctx.quadraticCurveTo(side * 19, -10, side * 13, -4);
      ctx.fill();
      fillEllipse(ctx, side * 13, -14, 3, 5, '#fbf7f2', side * 0.5);
    }
  }
  if (kind === ORANGUTAN) {
    drawTuft(ctx, fur, darkFur);
    for (const side of [-1, 1]) {
      fillEllipse(ctx, side * 15.5, 1, 4, 5, face);
    }
  }
  if (kind === GORILLA) {
    for (const side of [-1, 1]) {
      fillEllipse(ctx, side * 15, -1, 4, 5, '#6a6880');
    }
  }
  if (kind === TAMARIN) {
    drawMane(ctx, fur, darkFur);
  }
}

/**
 * Draws the bare skin of the face.
 * @param {!CanvasRenderingContext2D} ctx
 * @param {number} kind
 */
function drawFace(ctx, kind) {
  const face = FUR_COLORS[kind][2];
  if (kind === GORILLA) {
    fillEllipse(ctx, 0, -10, 9, 6, '#565a74');
  }
  if (kind === LEMUR) {
    fillEllipse(ctx, 0, 2, 12.5, 12, face);
    for (const side of [-1, 1]) {
      fillEllipse(ctx, side * 5.8, -1, 5.4, 5.8, '#33303f', side * 0.4);
    }
  } else if (kind === TAMARIN) {
    fillEllipse(ctx, 0, 2, 11, 10.5, face);
  } else {
    fillEllipse(ctx, -5, -1, 6.8, 7, face);
    fillEllipse(ctx, 5, -1, 6.8, 7, face);
    fillEllipse(
        ctx, 0, 6, kind === GORILLA ? 10 : 9.5, 7.5,
        kind === ORANGUTAN ? '#f9dcc0' : face);
  }
}

/**
 * Draws the eyes: joyful, dizzy, blinking, or open.
 * @param {!CanvasRenderingContext2D} ctx
 * @param {number} kind
 * @param {!Object} options
 */
function drawEyes(ctx, kind, options) {
  const time = options.time || 0;
  for (const side of [-1, 1]) {
    const eyeX = side * 5.4;
    if (options.isJoyful) {
      strokeLine(
          ctx, [eyeX - 3, 0, eyeX, -4, eyeX + 3, 0], 2.1,
          kind === LEMUR ? '#ffc93d' : '#24141f');
    } else if (options.isDizzy) {
      strokeLine(ctx, [eyeX - 2.2, -3, eyeX + 2.2, 1], 1.8, '#24141f');
      strokeLine(ctx, [eyeX + 2.2, -3, eyeX - 2.2, 1], 1.8, '#24141f');
    } else if ((time * 0.37 + kind * 0.2) % 1 > 0.96) {
      strokeLine(
          ctx, [eyeX - 3, -1, eyeX + 3, -1], 2,
          kind === LEMUR ? '#ffc93d' : '#24141f');
    } else {
      if (kind === LEMUR) {
        fillCircle(ctx, eyeX, -1, 3.9, '#ffc93d');
      }
      fillEllipse(
          ctx, eyeX, -1, kind === LEMUR ? 2.3 : 3.4, kind === LEMUR ? 2.7 : 3.9,
          '#24141f');
      fillCircle(ctx, eyeX + 1.1, -2.4, 1.2, '#fff');
    }
  }
}

/**
 * Draws the nose and the mouth.
 * @param {!CanvasRenderingContext2D} ctx
 * @param {number} kind
 * @param {boolean} isMouthOpen
 */
function drawNoseAndMouth(ctx, kind, isMouthOpen) {
  if (kind === LEMUR) {
    fillEllipse(ctx, 0, 5, 2.6, 2, '#24141f');
  } else {
    fillCircle(ctx, -1.4, 4, 0.9, '#0008');
    fillCircle(ctx, 1.4, 4, 0.9, '#0008');
  }
  ctx.fillStyle = '#7a2434';
  if (isMouthOpen) {
    ctx.beginPath();
    ctx.arc(0, 7.5, 4, 0, Math.PI);
    ctx.fill();
    fillEllipse(ctx, 0, 10, 2.2, 1.2, '#ff8fa3');
  } else {
    strokeLine(ctx, [-3.5, 8, 0, 10.5, 3.5, 8], 1.6, '#5c2230');
  }
}

/**
 * Draws the head of a baby primate, centered on 0, 0.
 * @param {!CanvasRenderingContext2D} ctx
 * @param {number} kind
 * @param {!Object=} options
 */
export function drawHead(ctx, kind, options = {}) {
  const [fur, darkFur] = FUR_COLORS[kind];
  drawEars(ctx, kind);
  fillEllipse(ctx, 0, 0, 16, 15.5, darkFur);
  fillEllipse(ctx, -0.3, -0.8, 15.6, 14.8, fur);
  drawFace(ctx, kind);
  drawEyes(ctx, kind, options);
  drawNoseAndMouth(ctx, kind, options.isJoyful || options.isMouthOpen);
  for (const side of [-1, 1]) {
    fillEllipse(ctx, side * 10.5, 5, 2.8, 2, '#ff7f8a66');
  }
  drawHat(
      ctx, 0, -11, kind === TAMARIN ? 14 : 12,
      kind === ORANGUTAN || kind === TAMARIN ? GREEN_HAT : RED_HAT);
}

/**
 * Draws the tail, for those that have one.
 * @param {!CanvasRenderingContext2D} ctx
 * @param {number} kind
 * @param {number} time
 */
function drawTail(ctx, kind, time) {
  const [fur, darkFur] = FUR_COLORS[kind];
  if (kind === LEMUR) {
    for (let i = 0; i < 13; i++) {
      const along = i / 12;
      fillCircle(
          ctx, -8 - along * 20,
          20 - sin(along * 3 + time * 2 * 0.5) * 14 - along * 6, 4.6,
          i % 2 ? '#fbf7f2' : '#33303f');
    }
  }
  if (kind === MONKEY) {
    const curl = sin(time * 3) * 2;
    for (const [width, color] of [[6.5, darkFur], [4, fur]]) {
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(6, 22);
      ctx.bezierCurveTo(24, 32, 36, 20, 31, 5 + curl);
      ctx.bezierCurveTo(28, -6 + curl, 14, -1 + curl, 19, 7 + curl);
      ctx.bezierCurveTo(21, 11 + curl, 26, 9 + curl, 25, 5 + curl);
      ctx.stroke();
    }
  }
  if (kind === TAMARIN) {
    strokeLine(ctx, [-6, 20, -24, 24, -22, 6 + sin(time * 3) * 3], 5, darkFur);
  }
}

/**
 * The lines of the two arms in a pose.
 * @param {string} pose
 * @param {number} extraReach
 * @param {number} flutter
 * @return {!Array<!Array<number>>}
 */
function getArms(pose, extraReach, flutter) {
  return pose === 'hang' ?
      [[-8, 10, -13, -8, -3, -26], [8, 10, 13, -8, 3, -26]] :
      pose === 'fly' ?
      [
        [-9, 11, -18, 8, -24 - extraReach, -1 + flutter],
        [9, 11, 18, 8, 24 + extraReach, -1 - flutter]
      ] :
      pose === 'joy' ?
      [
        [-9, 11, -19, 6, -20, -12 + flutter], [9, 11, 19, 6, 20, -12 - flutter]
      ] :
      [[-9, 11, -17, 16, -12, 24], [9, 11, 17, 16, 12, 24]];
}

/**
 * Draws a baby primate. The pose option is 'sit', 'fly', 'hang' or 'joy'.
 * @param {!CanvasRenderingContext2D} ctx
 * @param {number} kind
 * @param {number} x
 * @param {number} y
 * @param {!Object=} options
 */
export function drawPrimate(ctx, kind, x, y, options = {}) {
  const [fur, darkFur, face] = FUR_COLORS[kind];
  const time = options.time || 0;
  const scale = options.scale || 1;
  const flutter = sin(time * 13) * 4;
  const pose = options.pose || 'sit';
  const handColor = kind === LEMUR ? '#33303f' :
      kind === TAMARIN             ? '#d67713' :
      kind === GORILLA             ? '#30324a' :
                                     face;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(options.rotation || 0);
  ctx.scale(scale, scale);
  drawTail(ctx, kind, time);
  const legs = pose === 'sit' ?
      [[-6, 22, -14, 27], [6, 22, 14, 27]] :
      [[-5, 22, -13, 31 + flutter * 0.6], [5, 22, 13, 31 - flutter * 0.6]];
  legs.forEach((leg) => {
    strokeLine(ctx, leg, 7.5, darkFur);
    fillEllipse(ctx, leg[2], leg[3], 4.6, 3.6, handColor);
  });
  fillEllipse(ctx, 0, 17, 11.5, 12, darkFur);
  fillEllipse(ctx, -0.4, 16, 11, 11.5, fur);
  fillEllipse(
      ctx, 0, 18.5, 7, 8,
      kind === LEMUR       ? '#fbf7f2' :
          kind === GORILLA ? '#5e6078' :
          kind === TAMARIN ? '#ffc56b' :
                             face);
  const arms = getArms(pose, kind === ORANGUTAN ? 5 : 0, flutter);
  if (pose === 'hang') {
    ctx.translate(0, 1);
  }
  arms.forEach((arm) => {
    strokeLine(ctx, arm, 6.5, darkFur);
    strokeLine(ctx, arm, 4.5, fur);
    fillCircle(ctx, arm[4], arm[5], 4.3, handColor);
  });
  drawHead(ctx, kind, {
    time,
    isJoyful: options.isJoyful,
    isDizzy: options.isDizzy,
    isMouthOpen: pose === 'fly',
  });
  if (pose === 'hang') {
    arms.forEach((arm) => fillCircle(ctx, arm[4], arm[5], 4.3, handColor));
  }
  ctx.restore();
}
