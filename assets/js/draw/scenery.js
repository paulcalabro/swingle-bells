/**
 * @fileoverview The jungle behind the game, the Christmas lights, and the
 * fireflies.
 */

import {GROUND_Y, WORLD_HEIGHT, WORLD_WIDTH} from '../levels.js';
import {createRandom, sin, TAU} from '../math.js';
import {gameCtx, reducedMotion} from '../page.js';
import {BULB_COLORS, SNOW_LEVEL} from '../settings.js';
import {game, view} from '../state.js';

import {drawLeaf, fillCircle, fillEllipse, strokeLine} from './shapes.js';
import {drawDrift} from './snow.js';

/**
 * The scenery colors for each primate: three for the sky, two for the far
 * trees, the leaves, the ground, the sun, and how far down the sun is.
 */
const PALETTES = [
  [
    '#1f94a8', '#8fd6bd', '#ffe9ac', '#8bcbaa', '#4aa283', '#1f7560', '#0f4d45',
    '#fff6cf', 0.3
  ],
  [
    '#e8653f', '#ffa552', '#ffe28f', '#eaa05c', '#c0693f', '#7f4238', '#4a2734',
    '#fff1b8', 0.42
  ],
  [
    '#6d3580', '#d95f7c', '#ffb27a', '#b9587c', '#81406f', '#542b5c', '#331a42',
    '#ffe0a3', 0.52
  ],
  [
    '#33296b', '#7b4694', '#e2799a', '#6b478c', '#4a3476', '#30245a', '#1d1740',
    '#ffd9e0', 0.34
  ],
  [
    '#0b2440', '#14506a', '#3a9088', '#1d6470', '#144a5b', '#0c3344', '#07202f',
    '#f4fbe9', 0.2
  ]
];
const HOME_PALETTE = [
  '#432063', '#a63f77', '#ff9468', '#8f3a70', '#64305f', '#42214f', '#2a1438',
  '#ffdc9c', 0.3
];

/**
 * Paints the sky, the sun or moon, and the stars.
 * @param {!CanvasRenderingContext2D} ctx
 * @param {!Array<(string|number)>} palette
 * @param {(boolean|undefined)} isHome
 * @param {function():number} random
 * @param {number} groundY
 */
function paintSky(ctx, palette, isHome, random, groundY) {
  const sky = ctx.createLinearGradient(0, 0, 0, groundY);
  sky.addColorStop(0, palette[0]);
  sky.addColorStop(0.55, palette[1]);
  sky.addColorStop(1, palette[2]);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, view.width, view.height);
  const sunX = view.offsetX + (isHome ? 210 : 300) * view.scale;
  const sunY = view.offsetY + palette[8] * WORLD_HEIGHT * view.scale;
  const sunRadius = (isHome ? 150 : 46) * view.scale;
  const glow = ctx.createRadialGradient(
      sunX, sunY, sunRadius * 0.6, sunX, sunY, sunRadius * 3);
  glow.addColorStop(0, palette[7] + '88');
  glow.addColorStop(1, palette[7] + '00');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, view.width, view.height);
  fillCircle(ctx, sunX, sunY, sunRadius, palette[7] + (isHome ? '55' : ''));
  if (palette === PALETTES[4] || palette === PALETTES[3] || isHome) {
    for (let i = 0; i < 90; i++) {
      fillCircle(
          ctx, random() * view.width, random() * groundY * 0.6,
          random() * 1.5 + 0.4, '#ffffffaa');
    }
  }
  if (palette === PALETTES[4]) {
    fillCircle(
        ctx, sunX + 16 * view.scale, sunY - 8 * view.scale, sunRadius * 0.86,
        '#d9ead2');
  }
}

/**
 * Paints the palm trees that stand out of a layer of the canopy.
 * @param {!CanvasRenderingContext2D} ctx
 * @param {string} color
 * @param {number} layer
 * @param {number} layerY
 * @param {function():number} random
 */
