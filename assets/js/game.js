/**
 * @fileoverview Swingle Bells, a silly Christmas jungle game. Baby elephants
 * toss baby primates through the trees to light up a Christmas tree.
 */

/* ---------- The rules of the game, with no drawing in them ---------- */

const WORLD_WIDTH = 420;
const WORLD_HEIGHT = 700;
const GROUND_Y = 640;
const GRAVITY = 900;
const MAX_TOSS_SPEED = 820;
const BABY_RADIUS = 13;
const TIME_STEP = 1 / 120;
const TRUNK_RADIUS = 38;

/**
 * The primates, in the order they appear. These are indexes into KIND_NAMES,
 * FUR_COLORS and PALETTES.
 */
const MONKEY = 0;
const LEMUR = 1;
const ORANGUTAN = 2;
const GORILLA = 3;
const TAMARIN = 4;

/**
 * The levels. Positions are in world units, with y pointing down.
 *   elephants: [x, y, facing], with y at the feet. The first one tosses, the
 *       last one is the goal, and any between pass the baby on.
 *   branches: [x1, y1, x2, y2]
 *   mushrooms: [x, y]
 *   vines: [x, y, length]
 *   bamboo: [x, top y, bottom y]
 *   spouts: [x, y at the feet, height] for a jet of water
 *   sway: how far the goal walks to each side
 */
const LEVELS = [
  {
    name: 'First toss',
    kind: MONKEY,
    elephants: [[85, 640, 1], [335, 430, -1]],
    tip: 'Pull back anywhere, then let go',
  },
  {
    name: 'Up and over',
    kind: MONKEY,
    elephants: [[85, 640, 1], [335, 330, -1]],
    branches: [[215, 440, 215, 540]],
    tip: 'Every bell you catch lights the tree',
  },
  {
    name: 'Grab a vine',
    kind: MONKEY,
    elephants: [[75, 640, 1], [345, 330, -1]],
    vines: [[155, 110, 210]],
    tip: 'Babies grab vines. Tap to let go',
  },
  {
    name: 'Leaping lemur',
    kind: LEMUR,
    elephants: [[80, 640, 1], [335, 215, -1]],
    tip: 'Lemurs leap twice. Tap in the air',
  },
  {
    name: 'Pass it on',
    kind: LEMUR,
    elephants: [[335, 640, -1], [80, 430, 1], [335, 200, -1]],
    branches: [[215, 330, 215, 400]],
    tip: 'Two elephants, two tosses',
  },
  {
    name: 'Mind the gap',
    kind: LEMUR,
    elephants: [[80, 640, 1], [340, 220, -1]],
    branches: [[195, 400, 408, 400]],
    tip: 'Slip past the branch, then leap',
  },
  {
    name: 'Long arms',
    kind: ORANGUTAN,
    elephants: [[75, 640, 1], [345, 215, -1]],
    vines: [[125, 120, 250], [255, 70, 190]],
    tip: 'Orangutans reach vines from far away',
  },
  {
    name: 'Bounce',
    kind: ORANGUTAN,
    elephants: [[70, 640, 1], [80, 260, 1]],
    mushrooms: [[245, 600]],
    vines: [[290, 85, 215]],
    tip: 'Red mushrooms are very springy',
  },
  {
    name: 'The long way',
    kind: ORANGUTAN,
    elephants: [[340, 640, -1], [80, 450, 1], [80, 190, 1]],
    branches: [[12, 330, 150, 330]],
    vines: [[270, 90, 210]],
    tip: 'Swing out, then swing back',
  },
  {
    name: 'Bamboo smash',
    kind: GORILLA,
    elephants: [[80, 640, 1], [340, 480, -1]],
    bamboo: [[215, 230, 630]],
    tip: 'Gorillas smash right through bamboo',
  },
  {
    name: 'Boing, crash',
    kind: GORILLA,
    elephants: [[70, 640, 1], [345, 385, -1]],
    mushrooms: [[215, 610]],
    bamboo: [[262, 130, 480]],
    tip: 'Bounce first, smash second',
  },
  {
    name: 'Gorilla express',
    kind: GORILLA,
    elephants: [[340, 640, -1], [75, 440, 1], [345, 230, -1]],
    bamboo: [[205, 400, 630], [285, 60, 230]],
    vines: [[200, 80, 220]],
    tip: 'Smash, catch, swing, smash',
  },
  {
    name: 'Leaf glider',
    kind: TAMARIN,
    elephants: [[75, 640, 1], [345, 480, -1]],
    branches: [[215, 330, 215, 560]],
    tip: 'Tap to open the leaf, tap to close it',
  },
  {
    name: 'Bath time',
    kind: TAMARIN,
    elephants: [[70, 640, 1], [345, 230, -1]],
    spouts: [[228, 640, 330]],
    branches: [[285, 350, 285, 440]],
    tip: 'Ride the water up, then glide',
  },
  {
    name: 'Christmas Eve',
    kind: TAMARIN,
    elephants: [[340, 640, -1], [75, 470, 1], [290, 200, -1]],
    spouts: [[225, 640, 300]],
    vines: [[175, 80, 240]],
    sway: 35,
    tip: 'Last one! The finish is on the move',
  }
];

/**
 * Where the bells hang in each level, and the tosses that finish it. These were
 * found by simulating the level, so they must be worked out again whenever
 * anything in a level moves.
 */
const BELL_DATA = [
  {
    bells: [[162, 418], [184, 308], [227, 206]],
    tosses: [[107, -799]],
  },
  {
    bells: [[164, 465], [186, 393], [214, 330]],
    tosses: [[159, -699]],
  },
  {
    bells: [[43, 433], [74, 343], [171, 319]],
    tosses: [[-404, -661]],
  },
  {
    bells: [[34, 422], [103, 333], [185, 265]],
    tosses: [[-409, -643]],
  },
  {
    bells: [[223, 457], [183, 275], [234, 216]],
    tosses: [[-351, -689], [379, -615]],
  },
  {
    bells: [[52, 370], [82, 237], [169, 149]],
    tosses: [[-287, -766]],
  },
  {
    bells: [[54, 442], [156, 368], [278, 318]],
    tosses: [[-611, -545]],
  },
  {
    bells: [[245, 551], [292, 344], [332, 296]],
    tosses: [[116, -407]],
  },
  {
    bells: [[245, 446], [346, 286], [255, 299]],
    tosses: [[-174, -583], [548, -367]],
  },
  {
    bells: [[176, 417], [219, 313], [299, 297]],
    tosses: [[178, -714]],
  },
  {
    bells: [[192, 452], [223, 591], [246, 417]],
    tosses: [[82, -494]],
  },
  {
    bells: [[222, 471], [202, 300], [289, 281]],
    tosses: [[-377, -576], [499, -291]],
  },
  {
    bells: [[157, 401], [192, 280], [267, 297]],
    tosses: [[109, -747]],
  },
  {
    bells: [[156, 406], [200, 297], [228, 191]],
    tosses: [[117, -694]],
  },
  {
    bells: [[235, 268], [295, 288], [358, 236]],
    tosses: [[-90, -672], [427, -497]],
  }
];

/**
 * Names the fields of an elephant in the level data.
 * @param {!Array<number>} data
 * @return {{x: number, y: number, facing: number}}
 */
function toElephant(data) {
  return {
    x: data[0],
    y: data[1],
    facing: data[2],
  };
}

/**
 * Where an elephant stands at a given time. The last one may walk about.
 * @param {!Object} level
 * @param {number} index
 * @param {number} time
 * @return {{x: number, y: number, facing: number}}
 */
function elephantAt(level, index, time) {
  const elephant = toElephant(level.elephants[index]);
  if (level.sway && index === level.elephants.length - 1) {
    elephant.x += Math.sin(time * 0.9) * level.sway;
  }
  return elephant;
}

/**
 * Where an elephant holds a baby.
 * @param {{x: number, y: number, facing: number}} elephant
 * @return {{x: number, y: number}}
 */
function getTrunkTip(elephant) {
  return {
    x: elephant.x + elephant.facing * 56,
    y: elephant.y - 86,
  };
}

/**
 * The branch under an elephant that stands above the ground.
 * @param {!Object} level
 * @param {number} index
 * @return {!Array<number>}
 */
function getLedge(level, index) {
  const data = level.elephants[index];
  const sway =
      level.sway && index === level.elephants.length - 1 ? level.sway : 0;
  return data[0] < WORLD_WIDTH / 2 ?
      [8, data[1] + 9, data[0] + 44 + sway, data[1] + 9] :
      [data[0] - 44 - sway, data[1] + 9, WORLD_WIDTH - 8, data[1] + 9];
}

/**
 * Everything in a level that a baby can bump into.
 * @param {!Object} level
 * @return {!Array<!Object>}
 */
function buildSolids(level) {
  const solids = (level.branches || []).map((line) => ({
                                              line,
                                              radius: 9,
                                            }));
  level.elephants.forEach((data, index) => data[1] < GROUND_Y && solids.push({
    line: getLedge(level, index),
    radius: 9,
  }));
  (level.bamboo || []).forEach((stalk, index) => solids.push({
    line: [stalk[0], stalk[1], stalk[0], stalk[2]],
    radius: 8,
    bambooIndex: index,
  }));
  return solids;
}

/**
 * A baby that has just been tossed.
 * @param {!Object} level
 * @param {number} index
 * @param {number} vx
 * @param {number} vy
 * @param {number} time
 * @return {!Object}
 */
function createBaby(level, index, vx, vy, time) {
  const tip = getTrunkTip(elephantAt(level, index, time));
  return {
    x: tip.x,
    y: tip.y,
    vx,
    vy,
    tosser: index,
    time,
    age: 0,
    vineIndex: -1,
    swingAngle: 0,
    swingSpeed: 0,
    vineCooldowns: [],
    hasLeapt: 0,
    isGliding: 0,
    stillTime: 0,
    brokenBamboo: {},
    rotation: 0,
  };
}

/**
 * A catch is any touch: the trunk, the head or the body.
 * @param {{x: number, y: number, facing: number}} elephant
 * @param {!Object} baby
 * @return {boolean}
 */
function isTouching(elephant, baby) {
  return [[56, -86, TRUNK_RADIUS], [52, -55, 28], [18, -60, 40], [-10, -42, 44]]
      .some(
          ([x, y, radius]) => Math.hypot(
                                  baby.x - elephant.x - elephant.facing * x,
                                  baby.y - elephant.y - y) < radius);
}

/**
 * Lets go of a vine, or uses the special move. Returns the name of the move.
 * @param {!Object} level
 * @param {!Object} baby
 * @return {(string|undefined)}
 */
function useMove(level, baby) {
  if (baby.vineIndex >= 0) {
    const vine = level.vines[baby.vineIndex];
    const cosAngle = Math.cos(baby.swingAngle);
    const sinAngle = Math.sin(baby.swingAngle);
    baby.vx = vine[2] * baby.swingSpeed * cosAngle * 1.12;
    baby.vy = -vine[2] * baby.swingSpeed * sinAngle * 1.12 - 250;
    baby.vineCooldowns[baby.vineIndex] = baby.time + 0.7;
    baby.vineIndex = -1;
    return 'letgo';
  }
  if (level.kind === LEMUR && !baby.hasLeapt) {
    baby.hasLeapt = 1;
    baby.vy = -540;
    return 'leap';
  }
  if (level.kind === TAMARIN) {
    baby.isGliding ^= 1;
    return baby.isGliding ? 'leaf' : 'close';
  }
}

/**
 * Moves a baby on by one time step. Returns the names of what happened.
 * @param {!Object} level
 * @param {!Array<!Object>} solids
 * @param {!Object} baby
 * @return {!Array<string>}
 */
function stepBaby(level, solids, baby) {
  const events = [];
  baby.time += TIME_STEP;
  baby.age += TIME_STEP;
  if (baby.vineIndex >= 0) {
    const vine = level.vines[baby.vineIndex];
    baby.swingSpeed +=
        -GRAVITY / vine[2] * Math.sin(baby.swingAngle) * TIME_STEP;
    const energy = 0.5 * baby.swingSpeed * baby.swingSpeed +
        GRAVITY / vine[2] * (1 - Math.cos(baby.swingAngle));
    const targetEnergy = GRAVITY / vine[2] * (1 - Math.cos(1.2));
    baby.swingSpeed *=
        energy < targetEnergy ? 1 + 0.7 * TIME_STEP : 1 - 0.5 * TIME_STEP;
    baby.swingAngle += baby.swingSpeed * TIME_STEP;
    baby.x = vine[0] + Math.sin(baby.swingAngle) * vine[2];
    baby.y = vine[1] + Math.cos(baby.swingAngle) * vine[2];
    if (baby.x < BABY_RADIUS + 8 || baby.x > WORLD_WIDTH - BABY_RADIUS - 8) {
      baby.swingSpeed *= -0.6;
      baby.swingAngle += baby.swingSpeed * TIME_STEP * 2;
    }
  } else {
    baby.vy += GRAVITY * TIME_STEP;
    if (baby.isGliding && baby.vy > 0) {
      baby.vy += (80 - baby.vy) * Math.min(1, 9 * TIME_STEP);
      baby.vx += ((baby.vx < 0 ? -1 : 1) * 165 - baby.vx) * 2 * TIME_STEP;
    }
    for (const spout of level.spouts || []) {
      if (Math.abs(baby.x - spout[0]) < 30 && baby.y < spout[1] - 80 &&
          baby.y > spout[1] - 80 - spout[2]) {
        baby.vy = Math.max(-470, baby.vy - 3000 * TIME_STEP);
        baby.vx *= 1 - 1.2 * TIME_STEP;
        events.push('wet');
      }
    }
    const previousY = baby.y;
    baby.x += baby.vx * TIME_STEP;
    baby.y += baby.vy * TIME_STEP;
    if (baby.x < BABY_RADIUS + 8) {
      baby.x = BABY_RADIUS + 8;
      baby.vx = Math.abs(baby.vx) * 0.65;
      events.push('knock');
    }
    if (baby.x > WORLD_WIDTH - BABY_RADIUS - 8) {
      baby.x = WORLD_WIDTH - BABY_RADIUS - 8;
      baby.vx = -Math.abs(baby.vx) * 0.65;
      events.push('knock');
    }
    for (const mushroom of level.mushrooms || []) {
      if (baby.vy > 0 && previousY <= mushroom[1] - BABY_RADIUS &&
          baby.y > mushroom[1] - BABY_RADIUS &&
          Math.abs(baby.x - mushroom[0]) < 46) {
        baby.y = mushroom[1] - BABY_RADIUS;
        baby.vy = -740;
        baby.isGliding = 0;
        events.push('boing');
      }
    }
    for (const solid of solids) {
      if (solid.bambooIndex != null && baby.brokenBamboo[solid.bambooIndex]) {
        continue;
      }
      const [startX, startY, endX, endY] = solid.line;
      const deltaX = endX - startX;
      const deltaY = endY - startY;
      const along = Math.max(
          0,
          Math.min(
              1,
              ((baby.x - startX) * deltaX + (baby.y - startY) * deltaY) /
                  (deltaX * deltaX + deltaY * deltaY || 1)));
      const gapX = baby.x - startX - deltaX * along;
      const gapY = baby.y - startY - deltaY * along;
      const gap = Math.hypot(gapX, gapY) || 0.01;
      if (gap < BABY_RADIUS + solid.radius) {
        if (solid.bambooIndex != null && level.kind === GORILLA) {
          baby.brokenBamboo[solid.bambooIndex] = 1;
          baby.vx *= 0.85;
          events.push('smash');
          continue;
        }
        const normalX = gapX / gap;
        const normalY = gapY / gap;
        const normalSpeed = baby.vx * normalX + baby.vy * normalY;
        baby.x += normalX * (BABY_RADIUS + solid.radius - gap);
        baby.y += normalY * (BABY_RADIUS + solid.radius - gap);
        if (normalSpeed < 0) {
          baby.vx -= 1.45 * normalSpeed * normalX;
          baby.vy -= 1.45 * normalSpeed * normalY;
          if (normalSpeed < -80) {
            events.push('knock');
          } else {
            baby.vx *= 0.985;
          }
        }
      }
    }
    const reach = level.kind === ORANGUTAN ? 46 : 25;
    (level.vines || []).forEach((vine, index) => {
      if (baby.vineIndex >= 0 || (baby.vineCooldowns[index] || 0) > baby.time ||
          Math.hypot(baby.x - vine[0], baby.y - vine[1] - vine[2]) > reach) {
        return;
      }
      baby.vineIndex = index;
      baby.isGliding = 0;
      baby.hasLeapt = 0;
      baby.swingAngle = Math.atan2(baby.x - vine[0], baby.y - vine[1]);
      baby.swingSpeed = (baby.vx * Math.cos(baby.swingAngle) -
                         baby.vy * Math.sin(baby.swingAngle)) /
          vine[2];
      if (Math.abs(baby.swingSpeed) < 0.8) {
        baby.swingSpeed = baby.swingSpeed < 0 ? -0.8 : 0.8;
      }
      events.push('grab');
    });
    baby.stillTime = Math.hypot(baby.vx, baby.vy) < 45 && !baby.isGliding ?
        baby.stillTime + TIME_STEP :
        0;
    if (baby.y > GROUND_Y - BABY_RADIUS || baby.stillTime > 0.35 ||
        baby.age > 25) {
      events.push('drop');
    }
  }
  if (baby.age > 0.15) {
    for (let i = baby.tosser + 1; i < level.elephants.length; i++) {
      if (isTouching(elephantAt(level, i, baby.time), baby)) {
        baby.caughtBy = i;
        events.push('catch');
        break;
      }
    }
  }
  return events;
}

/**
 * How close a baby must get to a bell to ring it.
 * @param {!Object} level
 * @return {number}
 */
function getBellReach(level) {
  return level.kind === ORANGUTAN ? 44 : 31;
}

/**
 * Finds an element by its ID.
 * @param {string} id
 * @return {!Element}
 */
function getElement(id) {
  return document.getElementById(id);
}

const canvas = getElement('game-canvas');
const gameCtx = canvas.getContext('2d');
const reducedMotion = matchMedia('(prefers-reduced-motion:reduce)').matches;
const TAU = Math.PI * 2;
const sin = Math.sin;
const cos = Math.cos;

/**
 * A random number from min to max.
 * @param {number} min
 * @param {number} max
 * @return {number}
 */
function randomBetween(min, max) {
  return min + Math.random() * (max - min);
}

/**
 * A point part of the way from start to end.
 * @param {number} start
 * @param {number} end
 * @param {number} amount
 * @return {number}
 */
function lerp(start, end, amount) {
  return start + (end - start) * amount;
}

/**
 * Keeps a value between min and max.
 * @param {number} value
 * @param {number} min
 * @param {number} max
 * @return {number}
 */
function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

const KIND_NAMES = ['monkey', 'lemur', 'orangutan', 'gorilla', 'tamarin'];
let viewWidth = 0;
let viewHeight = 0;
let viewScale = 1;
let offsetX = 0;
let offsetY = 0;
let pixelRatio = 1;
let clock = 0;
let mode = 'home';
let levelIndex = 0;
let level = LEVELS[0];
let solids = [];
let baby = null;
let tosserIndex = 0;
let bells = [];
let dropCount = 0;
let pull = null;
const aim = {
  angle: -1,
  power: 0.75,
  isActive: 0,
};
let modeTime = 0;
let particles = [];
let brokenBamboo = {};
let landedAt = null;
let shakeTime = 0;
let backdrop = null;
let trail = [];
let peanutStage = 0;

/**
 * The progress, as stored in the browser. n is how many levels are done, and r
 * has a result for each of them: s is its bells, and p is 1 if it was perfect.
 * These short names stay as they are, so that stored progress keeps working.
 */
let save = {
  n: 0,
  r: {},
};
try {
  const stored = JSON.parse(localStorage.getItem('trunk-toss'));
  if (stored && stored.r) {
    save = stored;
  }
} catch (error) {
  // Storage can be blocked. The game works without it.
}

