/**
 * @fileoverview The music and the sound effects.
 */

import {randomBetween, sin} from './math.js';
import {game} from './state.js';
import {readStored, writeStored} from './storage.js';

let audioContext = null;
let masterGain = null;
let musicStart = null;
let isMusicStarting = false;

const STORAGE_KEY = 'swingle-bells-muted';

/** Where the choice was stored until version 1.0.2. It is only read. */
const OLD_STORAGE_KEY = 'trunk-mute';

let muted = (readStored(STORAGE_KEY) ?? readStored(OLD_STORAGE_KEY)) === '1';

let reportChange = () => {};

/**
 * Sets what to call when the sound goes on or off, whether the player or the
 * browser did that.
 * @param {function()} listener
 */
export function onSoundChange(listener) {
  reportChange = listener;
}

/**
 * Starts the sound. Browsers only allow this after a click, tap or key. If the
 * music did not load, the next one tries again.
 */
export function startAudio() {
  if (!audioContext) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) {
      return;
    }
    try {
      audioContext = new AudioContextClass();
      audioContext.onstatechange = () => reportChange();
      masterGain = audioContext.createGain();
      masterGain.gain.value = muted ? 0 : 0.5;
      const limiter = audioContext.createDynamicsCompressor();
      limiter.threshold.value = -8;
      limiter.ratio.value = 8;
      masterGain.connect(limiter);
      limiter.connect(audioContext.destination);
    } catch (error) {
      audioContext = null;
      return;
    }
  } else if (audioContext.state !== 'running') {
    audioContext.resume().catch(() => {});
  }
  if (musicStart == null && !isMusicStarting) {
    startMusic();
  }
}

/**
 * Whether the browser lets the sound play.
 * @return {boolean}
 */
function isAudioRunning() {
  return audioContext?.state === 'running';
}

/**
 * Turns the sound on or off, and remembers the choice.
 */
export function toggleSound() {
  muted = !muted;
  if (masterGain) {
    masterGain.gain.value = muted ? 0 : 0.5;
  }
  writeStored(STORAGE_KEY, muted ? '1' : '0');
  reportChange();
}

/** Whether the sound was running before the current click, tap, or key. */
let wasRunningBeforePress = null;

/**
 * Remembers whether the sound is running. This has to happen at the start of a
 * click, tap, or key, because the same one can start the sound.
 */
export function rememberSoundBeforePress() {
  wasRunningBeforePress = isAudioRunning();
}

/**
 * Handles the sound button. If the player's first click is on it, that click
 * starts the sound, so it should not turn it off as well.
 */
export function pressSoundButton() {
  const wasRunning = wasRunningBeforePress ?? isAudioRunning();
  wasRunningBeforePress = null;
  if (muted || wasRunning) {
    toggleSound();
  }
  startAudio();
}

/**
 * Whether the player can hear the sound. It is off until the first click, tap,
 * or key, because browsers don't let a page play sound before that.
 * @return {boolean}
 */
export function isSoundOn() {
  return !muted && isAudioRunning();
}

/**
 * Whether the music has started.
 * @return {boolean}
 */
export function hasMusicStarted() {
  return musicStart != null;
}

/**
 * Plays one note, which can slide to a second pitch.
 * @param {number} frequency
 * @param {number} startTime
 * @param {number} duration
 * @param {number} volume
 * @param {string=} type
 * @param {number=} endFrequency
 */
function playNote(
    frequency, startTime, duration, volume, type = 'sine', endFrequency) {
  if (!audioContext) {
    return;
  }
  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, startTime);
  if (endFrequency) {
    oscillator.frequency.exponentialRampToValueAtTime(
        endFrequency, startTime + duration);
  }
  gain.gain.setValueAtTime(0, startTime);
  gain.gain.linearRampToValueAtTime(volume, startTime + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);
  oscillator.connect(gain);
  gain.connect(masterGain);
  oscillator.start(startTime);
  oscillator.stop(startTime + duration + 0.05);
}

/**
 * The pitch of a MIDI note in hertz.
 * @param {number} midiNote
 * @return {number}
 */
function getFrequency(midiNote) {
  return 440 * 2 ** ((midiNote - 69) / 12);
}

/**
 * Where the music loops, in seconds. The file holds a second of overlap at each
 * end, so that the ends join without a gap. music.mp3 is an original
 * arrangement of Jingle Bells (James Lord Pierpont, 1857).
 */
const MUSIC_LOOP = [1, 1 + 32 * 4 * 60 / 94];

/** The music file, or null if it still has to load. */
let musicFile = null;

/**
 * Loads the music file. This happens before the first click, so that the music
 * can start right after it.
 * @return {!Promise<!ArrayBuffer>}
 */
export function loadMusic() {
  if (!musicFile) {
    musicFile = fetch('assets/audio/music.mp3').then((response) => {
      if (!response.ok) {
        throw new Error('The music did not load');
      }
      return response.arrayBuffer();
    });
    musicFile.catch(() => {
      musicFile = null;
    });
  }
  return musicFile;
}

/**
 * Starts the music and loops it.
 */
function startMusic() {
  isMusicStarting = true;
  loadMusic()
      .then(
          (data) => new Promise(
              (resolve, reject) =>
                  audioContext.decodeAudioData(data, resolve, reject)))
      .then((buffer) => {
        const source = audioContext.createBufferSource();
        const gain = audioContext.createGain();
        source.buffer = buffer;
        source.loop = true;
        source.loopStart = MUSIC_LOOP[0];
        source.loopEnd = MUSIC_LOOP[1];
        gain.gain.setValueAtTime(0, audioContext.currentTime);
        gain.gain.linearRampToValueAtTime(0.6, audioContext.currentTime + 0.4);
        source.connect(gain);
        gain.connect(masterGain);
        source.start(0, MUSIC_LOOP[0]);
        musicStart = audioContext.currentTime;
      })
      .catch(() => {})
      .finally(() => {
        // Decoding uses up the file, so another try has to load it again.
        musicFile = null;
        isMusicStarting = false;
      });
}

