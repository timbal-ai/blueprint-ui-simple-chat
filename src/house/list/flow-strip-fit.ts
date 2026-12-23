/** The narrowest a step may be as a card of the row: its title still fits in two lines. */
export const STEP_MIN = 128;
/** The gap between two cards of the row. */
export const STEP_GAP = 8;

/**
 * How many steps stand in a row of this width: all of them, else in two rows
 * as even as they come (the longer first: nine is five over four), else in
 * three (three by three). `null` when even three rows leave a card narrower
 * than `STEP_MIN`, or would be a single column: the steps are then a numbered
 * list, one a line. Never more columns than fit: a row of steps wraps, it does
 * not move sideways.
 */
export function flowColumns(count: number, width: number, min = STEP_MIN, gap = STEP_GAP): number | null {
  for (const rows of [1, 2, 3]) {
    const columns = Math.ceil(count / rows);
    if (columns < 2) return null;
    if (columns * min + (columns - 1) * gap <= width) return columns;
  }
  return null;
}
