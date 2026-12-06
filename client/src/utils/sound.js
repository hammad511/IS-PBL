// Synthesized Web Audio API sound effects (zero external audio files needed)
let audioCtx = null;
let muted = false;

function getCtx() {
  if (muted) return null;
  if (!audioCtx && typeof window !== 'undefined') {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (AudioContext) audioCtx = new AudioContext();
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function setSoundMuted(value) {
  muted = Boolean(value);
}

export function isSoundMuted() {
  return muted;
}

function beep(freq, duration = 0.12, type = 'sine', gainVal = 0.08, delay = 0) {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  gain.gain.setValueAtTime(gainVal, now);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration);
}

export const sfx = {
  unlock() {
    beep(523.25, 0.1, 'triangle', 0.09, 0);
    beep(659.25, 0.1, 'triangle', 0.09, 0.09);
    beep(783.99, 0.18, 'triangle', 0.1, 0.18);
  },
  error() {
    beep(190, 0.14, 'sawtooth', 0.07, 0);
    beep(145, 0.18, 'sawtooth', 0.07, 0.13);
  },
  hint() {
    beep(440, 0.1, 'sine', 0.07, 0);
    beep(392, 0.16, 'sine', 0.07, 0.1);
  },
  victory() {
    beep(523.25, 0.12, 'triangle', 0.1, 0);
    beep(659.25, 0.12, 'triangle', 0.1, 0.11);
    beep(783.99, 0.12, 'triangle', 0.1, 0.22);
    beep(1046.5, 0.35, 'triangle', 0.11, 0.33);
  },
  alertTick() {
    beep(880, 0.05, 'square', 0.03, 0);
  },
};
