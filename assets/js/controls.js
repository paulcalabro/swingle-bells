/**
 * @fileoverview What the player can click, tap, drag, and press.
 */

import {startAudio, toggleSound} from './audio.js';
import {showHome, startLevel, tapInAir, tossBaby} from './gameplay.js';
import {updateSoundButton} from './interface.js';
import {canvas, getElement} from './page.js';
import {save, storeSave} from './progress.js';
import {aim, game, view} from './state.js';

/**
 * Makes the buttons work.
 */
export function addButtonControls() {
  getElement('level-buttons').onclick = (event) => {
    const button = event.target.closest('.level-button');
    if (button) {
      startLevel(Number(button.dataset.level));
    }
  };

  getElement('play-button').onclick = () =>
      startLevel(save.n >= 15 ? 0 : save.n);
  getElement('back-button').onclick = showHome;
  getElement('restart-button').onclick = () => startLevel(game.levelIndex);
  getElement('replay-button').onclick = () => startLevel(game.levelIndex);
  getElement('next-button').onclick = () =>
      game.levelIndex === 14 ? showHome() : startLevel(game.levelIndex + 1);
  getElement('skip-button').onclick = () => {
    save.n = Math.max(save.n, game.levelIndex + 1);
    storeSave();
    if (game.levelIndex === 14) {
      showHome();
    } else {
      startLevel(game.levelIndex + 1);
    }
  };

  getElement('sound-button').onclick = () => {
    toggleSound();
    updateSoundButton();
  };
}

/**
 * Starts the sound at the first click, tap, or key.
 */
export function addAudioStart() {
  addEventListener('pointerup', startAudio);
  addEventListener('keydown', startAudio);
}

let activePointer = null;
let pointerStart = null;

/**
 * Lets the player pull back, let go, and tap.
 */
export function addPointerControls() {
  canvas.addEventListener('pointerdown', (event) => {
    if (game.mode === 'fly') {
      tapInAir();
      return;
    }
    if (game.mode !== 'aim' || activePointer !== null) {
      return;
    }
    activePointer = event.pointerId;
    pointerStart = {
      x: event.clientX,
      y: event.clientY,
    };
    game.pull = {
      x: 0,
      y: 0,
    };
    aim.isActive = 0;
    try {
      canvas.setPointerCapture(activePointer);
    } catch (error) {
      // The pointer is already gone, so there is nothing to follow.
    }
  });

  canvas.addEventListener('pointermove', (event) => {
    if (event.pointerId !== activePointer || !game.pull) {
      return;
    }
    const dragScale = Math.max(view.scale, 0.62);
    game.pull = {
      x: (event.clientX - pointerStart.x) / dragScale,
      y: (event.clientY - pointerStart.y) / dragScale,
    };
  });

  canvas.addEventListener('pointerup', (event) => {
    if (event.pointerId !== activePointer) {
      return;
    }
    activePointer = null;
    if (game.pull) {
      tossBaby();
    }
  });

  canvas.addEventListener('pointercancel', (event) => {
    if (event.pointerId === activePointer) {
      activePointer = null;
      game.pull = null;
    }
  });
}

/**
 * Lets the player aim and toss with the keyboard.
 */
export function addKeyControls() {
  addEventListener('keydown', (event) => {
    if (game.mode === 'home' || game.mode === 'win' ||
        event.target.tagName === 'BUTTON' &&
            (event.key === ' ' || event.key === 'Enter')) {
      return;
    }
    const key = event.key;
    if (key === 'Escape') {
      return showHome();
    }
    if (key === ' ') {
      event.preventDefault();
      if (event.repeat) {
        return;
      }
      if (game.mode === 'fly') {
        tapInAir();
      } else if (game.mode === 'aim') {
        if (aim.isActive) {
          tossBaby();
        } else {
          aim.isActive = 1;
        }
      }
      return;
    }
    if (game.mode === 'aim' && key.startsWith('Arrow')) {
      event.preventDefault();
      aim.isActive = 1;
      if (key === 'ArrowLeft') {
        aim.angle -= 0.03;
      }
      if (key === 'ArrowRight') {
        aim.angle += 0.03;
      }
      if (key === 'ArrowUp') {
        aim.power = Math.min(1, aim.power + 0.02);
      }
      if (key === 'ArrowDown') {
        aim.power = Math.max(0.2, aim.power - 0.02);
      }
    }
  });
}
