/**
 * @fileoverview Playing a level, from the toss to the catch.
 */

import {getBeat, hasMusicStarted, playSound} from './audio.js';
import {PEANUT_TIMES} from './draw/clown.js';
import {scheduleSanta} from './draw/santa.js';
import {BULB_COLORS, refreshBackdrop} from './draw/scenery.js';
import {snowLevel} from './draw/snow.js';
import {showWinPanel, updateInterface} from './interface.js';
import {BELL_DATA, GROUND_Y, LEVELS} from './levels.js';
import {clamp, cos, randomBetween, sin, TAU} from './math.js';
import {getElement, reducedMotion} from './page.js';
import {buildSolids, createBaby, elephantAt, getBellReach, getTrunkTip, MAX_TOSS_SPEED, stepBaby, TIME_STEP, useMove} from './physics.js';
import {completeLevel, recordResult} from './progress.js';
import {aim, game, updateAim, updateGame} from './state.js';

/**
 * Throws out particles. Shape 0 is a dot, 1 a leaf and 2 a heart.
 * @param {number} x
 * @param {number} y
 * @param {number} count
 * @param {(string|!Array<string>)} color
 * @param {number=} speed
 * @param {number=} shape
 */
function addParticles(x, y, count, color, speed = 140, shape = 0) {
  for (let i = 0; i < count; i++) {
    const angle = randomBetween(0, TAU);
    const velocity = randomBetween(0.3, 1) * speed;
    game.particles.push({
      x,
      y,
      vx: cos(angle) * velocity,
      vy: sin(angle) * velocity - speed * 0.4,
      life: randomBetween(0.5, 1.1),
      angle: randomBetween(0, 6),
      color: Array.isArray(color) ? color[i % color.length] : color,
      shape,
    });
  }
}

/**
 * Where the next toss starts.
 * @return {{x: number, y: number}}
 */
export function getTossStart() {
  return getTrunkTip(elephantAt(game.level, game.tosserIndex, game.clock));
}

/**
 * The toss being aimed, or null.
 * @return {?{x: number, y: number, power: number}}
 */
export function getTossVelocity() {
  if (game.pull) {
    const distance = Math.hypot(game.pull.x, game.pull.y);
    const power = clamp(distance / 130, 0, 1);
    return distance < 14 ? null : {
      x: -game.pull.x / distance * power * MAX_TOSS_SPEED,
      y: -game.pull.y / distance * power * MAX_TOSS_SPEED,
      power,
    };
  }
  if (aim.isActive) {
    return {
      x: cos(aim.angle) * aim.power * MAX_TOSS_SPEED,
      y: sin(aim.angle) * aim.power * MAX_TOSS_SPEED,
      power: aim.power,
    };
  }
  return null;
}

/**
 * The angle that the keyboard aim starts from: up, and the way that the
 * elephant faces.
 * @param {number} tosserIndex
 * @return {number}
 */
function getStartAngle(tosserIndex) {
  return game.level.elephants[tosserIndex][2] > 0 ? -1 : -2.14;
}

/**
 * Starts pulling back.
 */
export function startPull() {
  updateGame({pull: {x: 0, y: 0}});
  updateAim({isActive: 0});
}

/**
 * Changes how far the player has pulled back.
 * @param {number} x
 * @param {number} y
 */
export function movePull(x, y) {
  updateGame({pull: {x, y}});
}

/**
 * Stops pulling back, without a toss.
 */
export function cancelPull() {
  updateGame({pull: null});
}

/**
 * Turns the keyboard aim, and makes it stronger or weaker.
 * @param {number} angleStep
 * @param {number} powerStep
 */
export function nudgeAim(angleStep, powerStep) {
  updateAim({
    isActive: 1,
    angle: aim.angle + angleStep,
    power: clamp(aim.power + powerStep, 0.2, 1),
  });
}

/**
 * Does what the space bar does: shows the aim, tosses, or taps.
 */
export function pressToss() {
  if (game.mode === 'fly') {
    tapInAir();
  } else if (game.mode === 'aim') {
    if (aim.isActive) {
      tossBaby();
    } else {
      updateAim({isActive: 1});
    }
  }
}

/**
 * Hides the panels, and shows the scenery and the text for the current mode.
 */
function refreshScreen() {
  getElement('win-panel').hidden = true;
  getElement('skip-bar').hidden = true;
  refreshBackdrop();
  updateInterface();
}

/**
 * Starts a level.
 * @param {number} index
 */
export function startLevel(index) {
  const bells = BELL_DATA[index] ? BELL_DATA[index].bells : [];
  updateGame({
    levelIndex: index,
    level: LEVELS[index],
    solids: buildSolids(LEVELS[index]),
    tosserIndex: 0,
    dropCount: 0,
    brokenBamboo: {},
    mushroomBounces: {},
    bells: bells.map(([x, y]) => ({x, y, isRung: 0})),
    baby: null,
    pull: null,
    particles: [],
    trail: [],
    mode: 'aim',
    modeTime: 0,
  });
  updateAim({isActive: 0, angle: getStartAngle(0)});
  refreshScreen();
}

