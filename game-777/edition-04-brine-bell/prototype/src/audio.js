/**
 * Optional, muted-by-default Web Audio foley for BRINE BELL.
 * Zero external assets. Safe no-op in headless/restricted environments.
 * The game is 100% playable with sound off.
 */

let audioCtx = null;
let enabled = false;

function getCtx() {
  if (typeof window === 'undefined') return null;
  const Ctor = window.AudioContext || window.webkitAudioContext;
  if (!Ctor) return null;
  if (!audioCtx) {
    try {
      audioCtx = new Ctor();
    } catch {
      return null;
    }
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function tone(freq, endFreq, dur, type = 'triangle', gainPeak = 0.08) {
  if (!enabled) return;
  const ctx = getCtx();
  if (!ctx) return;
  try {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== freq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + dur);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainPeak, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  } catch {
    // Ignore autoplay or sandbox audio errors.
  }
}

export function isSoundEnabled() {
  return enabled;
}

export function toggleSound() {
  enabled = !enabled;
  if (enabled) tone(330, 392, 0.08, 'triangle', 0.05);
  return enabled;
}

export function playStep({ splashed = false, wetStep = false, silentStep = false, pulledPin = false, node = false, caught = false, bell = false } = {}) {
  if (!enabled) return;
  if (bell) {
    tone(294, 290, 0.65, 'sine', 0.11);
    setTimeout(() => tone(588, 582, 0.45, 'triangle', 0.06), 30);
  } else if (caught) {
    tone(140, 58, 0.28, 'sawtooth', 0.08);
  } else if (node) {
    tone(440, 660, 0.18, 'triangle', 0.08);
  } else if (pulledPin) {
    tone(520, 440, 0.16, 'square', 0.05);
  } else if (splashed) {
    tone(220, 95, 0.14, 'sawtooth', 0.06);
  } else if (wetStep) {
    tone(190, 140, 0.07, 'triangle', 0.045);
  } else if (silentStep) {
    tone(480, 480, 0.04, 'sine', 0.02);
  } else {
    tone(260, 220, 0.045, 'triangle', 0.03);
  }
}
