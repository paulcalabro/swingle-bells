/**
 * @fileoverview The text, buttons, and win panel around the canvas.
 */

import {isSoundOn} from './audio.js';
import {LEVEL_SPOTS, toTreeX, toTreeY, TREE_SCALE} from './draw/tree.js';
import {GROUND_Y, KIND_NAMES, LEVELS, WORLD_HEIGHT, WORLD_WIDTH} from './levels.js';
import {clamp} from './math.js';
import {canvas, getElement} from './page.js';
import {countBells, getLevelsDone, getResult, hasEveryResult, isEveryLevelDone} from './progress.js';
import {game, updateView, view} from './state.js';

/**
 * Updates the text and the level buttons on the title screen.
 */
function updateTitleScreen() {
  const allDone = isEveryLevelDone();
  const litCount = countBells();
  getElement('title-tagline').textContent = allDone ?
      'Merry Christmas!' :
      litCount ?
      `Powered by peanuts and poor judgement\n${litCount} of 45 lights lit` :
      'Powered by peanuts and poor judgement';
  getElement('play-button').textContent = allDone ? 'Play again' :
      getLevelsDone()                             ? 'Keep going' :
                                                    'Play';
  [...getElement('level-buttons').children].forEach((button, index) => {
    button.disabled = index > getLevelsDone();
    button.setAttribute(
        'aria-label',
        `Level ${index + 1}, ${LEVELS[index].name}, ${
            KIND_NAMES[LEVELS[index].kind]}${
            index > getLevelsDone() ? ', locked' :
                getResult(index)    ? `, ${getResult(index).bells} of 3 bells` :
                                      ''}`);
  });
}

/**
 * The picture of a bell in the win panel.
 * @param {boolean} isRung
 * @return {string}
 */
function getBellIcon(isRung) {
  const fill = isRung ? '#ffd23f' : '#efe0c4';
  const stroke = isRung ? '#d98a12' : '#dcc7a6';
  return `
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <g fill="${fill}" stroke="${stroke}" stroke-width="1.5"
          stroke-linejoin="round">
        <circle cx="12" cy="20" r="2"/>
        <path d="M12 3c4 0 5.5 3 5.5 7 0 4 1 5.5 3 8h-17c2-2.5 3-4 3-8
            0-4 1.5-7 5.5-7z"/>
      </g>
    </svg>`;
}

/**
 * Shows the result of a finished level.
 */
function showWinPanel() {
  const bellCount = game.bells.filter((bell) => bell.isRung).length;
  const isLast = game.levelIndex === LEVELS.length - 1;
  const allDone = isLast && hasEveryResult();
  getElement('win-bells').innerHTML =
      [0, 1, 2].map((index) => getBellIcon(index < bellCount)).join('');
  getElement('win-bells').setAttribute('aria-label', bellCount + ' of 3 bells');
  const isPerfect = bellCount === 3 && !game.dropCount;
  let title = [
    'Safe landing!', 'Nice catch!', 'Lovely toss!', 'All three bells!'
  ][bellCount];
  let message = 'More bells light more of the tree.';
  if (isLast) {
    title = 'Merry Christmas!';
    message = allDone ?
        'Every little one made it, and the tree is shining for you.' :
        'Every little one made it. The tree is waiting for you.';
  } else if (isPerfect) {
    title = 'Perfect toss!';
    message = 'Three bells and not a single tumble.';
  } else if (bellCount === 3) {
    message = 'Get them with no tumbles for a gold ring.';
  }
  getElement('win-title').textContent = title;
  getElement('win-message').textContent = message;
  getElement('next-button').textContent = isLast ? 'See the tree' : 'Next';
  getElement('win-panel').hidden = false;
  getElement('next-button').focus({
    preventScroll: true,
  });
}

/**
 * Updates the text, the buttons, and the panels around the canvas. Called when
 * the game changes.
 */