function paintPalms(ctx, color, layer, layerY, random) {
  for (let i = 0; i < Math.ceil(view.width / (230 * view.scale)); i++) {
    const x = (i + random()) * 230 * view.scale;
    const palmY = layerY - (50 + random() * 70) * view.scale;
    strokeLine(
        ctx,
        [
          x, layerY + 40 * view.scale, x + 10 * view.scale,
          (palmY + layerY) / 2, x + (random() - 0.5) * 30 * view.scale, palmY
        ],
        (9 - layer) * view.scale, color);
    for (let frond = 0; frond < 8; frond++) {
      drawLeaf(
          ctx, x, palmY, (46 + random() * 16) * view.scale,
          frond / 8 * TAU + random() * 0.3, color, 0.16);
    }
  }
}

/**
 * Paints one layer of the canopy.
 * @param {!CanvasRenderingContext2D} ctx
 * @param {!Array<(string|number)>} palette
 * @param {!Array<number>} shape
 * @param {number} layer
 * @param {function():number} random
 */
function paintCanopyLayer(ctx, palette, shape, layer, random) {
  const [colorIndex, level, bumpHeight, bumpWidth] = shape;
  const layerY = view.offsetY + level * WORLD_HEIGHT * view.scale;
  const bumps = [];
  for (let x = -60; x < view.width + 60; x += bumpWidth * view.scale * 0.62) {
    const y = layerY + (random() - 0.5) * bumpHeight * view.scale * 0.6;
    bumps.push([
      x, y, bumpWidth * view.scale * (0.5 + random() * 0.5),
      bumpHeight * view.scale * (0.35 + random() * 0.3)
    ]);
  }
  if (SNOW_LEVEL) {
    ctx.fillStyle = '#fff';
    ctx.globalAlpha = [0, 0.22, 0.38, 0.5][SNOW_LEVEL] * (1 - layer * 0.22);
    ctx.beginPath();
    for (const [x, y, radiusX, radiusY] of bumps) {
      ctx.moveTo(x + radiusX, y - (2 + SNOW_LEVEL * 2) * view.scale);
      ctx.ellipse(
          x, y - (2 + SNOW_LEVEL * 2) * view.scale, radiusX, radiusY, 0, 0,
          TAU);
    }
    ctx.fill();
    ctx.globalAlpha = 1;
  }
  ctx.fillStyle = palette[colorIndex];
  ctx.fillRect(0, layerY, view.width, view.height - layerY);
  for (const [x, y, radiusX, radiusY] of bumps) {
    fillEllipse(ctx, x, y, radiusX, radiusY, palette[colorIndex]);
  }
  paintPalms(ctx, palette[colorIndex], layer, layerY, random);
}

/**
 * Traces the outline of a trunk that widens into the ground.
 * @param {!CanvasRenderingContext2D} ctx
 * @param {number} x
 * @param {number} direction
 * @param {number} trunkWidth
 * @param {number} groundY
 */
function traceTrunk(ctx, x, direction, trunkWidth, groundY) {
  ctx.beginPath();
  ctx.moveTo(x, -5);
  ctx.lineTo(x, groundY - 60 * view.scale);
  ctx.quadraticCurveTo(
      x, groundY + 4 * view.scale, x - direction * 24 * view.scale,
      groundY + 30 * view.scale);
  ctx.lineTo(
      x + direction * (trunkWidth + 40 * view.scale),
      groundY + 30 * view.scale);
  ctx.quadraticCurveTo(
      x + direction * trunkWidth, groundY, x + direction * trunkWidth,
      groundY - 80 * view.scale);
  ctx.lineTo(x + direction * trunkWidth, -5);
  ctx.closePath();
}

/**
 * Paints the tree at the left (0) or right (1) edge of a level.
 * @param {!CanvasRenderingContext2D} ctx
 * @param {!Array<(string|number)>} palette
 * @param {number} side
 * @param {function():number} random
 * @param {number} groundY
 */
