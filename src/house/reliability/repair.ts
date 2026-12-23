import { monthName, num } from "@/house/format";
import { words } from "@/house/locale";
import type { Period } from "@/house/time/period";

export interface StreamEvent {
  id: string;
  /** Business identity, repeated on retry. */
  key: string;
  record?: string;
  client?: string;
  at: string;
}
export type Retention = "first" | "last";

/** Place close retries on separate tracks without shifting their timestamps. */
export function deliveryTracks(ordered: readonly StreamEvent[], duration: number) {
  const lanes = new Map<string, number[]>();
  return ordered.map(({ key, at }) => {
    const ends = lanes.get(key) ?? [];
    const time = Date.parse(at);
    const available = ends.findIndex((end) => time >= end);
    const index = available < 0 ? ends.length : available;
    ends[index] = time + duration / 4;
    lanes.set(key, ends);
    return index + 1;
  });
}

/** Ties use arrival order. Preview only; the server enforces the selected policy. */
export function previewEvents(events: readonly StreamEvent[], retain: Retention | "off") {
  const ordered = [...events].sort((a, b) => Date.parse(a.at) - Date.parse(b.at));
  const winner = new Map<string, string>();
  for (const event of ordered) {
    if (retain === "last" || !winner.has(event.key)) winner.set(event.key, event.id);
  }
  return ordered.map((event) => ({ ...event, keep: retain === "off" || event.id === winner.get(event.key) }));
}

export interface VendorStamp {
  id: string;
  raw: string;
}
export type DateOrder = "dmy" | "mdy" | "ymd";
export interface RepairedStamp extends VendorStamp {
  iso: string;
}

/** Vendor wall time, without a zone. Do not invent a UTC offset or allow JS date rollover. */
export function parseStamp(raw: string, order: DateOrder): { iso: string } | { problem: "format" | "date" | "time" } {
  const parts = /^(\d{1,4})([./-])(\d{1,2})\2(\d{1,4})(?:[ T](\d{1,2}):(\d{2})(?::(\d{2}))?)?$/.exec(raw.trim());
  if (!parts) return { problem: "format" };
  const [, a, , b, c, hour, minute, second = "00"] = parts;
  const [year, month, day] = order === "ymd" ? [a, b, c] : order === "mdy" ? [c, a, b] : [c, b, a];
  if (year.length !== 4 || month.length > 2 || day.length > 2) return { problem: "format" };
  const date = `${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}`;
  const stamp = Date.parse(`${date}T00:00:00Z`);
  if (year === "0000" || !Number.isFinite(stamp) || new Date(stamp).toISOString().slice(0, 10) !== date) return { problem: "date" };
  if (!hour) return { iso: date };
  if (+hour > 23 || +minute > 59 || +second > 59) return { problem: "time" };
  return { iso: `${date}T${hour.padStart(2, "0")}:${minute}:${second}` };
}

/** Only explicit gaps from the inventory can be queued. */
export function partitions(missing: readonly string[], range: Period) {
  return [...new Set(missing)]
    .filter((date) => {
      if (date < range.from || date > range.to) return false;
      const parsed = parseStamp(date, "ymd");
      return "iso" in parsed && parsed.iso === date && date.length === 10;
    })
    .sort();
}

export function dateProblem(raw: string, order: DateOrder, problem: "format" | "date" | "time") {
  if (problem !== "date") return words.work.reliability.dates[problem];
  const t = words.work.reliability.inspection;
  const [a, b, c] = raw.trim().split(/[ T]/)[0].split(/[./-]/).map(Number);
  const month = order === "mdy" ? a : b;
  const year = order === "ymd" ? a : c;
  if (!month || month > 12) return `${t.month}: ${num(month)}`;
  if (!year || !(order === "ymd" ? c : order === "mdy" ? b : a)) return words.work.reliability.dates.date;
  const end = new Date(0);
  end.setUTCFullYear(year, month, 0);
  return t.days(monthName(end.toISOString()), num(end.getUTCDate()));
}

export interface InventoryDay {
  date: string;
  rows: number;
  state: "ready" | "queued" | "gaps" | "loading";
}

export function planJobs(inventory: readonly InventoryDay[], range: Period, onlyGaps: boolean, excluded: readonly string[]) {
  const byDay = new Map(inventory.map((day) => [day.date, day]));
  const dates = partitions([...byDay.keys()], range);
  const days = dates.map((date) => byDay.get(date)!);
  const complete = days.filter((day) => day.state === "ready");
  const gaps = days.filter((day) => day.state === "gaps");
  const candidates = days.filter((day) => day.state === "gaps" || (!onlyGaps && day.state === "ready"));
  const jobs = candidates.map((day) => day.date).filter((date) => !excluded.includes(date));
  return { days, complete, gaps, candidates, jobs, rows: complete.reduce((sum, day) => sum + day.rows, 0) };
}
