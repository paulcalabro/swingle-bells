/**
 * @fileoverview Small math helpers.
 */

export const TAU = Math.PI * 2;
export const sin = Math.sin;
export const cos = Math.cos;

/**
 * A random number from min to max.
 * @param {number} min
 * @param {number} max
 * @return {number}
 */
export function randomBetween(min, max) {
  return min + Math.random() * (max - min);
}

/**
 * A point part of the way from start to end.
 * @param {number} start
 * @param {number} end
 * @param {number} amount
 * @return {number}
 */
export function lerp(start, end, amount) {
  return start + (end - start) * amount;
}

/**
 * Keeps a value between min and max.
 * @param {number} value
 * @param {number} min
 * @param {number} max
 * @return {number}
 */
export function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

/**
 * Makes a random number generator that always gives the same numbers.
 * @param {number} seed
 * @return {function(): number}
 */
export function createRandom(seed) {
  return () => {
    seed = seed * 16807 % 2147483647;
    return seed / 2147483647;
  };
}

/**
 * The part of a number after the decimal point.
 * @param {number} value
 * @return {number}
 */
export function getFraction(value) {
  return value - Math.floor(value);
}
