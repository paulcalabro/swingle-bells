/**
 * @fileoverview The basic shapes that everything else is drawn with.
 */

import {cos, sin, TAU} from '../math.js';

/**
 * Fills an ellipse.
 * @param {!CanvasRenderingContext2D} ctx
 * @param {number} x
 * @param {number} y
 * @param {number} radiusX
 * @param {number} radiusY
 * @param {string} fill
 * @param {number=} rotation
 */
export function fillEllipse(ctx, x, y, radiusX, radiusY, fill, rotation = 0) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.ellipse(x, y, radiusX, radiusY, rotation, 0, TAU);
  ctx.fill();
}

/**
 * Fills a circle.
 * @param {!CanvasRenderingContext2D} ctx
 * @param {number} x
 * @param {number} y
 * @param {number} radius
 * @param {string} fill
 */
export function fillCircle(ctx, x, y, radius, fill) {
  fillEllipse(ctx, x, y, radius, radius, fill);
}

/**
 * Draws a line through points [x1, y1, x2, y2, ...]. Three points make a curve.
 * @param {!CanvasRenderingContext2D} ctx
 * @param {!Array<number>} points
 * @param {number} width
 * @param {string} color
 */
export function strokeLine(ctx, points, width, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(points[0], points[1]);
  if (points.length === 6) {
    ctx.quadraticCurveTo(...points.slice(2));
  } else {
    for (let i = 2; i < points.length; i += 2) {
      ctx.lineTo(points[i], points[i + 1]);
    }
  }
  ctx.stroke();
}

/**
 * Draws a leaf that grows from a point.
 * @param {!CanvasRenderingContext2D} ctx
 * @param {number} x
 * @param {number} y
 * @param {number} length
 * @param {number} angle
 * @param {string} fill
 * @param {number=} plumpness
 */
export function drawLeaf(ctx, x, y, length, angle, fill, plumpness = 0.32) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(length * 0.45, -length * plumpness * 1.5, length, 0);
  ctx.quadraticCurveTo(length * 0.45, length * plumpness * 1.5, 0, 0);
  ctx.fill();
  ctx.strokeStyle = '#ffffff22';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(length * 0.08, 0);
  ctx.lineTo(length * 0.85, 0);
  ctx.stroke();
  ctx.restore();
}

/**
 * Draws a rounded five-pointed star.
 * @param {!CanvasRenderingContext2D} ctx
 * @param {number} x
 * @param {number} y
 * @param {number} radius
 * @param {string} fill
 * @param {number=} rotation
 */
export function drawStar(ctx, x, y, radius, fill, rotation = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const pointRadius = i % 2 ? radius * 0.5 : radius;
    const angle = -Math.PI / 2 + i * Math.PI / 5;
    ctx.lineTo(cos(angle) * pointRadius, sin(angle) * pointRadius);
  }
  ctx.closePath();
  ctx.strokeStyle = fill;
  ctx.fillStyle = fill;
  ctx.lineJoin = 'round';
  ctx.lineWidth = radius * 0.28;
  ctx.stroke();
  ctx.fill();
  ctx.restore();
}

/**
 * Draws a bell. A dim one has not been collected.
 * @param {!CanvasRenderingContext2D} ctx
 * @param {number} x
 * @param {number} y
 * @param {number} radius
 * @param {boolean=} isDim
 * @param {number=} rotation
 */
export function drawBell(ctx, x, y, radius, isDim, rotation = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.scale(radius / 12, radius / 12);
  const gold = isDim ? '#dcc7a6' : '#ffd23f';
  const shade = isDim ? '#c9b08a' : '#d98a12';
  fillCircle(ctx, 0, 11, 3.6, shade);
  ctx.fillStyle = shade;
  ctx.beginPath();
  ctx.arc(0, -11, 3.5, 0, TAU);
  ctx.fill();
  for (const [outline, fill] of [[1.5, shade], [0, gold]]) {
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.moveTo(-12 - outline * 0.5, 8 + outline);
    ctx.quadraticCurveTo(-8 - outline, 5, -8 - outline, -2);
    ctx.quadraticCurveTo(-8, -11 - outline, 0, -11 - outline);
    ctx.quadraticCurveTo(8, -11 - outline, 8 + outline, -2);
    ctx.quadraticCurveTo(8 + outline, 5, 12 + outline * 0.5, 8 + outline);
    ctx.closePath();
    ctx.fill();
  }
  if (!isDim) {
    strokeLine(ctx, [-4.5, 3, -4.5, -5, -1.5, -7], 2.2, '#fff6c4');
  }
  ctx.restore();
}

/**
 * Draws a heart.
 * @param {!CanvasRenderingContext2D} ctx
 * @param {number} x
 * @param {number} y
 * @param {number} radius
 * @param {string} fill
 */
export function drawHeart(ctx, x, y, radius, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.moveTo(x, y + radius);
  ctx.bezierCurveTo(
      x - radius * 1.8, y - radius * 0.3, x - radius * 0.8, y - radius * 1.3, x,
      y - radius * 0.4);
  ctx.bezierCurveTo(
      x + radius * 0.8, y - radius * 1.3, x + radius * 1.8, y - radius * 0.3, x,
      y + radius);
  ctx.fill();
}
