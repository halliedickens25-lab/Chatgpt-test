export const BANK_RULE = Object.freeze({
  id: 'cushion-bank',
  name: 'Clockwise Cushion',
  oneSentence: 'From a diamond cushion, a roll into a rail banks two squares clockwise when both squares are open.',
});

export const BANK_PADS = Object.freeze([
  Object.freeze({ x: 3, y: 3 }),
  Object.freeze({ x: 5, y: 8 }),
  Object.freeze({ x: 7, y: 1 }),
  Object.freeze({ x: 1, y: 2 }),
]);

export const CLOCKWISE = Object.freeze({
  up: 'right',
  right: 'down',
  down: 'left',
  left: 'up',
});

export function isBankPad(point) {
  return BANK_PADS.some((pad) => pad.x === point.x && pad.y === point.y);
}

// Called for a rail collision; null means the roll remains blocked.
export function resolveCushionBank({ direction, onBankPad, railBlocked, twoSquaresOpen }) {
  if (!Object.hasOwn(CLOCKWISE, direction)) return null;
  if (!onBankPad || !railBlocked || !twoSquaresOpen) return null;
  return CLOCKWISE[direction];
}
