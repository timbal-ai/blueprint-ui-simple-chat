/** Why work stops, in the product's words, and how long it may stay so before it is worth a warning. */
export interface StopReason {
  id: string;
  label: string;
  /** Minutes a piece of work may be stopped for this before it counts as too long. */
  limit?: number;
}

export interface StoppedWork {
  id: string;
  title: string;
  /** An instant, ISO: when it stopped, not when it was created. */
  since: string;
  /** A `StopReason` id. */
  reason: string;
  /** What happened, in one line: "The rear hub arrived in the wrong size". */
  why: string;
  /** Who has to move for it to go on: a supplier, a customer, a colleague. */
  waitsOn?: string;
  owner?: string;
  /** What is at stake, already written: "Promised Dec 24". */
  stake?: string;
  /** The one act that gets it moving: "Call the supplier". */
  next?: string;
  /** Someone already did it: what they did, when, and when to look again. */
  chased?: { label: string; at: string; again?: string };
}

export interface StoppedRow<T extends StoppedWork = StoppedWork> {
  item: T;
  minutes: number;
  late: boolean;
  limit?: number;
}

/** The longest stopped first. What was already chased is apart: nobody has to act on it now. */
export function stoppedRows<T extends StoppedWork>(items: readonly T[], reasons: readonly StopReason[], now: string) {
  const limits = new Map(reasons.map((reason) => [reason.id, reason.limit]));
  const rows = items
    .map((item): StoppedRow<T> => {
      const minutes = Math.max(0, Math.floor((Date.parse(now) - Date.parse(item.since)) / 60_000)) || 0;
      const limit = limits.get(item.reason);
      return { item, minutes, limit, late: limit !== undefined && minutes > limit };
    })
    .sort((a, b) => b.minutes - a.minutes || a.item.id.localeCompare(b.item.id));
  return { open: rows.filter((row) => !row.item.chased), chased: rows.filter((row) => row.item.chased) };
}

/** Each reason with work stopped for it: how many, and the longest of them. A reason with none is left out. */
export function byReason(rows: readonly StoppedRow[], reasons: readonly StopReason[]) {
  return reasons.flatMap((reason) => {
    const mine = rows.filter((row) => row.item.reason === reason.id);
    return mine.length ? [{ ...reason, count: mine.length, longest: Math.max(...mine.map((row) => row.minutes)) }] : [];
  });
}
