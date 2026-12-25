/**
 * @fileoverview Plays a toss without a screen, for the tests.
 */

import {buildSolids, createBaby, getBellReach, stepBaby, useMove} from '../assets/js/physics.js';

/** A toss that takes longer than this, in seconds, is stuck. */
const LONGEST_TOSS = 12;

/**
 * Plays a toss until the baby is caught or dropped.
 * @param {!Object} level
 * @param {{
 *   tosser: (number|undefined),
 *   velocity: !Array<number>,
 *   tapTimes: (!Array<number>|undefined),
 *   startTime: (number|undefined),
 *   bells: (!Array<!Array<number>>|undefined),
 *   brokenBamboo: (!Object|undefined),
 * }} toss
 * @return {{baby: !Object, events: !Array<string>, rungBells: !Set<number>}}
 */
export function playToss(level, toss) {
  const {velocity, tosser = 0, startTime = 0, bells = []} = toss;
  const solids = buildSolids(level);
  const baby = createBaby(level, tosser, velocity[0], velocity[1], startTime);
  Object.assign(baby.brokenBamboo, toss.brokenBamboo);
  const tapTimes = [...toss.tapTimes || []];
  const events = [];
  const rungBells = new Set();
  while (baby.age < LONGEST_TOSS) {
    if (baby.age >= tapTimes[0]) {
      tapTimes.shift();
      events.push(useMove(level, baby));
    }
    const newEvents = stepBaby(level, solids, baby);
    events.push(...newEvents);
    bells.forEach(([x, y], index) => {
      if (Math.hypot(baby.x - x, baby.y - y) < getBellReach(level)) {
        rungBells.add(index);
      }
    });
    if (newEvents.includes('catch') || newEvents.includes('drop')) {
      break;
    }
  }
  return {baby, events, rungBells};
}
