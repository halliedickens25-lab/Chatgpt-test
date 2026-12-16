/**
 * Crisp 16x16 pixel-art renderer for BRINE BELL.
 * Restrained salt-mine palette, flat high-contrast sprites, zero fake depth.
 * Every tile and entity is legible at phone portrait widths (320px+).
 */
import { TILE } from './room.js';

export const TILE_PX = 16;

export const PALETTE = {
  void: '#0e1b24',
  slate: '#2b4152',
  slateHi: '#3d586c', // brick mortar highlight within slate hue
  salt: '#dcd5c1',
  saltDot: '#c4bba3', // tiny flat grit speck on salt
  brine: '#2d6c92',
  brineHi: '#5998bd', // flat ripple bars
  foam: '#f4f1e6',
  brass: '#e3a83b',
  brassDark: '#9d6a1a',
  rust: '#c84336',
  rustDark: '#7d241c',
};

function px(ctx, ox, oy, x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(ox + x, oy + y, w, h);
}

function drawWall(ctx, ox, oy, x, y) {
  px(ctx, ox, oy, 0, 0, 16, 16, PALETTE.slate);
  // Crisp flat masonry lines (no bevel / no fake 3D extrusion)
  px(ctx, ox, oy, 0, 7, 16, 1, PALETTE.void);
  px(ctx, ox, oy, 0, 15, 16, 1, PALETTE.void);
  const shift = (x + y) % 2 === 0 ? 7 : 4;
  px(ctx, ox, oy, shift, 0, 1, 7, PALETTE.void);
  px(ctx, ox, oy, (shift + 8) % 16, 8, 1, 7, PALETTE.void);
  // Subtle salt crust flecks
  px(ctx, ox, oy, 2, 2, 2, 1, PALETTE.slateHi);
  px(ctx, ox, oy, 11, 10, 2, 1, PALETTE.slateHi);
}

function drawSalt(ctx, ox, oy, x, y, visited) {
  px(ctx, ox, oy, 0, 0, 16, 16, PALETTE.salt);
  // Faint 1px grid edge keeps tile counting effortless on mobile
  px(ctx, ox, oy, 15, 0, 1, 16, PALETTE.saltDot);
  px(ctx, ox, oy, 0, 15, 16, 1, PALETTE.saltDot);
  // Deterministic flat mineral specks
  const h = (x * 13 + y * 29) & 7;
  px(ctx, ox, oy, 2 + h, 3, 1, 1, PALETTE.saltDot);
  px(ctx, ox, oy, 11 - h, 11, 1, 1, PALETTE.saltDot);
  if (visited) {
    // Subtle chalky boot-marks where the player already walked
    px(ctx, ox, oy, 5, 10, 2, 2, PALETTE.saltDot);
    px(ctx, ox, oy, 9, 6, 2, 2, PALETTE.saltDot);
  }
}

function drawBrine(ctx, ox, oy, x, y, tick) {
  px(ctx, ox, oy, 0, 0, 16, 16, PALETTE.brine);
  // Thin edge rim so puddles read cleanly beside dry salt
  px(ctx, ox, oy, 0, 0, 16, 1, PALETTE.slate);
  px(ctx, ox, oy, 0, 15, 16, 1, PALETTE.slate);
  // Gentle horizontal wave bars (slow discrete shift, no smooth blur)
  const phase = (Math.floor(tick / 28) + x + y) % 3;
  const shift = phase === 1 ? 1 : phase === 2 ? -1 : 0;
  px(ctx, ox, oy, 3 + shift, 4, 4, 1, PALETTE.brineHi);
  px(ctx, ox, oy, 9 - shift, 8, 4, 1, PALETTE.brineHi);
  px(ctx, ox, oy, 4 + shift, 12, 3, 1, PALETTE.foam);
}

function drawExit(ctx, ox, oy, unlocked, tick) {
  if (unlocked) {
    // Open bright foam sluice doorway
    px(ctx, ox, oy, 0, 0, 16, 16, PALETTE.slate);
    px(ctx, ox, oy, 2, 1, 12, 15, PALETTE.void);
    const pulse = Math.floor(tick / 20) % 2 === 0;
    px(ctx, ox, oy, 4, 3, 8, 12, pulse ? PALETTE.foam : PALETTE.brass);
    // Up chevron pointing out
    px(ctx, ox, oy, 7, 5, 2, 2, PALETTE.void);
    px(ctx, ox, oy, 6, 7, 4, 2, PALETTE.void);
    px(ctx, ox, oy, 5, 9, 6, 1, PALETTE.void);
  } else {
    // Locked brass sluice gate
    px(ctx, ox, oy, 0, 0, 16, 16, PALETTE.slate);
    px(ctx, ox, oy, 2, 2, 12, 14, PALETTE.void);
    for (let bx = 3; bx <= 11; bx += 3) {
      px(ctx, ox, oy, bx, 2, 2, 14, PALETTE.brass);
    }
    px(ctx, ox, oy, 2, 7, 12, 2, PALETTE.brassDark);
    px(ctx, ox, oy, 6, 6, 4, 4, PALETTE.brass);
    px(ctx, ox, oy, 7, 7, 2, 2, PALETTE.void);
  }
}