/**
 * Stores the progress in this browser.
 */
function storeSave() {
  try {
    localStorage.setItem('trunk-toss', JSON.stringify(save));
  } catch (error) {
    // Storage can be blocked. The game works without it.
  }
}

/**
 * How many bells have been collected in all levels.
 * @return {number}
 */
function countBells() {
  return Object.values(save.r).reduce((sum, result) => sum + result.s, 0);
}

/* ---------- Sound ---------- */

let audioContext = null;
let masterGain = null;
let muted = false;
let musicStart = null;
try {
  muted = localStorage.getItem('trunk-mute') === '1';
} catch (error) {
  // Storage can be blocked. The game works without it.
}

/**
 * Starts the sound. Browsers only allow this after a click, tap or key.
 */
function startAudio() {
  if (!audioContext) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) {
      return;
    }
    try {
      audioContext = new AudioContextClass();
      masterGain = audioContext.createGain();
      masterGain.gain.value = muted ? 0 : 0.5;
      const limiter = audioContext.createDynamicsCompressor();
      limiter.threshold.value = -8;
      limiter.ratio.value = 8;
      masterGain.connect(limiter);
      limiter.connect(audioContext.destination);
      startMusic();
    } catch (error) {
      audioContext = null;
    }
  } else if (audioContext.state !== 'running') {
    audioContext.resume().catch(() => {});
  }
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

/**
 * Loads the music and loops it.
 */
function startMusic() {
  fetch('assets/audio/music.mp3')
      .then((response) => {
        if (!response.ok) {
          throw new Error('The music did not load');
        }
        return response.arrayBuffer();
      })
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
        gain.gain.linearRampToValueAtTime(0.6, audioContext.currentTime + 1.5);
        source.connect(gain);
        gain.connect(masterGain);
        source.start(0, MUSIC_LOOP[0]);
        musicStart = audioContext.currentTime;
      })
      .catch(() => {});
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
    const pitch =
        [84, 88,
         91][Math.max(0, bells.filter((bell) => bell.isRung).length - 1) % 3];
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
function playSound(name, detail) {
  if (audioContext && !muted && SOUND_EFFECTS[name]) {
    SOUND_EFFECTS[name](audioContext.currentTime, detail);
  }
}

/* ---------- Painting helpers ---------- */

/**
 * Fills an ellipse.
 * @param {!CanvasRenderingContext2D} ctx
 * @param {number} x
 * @param {number} y
 * @param {number} radiusX
 * @param {number} radiusY
 * @param {string} fill
 * @param {number=} rotation
 */
function fillEllipse(ctx, x, y, radiusX, radiusY, fill, rotation = 0) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.ellipse(x, y, radiusX, radiusY, rotation, 0, TAU);
  ctx.fill();
}

/**
 * Fills a circle.
 * @param {!CanvasRenderingContext2D} ctx
 * @param {number} x
 * @param {number} y
 * @param {number} radius
 * @param {string} fill
 */
function fillCircle(ctx, x, y, radius, fill) {
  fillEllipse(ctx, x, y, radius, radius, fill);
}

/**
 * Draws a line through points [x1, y1, x2, y2, ...]. Three points make a curve.
 * @param {!CanvasRenderingContext2D} ctx
 * @param {!Array<number>} points
 * @param {number} width
 * @param {string} color
 */
function strokeLine(ctx, points, width, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(points[0], points[1]);
  if (points.length === 6) {
    ctx.quadraticCurveTo(...points.slice(2));
  } else {
    for (let i = 2; i < points.length; i += 2) {
      ctx.lineTo(points[i], points[i + 1]);
    }
  }
  ctx.stroke();
}

/**
 * Draws a leaf that grows from a point.
 * @param {!CanvasRenderingContext2D} ctx
 * @param {number} x
 * @param {number} y
 * @param {number} length
 * @param {number} angle
 * @param {string} fill
 * @param {number=} plumpness
 */
function drawLeaf(ctx, x, y, length, angle, fill, plumpness = 0.32) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(length * 0.45, -length * plumpness * 1.5, length, 0);
  ctx.quadraticCurveTo(length * 0.45, length * plumpness * 1.5, 0, 0);
  ctx.fill();
  ctx.strokeStyle = '#ffffff22';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(length * 0.08, 0);
  ctx.lineTo(length * 0.85, 0);
  ctx.stroke();
  ctx.restore();
}

/**
 * Draws a rounded five-pointed star.
 * @param {!CanvasRenderingContext2D} ctx
 * @param {number} x
 * @param {number} y
 * @param {number} radius
 * @param {string} fill
 * @param {number=} rotation
 */
function drawStar(ctx, x, y, radius, fill, rotation = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const pointRadius = i % 2 ? radius * 0.5 : radius;
    const angle = -Math.PI / 2 + i * Math.PI / 5;
    ctx.lineTo(cos(angle) * pointRadius, sin(angle) * pointRadius);
  }
  ctx.closePath();
  ctx.strokeStyle = fill;
  ctx.fillStyle = fill;
  ctx.lineJoin = 'round';
  ctx.lineWidth = radius * 0.28;
  ctx.stroke();
  ctx.fill();
  ctx.restore();
}

/**
 * Draws a bell. A dim one has not been collected.
 * @param {!CanvasRenderingContext2D} ctx
 * @param {number} x
 * @param {number} y
 * @param {number} radius
 * @param {boolean=} isDim
 * @param {number=} rotation
 */
function drawBell(ctx, x, y, radius, isDim, rotation = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.scale(radius / 12, radius / 12);
  const gold = isDim ? '#dcc7a6' : '#ffd23f';
  const shade = isDim ? '#c9b08a' : '#d98a12';
  fillCircle(ctx, 0, 11, 3.6, shade);
  ctx.fillStyle = shade;
  ctx.beginPath();
  ctx.arc(0, -11, 3.5, 0, TAU);
  ctx.fill();
  for (const [outline, fill] of [[1.5, shade], [0, gold]]) {
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.moveTo(-12 - outline * 0.5, 8 + outline);
    ctx.quadraticCurveTo(-8 - outline, 5, -8 - outline, -2);
    ctx.quadraticCurveTo(-8, -11 - outline, 0, -11 - outline);
    ctx.quadraticCurveTo(8, -11 - outline, 8 + outline, -2);
    ctx.quadraticCurveTo(8 + outline, 5, 12 + outline * 0.5, 8 + outline);
    ctx.closePath();
    ctx.fill();
  }
  if (!isDim) {
    strokeLine(ctx, [-4.5, 3, -4.5, -5, -1.5, -7], 2.2, '#fff6c4');
  }
  ctx.restore();
}

/** The main color and the shade of each hat. */
const RED_HAT = ['#d8293f', '#a91c33'];
const GREEN_HAT = ['#239a72', '#146b50'];

/**
 * Draws a floppy Christmas hat. x and y are the middle of the brim.
 * @param {!CanvasRenderingContext2D} ctx
 * @param {number} x
 * @param {number} y
 * @param {number} halfWidth
 * @param {!Array<string>} colors
 * @param {boolean=} isStriped
 */
function drawHat(ctx, x, y, halfWidth, [color, shade], isStriped) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(halfWidth / 12, halfWidth / 12);
  const traceCone = () => {
    ctx.beginPath();
    ctx.moveTo(-11, 1);
    ctx.quadraticCurveTo(-8, -15, 3, -17);
    ctx.quadraticCurveTo(13, -18, 17, -7);
    ctx.quadraticCurveTo(9, -11, 11, 1);
    ctx.closePath();
  };
  ctx.fillStyle = color;
  traceCone();
  ctx.fill();
  ctx.save();
  traceCone();
  ctx.clip();
  if (isStriped) {
    for (const stripeY of [-3, -11]) {
      strokeLine(
          ctx, [-14, stripeY + 2, 0, stripeY - 3, 18, stripeY], 3, '#fff8ec');
    }
  }
  fillEllipse(ctx, 14, -4, 6, 10, shade + (isStriped ? '55' : 'aa'), 0.3);
  ctx.restore();
  fillCircle(ctx, 17, -6, 3.9, '#fff8ec');
  strokeLine(ctx, [-10.5, 1.5, 0, -2.5, 10.5, 1.5], 5.5, '#fff8ec');
  strokeLine(ctx, [-8, 3, 0, -0.2, 8, 3], 1.3, '#e3d3bd');
  ctx.restore();
}

/* ---------- Baby elephants ---------- */

/** The base, dark and light color of each elephant. */
const ELEPHANT_COLORS = [
  ['#93a3d1', '#6b7ab3', '#b9c6ea'], ['#b9a0d2', '#8f76b3', '#d9c6ea'],
  ['#84b4c4', '#5b8ea4', '#b1d8e2']
];

/**
 * Draws a baby elephant. x and y are at its feet.
 * @param {!CanvasRenderingContext2D} ctx
 * @param {number} x
 * @param {number} y
 * @param {number} facing
 * @param {!Object=} options
 */
function drawElephant(ctx, x, y, facing, options = {}) {
  const [base, dark, light] = ELEPHANT_COLORS[options.colorIndex || 0];
  const tip = options.tip || {
    x: 56,
    y: -86,
  };
  const time = options.time || 0;
  const breath = sin(time * 2.2) * 0.8;
  const stride = options.isWalking ? sin(time * 7) * 5 : 0;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(facing, 1);
  fillEllipse(ctx, -6, 1, 48, 6, '#0003');
  strokeLine(ctx, [-44, -44, -58, -40, -56 + sin(time * 4) * 4, -26], 4, dark);
  fillEllipse(ctx, -56 + sin(time * 4) * 4, -24, 4, 5, '#4a3a5e');
  const drawLeg = (legX, fill, offset) => {
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.roundRect(legX - 9 + offset, -26, 18, 26, [4, 4, 7, 7]);
    ctx.fill();
  };
  drawLeg(-22, dark, -stride);
  drawLeg(14, dark, stride);
  let gradient = ctx.createLinearGradient(0, -70, 0, -8);
  gradient.addColorStop(0, light);
  gradient.addColorStop(0.35, base);
  gradient.addColorStop(1, dark);
  fillEllipse(ctx, -10, -39 + breath * 0.5, 37, 29, gradient);
  drawLeg(-33, base, stride);
  drawLeg(4, base, -stride);
  for (const legX of [-33 + stride, 4 - stride]) {
    for (let i = 0; i < 3; i++) {
      fillEllipse(ctx, legX - 5 + i * 5.5, -2.5, 2.2, 2, '#fff6e8');
    }
  }

  // Scarf
  strokeLine(ctx, [2, -38, 18, -28, 34, -34], 9, options.scarf || '#d8293f');
  strokeLine(ctx, [8, -33, 4, -22], 8, options.scarf || '#d8293f');
  strokeLine(ctx, [5, -24, 4, -21], 8, '#fff3d9');
  ctx.save();
  ctx.translate(20, -60 + breath);

  // Trunk, tapering to the tip
  const trunkX = tip.x - 20;
  const trunkY = tip.y + 60 - breath;
  const curve = [
    [18, 7], [lerp(18, trunkX, 0.5) + 20, 22], [trunkX + 14, trunkY + 26],
    [trunkX, trunkY + 9]
  ];
  for (let pass = 0; pass < 2; pass++) {
    for (let i = 0; i <= 26; i++) {
      const along = i / 26;
      const remaining = 1 - along;
      const dotX = remaining * remaining * remaining * curve[0][0] +
          3 * remaining * remaining * along * curve[1][0] +
          3 * remaining * along * along * curve[2][0] +
          along * along * along * curve[3][0];
      const dotY = remaining * remaining * remaining * curve[0][1] +
          3 * remaining * remaining * along * curve[1][1] +
          3 * remaining * along * along * curve[2][1] +
          along * along * along * curve[3][1];
      if (!pass) {
        fillCircle(ctx, dotX, dotY + 1.5, lerp(11.5, 6, along), dark);
      } else {
        fillCircle(ctx, dotX, dotY - 0.6, lerp(10, 5, along), base);
        if (i % 5 === 4) {
          fillCircle(ctx, dotX, dotY - 2, lerp(6, 3, along), light);
        }
      }
    }
  }
  gradient = ctx.createLinearGradient(0, -26, 0, 26);
  gradient.addColorStop(0, light);
  gradient.addColorStop(0.4, base);
  gradient.addColorStop(1, base);
  fillEllipse(ctx, 0, 0, 26, 25, gradient);
  fillEllipse(ctx, 19, 9, 6, 4.5, '#ff8fa355');

  // Ear
  const earAngle = (options.flap || 0) + sin(time * 2.2) * 0.06;
  ctx.save();
  ctx.translate(-8, -4);
  ctx.rotate(0.12);
  ctx.scale(1 - Math.abs(earAngle) * 0.5, 1);
  ctx.rotate(earAngle * 0.4);
  fillEllipse(ctx, -13, 3, 21, 24, dark);
  fillEllipse(ctx, -13, 1.5, 20, 23, base);
  fillEllipse(ctx, -12, 4, 13.5, 16.5, '#f4a9b8');
  fillEllipse(ctx, -10, 1, 9, 11, '#f9c0c8');
  ctx.restore();

  // Eye
  if (options.isJoyful) {
    strokeLine(ctx, [8, -5, 12, -10, 16, -5], 2.8, '#2a1a38');
  } else {
    const isBlinking = (time * 0.31 + x * 0.01) % 1 > 0.965;
    if (isBlinking) {
      strokeLine(ctx, [8, -5, 16, -5], 2.5, '#2a1a38');
    } else {
      fillEllipse(ctx, 12, -5, 4.6, 5.6, '#2a1a38');
      fillCircle(ctx, 13.6, -7, 1.7, '#fff');
      fillCircle(ctx, 10.8, -2.8, 0.9, '#fff');
    }
  }
  strokeLine(ctx, [14, 18, 18, 21, 22, 17], 2.2, dark);

  // Hair or hat
  const hat = options.hasRedHat ? RED_HAT : GREEN_HAT;
  ctx.fillStyle = hat[0];
  ctx.beginPath();
  ctx.moveTo(-17, -19);
  ctx.quadraticCurveTo(-10, -46, -26, -50);
  ctx.quadraticCurveTo(6, -56, 13, -22);
  ctx.fill();
  ctx.fillStyle = hat[1] + '88';
  ctx.beginPath();
  ctx.moveTo(3, -22);
  ctx.quadraticCurveTo(0, -46, -16, -51);
  ctx.quadraticCurveTo(8, -50, 13, -22);
  ctx.fill();
  fillCircle(ctx, -27, -48, 6.5, '#fff8ec');
  strokeLine(ctx, [-17, -18, -2, -28, 14, -21], 9, '#fff8ec');
  ctx.restore();
  ctx.restore();
}

/* ---------- The clown who rides the tossing elephant ---------- */

/**
 * Draws the clown. x and y are the seat on the elephant's back.
 * The pull option (0 to 1) leans back while aiming. The mood option is
 * 'whee', 'oops', 'joy' or empty.
 * @param {!CanvasRenderingContext2D} ctx
 * @param {number} x
 * @param {number} y
 * @param {number} facing
 * @param {!Object=} options
 */
function drawClown(ctx, x, y, facing, options = {}) {
  const time = options.time || 0;
  const lean = options.pull || 0;
  const mood = options.mood || '';
  const armsUp = mood === 'joy' || mood === 'whee';
  const hop = mood === 'joy' ? Math.abs(sin(time * 8)) * 7 : 0;
  const skin = '#ffe3cf';
  const suit = options.suit || '#ffd23f';
  const farColor = options.suit ? '#3a86a8' : '#e0a91f';
  const dotColor = options.suit ? '#fff3d9' : '#e8394d';
  const hair = options.hair || '#ff7a2f';
  const holdsBalloon = options.holdsBalloon;
  ctx.save();
  ctx.translate(x, y - hop);
  ctx.scale(facing, 1);
  ctx.rotate(
      -lean * 0.38 + (mood === 'whee' ? 0.18 : 0) + sin(time * 2.2) * 0.02);

  // Far arm
  const wave = sin(time * 14) * 3;
  if (!holdsBalloon) {
    strokeLine(
        ctx,
        armsUp              ? [6, -14, 17, -20, 19, -33 + wave] :
            mood === 'oops' ? [6, -14, 14, -18, 8, -27] :
                              [6, -14, 16, -12, 24 - lean * 9, -6],
        7, farColor);
  }

  // Suit
  fillEllipse(ctx, 0, -7, 13, 14, farColor);
  fillEllipse(ctx, -0.5, -8, 12.5, 13.5, suit);
  for (const [spotX, spotY] of [[-6, -12], [4, -4], [-5, 0], [6, -13]]) {
    fillCircle(ctx, spotX, spotY, 2.2, dotColor);
  }

  // Ruffle
  for (let i = 0; i < 7; i++) {
    fillCircle(
        ctx, -12 + i * 4, -18 + sin(i / 6 * Math.PI) * 3, 3.8,
        i % 2 ? '#53b6c9' : '#fff');
  }
  ctx.save();
  ctx.translate(0, -30);
  ctx.rotate(sin(time * 2.2 + 1) * 0.04);

  // Hair, face, hat
  for (const side of [-1, 1]) {
    for (const [spotX, spotY, tuftRadius] of [
             [13, -2, 6.5], [15, 4, 5.5], [11, -8, 5]]) {
      fillCircle(
          ctx, side * spotX, spotY, tuftRadius,
          side < 0 && spotY > 0 && !options.hair ? '#e85f18' : hair);
    }
  }
  fillEllipse(ctx, 0, 0, 13, 12.5, skin);
  drawHat(ctx, 0, -10, 12, RED_HAT, 1);
  for (const side of [-1, 1]) {
    fillEllipse(ctx, side * 5 + 1, -3, 3.8, 4.6, '#fff');
    if (armsUp) {
      strokeLine(
          ctx, [side * 5 - 1.5, -2, side * 5 + 1, -5, side * 5 + 3.5, -2], 2,
          '#24141f');
    } else {
      fillEllipse(ctx, side * 5 + 1.6, -2.6, 2.2, 2.8, '#24141f');
      fillCircle(ctx, side * 5 + 2.3, -3.7, 0.8, '#fff');
    }
    fillEllipse(ctx, side * 9 + 0.5, 3.5, 2.6, 1.9, '#ff7f8a88');
  }
  if (options.breath != null) {
    for (const side of [-1, 1]) {
      fillEllipse(
          ctx, side * 7 + 1, 6, 4.2 + options.breath * 2.6,
          3.6 + options.breath * 2.4, '#ffb3a8');
      fillEllipse(ctx, side * 7, 4.8, 1.5, 1, '#ffffff88');
    }
    fillEllipse(ctx, 2, 8, 2.4, 2.4, '#7a2434');
  } else if (mood === 'oops') {
    fillEllipse(ctx, 1, 7.5, 2.6, 3, '#7a2434');
  } else {
    ctx.fillStyle = '#d8293f';
    ctx.beginPath();
    ctx.arc(1, 4.5, armsUp ? 6 : 4.8, 0.1, Math.PI - 0.1);
    ctx.fill();
    if (armsUp) {
      fillEllipse(ctx, 1, 8.5, 3, 1.5, '#ff9db0');
    }
  }
  fillCircle(ctx, 1.5, 1.5, 3.7, '#e8394d');
  fillCircle(ctx, 0.5, 0.3, 1.1, '#fff9');
  ctx.restore();
  if (holdsBalloon) {
    ctx.restore();
    return;
  }

  // Near arm rests, or both hands go up
  if (armsUp) {
    strokeLine(ctx, [-7, -13, -18, -19, -19, -32 - wave], 7, suit);
    fillCircle(ctx, -19, -34 - wave, 4, '#fff');
  } else if (mood === 'oops') {
    strokeLine(ctx, [-7, -13, -15, -17, -9, -26], 7, suit);
    fillCircle(ctx, -8, -27, 4, '#fff');
  } else {
    strokeLine(ctx, [-7, -12, -9, -3, 3, -3], 7, suit);
    fillCircle(ctx, 4, -3, 4, '#fff');
  }
  if (armsUp) {
    fillCircle(ctx, 19, -35 + wave, 4, '#fff');
  } else if (mood === 'oops') {
    fillCircle(ctx, 8, -28, 4, '#fff');
  } else {
    fillCircle(ctx, 25 - lean * 9, -6, 4, '#fff');
  }
  ctx.restore();
}

