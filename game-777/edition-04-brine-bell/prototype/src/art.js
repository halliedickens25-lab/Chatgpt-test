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

function drawWall(ctx, ox, oy, x, y, bellLit = false) {
  px(ctx, ox, oy, 0, 0, 16, 16, PALETTE.slate);
  px(ctx, ox, oy, 0, 7, 16, 1, PALETTE.void);
  px(ctx, ox, oy, 0, 15, 16, 1, PALETTE.void);
  const shift = (x + y) % 2 === 0 ? 7 : 4;
  px(ctx, ox, oy, shift, 0, 1, 7, PALETTE.void);
  px(ctx, ox, oy, (shift + 8) % 16, 8, 1, 7, PALETTE.void);
  const hi = bellLit ? PALETTE.brass : PALETTE.slateHi;
  px(ctx, ox, oy, 2, 2, 2, 1, hi);
  px(ctx, ox, oy, 11, 10, 2, 1, hi);
  if (bellLit) {
    px(ctx, ox, oy, 0, 0, 16, 1, PALETTE.brassDark);
  }
}

function drawSalt(ctx, ox, oy, x, y, visited, damp, chalked) {
  px(ctx, ox, oy, 0, 0, 16, 16, PALETTE.salt);
  px(ctx, ox, oy, 15, 0, 1, 16, PALETTE.saltDot);
  px(ctx, ox, oy, 0, 15, 16, 1, PALETTE.saltDot);
  const h = (x * 13 + y * 29) & 7;
  px(ctx, ox, oy, 2 + h, 3, 1, 1, PALETTE.saltDot);
  px(ctx, ox, oy, 11 - h, 11, 1, 1, PALETTE.saltDot);

  // Persistent chalk marks from an earlier run ("the maze remembers")
  if (chalked) {
    px(ctx, ox, oy, 3, 13, 2, 1, PALETTE.saltDot);
    px(ctx, ox, oy, 6, 10, 2, 1, PALETTE.saltDot);
    px(ctx, ox, oy, 9, 7, 2, 1, PALETTE.saltDot);
    px(ctx, ox, oy, 3, 12, 2, 1, PALETTE.foam);
    px(ctx, ox, oy, 6, 9, 2, 1, PALETTE.foam);
    px(ctx, ox, oy, 9, 6, 2, 1, PALETTE.foam);
  }

  // Wet footprints dragged off brine onto dry salt
  if (damp) {
    px(ctx, ox, oy, 4, 9, 3, 3, PALETTE.brine);
    px(ctx, ox, oy, 9, 4, 3, 3, PALETTE.brine);
    px(ctx, ox, oy, 5, 10, 1, 1, PALETTE.brineHi);
    px(ctx, ox, oy, 10, 5, 1, 1, PALETTE.brineHi);
  } else if (visited) {
    px(ctx, ox, oy, 5, 10, 2, 2, PALETTE.saltDot);
    px(ctx, ox, oy, 9, 6, 2, 2, PALETTE.saltDot);
  }
}

function drawDeathCairn(ctx, ox, oy) {
  // Subtle flat rust X marking where the previous attempt fell
  px(ctx, ox, oy, 4, 4, 2, 2, PALETTE.rust);
  px(ctx, ox, oy, 10, 4, 2, 2, PALETTE.rust);
  px(ctx, ox, oy, 7, 7, 2, 2, PALETTE.rustDark);
  px(ctx, ox, oy, 4, 10, 2, 2, PALETTE.rust);
  px(ctx, ox, oy, 10, 10, 2, 2, PALETTE.rust);
}

function drawBrine(ctx, ox, oy, x, y, tick) {
  px(ctx, ox, oy, 0, 0, 16, 16, PALETTE.brine);
  px(ctx, ox, oy, 0, 0, 16, 1, PALETTE.slate);
  px(ctx, ox, oy, 0, 15, 16, 1, PALETTE.slate);
  const phase = (Math.floor(tick / 28) + x + y) % 3;
  const shift = phase === 1 ? 1 : phase === 2 ? -1 : 0;
  px(ctx, ox, oy, 3 + shift, 4, 4, 1, PALETTE.brineHi);
  px(ctx, ox, oy, 9 - shift, 8, 4, 1, PALETTE.brineHi);
  px(ctx, ox, oy, 4 + shift, 12, 3, 1, PALETTE.foam);
}

