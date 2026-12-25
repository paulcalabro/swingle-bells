/**
 * @fileoverview What is going on in the game right now. Several files read and
 * change this.
 */

import {LEVELS} from './levels.js';

/** How the world fits in the window, in pixels. */
export const view = {
  width: 0,
  height: 0,
  scale: 1,
  offsetX: 0,
  offsetY: 0,
  pixelRatio: 1,
};

/** The state of play. */
export const game = {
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
  particles: [],
  brokenBamboo: {},
  // Where the baby was when it was caught or dropped.
  landedAt: null,
  shakeTime: 0,
  // The scenery, painted once and reused.
  backdrop: null,
  // Where the baby has just been.
  trail: [],
  // How much of the peanut trick has been heard: 0, 1, or 2.
  peanutStage: 0,
};

/** The aim when playing with the keyboard. */
export const aim = {
  angle: -1,
  power: 0.75,
  isActive: 0,
};
