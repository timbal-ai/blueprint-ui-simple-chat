/** Heights measured at rest, in CSS pixels. Decorative only; no microphone data. */
export const recordingEnvelope = [
  4, 6, 5, 14, 11, 17, 13, 9, 6, 6, 15, 6,
  20, 5, 12, 5, 9, 11, 15, 16, 11, 12, 4, 9,
  4, 19, 7, 17, 8, 5, 8, 12, 17, 11, 17, 6,
  5, 4, 15, 9, 18, 11, 10, 5, 7, 15, 9, 19,
  5, 12, 4, 10, 9, 17, 14, 13, 10, 4, 10, 7,
  19, 4, 17, 6, 5, 7, 13, 15, 13, 15, 7, 5,
] as const;

/** A fixed centre with four eight-point patterns on a 5 × 5 light grid. */
export const lights = Array.from({ length: 25 }, (_, index) => {
  const column = index % 5 - 2;
  const row = Math.floor(index / 5) - 2;
  const x = Math.abs(column);
  const y = Math.abs(row);
  return {
    cx: 8 + column * 3.4,
    cy: 8 + row * 3.4,
    centre: !x && !y,
    phases: [x + y === 2, x === y, Math.max(x, y) === 1, !x || !y],
  };
});
