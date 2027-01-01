/* S start, * star to collect, . land, # tree, ~ water. slots = arrows allowed; loop = an arrow can repeat up to 5 times. */
const LEVELS = [
  { map: ['S.*'], slots: 4 },
  { map: ['S..', '~~*'], slots: 5 },
  { map: ['*.#', '~..', '~~S'], slots: 6 },
  { map: ['S.#*', '#...'], slots: 7 },
  { map: ['S*..', '~~~.', '*...'], slots: 9 },
  { map: ['..#*', '.~..', 'S..#'], slots: 8 },
  { map: ['*.S.*', '#~~~#'], slots: 8 },
  { map: ['S....*'], slots: 1, loop: true },
  { map: ['S...', '~~~.', '~~~.', '~~~*'], slots: 2, loop: true },
  { map: ['*....', '~~~~.', '~~~~.', 'S....'], slots: 3, loop: true },
  { map: ['S..#~', '#~.~~', '~~..*'], slots: 3, loop: true },
  { map: ['S....', '.###.', '*...*'], slots: 3, loop: true },
  { map: ['....*', '.#~~~', '...#~', '~~..S'], slots: 5, loop: true },
  { map: ['*...#*', '~~#.~.', 'S.#...', '~...~~'], slots: 9, loop: true }
];
