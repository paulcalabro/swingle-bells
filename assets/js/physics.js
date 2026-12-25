/**
 * @fileoverview The rules of the game: how babies fly, swing, bounce, and get
 * caught. Nothing here draws.
 */

import {GORILLA, GROUND_Y, LEMUR, ORANGUTAN, TAMARIN, WORLD_WIDTH} from './levels.js';

export const GRAVITY = 900;
export const MAX_TOSS_SPEED = 820;
const BABY_RADIUS = 13;
export const TIME_STEP = 1 / 120;
const TRUNK_RADIUS = 38;

/**
 * Names the fields of an elephant in the level data.
 * @param {!Array<number>} data
 * @return {{x: number, y: number, facing: number}}
 */
function toElephant(data) {
  return {
    x: data[0],
    y: data[1],
    facing: data[2],
  };
}

/**
 * Where an elephant stands at a given time. The last one may walk about.
 * @param {!Object} level
 * @param {number} index
 * @param {number} time
 * @return {{x: number, y: number, facing: number}}
 */
export function elephantAt(level, index, time) {
  const elephant = toElephant(level.elephants[index]);
  if (level.sway && index === level.elephants.length - 1) {
    elephant.x += Math.sin(time * 0.9) * level.sway;
  }
  return elephant;
}

/**
 * Where an elephant holds a baby.
 * @param {{x: number, y: number, facing: number}} elephant
 * @return {{x: number, y: number}}
 */
export function getTrunkTip(elephant) {
  return {
    x: elephant.x + elephant.facing * 56,
    y: elephant.y - 86,
  };
}

/**
 * The branch under an elephant that stands above the ground.
 * @param {!Object} level
 * @param {number} index
 * @return {!Array<number>}
 */
export function getLedge(level, index) {
  const data = level.elephants[index];
  const sway =
      level.sway && index === level.elephants.length - 1 ? level.sway : 0;
  return data[0] < WORLD_WIDTH / 2 ?
      [8, data[1] + 9, data[0] + 44 + sway, data[1] + 9] :
      [data[0] - 44 - sway, data[1] + 9, WORLD_WIDTH - 8, data[1] + 9];
}

/**
 * Everything in a level that a baby can bump into.
 * @param {!Object} level
 * @return {!Array<!Object>}
 */
export function buildSolids(level) {
  const solids = (level.branches || []).map((line) => ({
                                              line,
                                              radius: 9,
                                            }));
  level.elephants.forEach((data, index) => data[1] < GROUND_Y && solids.push({
    line: getLedge(level, index),
    radius: 9,
  }));
  (level.bamboo || []).forEach((stalk, index) => solids.push({
    line: [stalk[0], stalk[1], stalk[0], stalk[2]],
    radius: 8,
    bambooIndex: index,
  }));
  return solids;
}

/**
 * A baby that has just been tossed.
 * @param {!Object} level
 * @param {number} index
 * @param {number} vx
 * @param {number} vy
 * @param {number} time
 * @return {!Object}
 */
export function createBaby(level, index, vx, vy, time) {
  const tip = getTrunkTip(elephantAt(level, index, time));
  return {
    x: tip.x,
    y: tip.y,
    vx,
    vy,
    tosser: index,
    time,
    age: 0,
    vineIndex: -1,
    swingAngle: 0,
    swingSpeed: 0,
    vineCooldowns: [],
    hasLeapt: 0,
    isGliding: 0,
    stillTime: 0,
    brokenBamboo: {},
    rotation: 0,
  };
}

/**
 * A catch is any touch: the trunk, the head or the body.
 * @param {{x: number, y: number, facing: number}} elephant
 * @param {!Object} baby
 * @return {boolean}
 */
function isTouching(elephant, baby) {
  return [[56, -86, TRUNK_RADIUS], [52, -55, 28], [18, -60, 40], [-10, -42, 44]]
      .some(
          ([x, y, radius]) => Math.hypot(
                                  baby.x - elephant.x - elephant.facing * x,
                                  baby.y - elephant.y - y) < radius);
}

/**
 * Lets go of a vine, or uses the special move. Returns the name of the move.
 * @param {!Object} level
 * @param {!Object} baby
 * @return {(string|undefined)}
 */
