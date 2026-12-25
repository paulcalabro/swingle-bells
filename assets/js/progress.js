/**
 * @fileoverview The player's progress, which is stored in the browser. Other
 * files can only read and change it through the functions here.
 */

import {LEVELS} from './levels.js';
import {readStored, writeStored} from './storage.js';

const STORAGE_KEY = 'swingle-bells-progress';

/**
 * Where progress was stored until version 1.0.2, in a shorter format. It is
 * only read, so that nobody who played before loses their progress.
 */
const OLD_STORAGE_KEY = 'trunk-toss';

/**
 * How many levels are done, and the best result for each of them.
 * @type {{
 *   levelsDone: number,
 *   results: !Object<number, {bells: number, isPerfect: boolean}>,
 * }}
 */
const progress =
    readProgress() || readOldProgress() || {levelsDone: 0, results: {}};

/**
 * Reads a stored object.
 * @param {string} key
 * @return {?Object}
 */
function readObject(key) {
  try {
    return JSON.parse(readStored(key));
  } catch (error) {
    // Something else wrote this, so it is of no use here.
    return null;
  }
}

/**
 * Reads the stored progress.
 * @return {?Object}
 */
function readProgress() {
  const stored = readObject(STORAGE_KEY);
  return stored && stored.results ? stored : null;
}

/**
 * Reads the progress from the old format: n is how many levels are done, and r
 * has the results, where s is the bells and p is 1 if it was perfect.
 * @return {?Object}
 */
function readOldProgress() {
  const stored = readObject(OLD_STORAGE_KEY);
  if (!stored || !stored.r) {
    return null;
  }
  const results = {};
  for (const [index, result] of Object.entries(stored.r)) {
    results[index] = {bells: result.s, isPerfect: !!result.p};
  }
  return {levelsDone: stored.n || 0, results};
}

/**
 * Marks a level as done, which opens the next one.
 * @param {number} index
 */
export function completeLevel(index) {
  progress.levelsDone = Math.max(progress.levelsDone, index + 1);
  writeStored(STORAGE_KEY, JSON.stringify(progress));
}

/**
 * Marks a level as done with a result. The best result counts.
 * @param {number} index
 * @param {number} bells
 * @param {boolean} isPerfect
 */
export function recordResult(index, bells, isPerfect) {
  const best = getResult(index);
  progress.results[index] = {
    bells: best ? Math.max(best.bells, bells) : bells,
    isPerfect: isPerfect || !!best && best.isPerfect,
  };
  completeLevel(index);
}

/**
 * How many levels are done, whether they were played or skipped.
 * @return {number}
 */
export function getLevelsDone() {
  return progress.levelsDone;
}

/**
 * Whether all levels are done, whether they were played or skipped.
 * @return {boolean}
 */
export function isEveryLevelDone() {
  return progress.levelsDone >= LEVELS.length;
}

/**
 * Whether all levels were played to the end, with none skipped.
 * @return {boolean}
 */
export function hasEveryResult() {
  return Object.keys(progress.results).length >= LEVELS.length;
}

/**
 * The best result for a level, if there is one.
 * @param {number} index
 * @return {({bells: number, isPerfect: boolean}|undefined)}
 */
export function getResult(index) {
  return progress.results[index];
}

/**
 * How many bells have been collected in all levels.
 * @return {number}
 */
export function countBells() {
  return Object.values(progress.results)
      .reduce((sum, result) => sum + result.bells, 0);
}
