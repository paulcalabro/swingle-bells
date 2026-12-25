/**
 * @fileoverview Checks what the sound button does, above all when it is the
 * first thing the player clicks.
 */

import assert from 'node:assert/strict';
import {beforeEach, test} from 'node:test';

const MUTED_KEY = 'swingle-bells-muted';

/** What the browser has stored. */
let stored;
let loadCount = 0;

/** Stands in for the browser's sound, which needs a click to start. */
class FakeAudioContext {
  /** Starts out running, as it does when created during a click. */
  constructor() {
    this.state = 'running';
  }

  /** @return {!Object} */
  createGain() {
    return {gain: {}, connect: () => {}};
  }

  /** @return {!Object} */
  createDynamicsCompressor() {
    return {threshold: {}, ratio: {}, connect: () => {}};
  }
}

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
 * Clicks the sound button. The browser reports the press first, then the
 * release, which starts the sound, and then the click.
 * @param {!Object} audio
 */
function clickSoundButton(audio) {
  audio.rememberSoundBeforePress();
  audio.startAudio();
  audio.pressSoundButton();
}

test('a first click on the sound button leaves the sound on', async () => {
  const audio = await loadAudio();
  clickSoundButton(audio);
  assert.equal(audio.isMuted(), false);
  clickSoundButton(audio);
  assert.equal(audio.isMuted(), true);
  clickSoundButton(audio);
  assert.equal(audio.isMuted(), false);
});

test('a first click on the button turns a muted game on', async () => {
  stored.set(MUTED_KEY, '1');
  const audio = await loadAudio();
  assert.equal(audio.isMuted(), true);
  clickSoundButton(audio);
  assert.equal(audio.isMuted(), false);
});

test('the button turns the sound off once it is playing', async () => {
  const audio = await loadAudio();
  audio.rememberSoundBeforePress();
  audio.startAudio();
  clickSoundButton(audio);
  assert.equal(audio.isMuted(), true);
  assert.equal(stored.get(MUTED_KEY), '1');
});
