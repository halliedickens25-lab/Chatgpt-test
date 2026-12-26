/**
 * Flat pixel-art helpers for TIDEGLASS. No fake depth, no gradients,
 * no shadows. Every tile and sprite is axis-aligned blocks at phone size.
 *
 * Palette (restrained, high contrast for bright screens):
 *   abyss  #0b1e2d  void / background
 *   pool   #1e4a5a  shallow pool water
 *   glass  #7fd8c9  glass wall
 *   sand   #e8dcc3  gate frame / eel belly
 *   kelp   #2e7d6b  kelp accents
 *   coral  #e86a5e  Glass Eel
 *   foam   #f2f5ef  tide-keeper, gate light
 */

export const PALETTE = Object.freeze({
  abyss: '#0b1e2d',
  pool: '#1e4a5a',
  deep: '#0e2f42',
  glass: '#7fd8c9',
  sand: '#e8dcc3',
  kelp: '#2e7d6b',
  coral: '#e86a5e',
  foam: '#f2f5ef',
});

export function drawTile(ctx, tile, px, py, size) {
  const P = PALETTE;
  if (tile === 0) {
    // Glass wall: solid glass block with abyss cross-hatch.
    ctx.fillStyle = P.glass;
    ctx.fillRect(px, py, size, size);
    ctx.fillStyle = P.abyss;
    // cross-hatch: two diagonal-ish pixel bars
    ctx.fillRect(px + 2, py + 2, size - 4, 2);
    ctx.fillRect(px + 2, py + size - 4, size - 4, 2);
    ctx.fillRect(px + 2, py + 2, 2, size - 4);
    ctx.fillRect(px + size - 4, py + 2, 2, size - 4);
  } else if (tile === 1) {
    ctx.fillStyle = P.pool;
    ctx.fillRect(px, py, size, size);
    // kelp speck: one small block, deterministic per tile (no randomness)
    ctx.fillStyle = P.kelp;
    const inset = Math.floor(size * 0.3);
    ctx.fillRect(px + inset, py + inset, 3, 3);
  } else if (tile === 2) {
    // Tide-gate: foam light with sand frame.
    ctx.fillStyle = P.pool;
    ctx.fillRect(px, py, size, size);
    ctx.fillStyle = P.sand;
    ctx.fillRect(px, py, size, 3);
    ctx.fillRect(px, py + size - 3, size, 3);
    ctx.fillRect(px, py, 3, size);
    ctx.fillRect(px + size - 3, py, 3, size);
    ctx.fillStyle = P.foam;
    const c = Math.floor(size / 2);
    ctx.fillRect(px + c - 3, py + c - 3, 6, 6);
  } else if (tile === 3) {
    // Deep water (flooded): darker pool with foam flecks.
    ctx.fillStyle = P.deep;
    ctx.fillRect(px, py, size, size);
    ctx.fillStyle = P.foam;
    ctx.fillRect(px + 3, py + 3, 2, 2);
    ctx.fillRect(px + size - 5, py + size - 5, 2, 2);
  }
}

export function drawKeeper(ctx, px, py, size) {
  const P = PALETTE;
  const u = size / 8;
  // Hooded keeper: foam body, coral hood, abyss eyes. Flat blocks only.
  ctx.fillStyle = P.foam;
  ctx.fillRect(px + 2 * u, py + 3 * u, 4 * u, 4 * u);
  ctx.fillStyle = P.coral;
  ctx.fillRect(px + 2 * u, py + 1 * u, 4 * u, 2 * u);
  ctx.fillStyle = P.abyss;
  ctx.fillRect(px + 3 * u, py + 2 * u, 1 * u, 1 * u);
  ctx.fillRect(px + 4 * u, py + 2 * u, 1 * u, 1 * u);
}

export function drawEel(ctx, px, py, size, facing) {
  const P = PALETTE;
  const u = size / 8;
  // Elongated eel: coral back, sand belly, foam eye. Facing is cosmetic.
  ctx.fillStyle = P.coral;
  ctx.fillRect(px + 1 * u, py + 2 * u, 6 * u, 2 * u);
  ctx.fillStyle = P.sand;
  ctx.fillRect(px + 1 * u, py + 4 * u, 6 * u, 1 * u);
  ctx.fillStyle = P.foam;
  const eyeX = facing === 'left' ? px + 1 * u : px + 6 * u;
  ctx.fillRect(eyeX, py + 2 * u, 1 * u, 1 * u);
  // Tail flick
  ctx.fillStyle = P.coral;
  const tailX = facing === 'left' ? px + 6 * u : px + 1 * u;
  ctx.fillRect(tailX, py + 1 * u, 1 * u, 1 * u);
}