function paintFramingTree(ctx, palette, side, random, groundY) {
  const x = side ? view.offsetX + WORLD_WIDTH * view.scale - 10 * view.scale :
                   view.offsetX + 10 * view.scale;
  const direction = side ? 1 : -1;
  const trunkWidth = 82 * view.scale;
  ctx.save();
  traceTrunk(ctx, x, direction, trunkWidth, groundY);
  const bark = ctx.createLinearGradient(x, 0, x + direction * trunkWidth, 0);
  bark.addColorStop(0, palette[5]);
  bark.addColorStop(0.12, palette[4]);
  bark.addColorStop(1, palette[6]);
  ctx.fillStyle = bark;
  ctx.fill();
  ctx.clip();
  for (let i = 0; i < 26; i++) {
    const barkX = x + direction * random() * trunkWidth;
    const barkY = random() * groundY;
    strokeLine(
        ctx,
        [
          barkX, barkY, barkX + 4 * view.scale, barkY + 24 * view.scale, barkX,
          barkY + 50 * view.scale
        ],
        2.5 * view.scale, '#0002');
  }
  ctx.restore();
  for (let i = 0; i < 9; i++) {
    drawLeaf(
        ctx, x + direction * (6 + random() * 30) * view.scale,
        i / 9 * groundY * 0.9 + random() * 30,
        (24 + random() * 16) * view.scale,
        (side ? Math.PI : 0) + (random() - 0.5) * 1.4 + (side ? -0.3 : 0.3),
        i % 2 ? palette[5] : palette[6]);
  }
}

/**
 * Paints the ground, the grass, and the snow on it.
 * @param {!CanvasRenderingContext2D} ctx
 * @param {!Array<(string|number)>} palette
 * @param {function():number} random
 * @param {number} groundY
 */
function paintGround(ctx, palette, random, groundY) {
  ctx.fillStyle = palette[6];
  ctx.beginPath();
  ctx.moveTo(0, groundY);
  for (let x = 0; x <= view.width + 40; x += 40) {
    ctx.lineTo(x, groundY - 2 * view.scale + sin(x * 0.02) * 2 * view.scale);
  }
  ctx.lineTo(view.width + 40, view.height + 10);
  ctx.lineTo(0, view.height + 10);
  ctx.fill();
  ctx.fillStyle = palette[5];
  for (let x = -10; x < view.width + 20; x += 7 * view.scale) {
    const bladeHeight = (5 + random() * 9) * view.scale;
    ctx.beginPath();
    ctx.moveTo(x, groundY + 4 * view.scale);
    ctx.lineTo(x + (random() - 0.5) * 8 * view.scale, groundY - bladeHeight);
    ctx.lineTo(x + 6 * view.scale, groundY + 4 * view.scale);
    ctx.fill();
  }
  if (SNOW_LEVEL) {
    ctx.save();
    ctx.translate(0, groundY);
    ctx.scale(view.scale, view.scale);
    drawDrift(ctx, -20, view.width / view.scale + 20, 3, 9);
    ctx.restore();
  }
}

/**
 * Paints the big leaves in the bottom corners.
 * @param {!CanvasRenderingContext2D} ctx
 * @param {!Array<(string|number)>} palette
 * @param {function():number} random
 */
function paintCornerLeaves(ctx, palette, random) {
  for (const side of [0, 1]) {
    for (let i = 0; i < 11; i++) {
      const edgeX = side ? view.width : 0;
      drawLeaf(
          ctx, edgeX, view.height + 6, (70 + random() * 70) * view.scale,
          side ? Math.PI + 0.1 + i * 0.14 : -0.1 - i * 0.14,
          i % 2 ? palette[5] : palette[4], 0.2);
    }
  }
}

/**
 * Paints the scenery behind a level once, to be reused for every frame.
 * @param {!Array<(string|number)>} palette
 * @param {number} seed
 * @param {boolean=} isHome
 * @return {!HTMLCanvasElement}
 */
