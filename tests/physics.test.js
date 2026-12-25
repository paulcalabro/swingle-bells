/**
 * @fileoverview Checks the rules of the game, on small levels made for it.
 */

import assert from 'node:assert/strict';
import {test} from 'node:test';

import {GORILLA, GROUND_Y, LEMUR, MONKEY, ORANGUTAN, TAMARIN, WORLD_WIDTH} from '../assets/js/levels.js';
import {buildSolids, createBaby, elephantAt, getTrunkTip, stepBaby, TIME_STEP, useMove} from '../assets/js/physics.js';

import {playToss} from './toss.js';

/**
 * Makes a level with a tosser at the bottom left, and a goal that is out of
 * the way at the top right.
 * @param {number} kind
 * @param {!Object=} parts
 * @return {!Object}
 */
function makeLevel(kind, parts = {}) {
  return {kind, elephants: [[80, GROUND_Y, 1], [340, 120, -1]], ...parts};
}

/**
 * Makes a baby at a place of its own, instead of at a trunk.
 * @param {!Object} level
 * @param {!Object} changes
 * @return {!Object}
 */
function placeBaby(level, changes) {
  return Object.assign(createBaby(level, 0, 0, 0, 0), changes);
}

/**
 * Moves a baby on for some time. Returns what happened.
 * @param {!Object} level
 * @param {!Object} baby
 * @param {number} seconds
 * @return {!Array<string>}
 */
function moveBaby(level, baby, seconds) {
  const solids = buildSolids(level);
  const events = [];
  for (let i = 0; i < Math.round(seconds / TIME_STEP); i++) {
    events.push(...stepBaby(level, solids, baby));
  }
  return events;
}

test('a toss starts at the trunk and falls to the ground', () => {
  const level = makeLevel(MONKEY);
  const start = getTrunkTip(elephantAt(level, 0, 0));
  const baby = createBaby(level, 0, 50, -300, 0);
  assert.deepEqual([baby.x, baby.y], [start.x, start.y]);
  const result = playToss(level, {velocity: [50, -300]});
  assert.equal(result.events.at(-1), 'drop');
  assert.ok(result.baby.x > start.x);
});

test('a baby bounces off both edges of the world', () => {
  const level = makeLevel(MONKEY);
  const left = placeBaby(level, {x: 30, y: 300, vx: -400});
  assert.ok(moveBaby(level, left, 0.1).includes('knock'));
  assert.ok(left.vx > 0 && left.x > 0);
  const right = placeBaby(level, {x: WORLD_WIDTH - 30, y: 300, vx: 400});
  assert.ok(moveBaby(level, right, 0.1).includes('knock'));
  assert.ok(right.vx < 0 && right.x < WORLD_WIDTH);
});

test('a baby lands on a branch instead of falling through', () => {
  const level = makeLevel(MONKEY, {branches: [[150, 400, 270, 400]]});
  const baby = placeBaby(level, {x: 210, y: 350});
  assert.ok(moveBaby(level, baby, 0.5).includes('knock'));
  assert.ok(baby.y < 400);
});

test('a mushroom throws a baby back up', () => {
  const level = makeLevel(MONKEY, {mushrooms: [[210, 600]]});
  const baby = placeBaby(level, {x: 210, y: 540});
  assert.ok(moveBaby(level, baby, 0.4).includes('boing'));
  assert.ok(baby.vy < 0);
});

test('only a gorilla smashes bamboo', () => {
  const parts = {bamboo: [[210, 200, 630]]};
  const start = {x: 170, y: 300, vx: 400};
  const gorillaLevel = makeLevel(GORILLA, parts);
  const gorilla = placeBaby(gorillaLevel, start);
  assert.ok(moveBaby(gorillaLevel, gorilla, 0.2).includes('smash'));
  assert.ok(gorilla.x > 210);
  assert.ok(gorilla.brokenBamboo[0]);
  const monkeyLevel = makeLevel(MONKEY, parts);
  const monkey = placeBaby(monkeyLevel, start);
  assert.ok(moveBaby(monkeyLevel, monkey, 0.2).includes('knock'));
  assert.ok(monkey.x < 210);
});

test('a baby grabs a vine, swings, and lets go', () => {
  const level = makeLevel(MONKEY, {vines: [[210, 100, 200]]});
  const baby = placeBaby(level, {x: 195, y: 300, vx: 200});
  assert.ok(moveBaby(level, baby, 0.05).includes('grab'));
  moveBaby(level, baby, 1);
  assert.equal(baby.vineIndex, 0);
  const distance = Math.hypot(baby.x - 210, baby.y - 100);
  assert.ok(Math.abs(distance - 200) < 0.001);
  assert.equal(useMove(level, baby), 'letgo');
  assert.equal(baby.vineIndex, -1);
  assert.ok(!moveBaby(level, baby, 0.05).includes('grab'));
});

test('an orangutan reaches a vine that a monkey misses', () => {
  const parts = {vines: [[210, 100, 200]]};
  const start = {x: 172, y: 300};
  for (const [kind, isGrabbing] of [[ORANGUTAN, true], [MONKEY, false]]) {
    const level = makeLevel(kind, parts);
    const events = moveBaby(level, placeBaby(level, start), TIME_STEP);
    assert.equal(events.includes('grab'), isGrabbing);
  }
});

test('a lemur leaps once in each toss', () => {
  const level = makeLevel(LEMUR);
  const baby = placeBaby(level, {x: 210, y: 300, vy: 200});
  assert.equal(useMove(level, baby), 'leap');
  assert.ok(baby.vy < 0);
  assert.equal(useMove(level, baby), undefined);
});

test('a tamarin falls more slowly under its leaf', () => {
  const level = makeLevel(TAMARIN);
  const start = {x: 210, y: 200};
  const falling = placeBaby(level, start);
  const gliding = placeBaby(level, start);
  assert.equal(useMove(level, gliding), 'leaf');
  moveBaby(level, falling, 0.5);
  moveBaby(level, gliding, 0.5);
  assert.ok(gliding.y < falling.y);
  assert.equal(useMove(level, gliding), 'close');
});

test('a monkey has no special move', () => {
  const level = makeLevel(MONKEY);
  assert.equal(useMove(level, placeBaby(level, {})), undefined);
});

test('a spout carries a baby up', () => {
  const level = makeLevel(TAMARIN, {spouts: [[210, GROUND_Y, 300]]});
  const baby = placeBaby(level, {x: 210, y: 500});
  assert.ok(moveBaby(level, baby, 0.3).includes('wet'));
  assert.ok(baby.vy < 0 && baby.y < 500);
});

test('only an elephant further on catches the baby', () => {
  const level = makeLevel(MONKEY);
  for (const [index, isCaught] of [[0, false], [1, true]]) {
    const tip = getTrunkTip(elephantAt(level, index, 0));
    const baby = placeBaby(level, {x: tip.x, y: tip.y, age: 1});
    const events = moveBaby(level, baby, TIME_STEP);
    assert.equal(events.includes('catch'), isCaught);
  }
});

test('only the last elephant walks about', () => {
  const level = makeLevel(MONKEY, {sway: 35});
  assert.equal(elephantAt(level, 0, 1).x, elephantAt(level, 0, 0).x);
  assert.notEqual(elephantAt(level, 1, 1).x, elephantAt(level, 1, 0).x);
});