/**
 * Draws the near leg over the elephant, so that the clown sits astride.
 * @param {!CanvasRenderingContext2D} ctx
 * @param {number} x
 * @param {number} y
 * @param {number} facing
 */
function drawClownLeg(ctx, x, y, facing) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(facing, 1);
  strokeLine(ctx, [2, 3, 7, 10, 3, 19], 8, '#ffd23f');
  fillEllipse(ctx, 7, 23, 9, 5, '#a91c33');
  fillEllipse(ctx, 6.5, 22, 8.5, 4.5, '#e8394d');
  fillEllipse(ctx, 3, 20, 3, 1.2, '#fff9');
  ctx.restore();
}

/**
 * Draws a peanut.
 * @param {!CanvasRenderingContext2D} ctx
 * @param {number} x
 * @param {number} y
 * @param {number} angle
 * @param {number=} scale
 */
function drawPeanut(ctx, x, y, angle, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(scale, scale);
  for (const [outline, fill] of [[1.5, '#9c6424'], [0, '#e3ab5c']]) {
    fillEllipse(ctx, -5, 0, 6 + outline, 5.5 + outline, fill);
    fillEllipse(ctx, 5, 0, 6.5 + outline, 6 + outline, fill);
  }
  strokeLine(ctx, [-7, -1, -4, 1], 1.3, '#b87c34');
  strokeLine(ctx, [3, -2, 5, 0], 1.3, '#b87c34');
  strokeLine(ctx, [6, 2, 8, 1], 1.3, '#b87c34');
  fillEllipse(ctx, -6, -3, 2, 1.2, '#ffe0a8');
  ctx.restore();
}

/**
 * When the peanut for a finished level is tossed, caught and eaten, in seconds.
 */
const PEANUT_TIMES = [0.35, 1.05, 1.5];

/* ---------- Baby primates ---------- */

/** The fur, dark fur and face color of each primate. */
const FUR_COLORS = [
  ['#8a5632', '#64391f', '#f6cfa4'], ['#a9adbb', '#7d8194', '#fbf7f2'],
  ['#e0702d', '#b44d1a', '#f3c6a0'], ['#474a60', '#30324a', '#8d8ba0'],
  ['#f5a22f', '#d67713', '#a86a55']
];

/**
 * Draws the head of a baby primate, centered on 0, 0.
 * @param {!CanvasRenderingContext2D} ctx
 * @param {number} kind
 * @param {!Object=} options
 */
function drawHead(ctx, kind, options = {}) {
  const [fur, darkFur, face] = FUR_COLORS[kind];
  const time = options.time || 0;
  if (kind === MONKEY) {
    for (const side of [-1, 1]) {
      fillEllipse(ctx, side * 16, -1, 7.5, 8, darkFur);
      fillEllipse(ctx, side * 16, -1, 5, 5.5, face);
    }
  }
  if (kind === LEMUR) {
    for (const side of [-1, 1]) {
      ctx.fillStyle = fur;
      ctx.beginPath();
      ctx.moveTo(side * 4, -12);
      ctx.quadraticCurveTo(side * 13, -27, side * 17, -22);
      ctx.quadraticCurveTo(side * 19, -10, side * 13, -4);
      ctx.fill();
      fillEllipse(ctx, side * 13, -14, 3, 5, '#fbf7f2', side * 0.5);
    }
  }
  if (kind === ORANGUTAN) {
    for (let i = 0; i < 7; i++) {
      const angle = -Math.PI / 2 + (i - 3) * 0.24;
      strokeLine(
          ctx,
          [
            cos(angle) * 11, sin(angle) * 11, cos(angle) * (20 + i % 2 * 3),
            sin(angle) * (20 + i % 2 * 3)
          ],
          4, i % 2 ? darkFur : fur);
    }
    for (const side of [-1, 1]) {
      fillEllipse(ctx, side * 15.5, 1, 4, 5, face);
    }
  }
  if (kind === GORILLA) {
    for (const side of [-1, 1]) {
      fillEllipse(ctx, side * 15, -1, 4, 5, '#6a6880');
    }
  }
  if (kind === TAMARIN) {
    for (let i = 0; i < 18; i++) {
      const angle = i / 18 * TAU + 0.1;
      const length = 20 + i % 2 * 3;
      strokeLine(
          ctx,
          [
            cos(angle) * 11, sin(angle) * 11, cos(angle) * length,
            sin(angle) * length
          ],
          7, i % 2 ? darkFur : fur);
    }
  }
  fillEllipse(ctx, 0, 0, 16, 15.5, darkFur);
  fillEllipse(ctx, -0.3, -0.8, 15.6, 14.8, fur);
  if (kind === GORILLA) {
    fillEllipse(ctx, 0, -10, 9, 6, '#565a74');
  }
  if (kind === LEMUR) {
    fillEllipse(ctx, 0, 2, 12.5, 12, face);
    for (const side of [-1, 1]) {
      fillEllipse(ctx, side * 5.8, -1, 5.4, 5.8, '#33303f', side * 0.4);
    }
  } else if (kind === TAMARIN) {
    fillEllipse(ctx, 0, 2, 11, 10.5, face);
  } else {
    fillEllipse(ctx, -5, -1, 6.8, 7, face);
    fillEllipse(ctx, 5, -1, 6.8, 7, face);
    fillEllipse(
        ctx, 0, 6, kind === GORILLA ? 10 : 9.5, 7.5,
        kind === ORANGUTAN ? '#f9dcc0' : face);
  }
  for (const side of [-1, 1]) {
    const eyeX = side * 5.4;
    if (options.isJoyful) {
      strokeLine(
          ctx, [eyeX - 3, 0, eyeX, -4, eyeX + 3, 0], 2.1,
          kind === LEMUR ? '#ffc93d' : '#24141f');
    } else if (options.isDizzy) {
      strokeLine(ctx, [eyeX - 2.2, -3, eyeX + 2.2, 1], 1.8, '#24141f');
      strokeLine(ctx, [eyeX + 2.2, -3, eyeX - 2.2, 1], 1.8, '#24141f');
    } else if ((time * 0.37 + kind * 0.2) % 1 > 0.96) {
      strokeLine(
          ctx, [eyeX - 3, -1, eyeX + 3, -1], 2,
          kind === LEMUR ? '#ffc93d' : '#24141f');
    } else {
      if (kind === LEMUR) {
        fillCircle(ctx, eyeX, -1, 3.9, '#ffc93d');
      }
      fillEllipse(
          ctx, eyeX, -1, kind === LEMUR ? 2.3 : 3.4, kind === LEMUR ? 2.7 : 3.9,
          '#24141f');
      fillCircle(ctx, eyeX + 1.1, -2.4, 1.2, '#fff');
    }
  }
  if (kind === LEMUR) {
    fillEllipse(ctx, 0, 5, 2.6, 2, '#24141f');
  } else {
    fillCircle(ctx, -1.4, 4, 0.9, '#0008');
    fillCircle(ctx, 1.4, 4, 0.9, '#0008');
  }
  ctx.fillStyle = '#7a2434';
  if (options.isJoyful || options.isMouthOpen) {
    ctx.beginPath();
    ctx.arc(0, 7.5, 4, 0, Math.PI);
    ctx.fill();
    fillEllipse(ctx, 0, 10, 2.2, 1.2, '#ff8fa3');
  } else {
    strokeLine(ctx, [-3.5, 8, 0, 10.5, 3.5, 8], 1.6, '#5c2230');
  }
  for (const side of [-1, 1]) {
    fillEllipse(ctx, side * 10.5, 5, 2.8, 2, '#ff7f8a66');
  }
  drawHat(
      ctx, 0, -11, kind === TAMARIN ? 14 : 12,
      kind === ORANGUTAN || kind === TAMARIN ? GREEN_HAT : RED_HAT);
}

/**
 * Draws a baby primate. The pose option is 'sit', 'fly', 'hang' or 'joy'.
 * @param {!CanvasRenderingContext2D} ctx
 * @param {number} kind
 * @param {number} x
 * @param {number} y
 * @param {!Object=} options
 */
function drawPrimate(ctx, kind, x, y, options = {}) {
  const [fur, darkFur, face] = FUR_COLORS[kind];
  const time = options.time || 0;
  const scale = options.scale || 1;
  const flutter = sin(time * 13) * 4;
  const pose = options.pose || 'sit';
  const extraReach = kind === ORANGUTAN ? 5 : 0;
  const handColor = kind === LEMUR ? '#33303f' :
      kind === TAMARIN             ? '#d67713' :
      kind === GORILLA             ? '#30324a' :
                                     face;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(options.rotation || 0);
  ctx.scale(scale, scale);
  if (kind === LEMUR) {
    for (let i = 0; i < 13; i++) {
      const along = i / 12;
      fillCircle(
          ctx, -8 - along * 20,
          20 - sin(along * 3 + time * 2 * 0.5) * 14 - along * 6, 4.6,
          i % 2 ? '#fbf7f2' : '#33303f');
    }
  }
  if (kind === MONKEY) {
    const curl = sin(time * 3) * 2;
    for (const [width, color] of [[6.5, darkFur], [4, fur]]) {
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(6, 22);
      ctx.bezierCurveTo(24, 32, 36, 20, 31, 5 + curl);
      ctx.bezierCurveTo(28, -6 + curl, 14, -1 + curl, 19, 7 + curl);
      ctx.bezierCurveTo(21, 11 + curl, 26, 9 + curl, 25, 5 + curl);
      ctx.stroke();
    }
  }
  if (kind === TAMARIN) {
    strokeLine(ctx, [-6, 20, -24, 24, -22, 6 + sin(time * 3) * 3], 5, darkFur);
  }
  const legs = pose === 'sit' ?
      [[-6, 22, -14, 27], [6, 22, 14, 27]] :
      [[-5, 22, -13, 31 + flutter * 0.6], [5, 22, 13, 31 - flutter * 0.6]];
  legs.forEach((leg) => {
    strokeLine(ctx, leg, 7.5, darkFur);
    fillEllipse(ctx, leg[2], leg[3], 4.6, 3.6, handColor);
  });
  fillEllipse(ctx, 0, 17, 11.5, 12, darkFur);
  fillEllipse(ctx, -0.4, 16, 11, 11.5, fur);
  fillEllipse(
      ctx, 0, 18.5, 7, 8,
      kind === LEMUR       ? '#fbf7f2' :
          kind === GORILLA ? '#5e6078' :
          kind === TAMARIN ? '#ffc56b' :
                             face);
  const arms = pose === 'hang' ?
      [[-8, 10, -13, -8, -3, -26], [8, 10, 13, -8, 3, -26]] :
      pose === 'fly' ?
      [
        [-9, 11, -18, 8, -24 - extraReach, -1 + flutter],
        [9, 11, 18, 8, 24 + extraReach, -1 - flutter]
      ] :
      pose === 'joy' ?
      [
        [-9, 11, -19, 6, -20, -12 + flutter], [9, 11, 19, 6, 20, -12 - flutter]
      ] :
      [[-9, 11, -17, 16, -12, 24], [9, 11, 17, 16, 12, 24]];
  if (pose === 'hang') {
    ctx.translate(0, 1);
  }
  arms.forEach((arm) => {
    strokeLine(ctx, arm, 6.5, darkFur);
    strokeLine(ctx, arm, 4.5, fur);
    fillCircle(ctx, arm[4], arm[5], 4.3, handColor);
  });
  drawHead(ctx, kind, {
    time,
    isJoyful: options.isJoyful,
    isDizzy: options.isDizzy,
    isMouthOpen: pose === 'fly',
  });
  if (pose === 'hang') {
    arms.forEach((arm) => fillCircle(ctx, arm[4], arm[5], 4.3, handColor));
  }
  ctx.restore();
}

/* ---------- The maestro and the orchestra ---------- */

/**
 * The beat the music is on, or one from the clock when no music plays.
 * @return {number}
 */
function getBeat() {
  return audioContext && musicStart != null &&
          audioContext.state === 'running' ?
      (audioContext.currentTime - musicStart) %
          (MUSIC_LOOP[1] - MUSIC_LOOP[0]) / 60 * 94 :
      clock / 60 * 94;
}

/** Where the baton points on beats 1 to 4: down, across, out and up. */
const BATON_POINTS = [[20, -22], [6, -40], [36, -42], [22, -66]];

/**
 * Draws the maestro, who conducts four beats to a bar.
 * @param {!CanvasRenderingContext2D} ctx
 * @param {number} x
 * @param {number} y
 * @param {number} scale
 * @param {!Object=} options
 */
function drawMaestro(ctx, x, y, scale, options = {}) {
  const beat = getBeat();
  const beatIndex = Math.floor(beat) % 4;
  const beatProgress = beat % 1;
  const eased = 1 - (1 - Math.min(1, beatProgress * 1.5)) ** 3;
  const fromPoint = BATON_POINTS[(beatIndex + 3) % 4];
  const toPoint = BATON_POINTS[beatIndex];
  const energy = beat % 128 >= 64 && beat % 128 < 96 ? 1.15 : 1;
  const handX =
      (options.isJoyful ? 26 : lerp(fromPoint[0], toPoint[0], eased)) * energy;
  const handY = options.isJoyful ?
      -72 + sin(clock * 12) * 3 :
      lerp(fromPoint[1], toPoint[1], eased) - sin(eased * Math.PI) * 5;
  const sway = reducedMotion ? 0 : sin(beat * Math.PI / 2) * 0.05;
  const coat = '#23202e';
  const lapel = '#3d394f';
  const skin = '#f2c9a8';
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#6b2f2a';
  ctx.beginPath();
  ctx.roundRect(-21, -8, 42, 10, 3);
  ctx.fill();
  ctx.fillStyle = '#a4513f';
  ctx.beginPath();
  ctx.roundRect(-21, -8, 42, 4, 2);
  ctx.fill();
  strokeLine(ctx, [-5, -26, -6, -11], 7.5, coat);
  strokeLine(ctx, [5, -26, 6, -11], 7.5, coat);
  fillEllipse(ctx, -4, -9, 6, 3, '#0f0d15');
  fillEllipse(ctx, 8, -9, 6, 3, '#0f0d15');
  ctx.translate(0, -24);
  ctx.rotate(sway);
  ctx.translate(0, 24);

  // Coat tails, coat, shirt, bow tie
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(-10, -34);
  ctx.quadraticCurveTo(-19, -20, -17, -10);
  ctx.lineTo(-6, -22);
  ctx.lineTo(2, -22);
  ctx.fill();
  ctx.beginPath();
  ctx.roundRect(-12, -51, 24, 31, [9, 9, 6, 6]);
  ctx.fill();
  ctx.fillStyle = '#fffaf0';
  ctx.beginPath();
  ctx.moveTo(-3, -51);
  ctx.lineTo(9, -51);
  ctx.lineTo(4, -29);
  ctx.fill();
  strokeLine(ctx, [-4, -50, 3, -29], 2.5, lapel);
  ctx.fillStyle = '#d8293f';
  ctx.beginPath();
  ctx.moveTo(3, -49);
  ctx.lineTo(-3, -53);
  ctx.lineTo(-3, -45);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(3, -49);
  ctx.lineTo(9, -53);
  ctx.lineTo(9, -45);
  ctx.fill();

  // Far hand shapes the sound
  const farHandY = options.isJoyful ?
      -74 - sin(clock * 12) * 3 :
      -46 + sin(beat * Math.PI / 2) * 8 * energy;
  strokeLine(ctx, [-9, -46, -20, -40, -23, farHandY], 7, coat);
  strokeLine(ctx, [-22.8, farHandY + 4, -23, farHandY + 1], 7, '#fffaf0');
  fillCircle(ctx, -23, farHandY - 2, 4.3, skin);

  // Bald head, stubble, round glasses
  ctx.save();
  ctx.translate(1, -64);
  ctx.rotate(-sway * 1.5 + (beatProgress < 0.25 ? 0.05 : 0));
  fillEllipse(ctx, -10, 1, 3, 4, '#dba985');
  fillEllipse(ctx, 0, 0, 11.5, 13, skin);
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(0, 0, 11.5, 13, 0, 0, TAU);
  ctx.clip();
  fillEllipse(ctx, 2, 12, 11, 8.5, '#8b6f6255');
  ctx.restore();
  fillEllipse(ctx, -3, -8, 5, 2.8, '#ffffff66', -0.4);
  for (const lensX of [-1.5, 7]) {
    fillCircle(ctx, lensX, -1, 4.6, '#ffffffaa');
    ctx.strokeStyle = '#1a1622';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(lensX, -1, 4.6, 0, TAU);
    ctx.stroke();
    if (options.isJoyful || beatIndex === 3) {
      strokeLine(
          ctx, [lensX - 2, -0.5, lensX, -2.5, lensX + 2, -0.5], 1.5, '#1a1622');
    } else {
      fillEllipse(ctx, lensX + 0.7, -1, 1.5, 2, '#1a1622');
    }
  }
  strokeLine(ctx, [-6, -1.5, -10, -2], 1.6, '#1a1622');
  strokeLine(ctx, [4, 3, 5, 4.5, 3.5, 5], 1.3, '#c48f6c');
  strokeLine(ctx, [0, 7.5, 3, 9.5, 6, 7.5], 1.5, '#7a2434');
  drawHat(ctx, 0, -9, 11.5, RED_HAT);
  ctx.restore();

  // Baton arm
  const elbowX = (9 + handX) / 2 + 3;
  const elbowY = (-46 + handY) / 2 + 7;
  strokeLine(ctx, [9, -46, elbowX, elbowY, handX, handY], 7, coat);
  strokeLine(
      ctx, [lerp(elbowX, handX, 0.86), lerp(elbowY, handY, 0.86), handX, handY],
      7, '#fffaf0');
  const batonAngle = Math.atan2(handY + 50, handX - 4) * 0.5 - 0.35;
  strokeLine(
      ctx,
      [
        handX - cos(batonAngle) * 3, handY - sin(batonAngle) * 3,
        handX + cos(batonAngle) * 21, handY + sin(batonAngle) * 21
      ],
      2, '#fffaf0');
  fillCircle(ctx, handX, handY, 4.3, skin);
  ctx.restore();
}

/** The color of the balloon dog. */
const BALLOON_PINK = '#ff5fa2';

/**
 * Draws a balloon dog. x and y are the end of its tail, where it is blown up.
 * The scale (0 to 1) is how full it is.
 * @param {!CanvasRenderingContext2D} ctx
 * @param {number} x
 * @param {number} y
 * @param {number} scale
 * @param {number=} angle
 */
function drawBalloonDog(ctx, x, y, scale, angle = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(scale, scale);
  ctx.translate(19, 14);
  const drawBalloon = (centerX, centerY, radiusX, radiusY, tilt = 0) => {
    fillEllipse(ctx, centerX, centerY, radiusX, radiusY, '#d93a80', tilt);
    fillEllipse(
        ctx, centerX - 0.5, centerY - 0.7, radiusX - 0.9, radiusY - 0.9,
        BALLOON_PINK, tilt);
    fillEllipse(
        ctx, centerX - radiusX * 0.3, centerY - radiusY * 0.4, radiusX * 0.28,
        radiusY * 0.25, '#ffffffbb', tilt);
  };
  drawBalloon(-16, -8, 2.6, 6.5, -0.5);
  drawBalloon(-11, 7, 3.2, 6.5, 0.12);
  drawBalloon(-6, 8, 3.2, 6.5, -0.12);
  drawBalloon(6, 8, 3.2, 6.5, 0.12);
  drawBalloon(11, 7, 3.2, 6.5, -0.12);
  drawBalloon(0, 0, 12, 5);
  drawBalloon(13, -7, 3.2, 6, 0.35);
  drawBalloon(14, -17, 2.8, 6, -0.35);
  drawBalloon(20, -17, 2.8, 6, 0.25);
  drawBalloon(23, -11, 6.5, 3.9, 0.1);
  fillCircle(ctx, 30, -10.5, 1.5, '#d93a80');
  fillCircle(ctx, 22, -12.5, 1, '#24141f');
  ctx.restore();
}

