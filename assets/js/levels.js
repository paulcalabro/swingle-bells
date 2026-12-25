/**
 * @fileoverview The size of the world, the primates, and the levels.
 */

export const WORLD_WIDTH = 420;
export const WORLD_HEIGHT = 700;
export const GROUND_Y = 640;

/**
 * The primates, in the order they appear. These are indexes into KIND_NAMES,
 * FUR_COLORS and PALETTES.
 */
export const MONKEY = 0;
export const LEMUR = 1;
export const ORANGUTAN = 2;
export const GORILLA = 3;
export const TAMARIN = 4;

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
export const LEVELS = [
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
export const BELL_DATA = [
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

export const KIND_NAMES =
    ['monkey', 'lemur', 'orangutan', 'gorilla', 'tamarin'];
