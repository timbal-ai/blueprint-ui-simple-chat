export interface PlanRow {
  id: string;
  label: string;
  detail?: string;
  prior?: number;
  /** One quantity per column, with at most two decimal places. */
  values: readonly number[];
}

export type Grid = string[][];

/** Allocate remainder cents to the earliest periods; never lose the row total. */
export function adjustPeriods(values: number[], operation: "up" | "down" | "copy" | "spread") {
  const cents = Math.round(sum(values) * 100);
  const base = Math.trunc(cents / values.length);
  const remainder = cents - base * values.length;
  return values.map((v, i) => {
    if (operation === "spread") return (base + (i < Math.abs(remainder) ? Math.sign(remainder) : 0)) / 100;
    if (operation === "copy") return values[0];
    return Math.round((Math.round(v * 100) * (operation === "up" ? 105 : 95)) / 100) / 100;
  });
}

export function quantity(text: string) {
  const value = text.trim().replace(",", ".");
  if (!value) return 0;
  if (!/^[+-]?(?:\d{1,10}(?:\.\d{0,2})?|\.\d{1,2})$/.test(value)) return NaN;
  return Number(value);
}

export function sum(values: readonly number[]) {
  return values.reduce((n, value) => n + Math.round(value * 100), 0) / 100;
}

/** One transaction, including blank cells. Never clip a pasted rectangle. */
export function pasteBlock(grid: Grid, row: number, column: number, text: string) {
  const block = text
    .replace(/\r\n?/g, "\n")
    .replace(/\n$/, "")
    .split("\n")
    .map((line) => line.split("\t"));
  if (
    row < 0 ||
    column < 0 ||
    block.some((line, i) => !grid[row + i] || line.length !== block[0].length || line.length + column > grid[row + i].length)
  )
    return "outside";
  if (block.some((line) => line.some((value) => !Number.isFinite(quantity(value))))) return "invalid";
  const next = grid.slice();
  block.forEach((line, i) => {
    next[row + i] = grid[row + i].slice();
    next[row + i].splice(column, line.length, ...line.map((value) => String(quantity(value))));
  });
  return next;
}

export function destination(index: number, width: number, count: number, key: string, shift: boolean) {
  const step = shift ? -1 : 1;
  const moves: Record<string, number> = {
    Tab: step,
    Enter: width * step,
    ArrowUp: -width,
    ArrowDown: width,
    ArrowLeft: -1,
    ArrowRight: 1,
  };
  const next = index + moves[key];
  if (key === "Tab" && (next < 0 || next >= count)) return null;
  if (
    key.startsWith("Arrow") &&
    Math.abs(moves[key]) === 1 &&
    (key === "ArrowLeft" || key === "ArrowRight") &&
    Math.floor(next / width) !== Math.floor(index / width)
  )
    return index;
  return next >= 0 && next < count ? next : index;
}
