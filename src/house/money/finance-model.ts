import { addDays, daysBetween, calendarDay } from "@/house/format";
import { monthStart, shiftMonth } from "@/house/controls/calendar-days";
import { valid, total, trade, type Entry, type Due } from "./ledger";

export interface ExchangeQuote {
  id: string;
  from: number;
  to: number;
  fee: number;
  slippageBps?: number;
}
/** Compare net proceeds in the target asset; ties keep the provider's order. */
export function bestQuote(amount: number, routes: readonly ExchangeQuote[]) {
  const proceeds = (q: ExchangeQuote) => trade(amount, q.fee, q.from, q.to);
  return routes.reduce<ExchangeQuote | undefined>((best, q) => {
    const tolerance = q.slippageBps ?? 50;
    if (!valid(tolerance) || tolerance >= 10000 || !valid(q.fee) || !q.id || !valid(q.from) || !q.from || !valid(q.to) || !q.to)
      return best;
    return !best || proceeds(q) > proceeds(best) ? q : best;
  }, undefined);
}

/** Batch future earnings without moving them before their clearing date. */
export function payoutDays(rows: readonly Due[], cadence: string, weekday: number) {
  const dates = new Map<string, number>();
  for (const r of rows) {
    const date =
      cadence === "monthly"
        ? addDays(shiftMonth(monthStart(r.date), 1), -1)
        : cadence === "weekly"
          ? addDays(r.date, (weekday - calendarDay(r.date).getUTCDay() + 7) % 7)
          : r.date;
    dates.set(date, (dates.get(date) ?? 0) + r.amount);
  }
  return [...dates].sort(([a], [b]) => a.localeCompare(b)).map(([date, amount]) => ({ date, amount }));
}

export function noticeWindow(today: string, renewal: string, notice: number, offsets: readonly number[]) {
  const cutoff = addDays(renewal, -notice),
    left = daysBetween(today, cutoff);
  const choices = [...new Set(offsets.filter(valid))].sort((a, b) => b - a).map((n) => ({ n, date: addDays(cutoff, -n) }));
  if (left >= 0 && !choices.some((c) => c.date >= today)) choices.push({ n: left, date: today });
  return { cutoff, left, choices };
}
export function funding(amount: number, bps: number, balance: number) {
  if (![amount, bps, balance].every(valid)) return { fee: 0, cost: 0, max: 0, ready: false };
  const feeFor = (n: number) => Number((BigInt(n) * BigInt(bps) + 5000n) / 10000n);
  const fee = feeFor(amount),
    cost = amount + fee;
  const floor = Number((BigInt(balance) * 10000n) / (10000n + BigInt(bps)));
  const max = floor + 1 + feeFor(floor + 1) <= balance ? floor + 1 : floor;
  return { fee, cost, max, ready: amount > 0 && valid(cost) && cost <= balance };
}
export function flowTotals(items: readonly Entry[]) {
  const incoming = total(items.filter((r) => r.amount > 0)),
    outgoing = -total(items.filter((r) => r.amount < 0)) || 0;
  return { incoming, outgoing, net: incoming - outgoing };
}
