/**
 * @fileoverview The baby elephants.
 */

import {lerp, sin} from '../math.js';

import {GREEN_HAT, RED_HAT} from './hat.js';
import {fillCircle, fillEllipse, strokeLine} from './shapes.js';

/** The base, dark and light color of each elephant. */
export const ELEPHANT_COLORS = [
  ['#93a3d1', '#6b7ab3', '#b9c6ea'], ['#b9a0d2', '#8f76b3', '#d9c6ea'],
  ['#84b4c4', '#5b8ea4', '#b1d8e2']
];

/**
 * Draws the shadow, tail, body, and legs.
 * @param {!CanvasRenderingContext2D} ctx
 * @param {!Array<string>} colors
 * @param {number} time
 * @param {number} breath
 * @param {number} stride
 */
function drawElephantBody(ctx, colors, time, breath, stride) {
  const [base, dark, light] = colors;
  fillEllipse(ctx, -6, 1, 48, 6, '#0003');
  strokeLine(ctx, [-44, -44, -58, -40, -56 + sin(time * 4) * 4, -26], 4, dark);
  fillEllipse(ctx, -56 + sin(time * 4) * 4, -24, 4, 5, '#4a3a5e');
  const drawLeg = (legX, fill, offset) => {
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.roundRect(legX - 9 + offset, -26, 18, 26, [4, 4, 7, 7]);
    ctx.fill();
  };
  drawLeg(-22, dark, -stride);
  drawLeg(14, dark, stride);
  const gradient = ctx.createLinearGradient(0, -70, 0, -8);
  gradient.addColorStop(0, light);
  gradient.addColorStop(0.35, base);
  gradient.addColorStop(1, dark);
  fillEllipse(ctx, -10, -39 + breath * 0.5, 37, 29, gradient);
  drawLeg(-33, base, stride);
  drawLeg(4, base, -stride);
  for (const legX of [-33 + stride, 4 - stride]) {
    for (let i = 0; i < 3; i++) {
      fillEllipse(ctx, legX - 5 + i * 5.5, -2.5, 2.2, 2, '#fff6e8');
    }
  }
}

/**
 * Draws the scarf.
 * @param {!CanvasRenderingContext2D} ctx
 * @param {string} color
 */
function drawScarf(ctx, color) {
  strokeLine(ctx, [2, -38, 18, -28, 34, -34], 9, color);
  strokeLine(ctx, [8, -33, 4, -22], 8, color);
  strokeLine(ctx, [5, -24, 4, -21], 8, '#fff3d9');
}

/**
 * Draws the trunk, which tapers to the tip.
 * @param {!CanvasRenderingContext2D} ctx
 * @param {!Array<string>} colors
 * @param {{x:number,y:number}} tip
 * @param {number} breath
 */
function drawTrunk(ctx, colors, tip, breath) {
  const [base, dark, light] = colors;
  const trunkX = tip.x - 20;
  const trunkY = tip.y + 60 - breath;
  const curve = [
    [18, 7], [lerp(18, trunkX, 0.5) + 20, 22], [trunkX + 14, trunkY + 26],
    [trunkX, trunkY + 9]
  ];
  for (let pass = 0; pass < 2; pass++) {
    for (let i = 0; i <= 26; i++) {
      const along = i / 26;
      const remaining = 1 - along;
      const dotX = remaining * remaining * remaining * curve[0][0] +
          3 * remaining * remaining * along * curve[1][0] +
          3 * remaining * along * along * curve[2][0] +
          along * along * along * curve[3][0];
      const dotY = remaining * remaining * remaining * curve[0][1] +
          3 * remaining * remaining * along * curve[1][1] +
          3 * remaining * along * along * curve[2][1] +
          along * along * along * curve[3][1];
      if (!pass) {
        fillCircle(ctx, dotX, dotY + 1.5, lerp(11.5, 6, along), dark);
      } else {
        fillCircle(ctx, dotX, dotY - 0.6, lerp(10, 5, along), base);
        if (i % 5 === 4) {
          fillCircle(ctx, dotX, dotY - 2, lerp(6, 3, along), light);
        }
      }
    }
  }
}

/**
 * Draws the ear, which narrows as it flaps.
 * @param {!CanvasRenderingContext2D} ctx
 * @param {!Array<string>} colors
 * @param {number} angle
 */
