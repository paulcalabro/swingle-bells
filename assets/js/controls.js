/**
 * @fileoverview What the player can click, tap, drag, and press.
 */

import {pressSoundButton, rememberSoundBeforePress, startAudio} from './audio.js';
import {cancelPull, movePull, nudgeAim, pressToss, showHome, skipLevel, startLevel, startNextLevel, startPull, tapInAir, tossBaby} from './gameplay.js';
import {updateSoundButton} from './interface.js';
import {canvas, getElement} from './page.js';
import {getLevelsDone, isEveryLevelDone} from './progress.js';
import {game, view} from './state.js';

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
      startLevel(isEveryLevelDone() ? 0 : getLevelsDone());
  getElement('back-button').onclick = showHome;
  getElement('restart-button').onclick = () => startLevel(game.levelIndex);
  getElement('replay-button').onclick = () => startLevel(game.levelIndex);
  getElement('next-button').onclick = startNextLevel;
  getElement('skip-button').onclick = skipLevel;

  getElement('sound-button').onclick = () => {
    pressSoundButton();
    updateSoundButton();
  };
}

/**
 * Starts the sound at the first click, tap, or key.
 */
export function addAudioStart() {
  addEventListener('pointerdown', rememberSoundBeforePress, true);
  addEventListener('keydown', (event) => {
    if (!event.repeat) {
      rememberSoundBeforePress();
    }
  }, true);
  addEventListener('pointerup', startAudio);
  addEventListener('keydown', startAudio);
}

let activePointer = null;
let pointerStart = null;

/**
 * Starts pulling back, or taps if the baby is in the air.
 * @param {!PointerEvent} event
 */
function handlePointerDown(event) {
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
  startPull();
  try {
    canvas.setPointerCapture(activePointer);
  } catch (error) {
    // The pointer is already gone, so there is nothing to follow.
  }
}

/**
 * Pulls further back.
 * @param {!PointerEvent} event
 */
function handlePointerMove(event) {
  if (event.pointerId !== activePointer || !game.pull) {
    return;
  }
  const dragScale = Math.max(view.scale, 0.62);
  movePull(
      (event.clientX - pointerStart.x) / dragScale,
      (event.clientY - pointerStart.y) / dragScale);
}

/**
 * Lets go.
 * @param {!PointerEvent} event
 */
function handlePointerUp(event) {
  if (event.pointerId !== activePointer) {
    return;
  }
  activePointer = null;
  if (game.pull) {
    tossBaby();
  }
}

/**
 * Stops pulling back when the browser takes over, for example to scroll.
 * @param {!PointerEvent} event
 */
function handlePointerCancel(event) {
  if (event.pointerId === activePointer) {
    activePointer = null;
    cancelPull();
  }
}

/**
 * Lets the player pull back, let go, and tap.
 */
export function addPointerControls() {
  canvas.addEventListener('pointerdown', handlePointerDown);
  canvas.addEventListener('pointermove', handlePointerMove);
  canvas.addEventListener('pointerup', handlePointerUp);
  canvas.addEventListener('pointercancel', handlePointerCancel);
}

/** How much each arrow key changes the angle and the power of the aim. */
const ARROW_STEPS = {
  ArrowLeft: [-0.03, 0],
  ArrowRight: [0.03, 0],
  ArrowUp: [0, 0.02],
  ArrowDown: [0, -0.02],
};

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
    if (event.key === 'Escape') {
      showHome();
    } else if (event.key === ' ') {
      event.preventDefault();
      if (!event.repeat) {
        pressToss();
      }
    } else if (game.mode === 'aim' && ARROW_STEPS[event.key]) {
      event.preventDefault();
      nudgeAim(...ARROW_STEPS[event.key]);
    }
  });
}
