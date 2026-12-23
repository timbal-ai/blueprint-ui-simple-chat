import type { Period } from "@/house/time/period";

export interface StreamEvent {
  id: string;
  /** Business identity, repeated on retry. */
  key: string;
  at: string;
}
export type Retention = "first" | "last";

/** Ties use arrival order. Preview only; the server enforces the selected policy. */
export function previewEvents(events: readonly StreamEvent[], retain: Retention) {
  const ordered = [...events].sort((a,b) => Date.parse(a.at) - Date.parse(b.at));
  const winner = new Map<string, string>();
  for (const event of ordered) {
    if (retain === "last" || !winner.has(event.key)) winner.set(event.key, event.id);
  }
  return ordered.map(event => ({ ...event, keep: event.id === winner.get(event.key) }));
}

export interface VendorStamp { id: string; raw: string }
export type DateOrder = "dmy" | "mdy" | "ymd";
export interface RepairedStamp extends VendorStamp { iso: string }

/** Vendor wall time, without a zone. Do not invent a UTC offset or allow JS date rollover. */
export function parseStamp(raw: string, order: DateOrder): { iso: string } | { problem: "format" | "date" | "time" } {
  const parts = /^(\d{1,4})([./-])(\d{1,2})\2(\d{1,4})(?:[ T](\d{1,2}):(\d{2})(?::(\d{2}))?)?$/.exec(raw.trim());
  if (!parts) return { problem: "format" };
  const [, a, , b, c, hour, minute, second = "00"] = parts;
  const [year, month, day] = order === "ymd" ? [a,b,c] : order === "mdy" ? [c,a,b] : [c,b,a];
  if (year.length !== 4 || month.length > 2 || day.length > 2) return { problem: "format" };
  const date = `${year}-${month.padStart(2,"0")}-${day.padStart(2,"0")}`;
  const stamp = Date.parse(`${date}T00:00:00Z`);
  if (year === "0000" || !Number.isFinite(stamp) || new Date(stamp).toISOString().slice(0,10) !== date) return { problem: "date" };
  if (!hour) return { iso: date };
  if (+hour > 23 || +minute > 59 || +second > 59) return { problem: "time" };
  return { iso: `${date}T${hour.padStart(2,"0")}:${minute}:${second}` };
}

/** Only explicit gaps from the inventory can be queued. */
export function partitions(missing: readonly string[], range: Period) {
  return [...new Set(missing)].filter(date => {
    if (date < range.from || date > range.to) return false;
    const parsed = parseStamp(date, "ymd");
    return "iso" in parsed && parsed.iso === date && date.length === 10;
  }).sort();
}