function drawEar(ctx, colors, angle) {
  const [base, dark] = colors;
  ctx.save();
  ctx.translate(-8, -4);
  ctx.rotate(0.12);
  ctx.scale(1 - Math.abs(angle) * 0.5, 1);
  ctx.rotate(angle * 0.4);
  fillEllipse(ctx, -13, 3, 21, 24, dark);
  fillEllipse(ctx, -13, 1.5, 20, 23, base);
  fillEllipse(ctx, -12, 4, 13.5, 16.5, '#f4a9b8');
  fillEllipse(ctx, -10, 1, 9, 11, '#f9c0c8');
  ctx.restore();
}

/**
 * Draws the eye: smiling, blinking, or open.
 * @param {!CanvasRenderingContext2D} ctx
 * @param {boolean} isJoyful
 * @param {boolean} isBlinking
 */
function drawEye(ctx, isJoyful, isBlinking) {
  if (isJoyful) {
    strokeLine(ctx, [8, -5, 12, -10, 16, -5], 2.8, '#2a1a38');
  } else if (isBlinking) {
    strokeLine(ctx, [8, -5, 16, -5], 2.5, '#2a1a38');
  } else {
    fillEllipse(ctx, 12, -5, 4.6, 5.6, '#2a1a38');
    fillCircle(ctx, 13.6, -7, 1.7, '#fff');
    fillCircle(ctx, 10.8, -2.8, 0.9, '#fff');
  }
}

/**
 * Draws the Christmas hat, which flops over the back of the head.
 * @param {!CanvasRenderingContext2D} ctx
 * @param {!Array<string>} hat
 */
function drawElephantHat(ctx, hat) {
  ctx.fillStyle = hat[0];
  ctx.beginPath();
  ctx.moveTo(-17, -19);
  ctx.quadraticCurveTo(-10, -46, -26, -50);
  ctx.quadraticCurveTo(6, -56, 13, -22);
  ctx.fill();
  ctx.fillStyle = hat[1] + '88';
  ctx.beginPath();
  ctx.moveTo(3, -22);
  ctx.quadraticCurveTo(0, -46, -16, -51);
  ctx.quadraticCurveTo(8, -50, 13, -22);
  ctx.fill();
  fillCircle(ctx, -27, -48, 6.5, '#fff8ec');
  strokeLine(ctx, [-17, -18, -2, -28, 14, -21], 9, '#fff8ec');
}

/**
 * Draws a baby elephant. x and y are at its feet.
 * @param {!CanvasRenderingContext2D} ctx
 * @param {number} x
 * @param {number} y
 * @param {number} facing
 * @param {!Object=} options
 */
export function drawElephant(ctx, x, y, facing, options = {}) {
  const colors = ELEPHANT_COLORS[options.colorIndex || 0];
  const [base, dark, light] = colors;
  const tip = options.tip || {
    x: 56,
    y: -86,
  };
  const time = options.time || 0;
  const breath = sin(time * 2.2) * 0.8;
  const stride = options.isWalking ? sin(time * 7) * 5 : 0;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(facing, 1);
  drawElephantBody(ctx, colors, time, breath, stride);
  drawScarf(ctx, options.scarf || '#d8293f');
  ctx.save();
  ctx.translate(20, -60 + breath);
  drawTrunk(ctx, colors, tip, breath);
  const gradient = ctx.createLinearGradient(0, -26, 0, 26);
  gradient.addColorStop(0, light);
  gradient.addColorStop(0.4, base);
  gradient.addColorStop(1, base);
  fillEllipse(ctx, 0, 0, 26, 25, gradient);
  fillEllipse(ctx, 19, 9, 6, 4.5, '#ff8fa355');
  drawEar(ctx, colors, (options.flap || 0) + sin(time * 2.2) * 0.06);
  drawEye(ctx, options.isJoyful, (time * 0.31 + x * 0.01) % 1 > 0.965);
  strokeLine(ctx, [14, 18, 18, 21, 22, 17], 2.2, dark);
  drawElephantHat(ctx, options.hasRedHat ? RED_HAT : GREEN_HAT);
  ctx.restore();
  ctx.restore();
}