/**
 * Goes on to the next level, or to the title screen after the last one.
 */
export function startNextLevel() {
  if (game.levelIndex === LEVELS.length - 1) {
    showHome();
  } else {
    startLevel(game.levelIndex + 1);
  }
}

/**
 * Skips the level, which counts as done but has no result.
 */
export function skipLevel() {
  completeLevel(game.levelIndex);
  startNextLevel();
}

/**
 * Goes back to the title screen.
 */
export function showHome() {
  updateGame({mode: 'home', baby: null, pull: null, particles: []});
  scheduleSanta();
  refreshScreen();
}

/**
 * Tosses the baby the way it is aimed.
 */
export function tossBaby() {
  const velocity = getTossVelocity();
  cancelPull();
  updateAim({isActive: 0});
  if (!velocity || game.mode !== 'aim') {
    return;
  }
  const baby = createBaby(
      game.level, game.tosserIndex, velocity.x, velocity.y, game.clock);
  Object.assign(baby.brokenBamboo, game.brokenBamboo);
  updateGame({baby, mode: 'fly', modeTime: 0, trail: []});
  playSound('toss');
  playSound('honk');
  updateInterface();
}

/**
 * Handles a tap while the baby is in the air.
 */
export function tapInAir() {
  const move = useMove(game.level, game.baby);
  if (move) {
    playSound(move);
    if (move === 'leap') {
      addParticles(game.baby.x, game.baby.y + 20, 8, '#ffffffcc', 90);
    }
  }
}

/**
 * Plays the sound of a grab, a knock, or a bounce. Knocks can follow each other
 * too fast to hear them all.
 * @param {string} event
 */
function playContactSound(event) {
  if (event !== 'knock' || game.clock - (game.baby.knockedAt || -1) > 0.12) {
    game.baby.knockedAt = game.clock;
    playSound(event);
  }
}

/**
 * Shakes off some snow when the baby knocks into something.
 */
function handleKnock() {
  if (snowLevel && game.clock - (game.baby.snowedAt || -1) > 0.2) {
    game.baby.snowedAt = game.clock;
    addParticles(game.baby.x, game.baby.y, 7, '#ffffff', 110);
  }
}

/**
 * Squashes the mushroom that the baby bounced on, which is the nearest one.
 */
function handleBounce() {
  if (snowLevel) {
    addParticles(game.baby.x, game.baby.y + 14, 14, '#ffffff', 190);
  }
  const distances = game.level.mushrooms.map(
      (mushroom) => Math.abs(mushroom[0] - game.baby.x));
  const nearest = distances.indexOf(Math.min(...distances));
  game.mushroomBounces[nearest] = game.clock;
  addParticles(game.baby.x, game.baby.y + 14, 8, '#fff3d9', 110);
}

/**
 * Breaks bamboo.
 */
function handleSmash() {
  playSound('smash');
  addParticles(
      game.baby.x, game.baby.y, 18, ['#9ccc4a', '#d3ee8a', '#5d8a2a'], 260, 1);
  updateGame({shakeTime: reducedMotion ? 0 : 0.25});
}

/**
 * Ends a toss on the ground. All bamboo grows back.
 */
function handleDrop() {
  const landedAt = {
    x: game.baby.x,
    y: Math.min(game.baby.y, GROUND_Y - 24),
  };
  updateGame({
    mode: 'drop',
    modeTime: 0,
    dropCount: game.dropCount + 1,
    landedAt,
    brokenBamboo: {},
  });
  addParticles(
      landedAt.x, landedAt.y + 16, 16, ['#5cc48b', '#3fa877', '#ffd98a'], 170,
      1);
  if (snowLevel) {
    addParticles(landedAt.x, landedAt.y + 18, 22, '#ffffff', 230);
  }
  playSound('drop');
  updateInterface();
}

/**
 * Ends a toss in a trunk, which finishes the level if it is the last elephant.
 */
function handleCatch() {
  const {x, y, caughtBy, brokenBamboo} = game.baby;
  const isLast = caughtBy === game.level.elephants.length - 1;
  updateGame({
    mode: isLast ? 'caught' : 'relay',
    modeTime: 0,
    tosserIndex: caughtBy,
    landedAt: {x, y},
    brokenBamboo: {...game.brokenBamboo, ...brokenBamboo},
  });
  addParticles(x, y - 10, 10, ['#ff5d7a', '#ff9db0'], 120, 2);
  playSound('toot');
  if (isLast) {
    updateGame({peanutStage: 0});
    playSound('win');
    addParticles(x, y, 26, BULB_COLORS, 260, 1);
    const bellCount = game.bells.filter((bell) => bell.isRung).length;
    recordResult(
        game.levelIndex, bellCount, bellCount === 3 && !game.dropCount);
  }
  updateInterface();
}

