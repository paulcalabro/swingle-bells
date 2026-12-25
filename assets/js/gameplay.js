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
import {save, storeSave} from './progress.js';
import {aim, game} from './state.js';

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
 * Starts a level.
 * @param {number} index
 */
export function startLevel(index) {
  game.levelIndex = index;
  game.level = LEVELS[index];
  game.solids = buildSolids(game.level);
  game.tosserIndex = 0;
  game.dropCount = 0;
  game.brokenBamboo = {};
  game.bells =
      (BELL_DATA[index] ? BELL_DATA[index].bells : []).map((point) => ({
                                                             x: point[0],
                                                             y: point[1],
                                                             isRung: 0,
                                                           }));
  game.baby = null;
  game.pull = null;
  aim.isActive = 0;
  aim.angle = game.level.elephants[0][2] > 0 ? -1 : -2.14;
  game.particles = [];
  game.trail = [];
  game.mode = 'aim';
  game.modeTime = 0;
  getElement('win-panel').hidden = true;
  getElement('skip-bar').hidden = true;
  refreshBackdrop();
  updateInterface();
}

/**
 * Goes back to the title screen.
 */
export function showHome() {
  game.mode = 'home';
  scheduleSanta();
  game.baby = null;
  game.pull = null;
  game.particles = [];
  getElement('win-panel').hidden = true;
  getElement('skip-bar').hidden = true;
  refreshBackdrop();
  updateInterface();
}

/**
 * Tosses the baby the way it is aimed.
 */
