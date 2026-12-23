import { addDays, weekday } from "@/house/format";

// Column-major order: seven weekdays per hour or calendar week.
export const weekdays = Array.from({ length: 7 }, (_, i) => weekday(addDays("1970-01-05", i)));

export function heatLevel(value: number, max: number) {
  return value > 0 && max > 0 ? Math.min(4, Math.ceil((4 * value) / max)) : 0;
}

export function gridMove(key: string, at: number | null, count: number) {
  if (!key.startsWith("Arrow")) return undefined;
  if (at === null) return key === "ArrowUp" || key === "ArrowLeft" ? count - 1 : 0;
  switch (key) {
    case "ArrowUp":
      return at % 7 ? at - 1 : at;
    case "ArrowDown":
      return at % 7 < 6 ? at + 1 : at;
    case "ArrowRight":
      return at + 7 < count ? at + 7 : at;
    case "ArrowLeft":
      return at >= 7 ? at - 7 : at;
  }
}

export function gridSpace(width: number, columns: number, totals: boolean) {
  const left = 34;
  const top = totals ? 32 : 22;
  const step = Math.max(1, width - left - (totals ? 30 : 0)) / columns;
  const row = 26;
  const x = (col: number) => left + col * step;
  const y = (day: number) => top + day * row;
  const pick = (px: number, py: number) => {
    const col = Math.max(0, Math.min(columns - 1, Math.floor((px - left) / step)));
    const day = Math.max(0, Math.min(6, Math.floor((py - top) / row)));
    return col * 7 + day;
  };
  return { step, row, x, y, pick, height: y(7) + (totals ? 20 : 0) };
}
