import { addDays, calendarDay } from "@/house/format";
import { whole, type Named } from "./units";

/** Integer percentage of an amount in minor units. Round once on the total. */
function portion(amount: number, rate: number) {
  return Math.floor(amount / 100) * rate + Math.round(((amount % 100) * rate) / 100);
}

export interface Item extends Named {
  price: number;
  quantity: number;
}
export interface Shipping extends Named {
  price: number;
  arrives: string;
  carrier?: string;
}
export interface Coupon {
  code: string;
  percent: number;
}
export function bill(items: readonly Item[], shipping: number, coupon?: Coupon, basisPoints = 0) {
  const q = quote(items, shipping, coupon?.percent);
  const taxable = q.subtotal - q.savings;
  const tax = Math.floor(taxable / 10000) * basisPoints + Math.round(((taxable % 10000) * basisPoints) / 10000);
  const total = q.total + tax;
  return {
    ...q,
    basisPoints,
    tax,
    total,
    coupon,
    valid: q.valid && whole(basisPoints) && basisPoints <= 10000 && whole(total),
  };
}
export function quote(items: readonly Item[], shipping: number, discount = 0) {
  const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const savings = portion(subtotal, discount);
  const total = subtotal - savings + shipping;
  const valid =
    items.length > 0 &&
    items.every((i) => whole(i.price) && whole(i.quantity) && i.quantity > 0) &&
    whole(discount) &&
    discount <= 100 &&
    whole(shipping) &&
    whole(subtotal) &&
    whole(total);
  return { subtotal, savings, shipping, total, valid };
}

export function reservation(price: number, quantity: number, stock: number, percent: number) {
  const total = price * quantity;
  const now = portion(total, percent);
  const valid =
    whole(percent) &&
    percent > 0 &&
    percent <= 100 &&
    whole(price) &&
    whole(total) &&
    whole(stock) &&
    whole(quantity) &&
    quantity > 0 &&
    quantity <= stock;
  return { now, later: total - now, total, valid };
}

export interface Stage {
  date: string;
  percent: number;
}
export function markdown(price: number, steps: readonly Stage[], today: string) {
  const lines = steps.map((s, i) => {
    const prior = steps[i - 1];
    const error = steps.some((other, j) => i !== j && other.date === s.date)
      ? "duplicate"
      : s.date < today || (prior && s.date < prior.date)
        ? "order"
        : !whole(s.percent) || !s.percent || s.percent > 100
          ? "percent"
          : prior && s.percent <= prior.percent
            ? "lower"
            : undefined;
    return { ...s, error, price: error === "percent" ? NaN : portion(price, 100 - s.percent) } as const;
  });
  return { lines, valid: whole(price) && !!lines.length && lines.every((s) => !s.error) };
}

export interface Variant {
  id: string;
  color: string;
  size: string;
  price: number;
  locked?: boolean;
  stock?: number;
  contract?: string;
}
export function adjustPrices(variants: readonly Variant[], selected: readonly string[], delta: number) {
  const rows = variants.filter((v) => !v.locked && selected.includes(v.id));
  if (!delta || !Number.isSafeInteger(delta) || rows.some((v) => !whole(v.price + delta) || v.price + delta === 0))
    return {};
  return Object.fromEntries(rows.map((v) => [v.id, v.price + delta])) as Record<string, number>;
}

export function cutoffOptions(cutoff: string) {
  if (!clock.test(cutoff)) return [];
  const [h, m] = cutoff.split(":").map(Number);
  return [-5, 0, 5]
    .map((n) => h * 60 + m + n)
    .filter((n) => n >= 0 && n < 1440)
    .map((n) => [Math.floor(n / 60), n % 60].map((part) => String(part).padStart(2, "0")).join(":"));
}
export function matrix(variants: readonly Variant[]) {
  return { colors: [...new Set(variants.map((v) => v.color))], sizes: [...new Set(variants.map((v) => v.size))] };
}
export function reprice(variants: readonly Variant[], selected: readonly string[], price: number): Record<string, number> {
  if (!whole(price) || !price) return {};
  return Object.fromEntries(
    variants.filter((v) => !v.locked && selected.includes(v.id) && v.price !== price).map((v) => [v.id, price]),
  );
}

