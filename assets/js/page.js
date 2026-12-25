/**
 * @fileoverview The page around the game: its canvas and the player's settings.
 */

/**
 * Finds an element by its ID.
 * @param {string} id
 * @return {!Element}
 */
export function getElement(id) {
  return document.getElementById(id);
}

export const canvas = getElement('game-canvas');
export const gameCtx = canvas.getContext('2d');
export const reducedMotion =
    matchMedia('(prefers-reduced-motion:reduce)').matches;
