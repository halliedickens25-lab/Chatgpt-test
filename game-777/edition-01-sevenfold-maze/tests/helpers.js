/** Test helpers. Authored rooms, so tests do not depend on the generator. */

/**
 * Builds a maze from ASCII rows. '#' is wall, anything else is floor.
 * Every row must be the same length.
 */
export function fromRows(rows) {
  const h = rows.length;
  const w = rows[0].length;
  const cells = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) {
    if (rows[y].length !== w) {
      throw new Error(`Row ${y} is ${rows[y].length} wide, expected ${w}`);
    }
    for (let x = 0; x < w; x++) {
      cells[y * w + x] = rows[y][x] === '#' ? 0 : 1;
    }
  }
  return {
    w,
    h,
    cells,
    isFloor(x, y) {
      if (x < 0 || y < 0 || x >= w || y >= h) return false;
      return cells[y * w + x] === 1;
    },
  };
}
