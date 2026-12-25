/**
 * @fileoverview Checks that progress and the sound choice are kept, and that
 * those from version 1.0.2 and earlier carry over.
 */

import assert from 'node:assert/strict';
import {beforeEach, test} from 'node:test';
import {setTimeout} from 'node:timers/promises';

import {FakeAudioContext} from './fake-audio-context.js';

const PROGRESS_KEY = 'swingle-bells-progress';
const MUTED_KEY = 'swingle-bells-muted';
const OLD_PROGRESS = JSON.stringify({
  n: 5,
  r: {
    0: {s: 2, p: 0},
    3: {s: 3, p: 1},
  },
});

/** What the browser has stored. */
let stored;
let loadCount = 0;

beforeEach(() => {
  stored = new Map();
  // The sound listens for the page being hidden, which never happens here.
  globalThis.document = {addEventListener: () => {}};
  globalThis.window = {AudioContext: FakeAudioContext};
  globalThis.fetch = () => Promise.reject(new Error('No music here'));
  globalThis.localStorage = {
    getItem: (key) => stored.has(key) ? stored.get(key) : null,
    setItem: (key, text) => stored.set(key, text),
  };
});

/**
 * Loads a module afresh, as a new visit to the page does.
 * @param {string} name
 * @return {!Promise<!Object>}
 */
function load(name) {
  return import(`../assets/js/${name}?load=${loadCount++}`);
}

/**
 * Whether the sound is on after a click, which is when browsers allow it.
 * @param {!Object} audio
 * @return {!Promise<boolean>}
 */
async function isSoundOnAfterClick(audio) {
  audio.startAudio();
  await setTimeout();
  return audio.isSoundOn();
}

test('a new player starts with nothing', async () => {
  const progress = await load('progress.js');
  assert.equal(progress.getLevelsDone(), 0);
  assert.equal(progress.countBells(), 0);
  assert.equal(progress.getResult(0), undefined);
});

test('progress is there on the next visit', async () => {
  const progress = await load('progress.js');
  progress.recordResult(0, 3, true);
  progress.completeLevel(1);
  const nextVisit = await load('progress.js');
  assert.equal(nextVisit.getLevelsDone(), 2);
  assert.deepEqual(nextVisit.getResult(0), {bells: 3, isPerfect: true});
  assert.equal(nextVisit.getResult(1), undefined);
});

test('the best result counts', async () => {
  const progress = await load('progress.js');
  progress.recordResult(0, 3, true);
  progress.recordResult(0, 1, false);
  assert.deepEqual(progress.getResult(0), {bells: 3, isPerfect: true});
  assert.equal(progress.countBells(), 3);
});

test('a skipped level is done but has no result', async () => {
  const progress = await load('progress.js');
  for (let i = 0; i < 14; i++) {
    progress.recordResult(i, 1, false);
  }
  assert.equal(progress.isEveryLevelDone(), false);
  progress.completeLevel(14);
  assert.equal(progress.isEveryLevelDone(), true);
  assert.equal(progress.hasEveryResult(), false);
});

test(
    'old progress carries over, and stays when the player goes on',
    async () => {
      stored.set('trunk-toss', OLD_PROGRESS);
      const progress = await load('progress.js');
      assert.equal(progress.getLevelsDone(), 5);
      assert.deepEqual(progress.getResult(0), {bells: 2, isPerfect: false});
      assert.deepEqual(progress.getResult(3), {bells: 3, isPerfect: true});
      progress.recordResult(5, 1, false);
      const nextVisit = await load('progress.js');
      assert.equal(nextVisit.getLevelsDone(), 6);
      assert.equal(nextVisit.countBells(), 6);
      assert.equal(stored.get('trunk-toss'), OLD_PROGRESS);
    });

test('new progress wins over old progress', async () => {
  stored.set('trunk-toss', OLD_PROGRESS);
  stored.set(PROGRESS_KEY, '{"levelsDone":7,"results":{}}');
  const progress = await load('progress.js');
  assert.equal(progress.getLevelsDone(), 7);
});

test('broken progress does not stop the game', async () => {
  for (const text of ['{{', 'null', '3', '{}']) {
    stored.set(PROGRESS_KEY, text);
    const progress = await load('progress.js');
    assert.equal(progress.getLevelsDone(), 0);
  }
});

test('the game works when storage is blocked', async () => {
  const refuse = () => {
    throw new Error('Storage is blocked.');
  };
  globalThis.localStorage = {getItem: refuse, setItem: refuse};
  const progress = await load('progress.js');
  progress.recordResult(0, 2, false);
  assert.equal(progress.getLevelsDone(), 1);
  assert.equal(await isSoundOnAfterClick(await load('audio.js')), true);
});

test('the sound choice is kept, and carries over', async () => {
  assert.equal(await isSoundOnAfterClick(await load('audio.js')), true);
  stored.set('trunk-mute', '1');
  const audio = await load('audio.js');
  assert.equal(await isSoundOnAfterClick(audio), false);
  audio.toggleSound();
  assert.equal(stored.get(MUTED_KEY), '0');
  assert.equal(await isSoundOnAfterClick(await load('audio.js')), true);
});
