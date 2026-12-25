/**
 * @fileoverview Checks that every level can be finished with all its bells.
 */

import assert from 'node:assert/strict';
import {test} from 'node:test';

import {BELL_DATA, GROUND_Y, LEVELS, WORLD_WIDTH} from '../assets/js/levels.js';

import {playToss} from './toss.js';

/**
 * When to tap, in seconds after each toss, and when to toss. Only the levels
 * that need this are here. The tosses themselves are in BELL_DATA.
 */
const TIMINGS = {
  'Leaping lemur': [{tapTimes: [0.81]}],
  'Mind the gap': [{tapTimes: [1.06]}],
  'Christmas Eve': [{}, {tapTimes: [0.78], startTime: 6}],
};

test('there are 15 levels with 3 bells each', () => {
  assert.equal(LEVELS.length, 15);
  assert.equal(BELL_DATA.length, 15);
  for (const {bells} of BELL_DATA) {
    assert.equal(bells.length, 3);
    for (const [x, y] of bells) {
      assert.ok(x > 0 && x < WORLD_WIDTH && y > 0 && y < GROUND_Y);
    }
  }
});

LEVELS.forEach((level, index) => {
  test(`level ${index + 1}, ${level.name}, can be finished perfectly`, () => {
    const {bells, tosses} = BELL_DATA[index];
    assert.equal(tosses.length, level.elephants.length - 1);
    const rungBells = new Set();
    let brokenBamboo = {};
    tosses.forEach((velocity, tosser) => {
      const timing = (TIMINGS[level.name] || [])[tosser];
      const result =
          playToss(level, {velocity, tosser, bells, brokenBamboo, ...timing});
      assert.equal(result.events.at(-1), 'catch', `toss ${tosser + 1} missed`);
      assert.equal(result.baby.caughtBy, tosser + 1);
      result.rungBells.forEach((bell) => rungBells.add(bell));
      brokenBamboo = result.baby.brokenBamboo;
    });
    assert.equal(rungBells.size, 3);
  });
});
