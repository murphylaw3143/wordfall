// Canvas painting: the word slots and HUD at the top, the rain of letter tiles, the catcher
// basket, and the four screens (title, play, paused, game over). The playfield is a fixed
// 1280x720 logical area scaled to the window.

import { CATCHER, FIELD, FONT, LETTER, PALETTE } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawHeart(ctx, x, y, size, filled) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 16, size / 16);
  ctx.beginPath();
  ctx.moveTo(8, 14);
  ctx.bezierCurveTo(0, 8, 0, 2, 4, 2);
  ctx.bezierCurveTo(6, 2, 8, 4, 8, 6);
  ctx.bezierCurveTo(8, 4, 10, 2, 12, 2);
  ctx.bezierCurveTo(16, 2, 16, 8, 8, 14);
  ctx.closePath();
  ctx.fillStyle = filled ? PALETTE.danger : '#3a3355';
  ctx.fill();
  ctx.restore();
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');

  function fit() {
    const scale = Math.min(window.innerWidth / FIELD.width, window.innerHeight / FIELD.height);
    canvas.width = Math.floor(FIELD.width * scale * window.devicePixelRatio);
    canvas.height = Math.floor(FIELD.height * scale * window.devicePixelRatio);
    ctx.setTransform(
      (canvas.width / FIELD.width), 0, 0, (canvas.height / FIELD.height), 0, 0,
    );
  }
  window.addEventListener('resize', fit);
  fit();

  /** Convert a client x into a logical playfield x (for pointer steering). */
  function toLogicalX(clientX) {
    const rect = canvas.getBoundingClientRect();
    return ((clientX - rect.left) / rect.width) * FIELD.width;
  }

  function drawSlots(state) {
    const word = state.word;
    const slotSize = 56;
    const gap = 10;
    const total = word.length * slotSize + (word.length - 1) * gap;
    let x = (FIELD.width - total) / 2;
    const y = 76;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (let i = 0; i < word.length; i += 1) {
      const filled = state.filled[i];
      ctx.fillStyle = filled ? PALETTE.slotFilled : PALETTE.slot;
      roundRect(ctx, x, y, slotSize, slotSize, 10);
      ctx.fill();
      if (!filled) {
        ctx.strokeStyle = '#5a4f8a';
        ctx.lineWidth = 2;
        ctx.setLineDash([6, 5]);
        ctx.stroke();
        ctx.setLineDash([]);
      }
      if (filled) {
        ctx.fillStyle = PALETTE.slotText;
        ctx.font = `700 34px ${FONT}`;
        ctx.fillText(word[i], x + slotSize / 2, y + slotSize / 2 + 1);
      }
      x += slotSize + gap;
    }
  }

  function drawHud(state, best) {
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = PALETTE.text;
    ctx.font = `700 26px ${FONT}`;
    ctx.fillText(`Score ${state.score}`, 24, 40);
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `400 18px ${FONT}`;
    ctx.fillText(`Best ${Math.max(best, state.score)}`, 24, 66);
    ctx.fillText(`Level ${state.level}  ·  Words ${state.wordsDone}`, 24, 92);

    // Hearts, top right.
    for (let i = 0; i < 3; i += 1) {
      drawHeart(ctx, FIELD.width - 32 - i * 34, 22, 26, i < state.lives);
    }
    // Combo meter under the hearts.
    if (state.combo >= 2) {
      ctx.textAlign = 'right';
      ctx.fillStyle = PALETTE.combo;
      ctx.font = `700 22px ${FONT}`;
      ctx.fillText(`COMBO x${Math.min(state.combo, 5)}`, FIELD.width - 24, 78);
    }
    ctx.textAlign = 'center';
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `400 16px ${FONT}`;
    ctx.fillText('Catch the GOLD letters to spell the word — grey letters cost a heart!', FIELD.width / 2, 152);
  }

  function drawLetters(state) {
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (const letter of state.letters) {
      if (!letter.active) continue;
      const x = letter.x - LETTER.size / 2;
      const y = letter.y - LETTER.size / 2;
      const golden = letter.kind === 'golden';
      const needed = letter.kind === 'needed';
      ctx.fillStyle = golden ? PALETTE.golden : needed ? PALETTE.needed : PALETTE.decoy;
      roundRect(ctx, x, y, LETTER.size, LETTER.size, 9);
      ctx.fill();
      if (golden) {
        ctx.strokeStyle = '#fff3b0';
        ctx.lineWidth = 3;
        ctx.stroke();
        ctx.fillStyle = '#7a5b00';
        ctx.font = `700 15px ${FONT}`;
        ctx.fillText('★', x + LETTER.size - 10, y + 11);
      }
      ctx.fillStyle = golden || needed ? PALETTE.neededText : PALETTE.decoyText;
      ctx.font = `700 30px ${FONT}`;
      ctx.fillText(letter.letter, letter.x, letter.y + 1);
    }
  }

  function drawCatcher(state) {
    const x = state.catcherX - CATCHER.width / 2;
    const y = CATCHER.y;
    ctx.fillStyle = PALETTE.catcherDark;
    roundRect(ctx, x, y, CATCHER.width, CATCHER.height, 8);
    ctx.fill();
    ctx.fillStyle = PALETTE.catcher;
    roundRect(ctx, x + 4, y, CATCHER.width - 8, CATCHER.height - 8, 6);
    ctx.fill();
    ctx.fillStyle = '#241a05';
    ctx.font = `700 17px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('WORDFALL', state.catcherX, y + CATCHER.height / 2 - 3);
  }

  function drawPopups(state) {
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (const popup of state.popups) {
      const alpha = Math.max(0, 1 - popup.t / 1.1);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = popup.kind === 'bad' ? PALETTE.danger : popup.kind === 'golden' ? PALETTE.golden : '#7ee2a8';
      ctx.font = `700 ${popup.kind === 'bad' ? 19 : 24}px ${FONT}`;
      ctx.fillText(popup.text, popup.x, popup.y - popup.t * 46);
    }
    ctx.globalAlpha = 1;
  }

  function drawGround() {
    ctx.fillStyle = PALETTE.ground;
    ctx.fillRect(0, FIELD.groundY, FIELD.width, FIELD.height - FIELD.groundY);
    ctx.fillStyle = PALETTE.groundLine;
    ctx.fillRect(0, FIELD.groundY, FIELD.width, 3);
  }

  function panel(title, lines, accent) {
    const w = 640;
    const h = 120 + lines.length * 34;
    const x = (FIELD.width - w) / 2;
    const y = (FIELD.height - h) / 2 - 30;
    ctx.fillStyle = 'rgba(12, 8, 28, 0.82)';
    roundRect(ctx, x, y, w, h, 18);
    ctx.fill();
    ctx.strokeStyle = accent;
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.textAlign = 'center';
    ctx.fillStyle = PALETTE.text;
    ctx.font = `700 44px ${FONT}`;
    ctx.fillText(title, FIELD.width / 2, y + 62);
    ctx.font = `400 20px ${FONT}`;
    ctx.fillStyle = PALETTE.muted;
    lines.forEach((line, i) => {
      ctx.fillText(line, FIELD.width / 2, y + 108 + i * 34);
    });
  }

  function draw(state, screen, best) {
    // Backdrop with a shake offset while the screen is shaking.
    const shakeX = state.shake > 0 ? (Math.random() - 0.5) * state.shake * 22 : 0;
    const shakeY = state.shake > 0 ? (Math.random() - 0.5) * state.shake * 14 : 0;
    ctx.save();
    ctx.translate(shakeX, shakeY);
    const gradient = ctx.createLinearGradient(0, 0, 0, FIELD.height);
    gradient.addColorStop(0, PALETTE.skyTop);
    gradient.addColorStop(1, PALETTE.skyBottom);
    ctx.fillStyle = gradient;
    ctx.fillRect(-20, -20, FIELD.width + 40, FIELD.height + 40);
    // A few fixed stars, for depth.
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    for (let i = 0; i < 40; i += 1) {
      const sx = ((i * 173) % 1240) + 20;
      const sy = ((i * 97) % 420) + 170;
      ctx.fillRect(sx, sy, 2, 2);
    }

    if (screen === SCREEN_TITLE) {
      drawLetters(state);
      drawGround();
      drawCatcher(state);
      panel('WORDFALL', [
        'Letters rain down. Catch the GOLD ones to spell the word.',
        'Grey letters cost a heart — ★ gold letters give one back.',
        'Move: ← → or A / D, mouse or touch drag.  P pauses.',
        'Press Space or tap to start',
      ], PALETTE.needed);
      ctx.textAlign = 'center';
      ctx.fillStyle = PALETTE.muted;
      ctx.font = `400 18px ${FONT}`;
      ctx.fillText(`Best score ${best}`, FIELD.width / 2, FIELD.height / 2 + 168);
    } else {
      drawSlots(state);
      drawHud(state, best);
      drawLetters(state);
      drawGround();
      drawCatcher(state);
      drawPopups(state);
      if (state.bannerT > 0) {
        ctx.globalAlpha = Math.min(1, state.bannerT);
        ctx.textAlign = 'center';
        ctx.fillStyle = PALETTE.needed;
        ctx.font = `700 38px ${FONT}`;
        ctx.fillText(state.banner, FIELD.width / 2, 300);
        ctx.globalAlpha = 1;
      }
      if (state.flash > 0) {
        ctx.fillStyle = `rgba(229, 83, 75, ${state.flash * 0.5})`;
        ctx.fillRect(-20, -20, FIELD.width + 40, FIELD.height + 40);
      }
      if (screen === SCREEN_PAUSED) {
        panel('PAUSED', ['Press P or Space to keep playing'], PALETTE.muted);
      } else if (screen === SCREEN_OVER) {
        panel('GAME OVER', [
          `Score ${state.score}   ·   Words completed ${state.wordsDone}`,
          `Best ${Math.max(best, state.score)}`,
          'Press Space or tap to play again',
        ], PALETTE.danger);
      }
    }
    ctx.restore();
  }

  return { draw, toLogicalX };
}
