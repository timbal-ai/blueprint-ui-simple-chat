import { addDays, dayMonth, dayMonthYear, today as dateOnClock } from "@/house/format";
import { words } from "@/house/locale";
import type { StateDef } from "@/house/state/define";

/** What happened, by kind: each kind has its glyph on the rail, on every event or none. */
export type ActivityKind = "note" | "change" | "message" | "call" | "file" | "money" | "alert" | "done";

/** One thing that happened to a record. */
export interface ActivityEvent {
  id: string;
  /** When (ISO): a date alone, or a date and a time. Events of the same day share its label. */
  at: string;
  /** What happened, in a few words: "Contract renewed until Dec 2027". */
  title: string;
  /** A quiet line under it: the note's text, what changed. */
  body?: string;
  /** Who did it, when a person did. */
  who?: string;
  kind?: ActivityKind;
  /** A state the record reached, as a key of `src/app/states.ts` or written out: its tone colours the dot. */
  state?: string | StateDef;
  files?: { name: string; meta?: string; href?: string }[];
}

/** Instants use the same clock as the time beside them. A date alone never changes zone. */
export function dayOf(at: string, today: string, onClock = dateOnClock) {
  const day = at.length > 10 ? onClock(new Date(at)) : at;
  if (day === today) return words.time.today;
  if (day === addDays(today, -1)) return words.activity.yesterday;
  return day.slice(0, 4) === today.slice(0, 4) ? dayMonth(day) : dayMonthYear(day);
}