/**
 * Draws the clown with the balloon dog. It takes eight beats: six puffs, one
 * to show it off, and one to let go and watch it whizz away.
 * @param {!CanvasRenderingContext2D} ctx
 * @param {number} x
 * @param {number} y
 * @param {number} scale
 * @param {boolean} isJoyful
 */
function drawBalloonClown(ctx, x, y, scale, isJoyful) {
  const beat = getBeat();
  const phase = reducedMotion || isJoyful ? 6 : Math.floor(beat) % 8;
  const progress = reducedMotion || isJoyful ? 0.5 : beat % 1;
  const inflation = 1 - (1 - Math.min(1, progress * 2.6)) ** 3;
  const isPuffing = phase < 6;
  const breath = isPuffing ? Math.max(0, 1 - progress * 1.7) : 0;
  const fullness = isPuffing ? 0.34 +
          0.66 *
              (phase + inflation +
               (inflation < 1 ? sin(inflation * Math.PI) * 0.35 : 0)) /
              6 :
                               1;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  for (const side of [-1, 1]) {
    strokeLine(ctx, [side * 5, -8, side * 8, -3], 8, '#3a86a8');
    fillEllipse(ctx, side * 10, -1, 8, 4.5, '#a91c33');
    fillEllipse(ctx, side * 10 - 0.5, -2, 7.4, 3.9, '#e8394d');
  }
  const lean = isPuffing && !reducedMotion ? -breath * 2 : 0;
  drawClown(ctx, 0, -13 + lean, 1, {
    time: clock,
    suit: '#5db9e0',
    hair: '#b45be0',
    holdsBalloon: 1,
    breath: isPuffing ? breath : null,
    mood: isJoyful || phase === 6 ? 'joy' :
        phase === 7               ? 'oops' :
                                    '',
  });
  if (isPuffing) {
    const mouthX = 5;
    const mouthY = -35 + lean;
    drawBalloonDog(ctx, mouthX, mouthY, fullness);
    strokeLine(
        ctx, [-10, -27, -14, -20, mouthX - 1, mouthY + 5], 6.5, '#5db9e0');
    fillCircle(ctx, mouthX, mouthY + 3, 4.3, '#fff');
    const handX = mouthX + 19 * fullness;
    const handY = mouthY + 20 * fullness;
    strokeLine(ctx, [11, -26, 16, -15, handX - 2, handY + 2], 6.5, '#5db9e0');
    fillCircle(ctx, handX, handY + 2, 4.3, '#fff');
  } else if (phase === 6) {
    const lift = reducedMotion ? 1 : Math.min(1, progress * 4);
    const wobble = reducedMotion ? 0 : sin(clock * 14) * 0.08;
    const tailY = lerp(-35, -58, lift);
    drawBalloonDog(ctx, 9, tailY, 1, -0.25 * lift + wobble);
    strokeLine(ctx, [11, -26, 22, -28, 20, tailY + 17], 6.5, '#5db9e0');
    fillCircle(ctx, 20, tailY + 17, 4.3, '#fff');
    strokeLine(ctx, [-11, -26, -20, -28, -19, -42], 6.5, '#5db9e0');
    fillCircle(ctx, -19, -43, 4.3, '#fff');
  } else {
    const spin = progress * 13;
    const dogX = 9 + progress * 20 + sin(spin) * 13;
    const dogY = -58 - progress * 62 + cos(spin) * 9;
    for (let i = 1; i < 6; i++) {
      const earlier = Math.max(0, progress - i * 0.045);
      const puffAngle = earlier * 13;
      fillCircle(
          ctx, 9 + earlier * 20 + sin(puffAngle) * 13,
          -58 - earlier * 62 + cos(puffAngle) * 9, 3 - i * 0.4, '#ffffff88');
    }
    drawBalloonDog(ctx, dogX, dogY, Math.max(0.12, 1 - progress * 0.95), spin);
    for (const side of [-1, 1]) {
      strokeLine(
          ctx, [side * 11, -26, side * 21, -30, side * 18, -44], 6.5,
          '#5db9e0');
      fillCircle(ctx, side * 18, -45, 4.3, '#fff');
    }
  }
  ctx.restore();
}

/** When the drums are hit, in sixteenths of a bar. */
const SNARE_HITS = [4, 9, 12, 15];
const KICK_HITS = [0, 7, 10];
const HI_HAT_HITS = [0, 2, 4, 6, 8, 10, 12, 14];
const TICK_HITS = [0, 4, 8, 12];

/**
 * Draws the drummer: a baby elephant with a stick in each front foot and one
 * in its trunk. It plays the hits in music.mp3, and just ticks the cymbal
 * while the beat rests.
 * @param {!CanvasRenderingContext2D} ctx
 * @param {number} x
 * @param {number} y
 * @param {number} scale
 * @param {boolean} isJoyful
 */
function drawDrummer(ctx, x, y, scale, isJoyful) {
  const beat = getBeat();
  const sixteenth = beat * 4 % 16;
  const bar = Math.floor(beat / 4) % 32;
  const isBeatPlaying = musicStart == null || bar >= 8 && bar < 24;
  const getNearestHit = (hits) => Math.min(...hits.map((hit) => {
    const distance = ((sixteenth - hit) % 16 + 16) % 16;
    return Math.min(distance, 16 - distance);
  }));
  const getTimeSinceHit = (hits) =>
      Math.min(...hits.map((hit) => ((sixteenth - hit) % 16 + 16) % 16));
  const getStickLift = (hits) =>
      reducedMotion ? 0.4 : Math.min(1, getNearestHit(hits) / 1.6);
  const snareLift = isBeatPlaying ? getStickLift(SNARE_HITS) : 0.55;
  const hatLift = getStickLift(isBeatPlaying ? HI_HAT_HITS : TICK_HITS) * 0.8;
  const crashLift = isBeatPlaying ? getStickLift([0]) : 1;
  const thump = isBeatPlaying && !reducedMotion ?
      Math.max(0, 1 - getTimeSinceHit(KICK_HITS) / 1.8) :
      0;
  const hatShake = reducedMotion ?
      0 :
      Math.max(
          0, 1 - getTimeSinceHit(isBeatPlaying ? HI_HAT_HITS : TICK_HITS) / 2) *
          sin(sixteenth * 9) * 0.12;
  const crashTilt = isBeatPlaying && !reducedMotion ?
      Math.max(0, 1 - getTimeSinceHit([0]) / 5) * sin(sixteenth * 7) * 0.22 :
      0;
  const nod = reducedMotion ? 0 : Math.abs(sin(beat * Math.PI)) * 2.2;
  const [base, dark, light] = ELEPHANT_COLORS[2];
  const flap = thump * 3;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // Crash cymbal behind
  strokeLine(ctx, [36, 0, 45, -62], 2.2, '#8a8499');
  ctx.save();
  ctx.translate(45, -64);
  ctx.rotate(-0.18 + crashTilt);
  fillEllipse(ctx, 0, 0, 14, 3.2, '#c98a1c');
  fillEllipse(ctx, 0, -0.9, 13.5, 2.6, '#ffd23f');
  fillEllipse(ctx, 0, -2.3, 3, 1.6, '#fff0b0');
  ctx.restore();

  // Elephant
  ctx.save();
  ctx.translate(0, -nod);
  fillEllipse(ctx, 0, -20, 17, 17, dark);
  fillEllipse(ctx, 0, -21, 16, 16, base);
  for (const side of [-1, 1]) {
    fillEllipse(ctx, side * (20 + flap), -43, 13, 16, dark, side * 0.15);
    fillEllipse(ctx, side * (20 + flap), -44, 12.2, 15.2, base, side * 0.15);
    fillEllipse(ctx, side * (20 + flap), -43, 8, 10.5, '#f4a9b8', side * 0.15);
  }
  fillEllipse(ctx, 0, -43, 18, 17, dark);
  fillEllipse(ctx, 0, -44, 17.5, 16.3, base);
  fillEllipse(ctx, -5, -51, 7, 4, light + 'aa', -0.3);
  for (const side of [-1, 1]) {
    if (isJoyful || thump > 0.75) {
      strokeLine(
          ctx, [side * 7 - 3, -45, side * 7, -48.5, side * 7 + 3, -45], 2.2,
          '#2a1a38');
    } else {
      fillEllipse(ctx, side * 7, -46, 2.9, 3.6, '#2a1a38');
      fillCircle(ctx, side * 7 + 1, -47.3, 1.1, '#fff');
    }
    fillEllipse(ctx, side * 12, -39, 3.2, 2.2, '#ff8fa377');
  }
  drawHat(ctx, 0, -57, 13, GREEN_HAT);

  // Trunk swings up to the crash on the first beat of each bar
  const trunkX = lerp(29, 21, crashLift);
  const trunkY = lerp(-61, -72, crashLift);
  ctx.lineCap = 'round';
  for (const [width, color] of [[8.5, dark], [6.5, base]]) {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(0, -39);
    ctx.bezierCurveTo(1, -24, 20, -26, 20, -40);
    ctx.quadraticCurveTo(20, -50, trunkX, trunkY);
    ctx.stroke();
  }
  strokeLine(
      ctx,
      [
        trunkX - 4, trunkY + 1, lerp(41, 35, crashLift),
        lerp(-65.5, -87, crashLift)
      ],
      2.6, '#fff3d9');
  ctx.restore();

  // Drums
  for (const side of [-1, 1]) {
    strokeLine(ctx, [side * 13, -3, side * 18, 1], 2.2, '#8a8499');
  }
  fillEllipse(ctx, 0, -12, 15 + thump, 14.5 + thump, '#a91c33');
  fillEllipse(ctx, 0, -12, 13.6 + thump, 13.1 + thump, '#ffd23f');
  fillEllipse(ctx, 0, -12, 12 + thump, 11.6 + thump, '#fff8ec');
  drawStar(ctx, 0, -12, 5.5 + thump * 1.5, '#d8293f');
  ctx.save();
  ctx.translate(-6, 0);
  strokeLine(ctx, [-24, -10, -28, 1], 2, '#8a8499');
  strokeLine(ctx, [-24, -10, -19, 1], 2, '#8a8499');
  ctx.fillStyle = '#d8293f';
  ctx.fillRect(-34, -20, 20, 10);
  fillEllipse(ctx, -24, -10, 10, 2.6, '#a91c33');
  fillEllipse(ctx, -24, -20, 10, 2.8, '#ffd23f');
  fillEllipse(ctx, -24, -20.3, 8.6, 2.1, '#fff8ec');
  ctx.restore();
  strokeLine(ctx, [30, 1, 30, -23], 2, '#8a8499');
  ctx.save();
  ctx.translate(30, -24);
  ctx.rotate(hatShake);
  fillEllipse(ctx, 0, 1.6, 9.5, 2.2, '#c98a1c');
  fillEllipse(ctx, 0, 0, 9.5, 2.2, '#ffd23f');
  ctx.restore();

  // Front feet with sticks
  const drawFoot = (side, handX, handY, stickX, stickY) => {
    strokeLine(ctx, [side * 12, -28 - nod, handX, handY], 8.5, dark);
    strokeLine(ctx, [side * 12, -28.5 - nod, handX, handY - 0.5], 6.5, base);
    strokeLine(
        ctx, [handX - side * 2, handY + 1, stickX, stickY], 2.6, '#fff3d9');
    fillCircle(ctx, stickX, stickY, 1.7, '#fff');
    for (const toe of [-1.8, 1.8]) {
      fillEllipse(ctx, handX + toe, handY + 2.2, 1.2, 1, '#fff6e8');
    }
  };
  drawFoot(
      -1, -20, lerp(-28, -39, snareLift), lerp(-32, -35, snareLift),
      lerp(-21.5, -53, snareLift));
  drawFoot(
      1, 20, lerp(-30, -36, hatLift), lerp(32, 35, hatLift),
      lerp(-25.5, -45, hatLift));
  ctx.restore();
}

/**
 * Draws one primate with a violin, a bass, a piano or sleigh bells.
 * @param {!CanvasRenderingContext2D} ctx
 * @param {string} instrument
 * @param {number} x
 * @param {number} y
 * @param {number} scale
 * @param {boolean} isJoyful
 */
function drawMusician(ctx, instrument, x, y, scale, isJoyful) {
  const beat = getBeat();
  const bow = sin(beat * Math.PI);
  const nod = reducedMotion ? 0 : Math.abs(sin(beat * Math.PI)) * 1.8;
  const kind = {
    violin: LEMUR,
    bass: GORILLA,
    piano: ORANGUTAN,
    bells: TAMARIN,
  }[instrument];
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  if (instrument === 'piano') {
    drawPrimate(ctx, kind, 0, -30 - nod, {
      time: clock,
      isJoyful,
      pose: 'sit',
    });
    ctx.fillStyle = '#2b2030';
    ctx.beginPath();
    ctx.roundRect(-30, -26, 60, 27, 4);
    ctx.fill();
    ctx.fillStyle = '#4b394f';
    ctx.fillRect(-30, -26, 60, 5);
    ctx.fillStyle = '#fffaf0';
    ctx.fillRect(-26, -20, 52, 6);
    for (let i = 0; i < 9; i++) {
      ctx.fillStyle = '#2b2030';
      ctx.fillRect(-22 + i * 5.5, -20, 2.2, 3.5);
    }
    drawStar(ctx, 0, -6, 4, '#ffd23f');
    for (const side of [-1, 1]) {
      fillCircle(
          ctx, side * 12,
          -22 - Math.max(0, sin(beat * Math.PI * 2 + side * 1.6)) * 5, 4.6,
          '#f3c6a0');
    }
  } else {
    drawPrimate(ctx, kind, 0, -28 - nod, {
      time: clock,
      isJoyful,
      pose: 'sit',
    });
    if (instrument === 'violin') {
      ctx.save();
      ctx.translate(-9, -14 - nod);
      ctx.rotate(-0.5);
      fillEllipse(ctx, -7, 0, 8, 6.5, '#8e3b1c');
      fillEllipse(ctx, 2, 0, 6.5, 5.5, '#8e3b1c');
      fillEllipse(ctx, -7, -1, 6.5, 5, '#c9602c');
      fillEllipse(ctx, 2, -1, 5, 4.2, '#c9602c');
      strokeLine(ctx, [6, -1, 21, -1], 2.8, '#3a1f18');
      ctx.restore();
      ctx.save();
      ctx.translate(-10 + bow * 7, -17 - nod + bow * 3);
      ctx.rotate(0.75);
      strokeLine(ctx, [-17, 0, 17, 0], 1.8, '#fff3d9');
      fillCircle(ctx, 15, 0, 3.8, '#33303f');
      ctx.restore();
    }
    if (instrument === 'bass') {
      strokeLine(ctx, [9, -14, 14, -58], 3.6, '#3a1f18');
      fillCircle(ctx, 14, -60, 3.5, '#8e3b1c');
      fillEllipse(ctx, 7, -10, 14, 11.5, '#7d3216');
      fillEllipse(ctx, 9, -25, 10.5, 9.5, '#7d3216');
      fillEllipse(ctx, 6, -11, 12, 9.5, '#b85526');
      fillEllipse(ctx, 8.5, -25, 8.5, 7.5, '#b85526');
      strokeLine(ctx, [8, -6, 13, -52], 1.2, '#fff3d9');
      fillCircle(ctx, 13, -42, 4.3, '#30324a');
      ctx.save();
      ctx.translate(6 + bow * 8, -17);
      ctx.rotate(0.08);
      strokeLine(ctx, [-17, 0, 15, 0], 2, '#fff3d9');
      fillCircle(ctx, -15, 0, 4.3, '#30324a');
      ctx.restore();
    }
    if (instrument === 'bells') {
      const jingle = sin(beat * Math.PI * 2) * 5;
      for (const side of [-1, 1]) {
        strokeLine(
            ctx,
            [side * 9, -18, side * 17, -26, side * 18, -36 + jingle * side], 5,
            '#d67713');
        drawBell(
            ctx, side * 18, -44 + jingle * side, 7, 0, jingle * side * 0.06);
      }
    }
  }
  ctx.restore();
}

/**
 * Draws the maestro and the players. A narrow screen has room for fewer.
 * @param {number} left
 * @param {number} right
 */
function drawOrchestra(left, right) {
  const y = Math.min((viewHeight - offsetY) / viewScale - 5, GROUND_Y + 84);
  const isJoyful =
      mode === 'caught' || mode === 'win' || mode === 'home' && save.n >= 15;
  if (left < -265) {
    const scale = Math.min(1.3, (-left - 95) / 238);
    const x = left + 44 * scale;
    drawMusician(
        gameCtx, 'piano', x + 88 * scale, y - 38 * scale, 0.82 * scale,
        isJoyful);
    drawBalloonClown(
        gameCtx, x + 134 * scale, y - 42 * scale, 0.86 * scale, isJoyful);
    drawDrummer(
        gameCtx, x + 200 * scale, y - 16 * scale, 0.95 * scale, isJoyful);
    drawMusician(
        gameCtx, 'bass', x + 154 * scale, y - 6 * scale, 0.8 * scale, isJoyful);
    drawMusician(
        gameCtx, 'violin', x + 111 * scale, y + 1, 0.78 * scale, isJoyful);
    drawMusician(
        gameCtx, 'bells', x + 66 * scale, y + 1, 0.72 * scale, isJoyful);
    drawMaestro(gameCtx, x, y, 1.15 * scale, {
      isJoyful,
    });
  } else {
    drawDrummer(gameCtx, right - 56, y - 1, 0.62, isJoyful);
    drawMusician(gameCtx, 'bass', right - 19, y, 0.62, isJoyful);
    drawMusician(gameCtx, 'violin', right - 88, y, 0.6, isJoyful);
    drawBalloonClown(gameCtx, left + 90, y, 0.68, isJoyful);
    drawMaestro(gameCtx, left + 28, y, 0.82, {
      isJoyful,
    });
  }
}

/* ---------- Scenery ---------- */

/**
 * The scenery colors for each primate: three for the sky, two for the far
 * trees, the leaves, the ground, the sun, and how far down the sun is.
 */
const PALETTES = [
  [
    '#1f94a8', '#8fd6bd', '#ffe9ac', '#8bcbaa', '#4aa283', '#1f7560', '#0f4d45',
    '#fff6cf', 0.3
  ],
  [
    '#e8653f', '#ffa552', '#ffe28f', '#eaa05c', '#c0693f', '#7f4238', '#4a2734',
    '#fff1b8', 0.42
  ],
  [
    '#6d3580', '#d95f7c', '#ffb27a', '#b9587c', '#81406f', '#542b5c', '#331a42',
    '#ffe0a3', 0.52
  ],
  [
    '#33296b', '#7b4694', '#e2799a', '#6b478c', '#4a3476', '#30245a', '#1d1740',
    '#ffd9e0', 0.34
  ],
  [
    '#0b2440', '#14506a', '#3a9088', '#1d6470', '#144a5b', '#0c3344', '#07202f',
    '#f4fbe9', 0.2
  ]
];
const HOME_PALETTE = [
  '#432063', '#a63f77', '#ff9468', '#8f3a70', '#64305f', '#42214f', '#2a1438',
  '#ffdc9c', 0.3
];

