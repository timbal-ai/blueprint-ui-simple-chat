export interface Named {
  id: string;
  label: string;
}
export type Quantities = Record<string, number>;
export type DatedStock = Named & { due?: string; location?: string; date: string; units: number };
export type Distribution =
  | { mode: "transfer"; rows: readonly Named[]; amounts: Quantities }
  | { mode: "orders"; rows: readonly DatedStock[]; priority?: string }
  | { mode: "lots"; rows: readonly DatedStock[]; today: string; held: readonly string[] };

export const whole = (n: number) => Number.isSafeInteger(n) && n >= 0;

/** Fixed requests keep the deficit visible. Automatic requests consume the same
 * running balance, in stable date order. A lot is usable through its expiry day. */
export function distribute(total: number, plan: Distribution) {
  let left = total;
  const priority = plan.mode === "orders" ? plan.priority : undefined;
  const rows =
    plan.mode === "transfer"
      ? plan.rows
      : [...plan.rows].sort((a, b) => Number(b.id === priority) - Number(a.id === priority) || a.date.localeCompare(b.date));
  const lines = rows.map((row) => {
    const dated = "date" in row ? (row as DatedStock) : undefined;
    const expired = plan.mode === "lots" && !!dated && dated.date < plan.today;
    const held = plan.mode === "lots" && plan.held.includes(row.id);
    const capacity = dated?.units ?? total;
    const request = plan.mode === "transfer" ? (plan.amounts[row.id] ?? 0) : held || expired ? 0 : Math.min(left, capacity);
    const units = whole(request) ? request : 0;
    left -= units;
    return {
      ...row,
      date: dated?.date,
      capacity,
      expired,
      held,
      units,
      remaining: capacity - units,
      invalid: !whole(request) || !whole(capacity),
    };
  });
  const used = total - left;
  const split = Object.fromEntries(lines.filter((l) => l.units).map((l) => [l.id, l.units]));
  const valid =
    whole(total) &&
    used > 0 &&
    left >= 0 &&
    (plan.mode !== "lots" || left === 0) &&
    !lines.some((l) => l.invalid) &&
    new Set(rows.map((r) => r.id)).size === rows.length;
  return { lines, split, used, left, valid };
}

export interface Part extends Named {
  each: number;
  stock: number;
}
export function assemble(parts: readonly Part[]) {
  const valid = parts.length > 0 && parts.every((p) => whole(p.stock) && whole(p.each) && p.each > 0);
  const count = valid ? Math.min(...parts.map((p) => Math.floor(p.stock / p.each))) : 0;
  return {
    valid,
    count,
    lines: parts.map((p) => {
      const left = p.stock - count * p.each;
      return { ...p, left, need: Math.max(0, p.each - left) };
    }),
  };
}

export interface Carton extends Named {
  limit: number;
  dimensions?: string;
}
export interface ParcelItem extends Named {
  grams: number;
  box: string;
}
export function loads(boxes: readonly Carton[], items: readonly ParcelItem[]) {
  const lines = boxes.map((box) => {
    const contents = items.filter((item) => item.box === box.id);
    const weight = contents.reduce((sum, item) => sum + item.grams, 0);
    return { ...box, contents, weight, left: box.limit - weight };
  });
  const valid =
    items.length > 0 &&
    items.every((i) => whole(i.grams) && i.grams > 0 && boxes.some((b) => b.id === i.box)) &&
    lines.every((b) => whole(b.limit) && b.limit > 0 && b.left >= 0);
  return { lines, valid };
}

export interface Stop extends Named {
  bay: string;
  /** Grid coordinates starting at zero. */
  aisle: number;
  shelf: number;
  units: number;
}
export function pickSummary(stops: readonly Stop[], counts: Quantities) {
  const lines = stops.map((stop) => {
    const count = counts[stop.id];
    const recorded = whole(count) && count <= stop.units;
    return { ...stop, recorded, count, short: recorded ? stop.units - count : 0 };
  });
  return {
    lines,
    next: lines.find((s) => !s.recorded),
    short: lines.reduce((sum, line) => sum + line.short, 0),
    picked: lines.reduce((sum, line) => sum + (line.recorded ? line.count : 0), 0),
  };
}
