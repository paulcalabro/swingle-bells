/**
 * @fileoverview The player's progress, which is stored in the browser.
 */

/**
 * The progress, as stored in the browser. n is how many levels are done, and r
 * has a result for each of them: s is its bells, and p is 1 if it was perfect.
 * These short names stay as they are, so that stored progress keeps working.
 */
export const save = loadSave();

/**
 * Reads the stored progress, or starts afresh.
 * @return {{n: number, r: !Object}}
 */
function loadSave() {
  try {
    const stored = JSON.parse(localStorage.getItem('trunk-toss'));
    if (stored && stored.r) {
      return stored;
    }
  } catch (error) {
    // Storage can be blocked. The game works without it.
  }
  return {n: 0, r: {}};
}

/**
 * Stores the progress in this browser.
 */
export function storeSave() {
  try {
    localStorage.setItem('trunk-toss', JSON.stringify(save));
  } catch (error) {
    // Storage can be blocked. The game works without it.
  }
}

/**
 * How many bells have been collected in all levels.
 * @return {number}
 */
export function countBells() {
  return Object.values(save.r).reduce((sum, result) => sum + result.s, 0);
}