const weekend = (date: string) => [0, 6].includes(calendarDay(date).getUTCDay());
const clock = /^([01]\d|2[0-3]):[0-5]\d$/;

/** Warehouse-local wall times. Cutoff is exclusive. Transit counts weekdays after dispatch. */
export function promiseDates(date: string, time: string, cutoff: string, days: number, holidays: readonly string[] = []) {
  if (!clock.test(time) || !clock.test(cutoff) || !whole(days) || days > 365) return null;
  const closed = new Set(holidays);
  const reason = closed.has(date) ? "holiday" : weekend(date) ? "weekend" : time >= cutoff ? "late" : "same";
  let dispatch = reason === "same" ? date : addDays(date, 1);
  while (weekend(dispatch) || closed.has(dispatch)) dispatch = addDays(dispatch, 1);
  let arrival = dispatch;
  for (let remaining = days; remaining > 0;) {
    arrival = addDays(arrival, 1);
    if (!weekend(arrival) && !closed.has(arrival)) remaining--;
  }
  return { dispatch, arrival, reason } as const;
}

export interface Supplier extends Named {
  rating: number;
  minimum: number;
  days: number;
  price: number;
  freight: number;
}

export function compareQuotes(rows: readonly Supplier[], units: number) {
  const quotes = rows.map((row) => ({ ...row, total: row.price * units + row.freight }));
  const eligible = quotes.filter(
    (q) => whole(units) && units > 0 && units >= q.minimum && [q.total, q.price, q.days, q.minimum, q.freight].every(whole),
  );
  const best = Math.min(...eligible.map((q) => q.total));
  const fast = Math.min(...eligible.map((q) => q.days));
  const minimum = Math.min(...eligible.map((q) => q.minimum));
  return quotes.map((q) => ({
    ...q,
    eligible: eligible.includes(q),
    best: q.total === best && eligible.includes(q),
    fast: q.days === fast && eligible.includes(q),
    lowest: q.minimum === minimum && eligible.includes(q),
  }));
}

/** Graduated usage. Each ceiling is inclusive; the last is the plan limit. */
export interface Tier {
  through: number;
  price: number;
}
export function pricePlan(tiers: readonly Tier[], units: number, seats: number, seatPrice: number, annualDiscount: number) {
  let previous = 0;
  if (!tiers.length || ![units, seats, seatPrice, annualDiscount].every(whole) || !seats || annualDiscount > 100)
    return null;
  const lines = [];
  for (const { through, price } of tiers) {
    if (!whole(through) || through <= previous || !whole(price)) return null;
    const quantity = Math.max(0, Math.min(through, units) - previous);
    if (quantity) lines.push({ quantity, price, amount: quantity * price });
    previous = through;
  }
  const monthly = lines.reduce((sum, l) => sum + l.amount, seats * seatPrice);
  if (units > previous || !whole(monthly * 12)) return null;
  const savings = portion(monthly * 12, annualDiscount);
  return { lines, monthly, savings, yearly: monthly * 12 - savings };
}

export interface ReturnItem extends Item {
  unitTax: number;
  blocked?: string;
}
export function refundTotal(items: readonly ReturnItem[], selected: ReadonlyMap<string, number>) {
  const lines = items
    .filter((i) => selected.has(i.id))
    .map((i) => {
      const units = selected.get(i.id)!;
      return {
        id: i.id,
        units,
        amount: units * i.price,
        tax: units * i.unitTax,
        valid: !i.blocked && units > 0 && units <= i.quantity && [units, i.quantity, i.price, i.unitTax].every(whole),
      };
    });
  const subtotal = lines.reduce((n, l) => n + l.amount, 0);
  const tax = lines.reduce((n, l) => n + l.tax, 0);
  const total = subtotal + tax;
  return {
    lines,
    subtotal,
    tax,
    total,
    valid: total > 0 && whole(total) && lines.length === selected.size && lines.every((l) => l.valid),
  };
}
