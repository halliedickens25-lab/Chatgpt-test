/**
 * CRT palette and primitives.
 *
 * Presentation only: this module is the one place allowed to be non-deterministic
 * (frame noise). Game logic lives in station.js / audience.js / programs.js and
 * must never import from here.
 */

export const PAL = {
  room: '#0a0908',
  bezel: '#1a1714',
  bezelHi: '#2b2521',
  glass: '#0d1512',
  phosphor: '#8ce0a8',
  phosphorDim: '#3f6b50',
  amber: '#e0b352',
  warn: '#e0684b',
  white: '#e8f0e4',
  grey: '#6b6b62',
  ink: '#05070a',
};

export function rect(ctx, x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
}

export function strokeRect(ctx, x, y, w, h, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = 1;
  ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
}

export function text(ctx, str, x, y, { size = 8, color = PAL.phosphor, align = 'left', alpha = 1 } = {}) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.font = `${size}px ui-monospace, SFMono-Regular, Menlo, monospace`;
  ctx.textAlign = align;
  ctx.textBaseline = 'top';
  ctx.fillStyle = color;
  ctx.fillText(str, x, y);
  ctx.restore();
}

/** Horizontal meter with an optional safe band drawn behind it. */
export function meter(ctx, x, y, w, h, value, { band = null, color = PAL.phosphor, bg = '#12100e' } = {}) {
  rect(ctx, x, y, w, h, bg);
  if (band) {
    const bx = x + w * band.low;
    const bw = w * (band.high - band.low);
    rect(ctx, bx, y, bw, h, '#1d2b20');
    rect(ctx, bx, y, 1, h, PAL.phosphorDim);
    rect(ctx, bx + bw - 1, y, 1, h, PAL.phosphorDim);
  }
  rect(ctx, x, y, Math.max(0, Math.min(1, value)) * w, h, color);
  strokeRect(ctx, x, y, w, h, '#262119');
}

/** Horizontal scanlines, drawn over the glass. */
export function scanlines(ctx, x, y, w, h, alpha = 0.18) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = '#000';
  for (let yy = y; yy < y + h; yy += 3) ctx.fillRect(x, yy, w, 1);
  ctx.restore();
}

/** Television snow. `amount` 0..1. */
export function noise(ctx, x, y, w, h, amount) {
  if (amount <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = Math.min(0.55, amount * 0.55);
  ctx.fillStyle = '#cfe8d4';
  const dots = Math.floor(w * h * 0.09 * amount);
  for (let i = 0; i < dots; i++) {
    ctx.fillRect(x + Math.random() * w, y + Math.random() * h, 1, 1);
  }
  ctx.restore();
}

/** A slow horizontal tear, like a tracking error. */
export function tear(ctx, x, y, w, h, strength, time) {
  if (strength <= 0.02) return;
  const bandY = y + ((time * 0.07) % h);
  ctx.save();
  ctx.globalAlpha = 0.5 * strength;
  ctx.fillStyle = '#3d5a46';
  ctx.fillRect(x, bandY, w, 2 + strength * 4);
  ctx.globalAlpha = 0.25 * strength;
  ctx.fillRect(x, bandY + 3, w, 1);
  ctx.restore();
}

/* --------------------------------------------------------- channel pictures */

/** Per-channel scenery. Deliberately crude: it is a 1970s local station. */
export function picture(ctx, x, y, w, h, channelIndex, title, time) {
  if (channelIndex === 0) return western(ctx, x, y, w, h, title, time);
  if (channelIndex === 1) return nature(ctx, x, y, w, h, title, time);
  return studio(ctx, x, y, w, h, title, time);
}

function western(ctx, x, y, w, h, title, time) {
  // Sky, sun, mesa, cactus.
  rect(ctx, x, y, w, h, '#2a1a10');
  rect(ctx, x, y, w, h * 0.55, '#3a2416');
  const sun = Math.floor((time / 40) % w);
  ctx.fillStyle = '#c9702a';
  ctx.beginPath();
  ctx.arc(x + w * 0.2 + (sun % 8), y + h * 0.35, 9, 0, Math.PI * 2);
  ctx.fill();
  rect(ctx, x, y + h * 0.62, w, h * 0.38, '#1d1209');
  rect(ctx, x + w * 0.55, y + h * 0.5, w * 0.28, h * 0.14, '#241608');
  const cactusX = x + w * 0.12 + Math.sin(time / 900) * 2;
  rect(ctx, cactusX, y + h * 0.44, 3, h * 0.2, '#2f3a22');
  rect(ctx, cactusX - 4, y + h * 0.5, 4, 2, '#2f3a22');
  rect(ctx, cactusX + 3, y + h * 0.54, 4, 2, '#2f3a22');
  text(ctx, title, x + w - 5, y + h - 12, { size: 7, color: '#c9702a', align: 'right', alpha: 0.9 });
}

function nature(ctx, x, y, w, h, title, time) {
  rect(ctx, x, y, w, h, '#0f1a12');
  const glow = 0.5 + Math.sin(time / 1400) * 0.12;
  ctx.save();
  ctx.globalAlpha = glow;
  ctx.fillStyle = '#8ca88f';
  ctx.beginPath();
  ctx.arc(x + w * 0.72, y + h * 0.3, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  rect(ctx, x, y + h * 0.66, w, h * 0.34, '#0a1410');
  for (let i = 0; i < 7; i++) {
    const tx = x + ((i * 53) % w);
    const th = 8 + ((i * 37) % 14);
    rect(ctx, tx, y + h * 0.66 - th, 2, th, '#16281c');
  }
  // Something moving through the grass, occasionally.
  const gx = x + ((time * 0.02) % (w + 20)) - 10;
  rect(ctx, gx, y + h * 0.62, 3, 2, '#24382a');
  text(ctx, title, x + w - 5, y + h - 12, { size: 7, color: '#4f8f6b', align: 'right', alpha: 0.9 });
}

function studio(ctx, x, y, w, h, title, time) {
  rect(ctx, x, y, w, h, '#151222');
  for (let i = 0; i < 6; i++) {
    const bw = w / 6;
    rect(ctx, x + i * bw, y, bw, h, i % 2 === 0 ? '#191529' : '#1e1930');
  }
  // A price tag that flashes too fast to read.
  if (Math.floor(time / 320) % 2 === 0) {
    rect(ctx, x + w * 0.3, y + h * 0.3, w * 0.4, h * 0.28, '#b8a6d9');
    text(ctx, '£', x + w * 0.5, y + h * 0.36, { size: 16, color: '#151222', align: 'center' });
  }
  // Static bar at the bottom, like a channel ident.
  const bar = (time * 0.15) % w;
  rect(ctx, x + bar, y + h - 8, 18, 4, '#b8a6d9');
  text(ctx, title, x + w - 5, y + h - 14, { size: 7, color: '#b8a6d9', align: 'right', alpha: 0.9 });
}

/** The thing in the static: a shape that resolves as the window closes. */
export function presence(ctx, cx, cy, progress, colour = '#dfe9dd') {
  const r = 6 + progress * 16;
  ctx.save();
  ctx.globalAlpha = 0.25 + progress * 0.65;
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 0.9;
  ctx.fillStyle = PAL.ink;
  const eye = 1 + progress * 2;
  ctx.fillRect(cx - r * 0.42, cy - r * 0.2, eye, eye);
  ctx.fillRect(cx + r * 0.28, cy - r * 0.2, eye, eye);
  ctx.fillRect(cx - r * 0.3, cy + r * 0.35, r * 0.6, Math.max(1, progress * 2));
  ctx.restore();
}