/**
 * Makes a random number generator that always gives the same numbers.
 * @param {number} seed
 * @return {function(): number}
 */
function createRandom(seed) {
  return () => {
    seed = seed * 16807 % 2147483647;
    return seed / 2147483647;
  };
}

/**
 * Paints the scenery behind a level once, to be reused for every frame.
 * @param {!Array<(string|number)>} palette
 * @param {number} seed
 * @param {boolean=} isHome
 * @return {!HTMLCanvasElement}
 */
function paintBackdrop(palette, seed, isHome) {
  const buffer = document.createElement('canvas');
  buffer.width = viewWidth * pixelRatio;
  buffer.height = viewHeight * pixelRatio;
  const ctx = buffer.getContext('2d');
  const random = createRandom(seed + 7);
  ctx.scale(pixelRatio, pixelRatio);
  const groundY = offsetY + GROUND_Y * viewScale;
  const sky = ctx.createLinearGradient(0, 0, 0, groundY);
  sky.addColorStop(0, palette[0]);
  sky.addColorStop(0.55, palette[1]);
  sky.addColorStop(1, palette[2]);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, viewWidth, viewHeight);
  const sunX = offsetX + (isHome ? 210 : 300) * viewScale;
  const sunY = offsetY + palette[8] * WORLD_HEIGHT * viewScale;
  const sunRadius = (isHome ? 150 : 46) * viewScale;
  const glow = ctx.createRadialGradient(
      sunX, sunY, sunRadius * 0.6, sunX, sunY, sunRadius * 3);
  glow.addColorStop(0, palette[7] + '88');
  glow.addColorStop(1, palette[7] + '00');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, viewWidth, viewHeight);
  fillCircle(ctx, sunX, sunY, sunRadius, palette[7] + (isHome ? '55' : ''));
  if (palette === PALETTES[4] || palette === PALETTES[3] || isHome) {
    for (let i = 0; i < 90; i++) {
      fillCircle(
          ctx, random() * viewWidth, random() * groundY * 0.6,
          random() * 1.5 + 0.4, '#ffffffaa');
    }
  }
  if (palette === PALETTES[4]) {
    fillCircle(
        ctx, sunX + 16 * viewScale, sunY - 8 * viewScale, sunRadius * 0.86,
        '#d9ead2');
  }

  // Canopy layers
  [[3, 0.5, 95, 60], [4, 0.66, 75, 46], [5, 0.8, 60, 38]].forEach(
      ([colorIndex, level, bumpHeight, bumpWidth], layer) => {
        const layerY = offsetY + level * WORLD_HEIGHT * viewScale;
        const bumps = [];
        for (let x = -60; x < viewWidth + 60;
             x += bumpWidth * viewScale * 0.62) {
          const y = layerY + (random() - 0.5) * bumpHeight * viewScale * 0.6;
          bumps.push([
            x, y, bumpWidth * viewScale * (0.5 + random() * 0.5),
            bumpHeight * viewScale * (0.35 + random() * 0.3)
          ]);
        }
        if (snowLevel) {
          ctx.fillStyle = '#fff';
          ctx.globalAlpha =
              [0, 0.22, 0.38, 0.5][snowLevel] * (1 - layer * 0.22);
          ctx.beginPath();
          for (const [x, y, radiusX, radiusY] of bumps) {
            ctx.moveTo(x + radiusX, y - (2 + snowLevel * 2) * viewScale);
            ctx.ellipse(
                x, y - (2 + snowLevel * 2) * viewScale, radiusX, radiusY, 0, 0,
                TAU);
          }
          ctx.fill();
          ctx.globalAlpha = 1;
        }
        ctx.fillStyle = palette[colorIndex];
        ctx.fillRect(0, layerY, viewWidth, viewHeight - layerY);
        for (const [x, y, radiusX, radiusY] of bumps) {
          fillEllipse(ctx, x, y, radiusX, radiusY, palette[colorIndex]);
        }
        for (let i = 0; i < Math.ceil(viewWidth / (230 * viewScale)); i++) {
          const x = (i + random()) * 230 * viewScale;
          const palmY = layerY - (50 + random() * 70) * viewScale;
          strokeLine(
              ctx,
              [
                x, layerY + 40 * viewScale, x + 10 * viewScale,
                (palmY + layerY) / 2, x + (random() - 0.5) * 30 * viewScale,
                palmY
              ],
              (9 - layer) * viewScale, palette[colorIndex]);
          for (let frond = 0; frond < 8; frond++) {
            drawLeaf(
                ctx, x, palmY, (46 + random() * 16) * viewScale,
                frond / 8 * TAU + random() * 0.3, palette[colorIndex], 0.16);
          }
        }
      });

  // Framing trees
  for (const side of [0, 1]) {
    const x = side ? offsetX + WORLD_WIDTH * viewScale - 10 * viewScale :
                     offsetX + 10 * viewScale;
    const direction = side ? 1 : -1;
    const trunkWidth = 82 * viewScale;
    if (isHome) {
      continue;
    }
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(x, -5);
    ctx.lineTo(x, groundY - 60 * viewScale);
    ctx.quadraticCurveTo(
        x, groundY + 4 * viewScale, x - direction * 24 * viewScale,
        groundY + 30 * viewScale);
    ctx.lineTo(
        x + direction * (trunkWidth + 40 * viewScale),
        groundY + 30 * viewScale);
    ctx.quadraticCurveTo(
        x + direction * trunkWidth, groundY, x + direction * trunkWidth,
        groundY - 80 * viewScale);
    ctx.lineTo(x + direction * trunkWidth, -5);
    ctx.closePath();
    const bark = ctx.createLinearGradient(x, 0, x + direction * trunkWidth, 0);
    bark.addColorStop(0, palette[5]);
    bark.addColorStop(0.12, palette[4]);
    bark.addColorStop(1, palette[6]);
    ctx.fillStyle = bark;
    ctx.fill();
    ctx.clip();
    for (let i = 0; i < 26; i++) {
      const barkX = x + direction * random() * trunkWidth;
      const barkY = random() * groundY;
      strokeLine(
          ctx,
          [
            barkX, barkY, barkX + 4 * viewScale, barkY + 24 * viewScale, barkX,
            barkY + 50 * viewScale
          ],
          2.5 * viewScale, '#0002');
    }
    ctx.restore();
    for (let i = 0; i < 9; i++) {
      drawLeaf(
          ctx, x + direction * (6 + random() * 30) * viewScale,
          i / 9 * groundY * 0.9 + random() * 30,
          (24 + random() * 16) * viewScale,
          (side ? Math.PI : 0) + (random() - 0.5) * 1.4 + (side ? -0.3 : 0.3),
          i % 2 ? palette[5] : palette[6]);
    }
  }

  // Ground
  ctx.fillStyle = palette[6];
  ctx.beginPath();
  ctx.moveTo(0, groundY);
  for (let x = 0; x <= viewWidth + 40; x += 40) {
    ctx.lineTo(x, groundY - 2 * viewScale + sin(x * 0.02) * 2 * viewScale);
  }
  ctx.lineTo(viewWidth + 40, viewHeight + 10);
  ctx.lineTo(0, viewHeight + 10);
  ctx.fill();
  ctx.fillStyle = palette[5];
  for (let x = -10; x < viewWidth + 20; x += 7 * viewScale) {
    const bladeHeight = (5 + random() * 9) * viewScale;
    ctx.beginPath();
    ctx.moveTo(x, groundY + 4 * viewScale);
    ctx.lineTo(x + (random() - 0.5) * 8 * viewScale, groundY - bladeHeight);
    ctx.lineTo(x + 6 * viewScale, groundY + 4 * viewScale);
    ctx.fill();
  }
  if (snowLevel) {
    ctx.save();
    ctx.translate(0, groundY);
    ctx.scale(viewScale, viewScale);
    drawDrift(ctx, -20, viewWidth / viewScale + 20, 3, 9);
    ctx.restore();
  }
  for (const side of [0, 1]) {
    for (let i = 0; i < 11; i++) {
      const edgeX = side ? viewWidth : 0;
      drawLeaf(
          ctx, edgeX, viewHeight + 6, (70 + random() * 70) * viewScale,
          side ? Math.PI + 0.1 + i * 0.14 : -0.1 - i * 0.14,
          i % 2 ? palette[5] : palette[4], 0.2);
    }
  }
  return buffer;
}

const BULB_COLORS = ['#ff4d5e', '#ffd23f', '#53d8a2', '#5db9ff', '#ff8ad1'];

/**
 * Draws a string of Christmas lights.
 * @param {!CanvasRenderingContext2D} ctx
 * @param {number} x1
 * @param {number} y1
 * @param {number} x2
 * @param {number} y2
 * @param {number} sag
 * @param {number} count
 */
function drawLights(ctx, x1, y1, x2, y2, sag, count) {
  ctx.strokeStyle = '#1b2a2acc';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo((x1 + x2) / 2, (y1 + y2) / 2 + sag * 2, x2, y2);
  ctx.stroke();
  for (let i = 1; i < count; i++) {
    const along = i / count;
    const remaining = 1 - along;
    const x = remaining * remaining * x1 +
        2 * remaining * along * (x1 + x2) / 2 + along * along * x2;
    const y = remaining * remaining * y1 +
        2 * remaining * along * ((y1 + y2) / 2 + sag * 2) + along * along * y2;
    const isLit = reducedMotion || sin(clock * 2.2 + i * 1.7) > -0.5;
    const color = BULB_COLORS[i % 5];
    if (isLit) {
      fillCircle(ctx, x, y + 6, 11, color + '33');
    }
    ctx.globalAlpha = isLit ? 1 : 0.55;
    fillEllipse(ctx, x, y + 6, 4, 5.5, color);
    ctx.globalAlpha = 1;
    fillCircle(ctx, x - 1.2, y + 4, 1.2, '#fff9');
  }
}

/* ---------- Snow ---------- */

/** How much it snows: 0 is none, 1 flurries, 2 snowfall and 3 a blizzard. */
const snowLevel = 2;
const SNOW_COLORS = ['#f4f9ff', '#bcd0e8'];
const FLAKE_COUNTS = [0, 26, 70, 170];
const WIND_SPEEDS = [0, 10, 20, 95];

/**
 * The part of a number after the decimal point.
 * @param {number} value
 * @return {number}
 */
function getFraction(value) {
  return value - Math.floor(value);
}

const flakeSprite = document.createElement('canvas');
flakeSprite.height = 24;
flakeSprite.width = 24;
fillCircle(flakeSprite.getContext('2d'), 12, 12, 11, '#fff');

/**
 * Draws the falling snow. It is worked out from the clock, not stored.
 * @param {!CanvasRenderingContext2D} ctx
 * @param {boolean} inFront
 * @param {number} left
 * @param {number} right
 * @param {number} top
 * @param {number} bottom
 */
function drawFlakes(ctx, inFront, left, right, top, bottom) {
  if (!snowLevel) {
    return;
  }
  const width = right - left + 60;
  const height = bottom - top + 40;
  const time = reducedMotion ? 0 : clock;
  const count = Math.min(
      inFront ? 260 : 420,
      Math.round(
          FLAKE_COUNTS[snowLevel] * (inFront ? 0.55 : 1) * width * height /
          320000));
  const gust = WIND_SPEEDS[snowLevel] * time +
      sin(time * 0.35) * (snowLevel === 3 ? 90 : 34);
  ctx.fillStyle = '#fff';
  for (let tier = 0; tier < 3; tier++) {
    ctx.globalAlpha = inFront ? 0.95 - tier * 0.12 : 0.4 + tier * 0.14;
    for (let i = tier; i < count; i += 3) {
      const seedX =
          getFraction(sin(i * 12.9898 + (inFront ? 7 : 1)) * 43758.5453);
      const seedY =
          getFraction(sin(i * 78.233 + (inFront ? 3 : 9)) * 12543.123);
      const radius = inFront ? 1.9 + seedX * 2.3 + (i % 17 === 0 ? 2.2 : 0) :
                               0.8 + seedX * 1.3;
      const speed =
          (inFront ? 46 : 26) * (1 + seedY * 0.7) * (snowLevel === 3 ? 2.3 : 1);
      const x = left - 30 +
          getFraction(
              (seedX * width +
               gust * (inFront ? 1.35 : 0.8) * (1 + seedY * 0.3) +
               sin(time * (0.7 + seedY) + i) * (inFront ? 16 : 9)) /
              width) *
              width;
      const y = top - 20 +
          getFraction((seedY * height + time * speed) / height) * height;
      ctx.drawImage(
          flakeSprite, x - radius, y - radius, radius * 2, radius * 2);
    }
  }
  ctx.globalAlpha = 1;
}

/**
 * Draws snow lying along the top of something, from x1 to x2.
 * @param {!CanvasRenderingContext2D} ctx
 * @param {number} x1
 * @param {number} x2
 * @param {number} y
 * @param {number} height
 */
function drawDrift(ctx, x1, x2, y, height) {
  if (!snowLevel) {
    return;
  }
  height *= [0, 0.55, 1, 1.45][snowLevel];
  const bumps = Math.max(2, Math.round((x2 - x1) / 15));
  const bumpWidth = (x2 - x1) / bumps;
  const tracePath = (offset) => {
    ctx.beginPath();
    ctx.moveTo(x1, y + 2);
    ctx.quadraticCurveTo(
        x1 - 1, y - height * 0.7 + offset, x1 + bumpWidth * 0.5,
        y - height * 0.8 + offset);
    for (let i = 1; i < bumps; i++) {
      ctx.quadraticCurveTo(
          x1 + bumpWidth * i,
          y - height * (1 + 0.35 * sin(i * 2.3 + x1)) + offset,
          x1 + bumpWidth * (i + 0.5),
          y - height * (0.85 + 0.2 * sin(i * 1.7)) + offset);
    }
    ctx.quadraticCurveTo(x2 + 1, y - height * 0.7 + offset, x2, y + 2);
    for (let i = bumps; i > 0; i--) {
      ctx.quadraticCurveTo(
          x1 + bumpWidth * (i - 0.5),
          y + 2 + height * (0.35 + 0.5 * Math.abs(sin(i * 2.9 + x1))),
          x1 + bumpWidth * (i - 1), y + 2);
    }
    ctx.closePath();
  };
  ctx.fillStyle = SNOW_COLORS[1];
  tracePath(1.5);
  ctx.fill();
  ctx.save();
  tracePath(0);
  ctx.clip();
  ctx.fillStyle = SNOW_COLORS[0];
  ctx.fillRect(
      x1 - 3, y - height * 2, x2 - x1 + 6, height * 2 + 1 + height * 0.25);
  ctx.restore();
}

/* ---------- Santa flies past the title screen ---------- */

const REINDEER_COLORS = ['#9a6238', '#6f4323', '#d9ab7c'];

/**
 * Draws a reindeer. The leader has a red nose.
 * @param {!CanvasRenderingContext2D} ctx
 * @param {number} x
 * @param {number} y
 * @param {number} angle
 * @param {number} time
 * @param {boolean=} isLeader
 */
function drawReindeer(ctx, x, y, angle, time, isLeader) {
  const [coat, dark, light] = REINDEER_COLORS;
  const stride = sin(time * 9);
  const kick = cos(time * 9);
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  strokeLine(
      ctx, [-13, 3, -20 - stride * 5, 10, -27 - stride * 3, 14 + stride * 3], 4,
      dark);
  strokeLine(
      ctx, [11, 3, 19 + stride * 5, 9, 24 + stride * 7, 15 - stride * 3], 4,
      dark);
  fillEllipse(ctx, -19, -5, 4, 2.6, light, 0.6);
  fillEllipse(ctx, 0, 0, 18, 9.5, dark);
  fillEllipse(ctx, 0, -1, 17.5, 8.8, coat);
  fillEllipse(ctx, -1, 4, 12, 4, light + '99');
  strokeLine(ctx, [-11, 4, -16 + kick * 5, 12, -23 + kick * 5, 17], 4.5, coat);
  strokeLine(ctx, [12, 4, 17 - kick * 4, 12, 24 - kick * 6, 17], 4.5, coat);
  strokeLine(ctx, [12, -3, 20, -15], 9, coat);
  strokeLine(ctx, [13, 3, 20, -6], 3.6, '#d8293f');
  fillCircle(ctx, 16.5, 0.5, 2.6, '#ffd23f');
  strokeLine(ctx, [-3, -9.5, -3, 8], 3.2, '#d8293f');
  for (const [offset, color] of [[-2, dark], [2, '#c99a5e']]) {
    strokeLine(
        ctx, [20 + offset, -22, 15 + offset, -31, 17 + offset, -38], 2.2,
        color);
    strokeLine(ctx, [16.5 + offset, -30, 10 + offset, -34], 2, color);
    strokeLine(ctx, [16 + offset, -33, 22 + offset, -37], 2, color);
  }
  fillEllipse(ctx, 14, -22, 5, 2.6, dark, -0.5);
  fillEllipse(ctx, 23, -18, 7.5, 6.5, coat);
  fillEllipse(ctx, 29, -15.5, 5.5, 4.3, light);
  fillEllipse(ctx, 24.5, -20, 1.5, 1.9, '#24141f');
  if (isLeader) {
    fillCircle(ctx, 33.5, -16.5, 8, '#ff3b4e44');
    fillCircle(ctx, 33.5, -16.5, 3.2, '#ff3b4e');
    fillCircle(ctx, 32.7, -17.5, 1, '#fff');
  } else {
    fillCircle(ctx, 33.5, -16.5, 2, '#24141f');
  }
  ctx.restore();
}

/**
 * Draws a wrapped present.
 * @param {!CanvasRenderingContext2D} ctx
 * @param {number} x
 * @param {number} y
 * @param {number} angle
 * @param {number} scale
 * @param {!Array<string>} colors
 */
function drawGift(ctx, x, y, angle, scale, [paper, ribbon]) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(scale, scale);
  ctx.fillStyle = paper;
  ctx.fillRect(-6, -5, 12, 11);
  ctx.fillStyle = ribbon;
  ctx.fillRect(-1.5, -5, 3, 11);
  ctx.fillRect(-6, -1, 12, 2.6);
  fillEllipse(ctx, -3, -7, 3, 2, ribbon, 0.5);
  fillEllipse(ctx, 3, -7, 3, 2, ribbon, -0.5);
  ctx.restore();
}

const GIFT_COLORS = [
  ['#53b6c9', '#fff3d9'], ['#ffd23f', '#d8293f'], ['#8a57b0', '#ffd23f'],
  ['#239a72', '#fff3d9']
];

/**
 * Draws Santa in the sleigh.
 * @param {!CanvasRenderingContext2D} ctx
 * @param {number} x
 * @param {number} y
 * @param {number} angle
 * @param {number} time
 */
