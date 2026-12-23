import { addDays } from "@/house/format";

/** Amounts are integer minor units throughout. Dates are YYYY-MM-DD. */
export interface Account {
  label: string;
  currency?: string;
  className?: string;
}
export interface Item {
  id: string;
  label: string;
}
export interface Entry extends Item {
  amount: number;
}
export interface Due extends Entry {
  date: string;
}
export interface Card extends Item {
  lastFour: string;
}
export type Action<T> = (value: T) => void | Promise<void>;
export type Write = () => void | Promise<void>;
export const valid = (n: number) => Number.isSafeInteger(n) && n >= 0;
export const total = (rows: readonly { amount: number }[]) => rows.reduce((sum, r) => sum + r.amount, 0);
export const cardName = (card: Card) => `${card.label} •••• ${/^\d{4}$/.test(card.lastFour) ? card.lastFour : "—"}`;

/** Reject ambiguous grouping or excess precision rather than truncating. */
export function parseUnits(raw: string, digits = 0) {
  const [left, right = ""] = raw.split(/[.,]/);
  if (!/^\d+(?:[.,]\d+)?$/.test(raw) || right.length > digits) return null;
  const n = Number(left + right.padEnd(digits, "0"));
  return valid(n) ? n : null;
}
export function unitText(n: number, digits: number) {
  const text = String(n).padStart(digits + 1, "0");
  return digits ? `${text.slice(0, -digits)}.${text.slice(-digits)}` : text;
}
export function trade(amount: number, fee: number, source: number, target: number) {
  if (![amount, fee, source, target].every(valid) || !source || amount <= fee) return 0;
  const out = Number((BigInt(amount - fee) * BigInt(target)) / BigInt(source));
  return valid(out) ? out : 0;
}
export type Category = "work" | "own";
export function classify(rows: readonly Entry[], choices: ReadonlyMap<string, Category>) {
  const work = total(rows.filter((r) => choices.get(r.id) === "work"));
  const own = total(rows.filter((r) => choices.get(r.id) === "own"));
  const pending = rows.filter((r) => !choices.has(r.id));
  return {
    work,
    own,
    pending: total(pending),
    ready: !!rows.length && !pending.length && rows.every((r) => valid(r.amount)) && valid(work + own),
  };
}
export function runway(cash: number, burn: number, cost: number) {
  const months = (rate: number) => (cash === 0 ? 0 : rate ? cash / rate : Infinity);
  const base = months(burn),
    scenario = months(burn + cost);
  return { base, scenario, lost: base === scenario ? 0 : base - scenario };
}
export interface OrderLine extends Item {
  ordered: number;
  received: number;
  billed: number;
  unitPrice: number;
}
export function matchLine(line: OrderLine) {
  const { ordered, received, billed, unitPrice } = line;
  const units = Math.min(ordered, received, billed);
  const release = units * unitPrice,
    hold = (billed - units) * unitPrice;
  return { units, release, hold, ready: [ordered, received, billed, unitPrice, release, hold].every(valid) && release > 0 };
}
export interface Installment extends Due {
  paid: boolean;
}
export function windowFor(rows: readonly Installment[], id: string, today: string) {
  const i = rows.findIndex((r) => r.id === id && !r.paid);
  if (i < 0) return null;
  const after = i ? addDays(rows[i - 1].date, 1) : today;
  return { min: after > today ? after : today, max: rows[i + 1] ? addDays(rows[i + 1].date, -1) : undefined };
}
/** Largest remainders win odd cents, ties in contract order. Shares in basis points. */
export function allocate(amount: number, shares: readonly number[], denominator = 10000) {
  const sum = shares.reduce((a, b) => a + b, 0);
  if (!valid(denominator) || !denominator || !valid(amount) || !shares.every((x) => valid(x) && x <= denominator) || !valid(sum)) return null;
  const scale = BigInt(denominator);
  const parts = shares.map((x) => BigInt(amount) * BigInt(x));
  const amounts = parts.map((x) => Number(x / scale));
  const assigned = Number((BigInt(amount) * BigInt(sum) + scale / 2n) / scale);
  if (!valid(assigned)) return null;
  const rest = assigned - amounts.reduce((a, b) => a + b, 0);
  parts
    .map((x, i) => ({ i, rem: Number(x % scale) }))
    .sort((a, b) => b.rem - a.rem)
    .slice(0, rest)
    .forEach(({ i }) => amounts[i]++);
  return { amounts, left: amount - assigned, sum, ready: amount > 0 && sum === denominator };
}
export function credit(open: number, billed: number, unitPrice: number, units: number) {
  const amount = unitPrice * units;
  return [open, billed, unitPrice, units, amount].every(valid) && units <= billed && amount > 0 && amount <= open ? amount : null;
}
export function trueUp(members: readonly { ending: boolean }[], commitment: number, months: number, price: number) {
  const active = members.filter((m) => !m.ending).length;
  const extra = Math.max(0, active - commitment);
  const amount = extra * months * price;
  return { active, extra, amount, ready: [commitment, months, price, amount].every(valid) && months <= 12 && amount > 0 };
}