document.addEventListener('visibilitychange', () => {
  if (audioContext) {
    (document.hidden ? audioContext.suspend() : audioContext.resume())
        .catch(() => {});
  }
});
const SOUND_EFFECTS = {
  sleigh(startTime) {
    for (let i = 0; i < 14; i++) {
      const chimeTime = startTime + i * 0.21;
      const volume = 0.05 * sin((i + 1) / 15 * Math.PI);
      playNote(3100, chimeTime, 0.12, volume, 'triangle');
      playNote(4150, chimeTime + 0.01, 0.1, volume * 0.7, 'sine');
    }
  },
  puff(startTime, index) {
    playNote(
        420 + index * 70, startTime, 0.16, 0.045, 'triangle', 600 + index * 95);
  },
  whizz(startTime) {
    for (let i = 0; i < 9; i++) {
      playNote(
          1500 - i * 120, startTime + i * 0.055, 0.05, 0.03, 'sawtooth',
          1150 - i * 110);
    }
  },
  crunch(startTime) {
    for (let i = 0; i < 5; i++) {
      playNote(
          randomBetween(500, 1100), startTime + i * 0.09, 0.05, 0.09, 'square',
          160);
    }
  },
  honk(startTime) {
    for (const [delay, duration] of [[0, 0.09], [0.13, 0.2]]) {
      playNote(370, startTime + delay, duration, 0.07, 'sawtooth', 330);
      playNote(466, startTime + delay, duration, 0.05, 'square', 415);
    }
  },
  toss(startTime) {
    playNote(200, startTime, 0.25, 0.22, 'triangle', 720);
    playNote(620, startTime + 0.08, 0.12, 0.12, 'sine', 900);
    playNote(700, startTime + 0.22, 0.14, 0.12, 'sine', 1050);
  },
  star(startTime) {
    const pitch = [
      84, 88, 91
    ][Math.max(0, game.bells.filter((bell) => bell.isRung).length - 1) % 3];
    playNote(getFrequency(pitch), startTime, 0.6, 0.2);
    playNote(getFrequency(pitch + 12), startTime + 0.06, 0.5, 0.08);
  },
  toot(startTime) {
    if (!audioContext) {
      return;
    }
    const oscillator = audioContext.createOscillator();
    const filter = audioContext.createBiquadFilter();
    const gain = audioContext.createGain();
    oscillator.type = 'sawtooth';
    oscillator.frequency.setValueAtTime(330, startTime);
    oscillator.frequency.linearRampToValueAtTime(620, startTime + 0.14);
    oscillator.frequency.linearRampToValueAtTime(700, startTime + 0.4);
    oscillator.frequency.linearRampToValueAtTime(480, startTime + 0.55);
    filter.type = 'bandpass';
    filter.frequency.value = 1100;
    filter.Q.value = 1.4;
    gain.gain.setValueAtTime(0, startTime);
    gain.gain.linearRampToValueAtTime(0.2, startTime + 0.05);
    gain.gain.setValueAtTime(0.2, startTime + 0.4);
    gain.gain.linearRampToValueAtTime(0, startTime + 0.58);
    oscillator.connect(filter);
    filter.connect(gain);
    gain.connect(masterGain);
    oscillator.start(startTime);
    oscillator.stop(startTime + 0.6);
  },
  grab(startTime) {
    playNote(300, startTime, 0.12, 0.18, 'triangle', 420);
  },
  letgo(startTime) {
    playNote(500, startTime, 0.16, 0.14, 'sine', 900);
  },
  leap(startTime) {
    playNote(420, startTime, 0.22, 0.2, 'triangle', 1000);
  },
  leaf(startTime) {
    playNote(900, startTime, 0.3, 0.1, 'sine', 500);
  },
  close(startTime) {
    playNote(500, startTime, 0.15, 0.1, 'sine', 800);
  },
  boing(startTime) {
    playNote(140, startTime, 0.4, 0.3, 'triangle', 480);
  },
  knock(startTime) {
    playNote(170, startTime, 0.09, 0.22, 'triangle', 90);
  },
  smash(startTime) {
    for (let i = 0; i < 4; i++) {
      playNote(
          randomBetween(250, 700), startTime + i * 0.03, 0.08, 0.13, 'square',
          120);
    }
  },
  drop(startTime) {
    playNote(520, startTime, 0.4, 0.16, 'sine', 180);
    playNote(620, startTime + 0.45, 0.1, 0.1, 'sine', 820);
    playNote(620, startTime + 0.6, 0.1, 0.1, 'sine', 820);
  },
  win(startTime) {
    [72, 76, 79, 84, 88].forEach(
        (midiNote, index) => playNote(
            getFrequency(midiNote), startTime + 0.35 + index * 0.1, 0.7, 0.15));
  },
};

/**
 * Plays a sound effect, unless the sound is off.
 * @param {string} name
 * @param {number=} detail
 */
export function playSound(name, detail) {
  if (audioContext && !muted && SOUND_EFFECTS[name]) {
    SOUND_EFFECTS[name](audioContext.currentTime, detail);
  }
}

/**
 * The beat the music is on, or one from the clock when no music plays.
 * @return {number}
 */
export function getBeat() {
  return audioContext && musicStart != null &&
          audioContext.state === 'running' ?
      (audioContext.currentTime - musicStart) %
          (MUSIC_LOOP[1] - MUSIC_LOOP[0]) / 60 * 94 :
      game.clock / 60 * 94;
}