function drawSleigh(ctx, x, y, angle, time) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  fillEllipse(ctx, -16, -21, 15, 15, '#8a5a34');
  fillEllipse(ctx, -17, -23, 13, 13, '#a9733f');
  strokeLine(ctx, [-20, -35, -12, -36], 4, '#6f4323');
  drawGift(ctx, -7, -37, 0.3, 1, GIFT_COLORS[0]);
  drawGift(ctx, -25, -36, -0.3, 0.95, GIFT_COLORS[1]);

  // Santa
  fillEllipse(ctx, 7, -18, 12.5, 14, '#a91c33');
  fillEllipse(ctx, 6.5, -19, 11.8, 13.2, '#d8293f');
  strokeLine(ctx, [-4, -13, 17, -13], 4, '#2b2030');
  fillEllipse(ctx, 8, -13, 2.6, 2.4, '#ffd23f');
  ctx.save();
  ctx.translate(8, -37);
  fillEllipse(ctx, 0, 0, 9, 9, '#f6c9a8');
  fillEllipse(ctx, 1, 6, 9.5, 8.5, '#fff8ec');
  fillEllipse(ctx, -3, 4, 5, 6, '#fff8ec');
  fillEllipse(ctx, -1, 2.5, 4.2, 2.2, '#fff', 0.25);
  fillEllipse(ctx, 6, 2.5, 4.2, 2.2, '#fff', -0.25);
  strokeLine(ctx, [-1.5, -2.5, 0.5, -4, 2.5, -2.5], 1.5, '#24141f');
  strokeLine(ctx, [4.5, -2.5, 6.5, -4, 8, -2.5], 1.5, '#24141f');
  fillCircle(ctx, 3.5, 0.2, 2.3, '#f08c7c');
  fillEllipse(ctx, 2.5, 5.5, 2.2, 1.7, '#7a2434');
  ctx.save();
  ctx.scale(-1, 1);
  drawHat(ctx, 0, -6, 9.5, RED_HAT);
  ctx.restore();
  ctx.restore();
  const wave = sin(time * 7) * 5;
  strokeLine(ctx, [13, -25, 23, -31, 24 + wave * 0.4, -43], 6.5, '#d8293f');
  strokeLine(
      ctx, [23.8 + wave * 0.36, -41, 24 + wave * 0.4, -43], 7.5, '#fff8ec');
  fillCircle(ctx, 24.5 + wave * 0.5, -47, 4, '#239a72');

  // The sleigh
  ctx.fillStyle = '#a91c33';
  ctx.beginPath();
  ctx.moveTo(-36, -24);
  ctx.quadraticCurveTo(-31, -14, -20, -15);
  ctx.lineTo(14, -13);
  ctx.quadraticCurveTo(26, -13, 27, -25);
  ctx.quadraticCurveTo(37, -19, 33, -6);
  ctx.quadraticCurveTo(29, 6, 14, 6);
  ctx.lineTo(-18, 6);
  ctx.quadraticCurveTo(-36, 5, -36, -24);
  ctx.fill();
  ctx.fillStyle = '#e8394d';
  ctx.beginPath();
  ctx.moveTo(-35, -21);
  ctx.quadraticCurveTo(-30, -11, -19, -12);
  ctx.lineTo(14, -10);
  ctx.quadraticCurveTo(26, -10, 29, -19);
  ctx.quadraticCurveTo(32, -14, 30, -7);
  ctx.quadraticCurveTo(26, 2, 13, 2);
  ctx.lineTo(-17, 2);
  ctx.quadraticCurveTo(-32, 1, -35, -21);
  ctx.fill();
  strokeLine(ctx, [-35, -22, -28, -10, -17, -12], 3, '#ffd23f');
  strokeLine(ctx, [-17, -12, 14, -10], 3, '#ffd23f');
  drawStar(ctx, 0, -4, 4, '#ffd23f');
  for (const strutX of [-14, 12]) {
    strokeLine(ctx, [strutX, 5, strutX, 12], 3, '#c98a1c');
  }
  strokeLine(ctx, [-34, 12, 24, 12], 3.4, '#ffd23f');
  strokeLine(ctx, [24, 12, 38, 12, 38, 1], 3.4, '#ffd23f');
  ctx.restore();
}

/** When the title screen opened. Santa sets off just after that. */
let homeOpenedAt = 0;
let lastRide = -1;

/**
 * Draws Santa crossing the sky, every 17 seconds.
 * @param {!CanvasRenderingContext2D} ctx
 * @param {number} left
 * @param {number} right
 */
function drawSantaRide(ctx, left, right) {
  const isWide = right - left > 700;
  const scale = isWide ? 0.88 : 0.66;
  const length = 250 * scale;
  const span = right - left + length + 120;
  const duration = isWide ? 9.5 : 7;
  const interval = 17;
  const elapsed = clock - homeOpenedAt - 1.2;
  if (elapsed < 0 && !reducedMotion) {
    return;
  }
  const ride = Math.floor(elapsed / interval);
  const progress =
      reducedMotion ? 0.62 : (elapsed - ride * interval) / duration;
  if (ride !== lastRide) {
    lastRide = ride;
    playSound('sleigh');
  }
  if (progress > 1.35) {
    return;
  }
  const middle = (left + right) / 2;
  const getFlightY = (x) => {
    const fromMiddle = (x - middle) / (right - left);
    return (isWide ? 92 : 78) + fromMiddle * fromMiddle * 24 +
        sin(x * 0.02 + clock * 1.5) * 3;
  };
  const getFlightAngle = (x) =>
      Math.atan2(getFlightY(x + 12) - getFlightY(x - 12), 24);
  const sleighX = left - 60 + progress * span - length * 0.15;
  const time = clock;

  // Stardust and dropped presents
  for (let i = 0; i < 34; i++) {
    const scatter = getFraction(sin(i * 91.7) * 431.3);
    const x = sleighX - 34 * scale - i * 7.5 * scale;
    const fade = 1 - i / 34;
    if (x < left - 20 || x > right + 20) {
      continue;
    }
    ctx.globalAlpha = fade * (0.5 + 0.5 * sin(time * 9 + i * 2));
    drawStar(
        ctx, x, getFlightY(x) + (scatter - 0.3) * 18 * scale + i * 0.55,
        (1.2 + scatter * 2) * scale, i % 3 ? '#ffe27a' : '#ffffff',
        time * 2 + i);
  }
  ctx.globalAlpha = 1;
  for (let i = 0; i < 3; i++) {
    const dropAt = 0.24 + i * 0.2;
    const fallTime = (progress - dropAt) * duration;
    if (fallTime <= 0 || fallTime > 3.2) {
      continue;
    }
    const giftX = left - 60 + dropAt * span - length * 0.15;
    const giftY = getFlightY(giftX) + fallTime * 42 + fallTime * fallTime * 16;
    ctx.globalAlpha = Math.min(1, 3.2 - fallTime);
    drawGift(
        ctx, giftX + sin(fallTime * 3) * 7, giftY, sin(fallTime * 3) * 0.5,
        scale * 1.15, GIFT_COLORS[(i + ride + 4) % 4]);
    ctx.globalAlpha = 1;
  }
  if (progress <= 1.2) {
    const reindeerX = [1, 2, 3].map((i) => sleighX + (26 + i * 55) * scale);
    ctx.strokeStyle = '#7a2434';
    ctx.lineWidth = 2 * scale;
    ctx.beginPath();
    ctx.moveTo(sleighX + 20 * scale, getFlightY(sleighX) - 22 * scale);
    for (const x of reindeerX) {
      ctx.quadraticCurveTo(
          x - 28 * scale, getFlightY(x - 28 * scale) + 2 * scale,
          x + 13 * scale, getFlightY(x) - 3 * scale);
    }
    ctx.stroke();
    reindeerX.forEach((x, i) => {
      ctx.save();
      ctx.translate(x, getFlightY(x));
      ctx.scale(scale, scale);
      drawReindeer(ctx, 0, 0, getFlightAngle(x), time + i * 0.35, i === 2);
      ctx.restore();
    });
    ctx.save();
    ctx.translate(sleighX, getFlightY(sleighX));
    ctx.scale(scale, scale);
    drawSleigh(ctx, 0, 0, getFlightAngle(sleighX), time);
    ctx.restore();
  }
}

/* ---------- The tree of levels ---------- */

const LEVEL_SPOTS = [];
{
  let index = 0;
  for (let row = 4; row >= 0; row--) {
    for (let i = 0; i <= row; i++) {
      LEVEL_SPOTS[index++] = [
        210 + (i - row / 2) * 63, 252 + row * 68 + Math.abs(i - row / 2) * 5
      ];
    }
  }
}

/** A slightly smaller tree leaves open sky for Santa. */
const TREE_SCALE = 0.88;

/**
 * Where an x position on the tree ends up once the tree is scaled.
 * @param {number} x
 * @return {number}
 */
function toTreeX(x) {
  return 210 + (x - 210) * TREE_SCALE;
}

/**
 * Where a y position on the tree ends up once the tree is scaled.
 * @param {number} y
 * @return {number}
 */
function toTreeY(y) {
  return GROUND_Y + (y - GROUND_Y) * TREE_SCALE;
}

/**
 * Draws the Christmas tree, with a bauble for each level.
 * @param {!CanvasRenderingContext2D} ctx
 */
function drawTree(ctx) {
  const allDone = save.n >= 15;
  fillEllipse(ctx, 210, GROUND_Y + 2, 130, 11, '#0004');
  ctx.fillStyle = '#6b3a2a';
  ctx.fillRect(192, 570, 36, 66);
  ctx.fillStyle = '#4e2820';
  ctx.fillRect(214, 570, 14, 66);
  drawDrift(ctx, 150, 270, GROUND_Y + 2, 7);
  ctx.fillStyle = '#d8293f';
  ctx.beginPath();
  ctx.moveTo(168, 606);
  ctx.lineTo(252, 606);
  ctx.lineTo(243, 642);
  ctx.lineTo(177, 642);
  ctx.fill();
  ctx.fillStyle = '#a91c33';
  ctx.beginPath();
  ctx.moveTo(214, 606);
  ctx.lineTo(252, 606);
  ctx.lineTo(243, 642);
  ctx.lineTo(214, 642);
  ctx.fill();
  for (let i = 4; i >= 0; i--) {
    const y = 186 + i * 70;
    const tierHeight = 126;
    const tierWidth = 74 + i * 31;
    for (const [isShaded, color] of [
             [
               0, ['#0f5a48', '#126350', '#156d57', '#187760', '#1b8168'][4 - i]
             ],
             [1, '#0b463c55']]) {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(210, y);
      if (isShaded) {
        ctx.lineTo(210, y + tierHeight);
        ctx.quadraticCurveTo(
            210 + tierWidth * 0.55, y + tierHeight + 10, 210 + tierWidth,
            y + tierHeight - 14);
        ctx.quadraticCurveTo(
            210 + tierWidth * 0.35, y + tierHeight * 0.6, 210, y);
        ctx.fill();
        continue;
      }
      ctx.quadraticCurveTo(
          210 - tierWidth * 0.35, y + tierHeight * 0.6, 210 - tierWidth,
          y + tierHeight - 14);
      const scallops = 5 + i;
      for (let j = 0; j < scallops; j++) {
        const scallopStart = 210 - tierWidth + 2 * tierWidth * j / scallops;
        const scallopEnd = 210 - tierWidth + 2 * tierWidth * (j + 1) / scallops;
        ctx.quadraticCurveTo(
            (scallopStart + scallopEnd) / 2, y + tierHeight + 16, scallopEnd,
            y + tierHeight - 14 + (j < scallops - 1 ? 7 : 0));
      }
      ctx.quadraticCurveTo(
          210 + tierWidth * 0.35, y + tierHeight * 0.6, 210, y);
      ctx.fill();
    }
    if (snowLevel) {
      for (const side of [-1, 1]) {
        const getEdgePoint = (along) => {
          const remaining = 1 - along;
          return [
            210 +
                side *
                    (2 * remaining * along * tierWidth * 0.35 +
                     along * along * tierWidth),
            remaining * remaining * y +
                2 * remaining * along * (y + tierHeight * 0.6) +
                along * along * (y + tierHeight - 14)
          ];
        };
        for (const [offset, color] of [
                 [2.5, SNOW_COLORS[1]], [0, SNOW_COLORS[0]]]) {
          ctx.fillStyle = color;
          ctx.strokeStyle = color;
          for (let along = i ? 0.52 : 0.12; along <= 1.001; along += 0.045) {
            const [edgeX, edgeY] = getEdgePoint(along);
            fillEllipse(
                ctx, edgeX - side * 2, edgeY + offset, 5.2,
                (2.6 + 1.5 * Math.abs(sin(along * 23 + i))) *
                    [0, 0.6, 1, 1.4][snowLevel],
                color, side * 0.7);
          }
        }
      }
    }
  }
  const litCount = countBells();
  for (let i = 0; i < 45; i++) {
    const height = i / 45;
    const y = 232 + height * 345;
    const spread = 14 + (y - 200) * 0.36;
    const x = 210 + sin(i * 2.399) * spread;
    const isLit = i < litCount;
    const color = BULB_COLORS[i % 5];
    if (isLit && (reducedMotion || sin(clock * 2 + i) > -0.6)) {
      fillCircle(ctx, x, y, 9, color + '40');
    }
    fillCircle(ctx, x, y, isLit ? 3.6 : 2.4, isLit ? color : '#0a3b33');
  }
  const glow = 0.6 + 0.4 * sin(clock * 2);
  if (allDone) {
    fillCircle(ctx, 210, 186, 44 + glow * 6, '#ffe27a55');
  }
  drawStar(
      ctx, 210, 186, 20, allDone ? '#ffd23f' : '#e9b949', sin(clock) * 0.08);
  drawStar(ctx, 210, 186, 11, '#fff0b0', sin(clock) * 0.08);
  LEVEL_SPOTS.forEach(([x, y], i) => {
    const kind = LEVELS[i].kind;
    const result = save.r[i];
    const isOpen = i <= save.n;
    const isCurrent = i === Math.min(save.n, 14) && !result;
    const pulse = isCurrent && !reducedMotion ? 1 + sin(clock * 4) * 0.05 : 1;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(pulse, pulse);
    if (isCurrent) {
      fillCircle(ctx, 0, 0, 29, '#fff3d966');
    }
    fillCircle(ctx, 0, 2, 23, '#0005');
    ctx.fillStyle = '#e9b949';
    ctx.fillRect(-5, -28, 10, 8);
    const baubleColor =
        ['#53b6c9', '#f07a4c', '#8a57b0', '#e5a63a', '#d8486f'][kind];
    const shine = ctx.createRadialGradient(-8, -9, 3, 0, 0, 24);
    if (isOpen) {
      shine.addColorStop(0, '#fff8');
      shine.addColorStop(0.35, baubleColor);
      shine.addColorStop(1, baubleColor);
    } else {
      shine.addColorStop(0, '#5f9a86');
      shine.addColorStop(1, '#3a7565');
    }
    fillCircle(ctx, 0, 0, 22.5, baubleColor);
    fillCircle(ctx, 0, 0, 22.5, shine);
    if (result && result.p) {
      ctx.strokeStyle = '#ffd23f';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(0, 0, 23, 0, TAU);
      ctx.stroke();
    }
    if (isOpen) {
      ctx.save();
      ctx.translate(0, 5);
      ctx.scale(0.76, 0.76);
      drawHead(ctx, kind, {
        time: clock + i,
        isJoyful: !!result,
      });
      ctx.restore();
    } else {
      ctx.fillStyle = '#d6ebe0';
      ctx.font = '800 17px Grandstander,sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(i + 1, 0, 2);
    }
    if (result) {
      for (let j = 0; j < 3; j++) {
        const bellX = (j - 1) * 14;
        const bellY = 24 - Math.abs(j - 1) * 3;
        fillCircle(ctx, bellX, bellY, 7, '#0f4a3d');
        if (j < result.s) {
          drawBell(ctx, bellX, bellY, 5);
        } else {
          fillCircle(ctx, bellX, bellY, 2, '#5f9a86');
        }
      }
    }
    ctx.restore();
  });
}

/* ---------- Things in a level ---------- */

/**
 * Draws a branch with snow on it.
 * @param {!CanvasRenderingContext2D} ctx
 * @param {!Array<number>} line
 */
function drawBranch(ctx, line) {
  drawWood(ctx, line);
  const left = Math.min(line[0], line[2]);
  const right = Math.max(line[0], line[2]);
  if (left === right) {
    drawDrift(ctx, left - 10, left + 10, Math.min(line[1], line[3]) - 6, 7);
  } else {
    drawDrift(
        ctx, left < 20 ? left - 6 : left - 7,
        right > WORLD_WIDTH - 20 ? right + 6 : right + 7, line[1] - 7, 6);
  }
}

/**
 * Draws the wood and leaves of a branch.
 * @param {!CanvasRenderingContext2D} ctx
 * @param {!Array<number>} line
 */
function drawWood(ctx, line) {
  const isUpright = line[0] === line[2];
  strokeLine(ctx, [line[0], line[1] + 3, line[2], line[3] + 3], 20, '#2b1a24');
  strokeLine(ctx, line, 18, '#7b4a38');
  strokeLine(
      ctx,
      isUpright ? [line[0] - 4, line[1], line[2] - 4, line[3]] :
                  [line[0], line[1] - 5, line[2], line[3] - 5],
      4, '#a96c4c');
  if (isUpright) {
    for (let i = 0; i < 4; i++) {
      drawLeaf(
          ctx, line[0] + (i % 2 ? 6 : -6), lerp(line[1], line[3], i / 3), 24,
          i % 2 ? -0.5 : Math.PI + 0.5, '#3fa877');
    }
    fillEllipse(ctx, line[0], line[1] - 2, 9, 5, '#d99a6c');
    fillEllipse(ctx, line[0], line[1] - 2, 5, 2.5, '#a96c4c');
  } else {
    const count = Math.round(Math.abs(line[2] - line[0]) / 24);
    for (let i = 0; i <= count; i++) {
      drawLeaf(
          ctx, lerp(line[0], line[2], i / count), line[1] + 8, 20 + i % 3 * 5,
          1.2 + i % 2 * 0.7, i % 2 ? '#3fa877' : '#2d8a66');
    }
    const endX = line[0] <= 20 ? line[2] : line[0];
    drawLeaf(
        ctx, endX, line[1], 26, line[0] <= 20 ? -0.5 : Math.PI + 0.5,
        '#5cc48b');
  }
}

/**
 * Draws a vine, which swings with the baby that holds it.
 * @param {!CanvasRenderingContext2D} ctx
 * @param {!Array<number>} vine
 * @param {number} index
 */
function drawVine(ctx, vine, index) {
  const isHeld = baby && baby.vineIndex === index && mode === 'fly';
  const angle = isHeld ? baby.swingAngle :
                         sin(clock * 1.3 + index) * (reducedMotion ? 0 : 0.05);
  const x = vine[0] + sin(angle) * vine[2];
  const y = vine[1] + cos(angle) * vine[2];
  strokeLine(
      ctx, [vine[0], -offsetY / viewScale - 10, vine[0], vine[1]], 5,
      '#2f7f55');
  strokeLine(ctx, [vine[0], vine[1], x, y], 6.5, '#1f5f44');
  strokeLine(ctx, [vine[0], vine[1], x, y], 3.5, '#6fce7f');
  for (let i = 1; i < 6; i++) {
    drawLeaf(
        ctx, lerp(vine[0], x, i / 6), lerp(vine[1], y, i / 6), 15,
        i % 2 ? 0.4 : Math.PI - 0.4, '#5cc48b');
  }
  for (let i = 0; i < 5; i++) {
    drawLeaf(ctx, vine[0], vine[1], 22, i * 1.257 + 0.3, '#3fa877');
  }
  ctx.strokeStyle = '#1f5f44';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.arc(x, y + 7, 10, 0, TAU);
  ctx.stroke();
  ctx.strokeStyle = '#ffe07a';
  ctx.lineWidth = 4.5;
  ctx.stroke();
}

/**
 * Draws a mushroom, squashed for a moment after a bounce.
 * @param {!CanvasRenderingContext2D} ctx
 * @param {!Array<number>} mushroom
 */
function drawMushroom(ctx, mushroom) {
  const bounce = Math.max(0, 1 - (clock - (mushroom.bouncedAt || -9)) * 3);
  const squash = 1 - 0.35 * bounce * cos(bounce * 9);
  ctx.save();
  ctx.translate(mushroom[0], mushroom[1] + 12);
  ctx.fillStyle = '#ffeed6';
  ctx.beginPath();
  ctx.roundRect(-13, -4, 26, GROUND_Y - mushroom[1] - 8, 8);
  ctx.fill();
  ctx.fillStyle = '#e0c4a6';
  ctx.fillRect(4, 0, 9, GROUND_Y - mushroom[1] - 14);
  ctx.scale(2 - squash, squash);
  ctx.fillStyle = '#a91c33';
  ctx.beginPath();
  ctx.ellipse(0, 2, 46, 20, 0, Math.PI, TAU);
  ctx.quadraticCurveTo(40, 12, 0, 12);
  ctx.quadraticCurveTo(-40, 12, -46, 2);
  ctx.fill();
  ctx.fillStyle = '#e8394d';
  ctx.beginPath();
  ctx.ellipse(-2, 0, 43, 17, 0, Math.PI, TAU);
  ctx.quadraticCurveTo(30, 7, -2, 7);
  ctx.quadraticCurveTo(-34, 7, -45, 0);
  ctx.fill();
  fillEllipse(ctx, -22, -6, 7, 4.5, '#fff3d9', -0.4);
  fillEllipse(ctx, 3, -10, 8, 4, '#fff3d9');
  fillEllipse(ctx, 26, -4, 6, 4, '#fff3d9', 0.4);
  drawDrift(ctx, -24, 22, -13, 6);
  ctx.restore();
}