export function useMove(level, baby) {
  if (baby.vineIndex >= 0) {
    const vine = level.vines[baby.vineIndex];
    const cosAngle = Math.cos(baby.swingAngle);
    const sinAngle = Math.sin(baby.swingAngle);
    baby.vx = vine[2] * baby.swingSpeed * cosAngle * 1.12;
    baby.vy = -vine[2] * baby.swingSpeed * sinAngle * 1.12 - 250;
    baby.vineCooldowns[baby.vineIndex] = baby.time + 0.7;
    baby.vineIndex = -1;
    return 'letgo';
  }
  if (level.kind === LEMUR && !baby.hasLeapt) {
    baby.hasLeapt = 1;
    baby.vy = -540;
    return 'leap';
  }
  if (level.kind === TAMARIN) {
    baby.isGliding ^= 1;
    return baby.isGliding ? 'leaf' : 'close';
  }
}

/**
 * Moves a baby that hangs on a vine. The swing settles at a fixed height.
 * @param {!Object} level
 * @param {!Object} baby
 */
function swingOnVine(level, baby) {
  const vine = level.vines[baby.vineIndex];
  baby.swingSpeed += -GRAVITY / vine[2] * Math.sin(baby.swingAngle) * TIME_STEP;
  const energy = 0.5 * baby.swingSpeed * baby.swingSpeed +
      GRAVITY / vine[2] * (1 - Math.cos(baby.swingAngle));
  const targetEnergy = GRAVITY / vine[2] * (1 - Math.cos(1.2));
  baby.swingSpeed *=
      energy < targetEnergy ? 1 + 0.7 * TIME_STEP : 1 - 0.5 * TIME_STEP;
  baby.swingAngle += baby.swingSpeed * TIME_STEP;
  baby.x = vine[0] + Math.sin(baby.swingAngle) * vine[2];
  baby.y = vine[1] + Math.cos(baby.swingAngle) * vine[2];
  if (baby.x < BABY_RADIUS + 8 || baby.x > WORLD_WIDTH - BABY_RADIUS - 8) {
    baby.swingSpeed *= -0.6;
    baby.swingAngle += baby.swingSpeed * TIME_STEP * 2;
  }
}

/**
 * Applies the forces on a baby in the air: gravity, gliding, and spouts.
 * @param {!Object} level
 * @param {!Object} baby
 * @param {!Array<string>} events
 */
function pullBaby(level, baby, events) {
  baby.vy += GRAVITY * TIME_STEP;
  if (baby.isGliding && baby.vy > 0) {
    baby.vy += (80 - baby.vy) * Math.min(1, 9 * TIME_STEP);
    baby.vx += ((baby.vx < 0 ? -1 : 1) * 165 - baby.vx) * 2 * TIME_STEP;
  }
  for (const spout of level.spouts || []) {
    if (Math.abs(baby.x - spout[0]) < 30 && baby.y < spout[1] - 80 &&
        baby.y > spout[1] - 80 - spout[2]) {
      baby.vy = Math.max(-470, baby.vy - 3000 * TIME_STEP);
      baby.vx *= 1 - 1.2 * TIME_STEP;
      events.push('wet');
    }
  }
}

/**
 * Bounces a baby off the left and right edges of the world.
 * @param {!Object} baby
 * @param {!Array<string>} events
 */
function bounceOffEdges(baby, events) {
  if (baby.x < BABY_RADIUS + 8) {
    baby.x = BABY_RADIUS + 8;
    baby.vx = Math.abs(baby.vx) * 0.65;
    events.push('knock');
  }
  if (baby.x > WORLD_WIDTH - BABY_RADIUS - 8) {
    baby.x = WORLD_WIDTH - BABY_RADIUS - 8;
    baby.vx = -Math.abs(baby.vx) * 0.65;
    events.push('knock');
  }
}

/**
 * Bounces a baby off any mushroom that it has just landed on.
 * @param {!Object} level
 * @param {!Object} baby
 * @param {number} previousY
 * @param {!Array<string>} events
 */
function bounceOffMushrooms(level, baby, previousY, events) {
  for (const mushroom of level.mushrooms || []) {
    if (baby.vy > 0 && previousY <= mushroom[1] - BABY_RADIUS &&
        baby.y > mushroom[1] - BABY_RADIUS &&
        Math.abs(baby.x - mushroom[0]) < 46) {
      baby.y = mushroom[1] - BABY_RADIUS;
      baby.vy = -740;
      baby.isGliding = 0;
      events.push('boing');
    }
  }
}

/**
 * Bounces a baby off something solid, if it touches it. A gorilla breaks bamboo
 * instead.
 * @param {!Object} level
 * @param {!Object} baby
 * @param {!Object} solid
 * @param {!Array<string>} events
 */
