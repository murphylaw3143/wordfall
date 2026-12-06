// Tiny synthesised sound effects (WebAudio, no audio files). The context is created lazily
// on the first user gesture so browsers never block it, and everything degrades silently
// when audio is unavailable.

export function createAudio() {
  let context = null;

  function ensure() {
    if (context) return context;
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return null;
      context = new AudioContext();
    } catch {
      return null;
    }
    return context;
  }

  function tone(frequency, duration, type, volume, when = 0) {
    const ctx = ensure();
    if (!ctx) return;
    try {
      if (ctx.state === 'suspended') void ctx.resume();
      const oscillator = ctx.createOscillator();
      const gain = ctx.createGain();
      oscillator.type = type;
      oscillator.frequency.value = frequency;
      gain.gain.setValueAtTime(volume, ctx.currentTime + when);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + when + duration);
      oscillator.connect(gain);
      gain.connect(ctx.destination);
      oscillator.start(ctx.currentTime + when);
      oscillator.stop(ctx.currentTime + when + duration + 0.02);
    } catch {
      // Audio is decoration: never let it break the game.
    }
  }

  return {
    /** Unlock audio on a user gesture (call from a confirm press). */
    unlock() {
      ensure();
    },
    /** A correct letter: a short rising blip, higher with the combo. */
    catch(combo) {
      const base = 520 + Math.min(combo, 8) * 40;
      tone(base, 0.09, 'sine', 0.12);
      tone(base * 1.5, 0.12, 'sine', 0.08, 0.05);
    },
    /** A golden letter: a bright chime. */
    golden() {
      tone(880, 0.1, 'triangle', 0.12);
      tone(1318, 0.16, 'triangle', 0.1, 0.07);
    },
    /** A wrong letter: a low buzz. */
    wrong() {
      tone(140, 0.22, 'sawtooth', 0.1);
      tone(98, 0.26, 'sawtooth', 0.08, 0.05);
    },
    /** A word completed: a quick arpeggio. */
    word() {
      [523, 659, 784, 1046].forEach((freq, index) => {
        tone(freq, 0.14, 'triangle', 0.11, index * 0.07);
      });
    },
    /** Game over: a short descending phrase. */
    over() {
      [392, 330, 262, 196].forEach((freq, index) => {
        tone(freq, 0.2, 'triangle', 0.1, index * 0.12);
      });
    },
  };
}