/**
 * Draws a bamboo stalk, or its stump once it is smashed.
 * @param {!CanvasRenderingContext2D} ctx
 * @param {!Array<number>} stalk
 * @param {number} index
 */
function drawBamboo(ctx, stalk, index) {
  if (brokenBamboo[index] || baby && baby.brokenBamboo[index]) {
    strokeLine(
        ctx, [stalk[0], stalk[2], stalk[0] - 3, stalk[2] - 22], 14, '#7fae3c');
    fillEllipse(ctx, stalk[0] - 3, stalk[2] - 24, 7, 4, '#e6f0a6');
    return;
  }
  strokeLine(
      ctx, [stalk[0] + 2, stalk[1], stalk[0] + 2, stalk[2]], 17, '#41641f');
  strokeLine(ctx, [stalk[0], stalk[1], stalk[0], stalk[2]], 14, '#9ccc4a');
  strokeLine(
      ctx, [stalk[0] - 3, stalk[1] + 4, stalk[0] - 3, stalk[2] - 4], 3.5,
      '#d3ee8a');
  for (let y = stalk[1] + 34; y < stalk[2] - 10; y += 44) {
    strokeLine(ctx, [stalk[0] - 7, y, stalk[0] + 7, y], 3, '#5d8a2a');
    drawLeaf(
        ctx, stalk[0] + (y % 88 < 44 ? 7 : -7), y, 22,
        y % 88 < 44 ? -0.7 : Math.PI + 0.7, '#5d8a2a');
  }
}

/**
 * Draws the water that an elephant sprays.
 * @param {!CanvasRenderingContext2D} ctx
 * @param {!Array<number>} spout
 */
