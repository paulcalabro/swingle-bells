/**
 * @fileoverview What is going on in the game right now. Every file can read
 * this, but setting a field of game, aim, or view is an error. Only gameplay.js
 * calls updateGame and updateAim, and only interface.js calls updateView.
 */

import {LEVELS} from './levels.js';

/**
 * Makes an object that shows the fields of another, but cannot change them.
 * @param {!Object} source
 * @return {!Object}
 */
function createReadOnlyView(source) {
  const result = {};
  for (const key of Object.keys(source)) {
    Object.defineProperty(result, key, {get: () => source[key]});
  }
  return Object.freeze(result);
}

const viewState = {
  width: 0,
  height: 0,
  scale: 1,
  offsetX: 0,
  offsetY: 0,
  pixelRatio: 1,
};

const gameState = {
  // Seconds since the game started.
  clock: 0,
  // 'home', 'aim', 'fly', 'drop', 'relay', 'caught', or 'win'.
  mode: 'home',
  levelIndex: 0,
  level: LEVELS[0],
  // What a baby can bump into in this level.
  solids: [],
  // The baby in the air, or null.
  baby: null,
  // Which elephant tosses next.
  tosserIndex: 0,
  bells: [],
  dropCount: 0,
  // How far the player has pulled back, or null.
  pull: null,
  // Seconds since the mode last changed.
  modeTime: 0,
  // When the title screen opened.
  homeOpenedAt: 0,
  particles: [],
  brokenBamboo: {},
  // Where the baby was when it was caught or dropped.
  landedAt: null,
  shakeTime: 0,
  // When each mushroom was last bounced on.
  mushroomBounces: {},
  // Where the baby has just been.
  trail: [],
  // How much of the peanut trick has been heard: 0, 1, or 2.
  peanutStage: 0,
};

const aimState = {
  angle: -1,
  power: 0.75,
  isActive: 0,
};

/** How the world fits in the window, in pixels. */
export const view = createReadOnlyView(viewState);

/** The state of play. */
export const game = createReadOnlyView(gameState);

/** The aim when playing with the keyboard. */
export const aim = createReadOnlyView(aimState);

/**
 * Changes how the world fits in the window. For interface.js only.
 * @param {!Object} changes
 */
export function updateView(changes) {
  Object.assign(viewState, changes);
}

/**
 * Changes the state of play. For gameplay.js only.
 * @param {!Object} changes
 */
export function updateGame(changes) {
  Object.assign(gameState, changes);
}

/**
 * Changes the aim. For gameplay.js only.
 * @param {!Object} changes
 */
export function updateAim(changes) {
  Object.assign(aimState, changes);
}