function hitSolid(level, baby, solid, events) {
  if (solid.bambooIndex != null && baby.brokenBamboo[solid.bambooIndex]) {
    return;
  }
  const [startX, startY, endX, endY] = solid.line;
  const deltaX = endX - startX;
  const deltaY = endY - startY;
  const along = Math.max(
      0,
      Math.min(
          1,
          ((baby.x - startX) * deltaX + (baby.y - startY) * deltaY) /
              (deltaX * deltaX + deltaY * deltaY || 1)));
  const gapX = baby.x - startX - deltaX * along;
  const gapY = baby.y - startY - deltaY * along;
  const gap = Math.hypot(gapX, gapY) || 0.01;
  if (gap < BABY_RADIUS + solid.radius) {
    if (solid.bambooIndex != null && level.kind === GORILLA) {
      baby.brokenBamboo[solid.bambooIndex] = 1;
      baby.vx *= 0.85;
      events.push('smash');
      return;
    }
    const normalX = gapX / gap;
    const normalY = gapY / gap;
    const normalSpeed = baby.vx * normalX + baby.vy * normalY;
    baby.x += normalX * (BABY_RADIUS + solid.radius - gap);
    baby.y += normalY * (BABY_RADIUS + solid.radius - gap);
    if (normalSpeed < 0) {
      baby.vx -= 1.45 * normalSpeed * normalX;
      baby.vy -= 1.45 * normalSpeed * normalY;
      if (normalSpeed < -80) {
        events.push('knock');
      } else {
        baby.vx *= 0.985;
      }
    }
  }
}

/**
 * Lets a baby grab a vine that is within reach.
 * @param {!Object} level
 * @param {!Object} baby
 * @param {!Array<string>} events
 */
function grabVine(level, baby, events) {
  const reach = level.kind === ORANGUTAN ? 46 : 25;
  (level.vines || []).forEach((vine, index) => {
    if (baby.vineIndex >= 0 || (baby.vineCooldowns[index] || 0) > baby.time ||
        Math.hypot(baby.x - vine[0], baby.y - vine[1] - vine[2]) > reach) {
      return;
    }
    baby.vineIndex = index;
    baby.isGliding = 0;
    baby.hasLeapt = 0;
    baby.swingAngle = Math.atan2(baby.x - vine[0], baby.y - vine[1]);
    baby.swingSpeed = (baby.vx * Math.cos(baby.swingAngle) -
                       baby.vy * Math.sin(baby.swingAngle)) /
        vine[2];
    if (Math.abs(baby.swingSpeed) < 0.8) {
      baby.swingSpeed = baby.swingSpeed < 0 ? -0.8 : 0.8;
    }
    events.push('grab');
  });
}

/**
 * Moves a baby that is in the air.
 * @param {!Object} level
 * @param {!Array<!Object>} solids
 * @param {!Object} baby
 * @param {!Array<string>} events
 */
function flyThroughAir(level, solids, baby, events) {
  pullBaby(level, baby, events);
  const previousY = baby.y;
  baby.x += baby.vx * TIME_STEP;
  baby.y += baby.vy * TIME_STEP;
  bounceOffEdges(baby, events);
  bounceOffMushrooms(level, baby, previousY, events);
  for (const solid of solids) {
    hitSolid(level, baby, solid, events);
  }
  grabVine(level, baby, events);
  baby.stillTime = Math.hypot(baby.vx, baby.vy) < 45 && !baby.isGliding ?
      baby.stillTime + TIME_STEP :
      0;
  if (baby.y > GROUND_Y - BABY_RADIUS || baby.stillTime > 0.35 ||
      baby.age > 25) {
    events.push('drop');
  }
}

/**
 * Checks whether an elephant further on touches the baby, and so catches it.
 * @param {!Object} level
 * @param {!Object} baby
 * @param {!Array<string>} events
 */
function checkCatch(level, baby, events) {
  for (let i = baby.tosser + 1; i < level.elephants.length; i++) {
    if (isTouching(elephantAt(level, i, baby.time), baby)) {
      baby.caughtBy = i;
      events.push('catch');
      break;
    }
  }
}

/**
 * Moves a baby on by one time step. Returns the names of what happened.
 * @param {!Object} level
 * @param {!Array<!Object>} solids
 * @param {!Object} baby
 * @return {!Array<string>}
 */
export function stepBaby(level, solids, baby) {
  const events = [];
  baby.time += TIME_STEP;
  baby.age += TIME_STEP;
  if (baby.vineIndex >= 0) {
    swingOnVine(level, baby);
  } else {
    flyThroughAir(level, solids, baby, events);
  }
  if (baby.age > 0.15) {
    checkCatch(level, baby, events);
  }
  return events;
}

/**
 * How close a baby must get to a bell to ring it.
 * @param {!Object} level
 * @return {number}
 */
export function getBellReach(level) {
  return level.kind === ORANGUTAN ? 44 : 31;
}