function drawSpout(ctx, spout) {
  const x = spout[0];
  const y = spout[1] - 86;
  const height = spout[2];
  ctx.save();
  const water = ctx.createLinearGradient(0, y - height, 0, y);
  water.addColorStop(0, '#bff0ff22');
  water.addColorStop(0.3, '#8fe0ff99');
  water.addColorStop(1, '#e6fbffdd');
  ctx.fillStyle = water;
  ctx.beginPath();
  ctx.moveTo(x - 6, y + 4);
  ctx.quadraticCurveTo(x - 20, y - height * 0.4, x - 27, y - height);
  ctx.quadraticCurveTo(x, y - height - 26, x + 27, y - height);
  ctx.quadraticCurveTo(x + 20, y - height * 0.4, x + 6, y + 4);
  ctx.fill();
  for (let i = 0; i < 16; i++) {
    const progress = (clock * (reducedMotion ? 0.2 : 0.9) + i / 16) % 1;
    fillEllipse(
        ctx, x + sin(i * 5) * (5 + progress * 20), y - progress * (height + 6),
        3 + i % 3, 5, '#ffffffaa');
  }
  for (const side of [-1, 1]) {
    for (let i = 0; i < 4; i++) {
      const progress = (clock * 0.8 + i / 4) % 1;
      fillCircle(
          ctx, x + side * (18 + progress * 26),
          y - height - 12 * sin(progress * 3) + progress * 46,
          3.2 * (1 - progress) + 1, '#d5f6ffcc');
    }
  }
  ctx.restore();
}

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
    particles.push({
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
 * Draws a heart.
 * @param {!CanvasRenderingContext2D} ctx
 * @param {number} x
 * @param {number} y
 * @param {number} radius
 * @param {string} fill
 */
function drawHeart(ctx, x, y, radius, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.moveTo(x, y + radius);
  ctx.bezierCurveTo(
      x - radius * 1.8, y - radius * 0.3, x - radius * 0.8, y - radius * 1.3, x,
      y - radius * 0.4);
  ctx.bezierCurveTo(
      x + radius * 0.8, y - radius * 1.3, x + radius * 1.8, y - radius * 0.3, x,
      y + radius);
  ctx.fill();
}

/* ---------- Playing ---------- */

/**
 * Where the next toss starts.
 * @return {{x: number, y: number}}
 */
function getTossStart() {
  return getTrunkTip(elephantAt(level, tosserIndex, clock));
}

/**
 * The toss being aimed, or null.
 * @return {?{x: number, y: number, power: number}}
 */
function getTossVelocity() {
  if (pull) {
    const distance = Math.hypot(pull.x, pull.y);
    const power = clamp(distance / 130, 0, 1);
    return distance < 14 ? null : {
      x: -pull.x / distance * power * MAX_TOSS_SPEED,
      y: -pull.y / distance * power * MAX_TOSS_SPEED,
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
function startLevel(index) {
  levelIndex = index;
  level = LEVELS[index];
  solids = buildSolids(level);
  tosserIndex = 0;
  dropCount = 0;
  brokenBamboo = {};
  bells = (BELL_DATA[index] ? BELL_DATA[index].bells : []).map((point) => ({
                                                                 x: point[0],
                                                                 y: point[1],
                                                                 isRung: 0,
                                                               }));
  baby = null;
  pull = null;
  aim.isActive = 0;
  aim.angle = level.elephants[0][2] > 0 ? -1 : -2.14;
  particles = [];
  trail = [];
  mode = 'aim';
  modeTime = 0;
  getElement('win-panel').hidden = true;
  getElement('skip-bar').hidden = true;
  refreshBackdrop();
  updateInterface();
}

/**
 * Goes back to the title screen.
 */
function showHome() {
  mode = 'home';
  homeOpenedAt = clock;
  lastRide = -1;
  baby = null;
  pull = null;
  particles = [];
  getElement('win-panel').hidden = true;
  getElement('skip-bar').hidden = true;
  refreshBackdrop();
  updateInterface();
}

/**
 * Tosses the baby the way it is aimed.
 */
function tossBaby() {
  const velocity = getTossVelocity();
  pull = null;
  aim.isActive = 0;
  if (!velocity || mode !== 'aim') {
    return;
  }
  baby = createBaby(level, tosserIndex, velocity.x, velocity.y, clock);
  Object.assign(baby.brokenBamboo, brokenBamboo);
  mode = 'fly';
  modeTime = 0;
  trail = [];
  playSound('toss');
  playSound('honk');
  updateInterface();
}

/**
 * Handles a tap while the baby is in the air.
 */
function tapInAir() {
  const move = useMove(level, baby);
  if (move) {
    playSound(move);
    if (move === 'leap') {
      addParticles(baby.x, baby.y + 20, 8, '#ffffffcc', 90);
    }
  }
}

/**
 * Reacts to something that happened to the baby.
 * @param {string} event
 */
function handleEvent(event) {
  if (event === 'grab' || event === 'knock' || event === 'boing') {
    if (event !== 'knock' || clock - (baby.knockedAt || -1) > 0.12) {
      baby.knockedAt = clock;
      playSound(event);
    }
  }
  if (event === 'knock' && snowLevel && clock - (baby.snowedAt || -1) > 0.2) {
    baby.snowedAt = clock;
    addParticles(baby.x, baby.y, 7, '#ffffff', 110);
  }
  if (event === 'boing') {
    if (snowLevel) {
      addParticles(baby.x, baby.y + 14, 14, '#ffffff', 190);
    }
    let nearest = null;
    for (const mushroom of level.mushrooms) {
      if (!nearest ||
          Math.abs(mushroom[0] - baby.x) < Math.abs(nearest[0] - baby.x)) {
        nearest = mushroom;
      }
    }
    nearest.bouncedAt = clock;
    addParticles(baby.x, baby.y + 14, 8, '#fff3d9', 110);
  }
  if (event === 'smash') {
    playSound(event);
    addParticles(baby.x, baby.y, 18, ['#9ccc4a', '#d3ee8a', '#5d8a2a'], 260, 1);
    shakeTime = reducedMotion ? 0 : 0.25;
  }
  if (event === 'wet' && Math.random() < 0.15) {
    addParticles(baby.x, baby.y + 14, 1, '#d5f6ff', 90);
  }
  if (event === 'drop') {
    mode = 'drop';
    modeTime = 0;
    dropCount++;
    landedAt = {
      x: baby.x,
      y: Math.min(baby.y, GROUND_Y - 24),
    };
    addParticles(
        baby.x, landedAt.y + 16, 16, ['#5cc48b', '#3fa877', '#ffd98a'], 170, 1);
    if (snowLevel) {
      addParticles(baby.x, landedAt.y + 18, 22, '#ffffff', 230);
    }
    playSound('drop');
    brokenBamboo = {};
    updateInterface();
  }
  if (event === 'catch') {
    Object.assign(brokenBamboo, baby.brokenBamboo);
    landedAt = {
      x: baby.x,
      y: baby.y,
    };
    tosserIndex = baby.caughtBy;
    addParticles(baby.x, baby.y - 10, 10, ['#ff5d7a', '#ff9db0'], 120, 2);
    playSound('toot');
    modeTime = 0;
    if (tosserIndex === level.elephants.length - 1) {
      mode = 'caught';
      peanutStage = 0;
      playSound('win');
      addParticles(baby.x, baby.y, 26, BULB_COLORS, 260, 1);
      const bellCount = bells.filter((bell) => bell.isRung).length;
      const best = save.r[levelIndex] || {
        s: 0,
        p: 0,
      };
      save.r[levelIndex] = {
        s: Math.max(best.s, bellCount),
        p: best.p || (bellCount === 3 && !dropCount ? 1 : 0),
      };
      save.n = Math.max(save.n, levelIndex + 1);
      storeSave();
    } else {
      mode = 'relay';
    }
    updateInterface();
  }
}

let lastBeat = -1;

/**
 * Moves the whole game on by one time step.
 */
function update() {
  clock += TIME_STEP;
  modeTime += TIME_STEP;
  if (musicStart != null) {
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
  if (mode === 'fly') {
    baby.time = clock - TIME_STEP;
    const events = stepBaby(level, solids, baby);
    baby.rotation += ((baby.vineIndex >= 0 ? -baby.swingAngle :
                                             clamp(baby.vx / 900, -0.5, 0.5)) -
                      baby.rotation) *
        0.08;
    for (const bell of bells) {
      if (!bell.isRung &&
          Math.hypot(baby.x - bell.x, baby.y - bell.y) < getBellReach(level)) {
        bell.isRung = 1;
        addParticles(bell.x, bell.y, 10, ['#ffd23f', '#fff0b0'], 150);
        playSound('star');
        updateInterface();
      }
    }
    if (Math.round(baby.age / TIME_STEP) % 5 === 0) {
      trail.push([baby.x, baby.y]);
      if (trail.length > 26) {
        trail.shift();
      }
    }
    for (const event of events) {
      if (mode !== 'fly') {
        break;
      }
      handleEvent(event);
    }
  } else if (mode === 'drop' && modeTime > 1.15) {
    mode = 'aim';
    baby = null;
    modeTime = 0;
    updateInterface();
  } else if (mode === 'relay' && modeTime > 0.35) {
    mode = 'aim';
    baby = null;
    modeTime = 0;
    aim.angle = level.elephants[tosserIndex][2] > 0 ? -1 : -2.14;
    updateInterface();
  } else if (mode === 'caught') {
    if (!peanutStage && modeTime > PEANUT_TIMES[0]) {
      peanutStage = 1;
      playSound('leaf');
    }
    if (peanutStage === 1 && modeTime > PEANUT_TIMES[2]) {
      peanutStage = 2;
      playSound('crunch');
      const elephant = elephantAt(level, level.elephants.length - 2, clock);
      addParticles(
          elephant.x + elephant.facing * 42, elephant.y - 44, 9,
          ['#e3ab5c', '#b87c34', '#ffe0a8'], 80);
    }
  }
  if (mode === 'caught' && modeTime > 2.2) {
    mode = 'win';
    showWinPanel();
  }
  for (const particle of particles) {
    particle.x += particle.vx * TIME_STEP;
    particle.y += particle.vy * TIME_STEP;
    particle.vy += (particle.shape === 2 ? -60 : 260) * TIME_STEP;
    particle.life -= TIME_STEP;
    particle.angle += 3 * TIME_STEP;
  }
  particles = particles.filter((particle) => particle.life > 0);
  shakeTime = Math.max(0, shakeTime - TIME_STEP);
}

/* ---------- Drawing a frame ---------- */

/**
 * Draws the whole game.
 */
function drawFrame() {
  gameCtx.setTransform(1, 0, 0, 1, 0, 0);
  if (backdrop) {
    gameCtx.drawImage(backdrop, 0, 0);
  }
  const shakeSize = shakeTime * 10;
  gameCtx.setTransform(
      pixelRatio * viewScale, 0, 0, pixelRatio * viewScale,
      pixelRatio * (offsetX + randomBetween(-shakeSize, shakeSize)),
      pixelRatio * (offsetY + randomBetween(-shakeSize, shakeSize)));
  const left = -offsetX / viewScale;
  const right = (viewWidth - offsetX) / viewScale;
  const top = -offsetY / viewScale;
  drawFlakes(gameCtx, 0, left, right, top, (viewHeight - offsetY) / viewScale);
  if (mode === 'home') {
    drawLights(
        gameCtx, left - 10, top + 20, 210, Math.max(top + 6, -30), 26,
        Math.round((210 - left) / 26));
    drawLights(
        gameCtx, 210, Math.max(top + 6, -30), right + 10, top + 20, 26,
        Math.round((right - 210) / 26));
    drawSantaRide(gameCtx, left, right);
    gameCtx.save();
    gameCtx.translate(210, GROUND_Y);
    gameCtx.scale(TREE_SCALE, TREE_SCALE);
    gameCtx.translate(-210, -GROUND_Y);
    drawTree(gameCtx);
    gameCtx.restore();
    const allDone = save.n >= 15;
    const drawPair = (x, facing, hasPrimate, options, timeOffset) => {
      gameCtx.save();
      gameCtx.translate(x, GROUND_Y + 4);
      gameCtx.scale(0.78, 0.78);
      if (hasPrimate) {
        drawPrimate(gameCtx, hasPrimate, -facing * 20, -94, {
          time: clock + timeOffset,
          pose: 'joy',
          isJoyful: allDone,
          scale: 0.95,
        });
      } else {
        drawClown(gameCtx, -30, -60, 1, {
          time: clock,
          mood: allDone ? 'joy' : '',
        });
      }
      drawElephant(gameCtx, 0, 0, facing, {
        ...options,
        time: clock + timeOffset,
        isJoyful: allDone,
        tip: {
          x: 52,
          y: -74 + sin(clock * 2 + timeOffset) * 4,
        },
      });
      if (!hasPrimate) {
        drawClownLeg(gameCtx, -30, -60, 1);
      }
      gameCtx.restore();
    };
    drawPair(
        42, 1, 0, {
          colorIndex: 0,
          hasRedHat: 1,
        },
        0);
    drawPair(
        378, -1, 1, {
          colorIndex: 1,
          scarf: '#1b8168',
        },
        1);
    drawPrimate(gameCtx, 0, 102, GROUND_Y - 20, {
      time: clock,
      scale: 0.78,
      isJoyful: allDone,
    });
    drawPrimate(gameCtx, 2, 144, GROUND_Y - 24, {
      time: clock + 3,
      scale: 0.86,
      isJoyful: allDone,
    });
    drawPrimate(gameCtx, 3, 278, GROUND_Y - 24, {
      time: clock + 4,
      scale: 0.86,
    });
    if (right > 470) {
      drawPrimate(gameCtx, 4, 452, GROUND_Y - 26, {
        time: clock + 5,
      });
    }
    drawOrchestra(left, right);
    drawFlakes(
        gameCtx, 1, left, right, top, (viewHeight - offsetY) / viewScale);
    return;
  }
  drawLights(
      gameCtx, 0, Math.max(top + 66, 18), WORLD_WIDTH, Math.max(top + 66, 18),
      20, 14);
  (level.vines || []).forEach((vine, index) => drawVine(gameCtx, vine, index));
  (level.branches || []).forEach((line) => drawBranch(gameCtx, line));
  level.elephants.forEach(
      (data, index) =>
          data[1] < GROUND_Y && drawBranch(gameCtx, getLedge(level, index)));
  (level.bamboo ||
   []).forEach((stalk, index) => drawBamboo(gameCtx, stalk, index));
  (level.mushrooms ||
   []).forEach((mushroom) => drawMushroom(gameCtx, mushroom));
  for (const spout of level.spouts || []) {
    drawElephant(gameCtx, spout[0] - 52, spout[1], 1, {
      time: clock,
      colorIndex: 2,
      scarf: '#ffd23f',
      tip: {
        x: 52,
        y: -86,
      },
    });
    drawSpout(gameCtx, spout);
  }

  // Guide arc after a few drops
  const velocity = getTossVelocity();
  if (mode === 'aim' && dropCount >= 4 && BELL_DATA[levelIndex]) {
    const hint = BELL_DATA[levelIndex].tosses[tosserIndex];
    if (hint) {
      drawTossArc(hint[0], hint[1], 0.62, '#ffd23f');
    }
  }
  if (mode === 'aim' && velocity) {
    drawTossArc(velocity.x, velocity.y, levelIndex < 3 ? 0.75 : 0.6, '#fff');
  }
  for (const bell of bells) {
    const bob = reducedMotion ? 0 : sin(clock * 2.5 + bell.x) * 3;
    if (bell.isRung) {
      drawStar(gameCtx, bell.x, bell.y, 4, '#ffffff55');
      continue;
    }
    fillCircle(gameCtx, bell.x, bell.y + bob, 23, '#ffe27a44');
    drawBell(
        gameCtx, bell.x, bell.y + bob, 14, 0,
        reducedMotion ? 0 : sin(clock * 3 + bell.x) * 0.22);
  }
  if (mode === 'fly') {
    trail.forEach(
        (point, index) => fillCircle(
            gameCtx, point[0], point[1], 1 + index * 0.12, '#ffffff66'));
  }
  let heldAt = null;
  let peanutAt = null;
  level.elephants.forEach((data, index) => {
    const elephant = elephantAt(level, index, clock);
    const isGoal = index === level.elephants.length - 1;
    const tip = {
      x: 56,
      y: -86,
    };
    const options = {
      tip,
      time: clock + index,
      colorIndex: index % 2,
      hasRedHat: isGoal,
      isWalking: isGoal && level.sway,
      scarf: isGoal ? '#1b8168' : '#d8293f',
    };
    const holdsBaby = index === tosserIndex &&
        (mode === 'aim' || mode === 'relay' || mode === 'caught' ||
         mode === 'win' || mode === 'drop');
    if (index === tosserIndex && mode === 'aim' && velocity) {
      const follow = velocity.power * 30 / MAX_TOSS_SPEED / velocity.power;
      tip.x -= velocity.x * follow * data[2];
      tip.y -= velocity.y * follow;
      options.flap = velocity.power * 0.5;
    }
    if (index === tosserIndex && mode === 'fly' && modeTime < 0.35) {
      const swing = sin(modeTime / 0.35 * Math.PI);
      tip.x += swing * 12 * Math.sign(baby.vx || 1) * data[2];
      tip.y -= swing * 18;
      options.flap = -swing * 0.7;
    }
    if (index > tosserIndex && mode === 'fly') {
      const target = getTrunkTip(elephant);
      const distance = Math.hypot(baby.x - target.x, baby.y - target.y);
      if (distance < 110) {
        const stretch = (1 - distance / 110) * 0.5;
        tip.x += (baby.x - target.x) * stretch * data[2];
        tip.y += (baby.y - target.y) * stretch;
      }
    }
    if (index > tosserIndex && mode === 'aim') {
      tip.y += sin(clock * 4) * 4;
      tip.x += cos(clock * 4) * 4;
    }
    if (holdsBaby &&
        (mode === 'caught' || mode === 'win' || mode === 'relay')) {
      options.isJoyful = 1;
      tip.y -= Math.abs(sin(modeTime * 7)) * 10 * (mode === 'relay' ? 0 : 1);
      options.flap = sin(modeTime * 14) * 0.3;
    }
    const hasRider =
        index === Math.min(tosserIndex, level.elephants.length - 2);
    const seatX = elephant.x - data[2] * 30;
    const seatY = elephant.y - 60;
    if (hasRider && (mode === 'caught' || mode === 'win')) {
      const winTime = mode === 'win' ? 9 : modeTime;
      const eaten = clamp(
          (winTime - PEANUT_TIMES[1]) / (PEANUT_TIMES[2] - PEANUT_TIMES[1]), 0,
          1);
      const returned = clamp((winTime - PEANUT_TIMES[2] - 0.15) / 0.3, 0, 1);
      const curl = eaten * (1 - returned);
      tip.x = lerp(56, 40, curl);
      tip.y = lerp(-86, -46, curl) - (winTime < PEANUT_TIMES[1] ? 6 : 0);
      options.isJoyful = eaten > 0;
      const handX = elephant.x - data[2] * 11;
      const handY = elephant.y - 98;
      const catchX = elephant.x + tip.x * data[2];
      const catchY = elephant.y + tip.y - 6;
      const flight = clamp(
          (winTime - PEANUT_TIMES[0]) / (PEANUT_TIMES[1] - PEANUT_TIMES[0]), 0,
          1);
      if (eaten < 1) {
        peanutAt = [
          lerp(handX, catchX, flight),
          lerp(handY, catchY, flight) - sin(flight * Math.PI) * 48, flight * 7
        ];
      }
    }
    if (hasRider) {
      drawClown(gameCtx, seatX, seatY, data[2], {
        time: clock,
        pull: mode === 'aim' && velocity ? velocity.power : 0,
        mood: mode === 'fly' ?
            modeTime < 0.9 || baby.vineIndex >= 0 ? 'whee' : '' :
            mode === 'drop' && modeTime < 0.8                       ? 'oops' :
            mode === 'caught' || mode === 'win' || mode === 'relay' ? 'joy' :
                                                                      '',
      });
    }
    drawElephant(gameCtx, elephant.x, elephant.y, data[2], options);
    if (hasRider) {
      drawClownLeg(gameCtx, seatX, seatY, data[2]);
    }
    if (holdsBaby) {
      heldAt = {
        x: elephant.x + tip.x * data[2],
        y: elephant.y + tip.y - 13,
      };
    }
  });
  if (mode === 'aim' || mode === 'fly' || mode === 'drop' || mode === 'relay') {
    const elephant = elephantAt(level, level.elephants.length - 1, clock);
    const y =
        elephant.y - 134 + (reducedMotion ? 0 : Math.abs(sin(clock * 3)) * -7);
    const x = elephant.x + elephant.facing * 14;
    for (const [outline, color] of [[3, '#7a3d00'], [0, '#ffd23f']]) {
      gameCtx.strokeStyle = color;
      gameCtx.fillStyle = color;
      gameCtx.lineWidth = 4 + outline;
      gameCtx.lineJoin = 'round';
      gameCtx.beginPath();
      gameCtx.moveTo(x, y + 12);
      gameCtx.lineTo(x - 11, y);
      gameCtx.lineTo(x - 4.5, y);
      gameCtx.lineTo(x - 4.5, y - 12);
      gameCtx.lineTo(x + 4.5, y - 12);
      gameCtx.lineTo(x + 4.5, y);
      gameCtx.lineTo(x + 11, y);
      gameCtx.closePath();
      gameCtx.stroke();
      gameCtx.fill();
    }
  }
  if (peanutAt) {
    drawPeanut(gameCtx, ...peanutAt, 1.05);
  }
  if (mode === 'fly') {
    if (baby.isGliding) {
      drawLeafGlider(baby);
    }
    if (baby.vineIndex >= 0) {
      const cosAngle = cos(baby.swingAngle);
      const sinAngle = sin(baby.swingAngle);
      drawPrimate(
          gameCtx, level.kind, baby.x + sinAngle * 28,
          baby.y + cosAngle * 28 + 4, {
            time: clock,
            pose: 'hang',
            rotation: -baby.swingAngle,
          });
    } else {
      drawPrimate(gameCtx, level.kind, baby.x, baby.y - 4, {
        time: clock,
        pose: baby.isGliding ? 'hang' : 'fly',
        rotation: baby.rotation,
      });
    }
    if (baby.y < top - 10) {
      gameCtx.fillStyle = '#fff';
      gameCtx.beginPath();
      gameCtx.moveTo(baby.x, top + 62);
      gameCtx.lineTo(baby.x - 9, top + 78);
      gameCtx.lineTo(baby.x + 9, top + 78);
      gameCtx.fill();
    }
  } else if (mode === 'drop') {
    const perch = heldAt;
    if (modeTime < 0.55) {
      drawPrimate(gameCtx, level.kind, landedAt.x, landedAt.y - 4, {
        time: clock,
        isDizzy: 1,
        pose: 'sit',
        rotation: sin(modeTime * 18) * 0.15,
      });
    } else {
      const progress = clamp((modeTime - 0.55) / 0.55, 0, 1);
      drawPrimate(
          gameCtx, level.kind, lerp(landedAt.x, perch.x, progress),
          lerp(landedAt.y, perch.y, progress) - sin(progress * Math.PI) * 60, {
            time: clock,
            pose: 'joy',
            isJoyful: 1,
          });
    }
  } else if (heldAt) {
    const progress = mode === 'caught' || mode === 'relay' ?
        clamp(modeTime / 0.18, 0, 1) :
        1;
    const isJoyful = mode === 'caught' || mode === 'win';
    drawPrimate(
        gameCtx, level.kind,
        landedAt && progress < 1 ? lerp(landedAt.x, heldAt.x, progress) :
                                   heldAt.x,
        landedAt && progress < 1 ? lerp(landedAt.y, heldAt.y, progress) :
                                   heldAt.y,
        {
          time: clock,
          pose: isJoyful ? 'joy' : 'sit',
          isJoyful: isJoyful || mode === 'relay',
        });
  }
  for (const particle of particles) {
    gameCtx.globalAlpha = clamp(particle.life * 2, 0, 1);
    if (particle.shape === 2) {
      drawHeart(gameCtx, particle.x, particle.y, 7, particle.color);
    } else if (particle.shape === 1) {
      drawLeaf(
          gameCtx, particle.x, particle.y, 11, particle.angle, particle.color,
          0.4);
    } else {
      fillCircle(gameCtx, particle.x, particle.y, 3.5, particle.color);
    }
    gameCtx.globalAlpha = 1;
  }
  drawOrchestra(left, right);
  drawFlakes(gameCtx, 1, left, right, top, (viewHeight - offsetY) / viewScale);
  if (!snowLevel && level.kind > 1) {
    drawFireflies(left, right);
  }
}

/**
 * Draws the dots that show where a toss would go.
 * @param {number} vx
 * @param {number} vy
 * @param {number} duration
 * @param {string} color
 */
function drawTossArc(vx, vy, duration, color) {
  const start = getTossStart();
  for (let time = 0.05; time < duration; time += 0.045) {
    const fade = 1 - time / duration;
    gameCtx.globalAlpha = 0.25 + fade * 0.75;
    fillCircle(
        gameCtx, start.x + vx * time,
        start.y + vy * time + GRAVITY * time * time / 2, 2 + fade * 3.5, color);
  }
  gameCtx.globalAlpha = 1;
}

/**
 * Draws the leaf that the tamarin glides under.
 * @param {!Object} baby
 */
function drawLeafGlider(baby) {
  gameCtx.save();
  gameCtx.translate(baby.x, baby.y - 34);
  gameCtx.rotate(sin(clock * 3) * 0.08);
  gameCtx.fillStyle = '#2d8a66';
  gameCtx.beginPath();
  gameCtx.moveTo(-40, 6);
  gameCtx.quadraticCurveTo(0, -34, 40, 6);
  gameCtx.quadraticCurveTo(0, -8, -40, 6);
  gameCtx.fill();
  gameCtx.fillStyle = '#6fce7f';
  gameCtx.beginPath();
  gameCtx.moveTo(-38, 4);
  gameCtx.quadraticCurveTo(0, -32, 30, -2);
  gameCtx.quadraticCurveTo(0, -16, -38, 4);
  gameCtx.fill();
  strokeLine(gameCtx, [0, -10, 0, 10], 3, '#2d8a66');
  gameCtx.restore();
}

/**
 * Draws fireflies, for when there is no snow.
 * @param {number} left
 * @param {number} right
 */
function drawFireflies(left, right) {
  if (reducedMotion) {
    return;
  }
  for (let i = 0; i < 14; i++) {
    const x = left +
        ((i * 137.5 + sin(clock * 0.4 + i) * 30) % (right - left) +
         (right - left)) %
            (right - left);
    const y = 330 + sin(i * 7) * 230 + sin(clock * 0.7 + i * 2) * 18;
    const glow = Math.max(0, sin(clock * 1.6 + i * 2.1));
    gameCtx.globalAlpha = glow * 0.8;
    fillCircle(gameCtx, x, y, 6, '#fff2a033');
    fillCircle(gameCtx, x, y, 1.9, '#fff2a0');
    gameCtx.globalAlpha = 1;
  }
}

/* ---------- Page around the canvas ---------- */

/**
 * Paints the backdrop again for the current screen.
 */
function refreshBackdrop() {
  if (viewWidth) {
    backdrop = mode === 'home' ?
        paintBackdrop(HOME_PALETTE, 3, 1) :
        paintBackdrop(PALETTES[level.kind], levelIndex + 20);
  }
}

/**
 * Updates the text and buttons around the canvas.
 */
function updateInterface() {
  const isHome = mode === 'home';
  getElement('title-screen').hidden = !isHome;
  for (const id
           of ['back-button', 'restart-button', 'level-name',
               'toolbar-spacer']) {
    getElement(id).hidden = isHome;
  }
  getElement('game-toolbar').style.justifyContent = isHome ? 'flex-end' : '';
  if (isHome) {
    const allDone = save.n >= 15;
    const litCount = countBells();
    getElement('title-tagline').textContent = allDone ?
        'Merry Christmas!' :
        litCount ?
        `Powered by peanuts and poor judgement\n${litCount} of 45 lights lit` :
        'Powered by peanuts and poor judgement';
    getElement('play-button').textContent = allDone ? 'Play again' :
        save.n                                      ? 'Keep going' :
                                                      'Play';
    [...getElement('level-buttons').children].forEach((button, index) => {
      button.disabled = index > save.n;
      button.setAttribute(
          'aria-label',
          `Level ${index + 1}, ${LEVELS[index].name}, ${
              KIND_NAMES[LEVELS[index].kind]}${
              index > save.n    ? ', locked' :
                  save.r[index] ? `, ${save.r[index].s} of 3 bells` :
                                  ''}`);
    });
    getElement('game-tip').textContent = '';
    return;
  }
  getElement('level-name').textContent = `${levelIndex + 1}. ${level.name}`;
  getElement('game-tip').textContent = mode === 'win' ? '' :
      dropCount >= 4 && mode === 'aim' ? 'Try matching the golden dots' :
                                         level.tip;
  getElement('skip-bar').hidden = !(dropCount >= 6 && mode === 'aim');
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
  const bellCount = bells.filter((bell) => bell.isRung).length;
  const isLast = levelIndex === 14;
  const allDone = isLast && Object.keys(save.r).length >= 15;
  getElement('win-bells').innerHTML =
      [0, 1, 2].map((index) => getBellIcon(index < bellCount)).join('');
  getElement('win-bells').setAttribute('aria-label', bellCount + ' of 3 bells');
  const isPerfect = bellCount === 3 && !dropCount;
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
  updateInterface();
  getElement('next-button').focus({
    preventScroll: true,
  });
}

/**
 * Fits the game to the window.
 */
function resizeGame() {
  viewWidth = innerWidth;
  viewHeight = innerHeight;
  if (!viewWidth || !viewHeight) {
    return;
  }
  pixelRatio = Math.min(2, devicePixelRatio || 1);
  canvas.width = viewWidth * pixelRatio;
  canvas.height = viewHeight * pixelRatio;
  viewScale = Math.min(viewWidth / WORLD_WIDTH, viewHeight / WORLD_HEIGHT);
  offsetX = (viewWidth - WORLD_WIDTH * viewScale) / 2;
  offsetY = (viewHeight - WORLD_HEIGHT * viewScale) * 0.62;
  const toPixels = (y) => offsetY + y * viewScale + 'px';
  const heading = getElement('title-heading');
  heading.style.fontSize = clamp(50 * viewScale, 28, 60) + 'px';
  heading.style.top = toPixels(112);
  getElement('title-tagline').style.top = toPixels(170);
  getElement('title-tagline').style.fontSize =
      clamp(18 * viewScale, 14, 20) + 'px';
  getElement('play-button').style.top =
      Math.min(offsetY + (GROUND_Y + 6) * viewScale, viewHeight - 54) + 'px';
  getElement('game-tip').style.top = toPixels(GROUND_Y + 11);
  getElement('game-tip').style.fontSize = clamp(18 * viewScale, 15, 20) + 'px';
  getElement('skip-bar').style.top = toPixels(84);
  getElement('game-tip').style.maxWidth =
      viewWidth / viewScale < 960 ? 204 * viewScale + 'px' : '400px';
  [...getElement('level-buttons').children].forEach((button, index) => {
    const buttonSize = 54 * viewScale * TREE_SCALE;
    Object.assign(button.style, {
      left: offsetX + toTreeX(LEVEL_SPOTS[index][0]) * viewScale -
          buttonSize / 2 + 'px',
      top: offsetY + toTreeY(LEVEL_SPOTS[index][1]) * viewScale -
          buttonSize / 2 + 'px',
      width: buttonSize + 'px',
      height: buttonSize + 'px',
    });
  });
  refreshBackdrop();
}

getElement('level-buttons').innerHTML =
    LEVELS
        .map(
            (unused, index) =>
                `<button class="level-button" data-level="${index}"></button>`)
        .join('');
getElement('level-buttons').onclick = (event) => {
  const button = event.target.closest('.level-button');
  if (button) {
    startLevel(Number(button.dataset.level));
  }
};

getElement('play-button').onclick = () => startLevel(save.n >= 15 ? 0 : save.n);
getElement('back-button').onclick = showHome;
getElement('restart-button').onclick = () => startLevel(levelIndex);
getElement('replay-button').onclick = () => startLevel(levelIndex);
getElement('next-button').onclick = () =>
    levelIndex === 14 ? showHome() : startLevel(levelIndex + 1);
getElement('skip-button').onclick = () => {
  save.n = Math.max(save.n, levelIndex + 1);
  storeSave();
  if (levelIndex === 14) {
    showHome();
  } else {
    startLevel(levelIndex + 1);
  }
};

/**
 * Shows whether the sound is on.
 */
function updateSoundButton() {
  getElement('sound-waves')
      .setAttribute(
          'd',
          muted ? 'M17 9.5l5 5M22 9.5l-5 5' :
                  'M16.5 9a4 4 0 0 1 0 6M19 6.5a8 8 0 0 1 0 11');
  getElement('sound-button')
      .setAttribute('aria-label', muted ? 'Turn sound on' : 'Turn sound off');
}

getElement('sound-button').onclick = () => {
  muted = !muted;
  if (masterGain) {
    masterGain.gain.value = muted ? 0 : 0.5;
  }
  try {
    localStorage.setItem('trunk-mute', muted ? '1' : '0');
  } catch (error) {
    // Storage can be blocked. The game works without it.
  }
  updateSoundButton();
};

addEventListener('pointerup', startAudio);
addEventListener('keydown', startAudio);

let activePointer = null;
let pointerStart = null;

canvas.addEventListener('pointerdown', (event) => {
  if (mode === 'fly') {
    tapInAir();
    return;
  }
  if (mode !== 'aim' || activePointer !== null) {
    return;
  }
  activePointer = event.pointerId;
  pointerStart = {
    x: event.clientX,
    y: event.clientY,
  };
  pull = {
    x: 0,
    y: 0,
  };
  aim.isActive = 0;
  try {
    canvas.setPointerCapture(activePointer);
  } catch (error) {
    // The pointer is already gone, so there is nothing to follow.
  }
});

canvas.addEventListener('pointermove', (event) => {
  if (event.pointerId !== activePointer || !pull) {
    return;
  }
  const dragScale = Math.max(viewScale, 0.62);
  pull = {
    x: (event.clientX - pointerStart.x) / dragScale,
    y: (event.clientY - pointerStart.y) / dragScale,
  };
});

canvas.addEventListener('pointerup', (event) => {
  if (event.pointerId !== activePointer) {
    return;
  }
  activePointer = null;
  if (pull) {
    tossBaby();
  }
});

canvas.addEventListener('pointercancel', (event) => {
  if (event.pointerId === activePointer) {
    activePointer = null;
    pull = null;
  }
});
addEventListener('keydown', (event) => {
  if (mode === 'home' || mode === 'win' ||
      event.target.tagName === 'BUTTON' &&
          (event.key === ' ' || event.key === 'Enter')) {
    return;
  }
  const key = event.key;
  if (key === 'Escape') {
    return showHome();
  }
  if (key === ' ') {
    event.preventDefault();
    if (event.repeat) {
      return;
    }
    if (mode === 'fly') {
      tapInAir();
    } else if (mode === 'aim') {
      if (aim.isActive) {
        tossBaby();
      } else {
        aim.isActive = 1;
      }
    }
    return;
  }
  if (mode === 'aim' && key.startsWith('Arrow')) {
    event.preventDefault();
    aim.isActive = 1;
    if (key === 'ArrowLeft') {
      aim.angle -= 0.03;
    }
    if (key === 'ArrowRight') {
      aim.angle += 0.03;
    }
    if (key === 'ArrowUp') {
      aim.power = Math.min(1, aim.power + 0.02);
    }
    if (key === 'ArrowDown') {
      aim.power = Math.max(0.2, aim.power - 0.02);
    }
  }
});

let lastFrameTime = 0;
let pendingTime = 0;

/**
 * Runs once for every frame the browser shows.
 * @param {number} now
 */
function runFrame(now) {
  pendingTime += Math.min(0.05, (now - lastFrameTime) / 1000 || 0);
  lastFrameTime = now;
  while (pendingTime >= TIME_STEP) {
    update();
    pendingTime -= TIME_STEP;
  }
  drawFrame();
  requestAnimationFrame(runFrame);
}

addEventListener('resize', resizeGame);

/**
 * Starts the game, in a level if there is one to go back to.
 * @param {?{levelIndex: number}} state
 */
function startGame(state) {
  updateSoundButton();
  resizeGame();
  if (state && Number.isInteger(state.levelIndex) &&
      state.levelIndex <= save.n && state.levelIndex < 15) {
    startLevel(state.levelIndex);
  } else {
    showHome();
  }
  requestAnimationFrame(runFrame);
}

const hotReload = window.claude?.hot;
hotReload?.snapshot?.(() => ({
                        levelIndex: mode === 'home' ? -1 : levelIndex,
                      }));

if (hotReload?.ready) {
  hotReload.ready(
      (state) => startGame(state && state.levelIndex >= 0 ? state : null));
} else {
  startGame(null);
}
