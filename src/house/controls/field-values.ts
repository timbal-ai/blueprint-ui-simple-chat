import { num } from "@/house/format";
import { words } from "@/house/locale";
import { safeHref } from "@/lib/safe-url";

export const separator = num(1.1, 1)[1];
export function decimalValue(raw: string) {
  const text = raw.trim().replace(",", ".");
  return /^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(text) && Number.isFinite(+text) ? +text : null;
}

export type KeyLayout = "decimal" | "phone" | "pin";
export function keypadEdit(value: string, key: string, layout: KeyLayout, digits = 2, decimal = separator) {
  if (key === "Backspace") return value.slice(0, -1);
  if (key === "Delete") return "";
  if (layout === "phone" && key === "+" && !value) return "+";
  if (layout === "decimal") {
    const fraction = value.split(decimal)[1];
    if (key === "." || key === ",") return digits && fraction === undefined ? (value || "0") + decimal : value;
    if (fraction !== undefined && fraction.length >= digits) return value;
    if (value === "0" && /^\d$/.test(key)) return key;
  }
  return /^\d$/.test(key) ? value + key : value;
}

export function stepValue(value: number, delta: number, min: number, max: number) {
  return Math.max(min, Math.min(max, Number((value + delta).toPrecision(15))));
}

/** Base units are the source of truth. Changing display units never writes a rounded amount. */
export interface MeasureUnit { label: string; factor: number }
export function unitText(base: number, unit: MeasureUnit) {
  const amount = base / unit.factor;
  return num(amount, Math.abs(amount) >= 1 || !amount ? 2 : 4);
}

/** Seconds. Bare numbers are minutes, two colon-separated fields are hours and minutes. */
export function parseDuration(raw: string): number | null {
  const text = raw.trim().toLowerCase();
  if (!text || text.length > 64) return null;
  const clock = /^(\d+):([0-5]?\d)(?::([0-5]?\d))?$/.exec(text);
  const parts = /^(?:(\d+(?:[.,]\d+)?)\s*h\s*)?(?:(\d+(?:[.,]\d+)?)(?:\s*m\s*|$))?(?:(\d+)\s*s)?$/.exec(text);
  if (!clock && !parts) return null;
  const [, h, m, s] = clock ?? parts!;
  const seconds = Math.round((decimalValue(h ?? "") ?? 0) * 3600 + (decimalValue(m ?? "") ?? 0) * 60 + Number(s ?? 0));
  return Number.isSafeInteger(seconds) ? seconds : null;
}

export function durationText(seconds: number, long = false) {
  const { units, suffix } = words.parts.fields.duration;
  return [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60]
    .flatMap((v, i) => v || (!seconds && i === 2)
      ? [long ? `${num(v)} ${units[i]}${v === 1 ? "" : "s"}` : `${v}${suffix[i]}`] : []).join(" ");
}

export function webAddress(raw: string) {
  const input = raw.trim();
  if (!input || /[\s\\]/.test(input) || !safeHref(input) || input.startsWith("/")) return null;
  try {
    const url = new URL(/^https?:\/\//i.test(input) ? input : `https://${input}`);
    if (!/^https?:$/.test(url.protocol) || url.username || url.password || !safeHref(url.href)) return null;
    if (!url.hostname.includes(".") || url.hostname.split(".").some(part => !/^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/i.test(part))) return null;
    return url;
  } catch {
    return null;
  }
}
