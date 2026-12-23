let audioCtx: AudioContext | null = null;

function getContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    try {
      audioCtx = new Ctx();
    } catch {
      return null;
    }
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(freq: number, startOffset: number, duration: number, type: OscillatorType = 'triangle', gainPeak = 0.08) {
  const ctx = getContext();
  if (!ctx) return;
  const now = ctx.currentTime + startOffset;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export function playClick(muted: boolean) {
  if (muted) return;
  playTone(520, 0, 0.06, 'sine', 0.04);
}

export function playCorrect(muted: boolean) {
  if (muted) return;
  // Warm Colombian marimba-like triad
  playTone(523.25, 0, 0.16, 'triangle', 0.09);
  playTone(659.25, 0.08, 0.18, 'triangle', 0.09);
  playTone(783.99, 0.16, 0.28, 'triangle', 0.1);
}

export function playWrong(muted: boolean) {
  if (muted) return;
  // Gentle, encouraging wooden bop
  playTone(311.13, 0, 0.14, 'sine', 0.06);
  playTone(277.18, 0.11, 0.22, 'sine', 0.06);
}

export function playFanfare(muted: boolean) {
  if (muted) return;
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((f, idx) => {
    playTone(f, idx * 0.09, idx === notes.length - 1 ? 0.45 : 0.18, 'triangle', 0.09);
  });
}

export function playCoin(muted: boolean) {
  if (muted) return;
  playTone(880, 0, 0.09, 'sine', 0.06);
  playTone(1174.66, 0.06, 0.18, 'sine', 0.06);
}
