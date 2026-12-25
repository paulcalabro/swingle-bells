/**
 * @fileoverview Swingle Bells, a silly Christmas jungle game. Baby elephants
 * toss baby primates through the trees to light up a Christmas tree. This file
 * starts the game and keeps it running.
 */

import {loadMusic, onSoundChange} from './audio.js';
import {addAudioStart, addButtonControls, addKeyControls, addPointerControls} from './controls.js';
import {drawFrame} from './draw/frame.js';
import {onGameChange, showHome, update} from './gameplay.js';
import {createLevelButtons, resizeGame, updateInterface, updateSoundButton} from './interface.js';
import {TIME_STEP} from './physics.js';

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

createLevelButtons();
addButtonControls();
addAudioStart();
addPointerControls();
addKeyControls();
addEventListener('resize', resizeGame);

onGameChange(updateInterface);
onSoundChange(updateSoundButton);
updateSoundButton();
resizeGame();
showHome();
loadMusic();
requestAnimationFrame(runFrame);
