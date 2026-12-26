/**
 * Rendering, input, frame loop. Everything visual lives here; the rules live in
 * station.js.
 */

import {
  createNight,
  tick,
  pressCut,
  switchChannel,
  setBoost,
  currentOf,
  clockString,
  bandState,
  nightProgress,
  report,
  BAND,
  bandAt,
} from './station.js';
import { VISIBLE_SEGMENTS, isActive, segmentTarget } from './audience.js';
import {
  PAL,
  rect,
  strokeRect,
  text,
  meter,
  scanlines,
  noise,
  tear,
  picture,
  presence,
} from './art.js';

const W = 368;
const H = 300;
const GLASS = { x: 16, y: 34, w: 336, h: 152 };

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d', { alpha: false });
const pad = document.getElementById('pad');

let night = createNight({ seed: seedFromUrl() });

function seedFromUrl() {
  const p = new URLSearchParams(window.location.search);
  return p.get('seed') || '777';
}

/* ------------------------------------------------------------------ layout */

function resize() {
  const padVisible = window.getComputedStyle(pad).display !== 'none';
  const padH = padVisible ? 132 : 40;
  const availW = window.innerWidth - 24;
  const availH = window.innerHeight - padH - 40;
  const scale = Math.max(1, Math.min(availW / W, availH / H));
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.style.width = `${Math.round(W * scale)}px`;
  canvas.style.height = `${Math.round(H * scale)}px`;
  canvas.width = Math.round(W * scale * dpr);
  canvas.height = Math.round(H * scale * dpr);
  ctx.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0);
  ctx.imageSmoothingEnabled = false;
}

window.addEventListener('resize', resize);
window.addEventListener('orientationchange', resize);

/* ------------------------------------------------------------------- input */

const held = new Set();

window.addEventListener('keydown', (e) => {
  if (e.repeat && e.code !== 'Space') {
    if (['Digit1', 'Digit2', 'Digit3'].includes(e.code)) e.preventDefault();
    return;
  }
  if (e.code === 'Digit1') switchChannel(night, 0);
  if (e.code === 'Digit2') switchChannel(night, 1);
  if (e.code === 'Digit3') switchChannel(night, 2);
  if (e.code === 'Space') {
    e.preventDefault();
    pressCut(night);
  }
  if (e.code === 'KeyR') reset();
  if (e.code === 'KeyB' || e.code === 'ArrowUp' || e.code === 'KeyW') {
    e.preventDefault();
    held.add('boost');
    setBoost(night, true);
  }
});

window.addEventListener('keyup', (e) => {
  if (e.code === 'KeyB' || e.code === 'ArrowUp' || e.code === 'KeyW') {
    held.delete('boost');
    setBoost(night, false);
  }
});

window.addEventListener('blur', () => {
  held.clear();
  setBoost(night, false);
});

for (const btn of pad.querySelectorAll('button[data-ch]')) {
  btn.addEventListener('click', () => switchChannel(night, Number(btn.dataset.ch)));
}

const boostBtn = document.getElementById('boost');
const pressBoost = (on) => (e) => {
  e.preventDefault();
  setBoost(night, on);
  boostBtn.classList.toggle('on', on);
};
boostBtn.addEventListener('pointerdown', pressBoost(true));
boostBtn.addEventListener('pointerup', pressBoost(false));
boostBtn.addEventListener('pointercancel', pressBoost(false));
boostBtn.addEventListener('pointerleave', pressBoost(false));

document.getElementById('cut').addEventListener('pointerdown', (e) => {
  e.preventDefault();
  pressCut(night);
});
document.getElementById('restart').addEventListener('click', () => reset());

function reset() {
  night = createNight({ seed: seedFromUrl() });
  held.clear();
}

/* ------------------------------------------------------------------ helper */

/** Where a channel's audience is heading, so the dial is readable. */
function predicted(channelIndex) {
  const ch = night.channels[channelIndex];
  const head = night.playheads[channelIndex];
  const program = ch.programs[head.index % ch.programs.length];
  const progress = nightProgress(night);
  let total = 0;
  for (const seg of VISIBLE_SEGMENTS) {
    if (!isActive(seg, progress)) continue;
    total += seg.share * segmentTarget(seg, program, night.signal / 100);
  }
  return total;
}

/* ------------------------------------------------------------------ render */

function render(time) {
  rect(ctx, 0, 0, W, H, PAL.room);
  drawTopBar();
  drawGlass(time);
  drawChannels();
  drawSegments();
  drawMeters();
  drawTicker();
  drawOverlay();
}

