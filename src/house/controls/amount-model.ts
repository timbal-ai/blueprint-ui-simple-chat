import { useLayoutEffect, useRef } from "react";

import { num } from "@/house/format";
import { words } from "@/house/locale";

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

/** Editing keeps a trailing separator or zero. The external value is in
 * major units (not cents), with null distinct from zero. */
export function editAmount(text: string, digits: number) {
  const [whole, ...fraction] = digits ? text.split(decimal) : [text];
  const integer = whole.replace(/\D/g, "").replace(/^0+(?=\d)/, "").slice(0, 12);
  if (!integer && !fraction.length) return { text: "", value: null };
  const cents = fraction.join("").replace(/\D/g, "").slice(0, digits);
  return {
    text: num(Number(integer)) + (fraction.length ? decimal + cents : ""),
    value: Number(`${integer || "0"}.${cents}`),
  };
}

export function displayAmount(value: number | null, digits: number) {
  if (value === null || !Number.isFinite(value)) return "";
  const [integer, fraction = ""] = num(value, digits).split(decimal);
  return digits ? `${integer}${decimal}${fraction.padEnd(digits, "0")}` : integer;
}

/** Map the caret through the insertion/removal of grouping separators. */
export function amountCaret(before: string, position: number, after: string) {
  if (position === before.length) return after.length;
  const meaningful = (char: string) => char === decimal || /\d/.test(char);
  let remaining = Array.from(before.slice(position)).filter(meaningful).length;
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
      const factor = (container.clientWidth - 8) / Math.max(1, measure.getBoundingClientRect().width);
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
