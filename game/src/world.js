// Wordfall's rules, in one place. Letters rain down; the catcher at the bottom grabs them.
// Gold tiles are letters the target word still needs — catch them to fill the word's slots.
// Grey tiles are decoys: catching one costs a heart. A golden ★ tile is a needed letter
// worth bonus points that also restores a heart. Finish the word, score a bonus, and the
// next word is longer and the rain falls faster. Three hearts, then the game is over.
//
// The simulation is deterministic: every random choice comes from the seeded generator,
// and the world advances in fixed steps, so the same seed always plays the same game.

import {
  CATCHER, FIELD, LETTER, LIVES, SCORE, wordLengthForLevel,
} from './config.js';
import { pickWord } from './words.js';

export const EVENT_CATCH = 1;
export const EVENT_GOLDEN = 2;
export const EVENT_WRONG = 4;
export const EVENT_WORD = 8;
export const EVENT_OVER = 16;

const KIND_NEEDED = 'needed';
const KIND_DECOY = 'decoy';
const KIND_GOLDEN = 'golden';

function lettersStillNeeded(word, filled) {
  const needed = new Set();
  for (let i = 0; i < word.length; i += 1) {
    if (!filled[i]) needed.add(word[i]);
  }
  return needed;
}

export function createWorld(random) {
  const letters = [];
  for (let i = 0; i < 48; i += 1) {
    letters.push({ active: false, letter: 'A', x: 0, y: 0, speed: 0, kind: KIND_DECOY });
  }

  const state = {
    catcherX: FIELD.width / 2,
    letters,
    word: '',
    filled: [],
    score: 0,
    combo: 0,
    lives: LIVES,
    level: 1,
    wordsDone: 0,
    banner: '',
    bannerT: 0,
    popups: [],
    shake: 0,
    flash: 0,
    time: 0,
  };
  let spawnTimer = 0.6;
  let spawnCount = 0;

  function newWord() {
    const [minLen, maxLen] = wordLengthForLevel(state.level);
    state.word = pickWord(random, minLen, maxLen);
    state.filled = state.word.split('').map(() => false);
  }

  function reset() {
    for (const letter of letters) letter.active = false;
    state.catcherX = FIELD.width / 2;
    state.score = 0;
    state.combo = 0;
    state.lives = LIVES;
    state.level = 1;
    state.wordsDone = 0;
    state.banner = '';
    state.bannerT = 0;
    state.popups = [];
    state.shake = 0;
    state.flash = 0;
    state.time = 0;
    spawnTimer = 0.6;
    spawnCount = 0;
    newWord();
  }

  function spawnLetter() {
    let slot = null;
    for (const letter of letters) {
      if (!letter.active) { slot = letter; break; }
    }
    if (slot === null) return;
    spawnCount += 1;
    const needed = lettersStillNeeded(state.word, state.filled);
    const speed = LETTER.speed + (state.level - 1) * LETTER.speedPerLevel
      + (random() * 2 - 1) * LETTER.speedJitter;
    slot.x = 40 + random() * (FIELD.width - 80);
    slot.y = -LETTER.size / 2;
    slot.speed = Math.max(90, speed);
    slot.active = true;
    if (spawnCount % LETTER.goldenEvery === 0 && needed.size > 0) {
      const pool = [...needed];
      slot.letter = pool[Math.floor(random() * pool.length)];
      slot.kind = KIND_GOLDEN;
      return;
    }
    if (needed.size > 0 && random() < LETTER.neededChance) {
      const pool = [...needed];
      slot.letter = pool[Math.floor(random() * pool.length)];
      slot.kind = KIND_NEEDED;
      return;
    }
    // A decoy is any letter the word does not still need (a filled letter counts too).
    let decoy = 'A';
    for (let tries = 0; tries < 12; tries += 1) {
      decoy = String.fromCharCode(65 + Math.floor(random() * 26));
      if (!needed.has(decoy)) break;
    }
    slot.letter = decoy;
    slot.kind = KIND_DECOY;
  }

  function addPopup(x, y, text, kind) {
    state.popups.push({ x, y, text, kind, t: 0 });
    if (state.popups.length > 12) state.popups.shift();
  }

  /**
   * Advance the world one fixed step. `direction` is -1/0/1 from the keys; `pointerX` is a
   * logical x the pointer is dragging toward, or null. In demo mode (the title screen) the
   * rain falls but nothing is scored and no heart is lost. Returns an event bitmask.
   */
  function step(dt, direction, pointerX, demo) {
    let events = 0;
    state.time += dt;
    if (state.bannerT > 0) state.bannerT -= dt;
    if (state.shake > 0) state.shake = Math.max(0, state.shake - dt);
    if (state.flash > 0) state.flash = Math.max(0, state.flash - dt);
    for (const popup of state.popups) popup.t += dt;
    state.popups = state.popups.filter((popup) => popup.t < 1.1);

    // The catcher: pointer drag wins over keys, and it glides rather than teleports.
    const half = CATCHER.width / 2;
    if (pointerX !== null && pointerX !== undefined) {
      const target = Math.min(FIELD.width - half, Math.max(half, pointerX));
      const diff = target - state.catcherX;
      const maxMove = CATCHER.speed * 1.6 * dt;
      state.catcherX += Math.max(-maxMove, Math.min(maxMove, diff));
    } else if (direction !== 0) {
      state.catcherX = Math.min(
        FIELD.width - half,
        Math.max(half, state.catcherX + direction * CATCHER.speed * dt),
      );
    }

    // Spawn the next letter on schedule (faster as the level rises).
    const interval = Math.max(
      LETTER.minInterval,
      LETTER.interval * (LETTER.intervalScale ** (state.level - 1)),
    );
    spawnTimer -= dt;
    if (spawnTimer <= 0) {
      spawnLetter();
      spawnTimer = interval * (0.85 + random() * 0.3);
    }

    // Fall, and catch whatever reaches the catcher.
    const top = CATCHER.y;
    const bottom = CATCHER.y + CATCHER.height;
    for (const letter of letters) {
      if (!letter.active) continue;
      letter.y += letter.speed * dt;
      if (letter.y - LETTER.size / 2 > FIELD.groundY) {
        letter.active = false;
        continue;
      }
      const overlapsX = letter.x + LETTER.size / 2 > state.catcherX - half
        && letter.x - LETTER.size / 2 < state.catcherX + half;
      const overlapsY = letter.y + LETTER.size / 2 > top && letter.y - LETTER.size / 2 < bottom;
      if (!overlapsX || !overlapsY) continue;
      letter.active = false;
      if (demo) continue;

      const slotIndex = state.word.split('').findIndex(
        (ch, i) => ch === letter.letter && !state.filled[i],
      );
      if (letter.kind === KIND_GOLDEN || letter.kind === KIND_NEEDED) {
        if (slotIndex >= 0) {
          state.filled[slotIndex] = true;
          state.combo += 1;
          let points = SCORE.letterBase
            + SCORE.letterComboStep * Math.min(state.combo - 1, SCORE.comboCap);
          if (letter.kind === KIND_GOLDEN) {
            points += SCORE.goldenBonus;
            state.lives = Math.min(LIVES, state.lives + 1);
            events |= EVENT_GOLDEN;
          } else {
            events |= EVENT_CATCH;
          }
          state.score += points;
          addPopup(letter.x, top - 10, `+${points}`, letter.kind === KIND_GOLDEN ? 'golden' : 'good');
          if (state.filled.every(Boolean)) {
            const bonus = SCORE.wordBase + SCORE.wordPerLetter * state.word.length;
            state.score += bonus;
            state.wordsDone += 1;
            state.level += 1;
            state.banner = `“${state.word}” complete! +${bonus}`;
            state.bannerT = 1.6;
            events |= EVENT_WORD;
            for (const other of letters) other.active = false;
            newWord();
          }
        } else {
          // A gold letter whose slot was already filled by an earlier copy:
          // harmless — no points, no heart, the combo stands.
          addPopup(letter.x, top - 10, `already have ${letter.letter}`, 'good');
        }
      } else {
        state.combo = 0;
        state.lives -= 1;
        state.shake = 0.4;
        state.flash = 0.3;
        addPopup(letter.x, top - 10, `-${letter.letter} isn't in the word`, 'bad');
        events |= EVENT_WRONG;
        if (state.lives <= 0) {
          state.lives = 0;
          events |= EVENT_OVER;
        }
      }
    }
    return events;
  }

  reset();

  return {
    state,
    reset,
    step,
    /** Letters the current word still needs (for the autopilot and the HUD hint). */
    neededLetters() {
      return lettersStillNeeded(state.word, state.filled);
    },
  };
}