export function updateInterface() {
  const isHome = game.mode === 'home';
  getElement('title-screen').hidden = !isHome;
  for (const id
           of ['back-button', 'restart-button', 'level-name',
               'toolbar-spacer']) {
    getElement(id).hidden = isHome;
  }
  getElement('game-toolbar').style.justifyContent = isHome ? 'flex-end' : '';
  getElement('win-panel').hidden = true;
  if (isHome) {
    getElement('game-tip').textContent = '';
    getElement('skip-bar').hidden = true;
    updateTitleScreen();
    return;
  }
  getElement('level-name').textContent =
      `${game.levelIndex + 1}. ${game.level.name}`;
  getElement('game-tip').textContent = game.mode === 'win' ?
      '' :
      game.dropCount >= 4 && game.mode === 'aim' ?
      'Try matching the golden dots' :
      game.level.tip;
  getElement('skip-bar').hidden = !(game.dropCount >= 6 && game.mode === 'aim');
  if (game.mode === 'win') {
    showWinPanel();
  }
}

/**
 * Fits the game to the window.
 */
export function resizeGame() {
  updateView({width: innerWidth, height: innerHeight});
  if (!view.width || !view.height) {
    return;
  }
  const scale = Math.min(view.width / WORLD_WIDTH, view.height / WORLD_HEIGHT);
  updateView({
    scale,
    offsetX: (view.width - WORLD_WIDTH * scale) / 2,
    offsetY: (view.height - WORLD_HEIGHT * scale) * 0.62,
    pixelRatio: Math.min(2, devicePixelRatio || 1),
  });
  canvas.width = view.width * view.pixelRatio;
  canvas.height = view.height * view.pixelRatio;
  const toPixels = (y) => view.offsetY + y * view.scale + 'px';
  const heading = getElement('title-heading');
  heading.style.fontSize = clamp(50 * view.scale, 28, 60) + 'px';
  heading.style.top = toPixels(112);
  getElement('title-tagline').style.top = toPixels(170);
  getElement('title-tagline').style.fontSize =
      clamp(18 * view.scale, 14, 20) + 'px';
  getElement('play-button').style.top =
      Math.min(view.offsetY + (GROUND_Y + 6) * view.scale, view.height - 54) +
      'px';
  getElement('game-tip').style.top = toPixels(GROUND_Y + 11);
  getElement('game-tip').style.fontSize = clamp(18 * view.scale, 15, 20) + 'px';
  getElement('skip-bar').style.top = toPixels(84);
  getElement('game-tip').style.maxWidth =
      view.width / view.scale < 960 ? 204 * view.scale + 'px' : '400px';
  [...getElement('level-buttons').children].forEach((button, index) => {
    const buttonSize = 54 * view.scale * TREE_SCALE;
    Object.assign(button.style, {
      left: view.offsetX + toTreeX(LEVEL_SPOTS[index][0]) * view.scale -
          buttonSize / 2 + 'px',
      top: view.offsetY + toTreeY(LEVEL_SPOTS[index][1]) * view.scale -
          buttonSize / 2 + 'px',
      width: buttonSize + 'px',
      height: buttonSize + 'px',
    });
  });
}

/**
 * Adds a button for each level to the tree on the title screen.
 */
export function createLevelButtons() {
  getElement('level-buttons').innerHTML =
      LEVELS
          .map(
              (unused, index) => `<button class="level-button" data-level="${
                  index}"></button>`)
          .join('');
}

/**
 * Shows whether the sound is on. Called when that changes.
 */
export function updateSoundButton() {
  getElement('sound-waves')
      .setAttribute(
          'd',
          isSoundOn() ? 'M16.5 9a4 4 0 0 1 0 6M19 6.5a8 8 0 0 1 0 11' :
                        'M17 9.5l5 5M22 9.5l-5 5');
  getElement('sound-button')
      .setAttribute(
          'aria-label', isSoundOn() ? 'Turn sound off' : 'Turn sound on');
}
