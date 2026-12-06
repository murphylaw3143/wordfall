// The word list: common English words, grouped by length, no proper nouns. Every word's
// length matches its key — the game picks from the length band of the current level.

export const WORDS = {
  3: [
    'CAT', 'DOG', 'SUN', 'SKY', 'SEA', 'FUN', 'JOY', 'TOP', 'BOX', 'EGG',
    'PIG', 'COW', 'BEE', 'ANT', 'OWL', 'FOX', 'BAT', 'RAT', 'HEN', 'JAM',
    'MAP', 'BUS', 'CAR', 'HAT', 'CUP', 'INK', 'KEY', 'LOG', 'MUD', 'NET',
    'PIE', 'RED', 'RUN', 'SIT', 'TOY', 'VAN', 'WET', 'YAM', 'ZIP', 'ARC',
  ],
  4: [
    'PLAY', 'WORD', 'GAME', 'FALL', 'STAR', 'MOON', 'FISH', 'BIRD', 'CAKE',
    'BALL', 'BOOK', 'DOOR', 'FROG', 'GOLD', 'HAND', 'KING', 'LION', 'MILK',
    'NOSE', 'RAIN', 'SHIP', 'SONG', 'TREE', 'WIND', 'WOLF', 'BEAR', 'DUCK',
    'FIRE', 'HILL', 'JUMP', 'KITE', 'LEAF', 'MINT', 'NEST', 'PARK', 'ROCK',
    'SEED', 'TIDE', 'WAVE', 'YARN',
  ],
  5: [
    'APPLE', 'BEACH', 'CLOUD', 'DANCE', 'EAGLE', 'FLAME', 'GRAPE', 'HAPPY',
    'IVORY', 'JELLY', 'KOALA', 'LEMON', 'MAGIC', 'NIGHT', 'OCEAN', 'PIANO',
    'QUEEN', 'RIVER', 'SMILE', 'TIGER', 'UNITY', 'WATER', 'YOUTH',
    'ZEBRA', 'BREAD', 'CHAIR', 'DREAM', 'EARTH', 'FROST', 'GHOST', 'HONEY',
    'LIGHT', 'MUSIC', 'NORTH', 'PEACH', 'QUICK', 'ROBOT', 'SNAKE', 'TABLE',
  ],
  6: [
    'BANANA', 'CASTLE', 'ENGINE', 'FLOWER', 'GUITAR', 'ISLAND', 'JUNGLE',
    'KITTEN', 'MEADOW', 'NUGGET', 'ORANGE', 'PLANET', 'PUZZLE', 'SADDLE',
    'TEMPLE', 'VOYAGE', 'WINTER', 'YELLOW', 'ZIPPER', 'BRIDGE', 'CANDLE',
    'DRAGON', 'FALCON', 'GARDEN', 'HAMMER', 'JACKET', 'LETTER', 'MARBLE',
    'PENCIL', 'ROCKET', 'SILVER', 'VIOLIN', 'WIDGET', 'VELVET', 'MELODY',
  ],
  7: [
    'BALLOON', 'CASCADE', 'ECLIPSE', 'FIREFLY', 'GIRAFFE', 'HORIZON',
    'JOURNEY', 'LANTERN', 'NETWORK', 'OCTOPUS', 'PENGUIN',
    'QUARTET', 'RAINBOW', 'SUNRISE', 'TORNADO', 'UNIFORM', 'VOLCANO',
    'WHISPER', 'DOLPHIN', 'HARBOUR', 'CAPTAIN', 'DIAMOND', 'MYSTERY',
    'POPCORN', 'SAILING', 'VICTORY', 'THUNDER',
  ],
  8: [
    'ELEPHANT', 'KANGAROO', 'NOTEBOOK', 'DAFFODIL', 'ZEPPELIN', 'MUSHROOM',
    'SUNSHINE', 'BACKPACK', 'AIRPLANE', 'BIRTHDAY', 'CUPCAKES', 'FOOTBALL',
    'MOUNTAIN', 'SANDWICH', 'SEAHORSE', 'FIREWOOD', 'GOLDFISH', 'KEYBOARD',
  ],
};

// Pick a word whose length is inside [minLen, maxLen].
export function pickWord(random, minLen, maxLen) {
  const lengths = [];
  for (let len = minLen; len <= maxLen; len += 1) {
    if (WORDS[len] && WORDS[len].length > 0) lengths.push(len);
  }
  const len = lengths[Math.floor(random() * lengths.length)];
  const list = WORDS[len];
  return list[Math.floor(random() * list.length)];
}