export function tossBaby() {
  const velocity = getTossVelocity();
  game.pull = null;
  aim.isActive = 0;
  if (!velocity || game.mode !== 'aim') {
    return;
  }
  game.baby = createBaby(
      game.level, game.tosserIndex, velocity.x, velocity.y, game.clock);
  Object.assign(game.baby.brokenBamboo, game.brokenBamboo);
  game.mode = 'fly';
  game.modeTime = 0;
  game.trail = [];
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
 * Reacts to something that happened to the baby.
 * @param {string} event
 */
function handleEvent(event) {
  if (event === 'grab' || event === 'knock' || event === 'boing') {
    if (event !== 'knock' || game.clock - (game.baby.knockedAt || -1) > 0.12) {
      game.baby.knockedAt = game.clock;
      playSound(event);
    }
  }
  if (event === 'knock' && snowLevel &&
      game.clock - (game.baby.snowedAt || -1) > 0.2) {
    game.baby.snowedAt = game.clock;
    addParticles(game.baby.x, game.baby.y, 7, '#ffffff', 110);
  }
  if (event === 'boing') {
    if (snowLevel) {
      addParticles(game.baby.x, game.baby.y + 14, 14, '#ffffff', 190);
    }
    let nearest = null;
    for (const mushroom of game.level.mushrooms) {
      if (!nearest ||
          Math.abs(mushroom[0] - game.baby.x) <
              Math.abs(nearest[0] - game.baby.x)) {
        nearest = mushroom;
      }
    }
    nearest.bouncedAt = game.clock;
    addParticles(game.baby.x, game.baby.y + 14, 8, '#fff3d9', 110);
  }
  if (event === 'smash') {
    playSound(event);
    addParticles(
        game.baby.x, game.baby.y, 18, ['#9ccc4a', '#d3ee8a', '#5d8a2a'], 260,
        1);
    game.shakeTime = reducedMotion ? 0 : 0.25;
  }
  if (event === 'wet' && Math.random() < 0.15) {
    addParticles(game.baby.x, game.baby.y + 14, 1, '#d5f6ff', 90);
  }
  if (event === 'drop') {
    game.mode = 'drop';
    game.modeTime = 0;
    game.dropCount++;
    game.landedAt = {
      x: game.baby.x,
      y: Math.min(game.baby.y, GROUND_Y - 24),
    };
    addParticles(
        game.baby.x, game.landedAt.y + 16, 16,
        ['#5cc48b', '#3fa877', '#ffd98a'], 170, 1);
    if (snowLevel) {
      addParticles(game.baby.x, game.landedAt.y + 18, 22, '#ffffff', 230);
    }
    playSound('drop');
    game.brokenBamboo = {};
    updateInterface();
  }
  if (event === 'catch') {
    Object.assign(game.brokenBamboo, game.baby.brokenBamboo);
    game.landedAt = {
      x: game.baby.x,
      y: game.baby.y,
    };
    game.tosserIndex = game.baby.caughtBy;
    addParticles(
        game.baby.x, game.baby.y - 10, 10, ['#ff5d7a', '#ff9db0'], 120, 2);
    playSound('toot');
    game.modeTime = 0;
    if (game.tosserIndex === game.level.elephants.length - 1) {
      game.mode = 'caught';
      game.peanutStage = 0;
      playSound('win');
      addParticles(game.baby.x, game.baby.y, 26, BULB_COLORS, 260, 1);
      const bellCount = game.bells.filter((bell) => bell.isRung).length;
      const best = save.r[game.levelIndex] || {
        s: 0,
        p: 0,
      };
      save.r[game.levelIndex] = {
        s: Math.max(best.s, bellCount),
        p: best.p || (bellCount === 3 && !game.dropCount ? 1 : 0),
      };
      save.n = Math.max(save.n, game.levelIndex + 1);
      storeSave();
    } else {
      game.mode = 'relay';
    }
    updateInterface();
  }
}

let lastBeat = -1;

/**
 * Moves the whole game on by one time step.
 */
export function update() {
  game.clock += TIME_STEP;
  game.modeTime += TIME_STEP;
  if (hasMusicStarted()) {
    const beat = Math.floor(getBeat());
    if (beat !== lastBeat) {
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
  }
  if (game.mode === 'fly') {
    game.baby.time = game.clock - TIME_STEP;
    const events = stepBaby(game.level, game.solids, game.baby);
    game.baby.rotation +=
        ((game.baby.vineIndex >= 0 ? -game.baby.swingAngle :
                                     clamp(game.baby.vx / 900, -0.5, 0.5)) -
         game.baby.rotation) *
        0.08;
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
    if (Math.round(game.baby.age / TIME_STEP) % 5 === 0) {
      game.trail.push([game.baby.x, game.baby.y]);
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
  } else if (game.mode === 'drop' && game.modeTime > 1.15) {
    game.mode = 'aim';
    game.baby = null;
    game.modeTime = 0;
    updateInterface();
  } else if (game.mode === 'relay' && game.modeTime > 0.35) {
    game.mode = 'aim';
    game.baby = null;
    game.modeTime = 0;
    aim.angle = game.level.elephants[game.tosserIndex][2] > 0 ? -1 : -2.14;
    updateInterface();
  } else if (game.mode === 'caught') {
    if (!game.peanutStage && game.modeTime > PEANUT_TIMES[0]) {
      game.peanutStage = 1;
      playSound('leaf');
    }
    if (game.peanutStage === 1 && game.modeTime > PEANUT_TIMES[2]) {
      game.peanutStage = 2;
      playSound('crunch');
      const elephant =
          elephantAt(game.level, game.level.elephants.length - 2, game.clock);
      addParticles(
          elephant.x + elephant.facing * 42, elephant.y - 44, 9,
          ['#e3ab5c', '#b87c34', '#ffe0a8'], 80);
    }
  }
  if (game.mode === 'caught' && game.modeTime > 2.2) {
    game.mode = 'win';
    showWinPanel();
  }
  for (const particle of game.particles) {
    particle.x += particle.vx * TIME_STEP;
    particle.y += particle.vy * TIME_STEP;
    particle.vy += (particle.shape === 2 ? -60 : 260) * TIME_STEP;
    particle.life -= TIME_STEP;
    particle.angle += 3 * TIME_STEP;
  }
  game.particles = game.particles.filter((particle) => particle.life > 0);
  game.shakeTime = Math.max(0, game.shakeTime - TIME_STEP);
}