function drawExit(ctx, ox, oy, unlocked, tick) {
  if (unlocked) {
    px(ctx, ox, oy, 0, 0, 16, 16, PALETTE.slate);
    px(ctx, ox, oy, 2, 1, 12, 15, PALETTE.void);
    const pulse = Math.floor(tick / 20) % 2 === 0;
    px(ctx, ox, oy, 4, 3, 8, 12, pulse ? PALETTE.foam : PALETTE.brass);
    px(ctx, ox, oy, 7, 5, 2, 2, PALETTE.void);
    px(ctx, ox, oy, 6, 7, 4, 2, PALETTE.void);
    px(ctx, ox, oy, 5, 9, 6, 1, PALETTE.void);
  } else {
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

function drawPin(ctx, ox, oy, tick, isBell = false) {
  const bob = Math.floor(tick / 24) % 2;
  if (isBell) {
    // Larger hanging brass Brine Bell centerpiece in Depth 05
    px(ctx, ox, oy, 3, 12, 10, 2, PALETTE.void);
    px(ctx, ox, oy, 7, 1, 2, 3, PALETTE.brassDark);
    px(ctx, ox, oy, 5, 3 + bob, 6, 2, PALETTE.brass);
    px(ctx, ox, oy, 4, 5 + bob, 8, 5, PALETTE.brass);
    px(ctx, ox, oy, 3, 9 + bob, 10, 2, PALETTE.brassDark);
    px(ctx, ox, oy, 6, 4 + bob, 2, 4, PALETTE.foam);
    px(ctx, ox, oy, 7, 11 + bob, 2, 2, PALETTE.foam);
    return;
  }
  px(ctx, ox, oy, 4, 11, 8, 2, PALETTE.void);
  px(ctx, ox, oy, 5, 10, 6, 2, PALETTE.brassDark);
  px(ctx, ox, oy, 7, 4 + bob, 2, 7 - bob, PALETTE.brass);
  px(ctx, ox, oy, 5, 2 + bob, 6, 3, PALETTE.brass);
  px(ctx, ox, oy, 6, 3 + bob, 4, 1, PALETTE.foam);
}

function drawPlayer(ctx, ox, oy, wetBoots) {
  px(ctx, ox, oy, 4, 12, 8, 2, PALETTE.void);
  px(ctx, ox, oy, 4, 7, 8, 5, PALETTE.void);
  // Boots turn bright brine-blue when soaked
  const bootColor = wetBoots ? PALETTE.brineHi : PALETTE.slateHi;
  px(ctx, ox, oy, 5, 11, 2, 2, bootColor);
  px(ctx, ox, oy, 9, 11, 2, 2, bootColor);
  if (wetBoots) {
    px(ctx, ox, oy, 2, 11, 1, 2, PALETTE.foam);
    px(ctx, ox, oy, 13, 12, 1, 2, PALETTE.brineHi);
  }
  px(ctx, ox, oy, 5, 3, 6, 4, PALETTE.foam);
  px(ctx, ox, oy, 4, 4, 8, 2, PALETTE.foam);
  px(ctx, ox, oy, 6, 5, 1, 1, PALETTE.void);
  px(ctx, ox, oy, 9, 5, 1, 1, PALETTE.void);
  px(ctx, ox, oy, 11, 6, 3, 4, PALETTE.brass);
  px(ctx, ox, oy, 11, 9, 3, 1, PALETTE.brassDark);
  px(ctx, ox, oy, 12, 5, 1, 1, PALETTE.foam);
}

function drawDredger(ctx, ox, oy, facing, armed, tick) {
  const twitch = Math.floor(tick / 16) % 2;
  px(ctx, ox, oy, 3, 12, 10, 2, PALETTE.void);
  px(ctx, ox, oy, 2, 6, 12, 6, PALETTE.rustDark);
  px(ctx, ox, oy, 3, 4, 10, 7, PALETTE.rust);
  px(ctx, ox, oy, 1, 9 + twitch, 2, 3, PALETTE.void);
  px(ctx, ox, oy, 13, 10 - twitch, 2, 3, PALETTE.void);
  px(ctx, ox, oy, 4, 7, 8, 1, PALETTE.void);
  if (facing === 'up') {
    px(ctx, ox, oy, 7, 1, 2, 4, PALETTE.foam);
  } else if (facing === 'down') {
    px(ctx, ox, oy, 7, 8, 2, 4, PALETTE.foam);
  } else if (facing === 'left') {
    px(ctx, ox, oy, 2, 6, 4, 2, PALETTE.foam);
  } else {
    px(ctx, ox, oy, 10, 6, 4, 2, PALETTE.foam);
  }
  if (armed) {
    px(ctx, ox, oy, 5, 1, 2, 2, PALETTE.foam);
    px(ctx, ox, oy, 9, 1, 2, 2, PALETTE.rust);
  }
}

function drawTelegraph(ctx, ox, oy) {
  px(ctx, ox, oy, 2, 2, 3, 1, PALETTE.rust);
  px(ctx, ox, oy, 2, 2, 1, 3, PALETTE.rust);
  px(ctx, ox, oy, 11, 2, 3, 1, PALETTE.rust);
  px(ctx, ox, oy, 13, 2, 1, 3, PALETTE.rust);
  px(ctx, ox, oy, 2, 13, 3, 1, PALETTE.rust);
  px(ctx, ox, oy, 2, 11, 1, 3, PALETTE.rust);
  px(ctx, ox, oy, 11, 13, 3, 1, PALETTE.rust);
  px(ctx, ox, oy, 13, 11, 1, 3, PALETTE.rust);
  px(ctx, ox, oy, 7, 7, 2, 2, PALETTE.rust);
}

function drawRipple(ctx, roomPx, rippleAt, age, color) {
  if (!rippleAt || age > 24) return;
  const r = Math.floor(age * 0.9) + 4;
  const cx = rippleAt.x * TILE_PX + 8;
  const cy = rippleAt.y * TILE_PX + 8;
  ctx.fillStyle = color;
  const left = Math.max(0, cx - r);
  const top = Math.max(0, cy - r);
  const right = Math.min(roomPx, cx + r);
  const bottom = Math.min(roomPx, cy + r);
  ctx.fillRect(left, top, right - left, 1);
  ctx.fillRect(left, bottom - 1, right - left, 1);
  ctx.fillRect(left, top, 1, bottom - top);
  ctx.fillRect(right - 1, top, 1, bottom - top);
}

function drawToothBurst(ctx, ox, oy) {
  px(ctx, ox, oy, 6, 4, 4, 5, PALETTE.foam);
  px(ctx, ox, oy, 7, 9, 2, 3, PALETTE.foam);
  px(ctx, ox, oy, 4, 6, 1, 1, PALETTE.brass);
  px(ctx, ox, oy, 11, 6, 1, 1, PALETTE.brass);
}

export function renderGame(ctx, state, intent, options = {}) {
  const tick = options.tick || 0;
  const rippleAge = options.rippleAge ?? 99;
  const { room } = state;
  const visitedSet = new Set(state.visited);
  const dampSet = new Set(state.dampTiles || []);
  const chalkSet = new Set((state.memory && state.memory.chalk) || []);

  ctx.imageSmoothingEnabled = false;
  ctx.fillStyle = PALETTE.void;
  ctx.fillRect(0, 0, room.width * TILE_PX, room.height * TILE_PX);

  const bellLit = Boolean(room.isEnding && state.pinPulled);
  for (let y = 0; y < room.height; y++) {
    for (let x = 0; x < room.width; x++) {
      const ox = x * TILE_PX;
      const oy = y * TILE_PX;
      const key = `${x},${y}`;
      const t = room.tiles[y][x];
      if (t === TILE.WALL) {
        drawWall(ctx, ox, oy, x, y, bellLit);
      } else if (t === TILE.BRINE) {
        drawBrine(ctx, ox, oy, x, y, tick);
      } else if (t === TILE.EXIT) {
        drawExit(ctx, ox, oy, state.pinPulled, tick);
      } else {
        drawSalt(ctx, ox, oy, x, y, visitedSet.has(key), dampSet.has(key), chalkSet.has(key));
      }
    }
  }

  // Previous-run fall cairn (if retrying a chamber where you fell)
  if (state.memory && state.memory.deathAt) {
    drawDeathCairn(ctx, state.memory.deathAt.x * TILE_PX, state.memory.deathAt.y * TILE_PX);
  }

  if (intent && state.status === 'playing' && !intent.blocked && intent.armed) {
    drawTelegraph(ctx, intent.x * TILE_PX, intent.y * TILE_PX);
  }

  if (!state.pinPulled) {
    drawPin(ctx, room.pin.x * TILE_PX, room.pin.y * TILE_PX, tick, Boolean(room.isEnding));
  }

  if (state.lastEvent.toothAt && rippleAge < 30) {
    drawToothBurst(ctx, state.lastEvent.toothAt.x * TILE_PX, state.lastEvent.toothAt.y * TILE_PX);
  }

  if (state.lastEvent.rippleAt && rippleAge < 24) {
    const color = state.lastEvent.nodeId ? PALETTE.brass : PALETTE.foam;
    drawRipple(ctx, room.width * TILE_PX, state.lastEvent.rippleAt, rippleAge, color);
  }

  const playerTile = room.tiles[state.player.y]?.[state.player.x];
  // Brass hush brackets around player while Toll of the Dry Boot silences steps
  if (state.silentGrace > 0 && state.status === 'playing') {
    const px0 = state.player.x * TILE_PX;
    const py0 = state.player.y * TILE_PX;
    px(ctx, px0, py0, 0, 0, 3, 1, PALETTE.brass);
    px(ctx, px0, py0, 0, 0, 1, 3, PALETTE.brass);
    px(ctx, px0, py0, 13, 0, 3, 1, PALETTE.brass);
    px(ctx, px0, py0, 15, 0, 1, 3, PALETTE.brass);
    px(ctx, px0, py0, 0, 15, 3, 1, PALETTE.brass);
    px(ctx, px0, py0, 0, 13, 1, 3, PALETTE.brass);
    px(ctx, px0, py0, 13, 15, 3, 1, PALETTE.brass);
    px(ctx, px0, py0, 15, 13, 1, 3, PALETTE.brass);
  }
  drawPlayer(
    ctx,
    state.player.x * TILE_PX,
    state.player.y * TILE_PX,
    playerTile === TILE.BRINE || state.wetTurns > 0
  );

  drawDredger(
    ctx,
    state.dredger.x * TILE_PX,
    state.dredger.y * TILE_PX,
    state.dredger.facing,
    state.echo === 1 || state.wetTurns > 0 || state.dredger.lastStride >= 2 || playerTile === TILE.BRINE,
    tick
  );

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
