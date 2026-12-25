/**
 * @fileoverview Swingle Bells, a silly Christmas jungle game. Baby elephants
 * toss baby primates through the trees to light up a Christmas tree. This file
 * starts the game and keeps it running.
 */

import {addAudioStart, addButtonControls, addKeyControls, addPointerControls} from './controls.js';
import {drawFrame} from './draw/frame.js';
import {showHome, startLevel, update} from './gameplay.js';
import {createLevelButtons, resizeGame, updateSoundButton} from './interface.js';
import {TIME_STEP} from './physics.js';
import {save} from './progress.js';
import {game} from './state.js';

let lastFrameTime = 0;
let pendingTime = 0;

/**
 * Runs once for every frame the browser shows.
 * @param {number} now
 */
function runFrame(now) {
  pendingTime += Math.min(0.05, (now - lastFrameTime) / 1000 || 0);
  lastFrameTime = now;
  while (pendingTime >= TIME_STEP) {
    update();
    pendingTime -= TIME_STEP;
  }
  drawFrame();
  requestAnimationFrame(runFrame);
}

/**
 * Starts the game, in a level if there is one to go back to.
 * @param {?{levelIndex: number}} state
 */
function startGame(state) {
  updateSoundButton();
  resizeGame();
  if (state && Number.isInteger(state.levelIndex) &&
      state.levelIndex <= save.n && state.levelIndex < 15) {
    startLevel(state.levelIndex);
  } else {
    showHome();
  }
  requestAnimationFrame(runFrame);
}

createLevelButtons();
addButtonControls();
addAudioStart();
addPointerControls();
addKeyControls();
addEventListener('resize', resizeGame);

const hotReload = window.claude?.hot;
hotReload?.snapshot?.(() => ({
                        levelIndex: game.mode === 'home' ? -1 : game.levelIndex,
                      }));

if (hotReload?.ready) {
  hotReload.ready(
      (state) => startGame(state && state.levelIndex >= 0 ? state : null));
} else {
  startGame(null);
}