function drawTopBar() {
  const bs = bandState(night);
  text(ctx, clockString(night), 16, 6, { size: 12, color: PAL.amber });

  const onAir = night.mode === 'ON_AIR';
  const lampOn = onAir && Math.floor(performance.now() / 700) % 2 === 0;
  rect(ctx, 72, 8, 42, 10, lampOn ? '#7a2c1c' : '#2a1611');
  text(ctx, 'ON AIR', 93, 9, {
    size: 7,
    color: lampOn ? '#ffd6c6' : '#7a5a50',
    align: 'center',
  });

  text(ctx, `VIEWERS ${Math.round(night.viewers * 100)}%`, 352, 6, {
    size: 9,
    color: bs === 'safe' ? PAL.phosphor : bs === 'hot' ? PAL.warn : PAL.amber,
    align: 'right',
  });

  const colour = bs === 'safe' ? PAL.phosphor : bs === 'hot' ? PAL.warn : PAL.amber;
  // The band drawn here is the band at this minute, not at 03:00. If the HUD
  // showed a fixed band the player would be lied to about the rules.
  meter(ctx, 16, 22, 336, 6, night.viewers, {
    band: bandAt(nightProgress(night)),
    color: colour,
  });

  // Heat: how visible you are.
  const heatX = 250;
  rect(ctx, heatX, 8, 46, 8, '#12100e');
  rect(ctx, heatX, 8, 46 * Math.min(1, night.heat / 0.6), 8, night.heat > 0.45 ? PAL.warn : '#7a6030');
  text(ctx, 'SEEN', heatX + 23, 18, { size: 6, color: PAL.grey, align: 'center' });
}

function drawGlass(time) {
  const { x, y, w, h } = GLASS;
  rect(ctx, x - 2, y - 2, w + 4, h + 4, PAL.bezelHi);
  rect(ctx, x, y, w, h, PAL.glass);

  const cut = night.cutFlash > 0 && Math.floor(time / 60) % 2 === 0;
  if (cut) {
    // Test pattern: bars the operator sees instead of a programme.
    const bars = ['#c0c0c0', '#c0c000', '#00c0c0', '#00c000', '#c000c0', '#c00000', '#0000c0'];
    const bw = w / bars.length;
    for (let i = 0; i < bars.length; i++) rect(ctx, x + i * bw, y, bw, h, bars[i]);
    text(ctx, 'TEST PATTERN', x + w / 2, y + h / 2 + 10, {
      size: 9,
      color: PAL.ink,
      align: 'center',
    });
  } else {
    picture(ctx, x, y, w, h, night.channel, currentOf(night).title, time);
  }

  // Degradation.
  const bad = 1 - night.signal / 100;
  noise(ctx, x, y, w, h, bad * 0.9);
  tear(ctx, x, y, w, h, bad, time);

  // Intrusion.
  if (night.intrusion) {
    const it = night.intrusion;
    const prog = 1 - Math.max(0, it.t) / it.windowMs;
    noise(ctx, x, y, w, h, 0.8);
    presence(ctx, x + w / 2, y + h / 2, prog);
    rect(ctx, x, y + h - 26, w, 26, 'rgba(5,7,10,0.82)');
    text(ctx, it.verb, x + 8, y + h - 22, { size: 9, color: PAL.warn });
    text(ctx, `CUT  ×${it.presses}`, x + w - 8, y + h - 22, {
      size: 9,
      color: PAL.white,
      align: 'right',
    });
    const remaining = Math.max(0, it.t) / it.windowMs;
    meter(ctx, x + 8, y + h - 10, w - 16, 4, remaining, { color: PAL.warn });
  }

  scanlines(ctx, x, y, w, h, 0.16);

  // Vignette around the glass.
  ctx.save();
  const g = ctx.createRadialGradient(
    x + w / 2, y + h / 2, h * 0.2,
    x + w / 2, y + h / 2, h * 0.95
  );
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(1, 'rgba(0,0,0,0.55)');
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);
  ctx.restore();

  strokeRect(ctx, x, y, w, h, '#0f1a15');
}

