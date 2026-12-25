/**
 * @fileoverview Checks what the sound button does, above all when it is the
 * first thing the player clicks, and that the music tries again if it does not
 * load.
 */

import assert from 'node:assert/strict';
import {beforeEach, test} from 'node:test';
import {setTimeout} from 'node:timers/promises';

import {FakeAudioContext} from './fake-audio-context.js';

const MUTED_KEY = 'swingle-bells-muted';

/** What the browser has stored. */
let stored;
let loadCount = 0;

beforeEach(() => {
  stored = new Map();
  globalThis.window = {AudioContext: FakeAudioContext};
  globalThis.document = {addEventListener: () => {}};
  globalThis.fetch = () => Promise.reject(new Error('No music here'));
  globalThis.localStorage = {
    getItem: (key) => stored.has(key) ? stored.get(key) : null,
    setItem: (key, text) => stored.set(key, text),
  };
});

/**
 * Loads the sound afresh, as a new visit to the page does.
 * @return {!Promise<!Object>}
 */
function loadAudio() {
  return import(`../assets/js/audio.js?sound=${loadCount++}`);
}

/**
 * Clicks the sound button, and lets the browser start the sound. The browser
 * reports the press first, then the release, and then the click.
 * @param {!Object} audio
 */
async function clickSoundButton(audio) {
  audio.rememberSoundBeforePress();
  audio.startAudio();
  audio.pressSoundButton();
  await setTimeout();
}

/**
 * Clicks somewhere else, which starts the sound.
 * @param {!Object} audio
 */
async function clickElsewhere(audio) {
  audio.rememberSoundBeforePress();
  audio.startAudio();
  await setTimeout();
}

test('the sound shows as off until the first click', async () => {
  const audio = await loadAudio();
  assert.equal(audio.isSoundOn(), false);
  await clickElsewhere(audio);
  assert.equal(audio.isSoundOn(), true);
});

test('one click on the sound button turns the sound on', async () => {
  const audio = await loadAudio();
  await clickSoundButton(audio);
  assert.equal(audio.isSoundOn(), true);
  await clickSoundButton(audio);
  assert.equal(audio.isSoundOn(), false);
  await clickSoundButton(audio);
  assert.equal(audio.isSoundOn(), true);
});

test('one click on the sound button turns a muted game on', async () => {
  stored.set(MUTED_KEY, '1');
  const audio = await loadAudio();
  await clickSoundButton(audio);
  assert.equal(audio.isSoundOn(), true);
  assert.equal(stored.get(MUTED_KEY), '0');
});

test('a muted game stays muted when the player clicks elsewhere', async () => {
  stored.set(MUTED_KEY, '1');
  const audio = await loadAudio();
  await clickElsewhere(audio);
  assert.equal(audio.isSoundOn(), false);
});

test('the button turns the sound off once it is on', async () => {
  const audio = await loadAudio();
  await clickElsewhere(audio);
  await clickSoundButton(audio);
  assert.equal(audio.isSoundOn(), false);
  assert.equal(stored.get(MUTED_KEY), '1');
});

test('the page hears about it when the sound goes on or off', async () => {
  let context;
  /** Keeps itself for this test. */
  class KeptAudioContext extends FakeAudioContext {
    /** Starts as usual. */
    constructor() {
      super();
      context = this;
    }
  }
  globalThis.window = {AudioContext: KeptAudioContext};
  const audio = await loadAudio();
  const reports = [];
  audio.onSoundChange(() => reports.push(audio.isSoundOn()));
  await clickElsewhere(audio);
  assert.deepEqual(reports, [true]);
  context.setState('interrupted');
  assert.deepEqual(reports, [true, false]);
  await clickSoundButton(audio);
  assert.equal(reports.at(-1), true);
  await clickSoundButton(audio);
  assert.equal(reports.at(-1), false);
});

test('the music loads once, before the first click', async () => {
  const audio = await loadAudio();
  let requestCount = 0;
  globalThis.fetch = async () => {
    requestCount++;
    return {ok: true, arrayBuffer: async () => ({})};
  };
  await audio.loadMusic();
  assert.equal(audio.hasMusicStarted(), false);
  await clickElsewhere(audio);
  assert.equal(audio.hasMusicStarted(), true);
  assert.equal(requestCount, 1);
});

test('the music tries again at the next click if it did not load', async () => {
  const audio = await loadAudio();
  let requestCount = 0;
  let isOnline = false;
  globalThis.fetch = async () => {
    requestCount++;
    return {ok: isOnline, arrayBuffer: async () => ({})};
  };
  audio.startAudio();
  audio.startAudio();
  assert.equal(requestCount, 1, 'it asked again while still loading');
  await setTimeout();
  assert.equal(audio.hasMusicStarted(), false);

  isOnline = true;
  audio.startAudio();
  await setTimeout();
  assert.equal(audio.hasMusicStarted(), true);

  audio.startAudio();
  await setTimeout();
  assert.equal(requestCount, 2, 'it loaded the music again while it played');
});
