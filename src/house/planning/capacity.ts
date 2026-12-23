import { toast } from "@/house/controls/toast";
import { words } from "@/house/locale";

export interface SeatRequest {
  joined?: string;
  id: string;
  label: string;
  state: "waiting" | "pending" | "accepted" | "declined";
}

/** The server supplies queue order, including its tie breaker. Pending invitations reserve a seat. */
export function nextOffer(capacity: number, enrolled: number, requests: readonly SeatRequest[]) {
  const pending = requests.filter(request => request.state === "pending").length;
  return enrolled + pending < capacity ? requests.find(request => request.state === "waiting") : undefined;
}

export interface Counter {
  agent?: string;
  id: string;
  label: string;
  ticket?: string;
}
export type CounterAction = { type: "call" | "absent" | "done"; counter: string; ticket: string };

/** Check the expected ticket as well as the counter, since another desk may have just called it. */
export function advanceQueue(counters: readonly Counter[], waiting: readonly string[], action: CounterAction) {
  const desk = counters.find(counter => counter.id === action.counter);
  const call = action.type === "call";
  if (!desk || !action.ticket) return null;
  if (call ? desk.ticket || waiting[0] !== action.ticket || counters.some(counter => counter.ticket === action.ticket) : desk.ticket !== action.ticket) return null;
  return {
    counters: counters.map(counter => counter === desk ? { ...counter, ticket: call ? action.ticket : undefined } : counter),
    waiting: call ? waiting.slice(1) : [...waiting],
  };
}

export async function confirmWrite(send: () => void | Promise<void>) {
  try { await send(); }
  catch (error) { toast.error(words.confirm.failed); throw error; }
}

export interface Seating {
  detail?: string;
  desks?: boolean;
  id: string;
  label: string;
  /** Seats per row, front to back. */
  rows: readonly number[];
}

export function seatBalance(layout: Seating, guests: number) {
  const capacity = layout.rows.reduce((total,n) => total+n,0);
  return { capacity, remaining: capacity-guests };
}
