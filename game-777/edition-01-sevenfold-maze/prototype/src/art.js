/**
 * Palette and drawing primitives.
 *
 * Deliberately austere: four values of grey-violet, one bone highlight, one
 * brass accent, one ember threat, one echo cyan. Restricting the palette is what
 * makes 16px tiles read on a phone in daylight.
 */

export const PALETTE = {
  ink: '#08070c',
  void: '#0d0b14',
  wall: '#1d1a26',
  wallLit: '#2c2738',
  floor: '#211d2b',
  floorLit: '#332c41',
  floorEdge: '#161320',
  bone: '#e9e3d3',
  brass: '#c9a227',
  ember: '#e4572e',
  echo: '#57c8c8',
  dim: '#5c5470',
};

export function fillTile(ctx, x, y, size, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x * size, y * size, size, size);
}

/** A chunky pixel square with a lighter top-left lip, for readable depth. */
export function drawBlock(ctx, px, py, size, body, lip) {
  ctx.fillStyle = body;
  ctx.fillRect(px, py, size, size);
  if (lip) {
    ctx.fillStyle = lip;
    ctx.fillRect(px, py, size, 1);
    ctx.fillRect(px, py, 1, size);
  }
}

export function drawDiamond(ctx, cx, cy, r, color) {
  ctx.fillStyle = color;
  for (let i = -r; i <= r; i++) {
    const w = r - Math.abs(i);
    ctx.fillRect(cx - w, cy + i, w * 2 + 1, 1);
  }
}

export function drawRing(ctx, cx, cy, r, color, thickness = 1) {
  ctx.strokeStyle = color;
  ctx.lineWidth = thickness;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();
}

/** Corner brackets, used for the enemy telegraph so it reads as "intent". */
export function drawBrackets(ctx, cx, cy, size, color) {
  const h = size / 2;
  const arm = Math.max(2, Math.round(size / 4));
  ctx.strokeStyle = color;
  ctx.lineWidth = 1;
  const corners = [
    [-h, -h, 1, 1],
    [h, -h, -1, 1],
    [-h, h, 1, -1],
    [h, h, -1, -1],
  ];
  for (const [ox, oy, sx, sy] of corners) {
    ctx.beginPath();
    ctx.moveTo(cx + ox + sx * arm, cy + oy);
    ctx.lineTo(cx + ox, cy + oy);
    ctx.lineTo(cx + ox, cy + oy + sy * arm);
    ctx.stroke();
  }
}

export function text(ctx, str, x, y, { size = 8, color = PALETTE.bone, align = 'left' } = {}) {
  ctx.font = `${size}px ui-monospace, SFMono-Regular, Menlo, monospace`;
  ctx.textAlign = align;
  ctx.textBaseline = 'top';
  ctx.fillStyle = color;
  ctx.fillText(str, x, y);
}

export function heart(ctx, x, y, filled) {
  const c = filled ? PALETTE.ember : PALETTE.dim;
  ctx.fillStyle = c;
  ctx.fillRect(x + 1, y + 1, 3, 1);
  ctx.fillRect(x + 5, y + 1, 3, 1);
  ctx.fillRect(x, y + 2, 9, 3);
  ctx.fillRect(x + 1, y + 5, 7, 1);
  ctx.fillRect(x + 2, y + 6, 5, 1);
  ctx.fillRect(x + 3, y + 7, 3, 1);
  ctx.fillRect(x + 4, y + 8, 1, 1);
}
