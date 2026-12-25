/**
 * @fileoverview Keeps small pieces of text in this browser between visits.
 */

/**
 * Reads a stored text.
 * @param {string} key
 * @return {?string}
 */
export function readStored(key) {
  try {
    return localStorage.getItem(key);
  } catch (error) {
    // Storage can be blocked. The game works without it.
    return null;
  }
}

/**
 * Stores a text.
 * @param {string} key
 * @param {string} text
 */
export function writeStored(key, text) {
  try {
    localStorage.setItem(key, text);
  } catch (error) {
    // Storage can be blocked. The game works without it.
  }
}