function paintBackdrop(palette, seed, isHome) {
  const buffer = document.createElement('canvas');
  buffer.width = view.width * view.pixelRatio;
  buffer.height = view.height * view.pixelRatio;
  const ctx = buffer.getContext('2d');
  const random = createRandom(seed + 7);
  ctx.scale(view.pixelRatio, view.pixelRatio);
  const groundY = view.offsetY + GROUND_Y * view.scale;
  paintSky(ctx, palette, isHome, random, groundY);
  [[3, 0.5, 95, 60], [4, 0.66, 75, 46], [5, 0.8, 60, 38]].forEach(
      (shape, layer) => paintCanopyLayer(ctx, palette, shape, layer, random));
  for (const side of [0, 1]) {
    if (!isHome) {
      paintFramingTree(ctx, palette, side, random, groundY);
    }
  }
  paintGround(ctx, palette, random, groundY);
  paintCornerLeaves(ctx, palette, random);
  return buffer;
}

/**
 * Draws a string of Christmas lights.
 * @param {!CanvasRenderingContext2D} ctx
 * @param {number} x1
 * @param {number} y1
 * @param {number} x2
 * @param {number} y2
 * @param {number} sag
 * @param {number} count
 */
export function drawLights(ctx, x1, y1, x2, y2, sag, count) {
  ctx.strokeStyle = '#1b2a2acc';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo((x1 + x2) / 2, (y1 + y2) / 2 + sag * 2, x2, y2);
  ctx.stroke();
  for (let i = 1; i < count; i++) {
    const along = i / count;
    const remaining = 1 - along;
    const x = remaining * remaining * x1 +
        2 * remaining * along * (x1 + x2) / 2 + along * along * x2;
    const y = remaining * remaining * y1 +
        2 * remaining * along * ((y1 + y2) / 2 + sag * 2) + along * along * y2;
    const isLit = reducedMotion || sin(game.clock * 2.2 + i * 1.7) > -0.5;
    const color = BULB_COLORS[i % 5];
    if (isLit) {
      fillCircle(ctx, x, y + 6, 11, color + '33');
    }
    ctx.globalAlpha = isLit ? 1 : 0.55;
    fillEllipse(ctx, x, y + 6, 4, 5.5, color);
    ctx.globalAlpha = 1;
    fillCircle(ctx, x - 1.2, y + 4, 1.2, '#fff9');
  }
}

/**
 * Draws fireflies, for when there is no snow.
 * @param {number} left
 * @param {number} right
 */
export function drawFireflies(left, right) {
  if (reducedMotion) {
    return;
  }
  for (let i = 0; i < 14; i++) {
    const x = left +
        ((i * 137.5 + sin(game.clock * 0.4 + i) * 30) % (right - left) +
         (right - left)) %
            (right - left);
    const y = 330 + sin(i * 7) * 230 + sin(game.clock * 0.7 + i * 2) * 18;
    const glow = Math.max(0, sin(game.clock * 1.6 + i * 2.1));
    gameCtx.globalAlpha = glow * 0.8;
    fillCircle(gameCtx, x, y, 6, '#fff2a033');
    fillCircle(gameCtx, x, y, 1.9, '#fff2a0');
    gameCtx.globalAlpha = 1;
  }
}

/** The scenery, painted once and reused. */
let backdrop = null;

/** The screen and the window size that the backdrop was painted for. */
let backdropKey = '';

/**
 * Draws the scenery. It is only painted again for another screen, or when the
 * window changes.
 * @param {!CanvasRenderingContext2D} ctx
 */
export function drawBackdrop(ctx) {
  const isHome = game.mode === 'home';
  const key = [
    isHome ? 'home' : game.levelIndex, view.width, view.height, view.pixelRatio
  ].join();
  if (view.width && view.height && key !== backdropKey) {
    backdropKey = key;
    backdrop = isHome ?
        paintBackdrop(HOME_PALETTE, 3, 1) :
        paintBackdrop(PALETTES[game.level.kind], game.levelIndex + 20);
  }
  if (backdrop) {
    ctx.drawImage(backdrop, 0, 0);
  }
}
