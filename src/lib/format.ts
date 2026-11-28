/**
 * The locale every number and date in the app is written in. One product, one
 * locale: change it here and both follow.
 */
export const LOCALE = "en";

const compact = new Intl.NumberFormat(LOCALE, { notation: "compact", maximumFractionDigits: 1 });
const integer = new Intl.NumberFormat(LOCALE, { maximumFractionDigits: 0 });
const usd = new Intl.NumberFormat(LOCALE, { style: "currency", currency: "USD", maximumFractionDigits: 0 });
const usdCents = new Intl.NumberFormat(LOCALE, { style: "currency", currency: "USD", minimumFractionDigits: 2 });

export const formatCompact = (value: number) => compact.format(value);
export const formatInteger = (value: number) => integer.format(value);
/** "12.4%" from 12.4: the value is already in percentage points. */
export const formatPercent = (value: number, digits = 1) => `${value.toFixed(digits)}%`;
/** "4.80s" from 4800: the value is in milliseconds. */
export const formatSeconds = (ms: number) => `${(ms / 1000).toFixed(ms < 10_000 ? 2 : 1)}s`;
/** Axis form: "5s", "7.5s". A tick is never rounded to a value it does not sit on. */
export const formatSecondsTick = (ms: number) => `${Number((ms / 1000).toFixed(1))}s`;
/** Whole dollars from $100 up, cents below; pass `cents` to keep a column on one precision. */
export const formatUsd = (value: number, cents = Math.abs(value) < 100) => (cents ? usdCents : usd).format(value);

/** "+12.4%" / "−3.1%" with a real minus sign, so the column of deltas aligns. */
export function formatSigned(value: number, suffix: string, digits = 1) {
  const sign = value > 0 ? "+" : value < 0 ? "−" : "";
  return `${sign}${Math.abs(value).toFixed(digits)}${suffix}`;
}
