/**
 * @fileoverview Checks what the sound button does, above all when it is the
 * first thing the player clicks, and that the music tries again if it does not
 * load.
 */

import assert from 'node:assert/strict';
import {beforeEach, test} from 'node:test';
import {setTimeout} from 'node:timers/promises';

const MUTED_KEY = 'swingle-bells-muted';

/** What the browser has stored. */
let stored;
let loadCount = 0;

/** Stands in for the browser's sound, which needs a click to start. */
class FakeAudioContext {
  /** Starts out running, as it does when created during a click. */
  constructor() {
    this.state = 'running';
    this.currentTime = 0;
  }

  /** @return {!Object} */
  createGain() {
    const gain = {
      setValueAtTime: () => {},
      linearRampToValueAtTime: () => {},
    };
    return {gain, connect: () => {}};
  }

  /** @return {!Object} */
  createBufferSource() {
    return {connect: () => {}, start: () => {}};
  }

  /**
   * @param {!Object} data
   * @param {function(!Object)} resolve
   */
  decodeAudioData(data, resolve) {
    resolve(data);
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
