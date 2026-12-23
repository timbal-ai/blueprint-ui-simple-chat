import { minorCurrency } from "@/house/format";
import { allocate, valid } from "./ledger";

const sum = (parts: readonly number[]) => parts.reduce((a, b) => a + b, 0);
const rounded = (n: bigint, d: bigint) => Number((n + d / 2n) / d);
const charge = (amount: number, bps: number, scale = 10000) =>
  rounded(BigInt(amount) * BigInt(bps), BigInt(scale));

export function splitExpense(amount: number, weights: readonly number[], exact = false) {
  const assigned = sum(weights);
  if (!valid(amount) || !valid(assigned) || !weights.every(valid)) return null;
  const amounts = exact || !assigned ? weights : allocate(amount, weights, assigned)!.amounts;
  const left = amount - sum(amounts);
  return { amounts, left, ready: amount > 0 && left === 0 };
}

export interface InvoiceLine {
  label: string; quantity: number; price: number; taxBps: number;
}

/** Discount once, distribute odd cents in line order, then round tax per line. */
export function invoiceTotal(lines: readonly InvoiceLine[], discountBps: number) {
  if (!lines.length || !valid(discountBps) || discountBps > 10000 || lines.some(l =>
    ![l.quantity, l.price, l.taxBps].every(valid) || !l.quantity || l.taxBps > 10000)) return null;
  const amounts = lines.map(l => l.price * l.quantity);
  const subtotal = sum(amounts);
  if (!valid(subtotal)) return null;
  const discount = charge(subtotal, discountBps);
  const offsets = allocate(discount, amounts, subtotal || 1)!.amounts;
  const rows = lines.map((line, i) => {
    const net = amounts[i] - offsets[i];
    const tax = charge(net, line.taxBps);
    return { ...line, discount: offsets[i], tax, total: net + tax };
  });
  const tax = sum(rows.map(r => r.tax));
  const total = subtotal - discount + tax;
  return valid(total) ? { rows, subtotal, discount, tax, total } : null;
}

/** Rate is quoted in major units. Invert the ratio, not a rounded display rate. */
export function convert(amount: number, base: string, quote: string, rate: number, reverse = false) {
  if (!valid(amount) || !Number.isFinite(rate) || rate <= 0) return null;
  const [mantissa, exponent] = String(rate).split("e");
  const places = (mantissa.split(".")[1]?.length ?? 0) - Number(exponent ?? 0);
  const a = BigInt(mantissa.replace(".", "")) * BigInt(minorCurrency(quote).unit) * 10n ** BigInt(Math.max(0, -places));
  const b = BigInt(minorCurrency(base).unit) * 10n ** BigInt(Math.max(0, places));
  const result = rounded(BigInt(amount) * (reverse ? b : a), reverse ? a : b);
  return valid(result) ? result : null;
}

export function amortize(principal: number, annualBps: number, months: number) {
  if (![principal, annualBps, months].every(valid) || !months || months > 1200 || annualBps > 10000) return null;
  const rate = annualBps / 120000;
  const payment = Math.round(rate ? principal * rate / -Math.expm1(-months * Math.log1p(rate)) : principal / months);
  let balance = principal;
  const rows = [];
  for (let month = 1; month <= months && balance; month++) {
    const interest = charge(balance, annualBps, 120000);
    const paid = month === months ? balance : Math.min(balance, Math.max(0, payment - interest));
    balance -= paid;
    rows.push({ month, paid, interest, payment: interest + paid, balance });
  }
  const interest = sum(rows.map(r => r.interest));
  return valid(principal + interest) ? { rows, payment, interest, total: principal + interest } : null;
}

export interface Bracket { through: number | null; bps: number }
export function taxDue(income: number, withheld: number, deduction: number, brackets: readonly Bracket[]) {
  if (![income, withheld, deduction].every(valid) || brackets.at(-1)?.through !== null) return null;
  const taxable = Math.max(0, income - deduction);
  let floor = 0;
  const rows = [];
  for (const [i, { through, bps }] of brackets.entries()) {
    if (!valid(bps) || bps > 10000 || (through === null ? i !== brackets.length - 1 : !valid(through) || through <= floor)) return null;
    const amount = Math.max(0, Math.min(taxable, through ?? taxable) - floor);
    if (amount) rows.push({ floor, amount, bps, tax: charge(amount, bps) });
    floor = through ?? taxable;
  }
  const total = sum(rows.map(r => r.tax));
  return { rows, taxable, total, due: total - withheld, effective: income ? total / income : 0, marginal: (rows.at(-1)?.bps ?? 0) / 10000 };
}
