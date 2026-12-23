import type { ReactNode } from "react";
import { dateTime, minutes, num, signed } from "@/house/format";
import { words } from "@/house/locale";

interface Named {
  id: string;
  label: string;
  context?: string;
}
export interface Service extends Named {
  ms: number | null;
  target: number;
}
export interface Region extends Named {
  lng: number;
  lat: number;
  median: number;
  usual: number;
  target: number;
}
export interface TableReading extends Named {
  updated: string | null;
  slaMinutes: number;
}
export interface Connector extends Named {
  logo?: ReactNode;
  interval?: number;
  lastSync: string | null;
  /** Scheduled instant for the next sync after lastSync. */
  due: string;
  failure?: { since: string; message: string; missed: number; held: number; log?: readonly { at: string; message: string }[] };
}

export type HealthData =
  | { kind: "service"; rows: readonly Service[] }
  | { kind: "source"; rows: readonly Connector[]; now: string }
  | { kind: "table"; rows: readonly TableReading[]; now: string }
  | { kind: "region"; rows: readonly Region[] };

export function elapsed(from: string, now: string) {
  return Math.max(0, Math.ceil((Date.parse(now) - Date.parse(from)) / 60000));
}

interface Reading extends Named {
  rank: 0 | 1 | 2;
  state: string;
  detail?: string;
  value?: string;
  source?: Connector;
}

/** Exceptions lead; keep the caller's order for equal severity. */
export function readings(data: HealthData): Reading[] {
  const t = words.work.reliability.health;
  const rows: Reading[] = [];
  switch (data.kind) {
    case "service":
      for (const item of data.rows) {
        const rank = item.ms === null ? 2 : item.ms > item.target ? 1 : 0;
        rows.push({ ...item, rank, state: [t.up, t.slow, t.down][rank], value: item.ms === null ? undefined : `${num(item.ms)} ms` });
      }
      break;
    case "region":
      for (const item of data.rows) {
        const slow = item.median > item.target;
        rows.push({
          ...item,
          rank: slow ? 1 : 0,
          state: slow ? t.slow : t.up,
          value: `${num(item.median)} ms (${signed(item.median - item.usual, " ms")})`,
          detail: `${t.usual} · ${num(item.usual)} ms`,
        });
      }
      break;
    case "source":
      for (const item of data.rows) {
        const late = elapsed(item.due, data.now);
        rows.push({
          ...item,
          source: item,
          rank: item.failure ? 2 : late ? 1 : 0,
          state: item.failure ? t.broken : late ? t.late : t.current,
          value: late ? minutes(late) : undefined,
          detail: `${t.last} · ${item.lastSync ? dateTime(item.lastSync) : t.never}`,
        });
      }
      break;
    case "table":
      for (const item of data.rows) {
        const stale = !item.updated || elapsed(item.updated, data.now) > item.slaMinutes;
        rows.push({
          ...item,
          rank: stale ? 1 : 0,
          state: stale ? t.stale : t.current,
          value: `${t.sla} ${minutes(item.slaMinutes)}`,
          detail: `${t.updated} · ${item.updated ? dateTime(item.updated) : t.never}`,
        });
      }
  }
  return rows.sort((a, b) => b.rank - a.rank);
}
