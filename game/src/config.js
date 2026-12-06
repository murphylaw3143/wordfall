// Every tuning number and colour in one place. The playfield is a fixed 1280x720 logical area;
// the renderer scales it to the window, so no rule below depends on the screen size.

export const FIELD = { width: 1280, height: 720, groundY: 664 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

export const CATCHER = {
  width: 116,
  height: 34,
  y: 618,
  speed: 640,
};

export const LIVES = 3;

export const LETTER = {
  size: 46,
  /** Fall speed at level 1, in px/s, and how much faster each level gets. */
  speed: 150,
  speedPerLevel: 16,
  speedJitter: 55,
  /** Seconds between spawns at level 1, shrinking each level to a floor. */
  interval: 0.95,
  intervalScale: 0.92,
  minInterval: 0.42,
  /** Chance a spawned letter is one the word still needs (the rest are decoys). */
  neededChance: 0.62,
  /** Every Nth spawn is a golden letter: a needed letter worth bonus points + a heart. */
  goldenEvery: 12,
};

/** Word length by level: early words are short, later words stretch to 8 letters. */
export function wordLengthForLevel(level) {
  if (level <= 1) return [3, 4];
  if (level === 2) return [4, 5];
  if (level === 3) return [5, 6];
  if (level === 4) return [6, 7];
  return [6, 8];
}

export const SCORE = {
  /** Points for a correct catch: base + bonus per combo step, combo capped. */
  letterBase: 50,
  letterComboStep: 25,
  comboCap: 4,
  goldenBonus: 150,
  wordBase: 250,
  wordPerLetter: 100,
};

/** How many falling letters can exist at once; the pool is allocated once, at boot. */
export const POOL_SIZE = 48;

export const PALETTE = {
  backdrop: '#141024',
  skyTop: '#1d1440',
  skyBottom: '#141024',
  ground: '#2a2140',
  groundLine: '#4a3a78',
  catcher: '#f2c94c',
  catcherDark: '#c99a1e',
  needed: '#ffd94d',
  neededText: '#241a05',
  decoy: '#5b6b8c',
  decoyText: '#dfe6f5',
  golden: '#ffe27a',
  slot: '#2c2350',
  slotFilled: '#2f9e6e',
  slotText: '#eef1f5',
  panel: '#241d40',
  text: '#f4f1ff',
  muted: '#a49ec4',
  danger: '#e5534b',
  combo: '#ff9f43',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Where the best score is kept between visits (this browser only). */
export const BEST_KEY = 'wordfall.best';
