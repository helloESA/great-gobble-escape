// audio.js — every sound is synthesized with WebAudio: no audio files, no
// network. A gobble is two quick descending chirps; a caught turkey squawks.

export function createAudio() {
  let ctx = null;
  let muted = false;

  const ensure = () => {
    if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; } }
    if (ctx && ctx.state === 'suspended') ctx.resume();
    return ctx;
  };

  const tone = (freqA, freqB, seconds, type = 'square', volume = 0.12, when = 0) => {
    const ac = ensure(); if (!ac || muted) return;
    const t0 = ac.currentTime + when;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqA, t0);
    osc.frequency.exponentialRampToValueAtTime(Math.max(30, freqB), t0 + seconds);
    gain.gain.setValueAtTime(volume, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + seconds);
    osc.connect(gain).connect(ac.destination);
    osc.start(t0); osc.stop(t0 + seconds + 0.02);
  };

  return {
    unlock() { ensure(); },
    toggleMute() { muted = !muted; return muted; },
    get muted() { return muted; },
    gobble() { tone(880, 420, 0.09, 'square', 0.10); tone(990, 380, 0.10, 'square', 0.10, 0.09); },
    jump() { tone(300, 660, 0.14, 'sine', 0.10); },
    land() { tone(180, 90, 0.07, 'triangle', 0.08); },
    corn() { tone(1180, 1560, 0.08, 'sine', 0.11); },
    golden() { tone(1040, 1560, 0.10, 'sine', 0.12); tone(1310, 1970, 0.12, 'sine', 0.12, 0.08); },
    hurt() { tone(620, 140, 0.22, 'sawtooth', 0.14); tone(500, 110, 0.2, 'square', 0.08, 0.03); },
    spotted() { tone(1320, 1320, 0.07, 'square', 0.10); tone(1320, 1320, 0.07, 'square', 0.10, 0.11); },
    knife() { tone(2400, 500, 0.16, 'sawtooth', 0.045); },
    lunge() { tone(220, 440, 0.16, 'sawtooth', 0.07); },
    stage() { tone(523, 523, 0.1, 'triangle', 0.12); tone(659, 659, 0.1, 'triangle', 0.12, 0.1); tone(784, 784, 0.16, 'triangle', 0.12, 0.2); },
    win() { [523, 659, 784, 1046].forEach((f, i) => tone(f, f, 0.16, 'triangle', 0.12, i * 0.12)); },
    lose() { [440, 392, 330, 262].forEach((f, i) => tone(f, f * 0.94, 0.18, 'triangle', 0.12, i * 0.13)); },
  };
}