function drawPin(ctx, ox, oy, tick) {
  const bob = Math.floor(tick / 24) % 2;
  // Brass sluice pin on floor plate
  px(ctx, ox, oy, 4, 11, 8, 2, PALETTE.void);
  px(ctx, ox, oy, 5, 10, 6, 2, PALETTE.brassDark);
  // Upright latch ring
  px(ctx, ox, oy, 7, 4 + bob, 2, 7 - bob, PALETTE.brass);
  px(ctx, ox, oy, 5, 2 + bob, 6, 3, PALETTE.brass);
  px(ctx, ox, oy, 6, 3 + bob, 4, 1, PALETTE.foam);
}

function drawPlayer(ctx, ox, oy, onBrine) {
  // Crisp silhouette with foam lamp hood + brass bell
  px(ctx, ox, oy, 4, 12, 8, 2, PALETTE.void); // flat shadow bar
  // Cloak / boots
  px(ctx, ox, oy, 4, 7, 8, 5, PALETTE.void);
  px(ctx, ox, oy, 5, 11, 2, 2, onBrine ? PALETTE.foam : PALETTE.slateHi);
  px(ctx, ox, oy, 9, 11, 2, 2, onBrine ? PALETTE.foam : PALETTE.slateHi);
  // Bright foam miner hood
  px(ctx, ox, oy, 5, 3, 6, 4, PALETTE.foam);
  px(ctx, ox, oy, 4, 4, 8, 2, PALETTE.foam);
  // Eyes facing camera
  px(ctx, ox, oy, 6, 5, 1, 1, PALETTE.void);
  px(ctx, ox, oy, 9, 5, 1, 1, PALETTE.void);
  // Brass depth-bell carried on side
  px(ctx, ox, oy, 11, 6, 3, 4, PALETTE.brass);
  px(ctx, ox, oy, 11, 9, 3, 1, PALETTE.brassDark);
  px(ctx, ox, oy, 12, 5, 1, 1, PALETTE.foam);
}

function drawDredger(ctx, ox, oy, facing, doubleStep, tick) {
  const twitch = Math.floor(tick / 16) % 2;
  // Blind salt-crawler: crimson shell + pale listening horn
  px(ctx, ox, oy, 3, 12, 10, 2, PALETTE.void);
  px(ctx, ox, oy, 2, 6, 12, 6, PALETTE.rustDark);
  px(ctx, ox, oy, 3, 4, 10, 7, PALETTE.rust);
  // Claws
  px(ctx, ox, oy, 1, 9 + twitch, 2, 3, PALETTE.void);
  px(ctx, ox, oy, 13, 10 - twitch, 2, 3, PALETTE.void);
  // No eyes — flat horizontal brass/foam ear-slit plate
  px(ctx, ox, oy, 4, 7, 8, 1, PALETTE.void);
  // White acoustic horn facing the axis it heard
  if (facing === 'up') {
    px(ctx, ox, oy, 7, 1, 2, 4, PALETTE.foam);
  } else if (facing === 'down') {
    px(ctx, ox, oy, 7, 8, 2, 4, PALETTE.foam);
  } else if (facing === 'left') {
    px(ctx, ox, oy, 2, 6, 4, 2, PALETTE.foam);
  } else {
    px(ctx, ox, oy, 10, 6, 4, 2, PALETTE.foam);
  }
  // Danger stride pips above shell (1 = dry pace, 2 = splashed sprint!)
  if (doubleStep) {
    px(ctx, ox, oy, 5, 1, 2, 2, PALETTE.foam);
    px(ctx, ox, oy, 9, 1, 2, 2, PALETTE.rust);
  }
}