function drawChannels() {
  for (let i = 0; i < 3; i++) {
    const bx = 16 + i * 112;
    const by = 192;
    const bw = 106;
    const active = i === night.channel;
    rect(ctx, bx, by, bw, 38, active ? '#16211a' : '#100e0c');
    strokeRect(ctx, bx, by, bw, 38, active ? PAL.phosphorDim : '#221d18');

    const ch = night.channels[i];
    const head = night.playheads[i];
    const program = ch.programs[head.index % ch.programs.length];
    text(ctx, `CH ${i + 1}`, bx + 5, by + 3, {
      size: 7,
      color: active ? PAL.phosphor : PAL.grey,
    });
    text(ctx, program.title.slice(0, 15), bx + 5, by + 13, {
      size: 7,
      color: active ? PAL.white : '#8a8a80',
    });

    // Predicted audience: the whole game is reading this.
    const level = predicted(i);
    const band = bandAt(nightProgress(night));
    const colour =
      level > band.high ? PAL.warn : level < band.low ? PAL.amber : PAL.phosphor;
    meter(ctx, bx + 5, by + 25, bw - 10, 5, level, { band, color: colour });
  }
}

function drawSegments() {
  const y = 236;
  text(ctx, 'AUDIENCE', 16, y, { size: 6, color: PAL.grey });
  for (let i = 0; i < VISIBLE_SEGMENTS.length; i++) {
    const seg = VISIBLE_SEGMENTS[i];
    const x = 16 + i * 58;
    const adoption = night.adoption[seg.id] ?? 0;
    rect(ctx, x, y + 8, 50, 5, '#12100e');
    rect(ctx, x, y + 8, 50 * adoption, 5, adoption > 0.6 ? PAL.phosphor : '#4a7a58');
    text(ctx, seg.label.slice(0, 9), x, y + 15, { size: 5, color: '#6b6b62' });
  }
  // The one that isn't in the audience list.
  const other = night.adoption.other ?? 0;
  if (other > 0.02) {
    const x = 16 + VISIBLE_SEGMENTS.length * 58;
    rect(ctx, x, y + 8, 50, 5, '#12100e');
    rect(ctx, x, y + 8, 50 * other, 5, PAL.warn);
    text(ctx, '???', x, y + 15, { size: 5, color: PAL.warn });
  }
}

function drawMeters() {
  const y = 262;
  text(ctx, 'SIGNAL', 16, y, { size: 6, color: PAL.grey });
  meter(ctx, 56, y + 1, 92, 5, night.signal / 100, {
    color: night.signal < 35 ? PAL.warn : PAL.phosphor,
  });

  text(ctx, 'POWER', 164, y, { size: 6, color: PAL.grey });
  meter(ctx, 202, y + 1, 92, 5, night.power / 100, {
    color: night.power < 20 ? PAL.warn : PAL.amber,
  });

  text(ctx, `NIGHT ${Math.round(nightProgress(night) * 100)}%`, 352, y, {
    size: 6,
    color: PAL.grey,
    align: 'right',
  });
}

function drawTicker() {
  const line = night.ticker[0] || '';
  rect(ctx, 0, 280, W, 20, '#0d0b09');
  text(ctx, line.slice(0, 62), 10, 286, { size: 7, color: '#8a9c8c' });
}

function drawOverlay() {
  if (night.mode === 'ON_AIR') return;
  const r = report(night);
  const won = night.mode === 'WON';
  rect(ctx, 0, 0, W, H, 'rgba(5,7,10,0.86)');

  text(ctx, won ? 'DAWN' : 'OFF AIR', W / 2, 92, {
    size: 22,
    color: won ? PAL.phosphor : PAL.warn,
    align: 'center',
  });
  text(ctx, r.verdict, W / 2, 124, { size: 9, color: PAL.white, align: 'center' });
  // The grade is the score. Surviving is the floor; holding the window is the job.
  text(ctx, r.grade, W / 2, 150, {
    size: 18,
    color: won ? PAL.phosphor : PAL.warn,
    align: 'center',
  });
  text(ctx, r.gradeLine, W / 2, 166, { size: 7, color: PAL.grey, align: 'center' });
  text(
    ctx,
    `static missed ${r.failures}   ·   warnings ${r.warnings}   ·   in band ${r.inBand}%`,
    W / 2,
    180,
    { size: 7, color: PAL.grey, align: 'center' }
  );
  text(ctx, 'PRESS R TO WORK THE NIGHT AGAIN', W / 2, 198, {
    size: 9,
    color: PAL.amber,
    align: 'center',
  });
}

/* -------------------------------------------------------------------- loop */

let last = performance.now();

function frame(now) {
  let dt = now - last;
  last = now;
  dt = Math.min(dt, 48); // a backgrounded tab must not fast-forward the night

  tick(night, dt);
  render(now);
  window.__deadAir = night;

  // A held boost key must survive the tick clearing it on empty power.
  if (held.has('boost') && night.power > 0) setBoost(night, true);

  requestAnimationFrame(frame);
}

resize();
requestAnimationFrame(frame);
