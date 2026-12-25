/**
 * @fileoverview Plays the game without a screen, from the aim to the win.
 */

import assert from 'node:assert/strict';
import {beforeEach, test} from 'node:test';

// The sound and the progress need these. There is nothing to hear or keep.
globalThis.document = {
  addEventListener: () => {}
};
globalThis.localStorage = {
  getItem: () => null,
  setItem: () => {},
};

const {BELL_DATA, LEVELS} = await import('../assets/js/levels.js');
const {MAX_TOSS_SPEED, TIME_STEP} = await import('../assets/js/physics.js');
const {getLevelsDone, getResult} = await import('../assets/js/progress.js');
const {aim, game} = await import('../assets/js/state.js');
const play = await import('../assets/js/gameplay.js');

/** How far to pull back for the strongest toss. */
const LONGEST_PULL = 130;

/** The first level with two tosses, and one with a leap to time. */
const RELAY_LEVEL = LEVELS.findIndex((level) => level.elephants.length === 3);
const LEAP_LEVEL = LEVELS.findIndex((level) => level.name === 'Leaping lemur');

/** The modes that the page was told about. */
let reportedModes;

beforeEach(() => {
  reportedModes = [];
  play.onGameChange(() => reportedModes.push(game.mode));
  play.showHome();
});

/**
 * Lets time pass.
 * @param {number} seconds
 */
function wait(seconds) {
  for (let i = 0; i < Math.round(seconds / TIME_STEP); i++) {
    play.update();
  }
}

/**
 * Lets time pass until the game is in one of these modes.
 * @param {...string} modes
 */
function waitFor(...modes) {
  for (let i = 0; i < 15 / TIME_STEP && !modes.includes(game.mode); i++) {
    play.update();
  }
  assert.ok(modes.includes(game.mode), `still in ${game.mode}, not ${modes}`);
}

/**
 * Pulls back and lets go, for a toss with this velocity.
 * @param {!Array<number>} velocity
 */
function toss([x, y]) {
  play.startPull();
  play.movePull(
      -x / MAX_TOSS_SPEED * LONGEST_PULL, -y / MAX_TOSS_SPEED * LONGEST_PULL);
  play.tossBaby();
}

/** Tosses the baby straight at the ground. */
function dropBaby() {
  toss([-150, 100]);
  waitFor('drop');
}

test('a perfect toss wins the level and is recorded', () => {
  play.startLevel(0);
  assert.equal(game.mode, 'aim');
  toss(BELL_DATA[0].tosses[0]);
  assert.equal(game.mode, 'fly');
  waitFor('caught');
  assert.deepEqual(getResult(0), {bells: 3, isPerfect: true});
  waitFor('win');
  assert.deepEqual(game.bells.map((bell) => bell.isRung), [1, 1, 1]);
  assert.equal(getLevelsDone(), 1);
  assert.equal(reportedModes.at(-1), 'win');
  play.startNextLevel();
  assert.equal(game.levelIndex, 1);
  assert.equal(game.mode, 'aim');
});

test('a dropped baby can be tossed again', () => {
  play.startLevel(0);
  dropBaby();
  assert.equal(game.dropCount, 1);
  waitFor('aim');
  assert.equal(game.baby, null);
  assert.equal(game.tosserIndex, 0);
  assert.equal(reportedModes.at(-1), 'aim');
  toss(BELL_DATA[0].tosses[0]);
  waitFor('win');
});

test('a win after a drop is not perfect', () => {
  play.startLevel(1);
  dropBaby();
  waitFor('aim');
  toss(BELL_DATA[1].tosses[0]);
  waitFor('win');
  assert.deepEqual(getResult(1), {bells: 3, isPerfect: false});
});

test('an elephant in the middle tosses the baby on', () => {
  play.startLevel(RELAY_LEVEL);
  toss(BELL_DATA[RELAY_LEVEL].tosses[0]);
  waitFor('relay');
  assert.equal(game.tosserIndex, 1);
  waitFor('aim');
  toss(BELL_DATA[RELAY_LEVEL].tosses[1]);
  waitFor('win');
  assert.equal(getResult(RELAY_LEVEL).bells, 3);
});

test('a tap in the air makes the lemur leap once', () => {
  play.startLevel(LEAP_LEVEL);
  toss(BELL_DATA[LEAP_LEVEL].tosses[0]);
  wait(0.8);
  const fallSpeed = game.baby.vy;
  play.tapInAir();
  const leapSpeed = game.baby.vy;
  assert.ok(leapSpeed < fallSpeed, 'the tap did nothing');
  play.tapInAir();
  assert.equal(game.baby.vy, leapSpeed);
  waitFor('win');
});

test('a short pull or a cancelled one does not toss', () => {
  play.startLevel(0);
  play.startPull();
  play.movePull(5, 5);
  play.tossBaby();
  assert.equal(game.mode, 'aim');
  play.startPull();
  play.movePull(80, 80);
  play.cancelPull();
  play.tossBaby();
  assert.equal(game.mode, 'aim');
});

test('the keyboard shows the aim first, and then tosses', () => {
  play.startLevel(0);
  const startAngle = aim.angle;
  play.pressToss();
  assert.equal(game.mode, 'aim');
  play.nudgeAim(0.1, 5);
  assert.equal(aim.angle, startAngle + 0.1);
  assert.equal(aim.power, 1);
  play.pressToss();
  assert.equal(game.mode, 'fly');
});

test('restarting a level clears the bells and the drops', () => {
  play.startLevel(0);
  dropBaby();
  play.startLevel(0);
  assert.equal(game.dropCount, 0);
  assert.equal(game.baby, null);
  assert.ok(game.bells.every((bell) => !bell.isRung));
});

test('a skipped level counts as done, but has no result', () => {
  const index = getLevelsDone();
  play.startLevel(index);
  play.skipLevel();
  assert.equal(getLevelsDone(), index + 1);
  assert.equal(getResult(index), undefined);
  assert.equal(game.levelIndex, index + 1);
});

test('the title screen follows the last level', () => {
  play.startLevel(LEVELS.length - 1);
  play.startNextLevel();
  assert.equal(game.mode, 'home');
  assert.equal(game.homeOpenedAt, game.clock);
});
