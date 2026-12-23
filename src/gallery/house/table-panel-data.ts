import type { SampleState } from "../sample-states";
import { addDays, today } from "@/house/format";

export interface Invoice {
  id: string;
  customer: string;
  work: string;
  owner: string;
  issued: string;
  due: string;
  amount: number;
  state: SampleState;
}

export const ME = "Mara Ellison";

const CUSTOMERS = ["Fernbrook", "Quillon", "Tarn & Vale", "Osk Works", "Northfield Studio", "Harrow Press", "Lumen & Pine"];
const WORK = ["Branding", "Website", "Print", "Retainer", "Motion"];
const OWNERS = [ME, "Tomas Reyes", "Ines Varga", "Jun Park"];

/** The same forty invoices on every load: a small seeded generator, not Math.random. */
function seeded(seed: number) {
  let value = seed;
  return () => {
    value = (value * 16807) % 2147483647;
    return (value - 1) / 2147483646;
  };
}

const random = seeded(20261221);
const pick = <T>(items: T[]) => items[Math.floor(random() * items.length)];
const now = today();

function stateOf(age: number, due: string, roll: number): SampleState {
  if (age <= 6) return roll < 0.5 ? "draft" : "waiting";
  if (due < now) return roll < 0.6 ? "done" : "late";
  return roll < 0.35 ? "done" : roll < 0.7 ? "open" : "waiting";
}

/** Forty invoices of a small studio over the last three months, the newest first. */
export const INVOICES: Invoice[] = Array.from({ length: 40 }, (_, index) => {
  const age = 2 + index * 2 + Math.floor(random() * 3);
  const issued = addDays(now, -age);
  const due = addDays(issued, 30);
  const state = stateOf(age, due, random());
  return {
    id: `INV-${2140 - index}`,
    customer: pick(CUSTOMERS),
    work: pick(WORK),
    owner: pick(OWNERS),
    issued,
    due,
    amount: Math.round((480 + random() * 9200) / 10) * 10,
    state,
  };
});
