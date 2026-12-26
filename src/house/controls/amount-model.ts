import { useLayoutEffect, useRef } from "react";

import { num } from "@/house/format";
import { words } from "@/house/locale";
import { keepsTypedDot, readTypedDot } from "@/lib/typed-decimal";

export interface AmountCurrency {
  code: string;
  name: string;
  symbol: string;
}

const symbols = { USD: "$", EUR: "€", GBP: "£", CAD: "$", JPY: "¥", INR: "₹" };
export const currencies: AmountCurrency[] = Object.entries(symbols).map(([code, symbol]) => ({
  code, symbol, name: words.inputs.currencies[code as keyof typeof symbols],
}));

const decimal = num(1.1, 1)[1];

/** Editing keeps a sign, a trailing separator or zero, and a decimal typed as a
 * dot until the field is left (`@/lib/typed-decimal`; `before` is what the field
 * showed). The external value is in major units (not cents), with null distinct
 * from zero: a sign alone is not an amount yet. */
export function editAmount(text: string, digits: number, before = text) {
  const read = readTypedDot(text, before, decimal, digits);
  const sign = /^\D*[-\u2212]/.test(read) ? "-" : "";
  const [whole, ...fraction] = digits || read !== text ? read.split(decimal) : [read];
  const integer = whole.replace(/\D/g, "").replace(/^0+(?=\d)/, "").slice(0, 12);
  if (!integer && !(digits && fraction.length)) return { text: sign, value: null };
  const cents = fraction.join("").replace(/\D/g, "").slice(0, digits);
  const amount = Number(`${integer || "0"}.${cents}`);
  return {
    text: sign + num(Number(integer)) + (digits && fraction.length ? (read !== text && keepsTypedDot(digits) ? "." : decimal) + cents : ""),
    value: sign && amount ? -amount : amount,
  };
}

export function displayAmount(value: number | null, digits: number) {
  if (value === null || !Number.isFinite(value)) return "";
  const [integer, fraction = ""] = num(value, digits).split(decimal);
  return digits ? `${integer}${decimal}${fraction.padEnd(digits, "0")}` : integer;
}

/** Map the caret through the insertion/removal of grouping separators: from
 * `position` in the text as typed to its place in the text to show. */
export function amountCaret(typed: string, position: number, next: string, before = typed) {
  if (position === typed.length) return next.length;
  const meaningful = (char: string) => char === decimal || /\d/.test(char);
  let remaining = Array.from(readTypedDot(typed, before, decimal).slice(position)).filter(meaningful).length;
  const after = readTypedDot(next, next, decimal);
  let cursor = after.length;
  while (cursor && remaining) if (meaningful(after[--cursor])) remaining--;
  return cursor;
}

/** Keep the sign and all significant figures on one line. The unscaled
 * measurement stays independent of the displayed font size. */
export function useAmountFit(text: string, field: boolean) {
  const box = useRef<HTMLDivElement>(null);
  const ruler = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const container = box.current;
    const measure = ruler.current;
    if (!container || !measure) return;
    const fit = () => {
      const nominal = field ? 28 : 48;
      // Centred, the symbol and the room that mirrors it keep their size while the figures shrink.
      const sides = field ? 0 : Array.from(measure.children).reduce((sum, side) => sum + side.getBoundingClientRect().width + parseFloat(getComputedStyle(measure).columnGap), 0);
      const factor = (container.clientWidth - 8 - sides) / Math.max(1, measure.getBoundingClientRect().width - sides);
      const size = Math.max(16, Math.min(nominal, Math.floor(nominal * factor * 2) / 2));
      container.style.setProperty("--amount-size", `${size}px`);
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(container);
    observer.observe(measure);
    return () => observer.disconnect();
  }, [text, field]);
  return { box, ruler };
}
