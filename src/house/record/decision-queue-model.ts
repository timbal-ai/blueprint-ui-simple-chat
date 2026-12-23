import type { StateDef } from "@/house/state/define";

/** One request that waits for a person's decision: time off, an expense, a purchase, access. */
export interface DecisionItem {
  id: string;
  /** Who asks, by name: their initials go first in the row. */
  who: string;
  /** What they ask, in a few words: "Holidays, 22–26 Dec". */
  title: string;
  /** One quiet line after the name: "5 working days · North depot". */
  detail?: string;
  /** When it came in (ISO): the row says how long it has waited. */
  since: string;
  /** The day it must be answered by (YYYY-MM-DD): past it and still waiting, the row says it is overdue. */
  due?: string;
  /** The `Decision.id` it was decided with: it leaves the queue for the decided group, said in that decision's `done` word. */
  decided?: string;
  /** A state of the product's own (a key of `src/app/states.ts`, or written out), only when the product has one to say. */
  state?: string | StateDef;
}

/** One way to decide, as the footer offers it. */
export interface Decision {
  id: string;
  /** The verb: "Approve", "Refuse". */
  label: string;
  /** What a decided item says it was: "Approved", "Refused". */
  done: string;
  /** The one primary act of the queue. */
  primary?: boolean;
  /** It cannot be undone (it pays, it sends): its button asks first (R12). */
  final?: boolean;
  /** What it asks, with its object: "Pay Ana €400?". Without it, the verb. */
  question?: string;
}

/** The items in the order the queue shows them: waiting first, the oldest at the top; then the decided, the newest first. */
export function queueOrder<T extends DecisionItem>(items: T[]) {
  const waiting = items.filter((item) => !item.decided).sort((a, b) => Date.parse(a.since) - Date.parse(b.since));
  const decided = items.filter((item) => item.decided).sort((a, b) => Date.parse(b.since) - Date.parse(a.since));
  return { waiting, decided };
}

/** The item to open after `id` is decided: the next one waiting, else the one before it, else none. */
export function nextWaiting<T extends DecisionItem>(items: T[], id: string) {
  const { waiting } = queueOrder(items);
  const at = waiting.findIndex((item) => item.id === id);
  return waiting[at + 1]?.id ?? waiting[at - 1]?.id ?? null;
}