function drawTelegraph(ctx, ox, oy, intent) {
  if (!intent || intent.blocked) return;
  const cx = ox + 7;
  const cy = oy + 7;
  // Flat corner frame indicating the exact tile the blind Dredger steps into next
  px(ctx, ox, oy, 2, 2, 3, 1, PALETTE.rust);
  px(ctx, ox, oy, 2, 2, 1, 3, PALETTE.rust);
  px(ctx, ox, oy, 11, 2, 3, 1, PALETTE.rust);
  px(ctx, ox, oy, 13, 2, 1, 3, PALETTE.rust);
  px(ctx, ox, oy, 2, 13, 3, 1, PALETTE.rust);
  px(ctx, ox, oy, 2, 11, 1, 3, PALETTE.rust);
  px(ctx, ox, oy, 11, 13, 3, 1, PALETTE.rust);
  px(ctx, ox, oy, 13, 11, 1, 3, PALETTE.rust);
  px(ctx, ox, oy, cx - ox, cy - oy, 2, 2, PALETTE.rust);
}

function drawRipple(ctx, roomPx, rippleAt, age) {
  if (!rippleAt || age > 24) return;
  const r = Math.floor(age * 0.9) + 4;
  const cx = rippleAt.x * TILE_PX + 8;
  const cy = rippleAt.y * TILE_PX + 8;
  ctx.fillStyle = PALETTE.foam;
  // Crisp square pixel ring (no anti-aliased circle blur)
  const left = Math.max(0, cx - r);
  const top = Math.max(0, cy - r);
  const right = Math.min(roomPx, cx + r);
  const bottom = Math.min(roomPx, cy + r);
  ctx.fillRect(left, top, right - left, 1);
  ctx.fillRect(left, bottom - 1, right - left, 1);
  ctx.fillRect(left, top, 1, bottom - top);
  ctx.fillRect(right - 1, top, 1, bottom - top);
}

/**
 * Renders the full 9x9 chamber onto a 144x144 offscreen canvas surface
 * (or directly onto a canvas sized width*16 x height*16).
 */
export function renderGame(ctx, state, intent, options = {}) {
  const tick = options.tick || 0;
  const rippleAge = options.rippleAge ?? 99;
  const { room } = state;
  const visitedSet = new Set(state.visited);

  ctx.imageSmoothingEnabled = false;
  ctx.fillStyle = PALETTE.void;
  ctx.fillRect(0, 0, room.width * TILE_PX, room.height * TILE_PX);

  for (let y = 0; y < room.height; y++) {
    for (let x = 0; x < room.width; x++) {
      const ox = x * TILE_PX;
      const oy = y * TILE_PX;
      const t = room.tiles[y][x];
      if (t === TILE.WALL) {
        drawWall(ctx, ox, oy, x, y);
      } else if (t === TILE.BRINE) {
        drawBrine(ctx, ox, oy, x, y, tick);
      } else if (t === TILE.EXIT) {
        drawExit(ctx, ox, oy, state.pinPulled, tick);
      } else {
        drawSalt(ctx, ox, oy, x, y, visitedSet.has(`${x},${y}`));
      }
    }
  }

  // Telegraph next Dredger move before entities draw (brighter when echo === 1)
  if (intent && state.status === 'playing' && !intent.blocked && intent.armed) {
    drawTelegraph(ctx, intent.x * TILE_PX, intent.y * TILE_PX, intent);
  }

  // Pin if not yet pulled
  if (!state.pinPulled) {
    drawPin(ctx, room.pin.x * TILE_PX, room.pin.y * TILE_PX, tick);
  }

  // Splash or pin ring
  if (state.lastEvent.rippleAt && rippleAge < 24) {
    drawRipple(ctx, room.width * TILE_PX, state.lastEvent.rippleAt, rippleAge);
  }

  // Player & Dredger
  const playerTile = room.tiles[state.player.y]?.[state.player.x];
  drawPlayer(ctx, state.player.x * TILE_PX, state.player.y * TILE_PX, playerTile === TILE.BRINE);

  drawDredger(
    ctx,
    state.dredger.x * TILE_PX,
    state.dredger.y * TILE_PX,
    state.dredger.facing,
    state.echo === 1 || state.dredger.lastStride >= 2 || playerTile === TILE.BRINE,
    tick
  );

  // Brief flat warning flash when caught
  if (state.status === 'caught') {
    const ox = state.player.x * TILE_PX;
    const oy = state.player.y * TILE_PX;
    px(ctx, ox, oy, 0, 0, 16, 16, PALETTE.rust);
    px(ctx, ox, oy, 3, 3, 2, 2, PALETTE.foam);
    px(ctx, ox, oy, 11, 3, 2, 2, PALETTE.foam);
    px(ctx, ox, oy, 5, 5, 6, 6, PALETTE.foam);
    px(ctx, ox, oy, 3, 11, 2, 2, PALETTE.foam);
    px(ctx, ox, oy, 11, 11, 2, 2, PALETTE.foam);
  }
}