/**
 * Reacts to something that happened to the baby.
 * @param {string} event
 */
function handleEvent(event) {
  switch (event) {
    case 'grab':
      playContactSound(event);
      break;
    case 'knock':
      playContactSound(event);
      handleKnock();
      break;
    case 'boing':
      playContactSound(event);
      handleBounce();
      break;
    case 'smash':
      handleSmash();
      break;
    case 'wet':
      if (Math.random() < 0.15) {
        addParticles(game.baby.x, game.baby.y + 14, 1, '#d5f6ff', 90);
      }
      break;
    case 'drop':
      handleDrop();
      break;
    case 'catch':
      handleCatch();
      break;
    default:
      break;
  }
}

let lastBeat = -1;

/**
 * Plays the puffs and the whizz of the balloon clown, for a quarter of the
 * time.
 */
function playBalloonSounds() {
  if (!hasMusicStarted()) {
    return;
  }
  const beat = Math.floor(getBeat());
  if (beat === lastBeat) {
    return;
  }
  lastBeat = beat;
  if (beat % 32 >= 24) {
    const phase = beat % 8;
    if (phase < 6) {
      playSound('puff', phase);
    }
    if (phase === 7) {
      playSound('whizz');
    }
  }
}

/**
 * Rings the bells that the baby touches.
 */
function ringBells() {
  for (const bell of game.bells) {
    if (!bell.isRung &&
        Math.hypot(game.baby.x - bell.x, game.baby.y - bell.y) <
            getBellReach(game.level)) {
      bell.isRung = 1;
      addParticles(bell.x, bell.y, 10, ['#ffd23f', '#fff0b0'], 150);
      playSound('star');
      updateInterface();
    }
  }
}

/**
 * Moves the baby through the air.
 */
function updateFlight() {
  const baby = game.baby;
  baby.time = game.clock - TIME_STEP;
  const events = stepBaby(game.level, game.solids, baby);
  const targetRotation =
      baby.vineIndex >= 0 ? -baby.swingAngle : clamp(baby.vx / 900, -0.5, 0.5);
  baby.rotation += (targetRotation - baby.rotation) * 0.08;
  ringBells();
  if (Math.round(baby.age / TIME_STEP) % 5 === 0) {
    game.trail.push([baby.x, baby.y]);
    if (game.trail.length > 26) {
      game.trail.shift();
    }
  }
  for (const event of events) {
    if (game.mode !== 'fly') {
      break;
    }
    handleEvent(event);
  }
}

/**
 * Lets the player aim again.
 */
function returnToAim() {
  updateGame({mode: 'aim', baby: null, modeTime: 0});
  updateInterface();
}

/**
 * Plays the sounds of the peanut trick, then shows the win panel.
 */
function updateCelebration() {
  if (!game.peanutStage && game.modeTime > PEANUT_TIMES[0]) {
    updateGame({peanutStage: 1});
    playSound('leaf');
  }
  if (game.peanutStage === 1 && game.modeTime > PEANUT_TIMES[2]) {
    updateGame({peanutStage: 2});
    playSound('crunch');
    const elephant =
        elephantAt(game.level, game.level.elephants.length - 2, game.clock);
    addParticles(
        elephant.x + elephant.facing * 42, elephant.y - 44, 9,
        ['#e3ab5c', '#b87c34', '#ffe0a8'], 80);
  }
  if (game.modeTime > 2.2) {
    updateGame({mode: 'win'});
    showWinPanel();
  }
}

/**
 * Moves the particles, and drops those that are done.
 */
function updateParticles() {
  for (const particle of game.particles) {
    particle.x += particle.vx * TIME_STEP;
    particle.y += particle.vy * TIME_STEP;
    particle.vy += (particle.shape === 2 ? -60 : 260) * TIME_STEP;
    particle.life -= TIME_STEP;
    particle.angle += 3 * TIME_STEP;
  }
  updateGame({
    particles: game.particles.filter((particle) => particle.life > 0),
  });
}

/**
 * Moves the whole game on by one time step.
 */
export function update() {
  updateGame({
    clock: game.clock + TIME_STEP,
    modeTime: game.modeTime + TIME_STEP,
  });
  playBalloonSounds();
  if (game.mode === 'fly') {
    updateFlight();
  } else if (game.mode === 'drop' && game.modeTime > 1.15) {
    returnToAim();
  } else if (game.mode === 'relay' && game.modeTime > 0.35) {
    updateAim({angle: getStartAngle(game.tosserIndex)});
    returnToAim();
  } else if (game.mode === 'caught') {
    updateCelebration();
  }
  updateParticles();
  updateGame({shakeTime: Math.max(0, game.shakeTime - TIME_STEP)});
}
